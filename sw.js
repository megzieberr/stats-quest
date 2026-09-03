/* Stats Quest service worker.
   Bump CACHE by one whenever a lêer verander — anders sien sy foon
   die ou weergawe en dit lyk of 'n regstelling nie gewerk het nie. */
const CACHE = "statsquest-v10";
const FILES = [
  "./", "./index.html",
  "./css/styles.css", "./css/quest.css",
  "./js/app.js", "./js/question.js", "./js/store.js",
  "./js/calculator.js", "./js/statlib.js", "./js/ui.js", "./js/rng.js",
  "./js/rondes/_gedeel.js", "./js/rondes/r1-ongegroepeer.js", "./js/rondes/r2-gegroepeer.js", "./js/rondes/r3-grafieke.js", "./js/rondes/r4-vraestel.js",
  "./js/engine/stats-graph.js", "./js/engine/g9-grafieke.js",
  "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png",
  "./apple-touch-icon.png", "./favicon-32.png",
];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks =>
    Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request))
  );
});
