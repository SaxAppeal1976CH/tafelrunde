// Schiffe versenken: Regeln und Computer. Feld 10 × 10, Schiffe {x, y, n, q (quer)}; Schiffe berühren sich nie.
(function (W) {
'use strict';
const N = 10, FLOTTE = [5, 4, 3, 3, 2], NAMEN = ['Dampfschiff', 'Fähre', 'Nauen', 'Segelschiff', 'Ruderboot'];
const zellen = s => Array.from({length: s.n}, (_, k) => (s.y + (s.q ? 0 : k)) * N + s.x + (s.q ? k : 0));
const drin = s => s.x >= 0 && s.y >= 0 && s.x + (s.q ? s.n : 1) <= N && s.y + (s.q ? 1 : s.n) <= N;
const rundum = i => { const x = i % N, y = (i / N) | 0, o = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N) o.push((y + dy) * N + x + dx); return o; };
function passt(F, k, s) { if (!drin(s)) return false; const zu = new Set(); F.forEach((a, j) => { if (j !== k) zellen(a).forEach(i => rundum(i).forEach(q => zu.add(q))); }); return !zellen(s).some(i => zu.has(i)); }
function zufall() { for (;;) { const F = []; for (const n of FLOTTE) { let ok = false; for (let v = 0; v < 200 && !ok; v++) { const s = {n, q: Math.random() < .5, x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N)}; if (passt(F, -1, s)) { F.push(s); ok = true; } } if (!ok) break; } if (F.length === FLOTTE.length) return F; } }
// Brett: flotte + schuesse[100]: 0 nichts, 1 Wasser, 2 Treffer
const neu = F => ({F, z: Array(100).fill(0)});
const weg = (B, k) => zellen(B.F[k]).every(i => B.z[i] === 2), alle = B => B.F.every((_, k) => weg(B, k));
// Schuss: {treffer, versenkt (Index oder null), ende}; ist ein Schiff versenkt, wird das Wasser ringsum aufgedeckt
function schuss(B, i) { if (B.z[i]) return null; const k = B.F.findIndex(s => zellen(s).includes(i)); B.z[i] = k < 0 ? 1 : 2; if (k < 0) return {i, treffer: false}; const v = weg(B, k); if (v) zellen(B.F[k]).forEach(q => rundum(q).forEach(w => { if (!B.z[w]) B.z[w] = 1; })); return {i, treffer: true, versenkt: v ? k : null, ende: alle(B)}; }
// Computer: 0 = rät und jagt manchmal, 1 = Schachbrettmuster und Jagd, 2 = rechnet aus, wo Schiffe am ehesten liegen
function cpu(B, stufe) {
  const frei = B.z.map((z, i) => z ? -1 : i).filter(i => i >= 0), rest = B.F.filter((_, k) => !weg(B, k)).map(s => s.n), tot = new Set(B.F.flatMap((s, k) => weg(B, k) ? zellen(s) : [])), offen = B.z.map((z, i) => z === 2 && !tot.has(i) ? i : -1).filter(i => i >= 0);
  if (offen.length && (stufe || Math.random() < .7)) { const quer = offen.length > 1 && ((offen[0] / N) | 0) === ((offen[1] / N) | 0), K = []; offen.forEach(i => { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (offen.length > 1 && (dx !== 0) !== quer) return; const x = i % N + dx, y = ((i / N) | 0) + dy; if (x >= 0 && x < N && y >= 0 && y < N && !B.z[y * N + x]) K.push(y * N + x); }); }); if (K.length) { if (stufe < 2) return K[Math.floor(Math.random() * K.length)]; const w = dichte(B, rest); return K.sort((a, b) => w[b] - w[a])[0]; } }
  if (!stufe) return frei[Math.floor(Math.random() * frei.length)]; if (stufe === 1) { const P = frei.filter(i => (i % N + ((i / N) | 0)) % 2 === 0), Q = P.length ? P : frei; return Q[Math.floor(Math.random() * Q.length)]; }
  const w = dichte(B, rest), m = Math.max(...frei.map(i => w[i])), L = frei.filter(i => w[i] >= m * .94); return L[Math.floor(Math.random() * L.length)];
}
function dichte(B, rest) { const w = Array(100).fill(0); rest.forEach(n => { for (const q of [true, false]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = {x, y, n, q}; if (!drin(s)) continue; const Z = zellen(s); if (Z.some(i => B.z[i] === 1)) continue; const h = Z.filter(i => B.z[i] === 2).length; Z.forEach(i => { if (!B.z[i]) w[i] += 1 + h * 12; }); } }); return w; }
W.Schiffe = {N, FLOTTE, NAMEN, zellen, drin, passt, zufall, neu, schuss, weg, alle, cpu};
})(window);
