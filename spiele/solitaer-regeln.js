// Solitär-Regeln: Kreuzbrett (33 Löcher) und Dreieck (15 Löcher), Aufgaben, erlaubte Sprünge und ein Löser für den Tipp.
(function () {
'use strict';
// Kreuzbrett 7×7 ohne Ecken; Lochabstand = 1, Mitte = 0/0
function kreuz() {
  const pts = [], id = {};
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if ((x >= 2 && x <= 4) || (y >= 2 && y <= 4)) { id[x + ',' + y] = pts.length; pts.push({x, y}); }
  const zuege = [];
  pts.forEach((q, i) => [[1, 0], [0, 1]].forEach(([dx, dy]) => {
    const m = id[(q.x + dx) + ',' + (q.y + dy)], z = id[(q.x + 2 * dx) + ',' + (q.y + 2 * dy)];
    if (m != null && z != null) zuege.push([i, m, z], [z, m, i]);
  }));
  return {id: 'kreuz', name: 'Kreuzbrett', n: pts.length, pts: pts.map(q => [q.x - 3, q.y - 3]), xy: pts, zuege, mitte: id['3,3'], loch: (x, y) => id[x + ',' + y], rk: .31, rl: .36, abst: 1};
}
// Dreieck mit 5 Reihen; Lochabstand 1.25, etwas Richtung Mitte geschoben
function dreieck() {
  const s = 1.25, pts = [], id = {};
  for (let r = 0; r < 5; r++) for (let c = 0; c <= r; c++) { id[r + ',' + c] = pts.length; pts.push({r, c}); }
  const zuege = [];
  pts.forEach((q, i) => [[0, 1], [1, 0], [1, 1]].forEach(([dr, dc]) => {
    const m = id[(q.r + dr) + ',' + (q.c + dc)], z = id[(q.r + 2 * dr) + ',' + (q.c + 2 * dc)];
    if (m != null && z != null) zuege.push([i, m, z], [z, m, i]);
  }));
  return {id: 'dreieck', name: 'Dreieck', n: pts.length, pts: pts.map(q => [s * (q.c - q.r / 2), s * (q.r * .866 - 8 * .866 / 3 + .3)]), xy: pts, zuege, mitte: null,
    loch: (r, c) => id[r + ',' + c], rk: .36, rl: .41, abst: s};
}
const BRETTER = {kreuz: kreuz(), dreieck: dreieck()};
const K = BRETTER.kreuz, D = BRETTER.dreieck;
const aus = liste => { const v = Array(K.n).fill(false); liste.forEach(([x, y]) => { v[K.loch(x, y)] = true; }); return v; };
const ausser = (b, frei) => Array.from({length: b.n}, (_, i) => i !== frei);
const raute = K.xy.map(q => Math.abs(q.x - 3) + Math.abs(q.y - 3) <= 3 && !(q.x === 3 && q.y === 3));

// Aufgaben: alle auf dem Kreuzbrett mit Ziel Mitte (geprüft lösbar), dazu das Dreieck (eine Kugel irgendwo)
const AUFGABEN = [
  {id: 'kreuz', name: 'Kleines Kreuz', brett: 'kreuz', ziel: K.mitte, voll: aus([[3, 1], [2, 2], [3, 2], [4, 2], [3, 3], [3, 4]])},
  {id: 'plus', name: 'Plus', brett: 'kreuz', ziel: K.mitte, voll: aus([[3, 1], [3, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [3, 4], [3, 5]])},
  {id: 'kamin', name: 'Kamin', brett: 'kreuz', ziel: K.mitte, voll: aus([[2, 0], [3, 0], [4, 0], [2, 1], [3, 1], [4, 1], [2, 2], [3, 2], [4, 2], [2, 3], [4, 3]])},
  {id: 'pyramide', name: 'Pyramide', brett: 'kreuz', ziel: K.mitte,
    voll: aus([[3, 1], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4]])},
  {id: 'pfeil', name: 'Pfeil', brett: 'kreuz', ziel: K.mitte,
    voll: aus([[3, 0], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [3, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 6], [3, 6], [4, 6]])},
  {id: 'raute', name: 'Raute', brett: 'kreuz', ziel: K.mitte, voll: raute},
  {id: 'voll', name: 'Ganzes Brett', brett: 'kreuz', ziel: K.mitte, voll: ausser(K, K.mitte)},
  {id: 'dreieck', name: 'Dreieck', brett: 'dreieck', ziel: null, voll: ausser(D, 0)}
];
const aufgabe = id => AUFGABEN.find(a => a.id === id) || AUFGABEN[0];

// alle erlaubten Sprünge [von, über, nach]
const moeglich = (b, voll) => b.zuege.filter(([a, m, z]) => voll[a] && voll[m] && !voll[z]);

// Löser: Tiefensuche mit Gedächtnis (Bitfelder lo = Löcher 0–29, hi = 30–32). Gibt den Weg, false (unmöglich) oder null (Zeit um).
async function loese(b, voll, ziel, ms = 4000) {
  const M = b.zuege, n = M.length, W = i => i < 30 ? 0 : 1, B = i => i < 30 ? 1 << i : 1 << (i - 30);
  const aW = new Uint8Array(n), aM = new Int32Array(n), mW = new Uint8Array(n), mM = new Int32Array(n), zW = new Uint8Array(n), zM = new Int32Array(n);
  M.forEach(([a, m, z], j) => { aW[j] = W(a); aM[j] = B(a); mW[j] = W(m); mM[j] = B(m); zW[j] = W(z); zM[j] = B(z); });
  let lo0 = 0, hi0 = 0, k0 = 0;
  voll.forEach((v, i) => { if (!v) return; k0++; if (i < 30) lo0 |= 1 << i; else hi0 |= 1 << (i - 30); });
  if (k0 === 0) return false;
  const zW1 = ziel == null ? 0 : W(ziel), zB1 = ziel == null ? 0 : B(ziel);
  const tief = k0 + 1, sL = new Int32Array(tief), sH = new Int32Array(tief), sJ = new Int32Array(tief), sMv = new Int32Array(tief);
  const tot = new Set(), t0 = performance.now();
  let d = 0, knoten = 0;
  sL[0] = lo0; sH[0] = hi0; sJ[0] = 0;
  aussen: while (d >= 0) {
    const lo = sL[d], hi = sH[d];
    if (d === k0 - 1) {
      if (ziel == null || ((zW1 ? hi : lo) & zB1)) { const weg = []; for (let i = 1; i <= d; i++) weg.push(M[sMv[i]].slice()); return weg; }
      tot.add(hi * 1073741824 + lo); d--; continue;
    }
    for (let j = sJ[d]; j < n; j++) {
      if (!((aW[j] ? hi : lo) & aM[j]) || !((mW[j] ? hi : lo) & mM[j]) || ((zW[j] ? hi : lo) & zM[j])) continue;
      let nl = lo, nh = hi;
      if (aW[j]) nh &= ~aM[j]; else nl &= ~aM[j];
      if (mW[j]) nh &= ~mM[j]; else nl &= ~mM[j];
      if (zW[j]) nh |= zM[j]; else nl |= zM[j];
      if (tot.has(nh * 1073741824 + nl)) continue;
      sJ[d] = j + 1; d++; sL[d] = nl; sH[d] = nh; sJ[d] = 0; sMv[d] = j;
      if (++knoten % 20000 === 0) { await new Promise(r => setTimeout(r, 0)); if (performance.now() - t0 > ms) return null; }
      continue aussen;
    }
    tot.add(hi * 1073741824 + lo); d--;
  }
  return false;
}

window.Solitaer = {BRETTER, AUFGABEN, aufgabe, moeglich, loese};
})();
