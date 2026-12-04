const CANONICAL_PROD_URL = 'https://www.pronax.online';

/**
 * Resolves the canonical site base URL without trailing slash.
 * Normalizes apex `pronax.online` to `https://www.pronax.online` so canonical,
 * sitemap, robots.txt, and JSON-LD match Vercel's primary `www` domain.
 */
export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_APP_URL || CANONICAL_PROD_URL).trim().replace(/\/+$/, '');
  if (/^https?:\/\/pronax\.online$/i.test(raw)) {
    return CANONICAL_PROD_URL;
  }
  return raw || CANONICAL_PROD_URL;
}
