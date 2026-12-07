const CACHE = 'observatorio-v3';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

const ASSET_PATTERN = /["'](\.?\/?assets\/[^"'\s]+)["']/g;

function shellUrls() {
  return new Set(SHELL.map((path) => new URL(path, self.registration.scope).href));
}

async function referencedAssetUrls(cache) {
  const response = await cache.match('./index.html');
  if (!response) return new Set();
  const html = await response.text();
  const urls = new Set();
  for (const match of html.matchAll(ASSET_PATTERN)) {
    urls.add(new URL(match[1], self.registration.scope).href);
  }
  return urls;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));

      const cache = await caches.open(CACHE);
      const keep = new Set([...shellUrls(), ...(await referencedAssetUrls(cache))]);
      const entries = await cache.keys();
      await Promise.all(
        entries.filter((request) => !keep.has(request.url)).map((request) => cache.delete(request)),
      );

      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./'))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
