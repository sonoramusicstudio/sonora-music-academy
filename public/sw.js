/* SONORA offline service worker — caches the static-export shell for PWA offline use.
   Strategy: cache-first for static assets, network-first for navigations (falls back to cache/offline page). */
const CACHE = 'sonora-v1.0';
const PRECACHE = ['/', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!url.origin.endsWith(self.location.origin) && url.origin !== self.location.origin) return;

  // Navigations: network-first, cache fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((r) => r || caches.match('/'))),
    );
    return;
  }

  // Static assets: cache-first, network update in background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((res) => {
        if (res.ok && request.destination === 'script' || request.destination === 'style' || request.destination === 'image' || request.destination === 'font') {
          caches.open(CACHE).then((c) => c.put(request, res.clone()));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    }),
  );
});
