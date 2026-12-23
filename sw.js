const cacheName = 'celestial-arc-v16';
const appPath = new URL(self.registration.scope).pathname;
const files = [
  './', './index.html', './styles.css', './app.js', './icons.js', './map.js',
  './world.js', './place-map.js', './street-map.js', './assets/world-land.json', './astronomy.js', './geography.js', './assets/orbit.svg', './assets/dm-sans.woff2',
  './cleveland-map.geojson', './assets/world-lakes.json', './usa.js', './assets/usa-states.json', './assets/usa-roads.json',
  './assets/world-borders.json', './assets/world-roads.json',
  './assets/vendor/pbf.js', './assets/vendor/vector-tile.js', './assets/vendor/point-geometry.js',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('celestial-arc-') && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    if (event.request.mode === 'navigate' && (url.pathname === appPath || url.pathname === appPath + 'index.html')) {
      return await cache.match('./index.html') || fetch(event.request);
    }
    return await cache.match(event.request) || fetch(event.request);
  }));
});
