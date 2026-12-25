// Lets the metronome open and play with no connection.
const CACHE = 'tactus90-5345662240';
const FILES = ["./","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tactus90-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode !== 'navigate') return (await cache.match(request)) ?? fetch(request);
    // The page: newest copy when the network answers quickly, the saved copy otherwise.
    try {
      const fresh = await fetch(request, { signal: AbortSignal.timeout(3000) });
      if (fresh.ok) return fresh;
    } catch { /* offline or slow */ }
    return (await cache.match('./')) ?? fetch(request);
  })());
});
