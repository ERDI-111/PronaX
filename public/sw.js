// PronaX Kosovo - Lightweight Service Worker for Offline Resilience
// Cache version — bump this string on every release to invalidate old caches.
const CACHE_VERSION = '6';
const CACHE_NAME = 'pronax-cache-v' + CACHE_VERSION;

const OFFLINE_URLS = [
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
];

// Private routes that must NEVER be served from cache
const PRIVATE_PATTERNS = [
  '/api/',
  '/kycu',
  '/regjistrohu',
  '/fjalekalimi-harruar',
  '/admin',
  '/dashboard',
  '/pagesa',
  '/publiko',
  '/supabase',
];

function isPrivate(url) {
  return PRIVATE_PATTERNS.some((pattern) => url.includes(pattern));
}

function isCacheableStaticAsset(requestUrl) {
  return (
    requestUrl.includes('/_next/static/') ||
    requestUrl.includes('/images/') ||
    /\.(?:png|jpg|jpeg|webp|svg|woff2?|ico|css|js)(?:\?.*)?$/i.test(requestUrl)
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // Always bypass cache for non-GET or private/API routes
  if (event.request.method !== 'GET' || isPrivate(url)) {
    return;
  }

  // Stale-while-revalidate / cache-first for static immutable assets & city images
  if (isCacheableStaticAsset(url)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkRes) => {
          if (networkRes && networkRes.ok && networkRes.type === 'basic') {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return networkRes;
        });
      })
    );
    return;
  }

  // Network-first for non-private navigations without masking outages with another route's HTML
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request).then((response) => {
        if (response) return response;
        return new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      });
    })
  );
});
