const CACHE_NAME = 'saathi-ai-v4';
const APP_SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => k.startsWith('saathi-ai-') && k !== CACHE_NAME).map((k) => caches.delete(k))
  )));
  self.clients.claim();
});

// Network first, so updates appear; saved copy is used when offline.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((c) => c.put(req, copy)));
      }
      return res;
    }).catch(async () => (await caches.match(req)) ||
      (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});
