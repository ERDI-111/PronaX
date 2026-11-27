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

  // No automatic admin seeding on normal startup.
  // Use the explicit CLI bootstrap procedure (scripts/bootstrap-admin.cjs) instead.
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

  static upsertOAuthUser(params: {
    email: string;
    fullName: string;
    avatarUrl?: string;
    provider: 'google';
  }): UserRecord {
    loadUsersFromDisk();
    const normalizedEmail = params.email.toLowerCase().trim();
    const existing = inMemoryUsers.get(normalizedEmail);

    if (existing) {
      existing.isVerified = true;
      if (!existing.fullName && params.fullName) existing.fullName = params.fullName;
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
      role: 'user',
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
