/* Bump RELEASE for each published shell. One cache per repository and release. */
const RELEASE = '1.3.0';
const base = self.registration.scope;
const prefix = 'baseline-shell:' + base + ':';
const cacheName = prefix + RELEASE;
const appFiles = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png']
  .map(name => new URL(name, base).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(appFiles.map(url => new Request(url, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
// No automatic reload. The page requests activation after an explicit tap when idle.
self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = ''; url.hash = '';
  const key = url.href === base ? appFiles[0] : url.href;
  if (!appFiles.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) || fetch(event.request);
  })());
});
