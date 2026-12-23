const cacheName = 'celestial-arc-v5';
const files = [
  './', './index.html', './styles.css', './app.js', './icons.js', './map.js',
  './world.js', './place-map.js', './assets/world-land.json', './astronomy.js', './geography.js', './assets/orbit.svg', './assets/dm-sans.woff2',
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
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    if (event.request.mode === 'navigate') {
      return await cache.match('./index.html') || fetch(event.request);
    }
    return await cache.match(event.request) || fetch(event.request);
  }));
});
