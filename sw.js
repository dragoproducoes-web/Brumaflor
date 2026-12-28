const CACHE = 'brumaflor-8-5-pwa-v7-route02-final-recovery';
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './space-route-02.html', './space-route-02.webmanifest', './assets/space-route-02/route02-vertical-space-backdrop.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('brumaflor-') && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const network = fetch(request).then(async response => {
    if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
      try {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      } catch {
        // A cache write failure must not discard a valid live network response.
      }
    }
    return response;
  });

  event.respondWith(network.catch(async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const fallback = await caches.match('./index.html');
      if (fallback) return fallback;
    }
    return Response.error();
  }));
});
