'use client';

export interface PropertyPreviewPayload {
  id: string;
  title: string;
  price: number;
  currency?: string;
  listing_type: string;
  property_type: string;
  municipality_id: string;
  municipality_name?: string;
  settlement_id?: string;
  settlement_name?: string;
  area_m2: number;
  bedrooms?: number | null;
  bathrooms?: number | null;
  cover_image?: string | null;
  images?: string[];
  owner_type?: 'privat' | 'agjenci' | string;
  has_360?: boolean;
  has_video?: boolean;
  is_reel?: boolean;
}

const PREVIEW_TTL_MS = 120_000;
const API_PREFETCH_TTL_MS = 20_000;
const MAX_MEM_PREVIEWS = 40;
const STORAGE_PREFIX = 'pronax_prop_preview:';

const previewMemCache = new Map<string, { expiresAt: number; data: PropertyPreviewPayload }>();
const apiPrefetchCache = new Map<string, { expiresAt: number; promise: Promise<any> }>();

function normalizePreviewImage(img?: string | null): string | undefined {
  if (!img || typeof img !== 'string') return undefined;
  // Skip multi-megabyte data URIs in sessionStorage/memory preview to keep RAM tiny
  if (img.startsWith('data:') && img.length > 150_000) return undefined;
  return img;
}

export function savePropertyPreview(input: PropertyPreviewPayload): void {
  if (!input?.id) return;
  const safeCover = normalizePreviewImage(input.cover_image || input.images?.[0]);
  const sanitized: PropertyPreviewPayload = {
    ...input,
    currency: input.currency || 'EUR',
    municipality_name: input.municipality_name || input.municipality_id,
    settlement_name: input.settlement_name || input.settlement_id || '',
    cover_image: safeCover,
    images: safeCover ? [safeCover] : [],
  };

  if (previewMemCache.size >= MAX_MEM_PREVIEWS) {
    const oldestKey = previewMemCache.keys().next().value;
    if (oldestKey) previewMemCache.delete(oldestKey);
  }
  previewMemCache.set(sanitized.id, {
    expiresAt: Date.now() + PREVIEW_TTL_MS,
    data: sanitized,
  });

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(`${STORAGE_PREFIX}${sanitized.id}`, JSON.stringify(sanitized));
    }
  } catch {
    // Ignore quota / private-mode storage errors
  }
}

export function getPropertyPreview(id: string): PropertyPreviewPayload | null {
  if (!id) return null;
  const mem = previewMemCache.get(id);
  if (mem && mem.expiresAt > Date.now()) {
    return mem.data;
  }
  if (mem) previewMemCache.delete(id);

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as PropertyPreviewPayload;
        previewMemCache.set(id, { expiresAt: Date.now() + PREVIEW_TTL_MS, data: parsed });
        return parsed;
      }
    }
  } catch {}
  return null;
}

export function prefetchPropertyDetail(id: string, preview?: PropertyPreviewPayload): void {
  if (preview) {
    savePropertyPreview(preview);
  }
  if (!id || typeof window === 'undefined') return;

  const existing = apiPrefetchCache.get(id);
  if (existing && existing.expiresAt > Date.now()) return;

  const promise = fetch(`/api/properties/${encodeURIComponent(id)}`)
    .then(async (res) => {
      if (!res.ok) return null;
      return res.json();
    })
    .catch(() => null);

  apiPrefetchCache.set(id, { expiresAt: Date.now() + API_PREFETCH_TTL_MS, promise });
}

export async function fetchPropertyDetailFast(id: string): Promise<{ ok: boolean; data: any | null }> {
  const existing = apiPrefetchCache.get(id);
  if (existing && existing.expiresAt > Date.now()) {
    const cachedJson = await existing.promise;
    if (cachedJson?.property) {
      return { ok: true, data: cachedJson };
    }
    apiPrefetchCache.delete(id);
  }

  const res = await fetch(`/api/properties/${encodeURIComponent(id)}`);
  if (!res.ok) {
    return { ok: false, data: null };
  }
  const data = await res.json();
  apiPrefetchCache.set(id, {
    expiresAt: Date.now() + API_PREFETCH_TTL_MS,
    promise: Promise.resolve(data),
  });
  return { ok: true, data };
}
