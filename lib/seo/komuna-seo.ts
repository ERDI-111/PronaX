import { KOSOVO_MUNICIPALITIES, Municipality, getMunicipality } from '@/lib/locations/kosovo-data';
import type { PropertySummary } from '@/lib/payments/types';

export interface SeoCategoryConfig {
  slug: string;
  label: string;
  pluralLabel: string;
  category?: string;
  tipi: 'shitje' | 'qira';
}

export const SEO_CATEGORY_CONFIGS: SeoCategoryConfig[] = [
  { slug: 'banesa-ne-shitje', label: 'Banesa në Shitje', pluralLabel: 'banesa në shitje', category: 'Banesë', tipi: 'shitje' },
  { slug: 'banesa-me-qira', label: 'Banesa me Qira', pluralLabel: 'banesa me qira', category: 'Banesë', tipi: 'qira' },
  { slug: 'shtepi-ne-shitje', label: 'Shtëpi në Shitje', pluralLabel: 'shtëpi në shitje', category: 'Shtëpi', tipi: 'shitje' },
  { slug: 'shtepi-me-qira', label: 'Shtëpi me Qira', pluralLabel: 'shtëpi me qira', category: 'Shtëpi', tipi: 'qira' },
  { slug: 'vila-ne-shitje', label: 'Vila në Shitje', pluralLabel: 'vila në shitje', category: 'Vilë', tipi: 'shitje' },
  { slug: 'troje-ne-shitje', label: 'Troje në Shitje', pluralLabel: 'troje në shitje', category: 'Truall', tipi: 'shitje' },
  { slug: 'lokale-ne-shitje', label: 'Lokale Afariste në Shitje', pluralLabel: 'lokale afariste në shitje', category: 'Lokal afarist', tipi: 'shitje' },
  { slug: 'lokale-me-qira', label: 'Lokale Afariste me Qira', pluralLabel: 'lokale afariste me qira', category: 'Lokal afarist', tipi: 'qira' },
  { slug: 'zyra-me-qira', label: 'Zyra me Qira', pluralLabel: 'zyra me qira', category: 'Zyrë', tipi: 'qira' },
  { slug: 'prona-ne-shitje', label: 'Prona në Shitje', pluralLabel: 'prona në shitje', tipi: 'shitje' },
  { slug: 'prona-me-qira', label: 'Prona me Qira', pluralLabel: 'prona me qira', tipi: 'qira' },
];

export function resolveSeoMunicipality(slug: string): Municipality | undefined {
  if (!slug) return undefined;
  const clean = slug.toLowerCase().trim();
  return (
    KOSOVO_MUNICIPALITIES.find((m) => m.id.toLowerCase() === clean) ||
    getMunicipality(clean)
  );
}

export function resolveSeoCategory(slug: string): SeoCategoryConfig | undefined {
  if (!slug) return undefined;
  const clean = slug.toLowerCase().trim();
  return SEO_CATEGORY_CONFIGS.find((c) => c.slug === clean);
}

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/ë/g, 'e')
    .replace(/ç/g, 'c')
    .trim();
}

export function filterPropertiesForMunicipality(
  allProperties: PropertySummary[],
  municipality: Municipality,
  categoryConfig?: SeoCategoryConfig
): { municipalityListings: PropertySummary[]; filtered: PropertySummary[] } {
  const municipalityListings = allProperties.filter((p) => {
    const propMuni = getMunicipality(p.municipality_id || '');
    return propMuni?.id === municipality.id || p.municipality_id?.toLowerCase() === municipality.id;
  });

  if (!categoryConfig) {
    return { municipalityListings, filtered: municipalityListings };
  }

  const filtered = municipalityListings.filter((p) => {
    if (p.listing_type !== categoryConfig.tipi) return false;
    if (categoryConfig.category) {
      const propTypeNorm = normalizeText(p.property_type || '');
      const targetNorm = normalizeText(categoryConfig.category);
      if (propTypeNorm !== targetNorm && !propTypeNorm.includes(targetNorm)) {
        return false;
      }
    }
    return true;
  });

  return { municipalityListings, filtered };
}
