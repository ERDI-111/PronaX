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

const jsonCache = new Map<string, { mtimeMs: number; size: number; data: unknown }>();
const PUBLIC_CACHE_TTL_MS = 15_000;
const PROPERTY_BY_ID_TTL_MS = 20_000;
const VIEW_DISK_FLUSH_INTERVAL_MS = 30_000;
let publicPropsCache: { expiresAt: number; data: PropertySummary[] } | null = null;
let marketStatsCache: { expiresAt: number; data: PropertySummary[] } | null = null;
const propertyByIdCache = new Map<string, { expiresAt: number; data: PropertySummary }>();
let lastViewDiskFlushMs = 0;

export function invalidatePropertyCaches() {
  publicPropsCache = null;
  marketStatsCache = null;
  propertyByIdCache.clear();
}

function writeJsonFile(filePath: string, data: unknown) {
  try {
    ensureDataDir();
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, filePath);
    try {
      const st = fs.statSync(filePath);
      jsonCache.set(filePath, { mtimeMs: st.mtimeMs, size: st.size, data });
    } catch {
      jsonCache.delete(filePath);
    }
  } catch (e) {
    jsonCache.delete(filePath);
    console.error(`Failed to save ${path.basename(filePath)} to disk:`, e);
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const st = fs.statSync(filePath);
      const cached = jsonCache.get(filePath);
      if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
        return cached.data as T;
      }
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw) as T;
      jsonCache.set(filePath, { mtimeMs: st.mtimeMs, size: st.size, data: parsed });
      return parsed;
    }
  } catch (e) {
    jsonCache.delete(filePath);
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

export function parseOptionalSmallInt(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    const truncated = Math.trunc(value);
    return truncated >= -32768 && truncated <= 32767 ? truncated : null;
  }
  const trimmed = String(value).trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed === 'përdhes' || trimmed === 'perdhes' || trimmed === 'përdhesë' || trimmed === 'perdhese' || trimmed === 'ground') {
    return 0;
  }
  const match = trimmed.match(/-?\d+/);
  if (!match) return null;
  const parsed = parseInt(match[0], 10);
  if (!Number.isFinite(parsed) || parsed < -32768 || parsed > 32767) return null;
  return parsed;
}

// ---------------------------------------------------------------------------
// Helpers: map PropertySummary ↔ Supabase row
// ---------------------------------------------------------------------------
function propToRow(p: PropertySummary): Record<string, unknown> {
  return {
    id:                   p.id,
    title:                p.title,
    slug:                 p.slug ?? null,
    description:          p.description ?? null,
    price:                p.price,
    currency:             p.currency,
    property_type:        p.property_type,
    listing_type:         p.listing_type,
    municipality_id:      p.municipality_id,
    settlement_id:        p.settlement_id || null,
    address:              p.address ?? null,
    area_m2:              p.area_m2 ?? null,
    bedrooms:             parseOptionalSmallInt(p.bedrooms),
    bathrooms:            parseOptionalSmallInt(p.bathrooms),
    living_rooms:         parseOptionalSmallInt(p.living_rooms),
    floor:                parseOptionalSmallInt(p.floor),
    total_floors:         parseOptionalSmallInt(p.total_floors),
    year_built:           parseOptionalSmallInt(p.year_built),
    furnished:            p.furnished ?? null,
    heating_type:         p.heating_type ?? null,
    has_balcony:          p.has_balcony ?? false,
    has_parking:          p.has_parking ?? false,
    has_elevator:         p.has_elevator ?? false,
    has_ac:               p.has_ac ?? false,
    cover_image:          p.cover_image ?? null,
    images:               p.images ?? [],
    video_url:            p.video_url ?? null,
    video_file_url:       p.video_file_url ?? null,
    status:               p.status,
    plan_id:              p.plan_id ?? 'free',
    renewal_count:        p.renewal_count ?? 0,
    published_at:         p.published_at ?? null,
    expires_at:           p.expires_at ?? null,
    expiration_warning_3d_sent_at:  p.expiration_warning_3d_sent_at ?? null,
    expiration_warning_1d_sent_at:  p.expiration_warning_1d_sent_at ?? null,
    expired_notification_sent_at:   p.expired_notification_sent_at ?? null,
    owner_id:             p.owner_id,
    owner_name:           p.owner_name ?? null,
    owner_phone:          p.owner_phone ?? null,
    owner_email:          p.owner_email ?? null,
    owner_type:           p.owner_type ?? 'privat',
    view_count:           p.views ?? 0,
    latitude:             p.lat ?? null,
    longitude:            p.lng ?? null,
    created_at:           p.created_at ?? new Date().toISOString(),
  };
}

function extractMissingColumnName(message: string): string | null {
  const pgrstMatch = message.match(/Could not find the '([a-zA-Z0-9_]+)' column/);
  if (pgrstMatch) return pgrstMatch[1];
  const pgMatch = message.match(/column "([a-zA-Z0-9_]+)" of relation "properties" does not exist/i);
  if (pgMatch) return pgMatch[1];
  return null;
}

async function upsertPropertyToSupabase(sb: any, property: PropertySummary): Promise<void> {
  const payload: Record<string, unknown> = { ...propToRow(property) };

  for (let attempt = 0; attempt < 12; attempt++) {
    const { error } = await sb.from('properties').upsert(payload, { onConflict: 'id' });
    if (!error) return;

    const missingCol = extractMissingColumnName(error.message || '');
    if (missingCol && Object.prototype.hasOwnProperty.call(payload, missingCol)) {
      console.warn(`[Store] Retrying Supabase upsert without missing column "${missingCol}".`);
      delete payload[missingCol];
      continue;
    }

    throw new Error(error.message || 'Supabase property upsert failed.');
  }

  throw new Error('Supabase property upsert exceeded schema fallback retries.');
}

function rowToProp(row: Record<string, any>): PropertySummary {
  return {
    id:                   row.id,
    title:                row.title,
    slug:                 row.slug ?? undefined,
    description:          row.description ?? undefined,
    price:                Number(row.price),
    currency:             row.currency ?? 'EUR',
    property_type:        row.property_type,
    listing_type:         row.listing_type,
    municipality_id:      row.municipality_id,
    settlement_id:        row.settlement_id ?? undefined,
    address:              row.address ?? undefined,
    area_m2:              row.area_m2 ? Number(row.area_m2) : undefined,
    bedrooms:             row.bedrooms ?? null,
    bathrooms:            row.bathrooms ?? null,
    living_rooms:         row.living_rooms ?? null,
    floor:                row.floor ?? null,
    total_floors:         row.total_floors ?? null,
    year_built:           row.year_built ?? null,
    furnished:            row.furnished ?? null,
    heating_type:         row.heating_type ?? null,
    has_balcony:          row.has_balcony ?? false,
    has_parking:          row.has_parking ?? false,
    has_elevator:         row.has_elevator ?? false,
    has_ac:               row.has_ac ?? false,
    cover_image:          row.cover_image ?? undefined,
    images:               Array.isArray(row.images) ? row.images : [],
    video_url:            row.video_url ?? undefined,
    video_file_url:       row.video_file_url ?? undefined,
    status:               row.status,
    plan_id:              row.plan_id ?? 'free',
    renewal_count:        row.renewal_count ?? 0,
    published_at:         row.published_at ?? null,
    expires_at:           row.expires_at ?? null,
    expiration_warning_3d_sent_at:  row.expiration_warning_3d_sent_at ?? null,
    expiration_warning_1d_sent_at:  row.expiration_warning_1d_sent_at ?? null,
    expired_notification_sent_at:   row.expired_notification_sent_at ?? null,
    owner_id:             row.owner_id,
    owner_name:           row.owner_name ?? undefined,
    owner_phone:          row.owner_phone ?? undefined,
    owner_email:          row.owner_email ?? undefined,
    owner_type:           row.owner_type ?? 'privat',
    views:                row.view_count ?? 0,
    lat:                  row.latitude ?? null,
    lng:                  row.longitude ?? null,
    created_at:           row.created_at ?? undefined,
  };
}

export class PaymentStore {
  // ---------------------------------------------------------------------------
  // Properties — Supabase PRIMARY, disk FALLBACK
  // ---------------------------------------------------------------------------

  static async createProperty(property: PropertySummary): Promise<PropertySummary> {
    invalidatePropertyCaches();
    // Write to Supabase first when configured so Vercel never loses listings on redeploy
    const sb = await getSupabaseAdmin();
    if (sb) {
      try {
        await upsertPropertyToSupabase(sb, property);
      } catch (err) {
        console.error('[Store] Supabase createProperty failed:', err);
        throw new Error(
          err instanceof Error
            ? `Ruajtja në databazë dështoi: ${err.message}`
            : 'Ruajtja në databazë dështoi.'
        );
      }
    }

    const props = getPropertiesMap();
    props[property.id] = { ...property };
    saveToDisk(props);

    return props[property.id];
  }

  static async updateProperty(id: string, updates: Partial<PropertySummary>): Promise<PropertySummary | null> {
    invalidatePropertyCaches();
    // Update disk map
    const props = getPropertiesMap();
    let prop = props[id];

    // If not on disk, try to load from Supabase first
    if (!prop) {
      prop = await PaymentStore._fetchFromSupabase(id) ?? undefined as any;
      if (!prop) return null;
    }

    const updatedProp: PropertySummary = { ...prop, ...updates, id };

    const sb = await getSupabaseAdmin();
    if (sb) {
      try {
        await upsertPropertyToSupabase(sb, updatedProp);
      } catch (err) {
        console.error('[Store] Supabase updateProperty failed:', err);
        throw new Error(
          err instanceof Error
            ? `Përditësimi në databazë dështoi: ${err.message}`
            : 'Përditësimi në databazë dështoi.'
        );
      }
    }

    props[id] = updatedProp;
    saveToDisk(props);

    return props[id];
  }

  static async deleteProperty(id: string): Promise<boolean> {
    invalidatePropertyCaches();
    const props = getPropertiesMap();
    if (props[id]) {
      delete props[id];
      saveToDisk(props);
    }

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        await sb.from('properties').delete().eq('id', id);
      }
    } catch (err) {
      console.warn('[Store] Supabase deleteProperty error:', err);
    }

    return true;
  }

  /** Fetch a single property: disk first, then Supabase */
  private static async _fetchFromSupabase(id: string): Promise<PropertySummary | null> {
    try {
      const sb = await getSupabaseAdmin();
      if (!sb) return null;
      // Try by id
      const { data } = await sb.from('properties').select('*').eq('id', id).maybeSingle();
      if (data) return rowToProp(data as Record<string, any>);
      // Try by slug
      const { data: bySlug } = await sb.from('properties').select('*').eq('slug', id).maybeSingle();
      if (bySlug) return rowToProp(bySlug as Record<string, any>);
    } catch {}
    return null;
  }

  static async getProperty(id: string): Promise<PropertySummary | null> {
    const nowMs = Date.now();
    // 0. Fast in-memory TTL cache
    const memCached = propertyByIdCache.get(id);
    if (memCached && memCached.expiresAt > nowMs) {
      return memCached.data;
    }

    // 1. Disk cache (backed by mtime+size in-memory jsonCache)
    const props = getPropertiesMap();
    const localMatch = props[id] || Object.values(props).find(p => p.slug === id);
    if (localMatch) {
      const exp = nowMs + PROPERTY_BY_ID_TTL_MS;
      propertyByIdCache.set(localMatch.id, { expiresAt: exp, data: localMatch });
      if (localMatch.slug) propertyByIdCache.set(localMatch.slug, { expiresAt: exp, data: localMatch });
      return localMatch;
    }

    // 2. Warm public properties RAM cache (avoids duplicate Supabase query when opened from listings)
    if (publicPropsCache && publicPropsCache.expiresAt > nowMs) {
      const pubMatch = publicPropsCache.data.find(p => p.id === id || p.slug === id);
      if (pubMatch) {
        const exp = nowMs + PROPERTY_BY_ID_TTL_MS;
        propertyByIdCache.set(pubMatch.id, { expiresAt: exp, data: pubMatch });
        if (pubMatch.slug) propertyByIdCache.set(pubMatch.slug, { expiresAt: exp, data: pubMatch });
        return pubMatch;
      }
    }

    // 3. Supabase (Vercel: disk is ephemeral, so check Supabase)
    const remote = await PaymentStore._fetchFromSupabase(id);
    if (remote) {
      const exp = Date.now() + PROPERTY_BY_ID_TTL_MS;
      propertyByIdCache.set(remote.id, { expiresAt: exp, data: remote });
      if (remote.slug) propertyByIdCache.set(remote.slug, { expiresAt: exp, data: remote });
      // Warm the disk cache
      props[remote.id] = remote;
      saveToDisk(props);
    }
    return remote;
  }

  /**
   * Lightweight non-blocking view counter increment.
   * Updates RAM caches in place without invalidating public/search caches or rewriting full disk files on every view.
   */
  static async incrementPropertyViews(id: string): Promise<void> {
    const seen = new Set<PropertySummary>();
    const bump = (item?: PropertySummary | null) => {
      if (!item || seen.has(item)) return;
      seen.add(item);
      item.views = (item.views || 0) + 1;
    };

    bump(propertyByIdCache.get(id)?.data);
    if (publicPropsCache) {
      bump(publicPropsCache.data.find(p => p.id === id || p.slug === id));
    }

    const props = getPropertiesMap();
    const target = props[id] || Object.values(props).find(p => p.slug === id);
    if (target) {
      bump(target);
      const nowMs = Date.now();
      if (nowMs - lastViewDiskFlushMs >= VIEW_DISK_FLUSH_INTERVAL_MS) {
        lastViewDiskFlushMs = nowMs;
        saveToDisk(props);
      }
    }

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        await sb.rpc('increment_property_views', { prop_id: target?.id || id });
      }
    } catch {}
  }

  static async getAllProperties(): Promise<PropertySummary[]> {
    // Try Supabase first (authoritative on Vercel)
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb.from('properties').select('*').order('created_at', { ascending: false });
        if (!error && data && data.length > 0) {
          const list = (data as Record<string, any>[]).map(rowToProp);
          // Warm disk cache
          const map: Record<string, PropertySummary> = {};
          list.forEach(p => { map[p.id] = p; });
          saveToDisk(map);
          return list;
        }
      }
    } catch {}
    return Object.values(getPropertiesMap());
  }

  static async getUserProperties(userId: string): Promise<PropertySummary[]> {
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('properties')
          .select('*')
          .or(`owner_id.eq.${userId},owner_email.eq.${userId}`)
          .order('created_at', { ascending: false });
        if (!error && data) return (data as Record<string, any>[]).map(rowToProp);
      }
    } catch {}
    return Object.values(getPropertiesMap()).filter(p => p.owner_id === userId || p.owner_email === userId);
  }

  /**
   * Strictly public search & map listings:
   * Enforces: status === 'published' AND expires_at > NOW()
   * Expired properties are never visible publicly!
   */
  static async getPublicProperties(): Promise<PropertySummary[]> {
    const nowMs = Date.now();
    if (publicPropsCache && publicPropsCache.expiresAt > nowMs) {
      return publicPropsCache.data;
    }

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const nowIso = new Date().toISOString();
        const { data, error } = await sb
          .from('properties')
          .select('*')
          .eq('status', 'published')
          .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
          .order('published_at', { ascending: false });
        if (!error && data) {
          const list = (data as Record<string, any>[]).map(rowToProp);
          publicPropsCache = { expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS, data: list };
          return list;
        }
      }
    } catch {}
    // Fallback: disk
    const now = new Date();
    const diskList = Object.values(getPropertiesMap()).filter(p => {
      if (p.status !== 'published') return false;
      if (p.expires_at && new Date(p.expires_at) <= now) return false;
      return true;
    });
    publicPropsCache = { expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS, data: diskList };
    return diskList;
  }

  /**
   * Lightweight stats & directory projection (omits images, videos, and descriptions).
   */
  static async getMarketStatsListings(): Promise<PropertySummary[]> {
    const nowMs = Date.now();
    if (marketStatsCache && marketStatsCache.expiresAt > nowMs) {
      return marketStatsCache.data;
    }

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const nowIso = new Date().toISOString();
        const { data, error } = await sb
          .from('properties')
          .select('id,price,listing_type,property_type,municipality_id,settlement_id,area_m2,status,expires_at,published_at')
          .eq('status', 'published')
          .or(`expires_at.is.null,expires_at.gt.${nowIso}`);
        if (!error && data) {
          const list = (data as Record<string, any>[]).map(rowToProp);
          marketStatsCache = { expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS, data: list };
          return list;
        }
      }
    } catch {}

    const list = await PaymentStore.getPublicProperties();
    marketStatsCache = { expiresAt: Date.now() + PUBLIC_CACHE_TTL_MS, data: list };
    return list;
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
    pronari?: 'privat' | 'agjenci' | string;
    sort?: 'newest' | 'price_asc' | 'price_desc' | 'area_desc';
    page?: number;
    per_page?: number;
    includePending?: boolean;
  }): Promise<{ properties: PropertySummary[]; total: number; page: number; per_page: number; total_pages: number }> {
    const filterAndPaginate = (source: PropertySummary[]) => {
      let list = [...source];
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
      if (params.tipi && params.tipi !== 'te-gjitha') list = list.filter(p => p.listing_type === params.tipi);
      if (params.kategoria && params.kategoria !== 'te-gjitha') list = list.filter(p => p.property_type === params.kategoria);
      if (params.komuna && params.komuna !== 'te-gjitha') list = list.filter(p => p.municipality_id === params.komuna);
      if (params.vendbanimi) {
        const v = params.vendbanimi.toLowerCase().trim();
        list = list.filter(p => (p.settlement_id || '').toLowerCase().includes(v));
      }
      if (params.cmimi_min) list = list.filter(p => p.price >= params.cmimi_min!);
      if (params.cmimi_max) list = list.filter(p => p.price <= params.cmimi_max!);
      if (params.siperfaqja_min) list = list.filter(p => (p.area_m2 || 0) >= params.siperfaqja_min!);
      if (params.siperfaqja_max) list = list.filter(p => (p.area_m2 || 0) <= params.siperfaqja_max!);
      if (params.dhoma) list = list.filter(p => (p.bedrooms || 0) === params.dhoma);
      if (params.pronari && params.pronari !== 'te-gjitha') {
        list = list.filter(p => (p.owner_type || 'privat') === params.pronari);
      }

      const sort = params.sort || 'newest';
      list.sort((a, b) => {
        if (sort === 'price_asc') return a.price - b.price;
        if (sort === 'price_desc') return b.price - a.price;
        if (sort === 'area_desc') return (b.area_m2 || 0) - (a.area_m2 || 0);
        const tA = a.published_at ? new Date(a.published_at).getTime() : 0;
        const tB = b.published_at ? new Date(b.published_at).getTime() : 0;
        return tB - tA;
      });

      const page     = params.page || 1;
      const per_page = params.per_page || 12;
      const total    = list.length;
      const paginated = list.slice((page - 1) * per_page, page * per_page);

      return { properties: paginated, total, page, per_page, total_pages: Math.ceil(total / per_page) || 1 };
    };

    // Fast path for public search & filter toggles: uses 15s RAM-cached public dataset (<1ms per click)
    if (!params.includePending) {
      const cachedPublic = await PaymentStore.getPublicProperties();
      return filterAndPaginate(cachedPublic);
    }

    // Admin/pending search: query Supabase for authoritative rows including unpublished items
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        let query = sb.from('properties').select('*', { count: 'exact' });

        if (params.komuna && params.komuna !== 'te-gjitha') {
          query = query.eq('municipality_id', params.komuna);
        }
        if (params.tipi && params.tipi !== 'te-gjitha') {
          query = query.eq('listing_type', params.tipi);
        }
        if (params.kategoria && params.kategoria !== 'te-gjitha') {
          query = query.eq('property_type', params.kategoria);
        }
        if (params.cmimi_min) query = query.gte('price', params.cmimi_min);
        if (params.cmimi_max) query = query.lte('price', params.cmimi_max);
        if (params.siperfaqja_min) query = query.gte('area_m2', params.siperfaqja_min);
        if (params.dhoma) query = query.eq('bedrooms', params.dhoma);
        if (params.pronari && params.pronari !== 'te-gjitha') query = query.eq('owner_type', params.pronari);

        const sort = params.sort || 'newest';
        if (sort === 'price_asc')  query = query.order('price', { ascending: true });
        else if (sort === 'price_desc') query = query.order('price', { ascending: false });
        else if (sort === 'area_desc')  query = query.order('area_m2', { ascending: false });
        else query = query.order('published_at', { ascending: false, nullsFirst: false });

        const page     = params.page || 1;
        const per_page = params.per_page || 12;
        query = query.range((page - 1) * per_page, page * per_page - 1);

        const { data, count, error } = await query;
        if (!error && data) {
          let list = (data as Record<string, any>[]).map(rowToProp);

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
          if (params.vendbanimi) {
            const v = params.vendbanimi.toLowerCase().trim();
            list = list.filter(p => (p.settlement_id || '').toLowerCase().includes(v));
          }

          return {
            properties: list,
            total:       count ?? list.length,
            page,
            per_page,
            total_pages: Math.ceil((count ?? list.length) / per_page) || 1,
          };
        }
      }
    } catch (err) {
      console.warn('[Store] Supabase searchProperties error, falling back to disk:', err);
    }

    return filterAndPaginate(Object.values(getPropertiesMap()));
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
    invalidatePropertyCaches();
    // Load from disk or Supabase
    let prop = (getPropertiesMap())[id] ?? await PaymentStore._fetchFromSupabase(id);
    if (!prop) return null;

    prop.status = status;
    if (dates?.published_at) prop.published_at = dates.published_at;
    if (dates?.expires_at) prop.expires_at = dates.expires_at;
    if (dates?.incrementRenewal) prop.renewal_count = (prop.renewal_count || 0) + 1;
    if (dates?.expiration_warning_3d_sent_at) prop.expiration_warning_3d_sent_at = dates.expiration_warning_3d_sent_at;
    if (dates?.expiration_warning_1d_sent_at) prop.expiration_warning_1d_sent_at = dates.expiration_warning_1d_sent_at;
    if (dates?.expired_notification_sent_at) prop.expired_notification_sent_at = dates.expired_notification_sent_at;

    // Save disk
    const props = getPropertiesMap();
    props[id] = prop;
    saveToDisk(props);

    // Sync Supabase
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const updateFields: Record<string, unknown> = { status };
        if (dates?.published_at) updateFields.published_at = dates.published_at;
        if (dates?.expires_at)   updateFields.expires_at   = dates.expires_at;
        if (dates?.incrementRenewal) updateFields.renewal_count = prop.renewal_count;
        if (dates?.expiration_warning_3d_sent_at) updateFields.expiration_warning_3d_sent_at = dates.expiration_warning_3d_sent_at;
        if (dates?.expiration_warning_1d_sent_at) updateFields.expiration_warning_1d_sent_at = dates.expiration_warning_1d_sent_at;
        if (dates?.expired_notification_sent_at)  updateFields.expired_notification_sent_at  = dates.expired_notification_sent_at;
        await sb.from('properties').update(updateFields).eq('id', id);
      }
    } catch (err) {
      console.warn('[Store] Supabase updatePropertyStatus error:', err);
    }

    return prop;
  }

  /**
   * Checks whether a user has EVER used the 0 € Free Plan (3-day trial).
   * Free plan is strictly limited to 1 listing total per user (lifetime):
   * even after expiration or deletion, a second listing or republish requires a paid plan.
   */
  static async hasUsedFreePlan(userId: string, email?: string): Promise<boolean> {
    const cleanEmail = email?.trim().toLowerCase() || '';
    const cleanUserId = userId?.trim() || '';

    // 1. Check Supabase (authoritative on Vercel)
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        if (cleanUserId) {
          const { data: byOwner } = await sb
            .from('properties')
            .select('id')
            .eq('plan_id', 'free')
            .eq('owner_id', cleanUserId)
            .limit(1);
          if (byOwner && byOwner.length > 0) return true;
        }
        if (cleanEmail) {
          const { data: byEmail } = await sb
            .from('properties')
            .select('id')
            .eq('plan_id', 'free')
            .ilike('owner_email', cleanEmail)
            .limit(1);
          if (byEmail && byEmail.length > 0) return true;
        }
      }
    } catch (err) {
      console.warn('[Store] Supabase hasUsedFreePlan check warning:', err);
    }

    // 2. Check local disk properties
    const props = Object.values(getPropertiesMap());
    const usedPropOnDisk = props.some((p) => {
      const matchesUser =
        (cleanUserId && p.owner_id === cleanUserId) ||
        (cleanEmail && (p.owner_email || '').trim().toLowerCase() === cleanEmail);
      return matchesUser && p.plan_id === 'free';
    });
    if (usedPropOnDisk) return true;

    // 3. Check local disk free-plan payment audit records (survives even if property was deleted)
    const payments = Object.values(getPaymentsMap());
    const usedPaymentOnDisk = payments.some((pay) => {
      const matchesUser =
        (cleanUserId && pay.user_id === cleanUserId) ||
        (cleanEmail && pay.user_id.trim().toLowerCase() === cleanEmail);
      return matchesUser && (pay.provider === 'free_plan' || pay.plan_id === 'free');
    });
    return usedPaymentOnDisk;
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

  // Notifications (Supabase `user_notifications` + local JSON fallback)
  static async createNotification(notification: Omit<InAppNotification, 'id' | 'created_at' | 'is_read'>): Promise<InAppNotification> {
    const record: InAppNotification = {
      ...notification,
      user_id: notification.user_id.trim(),
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { error } = await sb.from('user_notifications').insert({
          id: record.id,
          user_id: record.user_id,
          property_id: record.property_id ?? null,
          type: record.type,
          title: record.title,
          message: record.message,
          action_url: record.action_url ?? null,
          is_read: false,
          created_at: record.created_at,
        });
        if (!error) return record;
        console.warn('[PaymentStore] Supabase user_notifications insert warning:', error.message);
      }
    } catch (err) {
      console.warn('[PaymentStore] Supabase notification insert fallback:', err);
    }

    const notifications = getNotificationsList();
    notifications.unshift(record);
    saveNotificationsList(notifications);
    return record;
  }

  static async getUserNotifications(userId: string): Promise<InAppNotification[]> {
    const cleanId = userId.trim();
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('user_notifications')
          .select('*')
          .eq('user_id', cleanId)
          .order('created_at', { ascending: false })
          .limit(50);

        if (!error && Array.isArray(data)) {
          return data.map((row: any) => ({
            id: row.id,
            user_id: row.user_id,
            property_id: row.property_id ?? null,
            type: row.type,
            title: row.title,
            message: row.message,
            action_url: row.action_url ?? null,
            is_read: Boolean(row.is_read),
            created_at: row.created_at,
          }));
        }
      }
    } catch {}

    return getNotificationsList()
      .filter(n => n.user_id === cleanId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  static async getUnreadNotificationCount(userId: string): Promise<number> {
    const list = await this.getUserNotifications(userId);
    return list.filter(n => !n.is_read).length;
  }

  static async markNotificationAsRead(id: string, userId: string): Promise<boolean> {
    const cleanId = userId.trim();
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { error } = await sb
          .from('user_notifications')
          .update({ is_read: true })
          .eq('id', id)
          .eq('user_id', cleanId);
        if (!error) return true;
      }
    } catch {}

    const notifications = getNotificationsList();
    const notif = notifications.find(n => n.id === id && n.user_id === cleanId);
    if (notif) {
      notif.is_read = true;
      saveNotificationsList(notifications);
      return true;
    }
    return false;
  }

  static async markAllNotificationsAsRead(userId: string): Promise<number> {
    const cleanId = userId.trim();
    try {
      const sb = await getSupabaseAdmin();
      if (sb) {
        const { data, error } = await sb
          .from('user_notifications')
          .update({ is_read: true })
          .eq('user_id', cleanId)
          .eq('is_read', false)
          .select('id');
        if (!error && Array.isArray(data)) return data.length;
      }
    } catch {}

    const notifications = getNotificationsList();
    let count = 0;
    for (const notif of notifications) {
      if (notif.user_id === cleanId && !notif.is_read) {
        notif.is_read = true;
        count++;
      }
    }
    if (count > 0) saveNotificationsList(notifications);
    return count;
  }
}
