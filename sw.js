/* Service worker : met l'application en cache pour un usage hors ligne.
   Incrémenter VERSION à chaque mise en ligne pour forcer la mise à jour. */
const VERSION = "chroniques-v13";
// Les images de Wikimedia déjà vues restent disponibles hors ligne, dans un cache à part.
const IMAGES = "chroniques-images";
const FICHIERS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/vendor/qrcode.js",
  "js/vendor/jsQR.js",
  "js/cartes-valeurs.js",
  "js/cartes.js",
  "js/p2p.js",
  "js/app.js",
  "js/data/00-core.js",
  "js/data/01-origines.js",
  "js/data/02-rois.js",
  "js/data/03-revolutions.js",
  "js/data/04-contemporain.js",
  "js/data/05-plus-origines.js",
  "js/data/06-plus-rois.js",
  "js/data/07-plus-revolutions.js",
  "js/data/08-plus-contemporain.js",
  "js/data/09-citations.js",
  "js/data/10-lexique.js",
  "js/data/11-monde.js",
  "js/data/12-fond-carte.js",
  "js/data/13-lieux.js",
  "js/data/14-documents.js",
  "js/data/15-fils-rouges.js",
  "js/data/16-sources.js",
  "js/data/17-legendes.js",
  "js/data/18-images.js",
  "js/data/19-vie.js",
  "js/data/20-lire.js",
  "js/data/monde/00-collection.js",
  "js/data/monde/01-origines-antiquite.js",
  "js/data/monde/02-moyen-age.js",
  "js/data/monde/03-monde-connecte.js",
  "js/data/monde/04-revolutions.js",
  "js/data/monde/05-contemporain.js",
  "js/data/monde/06-bases.js",
  "js/data/monde/07-images.js",
  "js/data/monde/12-fond-carte.js",
  "js/data/monde/08-liens.js",
  "js/data/monde/09-vie.js",
  "js/data/monde/10-lire.js",
  "fonts/spectral-latin-400-normal.woff2",
  "fonts/spectral-latin-400-italic.woff2",
  "fonts/spectral-latin-600-normal.woff2",
  "fonts/spectral-latin-600-italic.woff2",
  "fonts/spectral-latin-700-normal.woff2",
  "fonts/instrument-sans-latin-400-normal.woff2",
  "fonts/instrument-sans-latin-500-normal.woff2",
  "fonts/instrument-sans-latin-600-normal.woff2",
  "fonts/instrument-sans-latin-700-normal.woff2",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== VERSION && k !== IMAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Cache d'abord, puis rafraîchissement en arrière-plan. */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method === "GET" && new URL(req.url).hostname === "upload.wikimedia.org") {
    e.respondWith(
      caches.open(IMAGES).then(async (cache) => {
        const enCache = await cache.match(req);
        if (enCache) return enCache;
        const rep = await fetch(req);
        if (rep.ok || rep.type === "opaque") cache.put(req, rep.clone());
        return rep;
      })
    );
    return;
  }
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const enCache = await cache.match(req, { ignoreSearch: true });
      const reseau = fetch(req)
        .then((rep) => { if (rep.ok) cache.put(req, rep.clone()); return rep; })
        .catch(() => enCache || cache.match("index.html"));
      return enCache || reseau;
    })
  );
});
