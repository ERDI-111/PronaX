export interface Settlement {
  id: string;
  name: string;
}

export interface Municipality {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  settlements: Settlement[];
}

export const KOSOVO_MUNICIPALITIES: Municipality[] = [
  {
    id: 'prishtine',
    name: 'Prishtinë',
    region: 'Prishtinë',
    lat: 42.6629,
    lng: 21.1655,
    settlements: [
      { id: 'bregu-diellit', name: 'Bregu i Diellit' },
      { id: 'dardania', name: 'Dardania' },
      { id: 'ulpiana', name: 'Ulpiana' },
      { id: 'arberia', name: 'Arbëria (Dragodan)' },
      { id: 'lakrishte', name: 'Lakrishtë' },
      { id: 'mati-1', name: 'Mati 1' },
      { id: 'mati-2', name: 'Mati 2' },
      { id: 'qendra-pr', name: 'Qendra' },
      { id: 'aktash', name: 'Aktash' },
      { id: 'tophane', name: 'Tophane' },
      { id: 'velania', name: 'Velania' },
      { id: 'emshir', name: 'Emshir (Kalabria)' },
      { id: 'veternik', name: 'Veternik' },
      { id: 'hajvali', name: 'Hajvali' },
      { id: 'taslixhe', name: 'Taslixhe' },
      { id: 'pr-parku', name: 'Parku i Qytetit' },
      { id: 'vraniqevc', name: 'Vranjevc (Kodra e Trimave)' },
      { id: 'sofali', name: 'Sofali' },
      { id: 'bardhosh', name: 'Bardhosh' },
      { id: 'besi', name: 'Besi' },
    ],
  },
  {
    id: 'prizren',
    name: 'Prizren',
    region: 'Prizren',
    lat: 42.2153,
    lng: 20.7415,
    settlements: [
      { id: 'ortakoll', name: 'Ortakoll' },
      { id: 'shatervan', name: 'Shatërvan (Qendra Historike)' },
      { id: 'bazhdarhane', name: 'Bazhdarhane' },
      { id: 'kurille', name: 'Kurillë' },
      { id: 'jegen-sinan', name: 'Jeta e Re' },
      { id: 'tusus', name: 'Tusus' },
      { id: 'dardan-pz', name: 'Dardania (Jaglenicë)' },
      { id: 'lubizhte', name: 'Lubizhdë' },
      { id: 'zhur', name: 'Zhur' },
      { id: 'korishe', name: 'Korishë' },
      { id: 'gjonaj', name: 'Gjonaj' },
      { id: 'landovice', name: 'Landovicë' },
    ],
  },
  {
    id: 'peje',
    name: 'Pejë',
    region: 'Pejë',
    lat: 42.6593,
    lng: 20.2887,
    settlements: [
      { id: 'peje-qender', name: 'Qendra' },
      { id: 'karagac', name: 'Karagaç' },
      { id: 'fidanishte-pj', name: 'Fidanishte' },
      { id: 'asllan-ceshme', name: 'Asllan Çeshme' },
      { id: 'zatra', name: 'Zatra' },
      { id: 'kapeshnice', name: 'Kapeshnicë' },
      { id: 'vitomirice', name: 'Vitomiricë' },
      { id: 'radac', name: 'Radac' },
      { id: 'bellopoje', name: 'Bellopojë' },
      { id: 'baran', name: 'Baran' },
    ],
  },
  {
    id: 'gjakove',
    name: 'Gjakovë',
    region: 'Gjakovë',
    lat: 42.3802,
    lng: 20.4308,
    settlements: [
      { id: 'carshia-vjeter', name: 'Çarshia e Vjetër' },
      { id: 'blloku-ri', name: 'Blloku i Ri' },
      { id: 'gjakove-qender', name: 'Qendra' },
      { id: 'brekoc', name: 'Brekoc' },
      { id: 'meje', name: 'Mejë' },
      { id: 'rogove', name: 'Rogovë' },
      { id: 'skivjan', name: 'Skivjan' },
      { id: 'ponoshec', name: 'Ponoshec' },
      { id: 'cermjan', name: 'Cërmjan' },
    ],
  },
  {
    id: 'ferizaj',
    name: 'Ferizaj',
    region: 'Ferizaj',
    lat: 42.3705,
    lng: 21.1557,
    settlements: [
      { id: 'ferizaj-qender', name: 'Qendra' },
      { id: 'ujvara', name: 'Ujvara' },
      { id: 'panorama-fz', name: 'Zona Industriale' },
      { id: 'nikadin', name: 'Nikadin' },
      { id: 'talinoc', name: 'Talinoc' },
      { id: 'pleshine', name: 'Pleshinë' },
      { id: 'varosh', name: 'Varosh' },
      { id: 'kacanik-vjeter', name: 'Gërlicë' },
      { id: 'nerodime', name: 'Nerodime' },
    ],
  },
  {
    id: 'gjilan',
    name: 'Gjilan',
    region: 'Gjilan',
    lat: 42.4635,
    lng: 21.4694,
    settlements: [
      { id: 'gjilan-qender', name: 'Qendra' },
      { id: 'dheu-bardhe', name: 'Dheu i Bardhë' },
      { id: 'dore-gjilan', name: 'Dardania' },
      { id: 'kamnik', name: 'Kamnik' },
      { id: 'bresalc', name: 'Bresalc' },
      { id: 'zheger', name: 'Zhegër' },
      { id: 'malisheve-gj', name: 'Malishevë' },
      { id: 'perlepnice', name: 'Përlepnicë' },
      { id: 'cernice', name: 'Cërrnicë' },
    ],
  },
  {
    id: 'fushe-kosove',
    name: 'Fushë Kosovë',
    region: 'Prishtinë',
    lat: 42.6339,
    lng: 21.0967,
    settlements: [
      { id: 'fk-qender', name: 'Qendra' },
      { id: 'bresje', name: 'Bresje' },
      { id: 'apollonia', name: 'Zona e Apollonisë' },
      { id: 'zona-ind-fk', name: 'Zona Industriale' },
      { id: 'kuzmin', name: 'Kuzmin' },
      { id: 'bardh-madh', name: 'Bardh i Madh' },
      { id: 'slatin-madhe', name: 'Sllatinë e Madhe' },
      { id: 'miradi-ep', name: 'Miradi e Epërme' },
    ],
  },
  {
    id: 'mitrovice-jugore',
    name: 'Mitrovicë e Jugut',
    region: 'Mitrovicë',
    lat: 42.8914,
    lng: 20.866,
    settlements: [
      { id: 'mitro-qender', name: 'Qendra' },
      { id: 'iliride', name: 'Iliridë (Tavnik)' },
      { id: 'bair', name: 'Bair' },
      { id: 'shipol', name: 'Shipol' },
      { id: 'shupkovc', name: 'Shupkovc' },
      { id: 'vaganice', name: 'Vaganicë' },
      { id: 'zhabar', name: 'Zhabar' },
      { id: 'frasher', name: 'Frashër' },
    ],
  },
  {
    id: 'mitrovice-veriut',
    name: 'Mitrovicë e Veriut',
    region: 'Mitrovicë',
    lat: 42.8986,
    lng: 20.8698,
    settlements: [
      { id: 'veri-qender', name: 'Qendra e Veriut' },
      { id: 'kodra-minatoreve', name: 'Kodra e Minatorëve' },
      { id: 'bosnjacka-mahala', name: 'Lagjja e Boshnjakëve' },
      { id: 'suhodoll', name: 'Suhodoll' },
    ],
  },
  {
    id: 'podujeve',
    name: 'Podujevë',
    region: 'Prishtinë',
    lat: 42.9108,
    lng: 21.1928,
    settlements: [
      { id: 'pod-qender', name: 'Qendra' },
      { id: 'ballofc', name: 'Ballofc' },
      { id: 'batllave', name: 'Batllavë (Liqeni)' },
      { id: 'bradash', name: 'Bradash' },
      { id: 'kerpimeh', name: 'Kërpimeh' },
      { id: 'lluzhan', name: 'Lluzhan' },
      { id: 'gllamnik', name: 'Gllamnik' },
    ],
  },
  {
    id: 'lipjan',
    name: 'Lipjan',
    region: 'Prishtinë',
    lat: 42.5217,
    lng: 21.1258,
    settlements: [
      { id: 'lipjan-qender', name: 'Qendra' },
      { id: 'janjeve', name: 'Janjevë' },
      { id: 'magure', name: 'Magurë' },
      { id: 'gadime', name: 'Gadime (Shpella)' },
      { id: 'sllovi', name: 'Sllovi' },
      { id: 'dobraje', name: 'Dobraje' },
      { id: 'banulle', name: 'Banullë' },
    ],
  },
  {
    id: 'suhareke',
    name: 'Suharekë',
    region: 'Prizren',
    lat: 42.3592,
    lng: 20.8258,
    settlements: [
      { id: 'suhareke-qender', name: 'Qendra' },
      { id: 'mushtisht', name: 'Mushtisht' },
      { id: 'shiroke', name: 'Shirokë' },
      { id: 'samadraxhe', name: 'Samadraxhë' },
      { id: 'gjinoc', name: 'Gjinoc' },
      { id: 'studencan', name: 'Studençan' },
    ],
  },
  {
    id: 'rahovec',
    name: 'Rahovec',
    region: 'Prizren',
    lat: 42.3994,
    lng: 20.6547,
    settlements: [
      { id: 'rahovec-qender', name: 'Qendra' },
      { id: 'krushe-madhe', name: 'Krushë e Madhe' },
      { id: 'xserxe', name: 'Xërxë' },
      { id: 'ratkoc', name: 'Ratkoc' },
      { id: 'dejne', name: 'Dejnë' },
    ],
  },
  {
    id: 'vushtrri',
    name: 'Vushtrri',
    region: 'Mitrovicë',
    lat: 42.8231,
    lng: 20.9675,
    settlements: [
      { id: 'vushtrri-qender', name: 'Qendra' },
      { id: 'maxhunaj', name: 'Maxhunaj' },
      { id: 'stoc', name: 'Stanoc' },
      { id: 'novolan', name: 'Novolan' },
      { id: 'samadrexhe-vu', name: 'Samadrexhë' },
    ],
  },
  {
    id: 'skenderaj',
    name: 'Skenderaj',
    region: 'Mitrovicë',
    lat: 42.7483,
    lng: 20.7892,
    settlements: [
      { id: 'skenderaj-qender', name: 'Qendra' },
      { id: 'prekaz', name: 'Prekaz' },
      { id: 'runik', name: 'Runik' },
      { id: 'kline-eperme', name: 'Klinë e Epërme' },
      { id: 'likoc', name: 'Likoc' },
    ],
  },
  {
    id: 'drenas',
    name: 'Drenas (Gllogoc)',
    region: 'Prishtinë',
    lat: 42.6247,
    lng: 20.8936,
    settlements: [
      { id: 'drenas-qender', name: 'Qendra' },
      { id: 'komoran', name: 'Komoran' },
      { id: 'arllat', name: 'Arllat' },
      { id: 'korrotice', name: 'Korroticë' },
      { id: 'terstenik', name: 'Tërstenik' },
    ],
  },
  {
    id: 'malisheve',
    name: 'Malishevë',
    region: 'Prizren',
    lat: 42.4828,
    lng: 20.7458,
    settlements: [
      { id: 'mali-qender', name: 'Qendra' },
      { id: 'banje-malisheve', name: 'Banjë' },
      { id: 'kijevo', name: 'Kijevë' },
      { id: 'bellanice', name: 'Bellanicë' },
    ],
  },
  {
    id: 'kline',
    name: 'Klinë',
    region: 'Pejë',
    lat: 42.6217,
    lng: 20.5778,
    settlements: [
      { id: 'kline-qender', name: 'Qendra' },
      { id: 'zllakucan', name: 'Zllakuçan' },
      { id: 'ujevare-mirushes', name: 'Ujëvarat e Mirushës' },
      { id: 'jashanice', name: 'Jashanicë' },
    ],
  },
  {
    id: 'istog',
    name: 'Istog',
    region: 'Pejë',
    lat: 42.7808,
    lng: 20.4878,
    settlements: [
      { id: 'istog-qender', name: 'Qendra' },
      { id: 'banje-istog', name: 'Banjë e Pejës' },
      { id: 'gurrakoc', name: 'Gurrakoc' },
      { id: 'vrella', name: 'Vrellë' },
    ],
  },
  {
    id: 'decan',
    name: 'Deçan',
    region: 'Gjakovë',
    lat: 42.5408,
    lng: 20.2878,
    settlements: [
      { id: 'decan-qender', name: 'Qendra' },
      { id: 'isniq', name: 'Isniq' },
      { id: 'strellc', name: 'Strellc' },
      { id: 'lumbardh', name: 'Lumbardh' },
      { id: 'rastavice', name: 'Rastavicë' },
    ],
  },
  {
    id: 'kacanik',
    name: 'Kaçanik',
    region: 'Ferizaj',
    lat: 42.2319,
    lng: 21.2594,
    settlements: [
      { id: 'kacanik-qender', name: 'Qendra' },
      { id: 'stagove', name: 'Stagovë' },
      { id: 'begrace', name: 'Begracë' },
      { id: 'ivaje', name: 'Ivajë' },
    ],
  },
  {
    id: 'viti',
    name: 'Viti',
    region: 'Gjilan',
    lat: 42.3214,
    lng: 21.3583,
    settlements: [
      { id: 'viti-qender', name: 'Qendra' },
      { id: 'pozharan', name: 'Pozharan' },
      { id: 'smire', name: 'Smirë' },
      { id: 'letnice', name: 'Letnicë' },
    ],
  },
  {
    id: 'kamenice',
    name: 'Kamenicë',
    region: 'Gjilan',
    lat: 42.5786,
    lng: 21.5803,
    settlements: [
      { id: 'kamenice-qender', name: 'Qendra' },
      { id: 'rogane', name: 'Roganë' },
      { id: 'koretin', name: 'Koretin' },
      { id: 'hogosht', name: 'Hogosht' },
    ],
  },
  {
    id: 'obiliq',
    name: 'Obiliq',
    region: 'Prishtinë',
    lat: 42.6869,
    lng: 21.0703,
    settlements: [
      { id: 'obiliq-qender', name: 'Qendra' },
      { id: 'millosheve', name: 'Milloshevë' },
      { id: 'plemetin', name: 'Plemetin' },
      { id: 'mulliq', name: 'Mulliq' },
    ],
  },
  {
    id: 'shtime',
    name: 'Shtime',
    region: 'Ferizaj',
    lat: 42.4331,
    lng: 21.0397,
    settlements: [
      { id: 'shtime-qender', name: 'Qendra' },
      { id: 'petrove', name: 'Petrovë' },
      { id: 'davidoc', name: 'Davidoc' },
      { id: 'muzeqine', name: 'Muzeqinë' },
    ],
  },
  {
    id: 'shterpce',
    name: 'Shtërpcë',
    region: 'Ferizaj',
    lat: 42.2356,
    lng: 21.0264,
    settlements: [
      { id: 'shterpce-qender', name: 'Qendra' },
      { id: 'brezovice-qender', name: 'Brezovicë (Qendra Turistike)' },
      { id: 'jashtince', name: 'Jashtincë' },
      { id: 'drajkovc', name: 'Drajkovc' },
    ],
  },
  {
    id: 'dragash',
    name: 'Dragash (Sharr)',
    region: 'Prizren',
    lat: 42.0625,
    lng: 20.6533,
    settlements: [
      { id: 'dragash-qender', name: 'Qendra' },
      { id: 'bresane', name: 'Bresanë' },
      { id: 'bellobrad', name: 'Bellobrad' },
      { id: 'brod', name: 'Brod' },
    ],
  },
  {
    id: 'hani-elezit',
    name: 'Hani i Elezit',
    region: 'Ferizaj',
    lat: 42.1497,
    lng: 21.2967,
    settlements: [
      { id: 'hani-qender', name: 'Qendra' },
      { id: 'secishte', name: 'Seçishtë' },
      { id: 'palivorce', name: 'Palivorcë' },
    ],
  },
  {
    id: 'junik',
    name: 'Junik',
    region: 'Gjakovë',
    lat: 42.4764,
    lng: 20.2769,
    settlements: [
      { id: 'junik-qender', name: 'Qendra' },
      { id: 'gjocaj', name: 'Gjocaj' },
      { id: 'jasiq', name: 'Jasiq' },
    ],
  },
  {
    id: 'mamushe',
    name: 'Mamushë',
    region: 'Prizren',
    lat: 42.3167,
    lng: 20.7333,
    settlements: [
      { id: 'mamushe-qender', name: 'Qendra' },
    ],
  },
  {
    id: 'gracanice',
    name: 'Graçanicë',
    region: 'Prishtinë',
    lat: 42.5989,
    lng: 21.1942,
    settlements: [
      { id: 'gracanice-qender', name: 'Qendra' },
      { id: 'laplaselle', name: 'Llapnasellë' },
      { id: 'kishnice', name: 'Kishnicë' },
    ],
  },
  {
    id: 'kllokot',
    name: 'Kllokot',
    region: 'Gjilan',
    lat: 42.3708,
    lng: 21.3739,
    settlements: [
      { id: 'kllokot-qender', name: 'Qendra (Banja)' },
      { id: 'verboc', name: 'Vërboc' },
      { id: 'mogille', name: 'Mogillë' },
    ],
  },
  {
    id: 'partesh',
    name: 'Partesh',
    region: 'Gjilan',
    lat: 42.4022,
    lng: 21.4339,
    settlements: [
      { id: 'partesh-qender', name: 'Qendra' },
      { id: 'pasjan', name: 'Pasjan' },
    ],
  },
  {
    id: 'ranillug',
    name: 'Ranillug',
    region: 'Gjilan',
    lat: 42.4939,
    lng: 21.5978,
    settlements: [
      { id: 'ranillug-qender', name: 'Qendra' },
      { id: 'roponove', name: 'Ropotovë' },
    ],
  },
  {
    id: 'novoberde',
    name: 'Novobërdë (Artanë)',
    region: 'Gjilan',
    lat: 42.6006,
    lng: 21.4344,
    settlements: [
      { id: 'novo-qender', name: 'Qendra (Kalaja)' },
      { id: 'bostan', name: 'Bostan' },
      { id: 'prekoc', name: 'Prekoc' },
    ],
  },
  {
    id: 'leposaviq',
    name: 'Leposaviq',
    region: 'Mitrovicë',
    lat: 43.1028,
    lng: 20.8039,
    settlements: [
      { id: 'lepo-qender', name: 'Qendra' },
      { id: 'socanice', name: 'Soçanicë' },
    ],
  },
  {
    id: 'zvecan',
    name: 'Zveçan',
    region: 'Mitrovicë',
    lat: 42.9069,
    lng: 20.8403,
    settlements: [
      { id: 'zvecan-qender', name: 'Qendra' },
      { id: 'banjske', name: 'Banjjskë' },
    ],
  },
  {
    id: 'zubin-potok',
    name: 'Zubin Potok',
    region: 'Mitrovicë',
    lat: 42.9139,
    lng: 20.6908,
    settlements: [
      { id: 'zp-qender', name: 'Qendra' },
      { id: 'ujman-liqeni', name: 'Liqeni i Ujmanit' },
    ],
  },
];

export const PROPERTY_CATEGORIES = [
  { id: 'banese', label: 'Banesë', group: 'banim' },
  { id: 'shtepi', label: 'Shtëpi', group: 'banim' },
  { id: 'vile', label: 'Vilë', group: 'banim' },
  { id: 'truall', label: 'Truall', group: 'toke' },
  { id: 'toke-bujqesore', label: 'Tokë bujqësore', group: 'toke' },
  { id: 'lokal-afarist', label: 'Lokal afarist', group: 'komerciale' },
  { id: 'zyre', label: 'Zyrë', group: 'komerciale' },
  { id: 'depo', label: 'Depo', group: 'komerciale' },
  { id: 'garazh', label: 'Garazh', group: 'tjeter' },
  { id: 'parking', label: 'Parking', group: 'tjeter' },
  { id: 'ndertese', label: 'Ndërtesë', group: 'komerciale' },
  { id: 'objekt-industrial', label: 'Objekt industrial', group: 'komerciale' },
  { id: 'objekt-komercial', label: 'Objekt komercial', group: 'komerciale' },
  { id: 'prone-tjeter', label: 'Pronë tjetër', group: 'tjeter' },
];

/** Normalise Albanian diacritics for fuzzy matching (ë→e, ç→c, etc.) */
function normalizeDiacritics(s: string): string {
  return s
    .toLowerCase()
    .replace(/ë/g, 'e')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .trim();
}

export function getMunicipality(idOrName: string): Municipality | undefined {
  if (!idOrName) return undefined;
  const query = idOrName.toLowerCase().trim();
  const queryNorm = normalizeDiacritics(idOrName);

  // 1. Exact id match
  let found = KOSOVO_MUNICIPALITIES.find((m) => m.id.toLowerCase() === query);
  if (found) return found;

  // 2. Exact name match (with diacritics)
  found = KOSOVO_MUNICIPALITIES.find((m) => m.name.toLowerCase() === query);
  if (found) return found;

  // 3. Normalised match (ë→e etc.)
  found = KOSOVO_MUNICIPALITIES.find(
    (m) =>
      normalizeDiacritics(m.id) === queryNorm ||
      normalizeDiacritics(m.name) === queryNorm
  );
  if (found) return found;

  // 4. Partial normalised match (e.g. "peje" matches "pejë")
  found = KOSOVO_MUNICIPALITIES.find(
    (m) =>
      normalizeDiacritics(m.name).includes(queryNorm) ||
      queryNorm.includes(normalizeDiacritics(m.id))
  );
  return found;
}

export function searchMunicipalities(query: string): Municipality[] {
  if (!query) return KOSOVO_MUNICIPALITIES;
  const q = query.toLowerCase().trim();
  return KOSOVO_MUNICIPALITIES.filter(
    (m) => m.name.toLowerCase().includes(q) || m.region.toLowerCase().includes(q)
  );
}
