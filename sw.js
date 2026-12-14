const VERSION = 'qadam-v8';
const CORE = [
  './',
  'index.html',
  'css/app.css',
  'app.js',
  'manifest.webmanifest',
  'assets/fonts/golos-text-cyrillic-400-normal.woff2',
  'assets/fonts/golos-text-cyrillic-600-normal.woff2',
  'assets/fonts/golos-text-cyrillic-700-normal.woff2',
  'assets/fonts/golos-text-cyrillic-ext-400-normal.woff2',
  'assets/fonts/golos-text-cyrillic-ext-600-normal.woff2',
  'assets/fonts/golos-text-cyrillic-ext-700-normal.woff2',
  'assets/fonts/golos-text-latin-400-normal.woff2',
  'assets/fonts/golos-text-latin-600-normal.woff2',
  'assets/fonts/golos-text-latin-700-normal.woff2',
  'assets/fonts/rubik-cyrillic-800-normal.woff2',
  'assets/fonts/rubik-cyrillic-900-normal.woff2',
  'assets/fonts/rubik-cyrillic-ext-800-normal.woff2',
  'assets/fonts/rubik-cyrillic-ext-900-normal.woff2',
  'assets/fonts/rubik-latin-800-normal.woff2',
  'assets/fonts/rubik-latin-900-normal.woff2',
  'assets/emoji/robot.webp',
  'assets/emoji/palette.webp',
  'assets/emoji/gradcap.webp',
  'assets/emoji/soccer.webp',
  'assets/emoji/rocket.webp',
  'assets/emoji/microscope.webp',
  'assets/emoji/map.webp',
  'assets/emoji/bulb.webp',
  'assets/emoji/mobile.webp',
  'assets/emoji/star.webp',
  'assets/emoji/footprints.webp',
  'assets/emoji/party.webp',
  'assets/photos/karaganda.webp',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

async function fromNetwork(request) {
  const response = await fetch(request);
  if (response.ok) (await caches.open(VERSION)).put(request, response.clone());
  return response;
}

async function cacheFirst(request) {
  return (await caches.match(request)) ?? fromNetwork(request);
}

async function staleWhileRevalidate(event) {
  const cached = await caches.match(event.request);
  const fresh = fromNetwork(event.request);
  if (cached) {
    event.waitUntil(fresh.catch(() => {}));
    return cached;
  }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return;
  const isAsset = new URL(request.url).pathname.includes('/assets/');
  event.respondWith(isAsset ? cacheFirst(request) : staleWhileRevalidate(event));
});
