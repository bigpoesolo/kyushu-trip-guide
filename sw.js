// Bump this version when shipping changes to the files in the offline cache.
const cacheName = 'fukuoka-trip-v25-airport';
const shell = [
  './', './sunday-tenjin.html', './style.css?v=22', './itinerary.css?v=22', './browse.css?v=22', './app.js?v=22', './trip.js?v=22', './guides.js?v=22', './reservations.js?v=22', './budget.js?v=22',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', './yufuin-winter.webp',
  './photo-yufuin-station.webp', './photo-yunotsubo.webp', './photo-airport.webp', './photo-hakata.webp', './photo-kushida.webp',
  './photo-mameshiba.webp', './photo-street-snacks.webp', './photo-night-snacks.webp',
  './photo-hakata-bread.webp', './photo-hakata-ramen.webp', './photo-hakata-unagi.webp',
  './photo-hakata-tempura.webp', './photo-hakata-gyoza.webp',
  './photo-christmas-market.webp', './photo-forza.webp', './photo-food-mako.jpg', './photo-food-sofuren.webp', './photo-food-daichi.jpg',
  './photo-food-toriden.jpg', './photo-food-gyozalee.png', './photo-food-hamadaya.jpg', './photo-food-wakaba.png',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const key of await caches.keys()) {
      if (key.startsWith('fukuoka-trip-') && key !== cacheName) await caches.delete(key);
    }
    for (const client of await self.clients.matchAll({ type: 'window' })) client.postMessage({ type: 'TRIP_UPDATED', version: cacheName });
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const page = await caches.match(event.request, { cacheName, ignoreSearch: true });
      return page || caches.match('./', { cacheName });
    }));
  } else if (shell.some(path => new URL(path, self.registration.scope).href === event.request.url)) {
    event.respondWith(caches.match(event.request, { cacheName }).then(cached => cached || fetch(event.request)));
  }
});
