import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { buildSavedSearchName } from '@/lib/saved-searches/matcher';
import { SavedSearchStore } from '@/lib/saved-searches/store';
import { SavedSearchFilters } from '@/lib/saved-searches/types';
import { SecuritySanitizer } from '@/lib/security/sanitize';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_SAVED_SEARCHES_PER_USER = 20;

function normalizeFilters(raw: any): SavedSearchFilters {
  if (!raw || typeof raw !== 'object') return {};

  const filters: SavedSearchFilters = {};

  if (typeof raw.q === 'string' && raw.q.trim()) {
    filters.q = SecuritySanitizer.cleanPropertyText(raw.q, 120);
  }
  if (raw.tipi === 'shitje' || raw.tipi === 'qira') {
    filters.tipi = raw.tipi;
  }
  if (typeof raw.kategoria === 'string' && raw.kategoria.trim() && raw.kategoria !== 'te-gjitha') {
    filters.kategoria = SecuritySanitizer.cleanPropertyText(raw.kategoria, 80);
  }
  if (typeof raw.komuna === 'string' && raw.komuna.trim() && raw.komuna !== 'te-gjitha') {
    filters.komuna = SecuritySanitizer.cleanPropertyText(raw.komuna, 80);
  }
  if (raw.cmimi_min !== undefined && raw.cmimi_min !== null && raw.cmimi_min !== '') {
    const min = Number(raw.cmimi_min);
    if (Number.isFinite(min) && min >= 0) filters.cmimi_min = min;
  }
  if (raw.cmimi_max !== undefined && raw.cmimi_max !== null && raw.cmimi_max !== '') {
    const max = Number(raw.cmimi_max);
    if (Number.isFinite(max) && max >= 0) filters.cmimi_max = max;
  }

  return filters;
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireUser(req);
    if (auth.response) return auth.response;

    const userId = auth.user.id || auth.user.email;
    const savedSearches = await SavedSearchStore.listByUserOrEmail(userId, auth.user.email);

    return NextResponse.json({
      success: true,
      savedSearches,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ngarkimi i kërkimeve të ruajtura.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Kërkesë e pavlefshme.' }, { status: 400 });
    }

    const auth = await requireUser(req);
    const isAuthenticated = !auth.response;

    const rawEmail = isAuthenticated
      ? auth.user.email
      : typeof body.email === 'string'
        ? body.email.trim().toLowerCase()
        : '';

    if (!rawEmail || !EMAIL_RE.test(rawEmail)) {
      return NextResponse.json(
        { error: 'Ju lutem vendosni një adresë email të vlefshme.' },
        { status: 400 }
      );
    }

    const userId = isAuthenticated
      ? auth.user.id || auth.user.email
      : `guest:${rawEmail}`;

    const filters = normalizeFilters(body.filters);
    const hasAnyFilter = Object.keys(filters).length > 0;
    if (!hasAnyFilter) {
      return NextResponse.json(
        { error: 'Zgjidhni të paktën një filtër (komunën, llojin, çmimin ose fjalën kyçe) para se ta ruani kërkimin.' },
        { status: 400 }
      );
    }

    const existing = await SavedSearchStore.listByUserOrEmail(userId, rawEmail);
    if (existing.length >= MAX_SAVED_SEARCHES_PER_USER) {
      return NextResponse.json(
        { error: `Mund të ruani maksimumi ${MAX_SAVED_SEARCHES_PER_USER} kërkime aktive.` },
        { status: 429 }
      );
    }

    const serializedFilters = JSON.stringify(filters);
    const duplicate = existing.find((item) => JSON.stringify(item.filters) === serializedFilters);
    if (duplicate) {
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        savedSearch: duplicate,
        message: 'Ky kërkim është ruajtur tashmë.',
      });
    }

    const rawName = typeof body.name === 'string' ? SecuritySanitizer.cleanPropertyText(body.name, 100) : '';
    const name = rawName || buildSavedSearchName(filters);

    const savedSearch = await SavedSearchStore.create({
      user_id: userId,
      email: rawEmail,
      name,
      filters,
      notify_email: body.notify_email !== false,
    });

    return NextResponse.json(
      {
        success: true,
        alreadyExists: false,
        savedSearch,
        message: 'Kërkimi u ruajt! Do të njoftoheni sa herë publikohet një pronë që përputhet.',
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ruajtja e kërkimit.' },
      { status: 500 }
    );
  }
}
