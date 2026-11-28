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

    // Save to Supabase if available
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(supabaseUrl, supabaseKey);
        await supabase.from('messages').insert({
          id: record.id,
          sender_name: record.name,
          sender_email: record.email,
          sender_phone: record.phone || null,
          subject: record.subject || null,
          message: record.message,
          property_id: record.property_id || null,
          property_title: record.property_title || null,
          recipient_email: record.recipient_email || 'pronaxestate@outlook.com',
          created_at: record.created_at,
        });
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
  }

  static async markAsRead(id: string): Promise<boolean> {
    loadMessagesFromDisk();
    const msg = inMemoryMessages.find((m) => m.id === id);
    if (!msg) return false;
    msg.is_read = true;
    saveMessagesToDisk();
    return true;
  }

  static async getMessages(): Promise<ContactMessageRecord[]> {
    loadMessagesFromDisk();
    return [...inMemoryMessages];
  }

  static async getUnreadCount(): Promise<number> {
    loadMessagesFromDisk();
    return inMemoryMessages.filter((m) => !m.is_read).length;
  }
}
