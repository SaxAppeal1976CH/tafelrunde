// Vier in einer Reihe: 7 Spalten × 6 Reihen, Steine fallen nach unten, vier gleiche in einer Linie gewinnen.
// Feld = Spalte * 6 + Reihe, Reihe 0 = unten. Spieler 1 beginnt, Spieler 2 folgt.
// Computer: Negamax mit Alpha-Beta, Zugtabelle (Zobrist) und Fensterbewertung; Stark rechnet mit Zeitlimit tief.
(function () {
'use strict';
const SP = 7, RE = 6, N = SP * RE, WIN = 100000;
const ORD = [3, 2, 4, 1, 5, 0, 6];
const STUFEN = [
  {n: 'Lehrling', d: 'spielt locker'},
  {n: 'Tüftler', d: 'rechnet ein paar Züge'},
  {n: 'Meister', d: 'rechnet tief'}
];

// alle Linien zu vier Feldern
const FEN = [];
for (let c = 0; c < SP; c++) for (let r = 0; r < RE; r++) {
  for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const ec = c + dc * 3, er = r + dr * 3;
    if (ec < 0 || ec >= SP || er < 0 || er >= RE) continue;
    FEN.push([0, 1, 2, 3].map(k => (c + dc * k) * RE + r + dr * k));
  }
}
const ZU = Array.from({length: N}, () => []);
FEN.forEach((w, k) => w.forEach(i => ZU[i].push(k)));
const WERT = [0, 1, 6, 42, 0];

function neu() { return {b: Array(N).fill(0), h: Array(SP).fill(0), turn: 1, zug: 0}; }
const zuege = s => ORD.filter(c => s.h[c] < RE).sort((a, b) => a - b);
function ziehen(s, c) {
  const b = s.b.slice(), h = s.h.slice(), i = c * RE + h[c];
  b[i] = s.turn; h[c]++;
  return {b, h, turn: 3 - s.turn, zug: s.zug + 1, last: i};
}
// Gewinnlinie durch Feld i (oder null)
function linie(b, i) {
  const p = b[i];
  if (!p) return null;
  const set = new Set();
  for (const k of ZU[i]) if (FEN[k].every(j => b[j] === p)) FEN[k].forEach(j => set.add(j));
  return set.size ? [...set].sort((a, b) => a - b) : null;
}
function ende(s) {
  if (s.last != null) { const l = linie(s.b, s.last); if (l) return {winner: s.b[s.last], cells: l}; }
  if (s.zug >= N) return {winner: 0, cells: []};
  return null;
}

// ---------- Computer ----------
let seed = 0x2545f491;
const r32 = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
const Z1 = Array.from({length: N * 3}, r32), Z2 = Array.from({length: N * 3}, r32);

function motor(s) {
  const b = Int8Array.from(s.b), h = Int8Array.from(s.h), n1 = new Int8Array(FEN.length), n2 = new Int8Array(FEN.length);
  let zahl = 0, wert = 0, k1 = 0, k2 = 0;
  const val = k => { const a = n1[k], d = n2[k]; return a && d ? 0 : a ? WERT[a] : -WERT[d]; };
  for (let i = 0; i < N; i++) if (b[i]) { zahl++; for (const k of ZU[i]) (b[i] === 1 ? n1 : n2)[k]++; k1 ^= Z1[i * 3 + b[i]]; k2 ^= Z2[i * 3 + b[i]]; }
  for (let k = 0; k < FEN.length; k++) wert += val(k);
  function setze(c, p) {
    const i = c * RE + h[c]; h[c]++; b[i] = p; zahl++; k1 ^= Z1[i * 3 + p]; k2 ^= Z2[i * 3 + p];
    const A = p === 1 ? n1 : n2; let sieg = false;
    for (const k of ZU[i]) { wert -= val(k); A[k]++; wert += val(k); if (A[k] === 4) sieg = true; }
    return sieg;
  }
  function nimm(c) {
    h[c]--; const i = c * RE + h[c], p = b[i], A = p === 1 ? n1 : n2;
    for (const k of ZU[i]) { wert -= val(k); A[k]--; wert += val(k); }
    b[i] = 0; zahl--; k1 ^= Z1[i * 3 + p]; k2 ^= Z2[i * 3 + p];
  }
  const gewinnt = (c, p) => { const w = setze(c, p); nimm(c); return w; };
  const TT = new Map();
  let frist = Infinity, knoten = 0, abbruch = false;
  function nm(tiefe, alpha, beta, p, ply) {
    if ((++knoten & 1023) === 0 && performance.now() > frist) abbruch = true;
    if (abbruch) return 0;
    if (zahl === N) return 0;
    for (const c of ORD) if (h[c] < RE && gewinnt(c, p)) return WIN - ply;
    // Gegner droht sofort: dort muss man hin (zwei Drohungen = verloren)
    const o = 3 - p, muss = [];
    for (const c of ORD) if (h[c] < RE && gewinnt(c, o)) muss.push(c);
    if (muss.length > 1) return -(WIN - ply - 1);
    if (tiefe <= 0) return p === 1 ? wert : -wert;
    const key = (k1 >>> 0) * 4096 + ((k2 >>> 0) & 4095) + p * 0.5;
    const e = TT.get(key), a0 = alpha;
    let tb = -1;
    if (e) {
      tb = e.best;
      if (e.tiefe >= tiefe) {
        let v = e.v; if (v > WIN - 100) v -= ply; else if (v < -WIN + 100) v += ply;
        if (e.f === 0) return v;
        if (e.f === 1 && v > alpha) alpha = v; else if (e.f === 2 && v < beta) beta = v;
        if (alpha >= beta) return v;
      }
    }
    const liste = muss.length ? muss : (tb >= 0 && h[tb] < RE ? [tb, ...ORD.filter(c => c !== tb)] : ORD);
    let best = -Infinity, bc = -1;
    for (const c of liste) {
      if (h[c] >= RE) continue;
      // nicht unter eine gegnerische Gewinnstelle legen
      setze(c, p);
      let v;
      if (!muss.length && h[c] < RE && gewinnt(c, o)) v = -(WIN - ply - 2);
      else v = -nm(tiefe - 1, -beta, -alpha, o, ply + 1);
      nimm(c);
      if (abbruch) return 0;
      if (v > best) { best = v; bc = c; }
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    let sv = best; if (sv > WIN - 100) sv += ply; else if (sv < -WIN + 100) sv -= ply;
    TT.set(key, {tiefe, v: sv, f: best <= a0 ? 2 : best >= beta ? 1 : 0, best: bc});
    if (TT.size > 600000) TT.clear();
    return best;
  }
  // Bewertung jeder Spalte auf Tiefe t
  function wurzel(p, t) {
    const out = [];
    for (const c of ORD) {
      if (h[c] >= RE) continue;
      if (gewinnt(c, p)) { out.push({c, v: WIN}); continue; }
      setze(c, p);
      const v = -nm(t - 1, -WIN * 2, WIN * 2, 3 - p, 1);
      nimm(c);
      if (abbruch) return null;
      out.push({c, v});
    }
    return out;
  }
  return {
    wurzel,
    setFrist(ms) { frist = performance.now() + ms; abbruch = false; },
    get knoten() { return knoten; }
  };
}

function computer(s, stufe, ms) {
  const p = s.turn, m = motor(s), frei = zuege(s);
  if (frei.length === 1) return frei[0];
  if (stufe === 0) {
    const w = m.wurzel(p, 2);
    w.forEach(x => { if (Math.abs(x.v) < WIN - 100) x.v += (Math.random() - .5) * 40; });
    w.sort((a, b) => b.v - a.v);
    return w[0].c;
  }
  if (stufe === 1) {
    const w = m.wurzel(p, 6);
    w.forEach(x => { if (Math.abs(x.v) < WIN - 100) x.v += (Math.random() - .5) * 8; });
    w.sort((a, b) => b.v - a.v);
    return w[0].c;
  }
  // Meister: iterativ vertiefen bis die Zeit um ist
  let best = null;
  m.setFrist(ms || 1100);
  for (let t = 2; t <= N - s.zug; t++) {
    const w = m.wurzel(p, t);
    if (!w) break;
    w.sort((a, b) => b.v - a.v || Math.abs(a.c - 3) - Math.abs(b.c - 3));
    best = w;
    if (w[0].v > WIN - 100 || w.every(x => x.v < -WIN + 100)) break;
  }
  if (!best) { m.setFrist(1e9); best = m.wurzel(p, 4).sort((a, b) => b.v - a.v); }
  // bei aussichtsloser Lage steht der Zug vorne, der am längsten hält
  return best[0].c;
}

window.Vier = {SP, RE, N, STUFEN, FEN, neu, zuege, ziehen, linie, ende, computer, motor};
})();
