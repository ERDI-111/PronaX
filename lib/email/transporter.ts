import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import {
  EmailPayload,
  EmailDeliveryResult,
  LoggedEmail,
  EmailProviderType,
  EmailQueueItem,
  EmailTemplateType,
} from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const EMAIL_LOGS_FILE = path.join(DATA_DIR, 'email-logs.json');
const EMAIL_QUEUE_FILE = path.join(DATA_DIR, 'email-queue.json');
const EMAIL_CONFIG_FILE = path.join(DATA_DIR, 'email-config.json');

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
  fromEmail?: string;
  adminEmail?: string;
}

// Memory caches
let inMemoryLogs: LoggedEmail[] = [];
let inMemoryQueue: EmailQueueItem[] = [];
const processedIdempotencyKeys = new Map<string, { timestamp: number; messageId: string }>();

function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('Failed to create data directory:', err);
  }
}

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
    if (fs.existsSync(EMAIL_CONFIG_FILE)) {
      const raw = fs.readFileSync(EMAIL_CONFIG_FILE, 'utf8');
      const parsed = JSON.parse(raw) as EmailConfig;
      return {
        ...parsed,
        smtpPass: decryptSecret(parsed.smtpPass),
        resendApiKey: decryptSecret(parsed.resendApiKey),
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
  };
  writeJsonAtomic(EMAIL_CONFIG_FILE, toPersist);
}

function loadLogsFromDisk(): LoggedEmail[] {
  try {
    ensureDataDir();
    if (fs.existsSync(EMAIL_LOGS_FILE)) {
      const raw = fs.readFileSync(EMAIL_LOGS_FILE, 'utf8');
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
    writeJsonAtomic(EMAIL_LOGS_FILE, inMemoryLogs);
  } catch (err) {
    console.error('Failed to save email logs to disk:', err);
  }
}

function loadQueueFromDisk(): EmailQueueItem[] {
  try {
    ensureDataDir();
    if (fs.existsSync(EMAIL_QUEUE_FILE)) {
      const raw = fs.readFileSync(EMAIL_QUEUE_FILE, 'utf8');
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
    writeJsonAtomic(EMAIL_QUEUE_FILE, inMemoryQueue.slice(0, 200));
  } catch (err) {
    console.error('Failed to save email queue to disk:', err);
  }
}

// Initialize from disk
inMemoryLogs = loadLogsFromDisk();
inMemoryQueue = loadQueueFromDisk();

export class EmailTransporter {
  public static readonly DEFAULT_SENDER = process.env.EMAIL_FROM || 'pronaxestate@outlook.com';
  public static readonly ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || 'pronaxestate@outlook.com';

  static getConfig(): EmailConfig {
    const disk = loadConfigFromDisk();
    return {
      provider: (process.env.EMAIL_PROVIDER as EmailProviderType) || disk.provider,
      smtpHost: process.env.SMTP_HOST || disk.smtpHost || 'smtp-mail.outlook.com',
      smtpPort: Number(process.env.SMTP_PORT || disk.smtpPort || 587),
      smtpUser: process.env.SMTP_USER || disk.smtpUser || process.env.EMAIL_FROM || 'pronaxestate@outlook.com',
      smtpPass: process.env.SMTP_PASS || process.env.OUTLOOK_PASSWORD || disk.smtpPass || '',
      resendApiKey: process.env.RESEND_API_KEY || disk.resendApiKey || '',
      fromEmail: process.env.EMAIL_FROM || disk.fromEmail || 'pronaxestate@outlook.com',
      adminEmail: process.env.ADMIN_NOTIFICATION_EMAIL || disk.adminEmail || 'pronaxestate@outlook.com',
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
    if (config.provider && ['microsoft_graph', 'smtp', 'resend', 'simulated'].includes(config.provider)) {
      return config.provider;
    }

    // 1. Microsoft Graph API
    if (
      process.env.MICROSOFT_CLIENT_ID &&
      process.env.MICROSOFT_CLIENT_SECRET &&
      process.env.MICROSOFT_TENANT_ID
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
      const tenantId = process.env.MICROSOFT_TENANT_ID;
      const clientId = process.env.MICROSOFT_CLIENT_ID;
      const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
      const sender = config.fromEmail || 'pronaxestate@outlook.com';

      if (!tenantId || !clientId || !clientSecret) {
        return {
          success: false,
          provider: 'microsoft_graph',
          message: 'Kredencialet e Microsoft Graph (MICROSOFT_TENANT_ID / CLIENT_ID / CLIENT_SECRET) mungojnë.',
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
          return {
            success: true,
            provider: 'resend',
            message: 'Çelësi Resend API është aktiv dhe i vlefshëm.',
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
   * Microsoft Graph API Provider via OAuth2 Client Credentials
   */
  private static async sendViaMicrosoftGraph(payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const tenantId = process.env.MICROSOFT_TENANT_ID;
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
    const sender = process.env.EMAIL_FROM || 'pronaxestate@outlook.com';

    if (!tenantId || !clientId || !clientSecret) {
      return {
        success: false,
        provider: 'microsoft_graph',
        simulated: false,
        error: 'Kredencialet e Microsoft Graph mungojnë.',
        timestamp: now,
      };
    }

    try {
      const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`;
      const tokenParams = new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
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

      const { access_token } = await tokenRes.json();

      const sendUrl = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`;
      const sendBody = {
        message: {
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
        },
        saveToSentItems: 'true',
      };

      const sendRes = await fetch(sendUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${access_token}`,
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

  /**
   * Resend Provider
   */
  private static async sendViaResend(payload: EmailPayload): Promise<EmailDeliveryResult> {
    const now = new Date().toISOString();
    const config = this.getConfig();
    const apiKey = config.resendApiKey || process.env.RESEND_API_KEY || '';
    const sender = config.fromEmail || process.env.EMAIL_FROM || 'PronaX Kosovë <onboarding@resend.dev>';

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
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: sender,
          to: payload.to,
          subject: payload.subject,
          html: payload.html,
        }),
        signal: AbortSignal.timeout(10000),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || `Resend API dështoi (status ${response.status}).`);
      }

      return {
        success: true,
        messageId: data.id,
        provider: 'resend',
        simulated: false,
        timestamp: now,
      };
    } catch (err: unknown) {
      const msg = sanitizeErrorMessage(err instanceof Error ? err.message : 'Gabim Resend');
      return {
        success: false,
        provider: 'resend',
        simulated: false,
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
