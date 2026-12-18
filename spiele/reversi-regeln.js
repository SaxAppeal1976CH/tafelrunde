// Reversi (8×8): Dunkel (1) beginnt, Hell (2) folgt. Ein Zug muss mindestens einen gegnerischen Stein einschliessen;
// alle eingeschlossenen Steine werden gewendet. Wer nicht ziehen kann, setzt aus. Können beide nicht, ist Schluss.
// Feld = y * 8 + x. Computer: Negamax mit Alpha-Beta, Feldwerte + Beweglichkeit, am Schluss exakt durchgerechnet.
(function () {
'use strict';
const DIRS = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const STUFEN = [
  {n: 'Lehrling', d: 'spielt locker'},
  {n: 'Tüftler', d: 'rechnet ein paar Züge'},
  {n: 'Meister', d: 'rechnet tief'}
];
const W = [
  100, -25, 12, 6, 6, 12, -25, 100,
  -25, -45, -3, -3, -3, -3, -45, -25,
  12, -3, 2, 1, 1, 2, -3, 12,
  6, -3, 1, 0, 0, 1, -3, 6,
  6, -3, 1, 0, 0, 1, -3, 6,
  12, -3, 2, 1, 1, 2, -3, 12,
  -25, -45, -3, -3, -3, -3, -45, -25,
  100, -25, 12, 6, 6, 12, -25, 100];
// Nachbarn der Ecken: X- und C-Felder, die ihren Schrecken verlieren, sobald die Ecke besetzt ist
const ECKE = [[0, [1, 8, 9]], [7, [6, 15, 14]], [56, [48, 57, 49]], [63, [55, 62, 54]]];

function neu() {
  const b = Array(64).fill(0);
  b[27] = 2; b[36] = 2; b[28] = 1; b[35] = 1;
  return {b, turn: 1, zug: 0, last: null, pass: false};
}
// eingeschlossene Steine, wenn p auf sq setzt
function wenden(b, sq, p) {
  if (b[sq]) return [];
  const x0 = sq & 7, y0 = sq >> 3, o = 3 - p, out = [];
  for (const [dx, dy] of DIRS) {
    let x = x0 + dx, y = y0 + dy; const reihe = [];
    while (x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === o) { reihe.push(y * 8 + x); x += dx; y += dy; }
    if (reihe.length && x >= 0 && x < 8 && y >= 0 && y < 8 && b[y * 8 + x] === p) out.push(...reihe);
  }
  return out;
}
function zuegeVon(b, p) {
  const out = [];
  for (let sq = 0; sq < 64; sq++) { if (b[sq]) continue; const f = wenden(b, sq, p); if (f.length) out.push({sq, flips: f}); }
  return out;
}
const zuege = s => zuegeVon(s.b, s.turn);
const zaehlen = b => { let a = 0, c = 0; for (const v of b) { if (v === 1) a++; else if (v === 2) c++; } return {1: a, 2: c}; };
// Zug ausführen; wer danach nicht ziehen kann, setzt aus
function ziehen(s, m) {
  const b = s.b.slice(), p = s.turn;
  b[m.sq] = p; m.flips.forEach(i => { b[i] = p; });
  let turn = 3 - p, pass = false;
  if (!zuegeVon(b, turn).length && zuegeVon(b, p).length) { turn = p; pass = true; }
  return {b, turn, zug: s.zug + 1, last: m.sq, pass};
}
function ende(s) {
  if (zuegeVon(s.b, 1).length || zuegeVon(s.b, 2).length) return null;
  const n = zaehlen(s.b);
  return {winner: n[1] > n[2] ? 1 : n[2] > n[1] ? 2 : 0, n};
}

// ---------- Computer ----------
const WIN = 100000;
function bewerten(b, p) {
  const o = 3 - p;
  let s = 0, frei = 0;
  for (let i = 0; i < 64; i++) { const v = b[i]; if (v === p) s += W[i]; else if (v === o) s -= W[i]; else frei++; }
  for (const [e, nb] of ECKE) if (b[e]) for (const i of nb) { if (b[i] === p) s -= W[i]; else if (b[i] === o) s += W[i]; }
  const mp = zuegeVon(b, p).length, mo = zuegeVon(b, o).length;
  s += (mp - mo) * (frei > 20 ? 6 : 3);
  if (frei < 14) { const n = zaehlen(b); s += (n[p] - n[o]) * (14 - frei); }
  return s;
}
function computer(s, stufe, ms) {
  const p0 = s.turn, alle = zuegeVon(s.b, p0);
  if (alle.length <= 1) return alle[0] || null;
  const frist = performance.now() + (stufe < 2 ? 1e9 : (ms || 1000));
  let abbruch = false, knoten = 0;
  const leer = s.b.filter(v => !v).length;
  // Schlussphase: genaue Steinzahl
  function exakt(b, p, alpha, beta, passt) {
    if ((++knoten & 2047) === 0 && performance.now() > frist) abbruch = true;
    if (abbruch) return 0;
    const ms2 = zuegeVon(b, p);
    if (!ms2.length) {
      if (passt) { const n = zaehlen(b); const d = n[p] - n[3 - p]; return d > 0 ? WIN + d : d < 0 ? -WIN + d : 0; }
      return -exakt(b, 3 - p, -beta, -alpha, true);
    }
    ms2.sort((x, y) => W[y.sq] - W[x.sq]);
    let best = -Infinity;
    for (const m of ms2) {
      const nb = b.slice(); nb[m.sq] = p; m.flips.forEach(i => { nb[i] = p; });
      const v = -exakt(nb, 3 - p, -beta, -alpha, false);
      if (abbruch) return 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }
  function nm(b, p, t, alpha, beta, passt) {
    if ((++knoten & 2047) === 0 && performance.now() > frist) abbruch = true;
    if (abbruch) return 0;
    if (t <= 0) return bewerten(b, p);
    const ms2 = zuegeVon(b, p);
    if (!ms2.length) {
      if (passt) { const n = zaehlen(b); const d = n[p] - n[3 - p]; return d > 0 ? WIN + d : d < 0 ? -WIN + d : 0; }
      return -nm(b, 3 - p, t - 1, -beta, -alpha, true);
    }
    ms2.sort((x, y) => W[y.sq] - W[x.sq]);
    let best = -Infinity;
    for (const m of ms2) {
      const nb = b.slice(); nb[m.sq] = p; m.flips.forEach(i => { nb[i] = p; });
      const v = -nm(nb, 3 - p, t - 1, -beta, -alpha, false);
      if (abbruch) return 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }
  const wurzel = (t, genau) => {
    const out = [];
    for (const m of alle) {
      const nb = s.b.slice(); nb[m.sq] = p0; m.flips.forEach(i => { nb[i] = p0; });
      const v = genau ? -exakt(nb, 3 - p0, -Infinity, Infinity, false) : -nm(nb, 3 - p0, t - 1, -Infinity, Infinity, false);
      if (abbruch) return null;
      out.push({m, v});
    }
    return out.sort((a, b) => b.v - a.v);
  };
  if (stufe === 0) {
    abbruch = false;
    const w = wurzel(1).map(x => ({m: x.m, v: x.v + (Math.random() - .5) * 60}));
    return w.sort((a, b) => b.v - a.v)[0].m;
  }
  if (stufe === 1) {
    const w = wurzel(3).map(x => ({m: x.m, v: x.v + (Math.random() - .5) * 6}));
    return w.sort((a, b) => b.v - a.v)[0].m;
  }
  let best = wurzel(2);
  if (leer <= 13) { const g = wurzel(0, true); if (g) return g[0].m; abbruch = false; }
  for (let t = 3; t <= leer; t++) {
    const w = wurzel(t);
    if (!w) break;
    best = w;
  }
  return best[0].m;
}

window.Reversi = {STUFEN, neu, wenden, zuege, zuegeVon, zaehlen, ziehen, ende, computer};
})();
