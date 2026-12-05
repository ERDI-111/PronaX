import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { requireUser } from '@/lib/auth/guards';
import { ProfileStore } from '@/lib/profiles/store';
import { ActivityLogger } from '@/lib/logs/store';
import { SecuritySanitizer } from '@/lib/security/sanitize';
import { getMunicipality } from '@/lib/locations/kosovo-data';
import { getVideoEmbedUrl, isPlayableUploadedVideoUrl } from '@/lib/media/video';
import type { PropertySummary } from '@/lib/payments/types';

function canMutateProperty(
  user: { id?: string; email: string; role?: string },
  prop: PropertySummary
): { allowed: boolean; isAdmin: boolean; isOwner: boolean } {
  const isAdmin = user.role === 'admin';
  const userEmail = user.email.toLowerCase();
  const isOwner = Boolean(
    (prop.owner_id && (prop.owner_id === user.id || prop.owner_id.toLowerCase() === userEmail)) ||
      (prop.owner_email && prop.owner_email.toLowerCase() === userEmail)
  );
  return { allowed: isAdmin || isOwner, isAdmin, isOwner };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 1. Try Supabase first
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project')) {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        supabase.rpc('increment_property_views', { prop_id: id }).then(() => {});
        const ownerKey = data.owner_email || data.owner_id || '';
        const ownerProfile = ownerKey ? await ProfileStore.getByIdOrEmail(ownerKey) : null;
        return NextResponse.json({ property: data, ownerProfile, source: 'supabase' });
      }
    } catch {}
  }

  // 2. Query persistent store
  const prop = await PaymentStore.getProperty(id);
  if (prop) {
    const updatedViews = (prop.views || 0) + 1;
    PaymentStore.updateProperty(id, { views: updatedViews }).catch(() => {});
    const ownerKey = prop.owner_email || prop.owner_id || '';
    const ownerProfile = ownerKey ? await ProfileStore.getByIdOrEmail(ownerKey) : null;
    return NextResponse.json({
      property: {
        ...prop,
        municipality_name: prop.municipality_id,
        settlement_name: prop.settlement_id || '',
        views: updatedViews,
      },
      ownerProfile,
      source: 'store',
    });
  }

  return NextResponse.json(
    { error: 'Prona nuk u gjet.' },
    { status: 404 }
  );
}

/**
 * Deletes a property from both Supabase and local store.
 * Allowed for the property owner or an administrator (who can delete any property).
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  const { id } = await params;
  const prop = await PaymentStore.getProperty(id);

  if (!prop) {
    return NextResponse.json({ error: 'Prona nuk u gjet.' }, { status: 404 });
  }

  const { allowed, isAdmin, isOwner } = canMutateProperty(auth.user, prop);
  if (!allowed) {
    return NextResponse.json(
      { error: 'Nuk keni leje ta fshini këtë pronë.' },
      { status: 403 }
    );
  }

  await PaymentStore.deleteProperty(id);
  await ActivityLogger.log({
    event_type: 'property_deleted',
    category: isAdmin && !isOwner ? 'moderation' : 'property',
    actor_email: auth.user.email,
    actor_name: auth.user.name || auth.user.email,
    actor_role: auth.user.role,
    target_id: id,
    target_label: prop.title,
    description: `${isAdmin && !isOwner ? 'Admin' : 'Pronari'} (${auth.user.email}) fshiu pronën "${prop.title}" (${id})`,
    status: 'warning',
    req,
  });
  return NextResponse.json({ success: true, deletedId: id });
}

/**
 * Updates an existing property owned by the authenticated user (or an admin).
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  const { id } = await params;
  const prop = await PaymentStore.getProperty(id);
  if (!prop) {
    return NextResponse.json({ error: 'Prona nuk u gjet.' }, { status: 404 });
  }

  const { allowed, isAdmin, isOwner } = canMutateProperty(auth.user, prop);
  if (!allowed) {
    return NextResponse.json(
      { error: 'Nuk keni leje ta editoni këtë pronë.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const cleanTitle = SecuritySanitizer.sanitizeString(body.title ?? prop.title);
    if (!cleanTitle || cleanTitle.length < 3) {
      return NextResponse.json(
        { error: 'Titulli i pronës është i detyrueshëm (të paktën 3 karaktere).' },
        { status: 400 }
      );
    }

    const price = Number(body.price ?? prop.price);
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: 'Çmimi duhet të jetë numër pozitiv.' },
        { status: 400 }
      );
    }

    const rawImages: string[] = Array.isArray(body.images)
      ? body.images.filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
      : prop.images || [];
    const coverIndex = typeof body.cover_image_index === 'number' ? body.cover_image_index : 0;
    const firstStandard = rawImages.find((u) => !u.includes('#pronax360')) || rawImages[0];
    const coverImage = rawImages[coverIndex] && !rawImages[coverIndex].includes('#pronax360')
      ? rawImages[coverIndex]
      : firstStandard || prop.cover_image;

    const municipalityId = typeof body.municipality_id === 'string' && body.municipality_id.trim()
      ? body.municipality_id.trim()
      : prop.municipality_id;

    const parseOptionalInt = (val: unknown): number | null => {
      if (val === null || val === undefined || val === '') return null;
      const n = parseInt(String(val), 10);
      return Number.isFinite(n) ? n : null;
    };

    const updates: Partial<PropertySummary> = {
      title: cleanTitle,
      description: SecuritySanitizer.sanitizeString(body.description ?? prop.description ?? ''),
      price,
      currency: body.currency || prop.currency || 'EUR',
      property_type: body.property_type || prop.property_type,
      listing_type: body.listing_type || prop.listing_type,
      municipality_id: municipalityId,
      settlement_id: SecuritySanitizer.sanitizeString(body.settlement_id ?? prop.settlement_id ?? ''),
      address: SecuritySanitizer.sanitizeString(body.address ?? prop.address ?? ''),
      area_m2: body.area_m2 !== undefined ? Number(body.area_m2) || 0 : prop.area_m2,
      bedrooms: body.bedrooms !== undefined ? parseOptionalInt(body.bedrooms) : prop.bedrooms,
      bathrooms: body.bathrooms !== undefined ? parseOptionalInt(body.bathrooms) : prop.bathrooms,
      living_rooms: body.living_rooms !== undefined ? parseOptionalInt(body.living_rooms) : prop.living_rooms,
      floor: body.floor !== undefined ? (body.floor === '' ? null : String(body.floor)) : prop.floor,
      total_floors: body.total_floors !== undefined ? (body.total_floors === '' ? null : String(body.total_floors)) : prop.total_floors,
      year_built: body.year_built !== undefined ? (body.year_built === '' ? null : String(body.year_built)) : prop.year_built,
      furnished: body.furnished !== undefined ? (body.furnished || null) : prop.furnished,
      heating_type: body.heating_type !== undefined ? (body.heating_type || null) : prop.heating_type,
      has_balcony: body.balcony !== undefined ? Boolean(body.balcony) : prop.has_balcony,
      has_parking: body.parking !== undefined ? Boolean(body.parking) : prop.has_parking,
      has_elevator: body.elevator !== undefined ? Boolean(body.elevator) : prop.has_elevator,
      has_ac: body.air_conditioning !== undefined ? Boolean(body.air_conditioning) : prop.has_ac,
      cover_image: coverImage,
      images: rawImages,
      video_url:
        typeof body.video_url === 'string'
          ? (getVideoEmbedUrl(body.video_url) || isPlayableUploadedVideoUrl(body.video_url)
              ? body.video_url.trim()
              : '')
          : prop.video_url,
      video_file_url:
        typeof body.video_file_url === 'string'
          ? (isPlayableUploadedVideoUrl(body.video_file_url) ? body.video_file_url.trim() : '')
          : prop.video_file_url,
      owner_name: SecuritySanitizer.sanitizeString(body.seller_name ?? prop.owner_name ?? ''),
      owner_phone: SecuritySanitizer.sanitizeString(body.seller_phone ?? prop.owner_phone ?? ''),
      owner_type: body.seller_role === 'agency' ? 'agjenci' : body.seller_role === 'private' ? 'privat' : prop.owner_type,
      lat:
        body.lat !== undefined && Number.isFinite(Number(body.lat)) && Number(body.lat) !== 0
          ? Number(body.lat)
          : prop.lat ?? getMunicipality(municipalityId)?.lat ?? 42.6629,
      lng:
        body.lng !== undefined && Number.isFinite(Number(body.lng)) && Number(body.lng) !== 0
          ? Number(body.lng)
          : prop.lng ?? getMunicipality(municipalityId)?.lng ?? 21.1655,
    };

    const updated = await PaymentStore.updateProperty(id, updates);

    await ActivityLogger.log({
      event_type: 'property_updated',
      category: isAdmin && !isOwner ? 'moderation' : 'property',
      actor_email: auth.user.email,
      actor_name: auth.user.name || auth.user.email,
      actor_role: auth.user.role,
      target_id: id,
      target_label: cleanTitle,
      description: `${isAdmin && !isOwner ? 'Admin' : 'Pronari'} (${auth.user.email}) editoi pronën "${cleanTitle}" (${id})`,
      status: 'success',
      req,
    });

    return NextResponse.json({
      success: true,
      propertyId: id,
      property: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Dështoi përditësimi i pronës.' },
      { status: 500 }
    );
  }
}
