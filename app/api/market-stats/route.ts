import { NextRequest, NextResponse } from 'next/server';
import { PaymentStore } from '@/lib/payments/store';
import { comparePriceToMarket, computeMarketStats } from '@/lib/market/stats';

export async function GET(req: NextRequest) {
  try {
    const allProperties = await PaymentStore.getMarketStatsListings().catch(() => []);
    const { searchParams } = new URL(req.url);

    const komuna = searchParams.get('komuna') || '';
    const tipi = searchParams.get('tipi') === 'qira' ? 'qira' : 'shitje';
    const price = Number(searchParams.get('price') || 0);
    const areaM2 = Number(searchParams.get('area_m2') || 0);

    const comparison =
      komuna && price > 0 && areaM2 > 0
        ? comparePriceToMarket({
            municipalityInput: komuna,
            listingType: tipi,
            price,
            areaM2,
            allProperties,
          })
        : null;

    if (searchParams.get('only_comparison') === '1') {
      return NextResponse.json(
        { success: true, comparison },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
          },
        }
      );
    }

    const stats = computeMarketStats(allProperties);
    return NextResponse.json(
      { success: true, stats, comparison },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Dështoi llogaritja e statistikave të tregut.' },
      { status: 500 }
    );
  }
}
