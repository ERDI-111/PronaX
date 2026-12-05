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

  // Header, Footer & Navigation Controls
  'Navigimi kryesor': { en: 'Main navigation', de: 'Hauptnavigation' },
  'Krahaso Pronat': { en: 'Compare Properties', de: 'Immobilien vergleichen' },
  'Zgjidh gjuhën': { en: 'Select language', de: 'Sprache wählen' },
  'Mënyra e ditës': { en: 'Light mode', de: 'Heller Modus' },
  'Mënyra e natës': { en: 'Dark mode', de: 'Dunkler Modus' },
  'Mënyra e Ditës': { en: 'Light Mode', de: 'Heller Modus' },
  'Mënyra e Natës': { en: 'Dark Mode', de: 'Dunkler Modus' },
  'Kaloni në temën e çelët': { en: 'Switch to light theme', de: 'Zum hellen Design wechseln' },
  'Kaloni në temën e errët': { en: 'Switch to dark theme', de: 'Zum dunklen Design wechseln' },
  'Përdorues PronaX': { en: 'PronaX User', de: 'PronaX Benutzer' },
  'Mbyll menunë': { en: 'Close menu', de: 'Menü schließen' },
  'Hap menunë': { en: 'Open menu', de: 'Menü öffnen' },
  '● I Kyçur': { en: '● Signed In', de: '● Angemeldet' },
  'Paneli Admin': { en: 'Admin Panel', de: 'Admin-Bereich' },
  'Publiko Pronën Tënde': { en: 'Post Your Property', de: 'Immobilie inserieren' },
  'Prishtinë, Kosovë': { en: 'Prishtina, Kosovo', de: 'Pristina, Kosovo' },
  'Hiq nga favoritet': { en: 'Remove from favorites', de: 'Aus Favoriten entfernen' },
  'Ruaj te favoritet': { en: 'Save to favorites', de: 'Zu Favoriten hinzufügen' },

  // Homepage Missing Static Items & JsonLd
  'Komuna të Mbuluara': { en: 'Municipalities Covered', de: 'Abgedeckte Gemeinden' },
  'Komision për Blerësin': { en: 'Buyer Commission', de: 'Käuferprovision' },
  'Falas': { en: 'Free', de: 'Gratis' },
  'Krijo llogarinë': { en: 'Create account', de: 'Konto erstellen' },
  'Regjistrohu si shitës privat ose agjenci. Procesi zgjat 2 minuta.': {
    en: 'Register as a private seller or agency in just 2 minutes.',
    de: 'Als Privatverkäufer oder Agentur in nur 2 Minuten registrieren.',
  },
  'Plotëso formularin me foto, çmim, lokacion dhe detaje të pronës.': {
    en: 'Complete the form with photos, price, location, and property details.',
    de: 'Formular mit Fotos, Preis, Standort und Immobiliendetails ausfüllen.',
  },
  'Publikimi është 100% falas për të gjithë — pa kartelë bankare dhe pa abonime.': {
    en: 'Publishing is 100% free for everyone — no bank card and no subscriptions.',
    de: 'Das Inserieren ist für alle 100% kostenlos — ohne Bankkarte oder Abo.',
  },
  'Gjej blerësin': { en: 'Find your buyer', de: 'Käufer finden' },
  'Prona shfaqet në kërkim, hartë dhe te blerësit e interesuar pa afat skadimi.': {
    en: 'Your property appears in search, map, and buyer feeds with no expiration.',
    de: 'Ihre Immobilie erscheint unbefristet in Suche, Karte und bei Interessenten.',
  },
  'PronaX Kosovë': { en: 'PronaX Kosovo', de: 'PronaX Kosovo' },
  'PronaX | Prona që kërkon. Shtëpia që meriton.': {
    en: 'PronaX | The property you seek. The home you deserve.',
    de: 'PronaX | Die Immobilie, die du suchst. Das Zuhause, das du verdienst.',
  },
  'PronaX | Prona që kërkon. Shtëpia që meriton. — Kosovë': {
    en: 'PronaX | The property you seek. The home you deserve. — Kosovo',
    de: 'PronaX | Die Immobilie, die du suchst. Das Zuhause, das du verdienst. — Kosovo',
  },

  // Support Chat, Smart Search & Listing Helper
  'Mbështetja PronaX': { en: 'PronaX Support', de: 'PronaX Support' },
  'Shërbimi ndaj Klientit • Kosovë': { en: 'Customer Support • Kosovo', de: 'Kundenservice • Kosovo' },
  'Lidhje e sigurt • PronaX': { en: 'Secure connection • PronaX', de: 'Sichere Verbindung • PronaX' },
  'Publikimi: 100% Falas • Pa Afat Skadimi': {
    en: 'Publishing: 100% Free • No Expiration',
    de: 'Inserate: 100% Gratis • Unbefristet',
  },
  'Hap bisedën me Mbështetjen PronaX': { en: 'Open PronaX Support chat', de: 'PronaX Support-Chat öffnen' },
  'Ndërro gjuhën (SQ/EN/DE)': { en: 'Switch language (SQ/EN/DE)', de: 'Sprache wechseln (SQ/EN/DE)' },
  'Ndërro gjuhën (SQ/EN)': { en: 'Switch language (SQ/EN)', de: 'Sprache wechseln (SQ/EN)' },
  'Zgjero': { en: 'Expand', de: 'Erweitern' },
  'Minimizo': { en: 'Minimize', de: 'Minimieren' },
  'Duke kontrolluar...': { en: 'Checking...', de: 'Wird geprüft...' },
  'Shkruani pyetjen tuaj këtu...': { en: 'Type your question here...', de: 'Schreiben Sie Ihre Frage hier...' },
  'Kërkoni p.sh.: Banesë në Prishtinë nën 80,000 € ose Shtëpi me qira...': {
    en: 'Search e.g.: Apartment in Prishtina under €80,000 or House for rent...',
    de: 'Suchen z. B.: Wohnung in Prishtina unter 80.000 € oder Haus zur Miete...',
  },
  'Banesë në Pejë nën 80,000 €': { en: 'Apartment in Peja under €80,000', de: 'Wohnung in Peja unter 80.000 €' },
  'Shtëpi në Prishtinë me 3 dhoma': { en: '3-bedroom house in Prishtina', de: 'Haus in Prishtina mit 3 Zimmern' },
  'Qira në Pejë nën 300 €': { en: 'Rent in Peja under €300', de: 'Miete in Peja unter 300 €' },
  'Tokë në Prizren': { en: 'Land in Prizren', de: 'Grundstück in Prizren' },
  'Përgatit Titullin & Përshkrimin': { en: 'Prepare Title & Description', de: 'Titel & Beschreibung erstellen' },
  'Ndihmës për Përshkrimin e Shpalljes': { en: 'Listing Description Helper', de: 'Hilfe für Inseratstext' },
  'Tekst i strukturuar nga detajet tuaja — mund ta ndryshoni lirisht': {
    en: 'Structured text from your details — feel free to edit it',
    de: 'Strukturierter Text aus Ihren Angaben — frei bearbeitbar',
  },
  'Duke përgatitur tekstin sipas të dhënave të pronës...': {
    en: 'Preparing text from your property details...',
    de: 'Text wird aus Ihren Immobiliendaten erstellt...',
  },
  'Titulli i Shpalljes (Mund ta modifikoni):': {
    en: 'Listing Title (You can edit):',
    de: 'Inseratstitel (Bearbeitbar):',
  },
  'Përshkrimi i Pronës:': { en: 'Property Description:', de: 'Immobilienbeschreibung:' },
  'Vendos në Formular': { en: 'Apply to Form', de: 'In Formular übernehmen' },
  '"Vendos në Formular"': { en: '"Apply to Form"', de: '"In Formular übernehmen"' },
  'Sipërfaqja në m²': { en: 'Area in m²', de: 'Fläche in m²' },

  // Map & GPS Controls
  'Republika e Kosovës': { en: 'Republic of Kosovo', de: 'Republik Kosovo' },
  'Lokacioni Im me GPS': { en: 'My GPS Location', de: 'Mein GPS-Standort' },
  'Kthe pamjen në Kosovë (38 komuna)': {
    en: 'Reset view to Kosovo (38 municipalities)',
    de: 'Ansicht auf Kosovo zurücksetzen (38 Gemeinden)',
  },
  'Zvogëlo (-)': { en: 'Zoom out (-)', de: 'Verkleinern (-)' },
  'Pajisja juaj nuk e mbështet shërbimin GPS të vendndodhjes.': {
    en: 'Your device does not support GPS location services.',
    de: 'Ihr Gerät unterstützt keine GPS-Standortdienste.',
  },
  'Keni refuzuar lejen e vendndodhjes në shfletues.': {
    en: 'You denied location permission in your browser.',
    de: 'Sie haben die Standortberechtigung im Browser verweigert.',
  },
  'Vendndodhja GPS nuk është e disponueshme për momentin.': {
    en: 'GPS location is currently unavailable.',
    de: 'Der GPS-Standort ist derzeit nicht verfügbar.',
  },
  'Koha e kërkesës së vendndodhjes skadoi.': {
    en: 'Location request timed out.',
    de: 'Zeitüberschreitung bei der Standortanfrage.',
  },
  'Ndodhi një gabim gjatë leximit të GPS.': {
    en: 'An error occurred while reading GPS.',
    de: 'Beim Lesen des GPS ist ein Fehler aufgetreten.',
  },
  'Vendndodhja e Saktë në Google Maps *': {
    en: 'Exact Location on Google Maps *',
    de: 'Genauer Standort auf Google Maps *',
  },
  'Klikoni mbi hartë ose tërhiqni pikën jeshile te vendi i saktë i pronës.': {
    en: 'Click on the map or drag the green pin to the exact property location.',
    de: 'Klicken Sie auf die Karte oder ziehen Sie die grüne Markierung an den genauen Standort.',
  },
  'Përdor GPS': { en: 'Use GPS', de: 'GPS verwenden' },
  'Pozicioni u vendos me tërheqje.': { en: 'Position updated by dragging.', de: 'Position durch Ziehen festgelegt.' },
  'Pozicioni u vendos me klikim.': { en: 'Position updated by clicking.', de: 'Position durch Klicken festgelegt.' },
  'Pozicioni GPS u vendos.': { en: 'GPS position set.', de: 'GPS-Position festgelegt.' },
  'Nuk u gjetën koordinatat. Klikoni mbi hartë për ta vendosur pikën.': {
    en: 'Coordinates not found. Click on the map to place the pin.',
    de: 'Koordinaten nicht gefunden. Klicken Sie auf die Karte, um den Punkt zu setzen.',
  },
  'GPS nuk mbështetet në këtë shfletues.': {
    en: 'GPS is not supported in this browser.',
    de: 'GPS wird in diesem Browser nicht unterstützt.',
  },
  'Nuk u lejua qasja në GPS. Vendosni pikën me klikim në hartë.': {
    en: 'GPS access denied. Click on the map to set the pin.',
    de: 'GPS-Zugriff verweigert. Klicken Sie auf die Karte, um den Punkt zu setzen.',
  },
  'Kërko adresën ose lagjen...': { en: 'Search address or neighborhood...', de: 'Adresse oder Stadtteil suchen...' },
  'Duke ngarkuar hartën gjeografike të Kosovës...': {
    en: 'Loading interactive map of Kosovo...',
    de: 'Geografische Karte des Kosovo wird geladen...',
  },
  'Po ngarkohen të dhënat dhe rrugët për të 38 komunat': {
    en: 'Loading data and roads for all 38 municipalities',
    de: 'Daten und Straßen für alle 38 Gemeinden werden geladen',
  },
  'Shiko si Listë': { en: 'View as List', de: 'Als Liste ansehen' },
  'Shiko Detajet e Plota të Pronës': { en: 'View Full Property Details', de: 'Vollständige Details ansehen' },
  'Kërko lagjen, rrugën ose qytetin...': {
    en: 'Search neighborhood, street, or city...',
    de: 'Stadtteil, Straße oder Stadt suchen...',
  },
  'Pastro të gjithë filtrat': { en: 'Clear all filters', de: 'Alle Filter löschen' },
  'Duke kërkuar...': { en: 'Searching...', de: 'Suche läuft...' },
  'Zgjidhni një Pronë': { en: 'Select a Property', de: 'Immobilie auswählen' },
  'Zgjidhni një shënjues në hartë për të parë detajet dhe fotot e pronës.': {
    en: 'Select a marker on the map to view property details and photos.',
    de: 'Wählen Sie eine Markierung auf der Karte, um Details und Fotos anzusehen.',
  },
  'Ose ndryshoni filtrat në shiritin e mësipërm për të eksploruar komunat e Kosovës.': {
    en: 'Or adjust the filters above to explore Kosovo municipalities.',
    de: 'Oder ändern Sie oben die Filter, um die Gemeinden im Kosovo zu erkunden.',
  },

  // System Errors & 404
  'Ndodhi një gabim i papritur': { en: 'An unexpected error occurred', de: 'Ein unerwarteter Fehler ist aufgetreten' },
  'Kërkojmë ndjesë për pengesën. Ju lutem provoni ta rifreskoni faqen ose kthehuni në ballinë.': {
    en: 'We apologize for the inconvenience. Please refresh the page or return home.',
    de: 'Wir entschuldigen uns für die Unannehmlichkeit. Bitte laden Sie die Seite neu oder gehen Sie zur Startseite.',
  },
  'Provo përsëri': { en: 'Try again', de: 'Erneut versuchen' },
  'Gabim në sistem — PronaX': { en: 'System Error — PronaX', de: 'Systemfehler — PronaX' },
  'Ndodhi një gabim gjatë ngarkimit të aplikacionit. Ju lutem provoni përsëri.': {
    en: 'An error occurred while loading the application. Please try again.',
    de: 'Beim Laden der Anwendung ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.',
  },
  'Faqja ose shpallja që po kërkoni nuk ekziston më ose është zhvendosur.': {
    en: 'The page or listing you are looking for no longer exists or has moved.',
    de: 'Die gesuchte Seite oder das Inserat existiert nicht mehr oder wurde verschoben.',
  },
  'Kthehu në Ballinë': { en: 'Back to Home', de: 'Zur Startseite' },
  'Shfleto Pronat': { en: 'Browse Properties', de: 'Immobilien durchsuchen' },

  // Auth (/kycu, /regjistrohu, /fjalekalimi-harruar)
  'Kyçu tani': { en: 'Sign in now', de: 'Jetzt anmelden' },
  'Mirë se vini përsëri! Kyçje e sigurt me verifikim me dy hapa (2FA).': {
    en: 'Welcome back! Secure sign in with two-factor verification (2FA).',
    de: 'Willkommen zurück! Sichere Anmeldung mit Zwei-Faktor-Prüfung (2FA).',
  },
  'Vazhdo me Google tani': { en: 'Continue with Google now', de: 'Jetzt mit Google fortfahren' },
  'ose me email & fjalëkalim': { en: 'or with email & password', de: 'oder mit E-Mail & Passwort' },
  'Nuk keni ende llogari?': { en: "Don't have an account yet?", de: 'Noch kein Konto?' },
  'Regjistrohuni falas': { en: 'Sign up for free', de: 'Kostenlos registrieren' },
  'Verifikimi me Kod': { en: 'Code Verification', de: 'Code-Verifizierung' },
  'Kemi dërguar një kod 6-shifror në adresën:': {
    en: 'We sent a 6-digit code to:',
    de: 'Wir haben einen 6-stelligen Code gesendet an:',
  },
  'Shëno kodin 6-shifror': { en: 'Enter 6-digit code', de: '6-stelligen Code eingeben' },
  'Ridërgimi pas:': { en: 'Resend in:', de: 'Erneut senden in:' },
  'Ridërgo kodin': { en: 'Resend code', de: 'Code erneut senden' },
  'Ndrysho adresën email': { en: 'Change email address', de: 'E-Mail-Adresse ändern' },
  'Verifikim me dy hapa (2FA) me skadim 5-minutësh': {
    en: 'Two-factor verification (2FA) with 5-minute expiration',
    de: 'Zwei-Faktor-Verifizierung (2FA) mit 5-Minuten-Ablauf',
  },
  'Dështoi dërgimi i kodit. Ju lutem provoni përsëri.': {
    en: 'Failed to send code. Please try again.',
    de: 'Code konnte nicht gesendet werden. Bitte erneut versuchen.',
  },
  'Shërbimi i email-it nuk është konfiguruar ende në server. Ju lutem kyçuni me butonin "Vazhdo me Google" më lart.': {
    en: 'Email service is not configured yet on the server. Please sign in using "Continue with Google" above.',
    de: 'Der E-Mail-Dienst ist auf dem Server noch nicht eingerichtet. Bitte melden Sie sich oben mit „Mit Google fortfahren“ an.',
  },
  'Kodi është i pasaktë.': { en: 'Incorrect code.', de: 'Der Code ist falsch.' },
  'Kodi u verifikua me sukses! Po kyçeni...': {
    en: 'Code verified successfully! Signing in...',
    de: 'Code erfolgreich bestätigt! Anmeldung läuft...',
  },
  'Ndodhi një gabim gjatë verifikimit. Provoni përsëri.': {
    en: 'An error occurred during verification. Please try again.',
    de: 'Bei der Verifizierung ist ein Fehler aufgetreten. Bitte erneut versuchen.',
  },
  'Dështoi ridërgimi i kodit.': { en: 'Failed to resend code.', de: 'Erneutes Senden fehlgeschlagen.' },
  'Kodi i ri u dërgua me sukses.': { en: 'New code sent successfully.', de: 'Neuer Code erfolgreich gesendet.' },
  'Shërbimi i email-it nuk është konfiguruar në server. Ju lutem kontaktoni administratorin.': {
    en: 'Email service is not configured on the server. Please contact the administrator.',
    de: 'Der E-Mail-Dienst ist auf dem Server nicht konfiguriert. Bitte kontaktieren Sie den Administrator.',
  },
  'Ndodhi një gabim gjatë ridërgimit.': {
    en: 'An error occurred while resending.',
    de: 'Beim erneuten Senden ist ein Fehler aufgetreten.',
  },
  'Vazhdo me Verifikim': { en: 'Continue to Verification', de: 'Weiter zur Verifizierung' },
  'Konfirmo & Kyçu': { en: 'Confirm & Sign In', de: 'Bestätigen & Anmelden' },
  'Rivendos Fjalëkalimin': { en: 'Reset Password', de: 'Passwort zurücksetzen' },
  'Fjalëkalimi u ndryshua!': { en: 'Password changed!', de: 'Passwort geändert!' },
  'Fjalëkalimi për': { en: 'The password for', de: 'Das Passwort für' },
  'u rivendos me sukses. Tani mund të kyçeni me fjalëkalimin tuaj të ri.': {
    en: 'was reset successfully. You can now sign in with your new password.',
    de: 'wurde erfolgreich zurückgesetzt. Sie können sich jetzt mit Ihrem neuen Passwort anmelden.',
  },
  'Vendos Fjalëkalimin e Ri': { en: 'Set New Password', de: 'Neues Passwort festlegen' },
  'Nëse adresa ekziston, kodi 6-shifror u dërgua në:': {
    en: 'If the address exists, the 6-digit code was sent to:',
    de: 'Falls die Adresse existiert, wurde der 6-stellige Code gesendet an:',
  },
  'Shëno kodin 6-shifror nga email-i': {
    en: 'Enter the 6-digit code from the email',
    de: '6-stelligen Code aus der E-Mail eingeben',
  },
  'Fjalëkalimi i ri (min. 8 karaktere)': {
    en: 'New password (min. 8 characters)',
    de: 'Neues Passwort (min. 8 Zeichen)',
  },
  'Konfirmo fjalëkalimin e ri': { en: 'Confirm new password', de: 'Neues Passwort bestätigen' },
  "Shkruani adresën tuaj email dhe do t'ju dërgojmë një kod 6-shifror për ta rivendosur fjalëkalimin.": {
    en: 'Enter your email address and we will send you a 6-digit code to reset your password.',
    de: 'Geben Sie Ihre E-Mail-Adresse ein und wir senden Ihnen einen 6-stelligen Code zum Zurücksetzen.',
  },
  'Kthehu te faqja e kyçjes': { en: 'Back to sign in page', de: 'Zurück zur Anmeldeseite' },
  'Kodi 6-shifror skadon pas 5 minutash dhe përdoret vetëm një herë': {
    en: 'The 6-digit code expires in 5 minutes and is single-use only',
    de: 'Der 6-stellige Code läuft nach 5 Minuten ab und ist einmalig verwendbar',
  },
  'Kodi ka skaduar. Ju lutem kërkoni një kod të ri.': {
    en: 'The code has expired. Please request a new code.',
    de: 'Der Code ist abgelaufen. Bitte fordern Sie einen neuen Code an.',
  },
  'Dështoi dërgimi i kodit të rivendosjes. Provoni përsëri.': {
    en: 'Failed to send reset code. Please try again.',
    de: 'Zurücksetzungscode konnte nicht gesendet werden. Bitte erneut versuchen.',
  },
  'Kodi i ri u dërgua me sukses. Kontrolloni edhe Spam.': {
    en: 'New code sent successfully. Check Spam as well.',
    de: 'Neuer Code erfolgreich gesendet. Prüfen Sie auch den Spam-Ordner.',
  },
  'Ndodhi një gabim gjatë lidhjes me serverin. Provoni përsëri.': {
    en: 'A server connection error occurred. Please try again.',
    de: 'Ein Verbindungsfehler zum Server ist aufgetreten. Bitte erneut versuchen.',
  },
  'Ju lutem plotësoni të 6 shifrat e kodit.': {
    en: 'Please enter all 6 digits of the code.',
    de: 'Bitte geben Sie alle 6 Ziffern des Codes ein.',
  },
  'Fjalëkalimi i ri duhet të ketë të paktën 8 karaktere.': {
    en: 'New password must be at least 8 characters.',
    de: 'Das neue Passwort muss mindestens 8 Zeichen lang sein.',
  },
  'Fjalëkalimet nuk përputhen.': { en: 'Passwords do not match.', de: 'Die Passwörter stimmen nicht überein.' },
  'Dështoi rivendosja e fjalëkalimit.': {
    en: 'Password reset failed.',
    de: 'Zurücksetzen des Passworts fehlgeschlagen.',
  },
  'Ndodhi një gabim gjatë lidhjes. Provoni përsëri.': {
    en: 'A connection error occurred. Please try again.',
    de: 'Ein Verbindungsfehler ist aufgetreten. Bitte erneut versuchen.',
  },
  'Fshih fjalëkalimin': { en: 'Hide password', de: 'Passwort verbergen' },
  'Shfaq fjalëkalimin': { en: 'Show password', de: 'Passwort anzeigen' },
  'Duke ruajtur...': { en: 'Saving...', de: 'Wird gespeichert...' },
  'Ndrysho Fjalëkalimin': { en: 'Change Password', de: 'Passwort ändern' },
  'Duke dërguar kodin...': { en: 'Sending code...', de: 'Code wird gesendet...' },
  'Dërgo Kodin e Rivendosjes': { en: 'Send Reset Code', de: 'Bestätigungscode senden' },
  'Regjistrohu në PronaX': { en: 'Sign Up on PronaX', de: 'Bei PronaX registrieren' },
  'Zgjidhni llojin e llogarisë që dëshironi të hapni': {
    en: 'Choose the account type you want to open',
    de: 'Wählen Sie den gewünschten Kontotyp aus',
  },
  'Përdorues Privat': { en: 'Private User', de: 'Privatnutzer' },
  'Agjenci Patundshmërish': { en: 'Real Estate Agency', de: 'Immobilienagentur' },
  'Regjistrohu me Google': { en: 'Sign up with Google', de: 'Mit Google registrieren' },
  'ose plotëso formularin manualisht': {
    en: 'or fill in the form manually',
    de: 'oder Formular manuell ausfüllen',
  },
  'Llogaritë e agjencive kalojnë nëpër verifikim manual të licencës ARBK. Procesi zgjat 24–48 orë pune.': {
    en: 'Agency accounts undergo manual business license verification within 24–48 business hours.',
    de: 'Agenturkonten durchlaufen innerhalb von 24–48 Stunden eine manuelle Lizenzprüfung.',
  },
  'Të dhënat personale': { en: 'Personal Details', de: 'Persönliche Daten' },
  'Emri': { en: 'First Name', de: 'Vorname' },
  'Mbiemri': { en: 'Last Name', de: 'Nachname' },
  'Telefoni': { en: 'Phone', de: 'Telefon' },
  'Të dhënat e agjencisë': { en: 'Agency Details', de: 'Agenturdaten' },
  'Emri i Agjencisë': { en: 'Agency Name', de: 'Agenturname' },
  'Numri i Licencës ARBK': { en: 'ARBK License Number', de: 'Gewerbenummer (ARBK)' },
  'Komuna e Zyrës': { en: 'Office Municipality', de: 'Gemeinde des Büros' },
  'Adresa e Zyrës': { en: 'Office Address', de: 'Büroadresse' },
  'Siguria e llogarisë': { en: 'Account Security', de: 'Kontosicherheit' },
  'Konfirmo Fjalëkalimin': { en: 'Confirm Password', de: 'Passwort bestätigen' },
  'Kushtet e Shërbimit': { en: 'Terms of Service', de: 'Nutzungsbedingungen' },
  'Politikën e Privatësisë': { en: 'Privacy Policy', de: 'Datenschutzerklärung' },
  'Keni tashmë llogari?': { en: 'Already have an account?', de: 'Bereits ein Konto?' },
  'Kyçuni këtu': { en: 'Sign in here', de: 'Hier anmelden' },
  'Të dhënat enkriptohen me SSL dhe mbrohen sipas ligjit të Kosovës për mbrojtjen e të dhënave': {
    en: 'Data is SSL encrypted and protected under Kosovo data protection law',
    de: 'Daten sind SSL-verschlüsselt und nach dem Datenschutzgesetz geschützt',
  },
  'p.sh. Prishtinë': { en: 'e.g. Prishtina', de: 'z. B. Pristina' },
  'p.sh. Rr. Dëshmorët e Kombit, Nr. 45, Prishtinë': {
    en: 'e.g. Deshmoret e Kombit St., No. 45, Prishtina',
    de: 'z. B. Str. Deshmoret e Kombit Nr. 45, Pristina',
  },
  'Përsërit fjalëkalimin': { en: 'Repeat password', de: 'Passwort wiederholen' },
  'Emri është i detyrueshëm.': { en: 'First name is required.', de: 'Vorname ist erforderlich.' },
  'Mbiemri është i detyrueshëm.': { en: 'Last name is required.', de: 'Nachname ist erforderlich.' },
  'Adresa email nuk është e vlefshme.': { en: 'Invalid email address.', de: 'Ungültige E-Mail-Adresse.' },
  'Numri i telefonit është i detyrueshëm.': { en: 'Phone number is required.', de: 'Telefonnummer ist erforderlich.' },
  'Emri i agjencisë është i detyrueshëm.': { en: 'Agency name is required.', de: 'Agenturname ist erforderlich.' },
  'Numri i licencës ARBK është i detyrueshëm.': {
    en: 'ARBK license number is required.',
    de: 'Lizenznummer ist erforderlich.',
  },
  'Adresa e zyrës është e detyrueshme.': { en: 'Office address is required.', de: 'Büroadresse ist erforderlich.' },
  'Duhet të pranoni kushtet e shërbimit.': {
    en: 'You must accept the terms of service.',
    de: 'Sie müssen den Nutzungsbedingungen zustimmen.',
  },
  'Dështoi regjistrimi. Ju lutem provoni përsëri.': {
    en: 'Registration failed. Please try again.',
    de: 'Registrierung fehlgeschlagen. Bitte erneut versuchen.',
  },
  'Ndodhi një gabim gjatë regjistrimit.': {
    en: 'An error occurred during registration.',
    de: 'Bei der Registrierung ist ein Fehler aufgetreten.',
  },
  'Llogaria u krijua!': { en: 'Account created!', de: 'Konto erstellt!' },
  "Kërkesa juaj për regjistrim si agjenci u dërgua me sukses. Ekipi i PronaX do të verifikojë licencën tuaj ARBK dhe do t'ju njoftojë brenda 24–48 orëve.": {
    en: 'Your agency registration request was submitted. The PronaX team will verify your license and notify you within 24–48 hours.',
    de: 'Ihre Agentur-Registrierung wurde gesendet. Das PronaX-Team prüft Ihre Lizenz und benachrichtigt Sie innerhalb von 24–48 Stunden.',
  },
  'Llogaria juaj u krijua me sukses. Tani mund të kyçeni në PronaX.': {
    en: 'Your account was created successfully. You can now sign in to PronaX.',
    de: 'Ihr Konto wurde erfolgreich erstellt. Sie können sich jetzt anmelden.',
  },
  'Shumë i shkurtër': { en: 'Too short', de: 'Zu kurz' },
  'I dobët': { en: 'Weak', de: 'Schwach' },
  'I mirë': { en: 'Good', de: 'Gut' },
  'I fortë': { en: 'Strong', de: 'Stark' },
  'Duke krijuar llogarinë...': { en: 'Creating account...', de: 'Konto wird erstellt...' },
  'Regjistro Agjencinë': { en: 'Register Agency', de: 'Agentur registrieren' },
  'Krijo Llogarinë': { en: 'Create Account', de: 'Konto erstellen' },

  // Search (/prona), Property Detail (/prona/[id]), Compare, Calculator
  'Shpalljet e Pronave në Kosovë': { en: 'Property Listings in Kosovo', de: 'Immobilieninserate im Kosovo' },
  'Shfleto banesa, shtëpi, troje dhe lokale afariste në shitje ose me qira në të gjitha 38 komunat e Kosovës.': {
    en: 'Browse apartments, houses, land, and commercial spaces for sale or rent across all 38 Kosovo municipalities.',
    de: 'Durchsuchen Sie Wohnungen, Häuser, Grundstücke und Gewerbeflächen in allen 38 Gemeinden des Kosovo.',
  },
  'Duke ngarkuar kërkimin...': { en: 'Loading search...', de: 'Suche wird geladen...' },
  'Pamja Rrjetë': { en: 'Grid View', de: 'Rasteransicht' },
  'Pamja Listë': { en: 'List View', de: 'Listenansicht' },
  'Pamja Hartë': { en: 'Map View', de: 'Kartenansicht' },
  'Hap pronën': { en: 'Open property', de: 'Immobilie öffnen' },
  'Duke ngarkuar hartën...': { en: 'Loading map...', de: 'Karte wird geladen...' },
  'Duke ngarkuar pronën...': { en: 'Loading property...', de: 'Immobilie wird geladen...' },
  'Prona nuk u gjet': { en: 'Property not found', de: 'Immobilie nicht gefunden' },
  'Prona nuk është e disponueshme': { en: 'Property unavailable', de: 'Immobilie nicht verfügbar' },
  'Kjo shpallje nuk është aktive ose nuk ekziston në PronaX Kosovë.': {
    en: 'This listing is inactive or does not exist on PronaX Kosovo.',
    de: 'Dieses Inserat ist nicht aktiv oder existiert nicht bei PronaX.',
  },
  'Kjo pronë nuk ekziston ose ka qenë e hequr.': {
    en: 'This property does not exist or has been removed.',
    de: 'Diese Immobilie existiert nicht oder wurde entfernt.',
  },
  '← Kthehu te Prona': { en: '← Back to Properties', de: '← Zurück zu Immobilien' },
  'Raportoni Pronën': { en: 'Report Listing', de: 'Inserat melden' },
  'Raporti u dërgua. Faleminderit!': { en: 'Report submitted. Thank you!', de: 'Meldung gesendet. Vielen Dank!' },
  'Pronë e rreme / skamuese': { en: 'Fake / scam listing', de: 'Gefälschtes / betrügerisches Inserat' },
  'Pronë e dubluar': { en: 'Duplicate listing', de: 'Doppeltes Inserat' },
  'Çmim i gabuar': { en: 'Incorrect price', de: 'Falscher Preis' },
  'Prona tashmë është shitur': { en: 'Property already sold', de: 'Immobilie bereits verkauft' },
  'Arsye tjetër': { en: 'Other reason', de: 'Sonstiger Grund' },
  'Dërgo Raportin': { en: 'Submit Report', de: 'Meldung absenden' },
  'Prona të Ngjashme': { en: 'Similar Properties', de: 'Ähnliche Immobilien' },
  'Mesazhi u dërgua!': { en: 'Message sent!', de: 'Nachricht gesendet!' },
  "Shitësi do t'ju kontaktojë së shpejti.": {
    en: 'The seller will contact you soon.',
    de: 'Der Verkäufer wird Sie bald kontaktieren.',
  },
  'Dërgo Mesazhin': { en: 'Send Message', de: 'Nachricht senden' },
  'Duke dërguar...': { en: 'Sending...', de: 'Wird gesendet...' },
  'Dështoi dërgimi i mesazhit.': { en: 'Failed to send message.', de: 'Nachricht konnte nicht gesendet werden.' },
  'Ndodhi një gabim gjatë dërgimit.': { en: 'An error occurred while sending.', de: 'Beim Senden ist ein Fehler aufgetreten.' },
  'Shfletuesi juaj nuk mbështet luajtjen e videos.': {
    en: 'Your browser does not support video playback.',
    de: 'Ihr Browser unterstützt keine Videowiedergabe.',
  },
  'Video Prezantimi i Pronës': { en: 'Property Video Presentation', de: 'Video-Präsentation der Immobilie' },
  'Vegla e Krahasimit Krah për Krah': { en: 'Side-by-Side Comparison Tool', de: 'Direktvergleich-Werkzeug' },
  'Shto Pronë Tjetër': { en: 'Add Another Property', de: 'Weitere Immobilie hinzufügen' },
  'Pastro Të Gjitha': { en: 'Clear All', de: 'Alle leeren' },
  'Hiq nga krahasimi': { en: 'Remove from comparison', de: 'Aus Vergleich entfernen' },
  'Krahaso çmimin, sipërfaqen, lokacionin dhe karakteristikat e pronave të përzgjedhura krah për krah.': {
    en: 'Compare price, area, location, and features of selected properties side by side.',
    de: 'Vergleichen Sie Preis, Fläche, Lage und Merkmale ausgewählter Immobilien direkt.',
  },
  'Llogarit këstin mujor të kredisë për blerjen e banesës ose shtëpisë në Kosovë me kalkulatorin e PronaX.': {
    en: 'Calculate your monthly mortgage payment for buying an apartment or house in Kosovo with the PronaX calculator.',
    de: 'Berechnen Sie die monatliche Kreditrate für den Kauf einer Wohnung oder eines Hauses im Kosovo.',
  },
  'Mesatarja në Kosovë (~4.0% - 4.5%)': { en: 'Kosovo Average (~4.0% - 4.5%)', de: 'Kosovo-Durchschnitt (~4,0% - 4,5%)' },
  'Normat e interesit në bankat e Kosovës (ProCredit, NLB, TEB, Raiffeisen, BKT) variojnë zakonisht nga 3.8% deri në 4.9% efektive varësisht nga të ardhurat dhe kolaterali.': {
    en: 'Interest rates at Kosovo banks (ProCredit, NLB, TEB, Raiffeisen, BKT) typically range from 3.8% to 4.9% effective depending on income and collateral.',
    de: 'Die Zinssätze bei Banken im Kosovo (ProCredit, NLB, TEB, Raiffeisen, BKT) liegen meist zwischen 3,8% und 4,9% effektiv.',
  },
  'Shuma e Kredisë (Kryegjëja):': { en: 'Loan Amount (Principal):', de: 'Kreditbetrag (Darlehenssumme):' },
  'Shfleto Pronat në Shitje': { en: 'Browse Properties for Sale', de: 'Kaufimmobilien ansehen' },
  'Rregulli i artë i financave personale rekomandon që kësti mujor i kredisë të mos i tejkalojë': {
    en: 'The golden rule of personal finance recommends that the monthly mortgage payment does not exceed',
    de: 'Die goldene Regel empfiehlt, dass die monatliche Kreditrate nicht überschreitet',
  },
  'të të ardhurave neto mujore të familjes.': {
    en: 'of your monthly net household income.',
    de: 'Ihres monatlichen Netto-Haushaltseinkommens.',
  },

  // Payments Info & Fallbacks (/pagesa/*)
  'Publikimi është 100% Falas!': { en: 'Publishing is 100% Free!', de: 'Inserieren ist 100% kostenlos!' },
  'Në PronaX nuk ka më pagesa me kartelë, abonime apo datë skadimi. Shpalljet publikohen falas dhe qëndrojnë aktive përgjithmonë.': {
    en: 'PronaX no longer has card payments, subscriptions, or expiration dates. Listings are published free and stay active indefinitely.',
    de: 'Bei PronaX gibt es keine Kartenzahlungen, Abos oder Ablaufdaten. Inserate sind dauerhaft kostenlos aktiv.',
  },
  'Shiko Pronën': { en: 'View Property', de: 'Immobilie ansehen' },
  'Transaksioni u Anulua ose Dështoi': { en: 'Transaction Cancelled or Failed', de: 'Transaktion abgebrochen oder fehlgeschlagen' },
  'Nuk është kryer asnjë zbritje nga kartela juaj. Prona juaj mbetet e ruajtur në mënyrë të sigurt në gjendje të gatshme (Në Pritje të Pagesës).': {
    en: 'No charge was made to your card. Your property remains safely saved.',
    de: 'Ihre Karte wurde nicht belastet. Ihre Immobilie bleibt sicher gespeichert.',
  },
  'Arsyet e mundshme të dështimit:': { en: 'Possible reasons:', de: 'Mögliche Gründe:' },
  'Anulim vullnetar nga përdoruesi para përfundimit.': { en: 'Cancelled by user before completion.', de: 'Vor Abschluss vom Nutzer abgebrochen.' },
  'Mungesë fondesh ose kufizim i pagesave online nga banka emituese.': {
    en: 'Insufficient funds or online payment restriction by issuing bank.',
    de: 'Unzureichende Deckung oder Sperre für Online-Zahlungen.',
  },
  'Mosplotësim i kodit të sigurisë 3D Secure (SMS OTP).': {
    en: 'Missing 3D Secure verification code (SMS OTP).',
    de: 'Fehlender 3D-Secure-Sicherheitscode (SMS-OTP).',
  },
  'Provo Përsëri Pagesën': { en: 'Retry Payment', de: 'Zahlung wiederholen' },
  'Duke verifikuar pagesën me serverin...': { en: 'Verifying with server...', de: 'Wird mit Server überprüft...' },
  'Po kontrollojmë nënshkrimin digjital dhe të dhënat e transaksionit.': {
    en: 'Checking digital signature and transaction details.',
    de: 'Digitale Signatur und Transaktionsdaten werden geprüft.',
  },
  'Pagesë e Verifikuar me Sukses': { en: 'Successfully Verified', de: 'Erfolgreich bestätigt' },
  'Faleminderit! Prona juaj u aktivizua.': { en: 'Thank you! Your property is now active.', de: 'Vielen Dank! Ihre Immobilie ist aktiv.' },
  'Statusi i Pronës:': { en: 'Property Status:', de: 'Immobilienstatus:' },
  'Dëshmia e Faturës Digjitale': { en: 'Digital Receipt', de: 'Digitaler Beleg' },
  'Printo Faturën': { en: 'Print Receipt', de: 'Beleg drucken' },
  'Referenca e Pagesës:': { en: 'Payment Reference:', de: 'Zahlungsreferenz:' },
  'ID e Transaksionit të Ofruesit:': { en: 'Provider Transaction ID:', de: 'Transaktions-ID:' },
  'Ofruesi i Pagesës:': { en: 'Payment Provider:', de: 'Zahlungsanbieter:' },
  'Data e Aktivizimit:': { en: 'Activation Date:', de: 'Aktivierungsdatum:' },
  'Data e Skadimit:': { en: 'Expiration Date:', de: 'Ablaufdatum:' },
  'Shiko Historikun e Pagesave': { en: 'View Payment History', de: 'Zahlungsverlauf ansehen' },
  'Duke ngarkuar dëshminë e pagesës...': { en: 'Loading receipt...', de: 'Beleg wird geladen...' },
  'Referenca e Porosisë:': { en: 'Order Reference:', de: 'Bestellreferenz:' },
  'Qëllimi:': { en: 'Purpose:', de: 'Zweck:' },
  'NUMRI I KARTELËS': { en: 'CARD NUMBER', de: 'KARTENNUMMER' },
  'Simulo Refuzim / Kartelë të Dështuar': { en: 'Simulate Failed Card', de: 'Fehlgeschlagene Karte simulieren' },
  'Anulo dhe Kthehu te PronaX': { en: 'Cancel and Return to PronaX', de: 'Abbrechen und zurück zu PronaX' },
  'Testim i arkitekturës së pagesave pa ngarkim real financiar.': {
    en: 'Testing payment flow without any real charge.',
    de: 'Test der Zahlungsarchitektur ohne echte Belastung.',
  },
  'Në Shqyrtim nga Moderatori (Siguri)': { en: 'Under Moderator Review (Security)', de: 'In Moderatorenprüfung' },
  'E Publikuar dhe Aktive': { en: 'Published & Active', de: 'Veröffentlicht & Aktiv' },

  // Publish Wizard (/publiko)
  'Publiko Pronë': { en: 'Post Property', de: 'Immobilie inserieren' },
  'Kërkohet Llogari e Verifikuar': { en: 'Verified Account Required', de: 'Verifiziertes Konto erforderlich' },
  'Publikoni Pronën Tuaj': { en: 'Publish Your Property', de: 'Veröffentlichen Sie Ihre Immobilie' },
  'Për të publikuar një shpallje në PronaX dhe për të menaxhuar njoftimet nga blerësit, ju lutem kyçuni në llogarinë tuaj ose regjistrohuni falas brenda 1 minute.': {
    en: 'To post a listing on PronaX and manage buyer inquiries, please sign in or register for free in 1 minute.',
    de: 'Um ein Inserat auf PronaX zu veröffentlichen und Anfragen zu verwalten, melden Sie sich an oder registrieren Sie sich kostenlos in 1 Minute.',
  },
  'Kyçu në Llogari': { en: 'Sign In to Account', de: 'Im Konto anmelden' },
  'Nuk keni llogari? Regjistrohu Falas': {
    en: "Don't have an account? Sign Up Free",
    de: 'Noch kein Konto? Gratis registrieren',
  },
  '100% Falas • Pa Afat Skadimi': { en: '100% Free • No Expiration', de: '100% Gratis • Ohne Ablaufdatum' },
  'Hapi 1: Zgjidhni Qëllimin e Pronës': { en: 'Step 1: Choose Property Purpose', de: 'Schritt 1: Zweck wählen' },
  'Hapi 2: Zgjidhni Kategorinë e Pronës': { en: 'Step 2: Choose Property Category', de: 'Schritt 2: Immobilienart wählen' },
  'Hapi 3: Informacionet Bazë & Vendndodhja në Kosovë': {
    en: 'Step 3: Basic Info & Location in Kosovo',
    de: 'Schritt 3: Basisdaten & Standort im Kosovo',
  },
  'Hapi 4: Specifikat dhe Detajet e Pronës': { en: 'Step 4: Property Specifications & Details', de: 'Schritt 4: Details & Ausstattung' },
  'Hapi 5: Fotografitë dhe Mediat (1–30 Foto)': {
    en: 'Step 5: Photos & Media (1–30 Photos)',
    de: 'Schritt 5: Fotos & Medien (1–30 Fotos)',
  },
  'Hapi 6: Informacionet e Shitësit': { en: 'Step 6: Seller Information', de: 'Schritt 6: Anbieterangaben' },
  'Hapi 7: Pamja Paraprake e Shpalljes': { en: 'Step 7: Listing Preview', de: 'Schritt 7: Inseratsvorschau' },
  'Hapi 8: Konfirmimi & Publikimi Falas': { en: 'Step 8: Confirmation & Free Publishing', de: 'Schritt 8: Bestätigung & Gratis-Veröffentlichung' },
  'A dëshironi ta shisni apo ta lëshoni me qira këtë pronë?': {
    en: 'Do you want to sell or rent out this property?',
    de: 'Möchten Sie diese Immobilie verkaufen oder vermieten?',
  },
  'Për prona që ofrohen për shitblerje të plotë.': {
    en: 'For properties offered for full purchase.',
    de: 'Für Immobilien zum vollständigen Kauf.',
  },
  'Për qiradhënie mujore ose afatgjatë.': {
    en: 'For monthly or long-term rental.',
    de: 'Für monatliche oder langfristige Miete.',
  },
  'Përzgjidhni llojin e saktë të patundshmërisë:': {
    en: 'Select the exact property category:',
    de: 'Wählen Sie die genaue Immobilienart:',
  },
  'Ndihmë me tekstin e shpalljes': { en: 'Help with listing text', de: 'Hilfe beim Inseratstext' },
  'Krijoni shpejt një titull dhe përshkrim të qartë bazuar në të dhënat e pronës.': {
    en: 'Quickly generate a clear title and description from your property details.',
    de: 'Erstellen Sie schnell einen klaren Titel und eine Beschreibung aus Ihren Angaben.',
  },
  'Titulli i Pronës': { en: 'Property Title', de: 'Titel der Immobilie' },
  'psh. Banesë luksoze me 2 dhoma në Bregun e Diellit': {
    en: 'e.g. Modern 2-bedroom apartment in Bregu i Diellit',
    de: 'z. B. Moderne 2-Zimmer-Wohnung in Bregu i Diellit',
  },
  'Çmimi në Euro (€) *': { en: 'Price in Euro (€) *', de: 'Preis in Euro (€) *' },
  'Sipërfaqja në m² *': { en: 'Area in m² *', de: 'Fläche in m² *' },
  'Komuna (Republika e Kosovës) *': { en: 'Municipality (Kosovo) *', de: 'Gemeinde (Kosovo) *' },
  'Shkruani lagjen ose fshatin (p.sh. Bregu i Diellit, Vitomiricë)...': {
    en: 'Enter neighborhood or village (e.g. Dardania, Bregu i Diellit)...',
    de: 'Stadtteil oder Dorf eingeben (z. B. Dardania, Bregu i Diellit)...',
  },
  'Rruga / Adresa e Përafërt': { en: 'Street / Approximate Address', de: 'Straße / Ungefähre Adresse' },
  'Përshkrimi i Detajuar': { en: 'Detailed Description', de: 'Ausführliche Beschreibung' },
  'Shpjegoni orientimin, organizimin e brendshëm, afërsinë me shkollat, transportin publik etj.': {
    en: 'Describe orientation, layout, nearby schools, public transport, etc.',
    de: 'Beschreiben Sie Ausrichtung, Grundriss, Schulen, Nahverkehr usw.',
  },
  'Përshkrimi i pronës...': { en: 'Property description...', de: 'Beschreibung der Immobilie...' },
  'Plotësisht e mobiluar': { en: 'Fully furnished', de: 'Voll möbliert' },
  'Pjesërisht e mobiluar': { en: 'Partially furnished', de: 'Teilweise möbliert' },
  'Pompë Termike': { en: 'Heat Pump', de: 'Wärmepumpe' },
  'Parking / Garazh': { en: 'Parking / Garage', de: 'Parkplatz / Garage' },
  'Kategoria e Tokës': { en: 'Land Category', de: 'Grundstückskategorie' },
  'Ndërtimore': { en: 'Construction / Building', de: 'Bauland' },
  'Bujqësore': { en: 'Agricultural', de: 'Landwirtschaftlich' },
  'Leje Ndërtimi': { en: 'Building Permit', de: 'Baugenehmigung' },
  'Qasje në Rrugë Asfalti': { en: 'Paved Road Access', de: 'Zugang über Asphaltstraße' },
  'Ujë & Rrymë në Vend': { en: 'Water & Electricity On-Site', de: 'Wasser & Strom vorhanden' },
  'Qëllimi i Përdorimit': { en: 'Intended Use', de: 'Verwendungszweck' },
  'psh. Zyra, Klinikë, Bankë, Restorant': {
    en: 'e.g. Office, Clinic, Bank, Restaurant',
    de: 'z. B. Büro, Klinik, Bank, Restaurant',
  },
  'Zyre / Administratë': { en: 'Office / Administration', de: 'Büro / Verwaltung' },
  'Numri i Hapësirave / Zyrave': { en: 'Number of Rooms / Offices', de: 'Anzahl Räume / Büros' },
  'Fotografitë e Pronës (1 deri 30 Foto)': { en: 'Property Photos (1 to 30 Photos)', de: 'Immobilienfotos (1 bis 30 Fotos)' },
  'Zgjidhni foto reale nga kompjuteri ose galeria e telefonit. Formatet: JPG, PNG, WEBP (deri 10 MB për foto).': {
    en: 'Choose real photos from your computer or phone gallery. Formats: JPG, PNG, WEBP (up to 10 MB per photo).',
    de: 'Wählen Sie echte Fotos aus. Formate: JPG, PNG, WEBP (bis zu 10 MB pro Foto).',
  },
  'Shto Foto nga Pajisja': { en: 'Add Photos from Device', de: 'Fotos vom Gerät hinzufügen' },
  'Fotografi të zgjedhura:': { en: 'Selected photos:', de: 'Ausgewählte Fotos:' },
  'Vendos si foto kryesore': { en: 'Set as cover photo', de: 'Als Titelbild festlegen' },
  'Së paku 1 foto kërkohet për publikim': {
    en: 'At least 1 photo is required to publish',
    de: 'Mindestens 1 Foto erforderlich',
  },
  'Video e Pronës (Opsionale)': { en: 'Property Video (Optional)', de: 'Immobilienvideo (Optional)' },
  'Mund të ngarkoni një video drejtpërdrejt nga pajisja ose të vendosni një lidhje nga YouTube/Vimeo.': {
    en: 'Upload a video directly from your device or paste a YouTube/Vimeo link.',
    de: 'Video direkt hochladen oder einen YouTube-/Vimeo-Link einfügen.',
  },
  'Ngarko Video nga Pajisja (MP4, WEBM)': { en: 'Upload Video from Device (MP4, WEBM)', de: 'Video hochladen (MP4, WEBM)' },
  'Duke ngarkuar videon në server...': { en: 'Uploading video to server...', de: 'Video wird hochgeladen...' },
  'Ju lutem prisni derisa ngarkimi të përfundojë': {
    en: 'Please wait until the upload finishes',
    de: 'Bitte warten Sie, bis der Upload abgeschlossen ist',
  },
  'Video u ruajt dhe do të shfaqet publikisht pas publikimit': {
    en: 'Video saved and will display publicly once published',
    de: 'Video gespeichert und wird nach Veröffentlichung angezeigt',
  },
  'Zgjidh Video nga Skedarët / Galeria': { en: 'Select Video from Files / Gallery', de: 'Video auswählen' },
  'Ose Vendosni Link të Videos (YouTube / Vimeo)': {
    en: 'Or Paste Video Link (YouTube / Vimeo)',
    de: 'Oder Video-Link einfügen (YouTube / Vimeo)',
  },
  'Shitës Privat (Pronar)': { en: 'Private Seller (Owner)', de: 'Privatverkäufer (Eigentümer)' },
  'Agjenci e Patundshmërive': { en: 'Real Estate Agency', de: 'Immobilienagentur' },
  'Emri i Agjencisë *': { en: 'Agency Name *', de: 'Agenturname *' },
  'Emri dhe Mbiemri i Kontaktit *': { en: 'Contact Full Name *', de: 'Name des Ansprechpartners *' },
  'Email Adresa për Njoftime *': { en: 'Notification Email Address *', de: 'Benachrichtigungs-E-Mail *' },
  'Ky numër telefoni ka WhatsApp aktiv për kontakte të shpejta': {
    en: 'This phone number has active WhatsApp for quick inquiries',
    de: 'Diese Nummer hat WhatsApp für schnelle Anfragen aktiviert',
  },
  "Fshih numrin e telefonit publikisht (blerësit do t'ju kontaktojnë vetëm me mesazh të brendshëm)": {
    en: 'Hide phone number publicly (buyers can contact you via internal message only)',
    de: 'Telefonnummer verbergen (Käufer kontaktieren Sie nur per Nachricht)',
  },
  'Kjo është pamja e saktë se si do të duket prona juaj publikisht në PronaX pas aktivizimit.': {
    en: 'This is exactly how your property will appear publicly on PronaX once active.',
    de: 'Genau so wird Ihre Immobilie öffentlich auf PronaX angezeigt.',
  },
  'Ende pa fotografi të zgjedhur': { en: 'No photos selected yet', de: 'Noch keine Fotos ausgewählt' },
  'Gati për Publikim Falas!': { en: 'Ready to Publish for Free!', de: 'Bereit für Gratis-Veröffentlichung!' },
  'Publikimi i pronave në PronaX është': { en: 'Publishing properties on PronaX is', de: 'Das Inserieren auf PronaX ist' },
  '100% falas për të gjithë': { en: '100% free for everyone', de: 'für alle 100% kostenlos' },
  '— pa abonime, pa kartelë bankare dhe pa datë skadimi.': {
    en: '— no subscriptions, no bank card, and no expiration date.',
    de: '— ohne Abo, ohne Bankkarte und ohne Ablaufdatum.',
  },
  'PUBLIKIM FALAS': { en: 'FREE LISTING', de: 'GRATIS-INSERAT' },
  '/ përgjithmonë': { en: '/ forever', de: '/ unbefristet' },
  'Publikim i menjëhershëm pa pagesë dhe pa limit shpalljesh': {
    en: 'Instant free publishing with unlimited listings',
    de: 'Sofortige kostenlose Veröffentlichung ohne Limit',
  },
  'Shpallja nuk skadon — qëndron aktive derisa ta fshini ju': {
    en: 'Listing never expires — stays active until you remove it',
    de: 'Das Inserat läuft nicht ab — bleibt aktiv, bis Sie es löschen',
  },
  'Shfaqje e menjëhershme në katalog dhe në hartën interaktive': {
    en: 'Immediate appearance in catalog and interactive map',
    de: 'Sofortige Anzeige im Katalog und auf der interaktiven Karte',
  },
  'Njoftime me email dhe në faqe kur dikush interesohet': {
    en: 'Email and on-site notifications when someone inquires',
    de: 'E-Mail- und Plattform-Benachrichtigungen bei Anfragen',
  },
  'Publiko Pronën Falas Tani': { en: 'Publish Property Free Now', de: 'Immobilie jetzt gratis inserieren' },
  'Keni arritur numrin maksimal prej 30 fotografive.': {
    en: 'You have reached the maximum of 30 photos.',
    de: 'Maximale Anzahl von 30 Fotos erreicht.',
  },
  'Video është më e madhe se 50 MB. Ju lutem ngarkoni një video më të vogël ose përdorni lidhje YouTube/Vimeo.': {
    en: 'Video exceeds 50 MB. Upload a smaller video or use a YouTube/Vimeo link.',
    de: 'Video ist größer als 50 MB. Kleineres Video laden oder YouTube/Vimeo nutzen.',
  },
  'Dështoi përgatitja e ngarkimit të videos.': { en: 'Failed to initialize video upload.', de: 'Video-Upload-Vorbereitung fehlgeschlagen.' },
  'Ngarkimi në Supabase Storage dështoi.': { en: 'Storage upload failed.', de: 'Upload fehlgeschlagen.' },
  'Dështoi ngarkimi lokal i videos.': { en: 'Local video upload failed.', de: 'Lokaler Video-Upload fehlgeschlagen.' },
  'Dështoi leximi i videos.': { en: 'Failed to read video.', de: 'Video konnte nicht gelesen werden.' },
  'Për video mbi 2.5 MB pa storage aktiv, ju lutem përdorni link të YouTube/Vimeo.': {
    en: 'For videos over 2.5 MB, please use a YouTube/Vimeo link.',
    de: 'Für Videos über 2,5 MB nutzen Sie bitte einen YouTube-/Vimeo-Link.',
  },
  'Ngarkimi i videos dështoi.': { en: 'Video upload failed.', de: 'Video-Upload fehlgeschlagen.' },
  'Ju lutem vendosni titullin e pronës.': { en: 'Please enter the property title.', de: 'Bitte geben Sie den Immobilientitel ein.' },
  'Ju lutem vendosni një çmim të vlefshëm në Euro.': {
    en: 'Please enter a valid price in Euro.',
    de: 'Bitte geben Sie einen gültigen Preis in Euro ein.',
  },
  'Ju lutem vendosni sipërfaqen në m².': { en: 'Please enter the area in m².', de: 'Bitte geben Sie die Fläche in m² ein.' },
  'Ju lutem shkruani vendbanimin ose lagjen.': {
    en: 'Please enter the neighborhood or settlement.',
    de: 'Bitte geben Sie den Stadtteil oder Ort ein.',
  },
  'Ju lutem prisni derisa videoja të përfundojë ngarkimin.': {
    en: 'Please wait for the video upload to finish.',
    de: 'Bitte warten Sie, bis das Video hochgeladen ist.',
  },
  'Ju lutem ngarkoni të paktën 1 fotografi të pronës.': {
    en: 'Please upload at least 1 property photo.',
    de: 'Bitte laden Sie mindestens 1 Foto hoch.',
  },
  'Ju lutem plotësoni emrin e shitësit.': { en: 'Please enter the seller name.', de: 'Bitte geben Sie den Anbieternamen ein.' },
  'Ju lutem plotësoni numrin e telefonit për kontakt.': {
    en: 'Please enter a contact phone number.',
    de: 'Bitte geben Sie eine Kontakttelefonnummer ein.',
  },
  'Duhet të jeni i kyçur në llogari për të publikuar shpalljen. Ju lutem kyçuni së pari.': {
    en: 'You must be signed in to publish a listing. Please sign in first.',
    de: 'Sie müssen angemeldet sein, um zu veröffentlichen. Bitte melden Sie sich zuerst an.',
  },
  'Ju lutem vendosni titullin e pronës në Hapin 3.': { en: 'Please enter the property title in Step 3.', de: 'Bitte Titel in Schritt 3 eingeben.' },
  'Ju lutem vendosni një çmim të vlefshëm në Hapin 3.': { en: 'Please enter a valid price in Step 3.', de: 'Bitte gültigen Preis in Schritt 3 eingeben.' },
  'Ju lutem zgjidhni komunën në Hapin 3.': { en: 'Please select the municipality in Step 3.', de: 'Bitte Gemeinde in Schritt 3 wählen.' },
  'Dështoi ruajtja e pronës.': { en: 'Failed to save property.', de: 'Immobilie konnte nicht gespeichert werden.' },

  // Dashboard (/dashboard/*)
  'Menaxhimi i Pronave të Mia': { en: 'My Properties Management', de: 'Meine Immobilien verwalten' },
  'Menaxhoni shpalljet tuaja të publikuara. Të gjitha pronat publikohen falas dhe nuk kanë datë skadimi.': {
    en: 'Manage your published listings. All properties are published free and have no expiration date.',
    de: 'Verwalten Sie Ihre Inserate. Alle Immobilien sind kostenlos und ohne Ablaufdatum.',
  },
  'Publiko Pronë të Re': { en: 'Post New Property', de: 'Neue Immobilie inserieren' },
  'Aktive (Publikuara)': { en: 'Active (Published)', de: 'Aktiv (Veröffentlicht)' },
  'Të dukshme në hartë & kërkim • Pa afat skadimi': {
    en: 'Visible on map & search • No expiration date',
    de: 'Sichtbar auf Karte & Suche • Ohne Ablaufdatum',
  },
  'Gjithsej Prona': { en: 'Total Properties', de: 'Immobilien gesamt' },
  'Publikim 100% falas dhe i pakufizuar': {
    en: '100% free and unlimited publishing',
    de: '100% kostenlos und unbegrenzt inserieren',
  },
  'Të Gjitha Pronat': { en: 'All Properties', de: 'Alle Immobilien' },
  'Aktive': { en: 'Active', de: 'Aktiv' },
  'Nuk u gjet asnjë pronë në këtë kategori': {
    en: 'No properties found in this category',
    de: 'Keine Immobilien in dieser Kategorie gefunden',
  },
  'Zgjidhni një tab tjetër ose publikoni një pronë të re.': {
    en: 'Choose another tab or publish a new listing.',
    de: 'Wählen Sie einen anderen Tab oder erstellen Sie ein neues Inserat.',
  },
  'Fshi pronën': { en: 'Delete property', de: 'Immobilie löschen' },
  'Duke fshirë...': { en: 'Deleting...', de: 'Wird gelöscht...' },
  'Nuk ka të dhëna rinovimi të mëparshëm.': { en: 'No previous renewal history.', de: 'Kein früherer Verlängerungsverlauf.' },
  'Data e ekzekutimit:': { en: 'Execution date:', de: 'Ausführungsdatum:' },
  'Vlefshmëria e re (30 ditë):': { en: 'New validity (30 days):', de: 'Neue Gültigkeit (30 Tage):' },
  'Publikimi në PronaX është 100% Falas': { en: 'Publishing on PronaX is 100% Free', de: 'Inserieren auf PronaX ist 100% kostenlos' },
  'Nuk ka më abonime, tarifa apo pagesa me kartelë. Të gjitha shpalljet e pronave publikohen falas dhe nuk kanë afat skadimi.': {
    en: 'No subscriptions, fees, or card payments. All listings are published free with no expiration.',
    de: 'Keine Abos, Gebühren oder Kartenzahlungen. Alle Inserate sind kostenlos und unbefristet.',
  },
  'Kyçuni për të edituar profilin': { en: 'Sign in to edit profile', de: 'Zum Profil bearbeiten anmelden' },
  'Duhet të jeni i kyçur për të personalizuar profilin tuaj publik.': {
    en: 'You must be signed in to customize your public profile.',
    de: 'Sie müssen angemeldet sein, um Ihr öffentliches Profil anzupassen.',
  },
  'Kyçu Tani': { en: 'Sign In Now', de: 'Jetzt anmelden' },
  'Fotoja e Kopertinës së Agjencisë (Banner)': { en: 'Agency Cover Photo (Banner)', de: 'Agentur-Titelbild (Banner)' },
  'Ndrysho Kopertinën': { en: 'Change Cover', de: 'Titelbild ändern' },
  'Hiq kopertinën': { en: 'Remove cover', de: 'Titelbild entfernen' },
  'Logoja e Agjencisë / Fotoja': { en: 'Agency Logo / Photo', de: 'Agentur-Logo / Foto' },
  'Përshkruani shërbimet e agjencisë, eksperiencën dhe zonat ku operoni...': {
    en: 'Describe your agency services, experience, and areas you cover...',
    de: 'Beschreiben Sie Ihre Agenturleistungen, Erfahrung und Regionen...',
  },
  'Imazhi nuk mund të lexohet.': { en: 'Could not read image.', de: 'Bild konnte nicht gelesen werden.' },
  'Gabim gjatë leximit të skedarit.': { en: 'Error reading file.', de: 'Fehler beim Lesen der Datei.' },
  'Nuk u ngarkua fotoja e kopertinës.': { en: 'Failed to upload cover photo.', de: 'Titelbild konnte nicht hochgeladen werden.' },
  'Profili u ruajt me sukses!': { en: 'Profile saved successfully!', de: 'Profil erfolgreich gespeichert!' },
  'Dështoi ruajtja e profilit.': { en: 'Failed to save profile.', de: 'Profil konnte nicht gespeichert werden.' },
  'Gabim rrjeti gjatë ruajtjes.': { en: 'Network error while saving.', de: 'Netzwerkfehler beim Speichern.' },
  'Merrni njoftim me email sapo të publikohet një pronë që përputhet me filtrat tuaj.': {
    en: 'Get email alerts whenever a listing matching your filters is published.',
    de: 'Erhalten Sie E-Mail-Benachrichtigungen bei neuen passenden Inseraten.',
  },
  'Duke ngarkuar kërkimet e ruajtura...': { en: 'Loading saved searches...', de: 'Gespeicherte Suchen werden geladen...' },
  'Kyçuni për të menaxhuar kërkimet': { en: 'Sign in to manage searches', de: 'Zum Verwalten der Suchen anmelden' },
  'Hyni në llogarinë tuaj PronaX për të parë, aktivizuar ose fshirë njoftimet për kërkimet e ruajtura.': {
    en: 'Sign in to view, toggle, or delete alerts for your saved searches.',
    de: 'Melden Sie sich an, um Ihre gespeicherten Suchalarme zu verwalten.',
  },
  'Nuk keni asnjë kërkim të ruajtur': { en: 'No saved searches yet', de: 'Keine gespeicherten Suchen' },
  'Shkoni te faqja e pronave, vendosni filtrat dhe klikoni “Ruaj Kërkimin”.': {
    en: 'Go to the properties page, set your filters, and click “Save Search”.',
    de: 'Gehen Sie zu Immobilien, wählen Sie Filter und klicken Sie auf „Suche speichern“.',
  },
  'Hap': { en: 'Open', de: 'Öffnen' },
  'Fshi kërkimin': { en: 'Delete search', de: 'Suche löschen' },
  'Shiko': { en: 'View', de: 'Ansehen' },
  'Shih bisedat me stafin e PronaX dhe pronarët e pronave.': {
    en: 'View conversations with PronaX staff and property owners.',
    de: 'Unterhaltungen mit dem PronaX-Team und Eigentümern ansehen.',
  },
  'Ende nuk keni mesazhe': { en: 'No messages yet', de: 'Noch keine Nachrichten' },
  'Kur dërgoni një pyetje ose kontaktoni pronarë, bisedat do të shfaqen këtu.': {
    en: 'When you send an inquiry or contact sellers, conversations appear here.',
    de: 'Wenn Sie Anfragen senden, erscheinen Ihre Unterhaltungen hier.',
  },
  'Zgjidhni një bisedë nga kolona majtas': {
    en: 'Select a conversation on the left',
    de: 'Wählen Sie links eine Unterhaltung aus',
  },
  'Pyetje e përgjithshme': { en: 'General Inquiry', de: 'Allgemeine Anfrage' },
  'Shkruaj pyetjen tënde...': { en: 'Write your message...', de: 'Nachricht schreiben...' },

  // Agencies (/agjencite/[slug]), Profiles (/profili/[id]), Notifications & Modals
  'Prona Aktive': { en: 'Active Listings', de: 'Aktive Inserate' },
  'Agjentë': { en: 'Agents', de: 'Makler' },
  'Agjentë:': { en: 'Agents:', de: 'Makler:' },
  'Shiko Profilin': { en: 'View Profile', de: 'Profil ansehen' },
  'Provoni të ndryshoni kriteret e kërkimit ose komunën e përzgjedhur.': {
    en: 'Try changing the search terms or selected municipality.',
    de: 'Versuchen Sie, Suchbegriffe oder Gemeinde zu ändern.',
  },
  'Kjo agjenci nuk ekziston ose nuk është e regjistruar ende në PronaX.': {
    en: 'This agency does not exist or is not yet registered on PronaX.',
    de: 'Diese Agentur existiert nicht oder ist bei PronaX noch nicht registriert.',
  },
  'Kthehu te Agjencitë': { en: 'Back to Agencies', de: 'Zurück zu Agenturen' },
  'Shpërndaj': { en: 'Share', de: 'Teilen' },
  'Agjenci e Verifikuar': { en: 'Verified Agency', de: 'Geprüfte Agentur' },
  'Kontakto në WhatsApp': { en: 'Contact on WhatsApp', de: 'Über WhatsApp kontaktieren' },
  'Rreth Agjencisë': { en: 'About the Agency', de: 'Über die Agentur' },
  'Dërgo Kërkesë te Agjencia': { en: 'Send Inquiry to Agency', de: 'Anfrage an Agentur senden' },
  'Kërkesa u dërgua me sukses!': { en: 'Inquiry sent successfully!', de: 'Anfrage erfolgreich gesendet!' },
  "Agjencia do t'ju kontaktojë së shpejti me email ose telefon.": {
    en: 'The agency will contact you soon by email or phone.',
    de: 'Die Agentur wird Sie bald per E-Mail oder Telefon kontaktieren.',
  },
  'Emri & Mbiemri': { en: 'Full Name', de: 'Vor- und Nachname' },
  'emri@email.com': { en: 'name@email.com', de: 'name@email.com' },
  'Jam i interesuar për pronat tuaja...': {
    en: 'I am interested in your properties...',
    de: 'Ich interessiere mich für Ihre Immobilien...',
  },
  'Linku i agjencisë u kopjua me sukses!': {
    en: 'Agency link copied successfully!',
    de: 'Agentur-Link erfolgreich kopiert!',
  },
  'Ky përdorues ose agjenci nuk ekziston ose nuk ka ende profil publik.': {
    en: 'This user or agency does not exist or has no public profile yet.',
    de: 'Dieser Nutzer oder diese Agentur existiert nicht oder hat noch kein öffentliches Profil.',
  },
  'Shitës Privat': { en: 'Private Seller', de: 'Privatverkäufer' },
  'Ndaj Profilin': { en: 'Share Profile', de: 'Profil teilen' },
  'Agjenci profesionale e patundshmërive në Kosovë.': {
    en: 'Professional real estate agency in Kosovo.',
    de: 'Professionelle Immobilienagentur im Kosovo.',
  },
  'Përdorues aktiv në PronaX Kosovë.': {
    en: 'Active user on PronaX Kosovo.',
    de: 'Aktiver Nutzer auf PronaX Kosovo.',
  },
  'Nuk ka prona aktive në këtë kategori.': {
    en: 'No active properties in this category.',
    de: 'Keine aktiven Immobilien in dieser Kategorie.',
  },
  'Njoftimet mbi skadimin dhe pronat': { en: 'Listing & property notifications', de: 'Immobilien-Benachrichtigungen' },
  'Nuk keni asnjë njoftim për momentin.': { en: 'You have no notifications right now.', de: 'Momentan keine Benachrichtigungen.' },
  'Shiko mesazhin': { en: 'View message', de: 'Nachricht ansehen' },
  'Shiko pronën': { en: 'View property', de: 'Immobilie ansehen' },
  'Emri dhe mbiemri': { en: 'Full name', de: 'Vor- und Nachname' },
  'emri@shembull.com': { en: 'name@example.com', de: 'name@beispiel.de' },
  'p.sh. Jam i disponueshëm pas orës 16:00...': {
    en: 'e.g. Available after 16:00...',
    de: 'z. B. Ab 16:00 Uhr erreichbar...',
  },
  'Fleksibël (sipas marrëveshjes)': { en: 'Flexible (by arrangement)', de: 'Flexibel (nach Vereinbarung)' },
  'Ju lutem plotësoni datën, emrin, email-in dhe numrin e telefonit.': {
    en: 'Please fill in the date, name, email, and phone number.',
    de: 'Bitte füllen Sie Datum, Name, E-Mail und Telefonnummer aus.',
  },
  'Nuk u arrit të dërgohet kërkesa. Provoni sërish.': {
    en: 'Could not send request. Please try again.',
    de: 'Anfrage konnte nicht gesendet werden. Bitte erneut versuchen.',
  },
  'Gabim në rrjet. Ju lutem provoni sërish.': {
    en: 'Network error. Please try again.',
    de: 'Netzwerkfehler. Bitte erneut versuchen.',
  },
  'p.sh. Banesë në Prishtinë deri 120,000 €': {
    en: 'e.g. Apartment in Prishtina up to €120,000',
    de: 'z. B. Wohnung in Prishtina bis 120.000 €',
  },
  'Nuk keni zgjedhur asnjë filtër ende. Zgjidhni komunën, llojin ose çmimin.': {
    en: 'No filters selected yet. Choose a municipality, type, or price.',
    de: 'Noch keine Filter ausgewählt. Wählen Sie Gemeinde, Art oder Preis.',
  },
  'Njoftimet do të dërgohen në:': { en: 'Alerts will be sent to:', de: 'Benachrichtigungen gehen an:' },
  'Zgjidhni të paktën një filtër (komunën, llojin, çmimin ose fjalën kyçe) para se ta ruani kërkimin.': {
    en: 'Select at least one filter (municipality, type, price, or keyword) before saving.',
    de: 'Wählen Sie mindestens einen Filter aus, bevor Sie speichern.',
  },
  'Ju lutem vendosni adresën tuaj të email-it për të marrë njoftimet.': {
    en: 'Please enter your email address to receive alerts.',
    de: 'Bitte geben Sie Ihre E-Mail-Adresse für Benachrichtigungen ein.',
  },
  'Nuk u arrit të ruhet kërkimi. Provoni sërish.': {
    en: 'Failed to save search. Please try again.',
    de: 'Suche konnte nicht gespeichert werden. Bitte erneut versuchen.',
  },
  'Kërkimi u ruajt! Do të merrni njoftime sa herë publikohet një pronë e re që përputhet.': {
    en: 'Search saved! You will be notified whenever a matching property is published.',
    de: 'Suche gespeichert! Sie werden benachrichtigt, sobald ein passendes Inserat erscheint.',
  },
  'Kërkimi u ruajt! Do të merrni njoftim sa herë publikohet një pronë e re që përputhet.': {
    en: 'Search saved! You will receive an alert when a matching listing is published.',
    de: 'Suche gespeichert! Sie erhalten bei passenden neuen Inseraten eine Benachrichtigung.',
  },

  // Legal & Policies (/kushtet-e-perdorimit, /politika-e-privatesise, /politika-e-cookies, /rregullat-e-publikimit, /politika-e-pagesave, /politika-e-rimbursimit)
  'Kushtet e Përdorimit | PronaX Kosovë': {
    en: 'Terms of Use | PronaX Kosovo',
    de: 'Nutzungsbedingungen | PronaX Kosovo',
  },
  'Rregullat dhe kushtet e përdorimit të platformës së pasurive të paluajtshme PronaX (www.pronax.online).': {
    en: 'Rules and terms of use for the PronaX real estate platform (www.pronax.online).',
    de: 'Regeln und Nutzungsbedingungen der Immobilienplattform PronaX (www.pronax.online).',
  },
  'Dokument Ligjor': { en: 'Legal Document', de: 'Rechtsdokument' },
  'Përditësuar së fundmi: Nëntor 2026 • Republika e Kosovës': {
    en: 'Last updated: November 2026 • Republic of Kosovo',
    de: 'Zuletzt aktualisiert: November 2026 • Republik Kosovo',
  },
  '1. Pranimi i Kushteve': { en: '1. Acceptance of Terms', de: '1. Annahme der Bedingungen' },
  'Duke hyrë dhe përdorur portalin': {
    en: 'By accessing and using the',
    de: 'Durch den Zugriff auf und die Nutzung des Portals',
  },
  '(www.pronax.online), ju pranoni të jeni të lidhur ligjërisht me këto Kushte të Përdorimit. Nëse nuk pajtoheni me ndonjë nga këto kushte, ju lutem mos vazhdoni me përdorimin e shërbimeve tona.': {
    en: 'portal (www.pronax.online), you agree to be legally bound by these Terms of Use. If you do not agree with any of these terms, please do not continue using our services.',
    de: '(www.pronax.online) erklären Sie sich rechtlich an diese Nutzungsbedingungen gebunden. Wenn Sie mit einer dieser Bedingungen nicht einverstanden sind, nutzen Sie unsere Dienste bitte nicht weiter.',
  },
  '2. Modeli i Shërbimit & Publikimi Falas': {
    en: '2. Service Model & Free Publishing',
    de: '2. Servicemodell & Kostenlose Veröffentlichung',
  },
  'PronaX është një treg online (marketplace) që lehtëson lidhjen ndërmjet pronarëve, shitësve, agjencive dhe blerësve apo qiramarrësve në Republikën e Kosovës.': {
    en: 'PronaX is an online marketplace facilitating connections between owners, sellers, agencies, and buyers or tenants in the Republic of Kosovo.',
    de: 'PronaX ist ein Online-Marktplatz, der die Verbindung zwischen Eigentümern, Verkäufern, Agenturen und Käufern bzw. Mietern in der Republik Kosovo erleichtert.',
  },
  'Publikimi i shpalljeve në PronaX është': {
    en: 'Publishing listings on PronaX is',
    de: 'Das Veröffentlichen von Inseraten auf PronaX ist',
  },
  '100% falas (0 €)': { en: '100% free (€0)', de: '100% kostenlos (0 €)' },
  'për të gjithë përdoruesit.': { en: 'for all users.', de: 'für alle Nutzer.' },
  "Shpalljet e publikuara nuk kanë datë skadimi dhe mbeten aktive derisa përdoruesi t'i fshijë ato.": {
    en: 'Published listings have no expiration date and remain active until deleted by the user.',
    de: 'Veröffentlichte Inserate haben kein Ablaufdatum und bleiben aktiv, bis der Nutzer sie löscht.',
  },
  'PronaX nuk kërkon kartelë bankare dhe nuk aplikon abonime apo tarifa të fshehura.': {
    en: 'PronaX does not require a bank card and does not charge subscriptions or hidden fees.',
    de: 'PronaX verlangt keine Bankkarte und erhebt keine Abonnements oder versteckten Gebühren.',
  },
  '3. Përgjegjësia e Përmbajtjes': { en: '3. Content Responsibility', de: '3. Verantwortung für Inhalte' },
  'Përdoruesi mban përgjegjësi të plotë ligjore dhe morale për saktësinë e të dhënave, pronësinë juridike, çmimin dhe vërtetësinë e fotografive të publikuara. PronaX rezervon të drejtën të pezullojë ose fshijë shpalljet që shkelin ligjin, përmbajnë fotografi mashtruese ose synojnë dezinformimin e tregut.': {
    en: 'The user holds full legal and moral responsibility for the accuracy of data, legal ownership, price, and authenticity of published photos. PronaX reserves the right to suspend or delete listings that violate the law, contain misleading photos, or aim to misinform the market.',
    de: 'Der Nutzer trägt die volle rechtliche und moralische Verantwortung für die Richtigkeit der Daten, das rechtliche Eigentum, den Preis und die Echtheit der veröffentlichten Fotos. PronaX behält sich das Recht vor, Inserate zu sperren oder zu löschen, die gegen Gesetze verstoßen, irreführende Fotos enthalten oder den Markt täuschen sollen.',
  },
  '4. Ligji i Zbatueshëm & Juridiksioni': {
    en: '4. Applicable Law & Jurisdiction',
    de: '4. Anwendbares Recht & Gerichtsstand',
  },
  'Këto Kushte rregullohen dhe interpretohen në përputhje me legjislacionin në fuqi të': {
    en: 'These Terms are governed by and construed in accordance with the applicable laws of the',
    de: 'Diese Bedingungen unterliegen dem geltenden Recht der',
  },
  'Republikës së Kosovës': { en: 'Republic of Kosovo', de: 'Republik Kosovo' },
  '. Çdo mosmarrëveshje që rrjedh nga përdorimi i kësaj faqeje i nënshtrohet juridiksionit të gjykatave kompetente në Kosovë.': {
    en: '. Any dispute arising from the use of this site is subject to the jurisdiction of the competent courts in Kosovo.',
    de: '. Jede Streitigkeit aus der Nutzung dieser Website unterliegt der Zuständigkeit der zuständigen Gerichte im Kosovo.',
  },
  'Vërejtje juridike:': { en: 'Legal Notice:', de: 'Rechtlicher Hinweis:' },
  'PronaX nuk është agjenci ndërmjetësimi pronash dhe nuk mban përgjegjësi për transaksionet financiare të shitblerjes apo kontratat e qirasë të lidhura jashtë platformës ndërmjet palëve.': {
    en: 'PronaX is not a real estate brokerage agency and bears no responsibility for financial purchase transactions or rental contracts concluded off-platform between parties.',
    de: 'PronaX ist kein Immobilienmakler und übernimmt keine Haftung für finanzielle Kauftransaktionen oder Mietverträge, die außerhalb der Plattform zwischen den Parteien geschlossen werden.',
  },
  'Politika e Privatësisë | PronaX Kosovë': {
    en: 'Privacy Policy | PronaX Kosovo',
    de: 'Datenschutzerklärung | PronaX Kosovo',
  },
  'Mbrojtja e të dhënave personale, politikat e privatësisë dhe e drejta për fshirje të të dhënave në PronaX.': {
    en: 'Personal data protection, privacy policies, and the right to data deletion on PronaX.',
    de: 'Schutz personenbezogener Daten, Datenschutzrichtlinien und das Recht auf Datenlöschung bei PronaX.',
  },
  'Mbrojtja e të Dhënave': { en: 'Data Protection', de: 'Datenschutz' },
  'Në përputhje me Ligjin për Mbrojtjen e të Dhënave Personale në Kosovë': {
    en: 'In accordance with the Law on Personal Data Protection in Kosovo',
    de: 'In Übereinstimmung mit dem Gesetz zum Schutz personenbezogener Daten im Kosovo',
  },
  '1. Të Dhënat që Mbledhim': { en: '1. Data We Collect', de: '1. Welche Daten wir erheben' },
  'PronaX mbledh vetëm informacionet e nevojshme për funksionimin e shërbimit të shpalljeve:': {
    en: 'PronaX collects only the information necessary for the operation of the listing service:',
    de: 'PronaX erhebt nur die Informationen, die für den Betrieb des Inseratsdienstes erforderlich sind:',
  },
  'Të dhënat e regjistrimit:': { en: 'Registration data:', de: 'Registrierungsdaten:' },
  'Emri, mbiemri, email adresa dhe numri i telefonit.': {
    en: 'First name, last name, email address, and phone number.',
    de: 'Vorname, Nachname, E-Mail-Adresse und Telefonnummer.',
  },
  'Të dhënat e pronës:': { en: 'Property data:', de: 'Immobiliendaten:' },
  'Vendndodhja (komuna, vendbanimi, rruga), çmimi, specifikat teknike dhe fotografitë.': {
    en: 'Location (municipality, settlement, street), price, technical specs, and photographs.',
    de: 'Standort (Gemeinde, Ortsteil, Straße), Preis, technische Daten und Fotos.',
  },
  'Të dhënat teknike të sigurisë:': { en: 'Technical security data:', de: 'Technische Sicherheitsdaten:' },
  'Regjistrat e hyrjes dhe verifikimit të llogarisë për mbrojtje nga qasjet e paautorizuara.': {
    en: 'Login and account verification logs to protect against unauthorized access.',
    de: 'Anmelde- und Kontoverifizierungsprotokolle zum Schutz vor unbefugtem Zugriff.',
  },
  '2. Mbrojtja e Vendndodhjes Private': {
    en: '2. Private Location Protection',
    de: '2. Schutz privater Standortdaten',
  },
  'PronaX respekton privatësinë e pronarëve. Nëse dëshironi, mund të zgjidhni të shfaqni vetëm vendndodhjen e përafërt në hartë pa publikuar numrin e saktë të hyrjes apo katit.': {
    en: 'PronaX respects owners’ privacy. If desired, you can choose to show only an approximate location on the map without publishing the exact entrance or floor number.',
    de: 'PronaX respektiert die Privatsphäre der Eigentümer. Auf Wunsch können Sie nur den ungefähren Standort auf der Karte anzeigen lassen, ohne die genaue Eingangs- oder Etagennummer zu veröffentlichen.',
  },
  '3. E Drejta për Fshirje të të Dhënave (Data Deletion)': {
    en: '3. Right to Data Deletion',
    de: '3. Recht auf Datenlöschung',
  },
  'Çdo përdorues ka të drejtë të kërkojë në çdo kohë fshirjen e llogarisë së tij dhe të gjitha të dhënave personale të lidhura.': {
    en: 'Every user has the right to request deletion of their account and all associated personal data at any time.',
    de: 'Jeder Nutzer hat jederzeit das Recht, die Löschung seines Kontos und aller zugehörigen personenbezogenen Daten zu verlangen.',
  },
  'Për të kërkuar fshirjen e llogarisë apo të dhënave tuaja, dërgoni një email nga adresa e regjistruar te': {
    en: 'To request deletion of your account or data, send an email from your registered address to',
    de: 'Um die Löschung Ihres Kontos oder Ihrer Daten zu beantragen, senden Sie eine E-Mail von Ihrer registrierten Adresse an',
  },
  'me subjektin': { en: 'with the subject', de: 'mit dem Betreff' },
  '"Kërkesë për Fshirje të Llogarisë"': {
    en: '"Account Deletion Request"',
    de: '„Antrag auf Kontolöschung“',
  },
  'Kërkesë për Fshirje të Llogarisë': {
    en: 'Account Deletion Request',
    de: 'Antrag auf Kontolöschung',
  },
  '. Kërkesa do të procesohet brenda 48 orëve.': {
    en: '. The request will be processed within 48 hours.',
    de: '. Der Antrag wird innerhalb von 48 Stunden bearbeitet.',
  },
  '4. Siguria e të Dhënave': { en: '4. Data Security', de: '4. Datensicherheit' },
  'Ne zbatojmë enkriptim 256-bit SSL për të gjithë trafikun e të dhënave, politika strikte të bazës së të dhënave (Row Level Security) dhe masa të forta kibernetike për parandalimin e qasjes së paautorizuara.': {
    en: 'We enforce 256-bit SSL encryption for all data traffic, strict database Row Level Security policies, and strong cybersecurity measures to prevent unauthorized access.',
    de: 'Wir verwenden 256-Bit-SSL-Verschlüsselung für den gesamten Datenverkehr, strenge Datenbank-Sicherheitsrichtlinien (Row Level Security) und starke Cybersicherheitsmaßnahmen gegen unbefugten Zugriff.',
  },
  'Politika e Cookies | PronaX Kosovë': {
    en: 'Cookie Policy | PronaX Kosovo',
    de: 'Cookie-Richtlinie | PronaX Kosovo',
  },
  'Mësoni se si përdor PronaX teknologjinë e cookies për të përmirësuar përvojën e kërkimit.': {
    en: 'Learn how PronaX uses cookie technology to improve your search experience.',
    de: 'Erfahren Sie, wie PronaX Cookies einsetzt, um Ihr Sucherlebnis zu verbessern.',
  },
  'Transparencë Teknike': { en: 'Technical Transparency', de: 'Technische Transparenz' },
  'www.pronax.online • Republika e Kosovës': {
    en: 'www.pronax.online • Republic of Kosovo',
    de: 'www.pronax.online • Republik Kosovo',
  },
  '1. Çfarë janë Cookies?': { en: '1. What are Cookies?', de: '1. Was sind Cookies?' },
  'Cookies janë skedarë të vegjël teksti që ruhen në pajisjen tuaj (kompjuter, tablet ose telefon) kur vizitoni faqen tonë. Ato ndihmojnë faqen të mbajë mend preferencat tuaja të kërkimit dhe hyrjen në llogari.': {
    en: 'Cookies are small text files stored on your device (computer, tablet, or phone) when you visit our site. They help the site remember your search preferences and account login.',
    de: 'Cookies sind kleine Textdateien, die beim Besuch unserer Website auf Ihrem Gerät (Computer, Tablet oder Smartphone) gespeichert werden. Sie helfen dabei, Ihre Sucheinstellungen und Ihre Anmeldung zu speichern.',
  },
  '2. Llojet e Cookies që Përdorim': { en: '2. Types of Cookies We Use', de: '2. Arten von Cookies, die wir verwenden' },
  'Cookies Thelbësore (Teknike):': { en: 'Essential (Technical) Cookies:', de: 'Wesentliche (technische) Cookies:' },
  'Të nevojshme për autentikimin e përdoruesit, sesionet e sigurta dhe funksionimin bazë të llogarisë suaj. Pa to, faqja nuk mund të funksionojë siç duhet.': {
    en: 'Required for user authentication, secure sessions, and basic operation of your account. Without them, the site cannot function properly.',
    de: 'Erforderlich für Benutzerauthentifizierung, sichere Sitzungen und die Grundfunktionen Ihres Kontos. Ohne sie funktioniert die Website nicht ordnungsgemäß.',
  },
  'Cookies të Preferencave:': { en: 'Preference Cookies:', de: 'Präferenz-Cookies:' },
  'Mbajnë mend filtrat tuaj të fundit (psh. komuna e përzgjedhur, çmimi maksimal, lista apo pamja në hartë).': {
    en: 'Remember your recent filters (e.g., selected municipality, max price, list or map view).',
    de: 'Speichern Ihre letzten Filter (z. B. ausgewählte Gemeinde, Höchstpreis, Listen- oder Kartenansicht).',
  },
  'Cookies Analitike:': { en: 'Analytics Cookies:', de: 'Analyse-Cookies:' },
  'Na ndihmojnë të kuptojmë se cilat prona shikohen më shumë dhe si të optimizojmë performancën e shfletimit në Kosovë.': {
    en: 'Help us understand which properties are viewed most and how to optimize browsing performance in Kosovo.',
    de: 'Helfen uns zu verstehen, welche Immobilien am häufigsten angesehen werden und wie wir die Leistung im Kosovo optimieren können.',
  },
  '3. Menaxhimi i Cookies': { en: '3. Managing Cookies', de: '3. Verwaltung von Cookies' },
  "Ju mund t'i kontrolloni ose fshini cookies në çdo kohë përmes cilësimeve të shfletuesit tuaj (Chrome, Safari, Firefox, Edge).": {
    en: 'You can control or delete cookies at any time through your browser settings (Chrome, Safari, Firefox, Edge).',
    de: 'Sie können Cookies jederzeit über die Einstellungen Ihres Browsers (Chrome, Safari, Firefox, Edge) verwalten oder löschen.',
  },
  'Rregullat e Publikimit | PronaX Kosovë': {
    en: 'Publishing Rules | PronaX Kosovo',
    de: 'Veröffentlichungsregeln | PronaX Kosovo',
  },
  'Standardet, rregullat dhe kriteret e kërkuara për publikimin e pasurive të paluajtshme në PronaX.': {
    en: 'Standards, rules, and criteria required for publishing real estate listings on PronaX.',
    de: 'Standards, Regeln und Kriterien für die Veröffentlichung von Immobilieninseraten auf PronaX.',
  },
  'Cilësia & Siguria': { en: 'Quality & Safety', de: 'Qualität & Sicherheit' },
  'Rregullat e Publikimit të Pronave': {
    en: 'Property Publishing Rules',
    de: 'Regeln für die Immobilienveröffentlichung',
  },
  'Standardi i cilësisë për tregun e patundshmërive në Kosovë': {
    en: 'The quality standard for the real estate market in Kosovo',
    de: 'Der Qualitätsstandard für den Immobilienmarkt im Kosovo',
  },
  'Për të ruajtur standardin e lartë dhe besueshmërinë e platformës PronaX, çdo shpallje i nënshtrohet këtyre kritereve thelbësore para dhe gjatë publikimit:': {
    en: 'To maintain PronaX’s high standard and trustworthiness, every listing is subject to these core criteria before and during publication:',
    de: 'Um den hohen Standard und die Vertrauenswürdigkeit von PronaX zu wahren, unterliegt jedes Inserat vor und während der Veröffentlichung diesen Kriterien:',
  },
  'Çfarë Lejohet dhe Kërkohet': { en: 'What Is Allowed and Required', de: 'Was erlaubt und erforderlich ist' },
  'Fotografi reale, të qarta dhe të bëra në pronën aktuale.': {
    en: 'Real, clear photos taken at the actual property.',
    de: 'Echte, klare Fotos, die direkt in der jeweiligen Immobilie aufgenommen wurden.',
  },
  'Çmim real dhe transparent në Euro (€).': {
    en: 'Real and transparent price in Euros (€).',
    de: 'Realer und transparenter Preis in Euro (€).',
  },
  'Përzgjedhje e saktë e komunës dhe vendbanimit në Kosovë.': {
    en: 'Accurate selection of municipality and settlement in Kosovo.',
    de: 'Korrekte Auswahl der Gemeinde und Ortschaft im Kosovo.',
  },
  'Përshkrim i qartë mbi katin, ngrohjen, parkingun dhe sipërfaqen në m².': {
    en: 'Clear description of floor, heating, parking, and area in m².',
    de: 'Klare Beschreibung zu Etage, Heizung, Parkplatz und Fläche in m².',
  },
  'Numër kontakti aktiv dhe i arritshëm (mundësisht me WhatsApp).': {
    en: 'Active and reachable contact number (preferably with WhatsApp).',
    de: 'Aktive und erreichbare Kontaktnummer (vorzugsweise mit WhatsApp).',
  },
  'Çfarë Ndalohet Rreptësisht': { en: 'What Is Strictly Prohibited', de: 'Was strengstens verboten ist' },
  'Fotografi të marra nga interneti apo projekte të huaja që nuk i përkasin pronës.': {
    en: 'Photos taken from the internet or unrelated projects not belonging to the property.',
    de: 'Aus dem Internet entnommene Fotos oder fremde Projekte, die nicht zur Immobilie gehören.',
  },
  'Çmime mashtruese si "1 €" ose "0 €" për të tërhequr klikime.': {
    en: 'Misleading prices like "1 €" or "0 €" to attract clicks.',
    de: 'Irreführende Preise wie „1 €“ oder „0 €“ zur Klickgewinnung.',
  },
  'Shpallje të dyfishta (duplikate) të së njëjtës pronë nga i njëjti përdorues.': {
    en: 'Duplicate listings of the same property by the same user.',
    de: 'Doppelte Inserate derselben Immobilie durch denselben Nutzer.',
  },
  'Përmbajtje fyese, diskriminuese ose reklama të produkteve të tjera.': {
    en: 'Offensive, discriminatory content or advertisements for other products.',
    de: 'Beleidigende, diskriminierende Inhalte oder Werbung für andere Produkte.',
  },
  'Publikim i pronave me status të paqartë juridik pa autorizim.': {
    en: 'Publishing properties with unclear legal status without authorization.',
    de: 'Veröffentlichung von Immobilien mit unklarem Rechtsstatus ohne Genehmigung.',
  },
  'Moderimi dhe Largimi i Shpalljeve': {
    en: 'Moderation and Removal of Listings',
    de: 'Moderation und Entfernung von Inseraten',
  },
  'Ekipi i PronaX monitoron shpalljet në mënyrë të vazhdueshme. Shpalljet që shkelin këto rregulla do të pezullohen menjëherë deri në korrigjimin e tyre, ose do të fshihen përgjithmonë në rast të shkeljeve të përsëritura mashtruese.': {
    en: 'The PronaX team continuously monitors listings. Listings violating these rules will be suspended immediately until corrected, or permanently deleted in case of repeated misleading violations.',
    de: 'Das PronaX-Team überwacht die Inserate fortlaufend. Inserate, die gegen diese Regeln verstoßen, werden bis zur Korrektur sofort gesperrt oder bei wiederholten Täuschungen dauerhaft gelöscht.',
  },
  'Politika e Publikimit Falas | PronaX Kosovë': {
    en: 'Free Publishing Policy | PronaX Kosovo',
    de: 'Richtlinie zur kostenlosen Veröffentlichung | PronaX Kosovo',
  },
  'Publikimi i pronave në PronaX është 100% falas (0 €) dhe pa afat skadimi. Pa kartela bankare dhe pa abonime.': {
    en: 'Publishing properties on PronaX is 100% free (€0) with no expiration date. No bank cards and no subscriptions.',
    de: 'Die Veröffentlichung von Immobilien auf PronaX ist 100% kostenlos (0 €) und ohne Ablaufdatum. Keine Bankkarten und keine Abonnements.',
  },
  'Transparenca e Platformës': { en: 'Platform Transparency', de: 'Plattformtransparenz' },
  'Politika e Publikimit Falas': { en: 'Free Publishing Policy', de: 'Kostenlose Veröffentlichungsrichtlinie' },
  'www.pronax.online • Publikim 0 € dhe Pa Afat Skadimi': {
    en: 'www.pronax.online • €0 Publishing & No Expiration Date',
    de: 'www.pronax.online • 0 € Veröffentlichung & ohne Ablaufdatum',
  },
  'Kosto e Publikimit': { en: 'Publishing Cost', de: 'Veröffentlichungskosten' },
  '0.00 € (Falas)': { en: '€0.00 (Free)', de: '0,00 € (Kostenlos)' },
  'Pa afat skadimi • Pa limit shpalljesh • Pa kartelë bankare': {
    en: 'No expiration date • Unlimited listings • No bank card',
    de: 'Kein Ablaufdatum • Unbegrenzte Inserate • Keine Bankkarte',
  },
  '1. Publikimi 100% Falas': { en: '1. 100% Free Publishing', de: '1. 100% kostenlose Veröffentlichung' },
  'Publikimi i pronave në PronaX është tërësisht falas për shitësit privatë dhe agjencitë e patundshmërive në të gjitha 38 komunat e Kosovës:': {
    en: 'Publishing properties on PronaX is completely free for private sellers and real estate agencies across all 38 municipalities of Kosovo:',
    de: 'Die Veröffentlichung von Immobilien auf PronaX ist für private Verkäufer und Immobilienagenturen in allen 38 Gemeinden des Kosovo völlig kostenlos:',
  },
  'Shpallje pa limit:': { en: 'Unlimited listings:', de: 'Unbegrenzte Inserate:' },
  'Publikoni banesa, shtëpi, troje dhe lokale pa asnjë kosto.': {
    en: 'Publish apartments, houses, land, and commercial spaces at zero cost.',
    de: 'Veröffentlichen Sie Wohnungen, Häuser, Grundstücke und Gewerbeflächen ohne Kosten.',
  },
  'Pa afat skadimi:': { en: 'No expiration date:', de: 'Kein Ablaufdatum:' },
  'Prona juaj mbetet aktive në kërkim dhe në hartë derisa ju vetë ta fshini.': {
    en: 'Your property remains active in search and on the map until you delete it yourself.',
    de: 'Ihre Immobilie bleibt in der Suche und auf der Karte aktiv, bis Sie sie selbst löschen.',
  },
  'Pa kartela apo abonime:': { en: 'No cards or subscriptions:', de: 'Keine Karten oder Abonnements:' },
  'PronaX nuk kërkon të dhëna bankare dhe nuk aplikon asnjë tarifë automatike.': {
    en: 'PronaX requires no bank details and applies no automatic charges.',
    de: 'PronaX verlangt keine Bankdaten und erhebt keine automatischen Gebühren.',
  },
  '2. Përgjegjësia dhe Ndërmjetësimi': {
    en: '2. Responsibility and Mediation',
    de: '2. Verantwortung und Vermittlung',
  },
  'Çdo marrëveshje shitblerjeje ose qiraje kryhet drejtpërdrejt ndërmjet pronarit/agjencisë dhe palës së interesuar, pa komisione nga platforma PronaX.': {
    en: 'Every sale or rental agreement is made directly between the owner/agency and the interested party, with zero commissions from PronaX.',
    de: 'Jeder Kauf- oder Mietvertrag kommt direkt zwischen Eigentümer/Agentur und Interessent zustande – ohne Provision durch PronaX.',
  },
  'Politika e Shërbimit & Ndihma | PronaX Kosovë': {
    en: 'Service Policy & Help | PronaX Kosovo',
    de: 'Servicerichtlinie & Hilfe | PronaX Kosovo',
  },
  'Kushtet e shërbimit falas dhe mbështetja për përdoruesit në platformën PronaX.': {
    en: 'Free service terms and user support on the PronaX platform.',
    de: 'Bedingungen für den kostenlosen Dienst und Nutzer-Support auf der Plattform PronaX.',
  },
  'Informacion mbi Shërbimin': { en: 'Service Information', de: 'Serviceinformationen' },
  'Politika e Shërbimit & Pyetjet Financiare': {
    en: 'Service Policy & Financial Questions',
    de: 'Servicerichtlinie & Finanzfragen',
  },
  'www.pronax.online • Mbështetja PronaX': {
    en: 'www.pronax.online • PronaX Support',
    de: 'www.pronax.online • PronaX-Support',
  },
  '1. Shërbim 100% Falas': { en: '1. 100% Free Service', de: '1. 100% kostenloser Service' },
  'Publikimi i shpalljeve në PronaX është plotësisht falas (0 €) dhe nuk kërkon kartelë bankare ose pagesë paraprake. Si rrjedhojë, nuk ka tarifa aktive për përdoruesit e zakonshëm apo agjencitë.': {
    en: 'Publishing listings on PronaX is completely free (€0) and requires no bank card or upfront payment. Consequently, there are no active fees for regular users or agencies.',
    de: 'Das Veröffentlichen von Inseraten auf PronaX ist völlig kostenlos (0 €) und erfordert keine Bankkarte oder Vorauszahlung. Es fallen keine Gebühren für Privatnutzer oder Agenturen an.',
  },
  '2. Kërkesa dhe Pyetje': { en: '2. Requests and Questions', de: '2. Anfragen und Fragen' },
  'Për çdo paqartësi lidhur me llogarinë tuaj, moderimin e pronave apo ndonjë pagesë historike të mëparshme, mund të kontaktoni ekipin tonë në': {
    en: 'For any questions regarding your account, property moderation, or any prior historical payment, you may contact our team at',
    de: 'Bei Fragen zu Ihrem Konto, zur Moderation von Immobilien oder zu früheren Zahlungen können Sie unser Team kontaktieren unter',
  },

  // About (/rreth-nesh)
  'Rreth Nesh | PronaX Kosovë': { en: 'About Us | PronaX Kosovo', de: 'Über uns | PronaX Kosovo' },
  'Mësoni më shumë rreth misionit të PronaX në transformimin e tregut të patundshmërive në Republikën e Kosovës.': {
    en: 'Learn more about PronaX’s mission to transform the real estate market in the Republic of Kosovo.',
    de: 'Erfahren Sie mehr über die Mission von PronaX zur Transformation des Immobilienmarktes in der Republik Kosovo.',
  },
  'Rreth PronaX': { en: 'About PronaX', de: 'Über PronaX' },
  'Prona që kërkon. Shtëpia që meriton.': {
    en: 'The property you seek. The home you deserve.',
    de: 'Die Immobilie, die Sie suchen. Das Zuhause, das Sie verdienen.',
  },
  'PronaX është platforma moderne dhe e besueshme e pasurive të paluajtshme, e krijuar posaçërisht për të mbuluar të gjithë territorin e Republikës së Kosovës.': {
    en: 'PronaX is the modern and trusted real estate platform built specifically to cover the entire territory of the Republic of Kosovo.',
    de: 'PronaX ist die moderne und vertrauenswürdige Immobilienplattform, die speziell für das gesamte Gebiet der Republik Kosovo entwickelt wurde.',
  },
  'Misioni Ynë': { en: 'Our Mission', de: 'Unsere Mission' },
  'Misioni ynë është të ofrojmë një përvojë të thjeshtë, transparente dhe profesionale për këdo që dëshiron të blejë, shesë apo marrë me qira pronë në Kosovë. Ne eliminojmë kaosin e njoftimeve të rreme përmes një procesi të strukturuar të moderimit dhe verifikimit.': {
    en: 'Our mission is to provide a simple, transparent, and professional experience for anyone looking to buy, sell, or rent property in Kosovo. We eliminate fake listings through structured moderation and verification.',
    de: 'Unsere Mission ist es, eine einfache, transparente und professionelle Erfahrung für alle zu bieten, die im Kosovo Immobilien kaufen, verkaufen oder mieten möchten. Durch strukturierte Moderation und Verifizierung beseitigen wir gefälschte Inserate.',
  },
  'Transparencë dhe Siguri': { en: 'Transparency & Security', de: 'Transparenz & Sicherheit' },
  '100% falas dhe pa afat skadimi': {
    en: '100% free with no expiration date',
    de: '100% kostenlos und ohne Ablaufdatum',
  },
  '. Në PronaX nuk ka abonime, kartela bankare apo tarifa të fshehura për shitësit dhe blerësit.': {
    en: '. On PronaX there are no subscriptions, bank cards, or hidden fees for sellers and buyers.',
    de: '. Bei PronaX gibt es keine Abonnements, Bankkarten oder versteckten Gebühren für Verkäufer und Käufer.',
  },
  'Shtrirje në të Gjithë Kosovën': { en: 'Nationwide Kosovo Coverage', de: 'Kosovo-weite Abdeckung' },
  'Mbulim në të 38 Komunat e Republikës': {
    en: 'Coverage Across All 38 Municipalities',
    de: 'Abdeckung in allen 38 Gemeinden der Republik',
  },
  'Nga Prishtina, Prizreni, Peja, Gjakova, Ferizaj e Gjilani, e deri te çdo fshat e vendbanim rural – PronaX ofron kërkim të saktë gjeografik me harta interaktive.': {
    en: 'From Prishtina, Prizren, Peja, Gjakova, Ferizaj, and Gjilan to every village and rural settlement – PronaX offers precise geographic search with interactive maps.',
    de: 'Von Prishtina, Prizren, Peja, Gjakova, Ferizaj und Gjilan bis in jedes Dorf und jede ländliche Ortschaft – PronaX bietet präzise geografische Suche mit interaktiven Karten.',
  },
  'Komuna të Plota': { en: 'Full Municipalities', de: 'Vollständige Gemeinden' },

  // Help (/ndihma), FAQ (/faq), Contact (/kontakti), Agjencite layout
  'Udhëzues hap pas hapi për publikimin e pronës, menaxhimin e llogarisë dhe pagesat në PronaX.': {
    en: 'Step-by-step guide to publishing properties, managing your account, and services on PronaX.',
    de: 'Schritt-für-Schritt-Anleitung zum Veröffentlichen von Immobilien und zur Kontoverwaltung auf PronaX.',
  },
  'Publikimi Falas': { en: 'Free Publishing', de: 'Kostenlose Veröffentlichung' },
  'Agjencitë & ARBK': { en: 'Agencies & KBRA', de: 'Agenturen & ARBK' },
  'Siguria & Privatësia': { en: 'Safety & Privacy', de: 'Sicherheit & Datenschutz' },
  'Komunat e Kosovës': { en: 'Kosovo Municipalities', de: 'Gemeinden des Kosovo' },
  'Qendra e Ndihmës & Mbështetjes': { en: 'Help & Support Center', de: 'Hilfe- & Support-Center' },
  "Si mund t'ju ndihmojmë sot?": { en: 'How can we help you today?', de: 'Wie können wir Ihnen heute helfen?' },
  'Gjeni përgjigje të shpejta rreth publikimit falas, agjencive dhe sigurisë në PronaX.': {
    en: 'Find quick answers about free publishing, agencies, and safety on PronaX.',
    de: 'Finden Sie schnelle Antworten zu kostenloser Veröffentlichung, Agenturen und Sicherheit auf PronaX.',
  },
  'Kërkoni pyetje, p.sh. publikimi, agjencitë, komunat...': {
    en: 'Search questions, e.g. publishing, agencies, municipalities...',
    de: 'Fragen suchen, z. B. Veröffentlichung, Agenturen, Gemeinden...',
  },
  'Nuk u gjet asnjë artikull për kërkimin tuaj. Provoni fjalë të tjera kyçe.': {
    en: 'No articles found matching your search. Try different keywords.',
    de: 'Keine Artikel zu Ihrer Suche gefunden. Versuchen Sie andere Stichwörter.',
  },
  'Nuk gjetët përgjigjen që kërkoni?': {
    en: "Didn't find the answer you were looking for?",
    de: 'Nicht die gesuchte Antwort gefunden?',
  },
  "Ekipi i mbështetjes së PronaX është në dispozicion për t'ju ndihmuar me çdo pyetje rreth platformës.": {
    en: 'The PronaX support team is available to assist you with any questions about the platform.',
    de: 'Das PronaX-Support-Team steht Ihnen bei allen Fragen zur Plattform gerne zur Verfügung.',
  },
  'Dërgo Mesazh': { en: 'Send Message', de: 'Nachricht senden' },
  'Përgjigje për pyetjet më të shpeshta rreth publikimit të pronave, planeve të pagesës dhe sigurisë në PronaX.': {
    en: 'Answers to the most frequently asked questions about publishing properties and safety on PronaX.',
    de: 'Antworten auf die häufigsten Fragen zum Veröffentlichen von Immobilien und zur Sicherheit bei PronaX.',
  },
  'Pyetjet e Bëra më Shpesh': { en: 'Frequently Asked Questions', de: 'Häufig gestellte Fragen' },
  'Gjithçka që Duhet të Dini mbi PronaX': {
    en: 'Everything You Need to Know About PronaX',
    de: 'Alles, was Sie über PronaX wissen müssen',
  },
  'Gjeni përgjigje të qarta mbi publikimin falas, kërkimin e pronave dhe sigurinë në PronaX.': {
    en: 'Find clear answers on free publishing, searching properties, and safety on PronaX.',
    de: 'Finden Sie klare Antworten zu kostenloser Veröffentlichung, Immobiliensuche und Sicherheit auf PronaX.',
  },
  'Kontakti & Mbështetja': { en: 'Contact & Support', de: 'Kontakt & Support' },
  'Na kontakto për ndihmë teknike, pyetje rreth shpalljeve ose bashkëpunim me PronaX Kosovë.': {
    en: 'Contact us for technical help, listing questions, or partnership with PronaX Kosovo.',
    de: 'Kontaktieren Sie uns für technische Hilfe, Fragen zu Inseraten oder Kooperationen mit PronaX Kosovo.',
  },
  'Ju lutem plotësoni të gjitha fushat e detyrueshme (*).': {
    en: 'Please fill in all required fields (*).',
    de: 'Bitte füllen Sie alle Pflichtfelder (*) aus.',
  },
  'Ndodhi një gabim gjatë dërgimit. Ju lutem provoni sërish.': {
    en: 'An error occurred while sending. Please try again.',
    de: 'Beim Senden ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.',
  },
  'Ndihmë & Mbështetje': { en: 'Help & Support', de: 'Hilfe & Support' },
  'Kontaktoni Ekipin e PronaX': { en: 'Contact the PronaX Team', de: 'Kontaktieren Sie das PronaX-Team' },
  "Jemi këtu për t'ju ndihmuar me publikimin e pronave, bashkëpunimet me agjenci dhe çdo pyetje tjetër.": {
    en: 'We are here to help you with publishing properties, agency partnerships, and any other questions.',
    de: 'Wir helfen Ihnen gerne bei der Veröffentlichung von Immobilien, Agenturpartnerschaften und allen weiteren Fragen.',
  },
  'Informacionet Zyrtare': { en: 'Official Details', de: 'Offizielle Kontaktdaten' },
  'Email Administrativ:': { en: 'Admin Email:', de: 'Verwaltungs-E-Mail:' },
  'Përgjigje brenda 24 orëve': { en: 'Response within 24 hours', de: 'Antwort innerhalb von 24 Stunden' },
  'Selia & Territori:': { en: 'Office & Territory:', de: 'Sitz & Gebiet:' },
  'Prishtinë, Republika e Kosovës': { en: 'Prishtina, Republic of Kosovo', de: 'Prishtina, Republik Kosovo' },
  'Mbulim në 38 komuna': { en: 'Coverage in 38 municipalities', de: 'Abdeckung in 38 Gemeinden' },
  'Orari i Mbështetjes:': { en: 'Support Hours:', de: 'Support-Zeiten:' },
  'E Hënë – E Shtunë: 09:00 – 18:00': {
    en: 'Monday – Saturday: 09:00 – 18:00',
    de: 'Montag – Samstag: 09:00 – 18:00',
  },
  'Rrjetet Sociale (TikTok):': { en: 'Social Media (TikTok):', de: 'Soziale Medien (TikTok):' },
  'Video ture të pronave & lajmet e fundit': {
    en: 'Property video tours & latest news',
    de: 'Immobilien-Videotouren & Neuigkeiten',
  },
  'email@shembull.com': { en: 'email@example.com', de: 'email@beispiel.de' },
  'Numri i Telefonit (Opsional)': { en: 'Phone Number (Optional)', de: 'Telefonnummer (Optional)' },
  'Subjekti *': { en: 'Subject *', de: 'Betreff *' },
  'psh. Pyetje rreth publikimit të pronës': {
    en: 'e.g. Question about publishing a property',
    de: 'z. B. Frage zur Veröffentlichung einer Immobilie',
  },
  'Mesazhi Juaj *': { en: 'Your Message *', de: 'Ihre Nachricht *' },
  'Shkruani pyetjen ose kërkesën tuaj këtu...': {
    en: 'Write your question or inquiry here...',
    de: 'Schreiben Sie hier Ihre Frage oder Anfrage...',
  },
  'Agjencitë e Patundshmërisë në Kosovë': {
    en: 'Real Estate Agencies in Kosovo',
    de: 'Immobilienagenturen im Kosovo',
  },
  'Zbulo agjencitë e verifikuara të patundshmërive dhe ndërmjetësit profesionalë në të gjithë Kosovën.': {
    en: 'Discover verified real estate agencies and professional brokers across all of Kosovo.',
    de: 'Entdecken Sie verifizierte Immobilienagenturen und professionelle Makler im gesamten Kosovo.',
  },

  // Statistika (/statistika) & Komuna SEO (/komuna, /komuna/[komuna], /komuna/[komuna]/[kategoria])
  'Indeksi i Tregut dhe Çmimet në Kosovë': {
    en: 'Kosovo Market Index & Property Prices',
    de: 'Immobilienmarkt-Index & Preise im Kosovo',
  },
  'Statistikat e Çmimeve': { en: 'Price Statistics', de: 'Preisstatistiken' },
  'Nga shpalljet aktive me m²': {
    en: 'From active listings with m²',
    de: 'Aus aktiven Inseraten mit m²',
  },
  'Nga shpalljet aktive me qira': {
    en: 'From active rental listings',
    de: 'Aus aktiven Mietinseraten',
  },
  'Mbulim në gjithë Kosovën': { en: 'Nationwide Kosovo coverage', de: 'Kosovo-weite Abdeckung' },
  'Komuna': { en: 'Municipality', de: 'Gemeinde' },
  'Rajoni': { en: 'Region', de: 'Region' },
  'Shpallje': { en: 'Listings', de: 'Inserate' },
  'Mesatarja Shitje (€/m²)': { en: 'Avg Sale (€/m²)', de: 'Ø Verkauf (€/m²)' },
  'Qiraja Mesatare (€/muaj)': { en: 'Avg Rent (€/mo)', de: 'Ø Miete (€/Monat)' },
  'Veprimi': { en: 'Action', de: 'Aktion' },
  'Ref.': { en: 'Ref.', de: 'Ref.' },
  'Po ngarkohen statistikat...': { en: 'Loading statistics...', de: 'Statistiken werden geladen...' },
  'Duke ngarkuar pronat e komunës...': {
    en: 'Loading municipality properties...',
    de: 'Immobilien der Gemeinde werden geladen...',
  },
  'Komuna nuk u gjet': { en: 'Municipality not found', de: 'Gemeinde nicht gefunden' },
  'Faqja nuk u gjet': { en: 'Page not found', de: 'Seite nicht gefunden' },
  'Të gjitha pronat': { en: 'All properties', de: 'Alle Immobilien' },
  'Mesatarja / m²': { en: 'Average / m²', de: 'Durchschnitt / m²' },
  'Filtro & Ruaj Kërkimin': { en: 'Filter & Save Search', de: 'Filtern & Suche speichern' },
  'Ruaj Kërkimin për Njoftim': { en: 'Save Search for Alerts', de: 'Suche für Benachrichtigung speichern' },
  'Po (Të Gjelbër)': { en: 'Yes (Green)', de: 'Ja (Grün)' },
  'Zgjidhni komunën për të shfletuar pronat në shitje dhe me qira': {
    en: 'Select a municipality to browse properties for sale and rent',
    de: 'Wählen Sie eine Gemeinde, um Kauf- und Mietimmobilien zu durchsuchen',
  },
  'Eksploroni të gjitha 38 komunat e Kosovës me ndarje sipas kategorive dhe rajoneve.': {
    en: 'Explore all 38 municipalities of Kosovo filtered by categories and regions.',
    de: 'Entdecken Sie alle 38 Gemeinden des Kosovo nach Kategorien und Regionen.',
  },
  'Pronat e Tjera në Kosovë': { en: 'Other Properties in Kosovo', de: 'Weitere Immobilien im Kosovo' },
  'Kërko në Komuna Tjera': { en: 'Search in Other Municipalities', de: 'In anderen Gemeinden suchen' },

  // Sitewide Metadata, Page Titles & Fallback Tokens
  'PronaX — Tregu i Pronave në Kosovë': {
    en: 'PronaX — Kosovo Real Estate Marketplace',
    de: 'PronaX — Immobilienmarktplatz im Kosovo',
  },
  'PronaX Kosovë — Tregu i Pronave': {
    en: 'PronaX Kosovo — Real Estate Marketplace',
    de: 'PronaX Kosovo — Immobilienmarktplatz',
  },
  'Tregu kryesor i pasurive të paluajtshme në Republikën e Kosovës. Gjej ose publiko falas banesa, shtëpi, troje dhe lokale afariste në të gjitha 38 komunat e Kosovës.': {
    en: 'The leading real estate marketplace in the Republic of Kosovo. Find or publish apartments, houses, land, and commercial spaces for free across all 38 municipalities of Kosovo.',
    de: 'Der führende Immobilienmarktplatz in der Republik Kosovo. Finden oder inserieren Sie Wohnungen, Häuser, Grundstücke und Gewerbeflächen kostenlos in allen 38 Gemeinden des Kosovo.',
  },
  'Tregu modern dhe i sigurt i patundshmërive në të gjithë Kosovën.': {
    en: 'The modern and trusted real estate marketplace across all of Kosovo.',
    de: 'Der moderne und vertrauenswürdige Immobilienmarktplatz im gesamten Kosovo.',
  },
  'Gjej shtëpinë, banesën apo investimin tënd në Kosovë.': {
    en: 'Find your home, apartment, or investment in Kosovo.',
    de: 'Finden Sie Ihr Haus, Ihre Wohnung oder Ihre Investition im Kosovo.',
  },
  'Statistikat e Tregut të Pronave në Kosovë | PronaX': {
    en: 'Kosovo Property Market Statistics | PronaX',
    de: 'Immobilienmarktstatistiken Kosovo | PronaX',
  },
  'Statistikat e Tregut & Çmimet Mesatare për m² në Kosovë': {
    en: 'Market Statistics & Average Prices per m² in Kosovo',
    de: 'Marktstatistiken & Durchschnittspreise pro m² im Kosovo',
  },
  'Çmimet mesatare për m² në shitje dhe qira në Kosovë të llogaritura nga shpalljet aktive në PronaX.': {
    en: 'Average sale and rent prices per m² in Kosovo calculated from active listings on PronaX.',
    de: 'Durchschnittliche Kauf- und Mietpreise pro m² im Kosovo, berechnet aus aktiven Inseraten auf PronaX.',
  },
  'Shihni çmimin mesatar për m² në Prishtinë, Prizren, Pejë, Ferizaj dhe të gjitha komunat e Kosovës, plus vlerësuesin e shpejtë të pronës në PronaX.': {
    en: 'View average prices per m² in Prishtina, Prizren, Peja, Ferizaj and all Kosovo municipalities, plus PronaX’s quick property estimator.',
    de: 'Sehen Sie Durchschnittspreise pro m² in Prishtina, Prizren, Peja, Ferizaj und allen Gemeinden des Kosovo sowie den schnellen Immobilienrechner auf PronaX.',
  },
  'Prona sipas Komunave të Kosovës | PronaX': {
    en: 'Properties by Kosovo Municipality | PronaX',
    de: 'Immobilien nach Gemeinden im Kosovo | PronaX',
  },
  'Prona sipas Komunave të Kosovës (38 Komuna)': {
    en: 'Properties by Kosovo Municipality (38 Municipalities)',
    de: 'Immobilien nach Gemeinden im Kosovo (38 Gemeinden)',
  },
  'Zgjidhni komunën për të parë banesat, shtëpitë, trojet dhe lokalet afariste në shitje ose me qira.': {
    en: 'Select a municipality to view apartments, houses, land, and commercial spaces for sale or rent.',
    de: 'Wählen Sie eine Gemeinde, um Wohnungen, Häuser, Grundstücke und Gewerbeflächen zum Kauf oder zur Miete anzuzeigen.',
  },
  'Eksploro pronat në shitje dhe me qira drejtpërdrejt në hartën interaktive të Republikës së Kosovës.': {
    en: 'Explore properties for sale and rent directly on the interactive map of the Republic of Kosovo.',
    de: 'Entdecken Sie Kauf- und Mietimmobilien direkt auf der interaktiven Karte der Republik Kosovo.',
  },
  'Kyçu në PronaX': { en: 'Sign in to PronaX', de: 'Bei PronaX anmelden' },
  'Pronë': { en: 'Property', de: 'Immobilie' },
  'Kosovë': { en: 'Kosovo', de: 'Kosovo' },
  ', Kosovë': { en: ', Kosovo', de: ', Kosovo' },
  '• Kosovë': { en: '• Kosovo', de: '• Kosovo' },
  '(Kosovë)': { en: '(Kosovo)', de: '(Kosovo)' },
  '1 pronë': { en: '1 property', de: '1 Immobilie' },
  'prona aktive': { en: 'active properties', de: 'aktive Immobilien' },
  'të reja': { en: 'new', de: 'neu' },
  'tokë': { en: 'land', de: 'Grundstück' },

  // Help (/ndihma) & FAQ (/faq) Q&A
  'Sa kushton publikimi i një prone në PronaX?': {
    en: 'How much does it cost to publish a property on PronaX?',
    de: 'Wie viel kostet es, eine Immobilie auf PronaX zu veröffentlichen?',
  },
  'Publikimi në PronaX është 100% falas (0 €) për të gjithë përdoruesit. Nuk ka asnjë tarifë, abonim apo kartelë bankare të nevojshme.': {
    en: 'Publishing on PronaX is 100% free (€0) for all users. There are no fees, subscriptions, or bank cards required.',
    de: 'Das Veröffentlichen auf PronaX ist für alle Nutzer 100% kostenlos (0 €). Es sind keine Gebühren, Abonnements oder Bankkarten erforderlich.',
  },
  'Publikimi i pronave në PronaX është 100% falas për të gjithë (shitës privatë dhe agjenci)! Nuk ka asnjë tarifë, asnjë abonim dhe asnjë kartelë bankare të nevojshme.': {
    en: 'Publishing properties on PronaX is 100% free for everyone (private sellers and agencies)! There are no fees, no subscriptions, and no bank card required.',
    de: 'Das Veröffentlichen von Immobilien auf PronaX ist für alle kostenlos (Privatverkäufer und Agenturen)! Keine Gebühren, keine Abonnements und keine Bankkarte erforderlich.',
  },
  'Sa kohë mbetet prona aktive pas publikimit?': {
    en: 'How long does a property remain active after publishing?',
    de: 'Wie lange bleibt eine Immobilie nach der Veröffentlichung aktiv?',
  },
  'Pronat e publikuara në PronaX nuk kanë datë skadimi — ato mbeten aktive në kërkim dhe në hartë derisa ju t\'i fshini nga paneli juaj "Pronat e Mia".': {
    en: 'Properties published on PronaX have no expiration date — they remain active in search and on the map until you delete them from your "My Properties" dashboard.',
    de: 'Auf PronaX veröffentlichte Immobilien haben kein Ablaufdatum — sie bleiben in der Suche und auf der Karte aktiv, bis Sie sie im Bereich „Meine Immobilien“ löschen.',
  },
  'A kanë datë skadimi pronat e publikuara?': {
    en: 'Do published properties have an expiration date?',
    de: 'Haben veröffentlichte Immobilien ein Ablaufdatum?',
  },
  "Jo! Shpalljet e publikuara në PronaX nuk skadojnë. Ato mbeten aktive në kërkim, në ballinë dhe në hartë derisa ju vetë t'i fshini nga paneli juaj.": {
    en: 'No! Listings published on PronaX never expire. They remain active in search, on the homepage, and on the map until you delete them from your dashboard.',
    de: 'Nein! Inserate auf PronaX laufen nicht ab. Sie bleiben in der Suche, auf der Startseite und auf der Karte aktiv, bis Sie sie selbst in Ihrem Dashboard löschen.',
  },
  'A kërkohet kartelë bankare ose abonim?': {
    en: 'Is a bank card or subscription required?',
    de: 'Ist eine Bankkarte oder ein Abonnement erforderlich?',
  },
  'Jo, absolutisht jo! PronaX është tërësisht falas dhe pa kartelë bankare.': {
    en: 'No, absolutely not! PronaX is completely free and requires no bank card.',
    de: 'Nein, absolut nicht! PronaX ist völlig kostenlos und ohne Bankkarte nutzbar.',
  },
  'Sa prona mund të publikoj falas?': {
    en: 'How many properties can I publish for free?',
    de: 'Wie viele Immobilien kann ich kostenlos veröffentlichen?',
  },
  'Mund të publikoni prona pa limit, falas dhe në çdo kohë nga faqja "Publiko Pronën".': {
    en: 'You can publish unlimited properties for free at any time from the "Post Property" page.',
    de: 'Sie können jederzeit kostenlos und unbegrenzt Immobilien über die Seite „Immobilie inserieren“ veröffentlichen.',
  },
  'A mund ta fsheh adresën time të saktë për arsye privatësie?': {
    en: 'Can I hide my exact address for privacy reasons?',
    de: 'Kann ich meine genaue Adresse aus Datenschutzgründen verbergen?',
  },
  'Po. Gjatë publikimit mund të zgjidhni të shfaqni vetëm vendndodhjen e përafërt (komunën dhe vendbanimin) pa zbuluar numrin ekzakt të ndërtesës apo hyrjes.': {
    en: 'Yes. When publishing, you can choose to display only the approximate location (municipality and settlement) without revealing the exact building or entrance number.',
    de: 'Ja. Bei der Veröffentlichung können Sie festlegen, dass nur der ungefähre Standort (Gemeinde und Ortschaft) angezeigt wird, ohne die genaue Haus- oder Eingangsnummer preiszugeben.',
  },
  'Si verifikohen agjencitë e patundshmërive?': {
    en: 'How are real estate agencies verified?',
    de: 'Wie werden Immobilienagenturen verifiziert?',
  },
  "Gjatë regjistrimit si agjenci, kërkohet numri i certifikatës ARBK dhe adresa e zyrës. Administratorët tanë kryejnë verifikimin në regjistrin zyrtar brenda 24–48 orëve para se profilit t'i jepet vula e verifikimit.": {
    en: 'When registering as an agency, the KBRA business certificate number and office address are required. Our administrators verify this in the official registry within 24–48 hours before granting the verified badge.',
    de: 'Bei der Registrierung als Agentur sind die ARBK-Handelsregisternummer und die Büroadresse erforderlich. Unsere Administratoren prüfen dies innerhalb von 24–48 Stunden im offiziellen Register, bevor das Verifizierungsabzeichen erteilt wird.',
  },
  'Sa fotografi mund të ngarkoj për pronën time?': {
    en: 'How many photos can I upload for my property?',
    de: 'Wie viele Fotos kann ich für meine Immobilie hochladen?',
  },
  'Ju mund të ngarkoni nga 1 deri në 30 fotografi me cilësi të lartë (JPG, PNG ose WEBP) me madhësi deri në 10 MB për secilën foto.': {
    en: 'You can upload from 1 to 30 high-quality photos (JPG, PNG, or WEBP) up to 10 MB per photo.',
    de: 'Sie können 1 bis 30 hochwertige Fotos (JPG, PNG oder WEBP) mit bis zu 10 MB pro Foto hochladen.',
  },
  'Si mund të raportoj një shpallje të dyshimtë apo mashtruese?': {
    en: 'How can I report a suspicious or fraudulent listing?',
    de: 'Wie kann ich ein verdächtiges oder betrügerisches Inserat melden?',
  },
  'Në çdo faqe të detajeve të pronës ekziston butoni "Raportoni". Zgjidhni arsyen (çmim i rremë, e dubluar, etj.) dhe ekipi ynë i moderimit do ta shqyrtojë rastin me përparësi të lartë.': {
    en: 'Every property detail page has a "Report" button. Select the reason (fake price, duplicate, etc.) and our moderation team will review the case with high priority.',
    de: 'Auf jeder Immobilienseite gibt es die Schaltfläche „Melden“. Wählen Sie den Grund (falscher Preis, Duplikat usw.), und unser Moderationsteam prüft den Fall mit hoher Priorität.',
  },
  'Si mund të raportoj një shpallje mashtruese apo me çmim jo real?': {
    en: 'How can I report a fraudulent listing or unrealistic price?',
    de: 'Wie kann ich ein betrügerisches Inserat oder einen unrealistischen Preis melden?',
  },
  'Çdo pronë ka butonin "Raporto pronën". Gjithashtu mund të na shkruani drejtpërdrejt në pronaxestate@outlook.com dhe ekipi ynë i moderimit do ta shqyrtojë rastin brenda pak orësh.': {
    en: 'Every property has a "Report property" button. You can also write directly to pronaxestate@outlook.com and our moderation team will review the case within a few hours.',
    de: 'Jede Immobilie hat eine Schaltfläche „Immobilie melden“. Sie können uns auch direkt an pronaxestate@outlook.com schreiben – unser Moderationsteam prüft den Fall innerhalb weniger Stunden.',
  },
  'A mbulohen të gjitha komunat e Kosovës?': {
    en: 'Are all municipalities of Kosovo covered?',
    de: 'Werden alle Gemeinden des Kosovo abgedeckt?',
  },
  'Po! PronaX mbulon të gjitha 38 komunat e Republikës së Kosovës me vendbanimet, fshatrat dhe lagjet përkatëse, duke përfshirë kërkimin interaktiv me hartë.': {
    en: 'Yes! PronaX covers all 38 municipalities of the Republic of Kosovo with their settlements, villages, and neighborhoods, including interactive map search.',
    de: 'Ja! PronaX deckt alle 38 Gemeinden der Republik Kosovo samt Ortschaften, Dörfern und Stadtteilen ab – einschließlich interaktiver Kartensuche.',
  },

  // Contact, Auth, Forms, Modals & SEO Categories
  "Mesazhi juaj u dërgua me sukses te stafi i PronaX! Do t'ju përgjigjemi në email brenda 24 orëve.": {
    en: 'Your message was sent successfully to the PronaX team! We will reply by email within 24 hours.',
    de: 'Ihre Nachricht wurde erfolgreich an das PronaX-Team gesendet! Wir antworten Ihnen innerhalb von 24 Stunden per E-Mail.',
  },
  'Raportimi i Njoftimeve të Dyshimta': {
    en: 'Reporting Suspicious Listings',
    de: 'Verdächtige Inserate melden',
  },
  'Nëse vëreni një shpallje të rreme, mashtrim apo të dhëna kontakti të pasakta, ju lutem shkruani menjëherë në': {
    en: 'If you notice a fake listing, scam, or incorrect contact information, please write immediately to',
    de: 'Wenn Sie ein gefälschtes Inserat, Betrug oder falsche Kontaktdaten bemerken, schreiben Sie bitte umgehend an',
  },
  'me ID e pronës.': { en: 'with the property ID.', de: 'mit der Immobilien-ID.' },
  'Dërgoni një Mesazh të Drejtpërdrejtë': { en: 'Send a Direct Message', de: 'Direkte Nachricht senden' },
  'Email Adresa *': { en: 'Email Address *', de: 'E-Mail-Adresse *' },
  'Adresa Email': { en: 'Email Address', de: 'E-Mail-Adresse' },
  'adresa@shembull.com': { en: 'address@example.com', de: 'adresse@beispiel.de' },
  'Ndodhi një gabim gjatë lidhjes. Ju lutem provoni përsëri.': {
    en: 'A connection error occurred. Please try again.',
    de: 'Ein Verbindungsfehler ist aufgetreten. Bitte versuchen Sie es erneut.',
  },
  'Keni edhe': { en: 'You have', de: 'Sie haben noch' },
  'tentativë': { en: 'attempt', de: 'Versuch' },
  'tentativa': { en: 'attempts', de: 'Versuche' },
  'para bllokimit.': { en: 'remaining before lockout.', de: 'bis zur Sperrung übrig.' },
  'Fjalëkalimi duhet të ketë të paktën 8 karaktere.': {
    en: 'Password must be at least 8 characters long.',
    de: 'Das Passwort muss mindestens 8 Zeichen lang sein.',
  },
  'të PronaX. Jam i/e vetëdijshëm se platforma mbledh dhe procedon të dhëna personale sipas GDPR.': {
    en: 'of PronaX. I acknowledge that the platform collects and processes personal data under GDPR.',
    de: 'von PronaX. Mir ist bekannt, dass die Plattform personenbezogene Daten gemäß DSGVO verarbeitet.',
  },
  'Rezervo Vizitë në Pronë': { en: 'Book a Property Viewing', de: 'Besichtigung buchen' },
  'Pronari/agjencia mori datën (': {
    en: 'The owner/agency received the date (',
    de: 'Der Eigentümer/die Agentur hat das Datum erhalten (',
  },
  ") dhe do t'ju kontaktojë së shpejti për konfirmim.": {
    en: ') and will contact you shortly to confirm.',
    de: ') und wird sich in Kürze zur Bestätigung bei Ihnen melden.',
  },
  'Emri juaj': { en: 'Your name', de: 'Ihr Name' },
  'Nr. Telefoni (opsional)': { en: 'Phone no. (optional)', de: 'Telefonnr. (optional)' },
  'Jam i interesuar për këtë pronë...': {
    en: 'I am interested in this property...',
    de: 'Ich interessiere mich für diese Immobilie...',
  },
  '• Vendndodhja e përafërt për mbrojtje të privatësisë.': {
    en: '• Approximate location to protect privacy.',
    de: '• Ungefährer Standort zum Schutz der Privatsphäre.',
  },
  'https://www.youtube.com/watch?v=... ose https://vimeo.com/...': {
    en: 'https://www.youtube.com/watch?v=... or https://vimeo.com/...',
    de: 'https://www.youtube.com/watch?v=... oder https://vimeo.com/...',
  },
  'Hapi': { en: 'Step', de: 'Schritt' },
  'Fshij foton': { en: 'Delete photo', de: 'Foto löschen' },
  'Numri i Telefonit *': { en: 'Phone Number *', de: 'Telefonnummer *' },
  'Pa Afat Skadimi': { en: 'No Expiration Date', de: 'Kein Ablaufdatum' },
  '(shto GOOGLE_MAPS_API_KEY për autocomplete)': {
    en: '(add GOOGLE_MAPS_API_KEY for autocomplete)',
    de: '(GOOGLE_MAPS_API_KEY für Autovervollständigung hinzufügen)',
  },

  // Statistika, Agencies, Dashboard & Split JSX Nodes
  'Analiza e Tregut • Kosovë': { en: 'Market Analysis • Kosovo', de: 'Marktanalyse • Kosovo' },
  'në shitje •': { en: 'for sale •', de: 'zum Verkauf •' },
  'Vlerat me etiketë jeshile llogariten direkt nga shpalljet reale; të tjerat janë referencë tregu.': {
    en: 'Values with a green badge are calculated directly from live listings; others are market benchmarks.',
    de: 'Werte mit grünem Abzeichen werden direkt aus aktiven Inseraten berechnet; andere sind Marktreferenzwerte.',
  },
  'Për Agjencitë e Patundshmërive': { en: 'For Real Estate Agencies', de: 'Für Immobilienagenturen' },
  'profesionistë': { en: 'professionals', de: 'Profis' },
  'Numri i Biznesit:': { en: 'Business Number:', de: 'Geschäftsnummer:' },
  'Shpalljet e Agjencisë (': { en: 'Agency Listings (', de: 'Inserate der Agentur (' },
  'Kontaktoni drejtpërdrejt agjentët e': {
    en: 'Contact the agents directly at',
    de: 'Kontaktieren Sie die Makler direkt bei',
  },
  'për të diskutuar pronat apo bashkëpunimin.': {
    en: 'to discuss properties or partnership.',
    de: 'um Immobilien oder eine Zusammenarbeit zu besprechen.',
  },
  'Pronat e Mia të Preferuara (': {
    en: 'My Favorite Properties (',
    de: 'Meine Lieblingsimmobilien (',
  },
  'Kërkimet & Njoftimet (': {
    en: 'Saved Searches & Alerts (',
    de: 'Gespeicherte Suchen & Alarme (',
  },
  'njoftime të dërguara': { en: 'alerts sent', de: 'gesendete Alarme' },
  'Ruajtur më': { en: 'Saved on', de: 'Gespeichert am' },
  '✓ Mesazhi u dërgua!': { en: '✓ Message sent!', de: '✓ Nachricht gesendet!' },
  '✗ Dërgimi dështoi — provo sërish': {
    en: '✗ Sending failed — try again',
    de: '✗ Senden fehlgeschlagen — erneut versuchen',
  },
  'Numri ARBK / Licenca': { en: 'KBRA / License Number', de: 'ARBK- / Lizenznummer' },
  'prona të listuara': { en: 'properties listed', de: 'gelistete Immobilien' },
  'ID e Pronës:': { en: 'Property ID:', de: 'Immobilien-ID:' },
  'Ref e pagesës:': { en: 'Payment ref:', de: 'Zahlungsref.:' },
  'Përfaqësues:': { en: 'Representative:', de: 'Vertreter:' },
  'Anëtar që nga': { en: 'Member since', de: 'Mitglied seit' },
  'Prona të tjera në këtë zonë (': {
    en: 'Other properties in this area (',
    de: 'Weitere Immobilien in dieser Gegend (',
  },
  'Krahasimi i Pronave (': { en: 'Compare Properties (', de: 'Immobilien vergleichen (' },
  'Pjesëmarrja Vetjake (': { en: 'Down Payment (', de: 'Eigenkapital (' },
  'Muaj)': { en: 'Months)', de: 'Monate)' },
  '/ muaj': { en: '/ month', de: '/ Monat' },
  'Kësti llogaritet me anuitete të barabarta mujore për': {
    en: 'Installment calculated with equal monthly payments over',
    de: 'Die Rate wird mit gleichen monatlichen Annuitäten berechnet über',
  },
  'muaj.': { en: 'months.', de: 'Monate.' },
  'Gabim gjatë gjenerimit me AI:': {
    en: 'Error generating with AI:',
    de: 'Fehler bei der KI-Generierung:',
  },
  'Këshillë: Përshkrimi bëhet më i plotë nëse shtoni:': {
    en: 'Tip: The description becomes more complete if you add:',
    de: 'Tipp: Die Beschreibung wird vollständiger, wenn Sie Folgendes hinzufügen:',
  },
  'Teksti vendoset në formular vetëm pasi të klikoni': {
    en: 'The text is placed in the form only after you click',
    de: 'Der Text wird erst nach dem Klicken in das Formular übernommen',
  },
  'Të Dhënat e Çmimit në': { en: 'Price Data in', de: 'Preisdaten in' },
  'Mesatarja në': { en: 'Average in', de: 'Durchschnitt in' },
  'Bazuar në': { en: 'Based on', de: 'Basierend auf' },
  'shpallje aktive për': { en: 'active listings for', de: 'aktive Inserate für' },
  ', çmimet aktuale në platformë lëvizin nga': {
    en: ', current prices on the platform range from',
    de: ', die aktuellen Preise auf der Plattform reichen von',
  },
  'deri në': { en: 'to', de: 'bis' },
  'Aktualisht kjo është ndër shpalljet e para aktive për': {
    en: 'Currently this is among the first active listings for',
    de: 'Derzeit gehört dies zu den ersten aktiven Inseraten für',
  },
  '. Çmimi për metër katror llogaritet automatikisht kur sipërfaqja është e specifikuar.': {
    en: '. Price per square meter is automatically calculated when the area is specified.',
    de: '. Der Quadratmeterpreis wird automatisch berechnet, wenn die Fläche angegeben ist.',
  },
  '3 ditë': { en: '3 days', de: '3 Tage' },
  '7 ditë': { en: '7 days', de: '7 Tage' },
  '30 ditë': { en: '30 days', de: '30 Tage' },
  'Dështoi simulimi i webhook-ut.': { en: 'Webhook simulation failed.', de: 'Webhook-Simulation fehlgeschlagen.' },
  'Gabim gjatë ekzekutimit të simulimit.': {
    en: 'Error executing simulation.',
    de: 'Fehler bei der Ausführung der Simulation.',
  },
  'Simulo Pagesë të Suksesshme (': {
    en: 'Simulate Successful Payment (',
    de: 'Erfolgreiche Zahlung simulieren (',
  },
  'Referenca e pagesës mungon.': { en: 'Payment reference is missing.', de: 'Zahlungsreferenz fehlt.' },
  'Nuk mund të verifikohej transaksioni.': {
    en: 'Could not verify transaction.',
    de: 'Transaktion konnte nicht verifiziert werden.',
  },
  'Gabim gjatë leximit të dëshmisë së pagesës.': {
    en: 'Error reading payment receipt.',
    de: 'Fehler beim Lesen des Zahlungsbelegs.',
  },
  'Transaksioni u procesua me sukses. Publikimi juaj është i vlefshëm sipas planit të zgjedhur.': {
    en: 'Transaction processed successfully. Your listing is valid under the selected plan.',
    de: 'Transaktion erfolgreich verarbeitet. Ihr Inserat ist gemäß dem gewählten Plan aktiv.',
  },

  // Komuna SEO Categories & Split Nodes
  'Banesa në Shitje': { en: 'Apartments for Sale', de: 'Wohnungen zum Verkauf' },
  'Banesa me Qira': { en: 'Apartments for Rent', de: 'Wohnungen zur Miete' },
  'Shtëpi në Shitje': { en: 'Houses for Sale', de: 'Häuser zum Verkauf' },
  'Shtëpi me Qira': { en: 'Houses for Rent', de: 'Häuser zur Miete' },
  'Vila në Shitje': { en: 'Villas for Sale', de: 'Villen zum Verkauf' },
  'Troje në Shitje': { en: 'Land for Sale', de: 'Grundstücke zum Verkauf' },
  'Lokale Afariste në Shitje': { en: 'Commercial Spaces for Sale', de: 'Gewerbeflächen zum Verkauf' },
  'Lokale Afariste me Qira': { en: 'Commercial Spaces for Rent', de: 'Gewerbeflächen zur Miete' },
  'Zyra me Qira': { en: 'Offices for Rent', de: 'Büros zur Miete' },
  'Prona me Qira': { en: 'Properties for Rent', de: 'Mietimmobilien' },
  'Kategoritë në': { en: 'Categories in', de: 'Kategorien in' },
  'Ende nuk ka shpallje aktive për këtë filtër në': {
    en: 'There are no active listings matching this filter in',
    de: 'Für diesen Filter gibt es noch keine aktiven Inserate in',
  },
  'Mund të shfletoni të gjitha pronat në': {
    en: 'You can browse all properties in',
    de: 'Sie können alle Immobilien durchsuchen in',
  },
  ", të ruani kërkimin për t'u njoftuar me email sapo të shtohet një pronë, ose të publikoni pronën tuaj falas.": {
    en: ', save this search to get email alerts as soon as a property is added, or publish your property for free.',
    de: ', diese Suche für E-Mail-Benachrichtigungen bei neuen Inseraten speichern oder Ihre Immobilie kostenlos inserieren.',
  },
  'Lagjet dhe vendbanimet kryesore në': {
    en: 'Main neighborhoods and settlements in',
    de: 'Wichtigste Stadtteile und Ortschaften in',
  },

  // 360° Virtual Tour & Vertical Video Reels
  '360° Tur': { en: '360° Tour', de: '360°-Tour' },
  'Tur Virtual 360°': { en: '360° Virtual Tour', de: '360°-Virtueller Rundgang' },
  'Tur Virtual 360° (Pamje)': { en: '360° Virtual Tour (Preview)', de: '360°-Virtueller Rundgang (Vorschau)' },
  'Tur Virtual 360° (Opsionale, deri 6 pamje • max 250 MB)': {
    en: '360° Virtual Tour (Optional, up to 6 scenes • max 250 MB)',
    de: '360°-Virtueller Rundgang (Optional, bis zu 6 Ansichten • max. 250 MB)',
  },
  'Ngarkoni foto panoramike 360° (equirectangular ose panoramë e gjerë) për blerësit që duan të shikojnë dhomat interaktivisht.': {
    en: 'Upload 360° panoramic photos (equirectangular or wide panorama) for buyers who want to explore rooms interactively.',
    de: 'Laden Sie 360°-Panoramafotos (äquirektangulär oder Weitwinkelpanorama) für Käufer hoch, die Räume interaktiv erkunden möchten.',
  },
  'Hiq pamjen 360°': { en: 'Remove 360° scene', de: '360°-Ansicht entfernen' },
  'Emri i dhomës (p.sh. Salloni, Kuzhina)': {
    en: 'Room name (e.g. Living Room, Kitchen)',
    de: 'Raumname (z. B. Wohnzimmer, Küche)',
  },
  'Po ngarkohet pamja 360°...': { en: 'Loading 360° view...', de: '360°-Ansicht wird geladen...' },
  'Nuk u arrit të ngarkohej imazhi panoramik 360°.': {
    en: 'Could not load 360° panoramic image.',
    de: 'Das 360°-Panoramabild konnte nicht geladen werden.',
  },
  'Tërhiqni për të rrotulluar 360°': { en: 'Drag to look around 360°', de: 'Ziehen zum 360°-Umschauen' },
  'Ndalo rrotullimin automatik': { en: 'Pause auto-rotate', de: 'Automatische Drehung pausieren' },
  'Fillo rrotullimin automatik': { en: 'Start auto-rotate', de: 'Automatische Drehung starten' },
  'Afro (Zoom In)': { en: 'Zoom In', de: 'Vergrößern' },
  'Afro': { en: 'Zoom In', de: 'Vergrößern' },
  'Largo (Zoom Out)': { en: 'Zoom Out', de: 'Verkleinern' },
  'Largo': { en: 'Zoom Out', de: 'Verkleinern' },
  'Rivendos pamjen': { en: 'Reset view', de: 'Ansicht zurücksetzen' },
  'Ekran i plotë': { en: 'Fullscreen', de: 'Vollbild' },
  'Dil nga ekrani i plotë': { en: 'Exit fullscreen', de: 'Vollbild beenden' },
  'Formati i Videos:': { en: 'Video Format:', de: 'Videoformat:' },
  'Video Horizontale (16:9)': { en: 'Horizontal Video (16:9)', de: 'Horizontales Video (16:9)' },
  'Video Reel Vertikale (9:16)': { en: 'Vertical Reel Video (9:16)', de: 'Vertikales Reel-Video (9:16)' },
  'Ose Vendosni Link të Videos (YouTube / Shorts / Vimeo)': {
    en: 'Or Paste a Video Link (YouTube / Shorts / Vimeo)',
    de: 'Oder Videolink einfügen (YouTube / Shorts / Vimeo)',
  },

  // Step 4 Expanded Specs & Property Edit/Delete
  'Sallone / Dhoma Dite': { en: 'Living Rooms', de: 'Wohnzimmer' },
  'Sallone': { en: 'Living Rooms', de: 'Wohnzimmer' },
  'Banjo / WC': { en: 'Bathrooms / WC', de: 'Bäder / WC' },
  'Gjithsej Kate': { en: 'Total Floors', de: 'Gesamtetagen' },
  'p.sh. 0 për përdhes': { en: 'e.g. 0 for ground floor', de: 'z. B. 0 für Erdgeschoss' },
  'p.sh. 7': { en: 'e.g. 7', de: 'z. B. 7' },
  'Gazi': { en: 'Gas', de: 'Gas' },
  'Veçori & Pajisje': { en: 'Features & Amenities', de: 'Ausstattung & Merkmale' },
  'Terasë / Verandë': { en: 'Terrace / Veranda', de: 'Terrasse / Veranda' },
  'Bodrum / Depo': { en: 'Basement / Storage', de: 'Keller / Abstellraum' },
  'Kopsht / Oborr': { en: 'Garden / Yard', de: 'Garten / Hof' },
  'Interfon / Siguri 24/7': { en: 'Intercom / 24/7 Security', de: 'Gegensprechanlage / 24/7-Sicherheit' },
  'Fletë Poseduese': { en: 'Ownership Certificate', de: 'Eigentumsurkunde' },
  'Internet & Kabllor': { en: 'Internet & Cable', de: 'Internet & Kabel' },
  'Pishinë': { en: 'Swimming Pool', de: 'Schwimmbad / Pool' },
  'Panele Diellore': { en: 'Solar Panels', de: 'Solaranlage' },
  'Kanalizim': { en: 'Sewage Connection', de: 'Kanalisation' },
  'E Rrethuar': { en: 'Fenced', de: 'Eingezäunt' },
  'Fletë Poseduese / Tapia': { en: 'Title Deed / Ownership Doc', de: 'Grundbuchauszug / Eigentumsurkunde' },
  'Hapësira / Zyra': { en: 'Spaces / Offices', de: 'Räume / Büros' },
  'Vitrina Xhami': { en: 'Glass Storefront', de: 'Schaufenster' },
  'Parking për Klientë': { en: 'Customer Parking', de: 'Kundenparkplatz' },
  'Hyrje e Veçantë': { en: 'Separate Entrance', de: 'Separater Eingang' },
  'Alarm & Kamera': { en: 'Alarm & Cameras', de: 'Alarm & Kameras' },
  'Edito': { en: 'Edit', de: 'Bearbeiten' },
  'Edito pronën': { en: 'Edit property', de: 'Immobilie bearbeiten' },
  'Edito Pronën': { en: 'Edit Property', de: 'Immobilie bearbeiten' },
  'Duke edituar pronën': { en: 'Editing property', de: 'Immobilie wird bearbeitet' },
  'Duke ngarkuar të dhënat...': { en: 'Loading data...', de: 'Daten werden geladen...' },
  'Hapi 8: Konfirmimi & Ruajtja e Ndryshimeve': {
    en: 'Step 8: Confirmation & Save Changes',
    de: 'Schritt 8: Bestätigung & Änderungen speichern',
  },
  'Ruaj Ndryshimet Tani': { en: 'Save Changes Now', de: 'Änderungen jetzt speichern' },
  'Kuzhina': { en: 'Kitchen', de: 'Küche' },
  'E hapur me sallon': { en: 'Open-plan with living room', de: 'Offene Wohnküche' },
  'E veçantë': { en: 'Separate kitchen', de: 'Separate Küche' },
  'E mobiluar me pajisje': { en: 'Equipped with appliances', de: 'Voll ausgestattet mit Geräten' },
  'Pa kuzhinë': { en: 'No kitchen', de: 'Keine Küche' },
  'Orientimi': { en: 'Orientation', de: 'Ausrichtung' },
  'Zgjidh orientimin': { en: 'Select orientation', de: 'Ausrichtung wählen' },
  'Jug': { en: 'South', de: 'Süden' },
  'Lindje': { en: 'East', de: 'Osten' },
  'Perëndim': { en: 'West', de: 'Westen' },
  'Veri': { en: 'North', de: 'Norden' },
  'Jug-Lindje': { en: 'South-East', de: 'Südosten' },
  'Jug-Perëndim': { en: 'South-West', de: 'Südwesten' },
  'Kuzhinë e pajisur': { en: 'Equipped kitchen', de: 'Einbauküche' },
  'Garazh i mbyllur': { en: 'Closed garage', de: 'Geschlossene Garage' },
  'Kamin / Oxhak': { en: 'Fireplace', de: 'Kamin' },
  'Dritare termoizoluese': { en: 'Insulated windows', de: 'Isolierverglasung' },
  'Smart Home': { en: 'Smart Home', de: 'Smart Home' },
  'Lejohen kafshët': { en: 'Pets allowed', de: 'Haustiere erlaubt' },
  'Kuzhinë / Çajtore': { en: 'Kitchen / Kitchenette', de: 'Küche / Teeküche' },
  'Fotografitë ose videot janë shumë të mëdha për serverin. Ju lutem zvogëloni numrin e fotove ose përdorni link të videos.': {
    en: 'The photos or videos are too large for the server. Please reduce the number of photos or use a video link.',
    de: 'Die Fotos oder Videos sind für den Server zu groß. Bitte reduzieren Sie die Anzahl der Fotos oder verwenden Sie einen Videolink.',
  },
};

const LOWER_INDEX = new Map<string, { en: string; de: string }>();
for (const [sq, val] of Object.entries(PHRASES)) {
  LOWER_INDEX.set(sq.toLowerCase(), val);
}

const FRAGMENT_RULES: Array<{ re: RegExp; en: string; de: string }> = [
  { re: /^Pamja 360° #(\d+)$/i, en: '360° View #$1', de: '360°-Ansicht #$1' },
  { re: /^Shto Pamje 360° \((\d+)\/(\d+)\)$/i, en: 'Add 360° Scene ($1/$2)', de: '360°-Ansicht hinzufügen ($1/$2)' },
  { re: /^Pronat e Mia të Preferuara \((\d+)\)$/i, en: 'My Favorite Properties ($1)', de: 'Meine Lieblingsimmobilien ($1)' },
  { re: /^Krahasimi i Pronave \((\d+)\/(\d+)\)$/i, en: 'Property Comparison ($1/$2)', de: 'Immobilienvergleich ($1/$2)' },
  { re: /^Pjesëmarrja Vetjake \((\d+)%\)$/i, en: 'Down Payment ($1%)', de: 'Eigenkapital ($1%)' },
  { re: /^(\d+)\s+Vite\s+\((\d+)\s+Muaj\)$/i, en: '$1 Years ($2 Months)', de: '$1 Jahre ($2 Monate)' },
  { re: /^(\d+)\s+Vite$/i, en: '$1 Years', de: '$1 Jahre' },
  { re: /^Kësti llogaritet me anuitete të barabarta mujore për (\d+) muaj\.$/i, en: 'Installment calculated with equal monthly payments over $1 months.', de: 'Die Rate wird mit gleichen monatlichen Annuitäten über $1 Monate berechnet.' },
  { re: /^Hapi (\d+) nga (\d+)$/i, en: 'Step $1 of $2', de: 'Schritt $1 von $2' },
  { re: /^Shifra (\d+) nga (\d+)$/i, en: 'Digit $1 of $2', de: 'Ziffer $1 von $2' },
  { re: /^(\d+)\s+në shitje\s+•\s+(\d+)\s+me qira$/i, en: '$1 for sale • $2 for rent', de: '$1 zum Verkauf • $2 zur Miete' },
  { re: /^Të Gjitha \((\d+)\)$/i, en: 'All ($1)', de: 'Alle ($1)' },
  { re: /^Shitje \((\d+)\)$/i, en: 'Sale ($1)', de: 'Verkauf ($1)' },
  { re: /^Qira \((\d+)\)$/i, en: 'Rent ($1)', de: 'Miete ($1)' },
  { re: /^Agjentë:\s*(\d+)$/i, en: 'Agents: $1', de: 'Makler: $1' },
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
  { re: /^Kërkesë për vizitë në pronë:\s*"(.+)"$/i, en: 'Property viewing request: "$1"', de: 'Besichtigungsanfrage für Immobilie: "$1"' },
  { re: /^Kërkesë për vizitë:\s*(.+)$/i, en: 'Viewing request: $1', de: 'Besichtigungsanfrage: $1' },
  { re: /^Kërkesë për pronën:\s*(.+)$/i, en: 'Inquiry for property: $1', de: 'Anfrage zur Immobilie: $1' },
  { re: /^Kërkesë për agjencinë:\s*(.+)$/i, en: 'Inquiry for agency: $1', de: 'Anfrage an Agentur: $1' },
  { re: /^Mesatarja në ([^:]+):\s*(\d+)\s*€\/m²$/i, en: 'Average in $1: $2 €/m²', de: 'Durchschnitt in $1: $2 €/m²' },
  { re: /^Data e preferuar:\s*(.+)$/i, en: 'Preferred date: $1', de: 'Wunschdatum: $1' },
  { re: /^Orari i preferuar:\s*(.+)$/i, en: 'Preferred time: $1', de: 'Wunschzeit: $1' },
  { re: /^Telefoni kontaktues:\s*(.+)$/i, en: 'Contact phone: $1', de: 'Kontakttelefon: $1' },
  { re: /^Shënim:\s*(.+)$/i, en: 'Note: $1', de: 'Notiz: $1' },
  { re: /^Komuna:\s*(.+)$/i, en: 'Municipality: $1', de: 'Gemeinde: $1' },
  { re: /^Gabim gjatë gjenerimit me AI:\s*(.*)$/i, en: 'Error generating with AI: $1', de: 'Fehler bei der KI-Generierung: $1' },
  { re: /^PronaX në TikTok \((.+)\)$/i, en: 'PronaX on TikTok ($1)', de: 'PronaX auf TikTok ($1)' },
  { re: /^Skedari "(.+)" është më i madh se 10 MB\. Ju lutem zgjidhni foto nën 10 MB\.$/i, en: 'File "$1" exceeds 10 MB. Please choose a photo under 10 MB.', de: 'Die Datei "$1" ist größer als 10 MB. Bitte wählen Sie ein Foto unter 10 MB.' },
  { re: /^Formati i skedarit "(.+)" nuk lejohet\. Lejohen vetëm JPG, PNG, WEBP\.$/i, en: 'File format "$1" is not allowed. Only JPG, PNG, and WEBP are supported.', de: 'Das Dateiformat "$1" ist nicht erlaubt. Nur JPG, PNG und WEBP werden unterstützt.' },
  { re: /^Kërko rrugën ose lagjen në (.+?) \(p\.sh\. Dardania, Qendra\.\.\.\)$/i, en: 'Search street or neighborhood in $1 (e.g. Dardania, Center...)', de: 'Straße oder Stadtteil in $1 suchen (z. B. Dardania, Zentrum...)' },
  { re: /^Të Dhënat e Çmimit në (.+)$/i, en: 'Price Data in $1', de: 'Preisdaten in $1' },
  { re: /^Shpallje Aktive \((.+)\)$/i, en: 'Active Listings ($1)', de: 'Aktive Inserate ($1)' },
  { re: /^Kategoritë në (.+?) \((\d+) gjithsej\)$/i, en: 'Categories in $1 ($2 total)', de: 'Kategorien in $1 ($2 gesamt)' },
  { re: /^\((\d+) gjithsej\)$/i, en: '($1 total)', de: '($1 gesamt)' },
  { re: /^(\d+)\s+gjithsej\)$/i, en: '$1 total)', de: '$1 gesamt)' },
  { re: /^Ende nuk ka shpallje aktive për këtë filtër në (.+)\.$/i, en: 'There are no active listings matching this filter in $1 yet.', de: 'Für diesen Filter gibt es in $1 noch keine aktiven Inserate.' },
  { re: /^Mund të shfletoni të gjitha pronat në (.+?), të ruani kërkimin për njoftime automatike ose të publikoni pronën tuaj falas\.$/i, en: 'You can browse all properties in $1, save this search for automatic alerts, or publish your property for free.', de: 'Sie können alle Immobilien in $1 durchsuchen, diese Suche für automatische Benachrichtigungen speichern oder Ihre Immobilie kostenlos inserieren.' },
  { re: /^Lagjet dhe vendbanimet kryesore në (.+)$/i, en: 'Main neighborhoods and settlements in $1', de: 'Wichtigste Stadtteile und Ortschaften in $1' },
  { re: /^Shfletoni ofertat aktive për (.+?) në komunën e (.+?)\. Krahaso çmimet, sipërfaqet dhe kontakto direkt pronarët ose agjencitë në PronaX\.$/i, en: 'Browse active listings for $1 in the municipality of $2. Compare prices, areas, and contact owners or agencies directly on PronaX.', de: 'Durchsuchen Sie aktive Angebote für $1 in der Gemeinde $2. Vergleichen Sie Preise, Flächen und kontaktieren Sie Eigentümer oder Agenturen direkt auf PronaX.' },
  { re: /^Zbuloni banesa, shtëpi, troje dhe lokale afariste në shitje ose me qira në komunën e (.+?)\. Publiko shpalljen tënde falas në PronaX\.$/i, en: 'Discover apartments, houses, land, and commercial spaces for sale or rent in the municipality of $1. Publish your listing for free on PronaX.', de: 'Entdecken Sie Wohnungen, Häuser, Grundstücke und Gewerbeflächen zum Verkauf oder zur Miete in der Gemeinde $1. Inserieren Sie kostenlos auf PronaX.' },
  { re: /^Prona në (.+?) — Banesa, Shtëpi dhe Troje(.*)$/i, en: 'Properties in $1 — Apartments, Houses & Land$2', de: 'Immobilien in $1 — Wohnungen, Häuser & Grundstücke$2' },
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
  { re: /\bProna me Qira në\s+/gi, en: 'Properties for Rent in ', de: 'Mietimmobilien in ' },
  { re: /\bBanesa në Shitje\b/gi, en: 'apartments for sale', de: 'Wohnungen zum Verkauf' },
  { re: /\bBanesa me Qira\b/gi, en: 'apartments for rent', de: 'Wohnungen zur Miete' },
  { re: /\bShtëpi në Shitje\b/gi, en: 'houses for sale', de: 'Häuser zum Verkauf' },
  { re: /\bShtëpi me Qira\b/gi, en: 'houses for rent', de: 'Häuser zur Miete' },
  { re: /\bVila në Shitje\b/gi, en: 'villas for sale', de: 'Villen zum Verkauf' },
  { re: /\bTroje në Shitje\b/gi, en: 'land for sale', de: 'Grundstücke zum Verkauf' },
  { re: /\bLokale Afariste në Shitje\b/gi, en: 'commercial spaces for sale', de: 'Gewerbeflächen zum Verkauf' },
  { re: /\bLokale Afariste me Qira\b/gi, en: 'commercial spaces for rent', de: 'Gewerbeflächen zur Miete' },
  { re: /\bZyra me Qira\b/gi, en: 'offices for rent', de: 'Büros zur Miete' },
  { re: /\bProna me Qira\b/gi, en: 'properties for rent', de: 'Mietimmobilien' },
  { re: /^([^,]+),\s*Kosovë$/i, en: '$1, Kosovo', de: '$1, Kosovo' },
  { re: /\s\|\sPronaX Kosovë$/i, en: ' | PronaX Kosovo', de: ' | PronaX Kosovo' },
  { re: /\bPublikuar:/gi, en: 'Published:', de: 'Veröffentlicht:' },
  { re: /\/muaj\b/gi, en: '/mo', de: '/Monat' },
];

export function translateText(original: string, lang: Lang): string {
  if (lang === 'sq' || !original) return original;
  const normalized = original.replace(/\u00A0/g, ' ');
  const trimmed = normalized.trim();
  if (!trimmed) return original;

  const exact = PHRASES[trimmed] || LOWER_INDEX.get(trimmed.toLowerCase());
  if (exact) {
    return normalized.replace(trimmed, exact[lang]);
  }

  let out = normalized;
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

const TRACKED_ATTRS = ['placeholder', 'title', 'aria-label'] as const;
type TrackedAttr = (typeof TRACKED_ATTRS)[number];

const trackedAttrsByName: Record<TrackedAttr, WeakMap<HTMLElement, TrackedEntry>> = {
  placeholder: new WeakMap<HTMLElement, TrackedEntry>(),
  title: new WeakMap<HTMLElement, TrackedEntry>(),
  'aria-label': new WeakMap<HTMLElement, TrackedEntry>(),
};
const trackedAttrElsByName: Record<TrackedAttr, Set<HTMLElement>> = {
  placeholder: new Set<HTMLElement>(),
  title: new Set<HTMLElement>(),
  'aria-label': new Set<HTMLElement>(),
};

let trackedDocTitle: TrackedEntry | null = null;

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE') {
    return true;
  }
  if (el.closest('[data-no-translate="true"]')) return true;
  return false;
}

function restoreTrackedAttrs() {
  for (const attr of TRACKED_ATTRS) {
    const map = trackedAttrsByName[attr];
    const set = trackedAttrElsByName[attr];
    for (const el of Array.from(set)) {
      if (!el.isConnected) {
        set.delete(el);
        continue;
      }
      const entry = map.get(el);
      if (entry && el.getAttribute(attr) === entry.translated) {
        el.setAttribute(attr, entry.original);
      }
      map.delete(el);
      set.delete(el);
    }
  }
}

function translateTrackedAttr(el: HTMLElement, attr: TrackedAttr, lang: Lang) {
  const val = el.getAttribute(attr);
  if (!val || !val.trim()) return;

  const map = trackedAttrsByName[attr];
  const set = trackedAttrElsByName[attr];
  const existing = map.get(el);

  if (existing) {
    if (val === existing.translated && existing.lang === lang) return;
    const sourceText = val === existing.translated ? existing.original : val;
    const next = translateText(sourceText, lang);
    if (next !== val) el.setAttribute(attr, next);
    map.set(el, { original: sourceText, translated: next, lang });
    set.add(el);
  } else {
    const next = translateText(val, lang);
    if (next !== val) {
      el.setAttribute(attr, next);
      map.set(el, { original: val, translated: next, lang });
      set.add(el);
    }
  }
}

export function applyDomTranslation(lang: Lang) {
  if (typeof document === 'undefined' || !document.body) return;

  if (lang === 'sq') {
    if (trackedDocTitle && document.title === trackedDocTitle.translated) {
      document.title = trackedDocTitle.original;
    }
    trackedDocTitle = null;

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
    restoreTrackedAttrs();
    return;
  }

  // 0. Browser document title
  if (document.title) {
    const curTitle = document.title;
    const sourceTitle =
      trackedDocTitle && curTitle === trackedDocTitle.translated
        ? trackedDocTitle.original
        : curTitle;
    const nextTitle = translateText(sourceTitle, lang);
    if (nextTitle !== curTitle) {
      document.title = nextTitle;
    }
    trackedDocTitle = { original: sourceTitle, translated: nextTitle, lang };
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

  // 2. Attributes (placeholder, title, aria-label)
  const attrSelector = 'input[placeholder], textarea[placeholder], [title], [aria-label]';
  document.body.querySelectorAll(attrSelector).forEach((node) => {
    const el = node as HTMLElement;
    if (shouldSkipElement(el)) return;
    for (const attr of TRACKED_ATTRS) {
      if (el.hasAttribute(attr)) {
        translateTrackedAttr(el, attr, lang);
      }
    }
  });
}
