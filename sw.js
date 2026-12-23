/* Hält den Planer auf dem Gerät bereit, damit er ohne Internet startet.
   Deine Einträge liegen nicht hier, sondern im Speicher des Browsers. */
var CACHE = 'planer2027-seite';
var PAGE = new URL('./', self.location).href;

function refresh() {
  return fetch(PAGE, { cache: 'reload' }).then(function (res) {
    if (!res.ok || res.redirected) throw new Error('Seite nicht geladen');
    // Anmeldeseiten fremder WLANs dürfen den Planer nicht ersetzen
    return res.clone().text().then(function (t) {
      if (t.indexOf("KEY='planer2027'") < 0) throw new Error('Falsche Seite');
      return caches.open(CACHE).then(function (c) { return c.put(PAGE, res); });
    });
  });
}
self.addEventListener('install', function (e) {
  e.waitUntil(refresh().then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(PAGE); }).then(function (hit) {
    return hit || fetch(e.request);
  }));
  e.waitUntil(refresh().catch(function () {}));
});
