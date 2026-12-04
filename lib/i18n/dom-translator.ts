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
  'Shiko të gjitha': { en: 'View all', de: 'Alle ansehen' },
  'Shiko të gjitha >': { en: 'View all >', de: 'Alle ansehen >' },
  'Kthehu': { en: 'Back', de: 'Zurück' },
  'Vazhdo': { en: 'Continue', de: 'Weiter' },
  'Konfirmo': { en: 'Confirm', de: 'Bestätigen' },
  'Po': { en: 'Yes', de: 'Ja' },
  'Jo': { en: 'No', de: 'Nein' },
  'Ndihma PronaX': { en: 'PronaX Support', de: 'PronaX Hilfe' },

  // Property Types & Transactions
  'Në Shitje': { en: 'For Sale', de: 'Zum Verkauf' },
  'Me Qira': { en: 'For Rent', de: 'Zur Miete' },
  'Shitje': { en: 'Sale', de: 'Verkauf' },
  'Qira': { en: 'Rent', de: 'Miete' },
  'Të Gjitha': { en: 'All', de: 'Alle' },
  'Të gjitha': { en: 'All', de: 'Alle' },
  'Të gjitha (Shitje & Qira)': { en: 'All (Sale & Rent)', de: 'Alle (Verkauf & Miete)' },
  'Të gjitha Komunat (38)': { en: 'All Municipalities (38)', de: 'Alle Gemeinden (38)' },
  'Të gjitha Komunat': { en: 'All Municipalities', de: 'Alle Gemeinden' },
  'Lloji i Pronës': { en: 'Property Type', de: 'Immobilienart' },
  'Banesë': { en: 'Apartment', de: 'Wohnung' },
  'Shtëpi': { en: 'House', de: 'Haus' },
  'Vilë': { en: 'Villa', de: 'Villa' },
  'Shtëpi / Vilë': { en: 'House / Villa', de: 'Haus / Villa' },
  'Truall': { en: 'Land / Plot', de: 'Grundstück' },
  'Biznes': { en: 'Commercial', de: 'Gewerbe' },
  'Tokë bujqësore': { en: 'Agricultural Land', de: 'Ackerland' },
  'Lokal afarist': { en: 'Commercial Space', de: 'Gewerbefläche' },
  'Zyrë': { en: 'Office', de: 'Büro' },
  'Depo': { en: 'Warehouse', de: 'Lager' },
  'Garazh': { en: 'Garage', de: 'Garage' },
  'Ndërtesë': { en: 'Building', de: 'Gebäude' },
  'Objekt industrial': { en: 'Industrial Property', de: 'Industrieobjekt' },
  'Objekt komercial': { en: 'Commercial Building', de: 'Geschäftshaus' },
  'Pronë tjetër': { en: 'Other Property', de: 'Sonstige Immobilie' },

  // Map (/harta)
  'Harta e Pronave në Kosovë': { en: 'Kosovo Property Map', de: 'Immobilienkarte Kosovo' },
  'Kërko lagjen, titullin ose qytetin...': {
    en: 'Search neighborhood, title, or city...',
    de: 'Stadtteil, Titel oder Stadt suchen...',
  },
  'Satelit': { en: 'Satellite', de: 'Satellit' },
  'DETAJET E SHPEJTA TË PRONËS': { en: 'QUICK PROPERTY DETAILS', de: 'IMMOBILIEN-SCHNELLANSICHT' },
  'Pronë e verifikuar dhe aktive në platformë': {
    en: 'Verified and active listing on the platform',
    de: 'Geprüftes und aktives Inserat auf der Plattform',
  },
  'Shiko Detajet e Plota të Pronës →': {
    en: 'View Full Property Details →',
    de: 'Vollständige Immobiliendetails →',
  },
  'Sipërfaqja': { en: 'Area', de: 'Fläche' },
  'Dhoma': { en: 'Rooms', de: 'Zimmer' },

  // Compare (/krahaso)
  'Nuk keni asnjë pronë në krahasim': {
    en: 'No properties in comparison',
    de: 'Keine Immobilien im Vergleich',
  },
  "Eksploroni katalogun e pronave dhe shtoni deri në 4 prona për t'i krahasuar krah për krah sipas çmimit, sipërfaqes dhe veçorive.": {
    en: 'Explore the property catalog and add up to 4 properties to compare side by side by price, area, and features.',
    de: 'Durchsuchen Sie den Katalog und fügen Sie bis zu 4 Immobilien hinzu, um Preis, Fläche und Merkmale direkt zu vergleichen.',
  },
  'Eksploro Pronat': { en: 'Explore Properties', de: 'Immobilien entdecken' },

  // Calculator (/kalkulatori)
  'KALKULATORI FINANCIAR PRONAX': { en: 'PRONAX FINANCIAL CALCULATOR', de: 'PRONAX FINANZRECHNER' },
  'Kalkulatori i Kredisë Hipotekare': { en: 'Mortgage Loan Calculator', de: 'Hypothekenrechner' },
  'Llogaritni këstin mujor, interesin e përgjithshëm dhe planin e pagesës sipas kushteve të tregut bankar në Republikën e Kosovës.': {
    en: 'Calculate your monthly installment, total interest, and payment plan based on banking conditions in Kosovo.',
    de: 'Berechnen Sie die monatliche Rate, die Gesamtzinsen und den Zahlungsplan nach Bankkonditionen im Kosovo.',
  },
  'Parametrat e Kredisë': { en: 'Loan Parameters', de: 'Kreditparameter' },
  'Çmimi i Pronës (€)': { en: 'Property Price (€)', de: 'Immobilienpreis (€)' },
  '10% (Minimumi standard)': { en: '10% (Standard minimum)', de: '10% (Standardminimum)' },
  '20% (Rekomanduar)': { en: '20% (Recommended)', de: '20% (Empfohlen)' },
  'Afati i Shlyerjes (Vite)': { en: 'Repayment Term (Years)', de: 'Laufzeit (Jahre)' },
  'Norma Vjetore e Interesit (%)': { en: 'Annual Interest Rate (%)', de: 'Jährlicher Zinssatz (%)' },
  'Mesatarja në Kosovë (4.0% - 4.5%)': { en: 'Kosovo Average (4.0% - 4.5%)', de: 'Kosovo-Durchschnitt (4,0% - 4,5%)' },
  'Normat e interesit në bankat e Kosovës (ProCredit, NLB, TEB, Raiffeisen, BKT) variojnë zakonisht nga 3.8% deri në 4.8% efektive varësisht nga të ardhurat dhe kolaterali.': {
    en: 'Interest rates at Kosovo banks (ProCredit, NLB, TEB, Raiffeisen, BKT) typically range from 3.8% to 4.8% effective depending on income and collateral.',
    de: 'Die Zinssätze bei Banken im Kosovo (ProCredit, NLB, TEB, Raiffeisen, BKT) liegen je nach Einkommen und Sicherheiten meist zwischen 3,8% und 4,8% effektiv.',
  },
  'PAGESA MUJORE E VLERËSUAR': { en: 'ESTIMATED MONTHLY PAYMENT', de: 'GESCHÄTZTE MONATSRATE' },
  'Shuma e Kredisë (Kryegjeja):': { en: 'Loan Amount (Principal):', de: 'Kreditbetrag (Darlehenssumme):' },
  'Pjesëmarrja e Paguar menjëherë:': { en: 'Down Payment Paid Upfront:', de: 'Anzahlung sofort:' },
  'Interesi Total i Bankës:': { en: 'Total Bank Interest:', de: 'Gesamtzinsen der Bank:' },
  'Totali i Kthimit të Kredisë:': { en: 'Total Loan Repayment:', de: 'Gesamtrückzahlung:' },
  'Shfleto Pronat në Shitje →': { en: 'Browse Properties for Sale →', de: 'Kaufimmobilien ansehen →' },
  'Këshilla Financiare për Blerësit': { en: 'Financial Tips for Buyers', de: 'Finanztipps für Käufer' },
  'Rregulli i artë i financave personale rekomandon që kësti mujor i kredisë të mos tejkalojë 35% deri 40% të të ardhurave neto mujore të familjes.': {
    en: 'The golden rule of personal finance recommends that your monthly loan payment should not exceed 35% to 40% of your household net monthly income.',
    de: 'Die goldene Regel der persönlichen Finanzen empfiehlt, dass die monatliche Kreditrate 35% bis 40% des Netto-Haushaltseinkommens nicht überschreitet.',
  },

  // Agencies (/agjencite)
  'Agjenci të Licencuara & Verifikuara në Kosovë': {
    en: 'Licensed & Verified Agencies in Kosovo',
    de: 'Lizenzierte & Geprüfte Agenturen im Kosovo',
  },
  'Agjencitë e Patundshmërive': { en: 'Real Estate Agencies', de: 'Immobilienagenturen' },
  'Gjeni agjencinë e duhur për blerjen, shitjen apo marrjen me qira të pronës suaj në të 38 komunat e Republikës së Kosovës.': {
    en: 'Find the right agency for buying, selling, or renting your property across all 38 municipalities of Kosovo.',
    de: 'Finden Sie die passende Agentur für Kauf, Verkauf oder Miete Ihrer Immobilie in allen 38 Gemeinden des Kosovo.',
  },
  'Kërko agjenci sipas emrit ose përshkrimit...': {
    en: 'Search agencies by name or description...',
    de: 'Agenturen nach Namen oder Beschreibung suchen...',
  },
  'Nuk ka agjenci të regjistruara ende': {
    en: 'No registered agencies yet',
    de: 'Noch keine registrierten Agenturen',
  },
  'Agjencitë e regjistruara dhe të verifikuara në PronaX do të shfaqen automatikisht këtu.': {
    en: 'Registered and verified agencies on PronaX will appear here automatically.',
    de: 'Registrierte und geprüfte Agenturen auf PronaX werden hier automatisch angezeigt.',
  },
  'PËR AGJENCITË E PATUNDSHMËRISË': { en: 'FOR REAL ESTATE AGENCIES', de: 'FÜR IMMOBILIENAGENTUREN' },
  'Jeni agjenci e licencuar në Kosovë?': {
    en: 'Are you a licensed agency in Kosovo?',
    de: 'Sind Sie eine lizenzierte Agentur im Kosovo?',
  },
  'Hapni llogarinë tuaj të biznesit në PronaX, verifikoni licencën ARBK dhe publikoni pronat tuaja me dukshmëri maksimale.': {
    en: 'Open your business account on PronaX, verify your ARBK license, and publish your listings with maximum visibility.',
    de: 'Eröffnen Sie Ihr Geschäftskonto bei PronaX, verifizieren Sie Ihre Lizenz und veröffentlichen Sie Ihre Immobilien mit maximaler Sichtbarkeit.',
  },
  'Regjistro Agjencinë Tënde': { en: 'Register Your Agency', de: 'Agentur registrieren' },

  // Favorites & Notifications
  'Lista e pronave të ruajtura për krahasim dhe ndjekje të shpejtë.': {
    en: 'List of saved properties for quick comparison and tracking.',
    de: 'Liste gespeicherter Immobilien zum schnellen Vergleich und zur Nachverfolgung.',
  },
  'Nuk keni asnjë pronë të ruajtur': {
    en: 'You have no saved properties',
    de: 'Sie haben keine gespeicherten Immobilien',
  },
  'Klikoni ikonën e zemrës në çdo pronë për ta ruajtur këtu.': {
    en: 'Click the heart icon on any property to save it here.',
    de: 'Klicken Sie bei einer Immobilie auf das Herzsymbol, um sie hier zu speichern.',
  },
  'Njoftimet & Skadimet': { en: 'Notifications & Alerts', de: 'Benachrichtigungen' },
  'Lexo të gjitha': { en: 'Mark all read', de: 'Alle gelesen' },
  'Shiko mesazhin →': { en: 'View message →', de: 'Nachricht ansehen →' },

  // Property Detail (/prona/[id])
  'ÇMIMI I SHITJES': { en: 'SALE PRICE', de: 'KAUFPREIS' },
  'ÇMIMI I QIRASË': { en: 'RENTAL PRICE', de: 'MIETPREIS' },
  'Aktive • Pa afat skadimi': { en: 'Active • No expiration', de: 'Aktiv • Kein Ablaufdatum' },
  'ID Pronës:': { en: 'Property ID:', de: 'Immobilien-ID:' },
  'Tipi:': { en: 'Type:', de: 'Typ:' },
  'Publikuar:': { en: 'Published:', de: 'Veröffentlicht:' },
  'Skadon:': { en: 'Expires:', de: 'Läuft ab:' },
  'Përshkrimi': { en: 'Description', de: 'Beschreibung' },
  'Detajet e Pronës': { en: 'Property Details', de: 'Immobiliendetails' },
  'Karakteristikat Kryesore': { en: 'Key Features', de: 'Hauptmerkmale' },
  'Karakteristika Shtesë': { en: 'Additional Features', de: 'Zusätzliche Merkmale' },
  'Vendndodhja': { en: 'Location', de: 'Standort' },
  'Dhoma gjumi': { en: 'Bedrooms', de: 'Schlafzimmer' },
  'Banja': { en: 'Bathrooms', de: 'Badezimmer' },
  'Banjo': { en: 'Bathrooms', de: 'Badezimmer' },
  'Kati': { en: 'Floor', de: 'Etage' },
  'Përdhes': { en: 'Ground floor', de: 'Erdgeschoss' },
  'Viti ndërtimit': { en: 'Year Built', de: 'Baujahr' },
  'Viti i ndërtimit': { en: 'Year Built', de: 'Baujahr' },
  'Mobilimi': { en: 'Furnishing', de: 'Möblierung' },
  'Ngrohja': { en: 'Heating', de: 'Heizung' },
  'Ngrohje me Rrymë': { en: 'Electric Heating', de: 'Elektroheizung' },
  'Ngrohje Qendrore': { en: 'Central Heating', de: 'Zentralheizung' },
  'Ballkon': { en: 'Balcony', de: 'Balkon' },
  'Parking': { en: 'Parking', de: 'Parkplatz' },
  'Ashensor': { en: 'Elevator', de: 'Aufzug' },
  'Klimatizim': { en: 'Air Conditioning', de: 'Klimaanlage' },
  'Kondicioner': { en: 'Air Conditioning', de: 'Klimaanlage' },
  'Përllogaritur nga shpalljet aktive në platformë': {
    en: 'Calculated from active listings on the platform',
    de: 'Berechnet aus aktiven Inseraten auf der Plattform',
  },
  'Çmimi i kësaj Prone': { en: 'This Property Price', de: 'Preis dieser Immobilie' },
  'Hap në Google Maps': { en: 'Open in Google Maps', de: 'In Google Maps öffnen' },
  'Vendndodhja e përafërt për mbrojtje të privatësisë': {
    en: 'Approximate location shown for privacy protection',
    de: 'Ungefährer Standort zum Schutz der Privatsphäre',
  },

  // Profile (/dashboard/profili)
  'Personalizo Profilin Publik': { en: 'Customize Public Profile', de: 'Öffentliches Profil anpassen' },
  'Shiko Profilin Publik': { en: 'View Public Profile', de: 'Öffentliches Profil ansehen' },
  'Vizitorët që shikojnë pronat tuaja mund ta hapin profilin tuaj dhe të shohin foton, bion dhe të gjitha pronat tuaja.': {
    en: 'Visitors viewing your properties can open your profile to see your photo, bio, and all your listings.',
    de: 'Besucher Ihrer Inserate können Ihr Profil öffnen, um Ihr Foto, Ihre Bio und alle Ihre Immobilien zu sehen.',
  },
  'LLOJI I PROFILIT': { en: 'PROFILE TYPE', de: 'PROFILTYP' },
  'Shitës Privat / Përdorues': { en: 'Private Seller / User', de: 'Privatverkäufer / Nutzer' },
  'Profil personal me foto, bio, kontakt dhe pronat e publikuara.': {
    en: 'Personal profile with photo, bio, contact details, and published listings.',
    de: 'Persönliches Profil mit Foto, Bio, Kontaktdaten und veröffentlichten Inseraten.',
  },
  'Agjenci Imobiliare': { en: 'Real Estate Agency', de: 'Immobilienagentur' },
  'Dizajn profesional me kopertinë, logo, ARBK, zyrë dhe portofolio.': {
    en: 'Professional design with cover, logo, business license, office, and portfolio.',
    de: 'Professionelles Design mit Titelbild, Logo, Lizenz, Büro und Portfolio.',
  },
  'Fotoja e Profilit': { en: 'Profile Photo', de: 'Profilfoto' },
  'JPG, PNG ose WEBP. Shfaqet në çdo pronë tuajën dhe në profilin publik.': {
    en: 'JPG, PNG or WEBP. Displayed on all your listings and public profile.',
    de: 'JPG, PNG oder WEBP. Wird bei allen Inseraten und im öffentlichen Profil angezeigt.',
  },
  'Ngarko Foto': { en: 'Upload Photo', de: 'Foto hochladen' },
  'Emri dhe Mbiemri *': { en: 'Full Name *', de: 'Vor- und Nachname *' },
  'Email Adresa': { en: 'Email Address', de: 'E-Mail-Adresse' },
  'Numri i Telefonit': { en: 'Phone Number', de: 'Telefonnummer' },
  'WhatsApp (opsionale)': { en: 'WhatsApp (optional)', de: 'WhatsApp (optional)' },
  'Komuna / Qyteti': { en: 'Municipality / City', de: 'Gemeinde / Stadt' },
  'Adresa (opsionale)': { en: 'Address (optional)', de: 'Adresse (optional)' },
  'Lagjja / Rruga': { en: 'Neighborhood / Street', de: 'Stadtteil / Straße' },
  'Bio / Përshkrimi': { en: 'Bio / Description', de: 'Bio / Beschreibung' },
  'Shkruani pak fjalë rreth vetes ose pronave që ofroni...': {
    en: 'Write a few words about yourself or the properties you offer...',
    de: 'Schreiben Sie ein paar Worte über sich oder Ihre Immobilienangebote...',
  },
  'Ruaj Profilin': { en: 'Save Profile', de: 'Profil speichern' },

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

const LOWER_INDEX = new Map<string, { en: string; de: string }>();
for (const [sq, val] of Object.entries(PHRASES)) {
  LOWER_INDEX.set(sq.toLowerCase(), val);
}

const FRAGMENT_RULES: Array<{ re: RegExp; en: string; de: string }> = [
  { re: /^Pronat e Mia të Preferuara \((\d+)\)$/i, en: 'My Favorite Properties ($1)', de: 'Meine Lieblingsimmobilien ($1)' },
  { re: /^Pjesëmarrja Vetjake \((\d+)%\)$/i, en: 'Down Payment ($1%)', de: 'Eigenkapital ($1%)' },
  { re: /^(\d+)\s+Vite\s+\((\d+)\s+Muaj\)$/i, en: '$1 Years ($2 Months)', de: '$1 Jahre ($2 Monate)' },
  { re: /^(\d+)\s+Vite$/i, en: '$1 Years', de: '$1 Jahre' },
  { re: /^Kësti llogaritet me anuitete të barabarta mujore për (\d+) muaj\.$/i, en: 'Installment calculated with equal monthly payments over $1 months.', de: 'Die Rate wird mit gleichen monatlichen Annuitäten über $1 Monate berechnet.' },
  { re: /^(\d+)\s+të reja$/i, en: '$1 new', de: '$1 neu' },
  { re: /^(\d+)\s+prona aktive$/i, en: '$1 active properties', de: '$1 aktive Immobilien' },
  { re: /^(\d+)\s+prona në këtë pamje$/i, en: '$1 properties in this view', de: '$1 Immobilien in dieser Ansicht' },
  { re: /^(\d+)\s+prona$/i, en: '$1 properties', de: '$1 Immobilien' },
  { re: /^(\d+)\s+shikime$/i, en: '$1 views', de: '$1 Aufrufe' },
  { re: /^(\d+)\s+Dhomë$/i, en: '$1 Rooms', de: '$1 Zimmer' },
  { re: /^(\d+)\s+dhoma$/i, en: '$1 rooms', de: '$1 Zimmer' },
  { re: /^(\d+)\s+Banjo$/i, en: '$1 Baths', de: '$1 Bäder' },
  { re: /^Interesim i ri për "(.+)"$/i, en: 'New inquiry for "$1"', de: 'Neue Anfrage für "$1"' },
  { re: /^Mesazh i ri nga (.+)$/i, en: 'New message from $1', de: 'Neue Nachricht von $1' },
  { re: /^Të Dhënat e Çmimit në (.+)$/i, en: 'Price Data in $1', de: 'Preisdaten in $1' },
  { re: /^Shpallje Aktive \((.+)\)$/i, en: 'Active Listings ($1)', de: 'Aktive Inserate ($1)' },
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
    return original.replace(trimmed, exact[lang]);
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

interface TrackedEntry {
  original: string;
  translated: string;
  lang: Lang;
}

const trackedTextNodes = new WeakMap<Text, TrackedEntry>();
const trackedTextList = new Set<Text>();

const trackedPlaceholders = new WeakMap<HTMLElement, TrackedEntry>();
const trackedPlaceholderList = new Set<HTMLElement>();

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
    for (const node of Array.from(trackedTextList)) {
      if (!node.isConnected) {
        trackedTextList.delete(node);
        continue;
      }
      const entry = trackedTextNodes.get(node);
      if (entry && node.nodeValue === entry.translated) {
        node.nodeValue = entry.original;
      }
      trackedTextNodes.delete(node);
      trackedTextList.delete(node);
    }
    for (const el of Array.from(trackedPlaceholderList)) {
      if (!el.isConnected) {
        trackedPlaceholderList.delete(el);
        continue;
      }
      const entry = trackedPlaceholders.get(el);
      if (entry && el.getAttribute('placeholder') === entry.translated) {
        el.setAttribute('placeholder', entry.original);
      }
      trackedPlaceholders.delete(el);
      trackedPlaceholderList.delete(el);
    }
    return;
  }

  // 1. Text nodes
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
      if (val === existing.translated && existing.lang === lang) continue;
      const sourceText = val === existing.translated ? existing.original : val;
      const next = translateText(sourceText, lang);
      if (next !== val) textNode.nodeValue = next;
      trackedTextNodes.set(textNode, { original: sourceText, translated: next, lang });
      trackedTextList.add(textNode);
    } else {
      const next = translateText(val, lang);
      if (next !== val) {
        textNode.nodeValue = next;
        trackedTextNodes.set(textNode, { original: val, translated: next, lang });
        trackedTextList.add(textNode);
      }
    }
  }

  // 2. Input & Textarea placeholders
  const inputs = document.body.querySelectorAll('input[placeholder], textarea[placeholder]');
  inputs.forEach((node) => {
    const el = node as HTMLElement;
    if (shouldSkipElement(el)) return;
    const ph = el.getAttribute('placeholder');
    if (!ph || !ph.trim()) return;

    const existing = trackedPlaceholders.get(el);
    if (existing) {
      if (ph === existing.translated && existing.lang === lang) return;
      const sourceText = ph === existing.translated ? existing.original : ph;
      const next = translateText(sourceText, lang);
      if (next !== ph) el.setAttribute('placeholder', next);
      trackedPlaceholders.set(el, { original: sourceText, translated: next, lang });
      trackedPlaceholderList.add(el);
    } else {
      const next = translateText(ph, lang);
      if (next !== ph) {
        el.setAttribute('placeholder', next);
        trackedPlaceholders.set(el, { original: ph, translated: next, lang });
        trackedPlaceholderList.add(el);
      }
    }
  });
}
