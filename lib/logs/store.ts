import fs from 'fs';
import { NextRequest } from 'next/server';
import { ensureDataDir, getDataFilePath } from '@/lib/storage/data-dir';

export type LogCategory = 'auth' | 'property' | 'profile' | 'message' | 'moderation' | 'system';
export type LogStatus = 'success' | 'warning' | 'error';

export interface ActivityLogRecord {
  id: string;
  event_type: string;
  category: LogCategory;
  actor_email?: string | null;
  actor_name?: string | null;
  actor_role?: string | null;
  target_id?: string | null;
  target_label?: string | null;
  description: string;
  ip_address?: string | null;
  user_agent?: string | null;
  status: LogStatus;
  metadata?: Record<string, any> | null;
  created_at: string;
}

const MAX_LOCAL_LOGS = 500;
let inMemoryLogs: ActivityLogRecord[] = [];
let loadedFromDisk = false;

function getLogsFile(): string {
  return getDataFilePath('activity-logs.json');
}

function loadLocalLogs() {
  if (loadedFromDisk) return;
  loadedFromDisk = true;
  try {
    ensureDataDir();
    const file = getLogsFile();
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        inMemoryLogs = parsed.slice(0, MAX_LOCAL_LOGS);
      }
    }
  } catch (err) {
    console.error('[ActivityLogger] Failed to load local logs:', err);
  }
}

function saveLocalLogs() {
  try {
    ensureDataDir();
    const file = getLogsFile();
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(inMemoryLogs.slice(0, MAX_LOCAL_LOGS), null, 2), 'utf8');
    fs.renameSync(tmp, file);
  } catch (err) {
    console.error('[ActivityLogger] Failed to save local logs:', err);
  }
}

async function getSupabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key || url.includes('your-project')) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export function extractRequestMeta(req?: NextRequest | Request): { ip?: string; userAgent?: string } {
  if (!req) return {};
  const headers = req.headers;
  const forwarded = headers.get('x-forwarded-for');
  const ip = (forwarded ? forwarded.split(',')[0].trim() : null) || headers.get('x-real-ip') || undefined;
  const userAgent = headers.get('user-agent')?.slice(0, 220) || undefined;
  return { ip, userAgent };
}

export class ActivityLogger {
  /**
   * Records a platform event to Supabase `activity_logs` and local disk fallback.
   * Never throws — safe to await or fire-and-forget.
   */
  static async log(params: {
    event_type: string;
    category: LogCategory;
    description: string;
    actor_email?: string | null;
    actor_name?: string | null;
    actor_role?: string | null;
    target_id?: string | null;
    target_label?: string | null;
    ip_address?: string | null;
    user_agent?: string | null;
    req?: NextRequest | Request;
    status?: LogStatus;
    metadata?: Record<string, any> | null;
  }): Promise<void> {
    try {
      loadLocalLogs();
      const reqMeta = extractRequestMeta(params.req);
      const record: ActivityLogRecord = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        event_type: params.event_type,
        category: params.category,
        actor_email: params.actor_email ? params.actor_email.toLowerCase().trim() : null,
        actor_name: params.actor_name?.trim() || null,
        actor_role: params.actor_role || 'guest',
        target_id: params.target_id || null,
        target_label: params.target_label || null,
        description: params.description,
        ip_address: params.ip_address || reqMeta.ip || null,
        user_agent: params.user_agent || reqMeta.userAgent || null,
        status: params.status || 'success',
        metadata: params.metadata || null,
        created_at: new Date().toISOString(),
      };

      inMemoryLogs.unshift(record);
      if (inMemoryLogs.length > MAX_LOCAL_LOGS) inMemoryLogs.length = MAX_LOCAL_LOGS;
      saveLocalLogs();

      const sb = await getSupabaseAdmin();
      if (sb) {
        const { error } = await sb.from('activity_logs').insert(record);
        if (error) {
          console.warn('[ActivityLogger] Supabase insert warning:', error.message);
        }
      }
    } catch (err) {
      console.warn('[ActivityLogger] Log error:', err);
    }
  }

  static async getLogs(limit = 300): Promise<ActivityLogRecord[]> {
    loadLocalLogs();
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('activity_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit);

        if (!error && Array.isArray(data)) {
          const seen = new Set(data.map((r: any) => r.id));
          const merged = [...(data as ActivityLogRecord[])];
          for (const local of inMemoryLogs) {
            if (!seen.has(local.id)) merged.push(local);
          }
          merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          return merged.slice(0, limit);
        }
      }
    } catch {}

    return [...inMemoryLogs].slice(0, limit);
  }
}
