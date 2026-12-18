// Offline-Speicher der Tafelrunde: alle Dateien liegen nach dem ersten Start auf dem Gerät.
const V = '1a6df58a66ac';
const DATEIEN = [
"./",
"app.js",
"art.js",
"engine/stockfish.js",
"engine/stockfish.wasm",
"icon-192.png",
"index.html",
"manifest.webmanifest",
"neonart.js",
"rangliste.js",
"spiele/backgammon-regeln.js",
"spiele/backgammon.css",
"spiele/backgammon.html",
"spiele/backgammon.js",
"spiele/bildraetsel.html",
"spiele/bildraetsel.js",
"spiele/bloecke.css",
"spiele/bloecke.html",
"spiele/bloecke.js",
"spiele/brettspiel.css",
"spiele/carrom-physik.js",
"spiele/carrom.css",
"spiele/carrom.html",
"spiele/carrom.js",
"spiele/dame-regeln.js",
"spiele/dame.css",
"spiele/dame.html",
"spiele/dame.js",
"spiele/eile.css",
"spiele/eile.html",
"spiele/eile.js",
"spiele/farbflut.html",
"spiele/farbflut.js",
"spiele/figuren.js",
"spiele/figuren/b_bauer.webp",
"spiele/figuren/b_dame.webp",
"spiele/figuren/b_koenig.webp",
"spiele/figuren/b_laeufer.webp",
"spiele/figuren/b_springer.webp",
"spiele/figuren/b_turm.webp",
"spiele/figuren/w_bauer.webp",
"spiele/figuren/w_dame.webp",
"spiele/figuren/w_koenig.webp",
"spiele/figuren/w_laeufer.webp",
"spiele/figuren/w_springer.webp",
"spiele/figuren/w_turm.webp",
"spiele/gemeinsam.css",
"spiele/gemeinsam.js",
"spiele/halma-regeln.js",
"spiele/halma.css",
"spiele/halma.html",
"spiele/halma.js",
"spiele/leitungen.html",
"spiele/leitungen.js",
"spiele/lichtstrahl.html",
"spiele/lichtstrahl.js",
"spiele/mehrspieler.css",
"spiele/mehrspieler.js",
"spiele/minen.html",
"spiele/minen.js",
"spiele/motor.js",
"spiele/muehle-ki.js",
"spiele/muehle-regeln.js",
"spiele/muehle.css",
"spiele/muehle.html",
"spiele/muehle.js",
"spiele/neon.css",
"spiele/neon.js",
"spiele/neonspiel.css",
"spiele/paare.css",
"spiele/paare.html",
"spiele/paare.js",
"spiele/puzzle-bilder.js",
"spiele/puzzle.css",
"spiele/puzzle.html",
"spiele/puzzle.js",
"spiele/schach-regeln.js",
"spiele/schach.css",
"spiele/schach.html",
"spiele/schach.js",
"spiele/schalter.html",
"spiele/schalter.js",
"spiele/spielregeln.js",
"spiele/sudoku.html",
"spiele/sudoku.js",
"spiele/wuerfel-regeln.js",
"spiele/wuerfel.css",
"spiele/wuerfel.html",
"spiele/wuerfel.js",
"spiele/zahlen.html",
"spiele/zahlen.js",
"style.css",
"tafelrunde.png",
"vollbild.js",
"zukunft.css",
"zukunft.html",
"zukunft.js"
];
const C = 'tafelrunde-' + V, F = 'tafelrunde-schrift';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tafelrunde-') && k !== C && k !== F).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(caches.open(C).then(c => c.match(r, {ignoreSearch: true})).then(t => t || fetch(r)));
  } else if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(F).then(c => c.match(r).then(t => t || fetch(r).then(n => { c.put(r, n.clone()); return n; }))));
  }
});
