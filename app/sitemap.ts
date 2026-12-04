import { MetadataRoute } from 'next';
import { PaymentStore } from '@/lib/payments/store';
import { getSiteUrl } from '@/lib/seo/site-url';
import { KOSOVO_MUNICIPALITIES } from '@/lib/locations/kosovo-data';
import { SEO_CATEGORY_CONFIGS } from '@/lib/seo/komuna-seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  // Core static & legal pages
  const routes = [
    '',
    '/prona',
    '/komuna',
    '/statistika',
    '/agjencite',
    '/harta',
    '/kalkulatori',
    '/krahaso',
    '/rreth-nesh',
    '/kontakti',
    '/faq',
    '/ndihma',
    '/kushtet-e-perdorimit',
    '/politika-e-privatesise',
    '/politika-e-cookies',
    '/rregullat-e-publikimit',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.7,
  }));

  // Dynamic published active properties (never hardcoded demo IDs)
  let propertyRoutes: MetadataRoute.Sitemap = [];
  try {
    const activeProperties = await PaymentStore.getPublicProperties();
    propertyRoutes = activeProperties.map((prop) => ({
      url: `${baseUrl}/prona/${prop.id}`,
      lastModified: prop.published_at ? new Date(prop.published_at) : now,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));
  } catch {
    propertyRoutes = [];
  }

  // Programmatic SEO routes for all 38 municipalities & top categories
  const municipalityRoutes: MetadataRoute.Sitemap = KOSOVO_MUNICIPALITIES.flatMap((m) => [
    {
      url: `${baseUrl}/komuna/${m.id}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.85,
    },
    ...SEO_CATEGORY_CONFIGS.map((cat) => ({
      url: `${baseUrl}/komuna/${m.id}/${cat.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
  ]);

  return [...routes, ...municipalityRoutes, ...propertyRoutes];
}
