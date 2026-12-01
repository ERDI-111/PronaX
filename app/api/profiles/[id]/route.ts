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

    // 2. Load all published properties belonging to this user/agency
    const allPublished = await PaymentStore.getPublicProperties();
    const targetEmail = (profile?.email || (rawId.includes('@') ? rawId : '')).toLowerCase().trim();
    const targetUserId = profile?.user_id || profile?.id || rawId;

    const userProperties = allPublished.filter((p) => {
      const pEmail = (p.owner_email || '').toLowerCase().trim();
      const pOwnerId = (p.owner_id || '').trim();
      if (targetEmail && (pEmail === targetEmail || pOwnerId.toLowerCase() === targetEmail)) return true;
      if (targetUserId && (pOwnerId === targetUserId || pOwnerId === rawId)) return true;
      return false;
    });

    // 3. If no saved profile yet, synthesize from property owner info or UserStore
    if (!profile) {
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

    // Do not expose sensitive fields; return public profile + properties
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
