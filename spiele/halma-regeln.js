// Sternhalma: 121 Löcher, 6 Zacken à 10 Löcher. Würfelkoordinaten (x, y, z) mit x + y + z = 0.
// Zacken k (im Uhrzeigersinn ab unten): 0 unten (z>4), 1 links unten (x<-4), 2 links oben (y>4), 3 oben (z<-4), 4 rechts oben (x>4), 5 rechts unten (y<-4).
// Ziel = gegenüberliegender Zacken (k+3)%6. Ein Zug: ein Schritt ins Nachbarloch oder eine Kette von Sprüngen über je eine Kugel.
// In fremden Zacken darf eine Kugel nicht stehen bleiben; im Ziel angekommen bleibt sie im Ziel.
(function () {
'use strict';
const LOCH = [], IDX = new Map();
for (let z = -8; z <= 8; z++) for (let x = -8; x <= 8; x++) {
  const y = -x - z;
  if (y < -8 || y > 8) continue;
  const t1 = x >= -4 && y >= -4 && z >= -4, t2 = x <= 4 && y <= 4 && z <= 4;
  if (!t1 && !t2) continue;
  const ecke = z > 4 ? 0 : x < -4 ? 1 : y > 4 ? 2 : z < -4 ? 3 : x > 4 ? 4 : y < -4 ? 5 : -1;
  IDX.set(x + ',' + z, LOCH.length);
  LOCH.push({x, y, z, ecke});
}
const N = LOCH.length; // 121
const DIRS = [[1, -1, 0], [1, 0, -1], [0, 1, -1], [-1, 1, 0], [-1, 0, 1], [0, -1, 1]];
const NB = LOCH.map(l => DIRS.map(([dx, , dz]) => { const j = IDX.get((l.x + dx) + ',' + (l.z + dz)); return j == null ? -1 : j; }));
const ECKE = [0, 1, 2, 3, 4, 5].map(k => LOCH.map((l, i) => l.ecke === k ? i : -1).filter(i => i >= 0));
const TIPP = [[-4, 8], [-8, 4], [-4, -4], [4, -8], [8, -4], [4, 4]].map(([x, z]) => IDX.get(x + ',' + z));
const dist = (i, j) => { const a = LOCH[i], b = LOCH[j]; return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.z - b.z)); };
const DT = TIPP.map(t => LOCH.map((l, i) => dist(i, t)));
const KOST = DT.map(row => row.map(d => d + .06 * d * d));
const ziel = k => (k + 3) % 6;

// Zackenwahl je nach Spielerzahl und Sitz (u = unten, o = oben)
function zackenVerteilen(sitze) {
  const n = sitze.length, nu = sitze.filter(s => s !== 'o').length;
  const erlaubt = n === 2 ? [0, 3] : n === 3 ? (nu >= 2 ? [1, 3, 5] : [0, 2, 4]) : n === 4 ? [1, 2, 4, 5] : n === 5 ? (nu >= 3 ? [0, 1, 5, 2, 4] : [3, 2, 4, 1, 5]) : [0, 1, 2, 3, 4, 5];
  const U = [0, 1, 5, 2, 4, 3], O = [3, 2, 4, 1, 5, 0], frei = new Set(erlaubt), out = [];
  sitze.forEach(s => { const k = (s === 'o' ? O : U).find(k => frei.has(k)); frei.delete(k); out.push(k); });
  return out;
}

// Brett: Array(121) mit Spielerindex oder -1
function neu(zacken) {
  const b = new Array(N).fill(-1);
  zacken.forEach((k, p) => ECKE[k].forEach(i => { b[i] = p; }));
  return b;
}
// Alle Ziele einer Kugel: Map nach → Pfad (Liste der Löcher ab Start)
function zieleVon(b, von, k) {
  const out = new Map(), zk = ziel(k), drin = LOCH[von].ecke === zk;
  const ok = j => { const e = LOCH[j].ecke; return drin ? e === zk : (e === -1 || e === k || e === zk); };
  const p = b[von]; b[von] = -1;
  for (let d = 0; d < 6; d++) { const j = NB[von][d]; if (j >= 0 && b[j] < 0 && ok(j)) out.set(j, [von, j]); }
  const seen = new Set([von]), q = [[von, [von]]];
  while (q.length) {
    const [c, pfad] = q.shift();
    for (let d = 0; d < 6; d++) {
      const o = NB[c][d]; if (o < 0 || b[o] < 0) continue;
      const l = NB[o][d]; if (l < 0 || b[l] >= 0 || seen.has(l)) continue;
      seen.add(l);
      const np = pfad.concat([l]);
      if (ok(l) && !out.has(l)) out.set(l, np);
      q.push([l, np]);
    }
  }
  b[von] = p;
  return out;
}
function zuege(b, p, k) {
  const out = [];
  for (let i = 0; i < N; i++) if (b[i] === p) zieleVon(b, i, k).forEach((pfad, nach) => out.push({von: i, nach, pfad}));
  return out;
}
function ziehen(b, m) { const c = b.slice(); c[m.nach] = c[m.von]; c[m.von] = -1; return c; }
function imZiel(b, p, k) { return ECKE[ziel(k)].filter(i => b[i] === p).length; }
function fertig(b, p, k) {
  const z = ECKE[ziel(k)];
  return z.every(i => b[i] >= 0) && z.some(i => b[i] === p);
}
function rest(b, p, k) { let s = 0; for (let i = 0; i < N; i++) if (b[i] === p) s += DT[ziel(k)][i]; return s; }

const STUFEN = [{n: 'Lehrling', d: 'hüpft munter drauflos'}, {n: 'Geselle', d: 'plant seine Sprünge'}, {n: 'Meister', d: 'baut lange Leitern'}];
// Computerzug; letzter = {von, nach} des eigenen letzten Zugs (gegen Hin-und-her)
function computer(b, p, k, stufe, letzter) {
  const alle = zuege(b, p, k);
  if (!alle.length) return null;
  const K = KOST[ziel(k)];
  const gewinn = m => K[m.von] - K[m.nach] - (letzter && m.von === letzter.nach && m.nach === letzter.von ? 3 : 0);
  if (stufe === 0) {
    const vor = alle.filter(m => gewinn(m) > 0);
    if (Math.random() < .25 && vor.length) return vor[(Math.random() * vor.length) | 0];
    return alle.map(m => ({m, v: gewinn(m) + (Math.random() - .5) * 6})).sort((a, c) => c.v - a.v)[0].m;
  }
  if (stufe === 1) return alle.map(m => ({m, v: gewinn(m) + (Math.random() - .5) * .6})).sort((a, c) => c.v - a.v)[0].m;
  // Meister: zwei eigene Züge vorausdenken
  let best = null, bv = -Infinity;
  for (const m of alle) {
    const g1 = gewinn(m), b2 = ziehen(b, m);
    if (fertig(b2, p, k)) return m;
    let g2 = 0;
    for (const m2 of zuege(b2, p, k)) { const v = K[m2.von] - K[m2.nach]; if (v > g2) g2 = v; }
    const v = g1 + .9 * g2 + Math.random() * .05;
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}

window.Halma = {LOCH, N, NB, ECKE, TIPP, DIRS, ziel, zackenVerteilen, neu, zieleVon, zuege, ziehen, imZiel, fertig, rest, computer, STUFEN, dist};
})();
