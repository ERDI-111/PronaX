import crypto from 'crypto';
import fs from 'fs';
import nodemailer from 'nodemailer';
import { ensureDataDir, getDataFilePath } from '@/lib/storage/data-dir';
import {
  EmailPayload,
  EmailDeliveryResult,
  LoggedEmail,
  EmailProviderType,
  EmailQueueItem,
  EmailTemplateType,
} from './types';

function getEmailLogsFile() {
  return getDataFilePath('email-logs.json');
}
function getEmailQueueFile() {
  return getDataFilePath('email-queue.json');
}
function getEmailConfigFile() {
  return getDataFilePath('email-config.json');
}

const LOG_RETENTION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_LOG_ENTRIES = 500;
const ENC_PREFIX = 'enc:v1:';

const SENSITIVE_TEMPLATES = new Set<EmailTemplateType>([
  'registration_otp',
  'login_otp',
  'password_reset_otp',
  'email_verify_otp',
  'password_reset',
  'email_verification',
]);

export interface EmailConfig {
  provider?: EmailProviderType;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  resendApiKey?: string;
  mailerSendApiKey?: string;
  fromEmail?: string;
  adminEmail?: string;
}

// Memory caches
let inMemoryLogs: LoggedEmail[] = [];
let inMemoryQueue: EmailQueueItem[] = [];
const processedIdempotencyKeys = new Map<string, { timestamp: number; messageId: string }>();

function writeJsonAtomic(filePath: string, data: unknown) {
  ensureDataDir();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function getConfigEncryptionKey(): Buffer | null {
  const secret = (process.env.CONFIG_ENCRYPTION_KEY || process.env.AUTH_SECRET || '').trim();
  if (!secret || secret.length < 16) return null;
  return crypto.createHash('sha256').update(secret).digest();
}

function encryptSecret(plain: string): string {
  if (!plain) return '';
  if (plain.startsWith(ENC_PREFIX)) return plain;
  const key = getConfigEncryptionKey();
  if (!key) {
    if (process.env.NODE_ENV === 'production' || process.env.RENDER) {
      throw new Error(
        'Ruajtja e fjalëkalimeve në disk kërkon CONFIG_ENCRYPTION_KEY ose AUTH_SECRET. Përdorni variablat e mjedisit në server.'
      );
    }
    return plain;
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${ENC_PREFIX}${iv.toString('base64url')}:${tag.toString('base64url')}:${encrypted.toString('base64url')}`;
}

function decryptSecret(stored: string | undefined): string {
  if (!stored) return '';
  if (!stored.startsWith(ENC_PREFIX)) return stored;
  const key = getConfigEncryptionKey();
  if (!key) return '';
  try {
    const parts = stored.slice(ENC_PREFIX.length).split(':');
    if (parts.length !== 3) return '';
    const [ivB64, tagB64, dataB64] = parts;
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64url'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64url')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
}

export function sanitizeErrorMessage(errMsg?: string): string | undefined {
  if (!errMsg) return undefined;
  return errMsg
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [REDACTED]')
    .replace(/(password|pass|secret|token|api[_-]?key)\s*[:=]\s*[^\s,;]+/gi, '$1=[REDACTED]')
    .replace(/\b\d{6}\b/g, '[CODE_REDACTED]')
    .slice(0, 300);
}

function sanitizeLogRecord(item: LoggedEmail): LoggedEmail {
  const isSensitive = SENSITIVE_TEMPLATES.has(item.templateType);
  return {
    ...item,
    html: isSensitive
      ? `[Përmbajtja e email-it '${item.templateType}' u redaktua për siguri]`
      : item.html,
    redacted: isSensitive || item.redacted,
    error: sanitizeErrorMessage(item.error),
  };
}

function pruneLogs(logs: LoggedEmail[]): LoggedEmail[] {
  const cutoff = Date.now() - LOG_RETENTION_MS;
  return logs
    .filter((entry) => {
      const ts = Date.parse(entry.sentAt);
      return Number.isNaN(ts) || ts >= cutoff;
    })
    .slice(0, MAX_LOG_ENTRIES)
    .map(sanitizeLogRecord);
}

function loadConfigFromDisk(): EmailConfig {
  try {
    ensureDataDir();
    const configFile = getEmailConfigFile();
    if (fs.existsSync(configFile)) {
      const raw = fs.readFileSync(configFile, 'utf8');
      const parsed = JSON.parse(raw) as EmailConfig;
      return {
        ...parsed,
        smtpPass: decryptSecret(parsed.smtpPass),
        resendApiKey: decryptSecret(parsed.resendApiKey),
        mailerSendApiKey: decryptSecret(parsed.mailerSendApiKey),
      };
    }
  } catch (err) {
    console.error('Failed to load email config from disk:', err);
  }
  return {};
}

function saveConfigToDisk(config: EmailConfig) {
  const toPersist: EmailConfig = {
    ...config,
    smtpPass: config.smtpPass ? encryptSecret(config.smtpPass) : config.smtpPass,
    resendApiKey: config.resendApiKey ? encryptSecret(config.resendApiKey) : config.resendApiKey,
    mailerSendApiKey: config.mailerSendApiKey ? encryptSecret(config.mailerSendApiKey) : config.mailerSendApiKey,
  };
  writeJsonAtomic(getEmailConfigFile(), toPersist);
}

function loadLogsFromDisk(): LoggedEmail[] {
  try {
    ensureDataDir();
    const logsFile = getEmailLogsFile();
    if (fs.existsSync(logsFile)) {
      const raw = fs.readFileSync(logsFile, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? pruneLogs(parsed) : [];
    }
  } catch (err) {
    console.error('Failed to load email logs from disk:', err);
  }
  return [];
}

function saveLogsToDisk() {
  try {
    inMemoryLogs = pruneLogs(inMemoryLogs);
    writeJsonAtomic(getEmailLogsFile(), inMemoryLogs);
  } catch (err) {
    console.error('Failed to save email logs to disk:', err);
  }
}

function loadQueueFromDisk(): EmailQueueItem[] {
  try {
    ensureDataDir();
    const queueFile = getEmailQueueFile();
    if (fs.existsSync(queueFile)) {
      const raw = fs.readFileSync(queueFile, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (err) {
    console.error('Failed to load email queue from disk:', err);
  }
  return [];
}

function saveQueueToDisk() {
  try {
    writeJsonAtomic(getEmailQueueFile(), inMemoryQueue.slice(0, 200));
  } catch (err) {
    console.error('Failed to save email queue to disk:', err);
  }
}

const UNVERIFIABLE_WEBMAIL_DOMAINS = new Set([
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'ymail.com',
  'icloud.com',
  'me.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
]);

function getMicrosoftDelegatedConfig() {
  const refreshToken = (process.env.MICROSOFT_REFRESH_TOKEN || '').trim();
  const clientId = (process.env.MICROSOFT_OAUTH_CLIENT_ID || process.env.MICROSOFT_CLIENT_ID || '').trim();
  const clientSecret = (process.env.MICROSOFT_OAUTH_CLIENT_SECRET || process.env.MICROSOFT_CLIENT_SECRET || '').trim();
  if (!refreshToken || !clientId) return null;
  return { refreshToken, clientId, clientSecret };
}

async function fetchDelegatedMicrosoftAccessToken(cfg: {
  refreshToken: string;
  clientId: string;
  clientSecret: string;
}): Promise<string> {
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    refresh_token: cfg.refreshToken,
    grant_type: 'refresh_token',
    scope: 'https://graph.microsoft.com/Mail.Send offline_access',
  });
  if (cfg.clientSecret) {
    params.set('client_secret', cfg.clientSecret);
  }
  const tokenRes = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
    signal: AbortSignal.timeout(10000),
  });
  const tokenData = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(`Microsoft OAuth2 refresh dështoi: ${tokenData.error || tokenRes.status}`);
  }
  return tokenData.access_token as string;
}

function isResendSandboxError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return lower.includes('only send testing emails') || lower.includes('verify a domain') || lower.includes('domain is not verified');
}

function isMailerSendDomainError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('domain must be verified') ||
    lower.includes('domain is not verified') ||
    lower.includes('unverified') ||
    lower.includes('from.email')
  );
}

function isMailerSendSandboxError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    lower.includes('sandbox') ||
    lower.includes('trial') ||
    lower.includes('administrator') ||
    lower.includes('approved recipient') ||
    lower.includes('verified recipient') ||
    lower.includes('unique recipient') ||
    lower.includes('domain must be verified')
  );
}

const DEFAULT_RESEND_SANDBOX_SENDER = 'PronaX Kosovë <onboarding@resend.dev>';
const DEFAULT_MAILERSEND_TEST_DOMAIN = 'test-r9084zv25wjgw63d.mlsender.net';

// Initialize from disk
inMemoryLogs = loadLogsFromDisk();
inMemoryQueue = loadQueueFromDisk();

export class EmailTransporter {
  public static readonly DEFAULT_SENDER = process.env.EMAIL_FROM || 'pronaxestate@outlook.com';
  public static readonly ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || 'pronaxestate@outlook.com';

  /**
   * Parses `"Display Name <email@domain>"` or `"email@domain"` into bare email, display name, and domain.
   */
  static parseSenderAddress(rawFrom?: string): { email: string; name: string; domain: string } | null {
    const trimmed = (rawFrom || '').trim();
    if (!trimmed) return null;
    const angleMatch = trimmed.match(/^(.*)<([^>]+)>\s*$/);
    const email = (angleMatch ? angleMatch[2] : trimmed).trim().toLowerCase();
    const rawName = (angleMatch ? angleMatch[1] : '').trim().replace(/^["']|["']$/g, '');
    const atIdx = email.lastIndexOf('@');
    if (atIdx <= 0 || atIdx === email.length - 1 || /\s/.test(email)) return null;
    const domain = email.slice(atIdx + 1);
    if (!domain || !domain.includes('.')) return null;
    return {
      email,
      name: rawName || 'PronaX Kosovë',
      domain,
    };
  }

  /**
   * Resolves a Resend-compatible `from` address: public webmail domains (outlook.com, gmail.com, etc.)
   * cannot be DNS-verified on Resend and would be rejected, so we fall back to Resend's onboarding sender.
   */
  static resolveResendSender(rawFrom?: string): string {
    const parsed = this.parseSenderAddress(rawFrom);
    if (!parsed || UNVERIFIABLE_WEBMAIL_DOMAINS.has(parsed.domain)) {
      return DEFAULT_RESEND_SANDBOX_SENDER;
    }
    return `${parsed.name} <${parsed.email}>`;
  }

  static getMailerSendFallbackSender(): { email: string; name: string } {
    const testDomain = (process.env.MAILERSEND_TEST_DOMAIN || DEFAULT_MAILERSEND_TEST_DOMAIN).trim();
    const customTestFrom = (process.env.MAILERSEND_TEST_FROM || '').trim();
    return {
      email: customTestFrom && customTestFrom.includes('@') ? customTestFrom : `MS_testdomain@${testDomain}`,
      name: 'PronaX Kosovë',
    };
  }

  /**
   * Resolves a MailerSend-compatible sender `{ email, name }`: strips any display wrapper (`Name <...>`)
   * required by MailerSend's JSON schema, and falls back to the MailerSend test domain for webmail addresses.
   */
  static resolveMailerSendSender(rawFrom?: string): { email: string; name: string } {
    const parsed = this.parseSenderAddress(rawFrom);
    if (!parsed || UNVERIFIABLE_WEBMAIL_DOMAINS.has(parsed.domain)) {
      return this.getMailerSendFallbackSender();
    }
    return { email: parsed.email, name: parsed.name };
  }

  static getConfig(): EmailConfig {
    const disk = loadConfigFromDisk();
    return {
      provider: ((process.env.EMAIL_PROVIDER || '').trim() as EmailProviderType) || disk.provider,
      smtpHost: (process.env.SMTP_HOST || '').trim() || disk.smtpHost || 'smtp-mail.outlook.com',
      smtpPort: Number((process.env.SMTP_PORT || '').trim() || disk.smtpPort || 587),
      smtpUser:
        (process.env.SMTP_USER || '').trim() ||
        disk.smtpUser ||
        (process.env.EMAIL_FROM || '').trim() ||
        'pronaxestate@outlook.com',
      smtpPass:
        (process.env.SMTP_PASS || '').trim() ||
        (process.env.OUTLOOK_PASSWORD || '').trim() ||
        disk.smtpPass ||
        '',
      resendApiKey: (process.env.RESEND_API_KEY || '').trim() || (disk.resendApiKey || '').trim(),
      mailerSendApiKey: (process.env.MAILERSEND_API_KEY || '').trim() || (disk.mailerSendApiKey || '').trim(),
      fromEmail: (process.env.EMAIL_FROM || '').trim() || disk.fromEmail || 'pronaxestate@outlook.com',
      adminEmail:
        (process.env.ADMIN_NOTIFICATION_EMAIL || '').trim() ||
        disk.adminEmail ||
        'pronaxestate@outlook.com',
    };
  }

  static saveConfig(updates: Partial<EmailConfig>): EmailConfig {
    const current = loadConfigFromDisk();
    const updated: EmailConfig = { ...current, ...updates };
    saveConfigToDisk(updated);
    return this.getConfig();
  }

  /**
   * Detects the configured active email provider.
   */
  static getActiveProvider(): EmailProviderType {
    const config = this.getConfig();
    if (config.provider && ['microsoft_graph', 'smtp', 'resend', 'mailersend', 'simulated'].includes(config.provider)) {
      return config.provider;
    }

    // 1. Microsoft Graph API (Organization Client Credentials OR Personal Outlook Delegated OAuth2)
    if (
      (process.env.MICROSOFT_CLIENT_ID &&
        process.env.MICROSOFT_CLIENT_SECRET &&
        process.env.MICROSOFT_TENANT_ID) ||
      getMicrosoftDelegatedConfig()
    ) {
      return 'microsoft_graph';
    }

    // 2. SMTP (Outlook or custom)
    if (config.smtpPass) {
      return 'smtp';
    }

    // 3. Resend
    if (config.resendApiKey && config.resendApiKey.startsWith('re_')) {
      return 'resend';
    }

    // 4. MailerSend
    if (config.mailerSendApiKey && config.mailerSendApiKey.startsWith('mlsn.')) {
      return 'mailersend';
    }

    return 'simulated';
  }

  /**
   * Tests live connection to the configured email provider.
   */
  static async testConnection(): Promise<{ success: boolean; message: string; provider: EmailProviderType }> {
    const provider = this.getActiveProvider();
    const config = this.getConfig();

    if (provider === 'simulated') {
      return {
        success: false,
        provider: 'simulated',
        message:
          'Mungon konfigurimi i ofruesit të email-it (SMTP_PASS, RESEND_API_KEY, ose Microsoft Graph). Sistemi po operon në mënyrë simulimi.',
      };
    }

    if (provider === 'microsoft_graph') {
      const delegated = getMicrosoftDelegatedConfig();
      if (delegated) {
        try {
          const accessToken = await fetchDelegatedMicrosoftAccessToken(delegated);
          const meRes = await fetch('https://graph.microsoft.com/v1.0/me?$select=mail,userPrincipalName', {
            headers: { Authorization: `Bearer ${accessToken}` },
            signal: AbortSignal.timeout(10000),
          });
          const meData = await meRes.json().catch(() => ({}));
          const acct = meData.mail || meData.userPrincipalName || 'Outlook';
          return {
            success: true,
            provider: 'microsoft_graph',
            message: `Llogaria Outlook (${acct}) është e lidhur me Microsoft Graph OAuth2.`,
          };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Gabim Microsoft OAuth2';
          return {
            success: false,
            provider: 'microsoft_graph',
            message: sanitizeErrorMessage(msg) || 'Gabim gjatë verifikimit me Microsoft OAuth2.',
          };
        }
      }

      const tenantId = process.env.MICROSOFT_TENANT_ID;
      const clientId = process.env.MICROSOFT_CLIENT_ID;
      const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
      const sender = config.fromEmail || 'pronaxestate@outlook.com';

      if (!tenantId || !clientId || !clientSecret) {
        return {
          success: false,
          provider: 'microsoft_graph',
          message: 'Kredencialet e Microsoft Graph (MICROSOFT_TENANT_ID / CLIENT_ID / CLIENT_SECRET ose MICROSOFT_REFRESH_TOKEN) mungojnë.',
        };
      }

      try {
        const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`;
        const tokenRes = await fetch(tokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            scope: 'https://graph.microsoft.com/.default',
            grant_type: 'client_credentials',
          }).toString(),
          signal: AbortSignal.timeout(10000),
        });

        if (!tokenRes.ok) {
          return {
            success: false,
            provider: 'microsoft_graph',
            message: `Microsoft OAuth2 refuzoi kredencialet (status ${tokenRes.status}).`,
          };
        }

        const tokenData = await tokenRes.json().catch(() => ({}));
        const accessToken = tokenData.access_token;
        if (!accessToken) {
          return {
            success: false,
            provider: 'microsoft_graph',
            message: 'Microsoft OAuth2 nuk ktheu access token të vlefshëm.',
          };
        }

        // Verify sender mailbox existence (note: Mail.Send permission itself is verified only upon sending)
        const userRes = await fetch(
          `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}?$select=id,userPrincipalName`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            signal: AbortSignal.timeout(10000),
          }
        );

        if (userRes.ok) {
          return {
            success: true,
            provider: 'microsoft_graph',
            message: `Token-i OAuth2 dhe llogaria dërguese (${sender}) u verifikuan. Shënim: leja Mail.Send konfirmohet vetëm gjatë dërgimit real.`,
          };
        }

        return {
          success: true,
          provider: 'microsoft_graph',
          message: `Token-i OAuth2 u mor me sukses, por profili i dërguesit ktheu status ${userRes.status} (leja Mail.Send dhe User.Read mund të jenë të ndara).`,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gabim lidhjeje me Microsoft Graph';
        return {
          success: false,
          provider: 'microsoft_graph',
          message: sanitizeErrorMessage(msg) || 'Gabim gjatë verifikimit me Microsoft Graph.',
        };
      }
    }

    if (provider === 'smtp') {
      if (!config.smtpPass) {
        return {
          success: false,
          provider: 'smtp',
          message: 'Fjalëkalimi i Outlook SMTP nuk është vendosur.',
        };
      }
      try {
        const host = config.smtpHost || 'smtp-mail.outlook.com';
        const port = Number(config.smtpPort || 587);
        const user = config.smtpUser || 'pronaxestate@outlook.com';
        const transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass: config.smtpPass },
          tls: { minVersion: 'TLSv1.2', rejectUnauthorized: process.env.SMTP_ALLOW_SELF_SIGNED !== 'true' },
        });

        await transporter.verify();
        return {
          success: true,
          provider: 'smtp',
          message: `Lidhja me serverin SMTP (${host}:${port}) si ${user} u verifikua me SUKSES!`,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gabim SMTP';
        return {
          success: false,
          provider: 'smtp',
          message: `Dështoi vërtetimi me SMTP (${sanitizeErrorMessage(msg)}).`,
        };
      }
    }

    if (provider === 'resend') {
      if (!config.resendApiKey) {
        return {
          success: false,
          provider: 'resend',
          message: 'Çelësi Resend API mungon.',
        };
      }
      try {
        const res = await fetch('https://api.resend.com/domains', {
          headers: { Authorization: `Bearer ${config.resendApiKey}` },
          signal: AbortSignal.timeout(10000),
        });
        if (res.ok) {
          const domainsPayload = (await res.json().catch(() => ({}))) as {
            data?: Array<{ name?: string; status?: string }>;
          };
          const verifiedDomains = (domainsPayload.data || []).filter((d) => d.status === 'verified');
          if (verifiedDomains.length > 0) {
            return {
              success: true,
              provider: 'resend',
              message: `Resend API është aktiv me domain të verifikuar (${verifiedDomains.map((d) => d.name).join(', ')}). Dërgon te çdo përdorues!`,
            };
          }
          return {
            success: true,
            provider: 'resend',
            message:
              'Resend API është aktiv (modalitet testimi: dërgon te adresa e adminit/llogarisë Resend si pronaxestate@outlook.com; verifikoni një domain te resend.com/domains për përdoruesit e jashtëm).',
          };
        }
        if (res.status === 401 || res.status === 403) {
          const errJson = (await res.json().catch(() => ({}))) as { name?: string; message?: string };
          const errMsg = (errJson.message || '').toLowerCase();
          if (errJson.name === 'restricted_api_key' || errMsg.includes('restricted') || errMsg.includes('send')) {
            return {
              success: true,
              provider: 'resend',
              message: 'Çelësi Resend API është aktiv me leje "Sending access" dhe gati për të dërguar email.',
            };
          }
          return {
            success: false,
            provider: 'resend',
            message: `Resend API refuzoi çelësin (${res.status}): ${sanitizeErrorMessage(errJson.message) || 'API key i pavlefshëm'}`,
          };
        }
        return {
          success: false,
          provider: 'resend',
          message: `Resend API refuzoi çelësin: status ${res.status}`,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gabim lidhjeje me Resend';
        return {
          success: false,
          provider: 'resend',
          message: sanitizeErrorMessage(msg) || 'Gabim gjatë lidhjes me Resend.',
        };
      }
    }

    if (provider === 'mailersend') {
      const msApiKey = config.mailerSendApiKey || process.env.MAILERSEND_API_KEY || '';
      if (!msApiKey) {
        return {
          success: false,
          provider: 'mailersend',
          message: 'Çelësi MailerSend API (MAILERSEND_API_KEY) mungon.',
        };
      }
      try {
        const res = await fetch('https://api.mailersend.com/v1/domains', {
          headers: {
            Authorization: `Bearer ${msApiKey}`,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(10000),
        });
        if (res.ok) {
          const resPayload = (await res.json().catch(() => ({}))) as {
            data?: Array<{ name?: string }>;
          };
          const domains = resPayload.data || [];
          const names = domains.map((d) => d.name || '').filter(Boolean);
          return {
            success: true,
            provider: 'mailersend',
            message: `MailerSend API aktiv${names.length ? ` me domain: ${names.join(', ')}` : ' (test domain)'}.`,
          };
        }
        if (res.status === 403) {
          return {
            success: true,
            provider: 'mailersend',
            message:
              'Çelësi MailerSend është aktiv me leje "Sending access" (nuk ka qasje te /v1/domains, por mund të dërgojë email).',
          };
        }
        return {
          success: false,
          provider: 'mailersend',
          message: `MailerSend API refuzoi çelësin: status ${res.status}`,
        };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gabim lidhjeje me MailerSend';
        return {
          success: false,
          provider: 'mailersend',
          message: sanitizeErrorMessage(msg) || 'Gabim gjatë lidhjes me MailerSend.',
        };
      }
    }

    return { success: false, provider, message: 'Ofruesi i panjohur' };
  }

  /**
   * Sends an email using the active provider with deduplication and redacted delivery logging.
   */
  static async send(payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const provider = this.getActiveProvider();

    // 1. Deduplication check (prevents duplicate notification bursts)
    if (payload.idempotencyKey) {
      const existing = processedIdempotencyKeys.get(payload.idempotencyKey);
      if (existing && Date.now() - existing.timestamp < 10 * 60 * 1000) {
        return {
          success: true,
          messageId: existing.messageId,
          provider,
          simulated: provider === 'simulated',
          timestamp: now,
        };
      }
    }

    let deliveryResult: EmailDeliveryResult;

    switch (provider) {
      case 'microsoft_graph':
        deliveryResult = await this.sendViaMicrosoftGraph(payload);
        break;
      case 'smtp':
        deliveryResult = await this.sendViaSmtp(payload);
        break;
      case 'resend':
        deliveryResult = await this.sendViaResend(payload);
        break;
      case 'mailersend':
        deliveryResult = await this.sendViaMailerSend(payload);
        break;
      case 'simulated':
      default:
        deliveryResult = await this.sendSimulated(payload);
        break;
    }

    // Provider handoff = 'accepted' (not falsely 'delivered' until webhook/bounce confirms delivery)
    const status: LoggedEmail['status'] = deliveryResult.success
      ? deliveryResult.simulated
        ? 'simulated'
        : 'accepted'
      : 'failed';

    const logItem = sanitizeLogRecord({
      id: deliveryResult.messageId || `msg_${Date.now()}`,
      to: payload.to,
      subject: payload.subject,
      templateType: payload.templateType,
      html: payload.html,
      sentAt: now,
      simulated: deliveryResult.simulated,
      provider,
      status,
      error: deliveryResult.error,
    });

    inMemoryLogs.unshift(logItem);
    saveLogsToDisk();

    if (payload.idempotencyKey && deliveryResult.success) {
      processedIdempotencyKeys.set(payload.idempotencyKey, {
        timestamp: Date.now(),
        messageId: deliveryResult.messageId || logItem.id,
      });
    }

    return deliveryResult;
  }

  /**
   * Microsoft Graph API Provider (Supports Organization Client Credentials and Personal Outlook OAuth2 Refresh Token)
   */
  private static async sendViaMicrosoftGraph(payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const delegated = getMicrosoftDelegatedConfig();
    const tenantId = process.env.MICROSOFT_TENANT_ID;
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
    const sender = process.env.EMAIL_FROM || 'pronaxestate@outlook.com';

    if (!delegated && (!tenantId || !clientId || !clientSecret)) {
      return {
        success: false,
        provider: 'microsoft_graph',
        simulated: false,
        error: 'Kredencialet e Microsoft Graph mungojnë.',
        timestamp: now,
      };
    }

    try {
      let accessToken: string;
      let sendUrl: string;

      if (delegated) {
        accessToken = await fetchDelegatedMicrosoftAccessToken(delegated);
        sendUrl = 'https://graph.microsoft.com/v1.0/me/sendMail';
      } else {
        const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenantId!)}/oauth2/v2.0/token`;
        const tokenParams = new URLSearchParams({
          client_id: clientId!,
          client_secret: clientSecret!,
          scope: 'https://graph.microsoft.com/.default',
          grant_type: 'client_credentials',
        });

        const tokenRes = await fetch(tokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: tokenParams.toString(),
          signal: AbortSignal.timeout(10000),
        });

        if (!tokenRes.ok) {
          const errData = await tokenRes.json().catch(() => ({}));
          throw new Error(`Microsoft OAuth Token dështoi: ${errData.error || tokenRes.statusText}`);
        }

        const tokenJson = await tokenRes.json();
        accessToken = tokenJson.access_token;
        sendUrl = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`;
      }

      const message: Record<string, unknown> = {
        subject: payload.subject,
        body: {
          contentType: 'HTML',
          content: payload.html,
        },
        toRecipients: [
          {
            emailAddress: {
              address: payload.to,
            },
          },
        ],
      };

      if (payload.replyTo && payload.replyTo.includes('@')) {
        message.replyTo = [{ emailAddress: { address: payload.replyTo } }];
      }

      const sendBody = {
        message,
        saveToSentItems: true,
      };

      const sendRes = await fetch(sendUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sendBody),
        signal: AbortSignal.timeout(10000),
      });

      if (!sendRes.ok && sendRes.status !== 202) {
        const errText = await sendRes.text().catch(() => '');
        throw new Error(`Microsoft Graph SendMail dështoi: ${sendRes.status} ${errText.slice(0, 150)}`);
      }

      return {
        success: true,
        messageId: `ms_${Date.now()}`,
        provider: 'microsoft_graph',
        simulated: false,
        timestamp: now,
      };
    } catch (err: unknown) {
      const msg = sanitizeErrorMessage(err instanceof Error ? err.message : 'Gabim Microsoft Graph');
      console.error('[Microsoft Graph] Gabim gjatë dërgimit të email-it:', msg);
      return {
        success: false,
        provider: 'microsoft_graph',
        simulated: false,
        error: msg,
        timestamp: now,
      };
    }
  }

  /**
   * SMTP Provider (Outlook SMTP: smtp-mail.outlook.com:587 or custom)
   */
  private static async sendViaSmtp(payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const config = this.getConfig();

    try {
      const host = config.smtpHost || 'smtp-mail.outlook.com';
      const port = Number(config.smtpPort || 587);
      const secure = port === 465;
      const user = config.smtpUser || 'pronaxestate@outlook.com';
      const pass = config.smtpPass;

      if (!pass) {
        throw new Error('Fjalëkalimi i Outlook SMTP (SMTP_PASS) nuk është i konfiguruar.');
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
        tls: {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: process.env.SMTP_ALLOW_SELF_SIGNED !== 'true',
        },
      });

      const info = await transporter.sendMail({
        from: `PronaX Kosovë <${user}>`,
        to: payload.to,
        ...(payload.replyTo ? { replyTo: payload.replyTo } : {}),
        subject: payload.subject,
        html: payload.html,
      });

      return {
        success: true,
        messageId: info.messageId,
        provider: 'smtp',
        simulated: false,
        timestamp: now,
      };
    } catch (err: unknown) {
      const msg = sanitizeErrorMessage(err instanceof Error ? err.message : 'Gabim SMTP');
      console.error('[SMTP] Gabim gjatë dërgimit të email-it:', msg);
      return {
        success: false,
        provider: 'smtp',
        simulated: false,
        error: msg,
        timestamp: now,
      };
    }
  }

  private static htmlToPlainText(html: string): string {
    return html
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<\/(p|div|h[1-6]|li|tr|br)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  private static async postResendEmail(
    apiKey: string,
    from: string,
    payload: EmailPayload
  ): Promise<{ ok: boolean; status: number; messageId?: string; rawMsg?: string }> {
    const plainText = this.htmlToPlainText(payload.html || payload.subject);
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: payload.to,
        ...(payload.replyTo ? { reply_to: payload.replyTo } : {}),
        subject: payload.subject,
        html: payload.html,
        text: plainText,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const data = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
    if (response.ok) {
      return { ok: true, status: response.status, messageId: data.id };
    }
    return {
      ok: false,
      status: response.status,
      rawMsg: data.message || `Resend API dështoi (status ${response.status}).`,
    };
  }

  /**
   * Resend Provider
   */
  private static async sendViaResend(payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const config = this.getConfig();
    const apiKey = config.resendApiKey || process.env.RESEND_API_KEY || '';
    const sender = this.resolveResendSender(process.env.EMAIL_FROM || config.fromEmail);

    if (!apiKey) {
      return {
        success: false,
        provider: 'resend',
        simulated: false,
        error: 'Çelësi Resend API mungon.',
        timestamp: now,
      };
    }

    try {
      let attempt = await this.postResendEmail(apiKey, sender, payload);

      // If custom EMAIL_FROM domain is not yet verified in Resend, fall back once to onboarding sender
      if (
        !attempt.ok &&
        sender !== DEFAULT_RESEND_SANDBOX_SENDER &&
        isResendSandboxError(attempt.rawMsg || '')
      ) {
        attempt = await this.postResendEmail(apiKey, DEFAULT_RESEND_SANDBOX_SENDER, payload);
      }

      if (!attempt.ok) {
        throw new Error(attempt.rawMsg || `Resend API dështoi (status ${attempt.status}).`);
      }

      return {
        success: true,
        messageId: attempt.messageId,
        provider: 'resend',
        simulated: false,
        timestamp: now,
      };
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : 'Gabim Resend';
      const msg = sanitizeErrorMessage(rawMsg);
      console.error('[Resend] Gabim gjatë dërgimit të email-it:', msg);
      return {
        success: false,
        provider: 'resend',
        simulated: false,
        sandboxLimited: isResendSandboxError(rawMsg),
        error: msg,
        timestamp: now,
      };
    }
  }

  private static async postMailerSendEmail(
    apiKey: string,
    from: { email: string; name: string },
    payload: EmailPayload
  ): Promise<{ ok: boolean; status: number; messageId?: string; rawMsg?: string }> {
    const body: Record<string, unknown> = {
      from,
      to: [{ email: payload.to }],
      subject: payload.subject,
      html: payload.html,
    };

    if (payload.replyTo && payload.replyTo.includes('@')) {
      body.reply_to = { email: payload.replyTo };
    }

    const response = await fetch('https://api.mailersend.com/v1/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });

    if (response.ok || response.status === 202) {
      return {
        ok: true,
        status: response.status,
        messageId: response.headers.get('X-Message-Id') || `ms_${Date.now()}`,
      };
    }

    const errData = (await response.json().catch(() => ({}))) as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    const errorDetails = errData.errors
      ? Object.entries(errData.errors)
          .flatMap(([field, msgs]) => (Array.isArray(msgs) ? msgs.map((m) => `${field}: ${m}`) : []))
          .join(' | ')
      : '';
    const rawMsg =
      [errData.message, errorDetails].filter(Boolean).join(' — ') ||
      `MailerSend API dështoi (status ${response.status}).`;

    return { ok: false, status: response.status, rawMsg };
  }

  /**
   * MailerSend Provider (REST API — supports verified domains and automatic test-domain fallback)
   */
  private static async sendViaMailerSend(payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const config = this.getConfig();
    const apiKey = config.mailerSendApiKey || process.env.MAILERSEND_API_KEY || '';

    if (!apiKey) {
      return {
        success: false,
        provider: 'mailersend',
        simulated: false,
        error: 'Çelësi MailerSend API (MAILERSEND_API_KEY) mungon.',
        timestamp: now,
      };
    }

    const sender = this.resolveMailerSendSender(process.env.EMAIL_FROM || config.fromEmail);
    const fallbackSender = this.getMailerSendFallbackSender();

    try {
      let attempt = await this.postMailerSendEmail(apiKey, sender, payload);

      // If custom EMAIL_FROM domain is not yet verified on MailerSend, fall back once to MailerSend test domain
      if (
        !attempt.ok &&
        sender.email !== fallbackSender.email &&
        isMailerSendDomainError(attempt.rawMsg || '')
      ) {
        attempt = await this.postMailerSendEmail(
          apiKey,
          { email: fallbackSender.email, name: sender.name || fallbackSender.name },
          payload
        );
      }

      if (!attempt.ok) {
        throw new Error(attempt.rawMsg || `MailerSend API dështoi (status ${attempt.status}).`);
      }

      return {
        success: true,
        messageId: attempt.messageId,
        provider: 'mailersend',
        simulated: false,
        timestamp: now,
      };
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : 'Gabim MailerSend';
      const msg = sanitizeErrorMessage(rawMsg);
      console.error('[MailerSend] Gabim gjatë dërgimit të email-it:', msg);
      return {
        success: false,
        provider: 'mailersend',
        simulated: false,
        sandboxLimited: isMailerSendSandboxError(rawMsg),
        error: msg,
        timestamp: now,
      };
    }
  }

  /**
   * Simulation Provider (Active when no external email credentials are set)
   */
  private static async sendSimulated(_payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const simId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    return {
      success: true,
      messageId: simId,
      provider: 'simulated',
      simulated: true,
      timestamp: now,
    };
  }

  // --- Queue & Management Methods ---

  static getLogs(): LoggedEmail[] {
    return inMemoryLogs.map(sanitizeLogRecord);
  }

  static getQueue(): EmailQueueItem[] {
    return inMemoryQueue;
  }

  static getStats(): {
    total: number;
    accepted: number;
    delivered: number;
    simulated: number;
    failed: number;
    activeProvider: EmailProviderType;
  } {
    const logs = inMemoryLogs;
    return {
      total: logs.length,
      accepted: logs.filter((l) => l.status === 'accepted').length,
      delivered: logs.filter((l) => l.status === 'delivered').length,
      simulated: logs.filter((l) => l.status === 'simulated').length,
      failed: logs.filter((l) => l.status === 'failed').length,
      activeProvider: this.getActiveProvider(),
    };
  }

  static async retryFailedEmail(id: string): Promise<boolean> {
    const logItem = inMemoryLogs.find((l) => l.id === id);
    if (!logItem || logItem.status !== 'failed') return false;

    // Never replay sensitive OTP or password reset emails from logs
    if (logItem.redacted || SENSITIVE_TEMPLATES.has(logItem.templateType) || !logItem.html) {
      return false;
    }

    const result = await this.send({
      to: logItem.to,
      subject: logItem.subject,
      html: logItem.html,
      templateType: logItem.templateType,
    });

    if (result.success) {
      logItem.status = result.simulated ? 'simulated' : 'accepted';
      logItem.error = undefined;
      logItem.retryCount = (logItem.retryCount || 0) + 1;
      saveLogsToDisk();
      return true;
    }

    logItem.retryCount = (logItem.retryCount || 0) + 1;
    saveLogsToDisk();
    return false;
  }
}
