// Roulette mit Spielgeld, Regeln: Kessel mit einer Null, alle Setzpunkte samt Lage auf dem Tuch, Zufall, Auszahlung.
// Lage: a = längs (0 = Feld der Null, 1–13 = zwölf Dreierreihen, 13–14 = «2 zu 1»), c = quer (0–3 Zahlen, 3–4 Dutzend, 4–5 einfache Chancen)
(function () {
'use strict';
const KESSEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const ROT = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]), farbe = n => n === 0 ? 'g' : ROT.has(n) ? 'r' : 's';
const alle = Array.from({length: 36}, (_, i) => i + 1), quer = n => (3 - n % 3) % 3, reihe = n => Math.ceil(n / 3) - 1, PLAETZE = [];
const dazu = (id, name, z, quote, a, c, art, kasten) => PLAETZE.push({id, name, z, quote, a, c, art, kasten});
dazu('n0', 'Null', [0], 35, .5, 1.5, 'voll', [0, 1, 0, 3]);
alle.forEach(n => { const k = reihe(n), q = quer(n), a = 1.5 + k, c = q + .5; dazu('n' + n, 'Zahl ' + n, [n], 35, a, c, 'voll', [1 + k, 2 + k, q, q + 1]);
  if (n <= 33) dazu(`p${n}-${n + 3}`, `Paar ${n}/${n + 3}`, [n, n + 3], 17, a + .5, c, 'rand'); if (n % 3) dazu(`p${n}-${n + 1}`, `Paar ${n}/${n + 1}`, [n, n + 1], 17, a, q, 'rand');
  if (n % 3 && n <= 32) dazu(`e${n}`, `Vier ${n}/${n + 1}/${n + 3}/${n + 4}`, [n, n + 1, n + 3, n + 4], 8, a + .5, q, 'rand'); });
[1, 2, 3].forEach(n => dazu(`p0-${n}`, `Paar 0/${n}`, [0, n], 17, 1, quer(n) + .5, 'rand')); dazu('t012', 'Drei 0/1/2', [0, 1, 2], 11, 1, 2, 'rand'); dazu('t023', 'Drei 0/2/3', [0, 2, 3], 11, 1, 1, 'rand'); dazu('v0', 'Erste Vier 0–3', [0, 1, 2, 3], 8, 1, 3, 'rand');
for (let k = 0; k < 12; k++) { const n = k * 3 + 1; dazu('r' + n, `Reihe ${n}–${n + 2}`, [n, n + 1, n + 2], 11, 1.5 + k, 3, 'rand'); if (k < 11) dazu('s' + n, `Sechs ${n}–${n + 5}`, [0, 1, 2, 3, 4, 5].map(i => n + i), 5, 2 + k, 3, 'rand'); }
[1, 2, 3].forEach(i => dazu('k' + i, `Kolonne ${i}`, alle.filter(n => (n - i) % 3 === 0), 2, 13.5, quer(i) + .5, 'aussen', [13, 14, quer(i), quer(i) + 1]));
[1, 2, 3].forEach(i => dazu('d' + i, `${i}. Dutzend`, alle.filter(n => Math.ceil(n / 12) === i), 2, 4 * i - 1, 3.5, 'aussen', [4 * i - 3, 4 * i + 1, 3, 4]));
[['tief', '1 – 18', n => n <= 18], ['gerade', 'Gerade', n => n % 2 === 0], ['rot', 'Rot', n => ROT.has(n)], ['schwarz', 'Schwarz', n => !ROT.has(n)], ['ungerade', 'Ungerade', n => n % 2 === 1], ['hoch', '19 – 36', n => n > 18]].forEach(([id, name, f], i) => dazu(id, name, alle.filter(f), 1, 2 + 2 * i, 4.5, 'aussen', [1 + 2 * i, 3 + 2 * i, 4, 5]));
const NACH = Object.fromEntries(PLAETZE.map(p => [p.id, p]));
// Nächster Setzpunkt; zwischen den Zahlen (Kanten und Ecken) gilt nur, was wirklich nahe am Strich liegt
function treffer(a, c, rand = .24) {
  if (a < 0 || a > 14 || c < 0 || c > 5 || (c >= 3.3 && (a < 1 || a > 13))) return null; let best = null, bd = 9;
  for (const p of PLAETZE) { if (p.art === 'rand') { const da = Math.abs(p.a - a), dc = Math.abs(p.c - c), ka = Number.isInteger(p.a), kc = Number.isInteger(p.c); if ((ka ? da < rand : da <= .5) && (kc ? dc < rand : dc <= .5)) { const d = (ka ? da : 0) + (kc ? dc : 0) - (ka && kc ? .6 : 0) - 1; if (d < bd) { bd = d; best = p; } } } else { const [a0, a1, c0, c1] = p.kasten; if (a >= a0 && a <= a1 && c >= c0 && c <= c1 && bd > 0) { bd = 0; best = p; } } }
  return best;
}
// Echter, gleichmässiger Zufall
function ziehen() { const u = new Uint32Array(1), g = Math.floor(4294967296 / 37) * 37; do crypto.getRandomValues(u); while (u[0] >= g); return u[0] % 37; }
const auszahlung = (einsatz, n) => Object.entries(einsatz).reduce((s, [id, b]) => s + (NACH[id].z.includes(n) ? b * (NACH[id].quote + 1) : 0), 0);
window.Roulette = {KESSEL, farbe, PLAETZE, NACH, treffer, ziehen, auszahlung};
})();
