// Mahjong-Paare, Regeln: Bretter, freie Steine, lösbares Austeilen, Mischen, Wegsuche für den Tipp.
// Lage eines Steins: Mitte x/y in halben Steinen (ein Stein ist 2 × 2 gross), z = Stockwerk.
(function () {
'use strict';
const reihe = (z, y, n, x = 0) => Array.from({length: n}, (_, i) => [x - (n - 1) + i * 2, y, z]);
const spalte = (z, x, n, y = 0) => Array.from({length: n}, (_, i) => [x, y - (n - 1) + i * 2, z]);
const block = (z, n, m, x = 0, y = 0) => Array.from({length: m}, (_, j) => reihe(z, y - (m - 1) + j * 2, n, x)).flat();
const beide = f => [-1, 1].flatMap(f);
const BRETTER = [
  {id: 'insel', name: 'Insel', stufe: 'sehr leicht', p: [reihe(0, -3, 4), reihe(0, -1, 6), reihe(0, 1, 6), reihe(0, 3, 4), block(1, 4, 3), block(2, 2, 2)].flat()},
  {id: 'bruecke', name: 'Brücke', stufe: 'leicht', p: [beide(s => block(0, 3, 5, s * 8)), block(0, 5, 2), beide(s => block(1, 2, 4, s * 8)), reihe(1, 0, 4), beide(s => block(2, 1, 3, s * 8))].flat()},
  {id: 'falter', name: 'Schmetterling', stufe: 'mittel', p: [spalte(0, 0, 6), beide(s => [[2, 3], [4, 5], [6, 7], [8, 6], [10, 4]].flatMap(([x, n]) => spalte(0, s * x, n))), spalte(1, 0, 4), beide(s => [[4, 3], [6, 5], [8, 4]].flatMap(([x, n]) => spalte(1, s * x, n))), beide(s => spalte(2, s * 6, 3))].flat()},
  {id: 'festung', name: 'Festung', stufe: 'mittel', p: [beide(s => reihe(0, s * 7, 12)), beide(s => spalte(0, s * 11, 6)), beide(s => beide(t => [[s * 9, t * 5, 0]])), beide(s => beide(t => block(1, 2, 2, s * 10, t * 6))), beide(s => beide(t => [[s * 10, t * 6, 2]])),
    beide(s => reihe(1, s * 7, 6)), beide(s => spalte(1, s * 11, 2)), block(0, 4, 4), block(1, 3, 3), block(2, 2, 2), [[0, 0, 3]]].flat()},
  {id: 'pyramide', name: 'Pyramide', stufe: 'schwer · alle 144 Steine', p: [block(0, 10, 7), block(1, 8, 5), block(2, 6, 3), block(3, 4, 2), reihe(4, 0, 4), beide(s => [[s * 11, 0, 0], [s * 13, 0, 0]])].flat()},
  {id: 'drache', name: 'Drache', stufe: 'schwer · alle 144 Steine', p: (() => { const o = [], m = x => Math.round(2.6 * Math.sin(x * .42)); for (let x = -14; x <= 14; x += 2) o.push(...spalte(0, x, 5, m(x))); for (let x = -12; x <= 12; x += 2) o.push(...spalte(1, x, 3, m(x))); for (let x = -10; x <= 10; x += 2) o.push(...spalte(2, x, 2, m(x))); for (const x of [-8, -6, -4, -2, 2, 4, 6, 8]) o.push([x, m(x), 3]); return o; })()}
];
// Steine: k1–9 Kreise, b1–9 Bambus, f1–9 Fächer (je 4×), Winde, Drachen (je 4×), Blumen und Jahreszeiten (je 1×, passen untereinander)
const ARTEN = ['k', 'b', 'f'].flatMap(a => Array.from({length: 9}, (_, i) => a + (i + 1))).concat(['wn', 'wo', 'ws', 'ww', 'dr', 'dg', 'dw']);
const gruppe = s => s[0] === 'q' ? 'q' : s[0] === 'j' ? 'j' : s;
const misch = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function paare(n, r) { const q = misch(['q1', 'q2', 'q3', 'q4'], r), j = misch(['j1', 'j2', 'j3', 'j4'], r); return misch([...ARTEN, ...ARTEN].map(a => [a, a]).concat([[q[0], q[1]], [q[2], q[3]], [j[0], j[1]], [j[2], j[3]]]), r).slice(0, n); }

// Nachbarschaft: was liegt darauf, was links, was rechts
function netz(P) {
  return P.map((p, i) => { const o = [], l = [], r = []; P.forEach((q, k) => { if (k === i) return; const dx = q[0] - p[0], dy = Math.abs(q[1] - p[1]); if (dy >= 2) return; if (q[2] === p[2] + 1 && Math.abs(dx) < 2) o.push(k); if (q[2] === p[2]) { if (dx === -2 || (dx < 0 && dx > -3)) l.push(k); if (dx === 2 || (dx > 0 && dx < 3)) r.push(k); } }); return {o, l, r}; });
}
const frei = (N, da, i) => da[i] && !N[i].o.some(k => da[k]) && (!N[i].l.some(k => da[k]) || !N[i].r.some(k => da[k]));
const freie = (N, da) => { const f = []; for (let i = 0; i < da.length; i++) if (frei(N, da, i)) f.push(i); return f; };
function moegliche(N, da, S) { const g = {}, o = []; for (const i of freie(N, da)) { const k = gruppe(S[i]); (g[k] = g[k] || []).push(i); } for (const k in g) for (let a = 0; a < g[k].length; a++) for (let b = a + 1; b < g[k].length; b++) o.push([g[k][a], g[k][b]]); return o; }
// Abbau rückwärts gedacht: immer zwei freie Steine wegnehmen, bis nichts mehr da ist – so ist jede Verteilung lösbar
function abbau(P, N, da, r = Math.random, versuche = 400) {
  const n = da.filter(Boolean).length; if (n % 2) return null;
  for (let v = 0; v < versuche; v++) {
    const d = da.slice(), o = []; let k = n;
    while (k > 0) { const f = freie(N, d); if (f.length < 2) break; const nimm = () => { let s = 0; const w = f.map(i => (s += 1 + P[i][2] * 2 + (N[i].l.length + N[i].r.length) * .6)), q = r() * s, j = w.findIndex(x => x > q); return f.splice(Math.max(0, j), 1)[0]; }; const a = nimm(), b = nimm(); d[a] = d[b] = false; o.push([a, b]); k -= 2; }
    if (!k) return o;
  }
  return null;
}
function austeilen(P, r = Math.random) { const N = netz(P), w = abbau(P, N, P.map(() => true), r); if (!w) return null; const S = new Array(P.length), Q = paare(P.length / 2, r); w.forEach(([a, b], i) => { const t = r() < .5; S[a] = Q[i][+t]; S[b] = Q[i][+!t]; }); return {S, N}; }
// Verbleibende Steine neu verteilen; null = diese Lage lässt sich nicht mehr auflösen
function mischen(P, N, da, S, r = Math.random) {
  const w = abbau(P, N, da, r); if (!w) return null; const g = {}; S.forEach((s, i) => { if (da[i]) (g[gruppe(s)] = g[gruppe(s)] || []).push(s); }); const Q = misch(Object.values(g).flatMap(l => { const o = []; for (let i = 0; i + 1 < l.length; i += 2) o.push([l[i], l[i + 1]]); return o; }), r), n = S.slice(); w.forEach(([a, b], i) => { n[a] = Q[i][0]; n[b] = Q[i][1]; }); return n;
}
// Einen Weg bis zum leeren Brett suchen: viele kurze Probespiele, die Steine mit viel darunter bevorzugen
function weg(P, N, da, S, ms = 300) {
  const ende = performance.now() + ms, last = P.map(() => 0); N.forEach(n => n.o.forEach(k => { last[k]++; })); let erster = true;
  while (erster || performance.now() < ende) {
    erster = false; const d = da.slice(), o = []; let k = d.filter(Boolean).length;
    while (k > 0) { const m = moegliche(N, d, S); if (!m.length) break; let best = m[0], bw = -1; const rest = {}; for (let i = 0; i < d.length; i++) if (d[i]) { const g = gruppe(S[i]); rest[g] = (rest[g] || 0) + 1; } for (const p of m) { const w = Math.random() * 5 + (last[p[0]] + last[p[1]]) * 1.2 + (P[p[0]][2] + P[p[1]][2]) + (rest[gruppe(S[p[0]])] === 2 ? 6 : 0) + (N[p[0]].l.length && N[p[0]].r.length ? 1 : 0); if (w > bw) { bw = w; best = p; } } d[best[0]] = d[best[1]] = false; o.push(best); k -= 2; }
    if (!k) return o;
  }
  return null;
}
window.Mahjong = {BRETTER, brett: id => BRETTER.find(b => b.id === id) || BRETTER[0], gruppe, netz, frei, freie, moegliche, austeilen, mischen, weg};
})();
