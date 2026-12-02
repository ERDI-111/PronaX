import fs from 'fs';
import { ensureDataDir, getDataFilePath } from '@/lib/storage/data-dir';

export interface UserProfileRecord {
  id: string;
  user_id?: string | null;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  cover_url?: string | null;
  bio?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  municipality?: string | null;
  address?: string | null;
  account_type: 'user' | 'agency';
  agency_name?: string | null;
  arbk_license?: string | null;
  website?: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

function getProfilesFile(): string {
  return getDataFilePath('profiles.json');
}

function loadLocalProfiles(): Record<string, UserProfileRecord> {
  try {
    ensureDataDir();
    const file = getProfilesFile();
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (err) {
    console.error('[ProfileStore] Failed to load local profiles:', err);
  }
  return {};
}

function saveLocalProfiles(map: Record<string, UserProfileRecord>) {
  try {
    ensureDataDir();
    const file = getProfilesFile();
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(map, null, 2), 'utf8');
    fs.renameSync(tmp, file);
  } catch (err) {
    console.error('[ProfileStore] Failed to save local profiles:', err);
  }
}

async function getSupabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key || url.includes('your-project')) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function rowToProfile(row: Record<string, any>): UserProfileRecord {
  return {
    id: String(row.id),
    user_id: row.user_id ?? null,
    email: String(row.email).toLowerCase().trim(),
    full_name: String(row.full_name || ''),
    avatar_url: row.avatar_url ?? null,
    cover_url: row.cover_url ?? null,
    bio: row.bio ?? null,
    phone: row.phone ?? null,
    whatsapp: row.whatsapp ?? null,
    municipality: row.municipality ?? null,
    address: row.address ?? null,
    account_type: row.account_type === 'agency' ? 'agency' : 'user',
    agency_name: row.agency_name ?? null,
    arbk_license: row.arbk_license ?? null,
    website: row.website ?? null,
    is_verified: Boolean(row.is_verified),
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at || new Date().toISOString(),
  };
}

export class ProfileStore {
  static async getByEmail(email: string): Promise<UserProfileRecord | null> {
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail) return null;

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('user_profiles')
          .select('*')
          .eq('email', cleanEmail)
          .maybeSingle();
        if (!error && data) return rowToProfile(data);
      }
    } catch {}

    const map = loadLocalProfiles();
    return map[cleanEmail] || null;
  }

  static async getByIdOrEmail(identifier: string): Promise<UserProfileRecord | null> {
    const clean = decodeURIComponent(identifier).trim();
    if (!clean) return null;
    const lower = clean.toLowerCase();

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('user_profiles')
          .select('*')
          .or(`id.eq.${clean},user_id.eq.${clean},email.eq.${lower}`)
          .limit(1)
          .maybeSingle();
        if (!error && data) return rowToProfile(data);
      }
    } catch {}

    const map = loadLocalProfiles();
    if (map[lower]) return map[lower];
    return Object.values(map).find((p) => p.id === clean || p.user_id === clean) || null;
  }

  static async upsertProfile(input: {
    user_id?: string | null;
    email: string;
    full_name: string;
    avatar_url?: string | null;
    cover_url?: string | null;
    bio?: string | null;
    phone?: string | null;
    whatsapp?: string | null;
    municipality?: string | null;
    address?: string | null;
    account_type?: 'user' | 'agency';
    agency_name?: string | null;
    arbk_license?: string | null;
    website?: string | null;
    is_verified?: boolean;
  }): Promise<UserProfileRecord> {
    const cleanEmail = input.email.toLowerCase().trim();
    const existing = await this.getByEmail(cleanEmail);
    const now = new Date().toISOString();

    const record: UserProfileRecord = {
      id: existing?.id || input.user_id || `prof_${Date.now().toString(36)}`,
      user_id: input.user_id ?? existing?.user_id ?? null,
      email: cleanEmail,
      full_name: input.full_name.trim() || existing?.full_name || cleanEmail.split('@')[0],
      avatar_url: input.avatar_url !== undefined ? input.avatar_url : (existing?.avatar_url ?? null),
      cover_url: input.cover_url !== undefined ? input.cover_url : (existing?.cover_url ?? null),
      bio: input.bio !== undefined ? input.bio : (existing?.bio ?? null),
      phone: input.phone !== undefined ? input.phone : (existing?.phone ?? null),
      whatsapp: input.whatsapp !== undefined ? input.whatsapp : (existing?.whatsapp ?? null),
      municipality: input.municipality !== undefined ? input.municipality : (existing?.municipality ?? null),
      address: input.address !== undefined ? input.address : (existing?.address ?? null),
      account_type: input.account_type ?? existing?.account_type ?? 'user',
      agency_name: input.agency_name !== undefined ? input.agency_name : (existing?.agency_name ?? null),
      arbk_license: input.arbk_license !== undefined ? input.arbk_license : (existing?.arbk_license ?? null),
      website: input.website !== undefined ? input.website : (existing?.website ?? null),
      is_verified: input.is_verified !== undefined ? input.is_verified : (existing?.is_verified ?? false),
      created_at: existing?.created_at || now,
      updated_at: now,
    };

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { error } = await sb
          .from('user_profiles')
          .upsert(record, { onConflict: 'email' });
        if (error) {
          console.warn('[ProfileStore] Supabase upsert warning:', error.message);
        }
      }
    } catch (err) {
      console.warn('[ProfileStore] Supabase upsert fallback:', err);
    }

    const map = loadLocalProfiles();
    map[cleanEmail] = record;
    saveLocalProfiles(map);
    return record;
  }

  static async listAgencies(): Promise<UserProfileRecord[]> {
    const byEmail = new Map<string, UserProfileRecord>();

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('user_profiles')
          .select('*')
          .eq('account_type', 'agency');
        if (!error && Array.isArray(data)) {
          for (const row of data) {
            const p = rowToProfile(row);
            byEmail.set(p.email, p);
          }
        }
      }
    } catch {}

    const localMap = loadLocalProfiles();
    for (const prof of Object.values(localMap)) {
      if (prof.account_type === 'agency' && !byEmail.has(prof.email)) {
        byEmail.set(prof.email, prof);
      }
    }

    return Array.from(byEmail.values());
  }
}
