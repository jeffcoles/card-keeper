// Lets Card Keeper open without internet once it's hosted on https.
// The app itself: network first, saved copy when offline.
// Card pictures and the font: saved copy first, so the collection still looks right offline.
const SHELL = 'ck-shell-v4';
const SAVED = 'ck-images';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-512.png'];
const SAVE_HOSTS = ['assets.tcgdex.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== SHELL && k !== SAVED).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(SHELL).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request)));
  } else if (SAVE_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(SAVED).then(c => c.put(e.request, copy));
      return r;
    })));
  }
});
