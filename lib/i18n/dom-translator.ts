import type { Lang } from './translations';

/**
 * Exact and phrase-level Albanian -> English / German dictionary
 * used by the lossless DOM translator to cover all pages, modals, and sub-routes.
 */
const PHRASES: Record<string, { en: string; de: string }> = {
  // Common UI & Actions
  'Ballina': { en: 'Home', de: 'Startseite' },
  'Prona': { en: 'Properties', de: 'Immobilien' },
  'Pronat': { en: 'Properties', de: 'Immobilien' },
  'Pronat e Mia': { en: 'My Properties', de: 'Meine Immobilien' },
  'Favoritet': { en: 'Favorites', de: 'Favoriten' },
  'Mesazhet': { en: 'Messages', de: 'Nachrichten' },
  'Pagesat': { en: 'Payments', de: 'Zahlungen' },
  'Profili': { en: 'Profile', de: 'Profil' },
  'Profili Im': { en: 'My Profile', de: 'Mein Profil' },
  'Kërkimet e Ruajtura': { en: 'Saved Searches', de: 'Gespeicherte Suchen' },
  'Harta': { en: 'Map', de: 'Karte' },
  'Krahaso': { en: 'Compare', de: 'Vergleichen' },
  'Kalkulatori': { en: 'Calculator', de: 'Rechner' },
  'Agjencitë': { en: 'Agencies', de: 'Agenturen' },
  'Komunat': { en: 'Municipalities', de: 'Gemeinden' },
  'Statistikat': { en: 'Statistics', de: 'Statistiken' },
  'Kyçu': { en: 'Sign In', de: 'Anmelden' },
  'Regjistrohu': { en: 'Sign Up', de: 'Registrieren' },
  'Regjistrohu Falas': { en: 'Sign Up Free', de: 'Gratis registrieren' },
  'Çkyçu (Dil)': { en: 'Sign Out', de: 'Abmelden' },
  'Publiko': { en: 'Publish', de: 'Veröffentlichen' },
  'Publiko Pronën': { en: 'Post Property', de: 'Immobilie inserieren' },
  'Publiko Pronë Falas': { en: 'Post Property Free', de: 'Gratis inserieren' },
  'Publiko Falas': { en: 'Post Free', de: 'Gratis inserieren' },
  'Anulo': { en: 'Cancel', de: 'Abbrechen' },
  'Mbyll': { en: 'Close', de: 'Schließen' },
  'Ruaj': { en: 'Save', de: 'Speichern' },
  'Ruajtur': { en: 'Saved', de: 'Gespeichert' },
  'Fshi': { en: 'Delete', de: 'Löschen' },
  'Ndrysho': { en: 'Edit', de: 'Bearbeiten' },
  'Dërgo': { en: 'Send', de: 'Senden' },
  'Kërko': { en: 'Search', de: 'Suchen' },
  'Filtro': { en: 'Filter', de: 'Filtern' },
  'Pastro': { en: 'Clear', de: 'Zurücksetzen' },
  'Shiko Detajet': { en: 'View Details', de: 'Details ansehen' },
  'Kthehu': { en: 'Back', de: 'Zurück' },
  'Vazhdo': { en: 'Continue', de: 'Weiter' },
  'Konfirmo': { en: 'Confirm', de: 'Bestätigen' },
  'Po': { en: 'Yes', de: 'Ja' },
  'Jo': { en: 'No', de: 'Nein' },

  // Property Types & Transactions
  'Në Shitje': { en: 'For Sale', de: 'Zum Verkauf' },
  'Me Qira': { en: 'For Rent', de: 'Zur Miete' },
  'Shitje': { en: 'Sale', de: 'Verkauf' },
  'Qira': { en: 'Rent', de: 'Miete' },
  'Të Gjitha': { en: 'All', de: 'Alle' },
  'Të gjitha': { en: 'All', de: 'Alle' },
  'Banesë': { en: 'Apartment', de: 'Wohnung' },
  'Shtëpi': { en: 'House', de: 'Haus' },
  'Vilë': { en: 'Villa', de: 'Villa' },
  'Truall': { en: 'Land / Plot', de: 'Grundstück' },
  'Tokë bujqësore': { en: 'Agricultural Land', de: 'Ackerland' },
  'Lokal afarist': { en: 'Commercial Space', de: 'Gewerbefläche' },
  'Zyrë': { en: 'Office', de: 'Büro' },
  'Depo': { en: 'Warehouse', de: 'Lager' },
  'Garazh': { en: 'Garage', de: 'Garage' },
  'Ndërtesë': { en: 'Building', de: 'Gebäude' },
  'Objekt industrial': { en: 'Industrial Property', de: 'Industrieobjekt' },
  'Objekt komercial': { en: 'Commercial Building', de: 'Geschäftshaus' },
  'Pronë tjetër': { en: 'Other Property', de: 'Sonstige Immobilie' },

  // Property Details & Specs
  'Përshkrimi': { en: 'Description', de: 'Beschreibung' },
  'Detajet e Pronës': { en: 'Property Details', de: 'Immobiliendetails' },
  'Karakteristikat Kryesore': { en: 'Key Features', de: 'Hauptmerkmale' },
  'Karakteristika Shtesë': { en: 'Additional Features', de: 'Zusätzliche Merkmale' },
  'Vendndodhja': { en: 'Location', de: 'Standort' },
  'Vendndodhja në Hartë': { en: 'Location on Map', de: 'Standort auf der Karte' },
  'Sipërfaqja': { en: 'Area', de: 'Fläche' },
  'Dhoma gjumi': { en: 'Bedrooms', de: 'Schlafzimmer' },
  'Banja': { en: 'Bathrooms', de: 'Badezimmer' },
  'Banjo': { en: 'Bathrooms', de: 'Badezimmer' },
  'Kati': { en: 'Floor', de: 'Etage' },
  'Përdhes': { en: 'Ground floor', de: 'Erdgeschoss' },
  'Viti i ndërtimit': { en: 'Year Built', de: 'Baujahr' },
  'Mobilimi': { en: 'Furnishing', de: 'Möblierung' },
  'Ngrohja': { en: 'Heating', de: 'Heizung' },
  'Ballkon': { en: 'Balcony', de: 'Balkon' },
  'Parking': { en: 'Parking', de: 'Parkplatz' },
  'Ashensor': { en: 'Elevator', de: 'Aufzug' },
  'Kondicioner': { en: 'Air Conditioning', de: 'Klimaanlage' },
  'E mobiluar': { en: 'Furnished', de: 'Möbliert' },
  'Gjysmë e mobiluar': { en: 'Semi-furnished', de: 'Teilmöbliert' },
  'E pamobiluar': { en: 'Unfurnished', de: 'Unmöbliert' },
  'Shiko Profilin & Pronat': { en: 'View Profile & Listings', de: 'Profil & Inserate ansehen' },
  'Rezervo Vizitë në Pronë': { en: 'Book a Viewing', de: 'Besichtigung buchen' },
  'Dërgo Mesazh': { en: 'Send Message', de: 'Nachricht senden' },
  'Dërgo Mesazhin': { en: 'Send Message', de: 'Nachricht senden' },
  'Mesazhi u dërgua!': { en: 'Message sent!', de: 'Nachricht gesendet!' },
  'Raportoni Pronën': { en: 'Report Property', de: 'Immobilie melden' },
  'Dërgo Raportin': { en: 'Submit Report', de: 'Meldung senden' },

  // Saved Search & Viewing Modals
  'Ruaj Kërkimin & Merr Njoftime': { en: 'Save Search & Get Alerts', de: 'Suche speichern & Benachrichtigungen' },
  'Njoftohuni me email sa herë publikohet një pronë e re me këto kritere.': {
    en: 'Get notified by email whenever a new property matching these criteria is published.',
    de: 'Erhalten Sie eine E-Mail-Benachrichtigung, sobald eine passende Immobilie veröffentlicht wird.',
  },
  'Kriteret aktive': { en: 'Active criteria', de: 'Aktive Kriterien' },
  'Emri i kërkimit (opsional)': { en: 'Search name (optional)', de: 'Suchname (optional)' },
  'Email-i juaj për njoftime *': { en: 'Your email for alerts *', de: 'Ihre E-Mail für Benachrichtigungen *' },
  'Ruaj Kërkimin': { en: 'Save Search', de: 'Suche speichern' },
  'Menaxho Kërkimet e Mia': { en: 'Manage My Searches', de: 'Meine Suchen verwalten' },
  'Konfirmo Kërkesën për Vizitë': { en: 'Confirm Viewing Request', de: 'Besichtigungsanfrage bestätigen' },
  'Kërkesa për vizitë u dërgua!': { en: 'Viewing request sent!', de: 'Besichtigungsanfrage gesendet!' },
  'Shënim shtesë (opsional)': { en: 'Additional note (optional)', de: 'Zusätzliche Notiz (optional)' },
  'Emri juaj *': { en: 'Your name *', de: 'Ihr Name *' },
  'Telefoni *': { en: 'Phone *', de: 'Telefon *' },
  'Email-i juaj *': { en: 'Your email *', de: 'Ihre E-Mail *' },
  'Data *': { en: 'Date *', de: 'Datum *' },
  'Orari *': { en: 'Time slot *', de: 'Uhrzeit *' },

  // Statistics & Municipalities
  'Çmimi Mesatar për m² & Statistikat e Tregut': {
    en: 'Average Price per m² & Market Statistics',
    de: 'Durchschnittspreis pro m² & Marktstatistiken',
  },
  'Ndiqni çmimet mesatare të pasurive të paluajtshme në të gjitha komunat e Kosovës dhe vlerësoni pronën tuaj.': {
    en: 'Track average real estate prices across all Kosovo municipalities and estimate your property value.',
    de: 'Verfolgen Sie durchschnittliche Immobilienpreise in allen Gemeinden des Kosovo und bewerten Sie Ihre Immobilie.',
  },
  'Shpallje Aktive': { en: 'Active Listings', de: 'Aktive Inserate' },
  'Mesatarja Kombëtare (Shitje)': { en: 'National Average (Sale)', de: 'Landesdurchschnitt (Verkauf)' },
  'Qiraja Mesatare Mujore': { en: 'Average Monthly Rent', de: 'Durchschnittliche Monatsmiete' },
  'Komuna me Shpallje': { en: 'Municipalities with Listings', de: 'Gemeinden mit Inseraten' },
  'Çmimet Mesatare sipas Komunave': { en: 'Average Prices by Municipality', de: 'Durchschnittspreise nach Gemeinden' },
  'Shiko të gjitha komunat →': { en: 'View all municipalities →', de: 'Alle Gemeinden ansehen →' },
  'Shiko Pronat': { en: 'View Properties', de: 'Immobilien ansehen' },
  'Prona në të gjitha 38 Komunat e Kosovës': {
    en: 'Properties in all 38 Municipalities of Kosovo',
    de: 'Immobilien in allen 38 Gemeinden des Kosovo',
  },
  'Tregu i Pronave në Kosovë': { en: 'Kosovo Real Estate Market', de: 'Immobilienmarkt im Kosovo' },

  // Calculator, Map, Compare, Agencies, Help, Auth
  'Kalkulatori i Kredisë Hipotekare': { en: 'Mortgage Loan Calculator', de: 'Hypothekenrechner' },
  'Harta Interaktive e Pronave': { en: 'Interactive Property Map', de: 'Interaktive Immobilienkarte' },
  'Krahasimi i Pronave': { en: 'Compare Properties', de: 'Immobilien vergleichen' },
  'Agjencitë e Verifikuara': { en: 'Verified Agencies', de: 'Geprüfte Agenturen' },
  'Qendra e Ndihmës': { en: 'Help Center', de: 'Hilfe-Center' },
  'Pyetjet e Shpeshta (FAQ)': { en: 'Frequently Asked Questions (FAQ)', de: 'Häufige Fragen (FAQ)' },
  'Rreth Nesh': { en: 'About Us', de: 'Über uns' },
  'Kontakti & Ndihma': { en: 'Contact & Support', de: 'Kontakt & Hilfe' },
  'Kushtet e Përdorimit': { en: 'Terms of Use', de: 'Nutzungsbedingungen' },
  'Politika e Privatësisë': { en: 'Privacy Policy', de: 'Datenschutz' },
  'Rregullat e Publikimit': { en: 'Publishing Rules', de: 'Veröffentlichungsregeln' },
  'Politika e Cookies': { en: 'Cookie Policy', de: 'Cookie-Richtlinie' },
  'Paneli i Përdoruesit': { en: 'User Dashboard', de: 'Benutzer-Dashboard' },
  'Pronat e Mia të Preferuara': { en: 'My Favorite Properties', de: 'Meine Lieblingsimmobilien' },
  'Kërkimet & Njoftimet': { en: 'Saved Searches & Alerts', de: 'Gespeicherte Suchen & Alarme' },
  'Krijo Kërkim të Ri': { en: 'Create New Search', de: 'Neue Suche erstellen' },
  'Eksploro Prona të Tjera': { en: 'Explore More Properties', de: 'Weitere Immobilien entdecken' },
  'Kyçuni në PronaX': { en: 'Sign in to PronaX', de: 'Bei PronaX anmelden' },
  'Krijo Llogari Falas': { en: 'Create Free Account', de: 'Kostenloses Konto erstellen' },
  'Vazhdo me Google': { en: 'Continue with Google', de: 'Mit Google fortfahren' },
  'Fjalëkalimi': { en: 'Password', de: 'Passwort' },
  'Keni harruar fjalëkalimin?': { en: 'Forgot password?', de: 'Passwort vergessen?' },
  'Kalo te përmbajtja': { en: 'Skip to content', de: 'Zum Inhalt springen' },
  'Duke ngarkuar...': { en: 'Loading...', de: 'Wird geladen...' },
  'Duke ngarkuar pronat...': { en: 'Loading properties...', de: 'Immobilien werden geladen...' },
  'Duke ngarkuar hartën interaktive...': { en: 'Loading interactive map...', de: 'Interaktive Karte wird geladen...' },
};

// Case-insensitive lookup index built once
const LOWER_INDEX = new Map<string, { en: string; de: string }>();
for (const [sq, val] of Object.entries(PHRASES)) {
  LOWER_INDEX.set(sq.toLowerCase(), val);
}

// Common word/fragment replacements for dynamic strings like "12 prona", "124 shikime", "Ofertë e mirë (12% nën mesataren)"
const FRAGMENT_RULES: Array<{ re: RegExp; en: string; de: string }> = [
  { re: /\b(\d+)\s+prona\b/gi, en: '$1 properties', de: '$1 Immobilien' },
  { re: /\b(\d+)\s+shikime\b/gi, en: '$1 views', de: '$1 Aufrufe' },
  { re: /\b(\d+)\s+Dhomë\b/gi, en: '$1 Rooms', de: '$1 Zimmer' },
  { re: /\b(\d+)\s+dhoma\b/gi, en: '$1 rooms', de: '$1 Zimmer' },
  { re: /\b(\d+)\s+Banjo\b/gi, en: '$1 Baths', de: '$1 Bäder' },
  { re: /\bOfertë e mirë \((\d+)% nën mesataren\)/gi, en: 'Good deal ($1% below avg)', de: 'Gutes Angebot ($1% unter Ø)' },
  { re: /\bÇmim tregu\b/gi, en: 'Market price', de: 'Marktpreis' },
  { re: /\b(\d+)% mbi mesataren\b/gi, en: '$1% above avg', de: '$1% über Ø' },
  { re: /\bRajoni\s+([A-Za-zËëÇç\- ]+)/g, en: 'Region $1', de: 'Region $1' },
  { re: /\bProna në\s+/gi, en: 'Properties in ', de: 'Immobilien in ' },
  { re: /\bBanesa në Shitje në\s+/gi, en: 'Apartments for Sale in ', de: 'Wohnungen zum Verkauf in ' },
  { re: /\bBanesa me Qira në\s+/gi, en: 'Apartments for Rent in ', de: 'Wohnungen zur Miete in ' },
  { re: /\bShtëpi në Shitje në\s+/gi, en: 'Houses for Sale in ', de: 'Häuser zum Verkauf in ' },
  { re: /\bShtëpi me Qira në\s+/gi, en: 'Houses for Rent in ', de: 'Häuser zur Miete in ' },
  { re: /\bVila në Shitje në\s+/gi, en: 'Villas for Sale in ', de: 'Villen zum Verkauf in ' },
  { re: /\bTroje në Shitje në\s+/gi, en: 'Land for Sale in ', de: 'Grundstücke zum Verkauf in ' },
  { re: /\bLokale Afariste në Shitje në\s+/gi, en: 'Commercial Spaces for Sale in ', de: 'Gewerbeflächen zum Verkauf in ' },
  { re: /\bLokale Afariste me Qira në\s+/gi, en: 'Commercial Spaces for Rent in ', de: 'Gewerbeflächen zur Miete in ' },
  { re: /\bZyra me Qira në\s+/gi, en: 'Offices for Rent in ', de: 'Büros zur Miete in ' },
  { re: /\bPublikuar:/gi, en: 'Published:', de: 'Veröffentlicht:' },
  { re: /\/muaj\b/gi, en: '/mo', de: '/Monat' },
];

export function translateText(original: string, lang: Lang): string {
  if (lang === 'sq' || !original) return original;
  const trimmed = original.trim();
  if (!trimmed) return original;

  const exact = PHRASES[trimmed] || LOWER_INDEX.get(trimmed.toLowerCase());
  if (exact) {
    const target = exact[lang];
    return original.replace(trimmed, target);
  }

  let out = original;
  for (const rule of FRAGMENT_RULES) {
    if (rule.re.test(out)) {
      rule.re.lastIndex = 0;
      out = out.replace(rule.re, lang === 'en' ? rule.en : rule.de);
    }
  }
  return out;
}

interface TrackedNode {
  original: string;
  translated: string;
  lang: Lang;
}

const trackedTextNodes = new WeakMap<Text, TrackedNode>();
const trackedList = new Set<Text>();

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE') {
    return true;
  }
  if (el.closest('[data-no-translate="true"]')) return true;
  return false;
}

export function applyDomTranslation(lang: Lang) {
  if (typeof document === 'undefined' || !document.body) return;

  if (lang === 'sq') {
    for (const node of Array.from(trackedList)) {
      if (!node.isConnected) {
        trackedList.delete(node);
        continue;
      }
      const entry = trackedTextNodes.get(node);
      if (entry && node.nodeValue === entry.translated) {
        node.nodeValue = entry.original;
      }
      trackedTextNodes.delete(node);
      trackedList.delete(node);
    }
    return;
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let current: Node | null = walker.nextNode();
  while (current) {
    const textNode = current as Text;
    current = walker.nextNode();

    if (shouldSkipElement(textNode.parentElement)) continue;
    const val = textNode.nodeValue;
    if (!val || !val.trim()) continue;

    const existing = trackedTextNodes.get(textNode);
    if (existing) {
      if (val === existing.translated && existing.lang === lang) {
        continue;
      }
      // Either language changed or React updated the underlying text
      const sourceText = val === existing.translated ? existing.original : val;
      const next = translateText(sourceText, lang);
      if (next !== val) {
        textNode.nodeValue = next;
      }
      trackedTextNodes.set(textNode, { original: sourceText, translated: next, lang });
      trackedList.add(textNode);
    } else {
      const next = translateText(val, lang);
      if (next !== val) {
        textNode.nodeValue = next;
        trackedTextNodes.set(textNode, { original: val, translated: next, lang });
        trackedList.add(textNode);
      }
    }
  }
}
