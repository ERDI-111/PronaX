import { KOSOVO_MUNICIPALITIES, getMunicipality } from '@/lib/locations/kosovo-data';
import type { PropertySummary } from '@/lib/payments/types';

export interface MunicipalityMarketStat {
  municipalityId: string;
  municipalityName: string;
  region: string;
  totalCount: number;
  saleCount: number;
  rentCount: number;
  avgSalePricePerM2: number | null;
  minSalePricePerM2: number | null;
  maxSalePricePerM2: number | null;
  avgRentMonthly: number | null;
  avgRentPricePerM2: number | null;
  referenceSalePricePerM2: number | null;
  referenceRentMonthly: number | null;
}

export interface MarketOverviewStats {
  totalActiveListings: number;
  totalSaleListings: number;
  totalRentListings: number;
  nationalAvgSalePerM2: number | null;
  nationalAvgRentMonthly: number | null;
  activeMunicipalitiesCount: number;
  municipalities: MunicipalityMarketStat[];
}

export interface PropertyMarketComparison {
  pricePerM2: number;
  marketAvgPerM2: number;
  diffPercent: number;
  verdict: 'good_deal' | 'market_price' | 'above_market';
  label: string;
  source: 'live' | 'reference';
  sampleSize: number;
  municipalityName: string;
}

const REFERENCE_BENCHMARKS: Record<string, { salePerM2: number; rentMonthly: number }> = {
  prishtine: { salePerM2: 1250, rentMonthly: 350 },
  'fushe-kosove': { salePerM2: 850, rentMonthly: 250 },
  prizren: { salePerM2: 1050, rentMonthly: 280 },
  peje: { salePerM2: 920, rentMonthly: 240 },
  ferizaj: { salePerM2: 880, rentMonthly: 230 },
  gjilan: { salePerM2: 800, rentMonthly: 210 },
  gjakove: { salePerM2: 780, rentMonthly: 200 },
  'mitrovice-jugut': { salePerM2: 750, rentMonthly: 190 },
  vushtrri: { salePerM2: 720, rentMonthly: 180 },
  podujeve: { salePerM2: 740, rentMonthly: 185 },
};

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

export function computeMarketStats(allProperties: PropertySummary[]): MarketOverviewStats {
  const byMuni = new Map<string, PropertySummary[]>();
  for (const p of allProperties) {
    const muni = getMunicipality(p.municipality_id || '');
    const key = muni?.id || (p.municipality_id || '').toLowerCase().trim();
    if (!key) continue;
    const list = byMuni.get(key) || [];
    list.push(p);
    byMuni.set(key, list);
  }

  const allSalePerM2: number[] = [];
  const allRentMonthly: number[] = [];

  const municipalities: MunicipalityMarketStat[] = KOSOVO_MUNICIPALITIES.map((m) => {
    const props = byMuni.get(m.id) || [];
    const sales = props.filter((p) => p.listing_type === 'shitje');
    const rents = props.filter((p) => p.listing_type === 'qira');

    const salePerM2 = sales
      .filter((p) => Number(p.price) > 0 && Number(p.area_m2) > 0)
      .map((p) => Number(p.price) / Number(p.area_m2));

    const rentMonthly = rents
      .filter((p) => Number(p.price) > 0)
      .map((p) => Number(p.price));

    const rentPerM2 = rents
      .filter((p) => Number(p.price) > 0 && Number(p.area_m2) > 0)
      .map((p) => Number(p.price) / Number(p.area_m2));

    allSalePerM2.push(...salePerM2);
    allRentMonthly.push(...rentMonthly);

    const ref = REFERENCE_BENCHMARKS[m.id];

    return {
      municipalityId: m.id,
      municipalityName: m.name,
      region: m.region,
      totalCount: props.length,
      saleCount: sales.length,
      rentCount: rents.length,
      avgSalePricePerM2: avg(salePerM2),
      minSalePricePerM2: salePerM2.length > 0 ? Math.round(Math.min(...salePerM2)) : null,
      maxSalePricePerM2: salePerM2.length > 0 ? Math.round(Math.max(...salePerM2)) : null,
      avgRentMonthly: avg(rentMonthly),
      avgRentPricePerM2:
        rentPerM2.length > 0
          ? Number((rentPerM2.reduce((a, b) => a + b, 0) / rentPerM2.length).toFixed(2))
          : null,
      referenceSalePricePerM2: ref?.salePerM2 ?? null,
      referenceRentMonthly: ref?.rentMonthly ?? null,
    };
  });

  municipalities.sort((a, b) => b.totalCount - a.totalCount || a.municipalityName.localeCompare(b.municipalityName));

  const totalSaleListings = allProperties.filter((p) => p.listing_type === 'shitje').length;
  const totalRentListings = allProperties.filter((p) => p.listing_type === 'qira').length;

  return {
    totalActiveListings: allProperties.length,
    totalSaleListings,
    totalRentListings,
    nationalAvgSalePerM2: avg(allSalePerM2),
    nationalAvgRentMonthly: avg(allRentMonthly),
    activeMunicipalitiesCount: municipalities.filter((m) => m.totalCount > 0).length,
    municipalities,
  };
}

export function comparePriceToMarket(params: {
  municipalityInput: string;
  listingType: 'shitje' | 'qira';
  price: number;
  areaM2: number;
  allProperties: PropertySummary[];
}): PropertyMarketComparison | null {
  const { municipalityInput, listingType, price, areaM2, allProperties } = params;
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(areaM2) || areaM2 <= 0) {
    return null;
  }

  const muni = getMunicipality(municipalityInput);
  if (!muni) return null;

  const pricePerM2 = Math.round(price / areaM2);

  const comparables = allProperties.filter((p) => {
    if (p.listing_type !== listingType) return false;
    if (Number(p.price) <= 0 || Number(p.area_m2) <= 0) return false;
    const pm = getMunicipality(p.municipality_id || '');
    return pm?.id === muni.id;
  });

  let marketAvgPerM2: number | null = null;
  let source: 'live' | 'reference' = 'live';

  if (comparables.length >= 2) {
    const sum = comparables.reduce((acc, p) => acc + Number(p.price) / Number(p.area_m2), 0);
    marketAvgPerM2 = Math.round(sum / comparables.length);
  } else {
    const ref = REFERENCE_BENCHMARKS[muni.id];
    if (ref && listingType === 'shitje') {
      marketAvgPerM2 = ref.salePerM2;
      source = 'reference';
    } else if (ref && listingType === 'qira') {
      marketAvgPerM2 = Math.max(1, Math.round(ref.rentMonthly / 70));
      source = 'reference';
    }
  }

  if (!marketAvgPerM2 || marketAvgPerM2 <= 0) return null;

  const diffPercent = Math.round(((pricePerM2 - marketAvgPerM2) / marketAvgPerM2) * 100);

  let verdict: PropertyMarketComparison['verdict'] = 'market_price';
  let label = 'Çmim tregu';
  if (diffPercent <= -10) {
    verdict = 'good_deal';
    label = `Ofertë e mirë (${Math.abs(diffPercent)}% nën mesataren)`;
  } else if (diffPercent >= 15) {
    verdict = 'above_market';
    label = `${diffPercent}% mbi mesataren`;
  }

  return {
    pricePerM2,
    marketAvgPerM2,
    diffPercent,
    verdict,
    label,
    source,
    sampleSize: comparables.length,
    municipalityName: muni.name,
  };
}
