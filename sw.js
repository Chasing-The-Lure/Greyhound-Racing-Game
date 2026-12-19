const CACHE_NAME = 'ctl-offline-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './app_icon.jpg',
  './header_banner.PNG',
  './home_straight.jpg',
  './training_straight.jpg',
  './rail_lure.jpg',
  './runner_sprite.jpg',
  './training_sprite.jpg',
  './silks_base.png',
  './frame_s1.png',
  './banner_1.png',
  './banner_2.png',
  './banner_3.png',
  './banner_4.png',
  './banner_5.png',
  './banner_6.png',
  './banner_7.png',
  './banner_8.png',
  './banner_9.png',
  './banner_10.png',
  './banner_11.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      });
    })
  );
});
