const CACHE = 'hos-v6';
const FILES = ['./','index.html','style.css','effects.css','config.js','verses.js','app.js','theme.js','bible.js','manifest.json','songs.json','logo.png','icon-192.png','icon-512.png','icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'hos-bible').map(k => caches.delete(k)))));
  self.clients.claim();
});
// Network first (new songs show up when online), cache fallback (offline). Weather API etc. is not touched.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
