import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { SavedSearchStore } from '@/lib/saved-searches/store';
import { SavedSearchRecord } from '@/lib/saved-searches/types';
import { SecuritySanitizer } from '@/lib/security/sanitize';

function isOwner(record: SavedSearchRecord, userId?: string, email?: string): boolean {
  const cleanEmail = email?.toLowerCase().trim();
  const cleanUserId = userId?.trim();
  if (cleanUserId && record.user_id === cleanUserId) return true;
  if (cleanEmail && (record.email.toLowerCase() === cleanEmail || record.user_id === cleanEmail)) {
    return true;
  }
  return false;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireUser(req);
    if (auth.response) return auth.response;

    const { id } = await context.params;
    const existing = await SavedSearchStore.getById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Kërkimi i ruajtur nuk u gjet.' }, { status: 404 });
    }

    if (!isOwner(existing, auth.user.id, auth.user.email)) {
      return NextResponse.json({ error: 'Nuk keni qasje në këtë kërkim.' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Të dhëna të pavlefshme.' }, { status: 400 });
    }

    const patch: Partial<Pick<SavedSearchRecord, 'name' | 'notify_email' | 'is_active'>> = {};
    if (typeof body.notify_email === 'boolean') patch.notify_email = body.notify_email;
    if (typeof body.is_active === 'boolean') patch.is_active = body.is_active;
    if (typeof body.name === 'string' && body.name.trim()) {
      patch.name = SecuritySanitizer.cleanPropertyText(body.name, 100);
    }

    const updated = await SavedSearchStore.update(id, patch);
    return NextResponse.json({ success: true, savedSearch: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi përditësimi i kërkimit.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const token = req.nextUrl.searchParams.get('token');

    if (token) {
      const deleted = await SavedSearchStore.deleteByUnsubscribeToken(id, token);
      if (!deleted) {
        return NextResponse.json({ error: 'Linku i çregjistrimit është i pavlefshëm.' }, { status: 404 });
      }
      return NextResponse.json({ success: true });
    }

    const auth = await requireUser(req);
    if (auth.response) return auth.response;

    const existing = await SavedSearchStore.getById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Kërkimi i ruajtur nuk u gjet.' }, { status: 404 });
    }

    if (!isOwner(existing, auth.user.id, auth.user.email)) {
      return NextResponse.json({ error: 'Nuk keni qasje në këtë kërkim.' }, { status: 403 });
    }

    await SavedSearchStore.deleteById(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi fshirja e kërkimit.' },
      { status: 500 }
    );
  }
}
