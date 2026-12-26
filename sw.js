// The page, kept on the device: it opens at once from there, and a newer one is fetched behind it for the next time.
const NAME = 'watching', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), page = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || u.origin !== location.origin || (u.search && !page)) return;
  const key = page || u.href === self.registration.scope ? './' : e.request;
  const net = caches.open(NAME).then(async c => {
    const r = await fetch((page ? self.registration.scope : u.href) + '?' + Date.now(), { cache: 'no-store' });
    if (r.ok) await c.put(key, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.open(NAME).then(c => c.match(key)).then(had => had || net));
});
