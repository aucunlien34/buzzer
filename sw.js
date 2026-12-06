// Réseau d'abord (sans cache HTTP pour l'appli elle-même), cache en secours hors ligne.
// Changer VERSION force les téléphones à installer le nouveau service worker.
const VERSION = 'buzzer-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === location.origin;
  // Fichiers de l'appli : on revalide toujours auprès du serveur pour avoir la dernière version
  const net = sameOrigin ? fetch(req.url, { cache: 'no-cache' }) : fetch(req);
  e.respondWith(net.then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(k => k.put(req, c)); }
    return r;
  }).catch(() => caches.match(req, { ignoreSearch: true })));
});
