const CACHE_NAME = 'melstoy-fm-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './cover1.jpg',
  './cover2.jpg',
  './cover3.jpg',
  './cover4.jpg',
  './cover5.jpg',
  './cover6.jpg',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.allSettled(ASSETS.map(a => cache.add(a)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Не кешируем аудио и внешние CDN
  if (url.origin !== location.origin) return;
  if (/\.(mp3|m4a|aac|ogg|wav|flac|opus|webm)$/i.test(url.pathname)) return;

  e.respondWith(
    caches.match(req).then(cached => {
      const fetchPromise = fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone));
        }
        return res;
      }).catch(() => cached);

      return cached || fetchPromise;
    })
  );
});