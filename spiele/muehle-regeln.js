// Mühle: Regeln und Computergegner.
// 24 Punkte, Koordinaten im 7×7-Raster. Phasen: setzen (je 9 Steine), ziehen (zum Nachbarn), springen (bei 3 Steinen).
// Wer eine Mühle schliesst, nimmt einen gegnerischen Stein (zuerst einen, der in keiner Mühle steht).
(function () {
'use strict';
const XY = [[0, 0], [3, 0], [6, 0], [1, 1], [3, 1], [5, 1], [2, 2], [3, 2], [4, 2], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3],
  [2, 4], [3, 4], [4, 4], [1, 5], [3, 5], [5, 5], [0, 6], [3, 6], [6, 6]];
const MILLS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23],
  [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];
const NB = Array.from({length: 24}, () => []);
for (const [a, b, c] of MILLS) { NB[a].push(b); NB[b].push(a, c); NB[c].push(b); }
const MILLS_AT = Array.from({length: 24}, (_, i) => MILLS.filter(m => m.includes(i)));
const anders = c => c === 'w' ? 'b' : 'w';

function neu(springen = true) {
  return {b: new Array(24).fill(null), turn: 'w', hand: {w: 9, b: 9}, auf: {w: 0, b: 0}, nehmen: false, springen, ohne: 0, hist: []};
}
const kopie = s => ({b: s.b.slice(), turn: s.turn, hand: {...s.hand}, auf: {...s.auf}, nehmen: s.nehmen, springen: s.springen, ohne: s.ohne, hist: s.hist});
const inMuehle = (b, i) => !!b[i] && MILLS_AT[i].some(m => m.every(k => b[k] === b[i]));
const phase = (s, c = s.turn) => s.hand[c] > 0 ? 'setzen' : (s.springen && s.auf[c] === 3 ? 'springen' : 'ziehen');

// Mögliche Aktionen: {typ:'setzen', to} | {typ:'ziehen', from, to} | {typ:'nehmen', at}
function zuege(s) {
  const c = s.turn, out = [];
  if (s.nehmen) {
    const geg = anders(c), alle = [];
    for (let i = 0; i < 24; i++) if (s.b[i] === geg) alle.push(i);
    const frei = alle.filter(i => !inMuehle(s.b, i));
    for (const i of (frei.length ? frei : alle)) out.push({typ: 'nehmen', at: i});
    return out;
  }
  const ph = phase(s);
  if (ph === 'setzen') { for (let i = 0; i < 24; i++) if (!s.b[i]) out.push({typ: 'setzen', to: i}); return out; }
  for (let i = 0; i < 24; i++) {
    if (s.b[i] !== c) continue;
    const ziele = ph === 'springen' ? s.b.map((x, k) => x ? -1 : k).filter(k => k >= 0) : NB[i].filter(k => !s.b[k]);
    for (const k of ziele) out.push({typ: 'ziehen', from: i, to: k});
  }
  return out;
}
function spiele(s, z) {
  const n = kopie(s), c = s.turn;
  if (z.typ === 'nehmen') {
    n.b[z.at] = null; n.auf[anders(c)]--; n.nehmen = false; n.turn = anders(c); n.ohne = 0;
    n.hist = s.hist.concat([schluessel(n)]);
    return n;
  }
  let ziel;
  if (z.typ === 'setzen') { n.b[z.to] = c; n.hand[c]--; n.auf[c]++; ziel = z.to; }
  else { n.b[z.from] = null; n.b[z.to] = c; ziel = z.to; }
  if (inMuehle(n.b, ziel)) { n.nehmen = true; n.muehle = MILLS_AT[ziel].filter(m => m.every(k => n.b[k] === c)); return n; }
  n.muehle = null;
  n.turn = anders(c); n.ohne = s.hand.w + s.hand.b === 0 ? s.ohne + 1 : 0;
  n.hist = s.hist.concat([schluessel(n)]);
  return n;
}
const schluessel = s => s.b.map(x => x || '-').join('') + s.turn + s.hand.w + s.hand.b;

// Spielstand: null = läuft, sonst {end, winner}
function stand(s) {
  if (s.nehmen) return null;
  const c = s.turn;
  if (s.hand[c] === 0 && s.auf[c] < 3) return {end: 'nur noch zwei Steine', winner: anders(c)};
  if (!zuege(s).length) return {end: 'kein Zug mehr möglich', winner: anders(c)};
  if (s.ohne >= 100) return {end: '50 Züge ohne Mühle', winner: null};
  const k = schluessel(s);
  if (s.hist.filter(h => h === k).length >= 3) return {end: 'Stellungswiederholung', winner: null};
  return null;
}

// ---------- Computer: Alpha-Beta ----------
function bewerten(s, ich) {
  const du = anders(ich);
  let v = 0;
  v += (s.auf[ich] + s.hand[ich] - s.auf[du] - s.hand[du]) * 100;
  for (const m of MILLS) {
    let a = 0, b = 0, leer = 0;
    for (const k of m) { if (s.b[k] === ich) a++; else if (s.b[k] === du) b++; else leer++; }
    if (a === 3) v += 30; if (b === 3) v -= 30;
    if (a === 2 && leer === 1) v += 18; if (b === 2 && leer === 1) v -= 22;
  }
  // Beweglichkeit in der Zugphase
  if (s.hand[ich] === 0 && s.hand[du] === 0) {
    let mi = 0, md = 0;
    for (let i = 0; i < 24; i++) {
      if (s.b[i] === ich) mi += NB[i].filter(k => !s.b[k]).length;
      else if (s.b[i] === du) md += NB[i].filter(k => !s.b[k]).length;
    }
    v += (mi - md) * 4;
  }
  return v;
}
function suche(s, tiefe, a, b, ich, deadline) {
  const st = stand(s);
  if (st) return st.winner === ich ? 100000 + tiefe : st.winner ? -100000 - tiefe : 0;
  if (tiefe <= 0 || performance.now() > deadline) return bewerten(s, ich);
  const max = s.turn === ich;
  const zs = ordnen(s, zuege(s));
  if (max) {
    let best = -Infinity;
    for (const z of zs) { const n = spiele(s, z); best = Math.max(best, suche(n, n.nehmen ? tiefe : tiefe - 1, a, b, ich, deadline)); a = Math.max(a, best); if (a >= b) break; }
    return best;
  }
  let best = Infinity;
  for (const z of zs) { const n = spiele(s, z); best = Math.min(best, suche(n, n.nehmen ? tiefe : tiefe - 1, a, b, ich, deadline)); b = Math.min(b, best); if (a >= b) break; }
  return best;
}
// Züge, die Mühlen schliessen oder verhindern, zuerst
function ordnen(s, zs) {
  const c = s.turn, geg = anders(c);
  const wert = z => {
    if (z.typ === 'nehmen') return MILLS_AT[z.at].reduce((v, m) => v + m.filter(k => s.b[k] === geg).length, 0);
    const to = z.to;
    let v = 0;
    for (const m of MILLS_AT[to]) {
      const mine = m.filter(k => k !== to && s.b[k] === c && k !== z.from).length, seine = m.filter(k => s.b[k] === geg).length;
      if (mine === 2) v += 100; if (seine === 2) v += 50;
    }
    return v;
  };
  return zs.map(z => [wert(z), z]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
}
// Stufen: 1 Anfänger … 5 Meister (ms = Denkzeit-Grenze)
const STUFEN = [
  {n: 'Bauer', tiefe: 1, zufall: .35, ms: 200},
  {n: 'Müller', tiefe: 2, zufall: .12, ms: 300},
  {n: 'Mühlenmeister', tiefe: 3, zufall: .03, ms: 500},
  {n: 'Burgherr', tiefe: 5, zufall: 0, ms: 900},
  {n: 'Grossmeister', tiefe: 8, zufall: 0, ms: 1600}
];
// Schrittweise Vertiefung: nur vollständig durchsuchte Tiefen zählen
function computer(s, stufe) {
  const st = STUFEN[stufe];
  let zs = ordnen(s, zuege(s));
  if (!zs.length) return null;
  if (Math.random() < st.zufall) return zs[Math.floor(Math.random() * zs.length)];
  const ich = s.turn, deadline = performance.now() + st.ms;
  let best = zs[0];
  for (let d = 1; d <= st.tiefe; d++) {
    let bz = null, bv = -Infinity, ab = false;
    for (const z of zs) {
      const n = spiele(s, z);
      const v = suche(n, n.nehmen ? d : d - 1, bv - 3, Infinity, ich, deadline) + Math.random() * 3;
      if (performance.now() > deadline) { ab = true; break; }
      if (v > bv) { bv = v; bz = z; }
    }
    if (ab || !bz) break;
    best = bz; zs = [bz].concat(zs.filter(z => z !== bz));
    if (bv > 50000) break;
  }
  return best;
}
// Tipp für Menschen: Stufe 4 ohne Zufall
const tipp = s => computer(s, 3);

(typeof window !== 'undefined' ? window : self).Muehle = {XY, MILLS, MILLS_AT, NB, neu, zuege, spiele, stand, phase, inMuehle, computer, tipp, STUFEN, anders};
})();
