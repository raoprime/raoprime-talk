const CACHE_NAME = 'raoprime-talk-shell-v36';
const APP_SHELL = ['/', '/index.html', '/manifest.json', '/icon.svg', '/logo-tile.png', '/astro_baba.jpg', '/inspector_vikram.jpg', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];

const BYPASS_HOSTS = [
  'generativelanguage.googleapis.com',
  'firebaseapp.com',
  'googleapis.com',
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// Background pre-caching of all lazy JS/CSS chunks & local assets sent from the app
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'PRECACHE_URLS' || !Array.isArray(data.urls)) return;
  const urls = data.urls.filter((u) => typeof u === 'string' && u.startsWith('/'));
  if (urls.length === 0) return;

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        urls.map(async (url) => {
          const existing = await cache.match(url);
          if (existing) return;
          const res = await fetch(url, { credentials: 'same-origin' });
          if (res && res.status === 200) {
            await cache.put(url, res);
          }
        })
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (BYPASS_HOSTS.some((host) => url.hostname.includes(host)) || url.pathname.startsWith('/api/')) {
    return;
  }

  // Network-first (no-store) for HTML navigation requests so new deploys never serve stale chunk maps
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(request.url, { cache: 'no-store' }))
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Immutable hashed /assets/* -> cache-first, only cache valid non-HTML 200 responses
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          const ct = response.headers.get('content-type') || '';
          const isAsset = url.pathname.startsWith('/assets/');
          if (response && response.status === 200 && (!isAsset || !ct.includes('text/html'))) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
