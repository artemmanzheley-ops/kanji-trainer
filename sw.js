// Создаётся при сборке (sw-plugin.ts). Версия меняется вместе с файлами сборки.
const CACHE = 'kanji-2dc54f7de997';
const FILES = [
  "./",
  "apple-touch-icon.png",
  "assets/index-C-cdvDpE.js",
  "assets/index-Cytdc8m4.css",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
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
    // Страница — сначала из сети, чтобы новая версия приходила сразу; без сети — сохранённая.
    event.respondWith(
      fetch(request)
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
