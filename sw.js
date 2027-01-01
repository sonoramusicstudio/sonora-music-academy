/* SONORA offline service worker — caches the static-export shell for PWA offline use.
   Strategy: cache-first for static assets, network-first for navigations (falls back to cache/offline page).
   Location-independent: derives its base path from the script URL, so it works on
   any subpath deployment (e.g. GitHub Pages project sites). */
const CACHE = 'sonora-shell-v1';
const BASE = new URL('.', self.location.href).pathname; // ends with '/'
const PRECACHE = [`${BASE}`, `${BASE}manifest.webmanifest`, `${BASE}icon.svg`, `${BASE}icon-192.png`, `${BASE}icon-512.png`];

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
  const request = event.request;
  if (request.method !== 'GET') return;

  // Navigations: network-first, cache fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((r) => r || caches.match(`${BASE}`))),
    );
    return;
  }

  // Static assets: cache-first, network update in background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((res) => {
        if (res && res.status === 200) {
          caches.open(CACHE).then((c) => c.put(request, res.clone()));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    }),
  );
});
