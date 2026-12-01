import { NextRequest, NextResponse } from 'next/server';
import { ProfileStore } from '@/lib/profiles/store';
import { PaymentStore } from '@/lib/payments/store';
import { UserStore } from '@/lib/auth/user-store';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rawId = decodeURIComponent(id).trim();
    if (!rawId) {
      return NextResponse.json({ error: 'Profili nuk u gjet.' }, { status: 404 });
    }

    // 1. Try ProfileStore (Supabase + local JSON)
    let profile = await ProfileStore.getByIdOrEmail(rawId);

    // 2. Load all active/published properties (including those with expires_at = null)
    const allProperties = await PaymentStore.getAllProperties();
    const now = new Date();
    const allPublished = allProperties.filter((p) => {
      if (p.status !== 'published') return false;
      if (p.expires_at && new Date(p.expires_at) <= now) return false;
      return true;
    });

    // Collect all possible owner identifiers (id, user_id, email)
    const matchKeys = new Set<string>();
    matchKeys.add(rawId.toLowerCase());
    if (profile?.id) matchKeys.add(profile.id.toLowerCase());
    if (profile?.user_id) matchKeys.add(profile.user_id.toLowerCase());
    if (profile?.email) matchKeys.add(profile.email.toLowerCase().trim());

    // First pass: find any property matching rawId or profile keys, and harvest its sibling owner_id/owner_email
    for (const p of allPublished) {
      const pEmail = (p.owner_email || '').toLowerCase().trim();
      const pOwnerId = (p.owner_id || '').toLowerCase().trim();
      if ((pEmail && matchKeys.has(pEmail)) || (pOwnerId && matchKeys.has(pOwnerId))) {
        if (pEmail) matchKeys.add(pEmail);
        if (pOwnerId) matchKeys.add(pOwnerId);
      }
    }

    // Second pass: collect ALL published properties matching any of those owner identifiers
    const userProperties = allPublished
      .filter((p) => {
        const pEmail = (p.owner_email || '').toLowerCase().trim();
        const pOwnerId = (p.owner_id || '').toLowerCase().trim();
        return (pEmail && matchKeys.has(pEmail)) || (pOwnerId && matchKeys.has(pOwnerId));
      })
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

    // 3. If no saved profile yet, synthesize from property owner info or UserStore
    if (!profile) {
      const targetEmail = rawId.includes('@')
        ? rawId.toLowerCase().trim()
        : (userProperties[0]?.owner_email || '').toLowerCase().trim();
      const localUser = targetEmail ? UserStore.findByEmail(targetEmail) : null;
      const sampleProp = userProperties[0];

      if (!localUser && !sampleProp) {
        return NextResponse.json({ error: 'Profili nuk u gjet.' }, { status: 404 });
      }

      const isAgency =
        localUser?.role === 'agency' ||
        sampleProp?.owner_type === 'agjenci';

      profile = {
        id: localUser?.id || sampleProp?.owner_id || rawId,
        user_id: localUser?.id || sampleProp?.owner_id || null,
        email: localUser?.email || sampleProp?.owner_email || targetEmail,
        full_name: localUser?.fullName || sampleProp?.owner_name || 'Përdorues i PronaX',
        avatar_url: null,
        cover_url: null,
        bio: null,
        phone: localUser?.phone || sampleProp?.owner_phone || null,
        whatsapp: localUser?.phone || sampleProp?.owner_phone || null,
        municipality: localUser?.municipality || sampleProp?.municipality_id || null,
        address: null,
        account_type: isAgency ? 'agency' : 'user',
        agency_name: localUser?.agencyName || (isAgency ? sampleProp?.owner_name : null),
        arbk_license: localUser?.arbkLicense || null,
        website: null,
        is_verified: Boolean(localUser?.isVerified),
        created_at: localUser?.createdAt || sampleProp?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }

    return NextResponse.json({
      success: true,
      profile,
      properties: userProperties,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Gabim gjatë ngarkimit të profilit.' },
      { status: 500 }
    );
  }
}
