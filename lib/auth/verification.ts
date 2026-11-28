import crypto from 'crypto';

export type VerificationPurpose = 'registration' | 'login' | 'password_reset' | 'email_verify';

export const OTP_CHALLENGE_COOKIE = 'pronax_otp_challenge';
const SEAL_PREFIX = 'otp:v1:';

export interface VerificationRecord {
  challengeId: string;
  email: string;
  purpose: VerificationPurpose;
  codeHash: string;
  attempts: number;
  maxAttempts: number;
  createdAt: number;
  expiresAt: number;
  lastSentAt: number;
  verified: boolean;
}

function makeStoreKey(email: string, purpose: VerificationPurpose): string {
  return `${email.toLowerCase().trim()}:${purpose}`;
}

// In-memory store (works in persistent/local containers; sealed cookie + Supabase cover multi-lambda serverless)
const verificationStore = new Map<string, VerificationRecord>();
const consumedChallengeIds = new Map<string, number>();

// Clean up expired entries every 10 minutes
if (typeof setInterval !== 'undefined') {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of verificationStore.entries()) {
      if (now > record.expiresAt + 10 * 60 * 1000) {
        verificationStore.delete(key);
      }
    }
    for (const [id, expiresAt] of consumedChallengeIds.entries()) {
      if (now > expiresAt + 10 * 60 * 1000) {
        consumedChallengeIds.delete(id);
      }
    }
  }, 10 * 60 * 1000);
  timer.unref?.();
}

function hashCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim()).digest('hex');
}

function hashScopedDbCode(purpose: VerificationPurpose, code: string): string {
  return crypto.createHash('sha256').update(`${purpose}:${code.trim()}`).digest('hex');
}

function cleanEnv(value: string | undefined): string {
  return (value || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

function getChallengeSecretKey(): Buffer | null {
  const secret =
    cleanEnv(process.env.AUTH_SECRET) ||
    cleanEnv(process.env.CONFIG_ENCRYPTION_KEY) ||
    cleanEnv(process.env.GOOGLE_CLIENT_SECRET);
  if (!secret || secret.length < 16) return null;
  return crypto.createHash('sha256').update(`pronax-otp:${secret}`).digest();
}

async function getSupabaseServiceClient() {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !serviceKey || url.includes('your-project')) return null;
  try {
    const { createClient } = await import('@supabase/supabase-js');
    return createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

export class VerificationService {
  public static readonly CODE_LENGTH = 6;
  public static readonly EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
  public static readonly COOLDOWN_MS = 60 * 1000;   // 60 seconds between resends
  public static readonly MAX_ATTEMPTS = 5;

  /**
   * Generates a secure random 6-digit numeric code.
   */
  static generateCode(): string {
    const num = crypto.randomInt(100000, 1000000);
    return num.toString();
  }

  /**
   * Encrypts & authenticates a verification record (AES-256-GCM) so OTP challenges
   * survive across isolated serverless lambda invocations (e.g. Vercel).
   */
  static sealChallenge(record: VerificationRecord): string | null {
    const key = getChallengeSecretKey();
    if (!key) return null;
    try {
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
      const payload = JSON.stringify({
        challengeId: record.challengeId,
        email: record.email,
        purpose: record.purpose,
        codeHash: record.codeHash,
        attempts: record.attempts,
        maxAttempts: record.maxAttempts,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        lastSentAt: record.lastSentAt,
      });
      const encrypted = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
      const tag = cipher.getAuthTag();
      return `${SEAL_PREFIX}${iv.toString('base64url')}:${tag.toString('base64url')}:${encrypted.toString('base64url')}`;
    } catch {
      return null;
    }
  }

  /**
   * Decrypts & verifies authenticity of a sealed OTP challenge token.
   */
  static unsealChallenge(token: string | null | undefined): VerificationRecord | null {
    if (!token || !token.startsWith(SEAL_PREFIX)) return null;
    const key = getChallengeSecretKey();
    if (!key) return null;
    try {
      const parts = token.slice(SEAL_PREFIX.length).split(':');
      if (parts.length !== 3) return null;
      const [ivB64, tagB64, dataB64] = parts;
      const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64url'));
      decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
      const decrypted = Buffer.concat([
        decipher.update(Buffer.from(dataB64, 'base64url')),
        decipher.final(),
      ]);
      const parsed = JSON.parse(decrypted.toString('utf8')) as Partial<VerificationRecord>;
      if (
        typeof parsed?.challengeId !== 'string' ||
        typeof parsed?.email !== 'string' ||
        typeof parsed?.purpose !== 'string' ||
        typeof parsed?.codeHash !== 'string' ||
        typeof parsed?.expiresAt !== 'number' ||
        typeof parsed?.attempts !== 'number' ||
        typeof parsed?.maxAttempts !== 'number'
      ) {
        return null;
      }
      return {
        challengeId: parsed.challengeId,
        email: parsed.email.toLowerCase().trim(),
        purpose: parsed.purpose as VerificationPurpose,
        codeHash: parsed.codeHash,
        attempts: parsed.attempts,
        maxAttempts: parsed.maxAttempts,
        createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : Date.now(),
        expiresAt: parsed.expiresAt,
        lastSentAt: typeof parsed.lastSentAt === 'number' ? parsed.lastSentAt : Date.now(),
        verified: false,
      };
    } catch {
      return null;
    }
  }

  /**
   * Checks if an email is on cooldown for requesting a new code.
   */
  static canResend(
    email: string,
    purpose: VerificationPurpose = 'login',
    sealedChallengeToken?: string | null
  ): { allowed: boolean; waitSeconds?: number } {
    const normalized = email.toLowerCase().trim();
    const key = makeStoreKey(normalized, purpose);
    let existing = verificationStore.get(key);

    if (!existing && sealedChallengeToken) {
      const unsealed = this.unsealChallenge(sealedChallengeToken);
      if (
        unsealed &&
        unsealed.email === normalized &&
        unsealed.purpose === purpose &&
        !consumedChallengeIds.has(unsealed.challengeId)
      ) {
        existing = unsealed;
      }
    }

    if (!existing) {
      return { allowed: true };
    }

    const elapsed = Date.now() - existing.lastSentAt;
    if (elapsed < this.COOLDOWN_MS) {
      const waitSeconds = Math.ceil((this.COOLDOWN_MS - elapsed) / 1000);
      return { allowed: false, waitSeconds };
    }

    return { allowed: true };
  }

  /**
   * Creates or updates a verification code for the given email and purpose.
   */
  static async createCode(
    email: string,
    purpose: VerificationPurpose = 'login',
    sealedChallengeToken?: string | null
  ): Promise<{
    success: boolean;
    challengeId?: string;
    code?: string;
    expiresAt?: Date;
    sealedChallenge?: string;
    error?: string;
    waitSeconds?: number;
  }> {
    const normalized = email.toLowerCase().trim();
    const key = makeStoreKey(normalized, purpose);

    // Check cooldown (in-memory or cross-lambda sealed challenge)
    const cooldownCheck = this.canResend(normalized, purpose, sealedChallengeToken);
    if (!cooldownCheck.allowed) {
      return {
        success: false,
        error: `Ju lutem prisni ${cooldownCheck.waitSeconds} sekonda para se të kërkoni një kod të ri.`,
        waitSeconds: cooldownCheck.waitSeconds,
      };
    }

    const code = this.generateCode();
    const codeHash = hashCode(code);
    const challengeId = crypto.randomUUID();
    const now = Date.now();
    const expiresAt = new Date(now + this.EXPIRY_MS);

    const record: VerificationRecord = {
      challengeId,
      email: normalized,
      purpose,
      codeHash,
      attempts: 0,
      maxAttempts: this.MAX_ATTEMPTS,
      createdAt: now,
      expiresAt: expiresAt.getTime(),
      lastSentAt: now,
      verified: false,
    };

    verificationStore.set(key, record);

    // Best-effort persistence in Supabase table if migration was applied (non-blocking)
    const supabase = await getSupabaseServiceClient();
    if (supabase) {
      try {
        await supabase
          .from('auth_verification_codes')
          .insert({
            email: normalized,
            code_hash: hashScopedDbCode(purpose, code),
            attempts: 0,
            max_attempts: this.MAX_ATTEMPTS,
            expires_at: expiresAt.toISOString(),
          });
      } catch {
        // Table may not exist yet; sealed challenge & in-memory handle verification seamlessly
      }
    }

    return {
      success: true,
      challengeId,
      code,
      expiresAt,
      sealedChallenge: this.sealChallenge(record) || undefined,
    };
  }

  private static evaluateChallengeRecord(
    record: VerificationRecord,
    inputCode: string,
    storeKey?: string
  ): {
    success: boolean;
    error?: string;
    remainingAttempts?: number;
    expired?: boolean;
    updatedChallengeToken?: string;
    clearChallenge?: boolean;
  } {
    const consume = () => {
      if (storeKey) verificationStore.delete(storeKey);
      consumedChallengeIds.set(record.challengeId, record.expiresAt);
    };

    if (Date.now() > record.expiresAt) {
      consume();
      return {
        success: false,
        expired: true,
        clearChallenge: true,
        error: 'Kodi ka skaduar (vlefshmëria: 5 minuta). Ju lutem kërkoni një kod të ri.',
      };
    }

    if (record.attempts >= record.maxAttempts) {
      consume();
      return {
        success: false,
        clearChallenge: true,
        error: 'Keni tejkaluar numrin maksimal të tentativave (5). Kodi u anulua për arsye sigurie.',
      };
    }

    if (hashCode(inputCode) !== record.codeHash) {
      record.attempts += 1;
      const remaining = record.maxAttempts - record.attempts;

      if (remaining <= 0) {
        consume();
        return {
          success: false,
          remainingAttempts: 0,
          clearChallenge: true,
          error: 'Kodi është i pasaktë. Keni tejkaluar të gjitha tentativat e lejuara. Kërkoni një kod të ri.',
        };
      }

      return {
        success: false,
        remainingAttempts: remaining,
        updatedChallengeToken: this.sealChallenge(record) || undefined,
        error: `Kodi është i pasaktë. Keni edhe ${remaining} ${remaining === 1 ? 'tentativë' : 'tentativa'}.`,
      };
    }

    consume();
    return { success: true, clearChallenge: true };
  }

  /**
   * Validates the 6-digit code entered by user for the specified purpose.
   * Checks in-memory store first, then Supabase DB (if available), then sealed cross-lambda cookie.
   */
  static async verifyCode(
    email: string,
    inputCode: string,
    purpose: VerificationPurpose = 'login',
    sealedChallengeToken?: string | null
  ): Promise<{
    success: boolean;
    error?: string;
    remainingAttempts?: number;
    expired?: boolean;
    updatedChallengeToken?: string;
    clearChallenge?: boolean;
  }> {
    const normalized = email.toLowerCase().trim();
    const key = makeStoreKey(normalized, purpose);
    const memoryRecord = verificationStore.get(key);

    if (memoryRecord) {
      return this.evaluateChallengeRecord(memoryRecord, inputCode, key);
    }

    // 2. Fallback for Vercel multi-lambda: check Supabase table `auth_verification_codes` if available
    const supabase = await getSupabaseServiceClient();
    if (supabase) {
      try {
        const { data: rows, error: fetchErr } = await supabase
          .from('auth_verification_codes')
          .select('id, code_hash, attempts, max_attempts, expires_at')
          .eq('email', normalized)
          .is('verified_at', null)
          .order('created_at', { ascending: false })
          .limit(1);

        if (!fetchErr && rows && rows.length > 0) {
          const row = rows[0] as {
            id: string;
            code_hash: string;
            attempts: number;
            max_attempts: number;
            expires_at: string;
          };
          if (Date.now() > Date.parse(row.expires_at)) {
            await supabase
              .from('auth_verification_codes')
              .update({ verified_at: new Date().toISOString() })
              .eq('id', row.id);
            return {
              success: false,
              expired: true,
              clearChallenge: true,
              error: 'Kodi ka skaduar (vlefshmëria: 5 minuta). Ju lutem kërkoni një kod të ri.',
            };
          }

          if (row.attempts >= row.max_attempts) {
            return {
              success: false,
              clearChallenge: true,
              error: 'Keni tejkaluar numrin maksimal të tentativave (5). Kodi u anulua për arsye sigurie.',
            };
          }

          if (hashScopedDbCode(purpose, inputCode) !== row.code_hash) {
            const nextAttempts = row.attempts + 1;
            const remaining = row.max_attempts - nextAttempts;
            await supabase
              .from('auth_verification_codes')
              .update({ attempts: nextAttempts })
              .eq('id', row.id);
            if (remaining <= 0) {
              return {
                success: false,
                remainingAttempts: 0,
                clearChallenge: true,
                error: 'Kodi është i pasaktë. Keni tejkaluar të gjitha tentativat e lejuara. Kërkoni një kod të ri.',
              };
            }
            return {
              success: false,
              remainingAttempts: remaining,
              error: `Kodi është i pasaktë. Keni edhe ${remaining} ${remaining === 1 ? 'tentativë' : 'tentativa'}.`,
            };
          }

          await supabase
            .from('auth_verification_codes')
            .update({ verified_at: new Date().toISOString() })
            .eq('id', row.id);
          return { success: true, clearChallenge: true };
        }
      } catch {
        // Ignore if table doesn't exist; fall through to sealed challenge
      }
    }

    // 3. Fallback for Vercel multi-lambda without DB table: AES-256-GCM sealed HttpOnly challenge cookie
    const sealed = this.unsealChallenge(sealedChallengeToken);
    if (
      sealed &&
      sealed.email === normalized &&
      sealed.purpose === purpose &&
      !consumedChallengeIds.has(sealed.challengeId)
    ) {
      return this.evaluateChallengeRecord(sealed, inputCode);
    }

    return {
      success: false,
      clearChallenge: true,
      error: 'Nuk u gjet asnjë kërkesë aktive për verifikim. Ju lutem kërkoni një kod të ri.',
    };
  }

  /**
   * Retrieves status for an ongoing verification (without exposing code).
   */
  static getStatus(email: string, purpose: VerificationPurpose = 'login'): {
    hasActiveCode: boolean;
    secondsRemaining?: number;
    canResend: boolean;
    resendWaitSeconds?: number;
  } {
    const normalized = email.toLowerCase().trim();
    const key = makeStoreKey(normalized, purpose);
    const record = verificationStore.get(key) || verificationStore.get(normalized);

    if (!record) {
      return { hasActiveCode: false, canResend: true };
    }

    const now = Date.now();
    if (now > record.expiresAt) {
      verificationStore.delete(key);
      return { hasActiveCode: false, canResend: true };
    }

    const secondsRemaining = Math.max(0, Math.ceil((record.expiresAt - now) / 1000));
    const resendCheck = this.canResend(normalized, purpose);

    return {
      hasActiveCode: true,
      secondsRemaining,
      canResend: resendCheck.allowed,
      resendWaitSeconds: resendCheck.waitSeconds,
    };
  }
}
