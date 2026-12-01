import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.pronax.online';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/dashboard/', '/pagesa/', '/publiko', '/kycu', '/regjistrohu', '/fjalekalimi-harruar'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
