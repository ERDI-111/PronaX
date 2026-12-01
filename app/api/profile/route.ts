import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { ProfileStore } from '@/lib/profiles/store';
import { UserStore } from '@/lib/auth/user-store';
import { SecuritySanitizer } from '@/lib/security/sanitize';
import { ActivityLogger } from '@/lib/logs/store';

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  const cleanEmail = auth.user.email.toLowerCase().trim();
  const existing = await ProfileStore.getByEmail(cleanEmail);
  const localUser = UserStore.findByEmail(cleanEmail);

  const profile = existing || {
    id: auth.user.id || cleanEmail,
    user_id: auth.user.id || null,
    email: cleanEmail,
    full_name: auth.user.name || localUser?.fullName || cleanEmail.split('@')[0],
    avatar_url: null,
    cover_url: null,
    bio: null,
    phone: localUser?.phone || null,
    whatsapp: localUser?.phone || null,
    municipality: localUser?.municipality || null,
    address: null,
    account_type: (auth.user.role === 'agency' || localUser?.role === 'agency') ? 'agency' : 'user',
    agency_name: localUser?.agencyName || null,
    arbk_license: localUser?.arbkLicense || null,
    website: null,
    is_verified: Boolean(localUser?.isVerified),
    created_at: localUser?.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return NextResponse.json({ success: true, profile });
}

export async function PUT(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  try {
    const body = (await req.json()) as Record<string, any>;
    const cleanEmail = auth.user.email.toLowerCase().trim();

    const fullName = SecuritySanitizer.cleanPropertyText(String(body.full_name || auth.user.name || cleanEmail.split('@')[0]), 120);
    if (!fullName) {
      return NextResponse.json({ error: 'Emri i plotë është i detyrueshëm.' }, { status: 400 });
    }

    const accountType = body.account_type === 'agency' ? 'agency' : 'user';
    const cleanAvatar = typeof body.avatar_url === 'string' && body.avatar_url.length <= 1_500_000 ? body.avatar_url.trim() : null;
    const cleanCover = typeof body.cover_url === 'string' && body.cover_url.length <= 2_500_000 ? body.cover_url.trim() : null;

    const saved = await ProfileStore.upsertProfile({
      user_id: auth.user.id || null,
      email: cleanEmail,
      full_name: fullName,
      avatar_url: body.avatar_url === null ? null : cleanAvatar,
      cover_url: body.cover_url === null ? null : cleanCover,
      bio: body.bio ? SecuritySanitizer.cleanPropertyText(String(body.bio), 1000) : null,
      phone: body.phone ? SecuritySanitizer.cleanPropertyText(String(body.phone), 40) : null,
      whatsapp: body.whatsapp ? SecuritySanitizer.cleanPropertyText(String(body.whatsapp), 40) : null,
      municipality: body.municipality ? SecuritySanitizer.cleanPropertyText(String(body.municipality), 80) : null,
      address: body.address ? SecuritySanitizer.cleanPropertyText(String(body.address), 200) : null,
      account_type: accountType,
      agency_name: accountType === 'agency' && body.agency_name
        ? SecuritySanitizer.cleanPropertyText(String(body.agency_name), 120)
        : null,
      arbk_license: accountType === 'agency' && body.arbk_license
        ? SecuritySanitizer.cleanPropertyText(String(body.arbk_license), 60)
        : null,
      website: accountType === 'agency' && body.website
        ? SecuritySanitizer.cleanPropertyText(String(body.website), 200)
        : null,
    });

    await ActivityLogger.log({
      event_type: 'profile_updated',
      category: 'profile',
      actor_email: cleanEmail,
      actor_name: fullName,
      actor_role: accountType,
      target_id: saved.id,
      target_label: saved.agency_name || fullName,
      description: `${fullName} (${cleanEmail}) përditësoi profilin (${accountType === 'agency' ? `Agjenci: ${saved.agency_name || fullName}` : 'Shitës Privat'})`,
      status: 'success',
      req,
    });

    return NextResponse.json({ success: true, profile: saved });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi ruajtja e profilit.' },
      { status: 500 }
    );
  }
}
