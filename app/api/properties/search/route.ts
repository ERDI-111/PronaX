import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { toPublicCardSummary } from '@/lib/media/summary';

// --- Types ---
export interface PropertySearchParams {
  q?: string;
  tipi?: 'shitje' | 'qira';
  kategoria?: string;
  komuna?: string;
  vendbanimi?: string;
  cmimi_min?: number;
  cmimi_max?: number;
  siperfaqja_min?: number;
  siperfaqja_max?: number;
  dhoma?: number;
  pronari?: 'privat' | 'agjenci';
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'area_desc';
  page?: number;
  per_page?: number;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const params: PropertySearchParams = {
    q: searchParams.get('q') || undefined,
    tipi: (searchParams.get('tipi') as PropertySearchParams['tipi']) || undefined,
    kategoria: searchParams.get('kategoria') || undefined,
    komuna: searchParams.get('komuna') || undefined,
    vendbanimi: searchParams.get('vendbanimi') || undefined,
    cmimi_min: searchParams.get('cmimi_min') ? Number(searchParams.get('cmimi_min')) : undefined,
    cmimi_max: searchParams.get('cmimi_max') ? Number(searchParams.get('cmimi_max')) : undefined,
    siperfaqja_min: searchParams.get('siperfaqja_min') ? Number(searchParams.get('siperfaqja_min')) : undefined,
    dhoma: searchParams.get('dhoma') ? Number(searchParams.get('dhoma')) : undefined,
    pronari:
      searchParams.get('pronari') === 'privat' || searchParams.get('pronari') === 'agjenci'
        ? (searchParams.get('pronari') as 'privat' | 'agjenci')
        : undefined,
    sort: (searchParams.get('sort') as PropertySearchParams['sort']) || 'newest',
    page: Number(searchParams.get('page') || '1'),
    per_page: Math.min(Number(searchParams.get('per_page') || '12'), 48),
  };

  // Query PaymentStore (cached & enforces published + non-expired visibility)
  const storeResult = await PaymentStore.searchProperties(params);
  return NextResponse.json(
    {
      ...storeResult,
      properties: storeResult.properties.map(toPublicCardSummary),
      source: 'store',
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=60',
      },
    }
  );
}
