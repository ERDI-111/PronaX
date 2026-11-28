import fs from 'fs';
import path from 'path';
import { ensureDataDir, getDataFilePath } from '@/lib/storage/data-dir';
import { PaymentRecord, PaymentEventRecord, ListingRenewalRecord, PropertySummary } from './types';
import { InAppNotification } from '../notifications/types';

// Disk persistence for production & local development (data/properties.json)
function getPropertiesFile() { return getDataFilePath('properties.json'); }
function getPaymentsFile() { return getDataFilePath('payments.json'); }
function getEventsFile() { return getDataFilePath('payment-events.json'); }
function getRenewalsFile() { return getDataFilePath('renewals.json'); }
function getNotificationsFile() { return getDataFilePath('notifications.json'); }

function writeJsonFile(filePath: string, data: unknown) {
  try {
    ensureDataDir();
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch (e) {
    console.error(`Failed to save ${path.basename(filePath)} to disk:`, e);
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw) as T;
    }
  } catch (e) {
    console.error(`Failed to load ${path.basename(filePath)} from disk:`, e);
  }
  return fallback;
}

function saveToDisk(data: Record<string, PropertySummary>) {
  writeJsonFile(getPropertiesFile(), data);
}

function loadFromDisk(): Record<string, PropertySummary> {
  return readJsonFile<Record<string, PropertySummary>>(getPropertiesFile(), {});
}

function getPropertiesMap(): Record<string, PropertySummary> {
  return loadFromDisk();
}

function getPaymentsMap(): Record<string, PaymentRecord> {
  return readJsonFile<Record<string, PaymentRecord>>(getPaymentsFile(), {});
}

function savePaymentsMap(data: Record<string, PaymentRecord>) {
  writeJsonFile(getPaymentsFile(), data);
}

function getEventsList(): PaymentEventRecord[] {
  return readJsonFile<PaymentEventRecord[]>(getEventsFile(), []);
}

function saveEventsList(data: PaymentEventRecord[]) {
  writeJsonFile(getEventsFile(), data);
}

function getRenewalsList(): ListingRenewalRecord[] {
  return readJsonFile<ListingRenewalRecord[]>(getRenewalsFile(), []);
}

function saveRenewalsList(data: ListingRenewalRecord[]) {
  writeJsonFile(getRenewalsFile(), data);
}

function getNotificationsList(): InAppNotification[] {
  return readJsonFile<InAppNotification[]>(getNotificationsFile(), []);
}

function saveNotificationsList(data: InAppNotification[]) {
  writeJsonFile(getNotificationsFile(), data);
}

async function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || url.includes('your-project')) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key);
}

export class PaymentStore {
  // Properties
  static async createProperty(property: PropertySummary): Promise<PropertySummary> {
    const props = getPropertiesMap();
    props[property.id] = { ...property };
    saveToDisk(props);
    return props[property.id];
  }

  static async updateProperty(id: string, updates: Partial<PropertySummary>): Promise<PropertySummary | null> {
    const props = getPropertiesMap();
    const prop = props[id];
    if (!prop) return null;
    props[id] = {
      ...prop,
      ...updates,
      id, // protect id from being overwritten
    };
    saveToDisk(props);
    return props[id];
  }

  static async deleteProperty(id: string): Promise<boolean> {
    const props = getPropertiesMap();
    if (props[id]) {
      delete props[id];
      saveToDisk(props);
      return true;
    }
    return false;
  }

  static async getProperty(id: string): Promise<PropertySummary | null> {
    const props = getPropertiesMap();
    if (props[id]) return props[id];
    const bySlug = Object.values(props).find(p => p.slug === id);
    if (bySlug) return bySlug;
    return null;
  }

  static async getAllProperties(): Promise<PropertySummary[]> {
    return Object.values(getPropertiesMap());
  }

  static async getUserProperties(userId: string): Promise<PropertySummary[]> {
    return Object.values(getPropertiesMap()).filter(p => p.owner_id === userId);
  }

  /**
   * Strictly public search & map listings:
   * Enforces: status === 'published' AND expires_at > NOW()
   * Expired properties are never visible publicly!
   */
  static async getPublicProperties(): Promise<PropertySummary[]> {
    const now = new Date();
    return Object.values(getPropertiesMap()).filter(p => {
      if (p.status !== 'published') return false;
      if (p.expires_at && new Date(p.expires_at) <= now) return false;
      return true;
    });
  }

  static async searchProperties(params: {
    q?: string;
    tipi?: string;
    kategoria?: string;
    komuna?: string;
    vendbanimi?: string;
    cmimi_min?: number;
    cmimi_max?: number;
    siperfaqja_min?: number;
    siperfaqja_max?: number;
    dhoma?: number;
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'area_desc';
    page?: number;
    per_page?: number;
    includePending?: boolean;
  }): Promise<{ properties: PropertySummary[]; total: number; page: number; per_page: number; total_pages: number }> {
    let list = Object.values(getPropertiesMap());

    if (!params.includePending) {
      const now = new Date();
      list = list.filter(p => {
        if (p.status !== 'published') return false;
        if (p.expires_at && new Date(p.expires_at) <= now) return false;
        return true;
      });
    }

    if (params.q) {
      const q = params.q.toLowerCase().trim();
      list = list.filter(p => 
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.address && p.address.toLowerCase().includes(q)) ||
        (p.municipality_id && p.municipality_id.toLowerCase().includes(q)) ||
        (p.settlement_id && p.settlement_id.toLowerCase().includes(q))
      );
    }

    if (params.tipi && params.tipi !== 'te-gjitha') {
      list = list.filter(p => p.listing_type === params.tipi);
    }
    if (params.kategoria && params.kategoria !== 'te-gjitha') {
      list = list.filter(p => p.property_type === params.kategoria);
    }
    if (params.komuna && params.komuna !== 'te-gjitha') {
      list = list.filter(p => p.municipality_id === params.komuna);
    }
    if (params.vendbanimi) {
      const v = params.vendbanimi.toLowerCase().trim();
      list = list.filter(p => (p.settlement_id || '').toLowerCase().includes(v));
    }
    if (params.cmimi_min) {
      list = list.filter(p => p.price >= params.cmimi_min!);
    }
    if (params.cmimi_max) {
      list = list.filter(p => p.price <= params.cmimi_max!);
    }
    if (params.siperfaqja_min) {
      list = list.filter(p => (p.area_m2 || 0) >= params.siperfaqja_min!);
    }
    if (params.dhoma) {
      list = list.filter(p => (p.bedrooms || 0) === params.dhoma);
    }

    // Sort
    const sort = params.sort || 'newest';
    list.sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      if (sort === 'area_desc') return (b.area_m2 || 0) - (a.area_m2 || 0);
      const tA = a.published_at ? new Date(a.published_at).getTime() : 0;
      const tB = b.published_at ? new Date(b.published_at).getTime() : 0;
      return tB - tA;
    });

    const page = params.page || 1;
    const per_page = params.per_page || 12;
    const total = list.length;
    const offset = (page - 1) * per_page;
    const paginated = list.slice(offset, offset + per_page);

    return {
      properties: paginated,
      total,
      page,
      per_page,
      total_pages: Math.ceil(total / per_page) || 1,
    };
  }

  static async updatePropertyStatus(
    id: string, 
    status: PropertySummary['status'], 
    dates?: { 
      published_at?: string; 
      expires_at?: string; 
      incrementRenewal?: boolean;
      expiration_warning_3d_sent_at?: string;
      expiration_warning_1d_sent_at?: string;
      expired_notification_sent_at?: string;
    }
  ): Promise<PropertySummary | null> {
    const props = getPropertiesMap();
    const prop = props[id];
    if (!prop) return null;

    prop.status = status;
    if (dates?.published_at) prop.published_at = dates.published_at;
    if (dates?.expires_at) prop.expires_at = dates.expires_at;
    if (dates?.incrementRenewal) prop.renewal_count = (prop.renewal_count || 0) + 1;
    if (dates?.expiration_warning_3d_sent_at) prop.expiration_warning_3d_sent_at = dates.expiration_warning_3d_sent_at;
    if (dates?.expiration_warning_1d_sent_at) prop.expiration_warning_1d_sent_at = dates.expiration_warning_1d_sent_at;
    if (dates?.expired_notification_sent_at) prop.expired_notification_sent_at = dates.expired_notification_sent_at;

    saveToDisk(props);
    return prop;
  }

  // Payments (persisted to disk + synced to Supabase when configured)
  static async createPayment(payment: PaymentRecord): Promise<PaymentRecord> {
    const payments = getPaymentsMap();
    payments[payment.id] = { ...payment };
    savePaymentsMap(payments);

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        await sb.from('payments').upsert({
          id: payment.id,
          property_id: payment.property_id,
          user_id: payment.user_id,
          amount_cents: payment.amount_cents,
          currency: payment.currency,
          purpose: payment.purpose,
          provider: payment.provider,
          provider_transaction_id: payment.provider_transaction_id,
          status: payment.status,
          payment_method: payment.payment_method,
          idempotency_key: payment.idempotency_key,
          metadata: payment.metadata,
          created_at: payment.created_at,
          updated_at: payment.updated_at,
        });
      }
    } catch (err) {
      console.warn('Supabase payment sync warning:', err);
    }

    return payments[payment.id];
  }

  static async getPayment(id: string): Promise<PaymentRecord | null> {
    const payments = getPaymentsMap();
    if (payments[id]) return payments[id];

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data } = await sb.from('payments').select('*').eq('id', id).single();
        if (data) return data as PaymentRecord;
      }
    } catch {}
    return null;
  }

  static async getPaymentByIdempotencyKey(key: string): Promise<PaymentRecord | null> {
    const payments = getPaymentsMap();
    const local = Object.values(payments).find(p => p.idempotency_key === key);
    if (local) return local;

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data } = await sb.from('payments').select('*').eq('idempotency_key', key).single();
        if (data) return data as PaymentRecord;
      }
    } catch {}
    return null;
  }

  static async updatePayment(id: string, updates: Partial<PaymentRecord>): Promise<PaymentRecord | null> {
    const payments = getPaymentsMap();
    const p = payments[id];
    if (!p) return null;

    const updated: PaymentRecord = {
      ...p,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    payments[id] = updated;
    savePaymentsMap(payments);

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        await sb.from('payments').update({
          status: updated.status,
          provider_transaction_id: updated.provider_transaction_id,
          payment_method: updated.payment_method,
          refund_reason: updated.refund_reason,
          refunded_at: updated.refunded_at,
          updated_at: updated.updated_at,
        }).eq('id', id);
      }
    } catch (err) {
      console.warn('Supabase payment update sync warning:', err);
    }

    return updated;
  }

  static async listUserPayments(userId: string): Promise<PaymentRecord[]> {
    const payments = getPaymentsMap();
    return Object.values(payments)
      .filter(p => p.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  static async listAllPayments(): Promise<PaymentRecord[]> {
    const payments = getPaymentsMap();
    return Object.values(payments)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  // Audit Events
  static async recordEvent(event: Omit<PaymentEventRecord, 'id' | 'created_at'>): Promise<PaymentEventRecord> {
    const record: PaymentEventRecord = {
      ...event,
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      created_at: new Date().toISOString(),
    };
    const events = getEventsList();
    events.push(record);
    saveEventsList(events);
    return record;
  }

  static async listEventsForPayment(paymentId: string): Promise<PaymentEventRecord[]> {
    return getEventsList().filter(e => e.payment_id === paymentId);
  }

  // Renewals
  static async recordRenewal(renewal: Omit<ListingRenewalRecord, 'id' | 'created_at'>): Promise<ListingRenewalRecord> {
    const record: ListingRenewalRecord = {
      ...renewal,
      id: `rnw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      created_at: new Date().toISOString(),
    };
    const renewals = getRenewalsList();
    renewals.push(record);
    saveRenewalsList(renewals);
    return record;
  }

  static async getRenewalsForProperty(propertyId: string): Promise<ListingRenewalRecord[]> {
    return getRenewalsList()
      .filter(r => r.property_id === propertyId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  static async getAllRenewals(): Promise<ListingRenewalRecord[]> {
    return getRenewalsList().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  // Notifications
  static async createNotification(notification: Omit<InAppNotification, 'id' | 'created_at' | 'is_read'>): Promise<InAppNotification> {
    const record: InAppNotification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    const notifications = getNotificationsList();
    notifications.unshift(record);
    saveNotificationsList(notifications);
    return record;
  }

  static async getUserNotifications(userId: string): Promise<InAppNotification[]> {
    return getNotificationsList()
      .filter(n => n.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  static async getUnreadNotificationCount(userId: string): Promise<number> {
    return getNotificationsList().filter(n => n.user_id === userId && !n.is_read).length;
  }

  static async markNotificationAsRead(id: string, userId: string): Promise<boolean> {
    const notifications = getNotificationsList();
    const notif = notifications.find(n => n.id === id && n.user_id === userId);
    if (notif) {
      notif.is_read = true;
      saveNotificationsList(notifications);
      return true;
    }
    return false;
  }

  static async markAllNotificationsAsRead(userId: string): Promise<number> {
    const notifications = getNotificationsList();
    let count = 0;
    for (const notif of notifications) {
      if (notif.user_id === userId && !notif.is_read) {
        notif.is_read = true;
        count++;
      }
    }
    if (count > 0) saveNotificationsList(notifications);
    return count;
  }
}
