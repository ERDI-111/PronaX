import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { ensureDataDir, getDataFilePath } from '@/lib/storage/data-dir';
import { SavedSearchFilters, SavedSearchRecord } from './types';

function getSavedSearchesFile() {
  return getDataFilePath('saved-searches.json');
}

function readDiskList(): SavedSearchRecord[] {
  const filePath = getSavedSearchesFile();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (e) {
    console.error(`Failed to read ${path.basename(filePath)}:`, e);
  }
  return [];
}

function writeDiskList(list: SavedSearchRecord[]) {
  const filePath = getSavedSearchesFile();
  try {
    ensureDataDir();
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(list, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch (e) {
    console.error(`Failed to write ${path.basename(filePath)}:`, e);
  }
}

async function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || url.includes('your-project')) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key);
}

function rowToRecord(row: any): SavedSearchRecord {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    email: String(row.email).toLowerCase().trim(),
    name: String(row.name || ''),
    filters: (row.filters && typeof row.filters === 'object' ? row.filters : {}) as SavedSearchFilters,
    notify_email: row.notify_email !== false,
    is_active: row.is_active !== false,
    match_count: Number(row.match_count || 0),
    last_notified_at: row.last_notified_at ?? null,
    unsubscribe_token: String(row.unsubscribe_token || ''),
    created_at: String(row.created_at || new Date().toISOString()),
  };
}

export class SavedSearchStore {
  static async create(input: {
    user_id: string;
    email: string;
    name: string;
    filters: SavedSearchFilters;
    notify_email?: boolean;
  }): Promise<SavedSearchRecord> {
    const now = new Date().toISOString();
    const record: SavedSearchRecord = {
      id: `ss_${crypto.randomUUID()}`,
      user_id: input.user_id.trim(),
      email: input.email.toLowerCase().trim(),
      name: input.name.trim(),
      filters: input.filters,
      notify_email: input.notify_email !== false,
      is_active: true,
      match_count: 0,
      last_notified_at: null,
      unsubscribe_token: crypto.randomBytes(16).toString('hex'),
      created_at: now,
    };

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('saved_search_alerts')
          .insert(record)
          .select('*')
          .single();
        if (!error && data) {
          return rowToRecord(data);
        }
      }
    } catch {}

    const list = readDiskList();
    list.unshift(record);
    writeDiskList(list);
    return record;
  }

  static async listByUserOrEmail(userId?: string, email?: string): Promise<SavedSearchRecord[]> {
    const cleanUserId = userId?.trim();
    const cleanEmail = email?.toLowerCase().trim();
    if (!cleanUserId && !cleanEmail) return [];

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        let query = sb.from('saved_search_alerts').select('*');
        if (cleanUserId && cleanEmail) {
          query = query.or(`user_id.eq.${cleanUserId},email.eq.${cleanEmail}`);
        } else if (cleanUserId) {
          query = query.eq('user_id', cleanUserId);
        } else if (cleanEmail) {
          query = query.eq('email', cleanEmail);
        }
        const { data, error } = await query.order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          return data.map(rowToRecord);
        }
      }
    } catch {}

    return readDiskList()
      .filter(
        (item) =>
          (cleanUserId && item.user_id === cleanUserId) ||
          (cleanEmail && item.email.toLowerCase() === cleanEmail)
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  static async listAllActive(): Promise<SavedSearchRecord[]> {
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('saved_search_alerts')
          .select('*')
          .eq('is_active', true);
        if (!error && Array.isArray(data)) {
          return data.map(rowToRecord);
        }
      }
    } catch {}

    return readDiskList().filter((item) => item.is_active);
  }

  static async getById(id: string): Promise<SavedSearchRecord | null> {
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('saved_search_alerts')
          .select('*')
          .eq('id', id)
          .single();
        if (!error && data) return rowToRecord(data);
      }
    } catch {}

    return readDiskList().find((item) => item.id === id) ?? null;
  }

  static async update(
    id: string,
    patch: Partial<Pick<SavedSearchRecord, 'name' | 'notify_email' | 'is_active' | 'match_count' | 'last_notified_at'>>
  ): Promise<SavedSearchRecord | null> {
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('saved_search_alerts')
          .update(patch)
          .eq('id', id)
          .select('*')
          .single();
        if (!error && data) return rowToRecord(data);
      }
    } catch {}

    const list = readDiskList();
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    writeDiskList(list);
    return list[idx];
  }

  static async deleteById(id: string): Promise<boolean> {
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { error } = await sb.from('saved_search_alerts').delete().eq('id', id);
        if (!error) return true;
      }
    } catch {}

    const list = readDiskList();
    const next = list.filter((item) => item.id !== id);
    if (next.length === list.length) return false;
    writeDiskList(next);
    return true;
  }

  static async deleteByUnsubscribeToken(id: string, token: string): Promise<boolean> {
    const existing = await this.getById(id);
    if (!existing || !token || existing.unsubscribe_token !== token) return false;
    return this.deleteById(id);
  }
}
