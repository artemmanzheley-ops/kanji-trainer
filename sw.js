const CACHE = 'kanji-trainer-1dbfb4df386b';
const SCOPE = self.registration.scope;
const FILES = ['index.html', 'quiz.html', 'manifest.webmanifest', 'apple-touch-icon.png?v=gaku1',
  'icon-192.png?v=gaku1', 'icon-512.png?v=gaku1', 'assets/story.webp', 'assets/sky.webp', 'assets/fuji.webp', 'assets/animals.webp',
  'app.js?v=1dbfb4df386b','app.css?v=1dbfb4df386b'];
const HOME = new URL('index.html', SCOPE).href;
const paths = new Set(FILES.map(f => new URL(f, SCOPE).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll([...paths].map(url=>new Request(url, {cache:'reload'}))))
    .then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('kanji-') && k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event=>{
  const req = event.request;
  if(req.method!=='GET' || !req.url.startsWith(SCOPE)) return;
  const url = new URL(req.url);
  if(req.mode==='navigate'){
    url.hash = url.search = '';
    const page = url.href===SCOPE ? HOME : url.href;
    if(!paths.has(page)) return;
    event.respondWith(fetch(new Request(req,{cache:'no-cache'})).then(async res =>
      res.ok ? res : (await caches.match(page)) || res).catch(()=>caches.match(page)));
  } else if(paths.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req)) || fetch(req)));
  }
});
