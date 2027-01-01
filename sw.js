// Service worker: guarda el juego para poder jugar sin conexión.
// Con conexión siempre se usa la versión de la red, así que las actualizaciones llegan solas.
// Sube el número solo si cambias la lista de archivos.
const CACHE = 'zoogoal-v1';
const ASSETS = ['./', 'index.html', 'styles.css', 'game.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('zoogoal-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const origin = new URL(e.request.url).origin, own = origin === location.origin;
  if (e.request.method !== 'GET' || !(own || FONTS.includes(origin))) return;
  e.respondWith(fetch(e.request, own ? { cache: 'no-cache' } : undefined)
    .then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      }
      return res;
    })
    .catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
});
