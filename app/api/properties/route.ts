import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { PropertySummary } from '@/lib/payments/types';
import { SecuritySanitizer } from '@/lib/security/sanitize';
import { AdminNotificationAgent } from '@/lib/ai/agents/admin-notification';
import { EmailService } from '@/lib/email/service';
import { requireUser } from '@/lib/auth/guards';
import { UserStore } from '@/lib/auth/user-store';
import { getVideoEmbedUrl, isPlayableUploadedVideoUrl } from '@/lib/media/video';
import { getMunicipality } from '@/lib/locations/kosovo-data';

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
    return NextResponse.json(result);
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
    const planId = (body.planId || 'free') as 'free' | 'weekly' | 'monthly';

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
    const coverImage = images[coverIndex] || images[0] || defaultCityPhoto;

    // If Free plan (0€ - 3 ditë), enforce 1 free listing lifetime limit per user (admins are unlimited)
    const isAdmin = auth.user.role === 'admin';
    const isFree = planId === 'free';
    if (isFree && !isAdmin) {
      const alreadyUsedFree = await PaymentStore.hasUsedFreePlan(ownerId, sellerEmail);
      if (alreadyUsedFree) {
        return NextResponse.json(
          {
            error:
              'Plani Falas (0.00 €) mund të përdoret vetëm një herë për përdorues. Për të publikuar pronë tjetër ose pas skadimit të provës 3-ditore, ju lutem zgjidhni Planin Javor (2.99 €) ose Mujor (9.99 €).',
            code: 'FREE_PLAN_LIMIT_REACHED',
          },
          { status: 403 }
        );
      }
    }

    const durationDays = isFree ? (isAdmin ? 365 : 3) : (planId === 'weekly' ? 7 : 30);
    const expiresAt = isFree
      ? new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000).toISOString()
      : null;
    const status = isFree ? 'published' : 'pending_payment';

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
      bedrooms: body.bedrooms ? Number(body.bedrooms) : null,
      bathrooms: body.bathrooms ? Number(body.bathrooms) : null,
      living_rooms: body.living_rooms ? Number(body.living_rooms) : null,
      floor: body.floor || null,
      total_floors: body.total_floors || null,
      year_built: body.year_built || null,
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
      published_at: isFree ? now.toISOString() : null,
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

    // If Free plan, record payment event for audit
    if (isFree) {
      await PaymentStore.createPayment({
        id: `pay-free-${id}`,
        property_id: id,
        user_id: property.owner_id,
        amount_cents: 0,
        currency: 'EUR',
        purpose: 'new_listing',
        provider: 'free_plan',
        plan_id: 'free',
        duration_days: 3,
        status: 'successful',
        payment_method: 'free_tier',
        idempotency_key: `free-${id}-${now.getTime()}`,
        metadata: {
          propertyTitle: property.title,
          planName: 'Plani Falas (3 Ditë)',
        },
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      });

      // Notify owner (in-app + email) that free listing is published
      PaymentStore.createNotification({
        user_id: property.owner_id,
        property_id: id,
        type: 'listing_published',
        title: 'Prona u publikua me sukses!',
        message: `Shpallja "${property.title}" u publikua me planin falas (3 ditë) dhe tani është aktive në PronaX.`,
        action_url: `/prona/${id}`,
      }).catch(() => {});

      if (sellerEmail) {
        EmailService.sendListingPublishedEmail({
          to: sellerEmail,
          propertyTitle: property.title,
          publishedAt: now.toLocaleDateString('sq-AL'),
          expiresAt: expiresAt ? new Date(expiresAt).toLocaleDateString('sq-AL') : '—',
        }).catch(() => {});
      }
    }

    // Determine redirect
    const redirectUrl = isFree
      ? `/pagesa/sukses?paymentId=pay-free-${id}&propertyId=${id}&plan=free`
      : `/pagesa/${id}?purpose=new_listing&plan=${planId}`;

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
