import fs from 'fs';
import crypto from 'crypto';
import { getDataFilePath, ensureDataDir } from '@/lib/storage/data-dir';

export interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'user' | 'agency' | 'admin';
  passwordHash: string;
  salt: string;
  agencyName?: string;
  arbkLicense?: string;
  municipality?: string;
  createdAt: string;
  isVerified: boolean;
}

let inMemoryUsers: Map<string, UserRecord> = new Map();
let isInitialized = false;

function getUsersFile(): string {
  return getDataFilePath('users.json');
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

function getBootstrapAdminEmails(): string[] {
  if (process.env.ALLOW_ADMIN_BOOTSTRAP !== 'true') return [];
  const raw = process.env.BOOTSTRAP_ADMIN_EMAIL || '';
  return raw
    .split(',')
    .map((entry) => entry.toLowerCase().trim())
    .filter((entry) => Boolean(entry && entry.includes('@')));
}

function loadUsersFromDisk() {
  if (isInitialized) return;
  ensureDataDir();
  try {
    const usersFile = getUsersFile();
    if (fs.existsSync(usersFile)) {
      const raw = fs.readFileSync(usersFile, 'utf8');
      const parsed: UserRecord[] = JSON.parse(raw);
      inMemoryUsers = new Map(parsed.map((u) => [u.email.toLowerCase().trim(), u]));
    }
  } catch (err) {
    console.error('Failed to load users from disk:', err);
  }

  // Controlled one-time/container bootstrap ONLY when explicitly opted-in via environment variables.
  // Supports comma-separated BOOTSTRAP_ADMIN_EMAIL values; password login bootstrap requires >= 12 char BOOTSTRAP_ADMIN_PASSWORD.
  if (process.env.ALLOW_ADMIN_BOOTSTRAP === 'true') {
    const adminEmails = getBootstrapAdminEmails();
    const adminPass = process.env.BOOTSTRAP_ADMIN_PASSWORD || '';
    const adminName = (process.env.BOOTSTRAP_ADMIN_NAME || 'Administrator PronaX').trim();

    if (adminPass && adminPass.length < 12) {
      console.warn('[auth] BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters; skipping password bootstrap.');
    }

    if (adminEmails.length > 0 && adminPass.length >= 12) {
      let changed = false;
      for (const adminEmail of adminEmails) {
        const existing = inMemoryUsers.get(adminEmail);
        if (!existing || existing.role !== 'admin') {
          const salt = crypto.randomBytes(16).toString('hex');
          const passwordHash = hashPassword(adminPass, salt);
          inMemoryUsers.set(adminEmail, {
            id: existing?.id || `usr_admin_${Date.now().toString().slice(-6)}`,
            email: adminEmail,
            fullName: existing?.fullName || adminName,
            phone: existing?.phone || '',
            role: 'admin',
            passwordHash,
            salt,
            createdAt: existing?.createdAt || new Date().toISOString(),
            isVerified: true,
          });
          changed = true;
        }
      }
      if (changed) saveUsersToDisk();
    }
  }

  isInitialized = true;
}

function saveUsersToDisk() {
  try {
    ensureDataDir();
    const usersFile = getUsersFile();
    const array = Array.from(inMemoryUsers.values());
    const tmpPath = `${usersFile}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(array, null, 2), 'utf8');
    fs.renameSync(tmpPath, usersFile);
  } catch (err) {
    console.error('Failed to save users to disk:', err);
  }
}

export class UserStore {
  static isBootstrapAdminEmail(email: string): boolean {
    if (!email) return false;
    return getBootstrapAdminEmails().includes(email.toLowerCase().trim());
  }

  static getAll(): UserRecord[] {
    loadUsersFromDisk();
    return Array.from(inMemoryUsers.values());
  }

  static findByEmail(email: string): UserRecord | null {
    loadUsersFromDisk();
    if (!email) return null;
    return inMemoryUsers.get(email.toLowerCase().trim()) || null;
  }

  static createUser(params: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role?: 'user' | 'agency' | 'admin';
    agencyName?: string;
    arbkLicense?: string;
    municipality?: string;
  }): { success: boolean; user?: UserRecord; error?: string } {
    loadUsersFromDisk();
    const normalizedEmail = params.email.toLowerCase().trim();

    if (inMemoryUsers.has(normalizedEmail)) {
      return {
        success: false,
        error: 'Një llogari me këtë adresë email ekziston tashmë në PronaX. Ju lutem kyçuni.',
      };
    }

    if (!params.password || params.password.length < 8) {
      return {
        success: false,
        error: 'Fjalëkalimi duhet të ketë të paktën 8 karaktere.',
      };
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(params.password, salt);
    const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const user: UserRecord = {
      id,
      email: normalizedEmail,
      fullName: params.fullName.trim(),
      phone: params.phone.trim(),
      role: params.role || 'user',
      passwordHash,
      salt,
      agencyName: params.agencyName?.trim(),
      arbkLicense: params.arbkLicense?.trim(),
      municipality: params.municipality?.trim(),
      createdAt: new Date().toISOString(),
      isVerified: true, // Activated on registration
    };

    inMemoryUsers.set(normalizedEmail, user);
    saveUsersToDisk();

    return { success: true, user };
  }

  static verifyPassword(email: string, passwordAttempt: string): boolean {
    const user = this.findByEmail(email);
    if (!user) return false;
    const testHash = hashPassword(passwordAttempt, user.salt);
    return testHash === user.passwordHash;
  }

  static updatePassword(email: string, newPassword: string): { success: boolean; error?: string } {
    loadUsersFromDisk();
    if (!email || !newPassword || newPassword.length < 8) {
      return { success: false, error: 'Fjalëkalimi duhet të ketë të paktën 8 karaktere.' };
    }
    const normalizedEmail = email.toLowerCase().trim();
    const existing = inMemoryUsers.get(normalizedEmail);
    if (!existing) {
      return { success: false, error: 'Përdoruesi nuk u gjet në depon lokale.' };
    }
    const salt = crypto.randomBytes(16).toString('hex');
    existing.salt = salt;
    existing.passwordHash = hashPassword(newPassword, salt);
    existing.isVerified = true;
    saveUsersToDisk();
    return { success: true };
  }

  static upsertOAuthUser(params: {
    email: string;
    fullName: string;
    avatarUrl?: string;
    provider: 'google';
  }): UserRecord {
    loadUsersFromDisk();
    const normalizedEmail = params.email.toLowerCase().trim();
    const existing = inMemoryUsers.get(normalizedEmail);
    const shouldBootstrapAdmin = getBootstrapAdminEmails().includes(normalizedEmail);

    if (existing) {
      existing.isVerified = true;
      if (!existing.fullName && params.fullName) existing.fullName = params.fullName;
      if (shouldBootstrapAdmin && existing.role !== 'admin') {
        existing.role = 'admin';
      }
      saveUsersToDisk();
      return existing;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(crypto.randomBytes(32).toString('hex'), salt);
    const id = `usr_g_${Date.now().toString().slice(-6)}`;

    const newUser: UserRecord = {
      id,
      email: normalizedEmail,
      fullName: params.fullName || normalizedEmail.split('@')[0],
      phone: '',
      role: shouldBootstrapAdmin ? 'admin' : 'user',
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
      isVerified: true,
    };

    inMemoryUsers.set(normalizedEmail, newUser);
    saveUsersToDisk();
    return newUser;
  }
}
