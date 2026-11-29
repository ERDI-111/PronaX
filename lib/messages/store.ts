import fs from 'fs';
import { ensureDataDir, getDataFilePath } from '@/lib/storage/data-dir';

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  property_id?: string;
  property_title?: string;
  recipient_email?: string;
  email_delivery_status?: 'accepted' | 'simulated' | 'failed';
  is_read: boolean;
  created_at: string;
}

const MAX_MESSAGES = 500;
let inMemoryMessages: ContactMessageRecord[] = [];
let loadedFromDisk = false;

function getMessagesFile(): string {
  return getDataFilePath('messages.json');
}

function loadMessagesFromDisk() {
  if (loadedFromDisk) return;
  loadedFromDisk = true;
  try {
    ensureDataDir();
    const file = getMessagesFile();
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        inMemoryMessages = parsed.slice(0, MAX_MESSAGES);
      }
    }
  } catch (err) {
    console.error('Failed to load messages from disk:', err);
  }
}

function saveMessagesToDisk() {
  try {
    ensureDataDir();
    const file = getMessagesFile();
    const tmpPath = `${file}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(inMemoryMessages.slice(0, MAX_MESSAGES), null, 2), 'utf8');
    fs.renameSync(tmpPath, file);
  } catch (err) {
    console.error('Failed to save messages to disk:', err);
  }
}

async function getSupabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key || url.includes('your-project')) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function rowToMessage(row: Record<string, any>): ContactMessageRecord {
  return {
    id: String(row.id),
    name: row.sender_name || '',
    email: row.sender_email || '',
    phone: row.sender_phone || undefined,
    subject: row.subject || undefined,
    message: row.message || '',
    property_id: row.property_id || undefined,
    property_title: row.property_title || undefined,
    recipient_email: row.recipient_email || undefined,
    email_delivery_status: row.email_delivery_status || undefined,
    is_read: Boolean(row.is_read),
    created_at: row.created_at || new Date().toISOString(),
  };
}

export class MessageStore {
  static async addMessage(
    message: Omit<ContactMessageRecord, 'id' | 'is_read' | 'created_at'>
  ): Promise<ContactMessageRecord> {
    loadMessagesFromDisk();

    const record: ContactMessageRecord = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ...message,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    inMemoryMessages.unshift(record);
    if (inMemoryMessages.length > MAX_MESSAGES) {
      inMemoryMessages = inMemoryMessages.slice(0, MAX_MESSAGES);
    }
    saveMessagesToDisk();

    // Persist to Supabase `contact_messages` (authoritative on Vercel)
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { error } = await sb.from('contact_messages').insert({
          id: record.id,
          sender_name: record.name,
          sender_email: record.email,
          sender_phone: record.phone || null,
          subject: record.subject || null,
          message: record.message,
          property_id: record.property_id || null,
          property_title: record.property_title || null,
          recipient_email: record.recipient_email || 'pronaxestate@outlook.com',
          email_delivery_status: record.email_delivery_status || 'simulated',
          is_read: false,
          created_at: record.created_at,
        });
        if (error) {
          console.warn('[MessageStore] Supabase insert warning:', error.message);
        }
      }
    } catch (err) {
      console.warn('Could not persist message to Supabase, saved to local store:', err);
    }

    return record;
  }

  static async updateDeliveryStatus(
    id: string,
    status: 'accepted' | 'simulated' | 'failed'
  ): Promise<void> {
    loadMessagesFromDisk();
    const msg = inMemoryMessages.find((m) => m.id === id);
    if (msg) {
      msg.email_delivery_status = status;
      saveMessagesToDisk();
    }

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        await sb
          .from('contact_messages')
          .update({ email_delivery_status: status })
          .eq('id', id);
      }
    } catch {}
  }

  static async markAsRead(id: string): Promise<boolean> {
    loadMessagesFromDisk();
    let updated = false;
    const msg = inMemoryMessages.find((m) => m.id === id);
    if (msg) {
      msg.is_read = true;
      saveMessagesToDisk();
      updated = true;
    }

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { error } = await sb
          .from('contact_messages')
          .update({ is_read: true })
          .eq('id', id);
        if (!error) updated = true;
      }
    } catch {}

    return updated;
  }

  static async getMessages(): Promise<ContactMessageRecord[]> {
    loadMessagesFromDisk();

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('contact_messages')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(MAX_MESSAGES);

        if (!error && Array.isArray(data)) {
          const sbList = data.map((r) => rowToMessage(r as Record<string, any>));
          // Merge any disk-only messages not yet in Supabase
          const seenIds = new Set(sbList.map((m) => m.id));
          for (const localMsg of inMemoryMessages) {
            if (!seenIds.has(localMsg.id)) sbList.push(localMsg);
          }
          return sbList;
        }
      }
    } catch {}

    return [...inMemoryMessages];
  }

  static async getUnreadCount(): Promise<number> {
    const msgs = await this.getMessages();
    return msgs.filter((m) => !m.is_read).length;
  }

  /**
   * Returns messages for a specific sender email, each enriched with their replies.
   * Used by the buyer's /dashboard/mesazhet page so they can see the full thread.
   */
  static async getMessagesWithRepliesForEmail(email: string): Promise<(ContactMessageRecord & { replies: { id: string; reply_text: string; sender_name: string; created_at: string }[] })[]> {
    const allMsgs = await this.getMessages();
    const userMsgs = allMsgs.filter(
      (m) => (m.email || '').toLowerCase().trim() === email.toLowerCase().trim()
    );

    // Fetch replies from Supabase if available
    try {
      const sb = await getSupabaseAdmin();
      if (sb && userMsgs.length > 0) {
        const ids = userMsgs.map((m) => m.id);
        const { data: repliesData } = await sb
          .from('message_replies')
          .select('*')
          .in('message_id', ids)
          .order('created_at', { ascending: true });

        const repliesByMsg: Record<string, { id: string; reply_text: string; sender_name: string; created_at: string }[]> = {};
        for (const r of repliesData || []) {
          if (!repliesByMsg[r.message_id]) repliesByMsg[r.message_id] = [];
          repliesByMsg[r.message_id].push({
            id: r.id,
            reply_text: r.reply_text,
            sender_name: r.sender_name || 'Ekipi PronaX',
            created_at: r.created_at,
          });
        }

        return userMsgs.map((m) => ({ ...m, replies: repliesByMsg[m.id] || [] }));
      }
    } catch {}

    return userMsgs.map((m) => ({ ...m, replies: [] }));
  }
}
