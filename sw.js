const NAME = 'watching', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' || u.href === self.registration.scope ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME), had = await c.match(key);
    const net = fetch(u.href, { cache: 'no-store' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    if (!had) return net;
    const late = new Promise(r => setTimeout(r, 2500, had.clone()));
    return Promise.race([net.then(r => r.ok ? r : had.clone(), () => had.clone()), late]);
  })());
});
