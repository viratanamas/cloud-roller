// Keeps Cloud Roller working without internet. build-web.mjs puts the version number in.
const PRE = 'cloud-roller-', V = PRE + '3', FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
// other games live on the same web address, so only clear our own old copies
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith(PRE) && n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
// internet first, so updates arrive; the saved copy when offline
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then((x) => x.put(e.request, c))); } return r; })
    .catch(() => caches.open(V).then((c) => c.match(e.request, { ignoreSearch: true }).then((r) => r || c.match('index.html')))));
});
