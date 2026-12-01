import React from 'react';
import { PRONAX_TIKTOK_URL } from '@/components/TikTokLink';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.pronax.online';

export function OrganizationJsonLd() {
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'PronaX',
    alternateName: 'PronaX Kosovë',
    url: BASE_URL,
    sameAs: [PRONAX_TIKTOK_URL],
    logo: `${BASE_URL}/icon-512.png`,
    description:
      'Prona që kërkon. Shtëpia që meriton. Tregu kryesor i pasurive të paluajtshme në Republikën e Kosovës.',
    email: 'pronaxestate@outlook.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Prishtinë',
      addressRegion: 'Kosovë',
      addressCountry: 'XK',
    },
    currenciesAccepted: 'EUR',
    priceRange: '€€',
    areaServed: {
      '@type': 'Country',
      name: 'Kosovo',
    },
  };

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'PronaX Kosovë',
    url: BASE_URL,
    inLanguage: 'sq',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${BASE_URL}/prona?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  );
}

export function PropertyJsonLd({ property }: { property: any }) {
  if (!property) return null;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description || property.title,
    url: `${BASE_URL}/prona/${property.id}`,
    datePosted: property.published_at || new Date().toISOString(),
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: property.currency || 'EUR',
      availability: 'https://schema.org/InStock',
    },
    about: {
      '@type': 'SingleFamilyResidence',
      name: property.title,
      address: {
        '@type': 'PostalAddress',
        addressLocality: property.municipality_id,
        addressCountry: 'XK',
      },
    },
  };

  if (property.expires_at) {
    jsonLd.validThrough = property.expires_at;
  }
  if (Array.isArray(property.images) && property.images.length > 0) {
    jsonLd.image = property.images;
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
