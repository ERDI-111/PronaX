import { MetadataRoute } from 'next';
import { PaymentStore } from '@/lib/payments/store';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://pronax-ks.com';
  const now = new Date();

  // Core static & legal pages
  const routes = [
    '',
    '/prona',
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
    '/politika-e-pagesave',
    '/politika-e-rimbursimit',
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

  return [...routes, ...propertyRoutes];
}
