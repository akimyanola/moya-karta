// Сначала сеть, при её отсутствии - сохранённая копия. Записи здесь не хранятся: они в localStorage телефона.
const CACHE = 'app-1';
const LIB = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl';
const SHELL = ['./', 'manifest.json', 'icon.svg?v=2', 'pin.svg?v=3', 'rabbits.jpg', 'icon-192.png', LIB + '.js', LIB + '.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.endsWith('secret.bin') || (u.origin !== location.origin && !u.href.startsWith(LIB))) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => await caches.match(e.request) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});
