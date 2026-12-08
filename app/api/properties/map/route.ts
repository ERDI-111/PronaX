import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { getMunicipality } from '@/lib/locations/kosovo-data';
import { splitPropertyImages } from '@/lib/media/panorama';

const PRISTINA_LAT = 42.6629;
const PRISTINA_LNG = 21.1655;

// Kosovo bounding box – any coords outside this are bogus
const KOSOVO_LAT_MIN = 41.8;
const KOSOVO_LAT_MAX = 43.4;
const KOSOVO_LNG_MIN = 19.8;
const KOSOVO_LNG_MAX = 22.0;

function resolvePropertyCoords(municipalityId: string, rawLat?: number | null, rawLng?: number | null) {
  const mun = getMunicipality(municipalityId);
  const isPrishtina = !municipalityId || municipalityId.toLowerCase().includes('prishtin');
  const hasCoords =
    typeof rawLat === 'number' &&
    typeof rawLng === 'number' &&
    !isNaN(rawLat) &&
    !isNaN(rawLng) &&
    rawLat !== 0 &&
    rawLng !== 0;

  // Check if coords are inside Kosovo bounding box
  const inKosovo =
    hasCoords &&
    (rawLat as number) >= KOSOVO_LAT_MIN &&
    (rawLat as number) <= KOSOVO_LAT_MAX &&
    (rawLng as number) >= KOSOVO_LNG_MIN &&
    (rawLng as number) <= KOSOVO_LNG_MAX;

  // Fix legacy listings that defaulted to Prishtina (42.6629, 21.1655) even though their municipality is elsewhere (e.g. Pejë)
  const hitLegacyPrishtinaDefault =
    hasCoords &&
    inKosovo &&
    !isPrishtina &&
    Math.abs((rawLat as number) - PRISTINA_LAT) < 0.001 &&
    Math.abs((rawLng as number) - PRISTINA_LNG) < 0.001;

  if (!hasCoords || !inKosovo || hitLegacyPrishtinaDefault) {
    return {
      lat: mun?.lat ?? PRISTINA_LAT,
      lng: mun?.lng ?? PRISTINA_LNG,
    };
  }
  return { lat: rawLat as number, lng: rawLng as number };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const komuna = searchParams.get('komuna') || '';
    const kategoria = searchParams.get('kategoria') || '';
    const tipi = searchParams.get('tipi') || '';
    const q = (searchParams.get('q') || '').toLowerCase().trim();

    const storeProps = await PaymentStore.getPublicProperties();
    const propertiesList = storeProps.map((p) => {
      const coords = resolvePropertyCoords(p.municipality_id, p.lat, p.lng);
      const cover = splitPropertyImages(p.images, p.cover_image).galleryImages[0] || p.cover_image || '';
      return {
        id: p.id,
        title: p.title,
        slug: p.slug || p.id,
        listing_type: p.listing_type,
        property_type: p.property_type,
        municipality_name: p.municipality_id,
        settlement_name: p.settlement_id || '',
        address: p.address || '',
        _searchText: `${p.title} ${p.municipality_id} ${p.settlement_id || ''} ${p.address || ''} ${p.description || ''}`.toLowerCase(),
        price: p.price,
        currency: p.currency,
        area_m2: p.area_m2,
        bedrooms: p.bedrooms,
        cover_image: cover,
        status: p.status,
        published_at: p.published_at,
        expires_at: p.expires_at,
        lat: coords.lat,
        lng: coords.lng,
      };
    });

    const now = new Date();
    const filtered = propertiesList
      .filter((p) => {
        if (p.status !== 'published') return false;
        if (p.expires_at && new Date(p.expires_at) <= now) return false;

        if (komuna && p.municipality_name.toLowerCase() !== komuna.toLowerCase()) return false;
        if (kategoria && p.property_type !== kategoria) return false;
        if (tipi && p.listing_type !== tipi) return false;

        if (q && !p._searchText.includes(q)) return false;

        return true;
      })
      .map(({ _searchText: _ignored, ...marker }) => marker);

    return NextResponse.json(
      {
        success: true,
        count: filtered.length,
        properties: filtered,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=60',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Gabim gjatë ngarkimit të hartës.' },
      { status: 500 }
    );
  }
}
