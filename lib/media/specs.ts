export interface ExtraFeatureOption {
  key: string;
  label: string;
  group: 'residential' | 'land' | 'commercial';
}

export const EXTRA_FEATURE_OPTIONS: ExtraFeatureOption[] = [
  // Residential extras
  { key: 'terrace', label: 'Terasë / Verandë', group: 'residential' },
  { key: 'storage', label: 'Bodrum / Depo', group: 'residential' },
  { key: 'garden', label: 'Kopsht / Oborr', group: 'residential' },
  { key: 'security', label: 'Interfon / Siguri 24/7', group: 'residential' },
  { key: 'ownership_doc', label: 'Fletë Poseduese', group: 'residential' },
  { key: 'internet', label: 'Internet & Kabllor', group: 'residential' },
  { key: 'pool', label: 'Pishinë', group: 'residential' },
  { key: 'solar', label: 'Panele Diellore', group: 'residential' },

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
];

const OPTION_BY_KEY = new Map(EXTRA_FEATURE_OPTIONS.map((o) => [o.key, o]));
const OPTION_BY_LABEL = new Map(EXTRA_FEATURE_OPTIONS.map((o) => [o.label.toLowerCase(), o]));
const SPECS_LINE_REGEX = /\n*\[Veçori:\s*([^\]]+)\]\s*$/;

export function encodeExtraSpecs(description: string, featureKeys: string[]): string {
  const { cleanDescription } = extractExtraSpecs(description);
  const uniqueLabels = Array.from(
    new Set(
      featureKeys
        .map((k) => OPTION_BY_KEY.get(k)?.label)
        .filter((v): v is string => Boolean(v))
    )
  );
  if (uniqueLabels.length === 0) return cleanDescription;
  const prefix = cleanDescription ? `${cleanDescription}\n\n` : '';
  return `${prefix}[Veçori: ${uniqueLabels.join(' • ')}]`;
}

export function extractExtraSpecs(rawDescription?: string | null): {
  cleanDescription: string;
  featureKeys: string[];
  featureLabels: string[];
} {
  const raw = typeof rawDescription === 'string' ? rawDescription : '';
  const match = raw.match(SPECS_LINE_REGEX);
  if (!match) {
    return { cleanDescription: raw, featureKeys: [], featureLabels: [] };
  }

  const cleanDescription = raw.replace(SPECS_LINE_REGEX, '').trimEnd();
  const labels = match[1]
    .split('•')
    .map((s) => s.trim())
    .filter(Boolean);

  const featureKeys: string[] = [];
  for (const label of labels) {
    const found = OPTION_BY_LABEL.get(label.toLowerCase());
    if (found) featureKeys.push(found.key);
  }

  return { cleanDescription, featureKeys, featureLabels: labels };
}
