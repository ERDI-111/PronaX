/**
 * PronaX AI — Baza e Plotë e Njohurive & Analizuesi Inteligjent i Pyetjeve
 * Analizon pyetjet e përdoruesit në shqip dhe anglisht (përfshirë dialekte/pa diakritikë),
 * kërkon prona reale në databazë dhe kthen përgjigje të detajuara për çdo seksion të faqes.
 */

import { PaymentStore } from '@/lib/payments/store';
import { PropertySummary } from '@/lib/payments/types';
import { getMunicipality, KOSOVO_MUNICIPALITIES } from '@/lib/locations/kosovo-data';
import { SmartSearchAgent } from '../agents/smart-search';
import { AIMessage } from '../types';

export type SupportedLang = 'sq' | 'en';

interface KnowledgeTopic {
  id: string;
  /** Keywords & phrases (already normalized without diacritics) with weights */
  patterns: Array<{ term: string; weight: number }>;
  answerSq: string;
  answerEn: string;
}

/** Normalizes Albanian/English text (removes diacritics & extra punctuation) for reliable matching. */
export function normalizeAiText(input: string): string {
  return (input || '')
    .toLowerCase()
    .replace(/ë/g, 'e')
    .replace(/ç/g, 'c')
    .replace(/[?!.,;:"'()\[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PRONAX_TOPICS: KnowledgeTopic[] = [
  {
    id: 'plans_pricing',
    patterns: [
      { term: 'plan', weight: 4 },
      { term: 'cmim', weight: 3 },
      { term: 'tarif', weight: 4 },
      { term: 'kushton', weight: 4 },
      { term: 'sa paguh', weight: 4 },
      { term: 'falas', weight: 3 },
      { term: 'free', weight: 3 },
      { term: 'javor', weight: 4 },
      { term: 'mujor', weight: 4 },
      { term: '2 99', weight: 5 },
      { term: '9 99', weight: 5 },
      { term: '0 euro', weight: 4 },
      { term: 'abonim', weight: 4 },
      { term: 'debitim', weight: 4 },
      { term: 'subscription', weight: 4 },
      { term: 'pricing', weight: 4 },
      { term: 'cost', weight: 3 },
      { term: 'sa dite', weight: 3 },
      { term: 'sa zgjat', weight: 3 },
    ],
    answerSq:
      '**Planet Zyrtare të Publikimit në PronaX:**\n\n' +
      '1. **Plani Falas — 0.00 € (3 ditë)**\n' +
      '   • Shpallja aktivizohet **menjëherë** pa kartelë.\n' +
      '   • Kufizimi: **1 përdorim falas për përdorues** (njëherëshe).\n\n' +
      '2. **Plani Javor — 2.99 € (7 ditë)**\n' +
      '   • Dukshmëri prioritare në listë dhe në hartën Google Maps.\n\n' +
      '3. **Plani Mujor — 9.99 € (30 ditë)**\n' +
      '   • Ekspozim maksimal në të gjithë Kosovën + shënjues i veçuar.\n\n' +
      '✅ **Garanci:** Të gjitha pagesat janë **njëherëshe** (pa abonim automatik dhe pa debitim të fshehur). Rinovimi bëhet vetëm me dëshirën tuaj. Shikoni ose publikoni te [/publiko](/publiko).',
    answerEn:
      '**Official PronaX Listing Plans:**\n\n' +
      '1. **Free Plan — 0.00 € (3 days)**: Instant activation, 1 lifetime free trial per user.\n' +
      '2. **Weekly Plan — 2.99 € (7 days)**: Priority search & Google Maps visibility.\n' +
      '3. **Monthly Plan — 9.99 € (30 days)**: Maximum exposure across all 38 municipalities of Kosovo.\n\n' +
      '✅ All plans are **one-time only** — zero recurring subscriptions or automatic charges. Start at [/publiko](/publiko).',
  },
  {
    id: 'publish_guide',
    patterns: [
      { term: 'publiko', weight: 4 },
      { term: 'si te qes', weight: 5 },
      { term: 'si me qit', weight: 5 },
      { term: 'shto prone', weight: 5 },
      { term: 'shpallje e re', weight: 5 },
      { term: 'posto', weight: 3 },
      { term: 'listo', weight: 3 },
      { term: 'publish', weight: 4 },
      { term: 'upload', weight: 3 },
      { term: 'ngarko fot', weight: 4 },
      { term: 'video', weight: 3 },
      { term: 'hapat', weight: 3 },
      { term: 'si funksionon publikim', weight: 5 },
    ],
    answerSq:
      '**Si të publikoni një pronë në PronaX (5 hapa të thjeshtë):**\n\n' +
      '1. Hapni faqen [/publiko](/publiko) (duhet të jeni i kyçur — [/kycu](/kycu)).\n' +
      '2. **Hapi 1 — Kategoria:** Zgjidhni *Në Shitje* ose *Me Qira* dhe llojin (Banesë, Shtëpi, Vilë, Truall, Lokal, etj.).\n' +
      '3. **Hapi 2 — Detajet:** Vendosni çmimin, sipërfaqen (m²), dhomat, katin, ngrohjen dhe pajisjet.\n' +
      '4. **Hapi 3 — Lokacioni me Google Maps:** Zgjidhni komunën (38 komuna), shkruani lagjen me **autofill të Google Maps** dhe klikoni ose tërhiqni pikën jeshile te vendndodhja e saktë. *(Këtu keni edhe PronaX AI që ju shkruan titullin dhe përshkrimin automatikisht!)*\n' +
      '5. **Hapi 4 & 5 — Foto/Video & Plani:** Ngarkoni fotot/videon dhe zgjidhni Planin (Falas 0 €, Javor 2.99 €, Mujor 9.99 €).',
    answerEn:
      '**How to publish a property on PronaX (5 steps):**\n\n' +
      '1. Sign in ([/kycu](/kycu)) and go to [/publiko](/publiko).\n' +
      '2. **Step 1-2:** Choose Sale/Rent, property type, price, area (m²), and features.\n' +
      '3. **Step 3 (Google Maps):** Select one of Kosovo\'s 38 municipalities, use **Google Maps neighborhood autofill**, and drag the green pin to the exact building/land.\n' +
      '4. **Step 4-5:** Upload photos/video and pick a plan (Free 0 €, Weekly 2.99 €, Monthly 9.99 €).',
  },
  {
    id: 'map_google',
    patterns: [
      { term: 'hart', weight: 5 },
      { term: 'map', weight: 4 },
      { term: 'google maps', weight: 5 },
      { term: 'satelit', weight: 4 },
      { term: 'gps', weight: 4 },
      { term: 'vendndodhj', weight: 4 },
      { term: 'pin', weight: 3 },
      { term: 'komun', weight: 3 },
      { term: 'autofill', weight: 4 },
      { term: 'lokacion', weight: 3 },
    ],
    answerSq:
      '**Harta Interaktive me Google Maps ([/harta](/harta)):**\n\n' +
      '• **Pamje Google Maps & Satelit:** Kaloni mes hartës rrugore dhe pamjes reale satelitore të Google Maps.\n' +
      '• **Kërkim me Autofill:** Shkruani emrin e lagjes ose rrugës në shiritin e kërkimit — Google Maps ju plotëson adresën automatikisht dhe e fokuson hartën aty.\n' +
      '• **Të 38 Komunat e Kosovës:** Filtroni sipas komunës, kategorisë (*Banesë, Shtëpi, Truall, Lokal*), qëllimit (*Shitje/Qira*) dhe çmimit.\n' +
      '• Çdo pronë e publikuar me pikë të saktë shfaqet me ngjyrën e kategorisë së saj — klikoni mbi çmim për detajet e plota.',
    answerEn:
      '**Interactive Google Maps Search ([/harta](/harta)):**\n\n' +
      '• Switch between **Google Maps** street view and **Google Satellite**.\n' +
      '• Type any neighborhood or street for live **Google Places autocomplete** suggestions.\n' +
      '• Filter by any of the **38 municipalities of Kosovo**, property type, and price range.',
  },
  {
    id: 'renew_expire',
    patterns: [
      { term: 'skad', weight: 5 },
      { term: 'rinov', weight: 5 },
      { term: 'zgjat', weight: 3 },
      { term: 'vlefshm', weight: 4 },
      { term: 'expir', weight: 4 },
      { term: 'renew', weight: 5 },
      { term: 'riaktiviz', weight: 4 },
    ],
    answerSq:
      '**Skadimi dhe Rinovimi i Pronave:**\n\n' +
      '• Kur përfundon afati (3 ditë falas, 7 ditë javor ose 30 ditë mujor), prona **çaktivizohet automatikisht** nga kërkimi publik, por **nuk fshihet** — ruhet e sigurt në panelin tuaj te [/dashboard/pronat](/dashboard/pronat).\n' +
      '• Për ta rikthyer online, hyni te [/dashboard/pronat](/dashboard/pronat) dhe klikoni **"Rinovo Pronën"** për të zgjedhur Planin Javor (2.99 €) ose Mujor (9.99 €).\n' +
      '• **0% debitim automatik** — asnjëherë nuk tërhiqen para pa veprimin tuaj manual.',
    answerEn:
      '**Expiration & Manual Renewal:**\n\n' +
      '• When a listing expires (after 3, 7, or 30 days), it is removed from public search but safely kept in [/dashboard/pronat](/dashboard/pronat).\n' +
      '• Click **"Rinovo Pronën"** at any time to reactivate it. PronaX never charges cards automatically.',
  },
  {
    id: 'manage_delete',
    patterns: [
      { term: 'fshi', weight: 5 },
      { term: 'shly', weight: 5 },
      { term: 'largo', weight: 4 },
      { term: 'hiq pron', weight: 5 },
      { term: 'ndrysho pron', weight: 4 },
      { term: 'edito', weight: 4 },
      { term: 'pronat e mia', weight: 5 },
      { term: 'delete', weight: 5 },
      { term: 'remove listing', weight: 5 },
      { term: 'dashboard', weight: 4 },
    ],
    answerSq:
      '**Menaxhimi & Fshirja e Pronave ([/dashboard/pronat](/dashboard/pronat)):**\n\n' +
      '• Te **Pronat e Mia** mund t\'i shihni të gjitha shpalljet tuaja (*Aktive*, *Drejt skadimit*, *Të skaduara* dhe *Në pritje*).\n' +
      '• Mund ta **fshini** menjëherë pronën tuaj duke klikuar butonin e kuq **"Fshi"** në kartelën e pronës.\n' +
      '• *(Vërejtje: Edhe nëse e fshini një shpallje falas, kufiri prej 1 përdorimi falas për llogari mbetet i përdorur).*',
    answerEn:
      '**Managing & Deleting Your Listings ([/dashboard/pronat](/dashboard/pronat)):**\n\n' +
      '• View active, expiring, expired, and pending listings in one place.\n' +
      '• Click the **"Fshi"** (Delete) button on any of your listings to permanently remove it.',
  },
  {
    id: 'account_auth',
    patterns: [
      { term: 'kycu', weight: 5 },
      { term: 'regjistr', weight: 5 },
      { term: 'llogari', weight: 5 },
      { term: 'profil', weight: 4 },
      { term: 'fjalekalim', weight: 5 },
      { term: 'pasword', weight: 5 },
      { term: 'password', weight: 5 },
      { term: 'harruar', weight: 5 },
      { term: 'login', weight: 4 },
      { term: 'sign in', weight: 4 },
      { term: 'register', weight: 4 },
      { term: 'google oauth', weight: 4 },
      { term: 'kycje me google', weight: 5 },
      { term: 'otp', weight: 4 },
    ],
    answerSq:
      '**Llogaria, Kyçja & Fjalëkalimi:**\n\n' +
      '• **Regjistrimi i Ri:** Shkoni te [/regjistrohu](/regjistrohu) — mund të hapni llogari si **Individ (Privat)** ose si **Agjenci Imobiliare**.\n' +
      '• **Kyçja:** Shkoni te [/kycu](/kycu) — mund të kyçeni me Email/Fjalëkalim ose me **1 klikim përmes Google**.\n' +
      '• **Keni harruar fjalëkalimin?** Rivendoseni menjëherë te [/fjalekalimi-harruar](/fjalekalimi-harruar).',
    answerEn:
      '**Account, Sign In & Password Recovery:**\n\n' +
      '• **Create Account:** [/regjistrohu](/regjistrohu) (Individual or Real Estate Agency).\n' +
      '• **Sign In:** [/kycu](/kycu) with email/password or 1-click Google Sign-In.\n' +
      '• **Forgot Password?** Reset it anytime at [/fjalekalimi-harruar](/fjalekalimi-harruar).',
  },
  {
    id: 'agencies',
    patterns: [
      { term: 'agjenc', weight: 5 },
      { term: 'arbk', weight: 5 },
      { term: 'licenc', weight: 4 },
      { term: 'kompani', weight: 4 },
      { term: 'biznes', weight: 3 },
      { term: 'agjent', weight: 4 },
      { term: 'agency', weight: 5 },
    ],
    answerSq:
      '**Agjencitë Imobiliare në PronaX ([/agjencite](/agjencite)):**\n\n' +
      '• Për të punuar si agjenci e verifikuar, regjistrohuni te [/regjistrohu](/regjistrohu) dhe zgjidhni llojin **Agjenci** duke plotësuar emrin e agjencisë, komunën dhe numrin e biznesit **ARBK**.\n' +
      '• Pas shqyrtimit nga administratori, agjencia fiton shenjën e verifikimit dhe shfaqet në listën zyrtare te [/agjencite](/agjencite).',
    answerEn:
      '**Real Estate Agencies on PronaX ([/agjencite](/agjencite)):**\n\n' +
      '• Register as an **Agency** at [/regjistrohu](/regjistrohu) with your agency name, municipality, and ARBK business number.\n' +
      '• Once approved, your agency appears on [/agjencite](/agjencite) with a verified badge.',
  },
  {
    id: 'favorites_compare',
    patterns: [
      { term: 'favorit', weight: 5 },
      { term: 'ruajtur', weight: 4 },
      { term: 'zemer', weight: 4 },
      { term: 'krahaso', weight: 5 },
      { term: 'compare', weight: 5 },
      { term: 'saved', weight: 4 },
      { term: 'wishlist', weight: 4 },
    ],
    answerSq:
      '**Favoritet & Krahasimi i Pronave:**\n\n' +
      '• **Favoritet ([/dashboard/favoritet](/dashboard/favoritet)):** Klikoni ikonën e zemrës ♥ në çdo pronë për ta ruajtur dhe rishikuar më vonë.\n' +
      '• **Krahasimi ([/krahaso](/krahaso)):** Zgjidhni disa prona dhe krahasojini krah për krah (*çmimi, €/m², dhomat, komuna, pajisjet*) për të marrë vendimin më të mirë.',
    answerEn:
      '**Favorites & Side-by-Side Comparison:**\n\n' +
      '• **Favorites ([/dashboard/favoritet](/dashboard/favoritet)):** Tap the heart ♥ on any listing to save it.\n' +
      '• **Compare ([/krahaso](/krahaso)):** Compare multiple properties side by side (price, €/m², rooms, amenities).',
  },
  {
    id: 'mortgage_calc',
    patterns: [
      { term: 'kalkulator', weight: 5 },
      { term: 'kredi', weight: 5 },
      { term: 'kest', weight: 5 },
      { term: 'hipotek', weight: 5 },
      { term: 'bank', weight: 4 },
      { term: 'interes', weight: 4 },
      { term: 'calculator', weight: 5 },
      { term: 'mortgage', weight: 5 },
      { term: 'loan', weight: 4 },
    ],
    answerSq:
      '**Kalkulatori i Kredisë Hipotekore ([/kalkulatori](/kalkulatori)):**\n\n' +
      '• Llogaritni **këstin mujor**, shumën totale dhe interesin për blerjen e pronës në Kosovë.\n' +
      '• Vendosni çmimin e pronës, pjesëmarrjen fillestare (%), normën e interesit (%) dhe vitet e kthimit — rezultati del menjëherë.',
    answerEn:
      '**Mortgage Calculator ([/kalkulatori](/kalkulatori)):**\n\n' +
      '• Estimate your **monthly installment**, down payment, and total interest for property financing in Kosovo at [/kalkulatori](/kalkulatori).',
  },
  {
    id: 'messages_contact',
    patterns: [
      { term: 'mesazh', weight: 5 },
      { term: 'kontakto', weight: 4 },
      { term: 'kontakt', weight: 4 },
      { term: 'email', weight: 3 },
      { term: 'numer telefon', weight: 4 },
      { term: 'viber', weight: 4 },
      { term: 'whatsapp', weight: 4 },
      { term: 'support', weight: 4 },
      { term: 'ndihm', weight: 3 },
      { term: 'staf', weight: 4 },
      { term: 'admin', weight: 3 },
    ],
    answerSq:
      '**Mesazhet & Kontakti me PronaX:**\n\n' +
      '• **Për të kontaktuar pronarin/agjencinë:** Hapni faqen e pronës — aty gjeni numrin e telefonit, butonin WhatsApp/Viber dhe formularin direkt të mesazhit.\n' +
      '• **Mesazhet tuaja:** Të gjitha bisedat ruhen te [/dashboard/mesazhet](/dashboard/mesazhet).\n' +
      '• **Kontakti zyrtar i PronaX:** Shkruani te [/kontakti](/kontakti) ose në email: **pronaxestate@outlook.com**.',
    answerEn:
      '**Messages & Contacting PronaX:**\n\n' +
      '• Contact any seller directly from their property page (phone, WhatsApp, or inline message form) and view your inbox at [/dashboard/mesazhet](/dashboard/mesazhet).\n' +
      '• For PronaX support: visit [/kontakti](/kontakti) or email **pronaxestate@outlook.com**.',
  },
  {
    id: 'payments_refunds',
    patterns: [
      { term: 'pagesa', weight: 4 },
      { term: 'paguaj', weight: 4 },
      { term: 'kartel', weight: 4 },
      { term: 'visa', weight: 4 },
      { term: 'mastercard', weight: 4 },
      { term: 'paysera', weight: 4 },
      { term: 'iban', weight: 4 },
      { term: 'fatur', weight: 4 },
      { term: 'transaksion', weight: 4 },
      { term: 'rimbursim', weight: 4 },
      { term: 'kthim parash', weight: 5 },
      { term: 'payment', weight: 4 },
    ],
    answerSq:
      '**Pagesat, Faturat & Politika e Rimbursimit:**\n\n' +
      '• Çdo pagesë (2.99 € Javore ose 9.99 € Mujore) është **njëherëshe** — historia e pagesave tuaja ruhet te [/dashboard/pagesat](/dashboard/pagesat).\n' +
      '• Lexoni rregullat e plota te [/politika-e-pagesave](/politika-e-pagesave) dhe [/politika-e-rimbursimit](/politika-e-rimbursimit).\n' +
      '• Për çdo problem me një transaksion, na shkruani në **pronaxestate@outlook.com**.',
    answerEn:
      '**Payments & Refunds:**\n\n' +
      '• All paid plans (2.99 € Weekly / 9.99 € Monthly) are single payments. Your receipt history is available at [/dashboard/pagesat](/dashboard/pagesat).\n' +
      '• See [/politika-e-pagesave](/politika-e-pagesave) and [/politika-e-rimbursimit](/politika-e-rimbursimit) for full details.',
  },
  {
    id: 'pwa_mobile',
    patterns: [
      { term: 'app', weight: 4 },
      { term: 'aplikacion', weight: 5 },
      { term: 'instalo', weight: 5 },
      { term: 'iphone', weight: 4 },
      { term: 'android', weight: 4 },
      { term: 'telefon', weight: 3 },
      { term: 'mobile', weight: 3 },
      { term: 'home screen', weight: 4 },
      { term: 'pwa', weight: 5 },
    ],
    answerSq:
      '**Si ta instaloni PronaX si Aplikacion në Telefon ose Kompjuter:**\n\n' +
      '• **iPhone (Safari):** Hapni `pronax.online` → prekni ikonën **Share** (katrori me shigjetë lart) → **Add to Home Screen**.\n' +
      '• **Android (Chrome):** Hapni `pronax.online` → menyja `⋮` → **Install app / Add to Home screen**.\n' +
      '• **Windows (Edge/Chrome):** Klikoni ikonën e instalimit në shiritin e adresës lart djathtas → **Install**.',
    answerEn:
      '**Install PronaX as an App (PWA):**\n\n' +
      '• **iPhone (Safari):** Open `pronax.online` → Share → **Add to Home Screen**.\n' +
      '• **Android (Chrome):** Menu `⋮` → **Install app**.\n' +
      '• **Windows (Edge/Chrome):** Click the Install icon in the address bar.',
  },
  {
    id: 'rules_legal_safety',
    patterns: [
      { term: 'rregullat', weight: 5 },
      { term: 'kushtet', weight: 5 },
      { term: 'privatesi', weight: 5 },
      { term: 'cookies', weight: 5 },
      { term: 'siguri', weight: 4 },
      { term: 'raporto', weight: 4 },
      { term: 'shpallje e rreme', weight: 5 },
      { term: 'terms', weight: 4 },
      { term: 'privacy', weight: 4 },
      { term: 'rules', weight: 4 },
    ],
    answerSq:
      '**Rregullat, Siguria & Dokumentet Ligjore:**\n\n' +
      '• **Këshillë sigurie:** Mos dërgoni **asnjëherë paradhënie** pa e vizituar pronën fizikisht dhe pa verifikuar dokumentacionin.\n' +
      '• Dokumentet zyrtare të PronaX:\n' +
      '  - [Rregullat e Publikimit](/rregullat-e-publikimit)\n' +
      '  - [Kushtet e Përdorimit](/kushtet-e-perdorimit)\n' +
      '  - [Politika e Privatësisë](/politika-e-privatesise) & [Cookies](/politika-e-cookies)\n' +
      '• Për të raportuar një shpallje të dyshimtë, përdorni [/kontakti](/kontakti) ose **pronaxestate@outlook.com**.',
    answerEn:
      '**Rules, Safety & Legal Policies:**\n\n' +
      '• **Safety tip:** Never pay deposits before inspecting the property and legal documents in person.\n' +
      '• Official links: [Publishing Rules](/rregullat-e-publikimit), [Terms](/kushtet-e-perdorimit), [Privacy](/politika-e-privatesise), [Cookies](/politika-e-cookies).',
  },
  {
    id: 'about_faq',
    patterns: [
      { term: 'rreth nesh', weight: 5 },
      { term: 'rreth pronax', weight: 5 },
      { term: 'cfare eshte pronax', weight: 5 },
      { term: 'cka eshte pronax', weight: 5 },
      { term: 'kush jeni', weight: 5 },
      { term: 'faq', weight: 5 },
      { term: 'pyetje te shpeshta', weight: 5 },
      { term: 'qendra e ndihmes', weight: 5 },
      { term: 'about', weight: 4 },
    ],
    answerSq:
      '**Rreth PronaX Kosovë:**\n\n' +
      'PronaX është tregu modern i patundshmërive që mbulon të **38 komunat e Republikës së Kosovës**, me hartë interaktive **Google Maps**, AI inteligjent 24/7, krahasim pronash dhe kalkulator kredie.\n\n' +
      '• Mësoni më shumë te [/rreth-nesh](/rreth-nesh), [/faq](/faq) dhe [/ndihma](/ndihma).',
    answerEn:
      '**About PronaX Kosovo:**\n\n' +
      'PronaX is Kosovo\'s modern real estate marketplace covering all **38 municipalities** with Google Maps, 24/7 AI assistance, property comparison, and mortgage tools.\n\n' +
      '• Learn more at [/rreth-nesh](/rreth-nesh), [/faq](/faq), and [/ndihma](/ndihma).',
  },
];

/** Checks whether the user is asking about finding/counting/pricing actual properties. */
function isPropertySearchOrMarketQuery(norm: string): boolean {
  const searchVerbs = ['gjej', 'kerko', 'a ka', 'shiko', 'listo', 'sa prona', 'sa banesa', 'sa shtepi', 'me duhet', 'po kerkoj', 'dua te blej', 'dua me ble', 'dua me marre', 'find', 'search', 'looking for', 'available', 'how many'];
  const propertyNouns = ['banes', 'shtep', 'shpi', 'vil', 'truall', 'toke', 'lokal', 'zyr', 'garazh', 'pron', 'apartment', 'house', 'land', 'villa', 'commercial'];

  const hasVerb = searchVerbs.some((v) => norm.includes(v));
  const hasNoun = propertyNouns.some((n) => norm.includes(n));
  const mentionsCity = KOSOVO_MUNICIPALITIES.some((m) => {
    const mNorm = normalizeAiText(m.name);
    const idNorm = m.id.replace('-', ' ');
    return norm.includes(mNorm) || norm.includes(idNorm) || (mNorm.length > 4 && norm.includes(mNorm.slice(0, -1)));
  });

  const mentionsPurpose = norm.includes('me qira') || norm.includes('me qera') || norm.includes('ne shitje') || norm.includes('for rent') || norm.includes('for sale');
  const mentionsBudget = /\b(nen|deri|mbi|under|max|min)\s*\d+/.test(norm);

  // If they ask explicitly about HOW to publish or delete, treat as guide rather than property search
  const isActionGuide =
    norm.includes('si te publikoj') ||
    norm.includes('si me publiku') ||
    norm.includes('si ta publikoj') ||
    norm.includes('si me fshi') ||
    norm.includes('si ta fshij') ||
    norm.includes('si te fshij') ||
    norm.includes('how to publish') ||
    norm.includes('how do i publish') ||
    norm.includes('si te rinovoj') ||
    norm.includes('si funksionon');

  if (isActionGuide) return false;

  return (hasNoun && (hasVerb || mentionsCity || mentionsPurpose || mentionsBudget)) || (hasVerb && mentionsCity);
}

function matchesPropertyType(propType: string, filterType?: string): boolean {
  if (!filterType) return true;
  const p = normalizeAiText(propType);
  if (filterType === 'banese') return p.includes('banes') || p.includes('apartament');
  if (filterType === 'shtepi') return p.includes('shtep') || p.includes('vil');
  if (filterType === 'toke') return p.includes('tok') || p.includes('truall');
  if (filterType === 'lokal') return p.includes('lokal') || p.includes('zyr') || p.includes('komercial') || p.includes('depo');
  if (filterType === 'garazhe') return p.includes('garazh');
  return p.includes(filterType);
}

const KNOWN_NEIGHBORHOODS = [
  'dardani', 'veternik', 'bregu i diellit', 'dragodan', 'arberi', 'ulpian', 'lakrishte',
  'mati', 'emshir', 'kalabri', 'taslixhe', 'taukbahce', 'aktash', 'pejton', 'qendra', 'qender',
  'bazhdarhane', 'ortakoll', 'kurilla', 'karagac', 'kapeshnic', 'fidanishte', 'bair', 'ilinden',
];

function formatLivePropertyResults(
  rawQuery: string,
  allProps: PropertySummary[],
  language: SupportedLang
): string {
  const filters = SmartSearchAgent.parseQuery(rawQuery);
  const norm = normalizeAiText(rawQuery);
  const explicitListingType =
    norm.includes('qira') || norm.includes('qera') || norm.includes('rent')
      ? 'qira'
      : norm.includes('shitj') || norm.includes('blej') || norm.includes('me ble') || norm.includes('sale') || norm.includes('buy')
        ? 'shitje'
        : undefined;

  const targetMuni = filters.municipality ? getMunicipality(filters.municipality) : undefined;
  const matchedNeighborhood = KNOWN_NEIGHBORHOODS.find((nb) => norm.includes(nb));

  let matched = allProps.filter((p) => {
    if (targetMuni) {
      const propMuni = getMunicipality(p.municipality_id);
      if (propMuni?.id !== targetMuni.id && normalizeAiText(p.municipality_id) !== normalizeAiText(targetMuni.name)) {
        return false;
      }
    }
    if (matchedNeighborhood) {
      const haystack = normalizeAiText(`${p.title} ${p.settlement_id || ''} ${p.address || ''}`);
      if (!haystack.includes(matchedNeighborhood)) return false;
    }
    if (filters.propertyType && !matchesPropertyType(p.property_type, filters.propertyType)) {
      return false;
    }
    if (explicitListingType && p.listing_type !== explicitListingType) {
      return false;
    }
    if (typeof filters.maxPrice === 'number' && p.price > filters.maxPrice) {
      return false;
    }
    if (typeof filters.minPrice === 'number' && p.price < filters.minPrice) {
      return false;
    }
    if (typeof filters.minRooms === 'number' && (p.bedrooms ?? 0) < filters.minRooms) {
      return false;
    }
    return true;
  });

  if (matched.length > 0) {
    const shown = matched.slice(0, 5);
    const lines = shown.map((p, idx) => {
      const mName = getMunicipality(p.municipality_id)?.name || p.municipality_id;
      const loc = [p.settlement_id, mName].filter(Boolean).join(', ');
      const suffix = p.listing_type === 'qira' ? '/muaj' : '';
      const specs = [
        p.area_m2 ? `${p.area_m2} m²` : null,
        p.bedrooms ? `${p.bedrooms} dhoma` : null,
      ].filter(Boolean).join(' · ');
      return (
        `${idx + 1}. **[${p.title}](/prona/${p.id})**\n` +
        `   💶 **${p.price.toLocaleString()} €${suffix}** · 📍 ${loc}${specs ? ` · ${specs}` : ''}`
      );
    });

    const header =
      language === 'sq'
        ? `Gjeta **${matched.length} ${matched.length === 1 ? 'pronë aktive' : 'prona aktive'}** që përputhen me kërkesën tuaj:\n\n`
        : `Found **${matched.length} active ${matched.length === 1 ? 'property' : 'properties'}** matching your request:\n\n`;

    const footer =
      language === 'sq'
        ? `\n\n🗺️ Shikoji të gjitha në hartë: [/harta](/harta) ose në ballinë: [/](/)`
        : `\n\n🗺️ View all on Google Maps: [/harta](/harta) or on home: [/](/).`;

    return header + lines.join('\n\n') + footer;
  }

  // No exact match — give helpful real stats from database!
  const cityProps = targetMuni
    ? allProps.filter((p) => getMunicipality(p.municipality_id)?.id === targetMuni.id)
    : [];

  if (targetMuni && cityProps.length > 0) {
    const sample = cityProps.slice(0, 3).map((p, i) =>
      `${i + 1}. [${p.title}](/prona/${p.id}) — **${p.price.toLocaleString()} €** (${p.property_type})`
    ).join('\n');
    return language === 'sq'
      ? `Aktualisht nuk ka pronë që i plotëson saktësisht të gjitha filtrat tuaj në **${targetMuni.name}**, por kemi **${cityProps.length} prona të tjera** në ${targetMuni.name}:\n\n${sample}\n\n🗺️ Kërko në hartë: [/harta](/harta)`
      : `No exact filter match in **${targetMuni.name}**, but there are **${cityProps.length} other properties** in ${targetMuni.name}:\n\n${sample}`;
  }

  return language === 'sq'
    ? `Aktualisht në platformë janë **${allProps.length} prona aktive** në të gjithë Kosovën, por asnjëra nuk përputhet ekzaktësisht me këto kritere.\n\n` +
      `• Provo të zgjerosh buxhetin ose shikoni hartën interaktive: [/harta](/harta)\n` +
      `• Dëshironi të publikoni një kërkesë ose pronë? [/publiko](/publiko)`
    : `There are currently **${allProps.length} active properties** on PronaX, none matching those exact filters. Explore all listings at [/harta](/harta).`;
}

/**
 * Fetches live property data summary so even LLM prompts have real-time PronaX context.
 */
export async function buildLiveContextSummary(userQuery: string): Promise<string> {
  try {
    const allProps = await PaymentStore.getPublicProperties();
    const norm = normalizeAiText(userQuery);
    if (isPropertySearchOrMarketQuery(norm)) {
      const searchSnippet = formatLivePropertyResults(userQuery, allProps, 'sq');
      return `\n\nTË DHËNAT REALE NGA DATABAZA PRONAX (Total ${allProps.length} prona aktive):\n${searchSnippet}`;
    }
    return `\n\nGJENDJA AKTUALE E PLATFORMËS: ${allProps.length} prona aktive online në ${KOSOVO_MUNICIPALITIES.length} komuna.`;
  } catch {
    return '';
  }
}

/**
 * Core intent analyzer and rich knowledge responder.
 * Evaluates live property queries AND all website topics, supporting multi-topic questions.
 */
export async function analyzeUserQuestion(
  messages: AIMessage[],
  language: SupportedLang = 'sq',
  escalated: boolean = false
): Promise<string> {
  const lastMsg = messages[messages.length - 1]?.content || '';
  const norm = normalizeAiText(lastMsg);

  if (escalated) {
    return language === 'sq'
      ? 'Rasti juaj kërkon vëmendjen e drejtpërdrejtë të stafit administrativ të PronaX.\n\n' +
          'Kërkesa juaj është shënuar për shqyrtim prioritar. Na shkruani drejtpërdrejt në **pronaxestate@outlook.com** ose përmes faqes [/kontakti](/kontakti) duke përfshirë numrin e telefonit tuaj.'
      : 'Your inquiry requires direct administrator assistance. Please contact us at **pronaxestate@outlook.com** or via [/kontakti](/kontakti).';
  }

  // 1. Live property search / inventory question (with follow-up context if short modifier)
  const prevUserMsg = messages.filter((m) => m.role === 'user').slice(-2, -1)[0]?.content || '';
  const isShortPriceOrPurposeFollowUp =
    prevUserMsg &&
    norm.length < 45 &&
    isPropertySearchOrMarketQuery(normalizeAiText(prevUserMsg)) &&
    (/\b(nen|deri|mbi|me qira|me qera|ne shitje|under|max|min)\b/.test(norm) || norm.includes('€'));

  const effectiveSearchQuery = isShortPriceOrPurposeFollowUp ? `${prevUserMsg} ${lastMsg}` : lastMsg;
  const effectiveNorm = isShortPriceOrPurposeFollowUp ? normalizeAiText(effectiveSearchQuery) : norm;

  if (isPropertySearchOrMarketQuery(effectiveNorm)) {
    try {
      const allProps = await PaymentStore.getPublicProperties();
      return formatLivePropertyResults(effectiveSearchQuery, allProps, language);
    } catch (err) {
      console.warn('[PronaX Knowledge] Live property search fallback:', err);
    }
  }

  // 2. Score all website knowledge topics
  const scored = PRONAX_TOPICS.map((topic) => {
    let score = 0;
    for (const p of topic.patterns) {
      if (norm.includes(p.term)) {
        score += p.weight;
      }
    }
    return { topic, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    // Include primary answer, and if user asked a multi-part question (2nd topic >= 4), combine cleanly!
    const top1 = scored[0];
    const parts = [language === 'sq' ? top1.topic.answerSq : top1.topic.answerEn];

    if (scored.length > 1 && scored[1].score >= 4 && scored[1].score >= top1.score * 0.55) {
      parts.push(language === 'sq' ? scored[1].topic.answerSq : scored[1].topic.answerEn);
    }
    return parts.join('\n\n---\n\n');
  }

  // 3. Conversational greetings / capabilities overview
  const isGreeting =
    /^(pershendetje|tung|ckemi|qka ka|si jeni|mirdita|miremengjes|mirembrema|hi|hello|hey|cfare ben|cka din|si mund te me ndihmosh)\b/.test(norm) ||
    norm.length <= 12;

  if (isGreeting) {
    return language === 'sq'
      ? 'Përshëndetje! Jam **PronaX AI 24/7** dhe njoh çdo detaj të platformës. Mund të më pyesni për:\n\n' +
          '• 🔍 **Kërkim pronash reale:** *"Gjej banesë në Pejë nën 80,000 €"* ose *"Shtëpi me qira në Prishtinë"*\n' +
          '• 📢 **Publikim & Çmime:** Planet (0 €, 2.99 €, 9.99 €), hapat e publikimit, foto/video\n' +
          '• 🗺️ **Harta Google Maps:** Kërkimi me autofill, sateliti, të 38 komunat\n' +
          '• 👤 **Llogaria & Menaxhimi:** Kyçja me Google, Agjencitë (ARBK), Rinovimi & Fshirja e pronave\n' +
          '• 🧮 **Vegla tjera:** Kalkulatori i Kredisë, Krahasimi, Favoritet, Instalimi si App\n\n' +
          'Çfarë dëshironi të dini?'
      : 'Hello! I am **PronaX AI 24/7**. Ask me about finding properties in Kosovo, listing plans (0 €, 2.99 €, 9.99 €), Google Maps search, agencies, mortgage calculator, renewals, or account help!';
  }

  // 4. Smart fallback for any other website question (guides user clearly without dead end)
  return language === 'sq'
    ? 'Faleminderit për pyetjen! Për t\'ju dhënë përgjigjen e saktë, ja seksionet kryesore ku mund ta gjeni menjëherë atë që kërkoni ose më shkruani më konkretisht:\n\n' +
        '• **Publikim & Planet (0 €, 2.99 €, 9.99 €):** [/publiko](/publiko)\n' +
        '• **Harta Google Maps & Kërkimi:** [/harta](/harta)\n' +
        '• **Pronat e Mia (Rinovim / Fshirje):** [/dashboard/pronat](/dashboard/pronat)\n' +
        '• **Agjencitë & Kalkulatori i Kredisë:** [/agjencite](/agjencite) · [/kalkulatori](/kalkulatori)\n' +
        '• **Pyetjet e Shpeshta & Kontakti:** [/faq](/faq) · [/kontakti](/kontakti) (**pronaxestate@outlook.com**)\n\n' +
        '*(Mund të më shkruani edhe direkt p.sh. "Banesë në Prizren", "Si ta fshij pronën", "Si me u kyç", ose "Kalkulatori i kredisë".)*'
    : 'I want to make sure I give you the exact answer! You can jump directly to:\n\n' +
        '• **Publish & Plans:** [/publiko](/publiko)\n' +
        '• **Google Maps Search:** [/harta](/harta)\n' +
        '• **My Listings / Renew / Delete:** [/dashboard/pronat](/dashboard/pronat)\n' +
        '• **FAQ & Contact:** [/faq](/faq) · [/kontakti](/kontakti) (**pronaxestate@outlook.com**)';
}
