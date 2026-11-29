// Создаётся при сборке (sw-plugin.ts). Версия меняется вместе с файлами сборки.
const CACHE = 'kanji-1c1fc7058d89';
const FILES = [
  "./",
  "apple-touch-icon.png",
  "assets/index-D3lnLacn.js",
  "assets/index-Dg8YRuLo.css",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "manifest.webmanifest"
];

// cache: 'reload' — мимо HTTP-кэша браузера: хостинг разрешает хранить страницу до 10 минут,
// и без этого в новый кэш могла бы попасть прежняя index.html со ссылками на старые файлы.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('kanji-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // Страница — сначала из сети (с проверкой у сервера, мимо HTTP-кэша), чтобы новая версия приходила сразу;
    // без сети — сохранённая.
    event.respondWith(
      fetch(new Request(request, { cache: 'no-cache' }))
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put('index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('index.html')),
    );
    return;
  }
  // Файлы сборки с хешем в имени не меняются — сначала из кэша.
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((cached) => cached || fetch(request)));
});
