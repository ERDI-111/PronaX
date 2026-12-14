import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore, parseOptionalSmallInt } from '@/lib/payments/store';
import { PropertySummary } from '@/lib/payments/types';
import { SecuritySanitizer } from '@/lib/security/sanitize';
import { AdminNotificationAgent } from '@/lib/ai/agents/admin-notification';
import { EmailService } from '@/lib/email/service';
import { requireUser } from '@/lib/auth/guards';
import { UserStore } from '@/lib/auth/user-store';
import { getVideoEmbedUrl, isPlayableUploadedVideoUrl } from '@/lib/media/video';
import { getMunicipality } from '@/lib/locations/kosovo-data';
import { ActivityLogger } from '@/lib/logs/store';
import { toPublicCardSummary } from '@/lib/media/summary';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const params = {
      q: searchParams.get('q') || undefined,
      tipi: (searchParams.get('tipi') as any) || undefined,
      kategoria: searchParams.get('kategoria') || undefined,
      komuna: searchParams.get('komuna') || undefined,
      vendbanimi: searchParams.get('vendbanimi') || undefined,
      cmimi_min: searchParams.get('cmimi_min') ? Number(searchParams.get('cmimi_min')) : undefined,
      cmimi_max: searchParams.get('cmimi_max') ? Number(searchParams.get('cmimi_max')) : undefined,
      siperfaqja_min: searchParams.get('siperfaqja_min') ? Number(searchParams.get('siperfaqja_min')) : undefined,
      dhoma: searchParams.get('dhoma') ? Number(searchParams.get('dhoma')) : undefined,
      sort: (searchParams.get('sort') as any) || 'newest',
      page: Number(searchParams.get('page') || '1'),
      per_page: Math.min(Number(searchParams.get('per_page') || '12'), 48),
      includePending: searchParams.get('includePending') === 'true',
    };

    const result = await PaymentStore.searchProperties(params);
    return NextResponse.json(
      {
        ...result,
        properties: result.properties.map(toPublicCardSummary),
      },
      params.includePending
        ? undefined
        : {
            headers: {
              'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=60',
            },
          }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Gabim gjatë kërkimit të pronave.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) {
    return NextResponse.json(
      { error: 'Duhet të jeni i kyçur në PronaX për të publikuar shpallje. Ju lutem kyçuni ose regjistrohuni.' },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as Record<string, any>;

    if (!body.title || !body.price || !body.municipality_id) {
      return NextResponse.json(
        { error: 'Titulli, çmimi dhe komuna janë fusha të detyrueshme.' },
        { status: 400 }
      );
    }

    const sellerEmail = auth.user.email;
    const ownerId = auth.user.id || auth.user.email;

    const id = `prop-ks-${Date.now().toString().slice(-6)}`;
    const now = new Date();
    const cleanTitle = SecuritySanitizer.sanitizeString(body.title);
    const slug = `${slugify(cleanTitle)}-${id}`;
    const planId = 'free' as const;

    const rawImages: string[] = Array.isArray(body.images) ? body.images : [];
    const mun = (body.municipality_id || 'Prishtinë').toLowerCase();
    const defaultCityPhoto = mun.includes('prizren') ? '/images/cities/prizren.jpg'
      : mun.includes('pej') ? '/images/cities/peje.jpg'
      : mun.includes('gjakov') ? '/images/cities/gjakove.jpg'
      : mun.includes('ferizaj') ? '/images/cities/ferizaj.jpg'
      : mun.includes('gjilan') ? '/images/cities/gjilan.jpg'
      : mun.includes('mitrovic') ? '/images/cities/mitrovice.jpg'
      : '/images/cities/prishtine.jpg';

    const images: string[] = rawImages.length > 0 ? rawImages : [defaultCityPhoto];
    const coverIndex = typeof body.cover_image_index === 'number' ? body.cover_image_index : 0;
    const firstStandard = images.find((u) => !u.includes('#pronax360')) || images[0];
    const coverImage =
      images[coverIndex] && !images[coverIndex].includes('#pronax360')
        ? images[coverIndex]
        : firstStandard || defaultCityPhoto;

    // All listings on PronaX are 100% free and never expire
    const expiresAt: string | null = null;
    const status = 'published';

    const bedroomsInt = parseOptionalSmallInt(body.bedrooms);
    const bathroomsInt = parseOptionalSmallInt(body.bathrooms);
    const livingRoomsInt = parseOptionalSmallInt(body.living_rooms);
    const floorInt = parseOptionalSmallInt(body.floor);
    const totalFloorsInt = parseOptionalSmallInt(body.total_floors);
    const yearBuiltInt = parseOptionalSmallInt(body.year_built);

    const property: PropertySummary = {
      id,
      title: cleanTitle,
      slug,
      description: SecuritySanitizer.sanitizeString(body.description || ''),
      price: Number(body.price) || 0,
      currency: body.currency || 'EUR',
      property_type: body.property_type || 'Banesë',
      listing_type: body.listing_type || 'shitje',
      municipality_id: body.municipality_id || 'Prishtinë',
      settlement_id: SecuritySanitizer.sanitizeString(body.settlement_id || ''),
      address: SecuritySanitizer.sanitizeString(body.address || ''),
      area_m2: Number(body.area_m2) || 0,
      bedrooms: bedroomsInt,
      bathrooms: bathroomsInt,
      living_rooms: livingRoomsInt,
      floor: floorInt !== null ? String(floorInt) : null,
      total_floors: totalFloorsInt !== null ? String(totalFloorsInt) : null,
      year_built: yearBuiltInt !== null ? String(yearBuiltInt) : null,
      furnished: body.furnished || null,
      heating_type: body.heating_type || null,
      has_balcony: Boolean(body.balcony),
      has_parking: Boolean(body.parking),
      has_elevator: Boolean(body.elevator),
      has_ac: Boolean(body.air_conditioning),
      cover_image: coverImage,
      images,
      video_url:
        typeof body.video_url === 'string' &&
        (getVideoEmbedUrl(body.video_url) || isPlayableUploadedVideoUrl(body.video_url))
          ? body.video_url.trim()
          : '',
      video_file_url:
        typeof body.video_file_url === 'string' && isPlayableUploadedVideoUrl(body.video_file_url)
          ? body.video_file_url.trim()
          : '',
      status,
      plan_id: planId,
      published_at: now.toISOString(),
      expires_at: expiresAt,
      renewal_count: 0,
      owner_id: ownerId,
      owner_name: SecuritySanitizer.sanitizeString(body.seller_name || auth.user.name || 'Pronari'),
      owner_phone: SecuritySanitizer.sanitizeString(body.seller_phone || ''),
      owner_email: sellerEmail,
      owner_type: body.seller_role === 'agency' ? 'agjenci' : 'privat',
      views: 0,
      lat: Number.isFinite(Number(body.lat)) && Number(body.lat) !== 0
        ? Number(body.lat)
        : (getMunicipality(body.municipality_id)?.lat ?? 42.6629),
      lng: Number.isFinite(Number(body.lng)) && Number(body.lng) !== 0
        ? Number(body.lng)
        : (getMunicipality(body.municipality_id)?.lng ?? 21.1655),
      created_at: now.toISOString(),
    };

    const saved = await PaymentStore.createProperty(property);

    // Notify Administrator via Agent 10 (Email Management & Admin Notification Agent)
    AdminNotificationAgent.notifyNewPropertySubmitted(saved, {
      requiresModeration: (status as string) === 'pending_moderation',
    }).catch(err => console.warn('[Agent 10] Property notification warning:', err));

    // Notify owner (in-app + email) that listing is published
    PaymentStore.createNotification({
      user_id: property.owner_id,
      property_id: id,
      type: 'listing_published',
      title: 'Prona u publikua me sukses!',
      message: `Shpallja "${property.title}" u publikua falas dhe tani është aktive në PronaX pa afat skadimi.`,
      action_url: `/prona/${id}`,
    }).catch(() => {});

    if (sellerEmail) {
      EmailService.sendListingPublishedEmail({
        to: sellerEmail,
        propertyTitle: property.title,
        publishedAt: now.toLocaleDateString('sq-AL'),
        expiresAt: 'Pa afat skadimi',
      }).catch(() => {});
    }

    // Notify users with matching saved search alerts
    import('@/lib/saved-searches/matcher')
      .then(({ notifyMatchingSavedSearches }) => notifyMatchingSavedSearches(saved))
      .catch(() => {});

    const redirectUrl = `/prona/${id}?published=1`;

    await ActivityLogger.log({
      event_type: 'property_published',
      category: 'property',
      actor_email: sellerEmail,
      actor_name: property.owner_name,
      actor_role: auth.user.role,
      target_id: id,
      target_label: property.title,
      description: `${property.owner_name} (${sellerEmail}) publikoi pronën "${property.title}" (${property.price.toLocaleString()} € • ${property.municipality_id})`,
      status: 'success',
      req,
    });

    return NextResponse.json({
      success: true,
      property: saved,
      propertyId: id,
      status,
      redirectUrl,
    });
  } catch (error: any) {
    console.error('Gabim gjatë ruajtjes së pronës:', error);
    return NextResponse.json(
      { error: error?.message || 'Dështoi ruajtja e pronës.' },
      { status: 500 }
    );
  }
}
