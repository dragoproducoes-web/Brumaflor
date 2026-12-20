const CACHE = 'brumaflor-8-5-pwa-v5-vertical-route-backdrop';
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './space-route-02.html', './space-route-02.webmanifest', './assets/space-route-02/route02-vertical-space-backdrop.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('brumaflor-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  const req = event.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(req).then(hit => {
    const network = fetch(req).then(res => { if (res && res.ok && (res.type === 'basic' || res.type === 'default')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; });
    return hit || network.catch(() => req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
  }));
});
