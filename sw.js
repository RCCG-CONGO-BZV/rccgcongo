/* Petit service worker : la page d'accueil s'ouvre même sans réseau ; les portails, eux, demandent internet. */
const CACHE = 'rccg-accueil-v2';
const FICHIERS = ['./', './index.html', './liens.js', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png', './logo.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // seulement les fichiers de la page d'accueil (jamais /rapport/, /national/… ni les portails Google)
  const chemins = FICHIERS.map(f => new URL(f, self.registration.scope).pathname);
  if (e.request.method !== 'GET' || u.origin !== location.origin || chemins.indexOf(u.pathname) < 0) return;
  // réseau d'abord (toujours la dernière version), copie locale si pas de réseau
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
