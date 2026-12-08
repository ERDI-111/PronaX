import { NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { hasPanoramaTour, splitPropertyImages } from '@/lib/media/panorama';
import { getPropertyVideoSources } from '@/lib/media/video';

/**
 * GET /api/properties/featured
 * Returns up to 6 real published properties + lightweight municipality counts for homepage display.
 */
export async function GET() {
  try {
    const storeProps = await PaymentStore.getPublicProperties();

    const locationCounts: Record<string, number> = {};
    for (const p of storeProps) {
      const m = p.municipality_id;
      if (m) {
        locationCounts[m] = (locationCounts[m] || 0) + 1;
      }
    }

    const properties = storeProps
      .slice(0, 6)
      .map(p => {
        const { galleryImages, panoramas } = splitPropertyImages(p.images, p.cover_image);
        const videoSources = getPropertyVideoSources(p);
        return {
          id: p.id,
          title: p.title,
          price: p.price,
          type: p.listing_type,
          category: p.property_type,
          municipality: p.municipality_id,
          settlement: p.settlement_id || '',
          area_m2: p.area_m2 || 0,
          rooms: p.bedrooms || null,
          badge: p.plan_id === 'monthly' ? '⭐ Premium' : null,
          image: galleryImages[0] || null,
          has_360: panoramas.length > 0 || hasPanoramaTour(p.images),
          has_video: videoSources.hasAnyVideo,
          is_reel: videoSources.isReel,
        };
      })
      .filter(p => p.image);

    return NextResponse.json(
      { properties, locationCounts },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
        },
      }
    );
  } catch {
    return NextResponse.json({ properties: [], locationCounts: {} });
  }
}
