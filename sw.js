// Vertix Glassy Admin — Offline-Ready Service Worker

const CACHE_NAME = 'vertix-glassy-v2-1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/tokens.css',
  './styles/layout.css',
  './styles/components.css',
  './styles/animations.css',
  './src/main.js',
  './src/store.js',
  './src/icons.js',
  './src/motion.js',
  './src/data/seed.js',
  './src/views/overview.js',
  './src/views/orders.js',
  './src/views/catalog.js',
  './src/views/config.js',
  './src/views/checkout.js',
  './src/components/confetti.js',
  './src/components/configDrawer.js',
  './src/components/orderModal.js',
  './src/components/installModal.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/backdrops/warm-living.jpg',
  './assets/backdrops/travertine-studio.jpg',
  './assets/backdrops/twilight-lounge.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isHeavyAsset =
    url.pathname.includes('/assets/backdrops/') || url.pathname.includes('/assets/icons/');

  if (isHeavyAsset) {
    // Cache-first for backdrops & icons
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // Network-first with offline cache fallback for HTML, CSS, JS
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((c) => c || caches.match('./index.html')))
  );
});
