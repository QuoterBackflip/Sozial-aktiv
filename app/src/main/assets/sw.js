/* Offline: immer zuerst das Netz, sonst der letzte gespeicherte Stand. Kartenbilder werden nicht gespeichert. */
const LAGER = 'sozial-aktiv-1', FEST = ['./', 'stil.css', 'app.js', 'konto.js', 'sprache.js', 'einstellungen.js', 'karte/leaflet.js', 'karte/leaflet.css', 'karte/leaflet.markercluster.js', 'karte/MarkerCluster.css', 'karte/bricolage-grotesque-latin-600-normal.woff2', 'karte/bricolage-grotesque-latin-800-normal.woff2', 'daten/angebote.json', 'daten/grenzen.json'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(LAGER).then(c => c.addAll(FEST))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(x => x.startsWith('sozial-aktiv-') && x !== LAGER).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(LAGER).then(c => c.put(e.request, k))); } return r; }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
});
