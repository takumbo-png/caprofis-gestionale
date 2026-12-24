/* Hors ligne : les fichiers de l'application restent en cache sur le téléphone */
const C = 'caprofis-gest-2.0';
const FILES = ['./', 'index.html', 'core.js', 'files.js', 'sec_agri.js', 'sec_api.js', 'sec_elevage.js', 'sec_transfo.js', 'sec_commerce.js', 'sec_formation.js', 'sec_academie.js', 'sec_meca.js', 'sec_ingenierie.js', 'sec_coop.js', 'sec_transport.js', 'sec_admin.js', 'sec_pointage.js', 'sec_caisse.js', 'sec_couts.js', 'sec_ventes.js', 'sec_achats.js', 'sec_centrale.js', 'sec_vehicules.js', 'sec_livraisons.js', 'sec_reservations.js', 'sec_echeances.js', 'sec_documents.js', 'sec_projets.js', 'sec_communication.js', 'style.css', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'logo.svg', 'logo_orizzontale.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('caprofis-gest-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin) {
    // réseau d'abord, sans le cache HTTP du navigateur (mises à jour visibles tout de suite), cache si hors ligne
    const fresh = e.request.mode === 'navigate' ? fetch(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}) : fetch(new Request(e.request, {cache: 'no-cache'}));
    e.respondWith(fresh.then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
  } else if (u.host.includes('fonts.g')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(r2 => { const cp = r2.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r2; })));
  }
});
