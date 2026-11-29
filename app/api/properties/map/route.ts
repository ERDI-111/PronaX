import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { getMunicipality } from '@/lib/locations/kosovo-data';

const PRISTINA_LAT = 42.6629;
const PRISTINA_LNG = 21.1655;

function resolvePropertyCoords(municipalityId: string, rawLat?: number | null, rawLng?: number | null) {
  const mun = getMunicipality(municipalityId);
  const isPrishtina = !municipalityId || municipalityId.toLowerCase().includes('prishtin');
  const hasCoords = typeof rawLat === 'number' && typeof rawLng === 'number' && !isNaN(rawLat) && !isNaN(rawLng) && rawLat !== 0 && rawLng !== 0;

  // Fix legacy listings that defaulted to Prishtina (42.6629, 21.1655) even though their municipality is elsewhere (e.g. Pejë)
  const hitLegacyPrishtinaDefault =
    hasCoords &&
    !isPrishtina &&
    Math.abs((rawLat as number) - PRISTINA_LAT) < 0.0001 &&
    Math.abs((rawLng as number) - PRISTINA_LNG) < 0.0001;

  if (!hasCoords || hitLegacyPrishtinaDefault) {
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
      return {
        id: p.id,
        title: p.title,
        slug: p.slug || p.id,
        listing_type: p.listing_type,
        property_type: p.property_type,
        municipality_name: p.municipality_id,
        settlement_name: p.settlement_id || '',
        address: p.address || '',
        description: p.description || '',
        price: p.price,
        currency: p.currency,
        area_m2: p.area_m2,
        bedrooms: p.bedrooms,
        cover_image: p.cover_image || (p.images && p.images[0]) || '',
        status: p.status,
        published_at: p.published_at,
        expires_at: p.expires_at,
        lat: coords.lat,
        lng: coords.lng,
      };
    });

    const now = new Date();
    const filtered = propertiesList.filter((p) => {
      if (p.status !== 'published') return false;
      if (p.expires_at && new Date(p.expires_at) <= now) return false;

      if (komuna && p.municipality_name.toLowerCase() !== komuna.toLowerCase()) return false;
      if (kategoria && p.property_type !== kategoria) return false;
      if (tipi && p.listing_type !== tipi) return false;

      if (q) {
        const textToSearch = `${p.title} ${p.municipality_name} ${p.settlement_name} ${p.address} ${p.description}`.toLowerCase();
        if (!textToSearch.includes(q)) return false;
      }

      return true;
    });

    return NextResponse.json({
      success: true,
      count: filtered.length,
      properties: filtered,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Gabim gjatë ngarkimit të hartës.' },
      { status: 500 }
    );
  }
}
