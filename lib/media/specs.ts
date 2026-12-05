export interface ExtraFeatureOption {
  key: string;
  label: string;
  group: 'residential' | 'land' | 'commercial';
}

export const EXTRA_FEATURE_OPTIONS: ExtraFeatureOption[] = [
  // Residential extras
  { key: 'kitchen_equipped', label: 'Kuzhinë e pajisur', group: 'residential' },
  { key: 'terrace', label: 'Terasë / Verandë', group: 'residential' },
  { key: 'storage', label: 'Bodrum / Depo', group: 'residential' },
  { key: 'garden', label: 'Kopsht / Oborr', group: 'residential' },
  { key: 'closed_garage', label: 'Garazh i mbyllur', group: 'residential' },
  { key: 'security', label: 'Interfon / Siguri 24/7', group: 'residential' },
  { key: 'ownership_doc', label: 'Fletë Poseduese', group: 'residential' },
  { key: 'internet', label: 'Internet & Kabllor', group: 'residential' },
  { key: 'fireplace', label: 'Kamin / Oxhak', group: 'residential' },
  { key: 'triple_glazing', label: 'Dritare termoizoluese', group: 'residential' },
  { key: 'smart_home', label: 'Smart Home', group: 'residential' },
  { key: 'pool', label: 'Pishinë', group: 'residential' },
  { key: 'solar', label: 'Panele Diellore', group: 'residential' },
  { key: 'pets_allowed', label: 'Lejohen kafshët', group: 'residential' },

  // Land extras
  { key: 'construction_permission', label: 'Leje Ndërtimi', group: 'land' },
  { key: 'road_access', label: 'Qasje në Rrugë Asfalti', group: 'land' },
  { key: 'utilities_available', label: 'Ujë & Rrymë në Vend', group: 'land' },
  { key: 'sewage', label: 'Kanalizim', group: 'land' },
  { key: 'fenced', label: 'E Rrethuar', group: 'land' },
  { key: 'land_ownership_doc', label: 'Fletë Poseduese / Tapia', group: 'land' },

  // Commercial extras
  { key: 'shopfront', label: 'Vitrina Xhami', group: 'commercial' },
  { key: 'client_parking', label: 'Parking për Klientë', group: 'commercial' },
  { key: 'separate_entrance', label: 'Hyrje e Veçantë', group: 'commercial' },
  { key: 'commercial_security', label: 'Alarm & Kamera', group: 'commercial' },
  { key: 'commercial_kitchen', label: 'Kuzhinë / Çajtore', group: 'commercial' },
];

const OPTION_BY_KEY = new Map(EXTRA_FEATURE_OPTIONS.map((o) => [o.key, o]));
const OPTION_BY_LABEL = new Map(EXTRA_FEATURE_OPTIONS.map((o) => [o.label.toLowerCase(), o]));
const SPECS_LINE_REGEX = /\n*\[Veçori:\s*([^\]]+)\]\s*$/;
const KITCHEN_TAG_PREFIX = 'Kuzhina: ';
const ORIENTATION_TAG_PREFIX = 'Orientimi: ';

export interface ExtraSpecsMeta {
  kitchen?: string;
  orientation?: string;
}

export function encodeExtraSpecs(
  description: string,
  featureKeys: string[],
  meta?: ExtraSpecsMeta
): string {
  const { cleanDescription } = extractExtraSpecs(description);
  const parts: string[] = [];

  if (meta?.kitchen?.trim()) {
    parts.push(`${KITCHEN_TAG_PREFIX}${meta.kitchen.trim()}`);
  }
  if (meta?.orientation?.trim()) {
    parts.push(`${ORIENTATION_TAG_PREFIX}${meta.orientation.trim()}`);
  }

  const uniqueLabels = Array.from(
    new Set(
      featureKeys
        .map((k) => OPTION_BY_KEY.get(k)?.label)
        .filter((v): v is string => Boolean(v))
    )
  );
  parts.push(...uniqueLabels);

  if (parts.length === 0) return cleanDescription;
  const prefix = cleanDescription ? `${cleanDescription}\n\n` : '';
  return `${prefix}[Veçori: ${parts.join(' • ')}]`;
}

export function extractExtraSpecs(rawDescription?: string | null): {
  cleanDescription: string;
  featureKeys: string[];
  featureLabels: string[];
  kitchen: string;
  orientation: string;
} {
  const raw = typeof rawDescription === 'string' ? rawDescription : '';
  const match = raw.match(SPECS_LINE_REGEX);
  if (!match) {
    return {
      cleanDescription: raw,
      featureKeys: [],
      featureLabels: [],
      kitchen: '',
      orientation: '',
    };
  }

  const cleanDescription = raw.replace(SPECS_LINE_REGEX, '').trimEnd();
  const tokens = match[1]
    .split('•')
    .map((s) => s.trim())
    .filter(Boolean);

  let kitchen = '';
  let orientation = '';
  const featureKeys: string[] = [];
  const featureLabels: string[] = [];

  for (const token of tokens) {
    if (token.startsWith(KITCHEN_TAG_PREFIX)) {
      kitchen = token.slice(KITCHEN_TAG_PREFIX.length).trim();
      continue;
    }
    if (token.startsWith(ORIENTATION_TAG_PREFIX)) {
      orientation = token.slice(ORIENTATION_TAG_PREFIX.length).trim();
      continue;
    }
    featureLabels.push(token);
    const found = OPTION_BY_LABEL.get(token.toLowerCase());
    if (found) featureKeys.push(found.key);
  }

  return { cleanDescription, featureKeys, featureLabels, kitchen, orientation };
}
