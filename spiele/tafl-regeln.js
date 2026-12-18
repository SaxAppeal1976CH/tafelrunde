// Wikinger-Schach (Tafl-Familie): Angreifer (Spieler 1, beginnt) gegen Verteidiger (Spieler 2) mit König.
// Alle Steine ziehen gerade wie ein Turm. Geschlagen wird, wer zwischen zwei Gegnern eingeschlossen wird.
// Der König gewinnt in einer Ecke. Brett 7 (Klein), 9 (Mittel), 11 (Gross).
// Feld: 0 leer, 1 Angreifer, 2 Verteidiger, 3 König.
(function () {
'use strict';
const STUFEN = [
  {n: 'Lehrling', d: 'spielt locker'},
  {n: 'Tüftler', d: 'denkt voraus'},
  {n: 'Meister', d: 'rechnet tief'}
];
const GROESSEN = [7, 9, 11];
const MAXZUG = 300;
const SIEG = 100000;

// ---------- Geometrie (zwischengespeichert) ----------
const GEO = {};
function geo(n) {
  if (GEO[n]) return GEO[n];
  const N = n * n, thron = (N - 1) / 2, ecke = new Uint8Array(N);
  [0, n - 1, N - n, N - 1].forEach(i => { ecke[i] = 1; });
  const DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
  const nb = [], strahl = [], rand = new Uint8Array(N), wache = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const x = i % n, y = (i - x) / n;
    nb.push([0, 1, 2, 3].map(d => { const a = x + DX[d], b = y + DY[d]; return a < 0 || b < 0 || a >= n || b >= n ? -1 : b * n + a; }));
    strahl.push([0, 1, 2, 3].map(d => { const r = []; let a = x + DX[d], b = y + DY[d]; while (a >= 0 && b >= 0 && a < n && b < n) { r.push(b * n + a); a += DX[d]; b += DY[d]; } return r; }));
    if (x === 0 || y === 0 || x === n - 1 || y === n - 1) rand[i] = 1;
    const ex = Math.min(x, n - 1 - x), ey = Math.min(y, n - 1 - y);
    if (ex === 1 && ey === 1) wache[i] = 2; else if (ex + ey === 2 && Math.min(ex, ey) === 0) wache[i] = 1;
  }
  const nahThron = new Uint8Array(N); nahThron[thron] = 1; nb[thron].forEach(j => { nahThron[j] = 1; });
  return (GEO[n] = {n, N, thron, ecke, nb, strahl, rand, wache, nahThron, vier: n >= 11, ecken: [0, n - 1, N - n, N - 1]});
}

// ---------- Aufstellung ----------
function aufbau(n) {
  const g = geo(n), b = new Int8Array(g.N), c = (n - 1) / 2, setz = (x, y, v) => { b[y * n + x] = v; };
  const A = [], V = [];
  if (n === 11) {
    for (let k = 3; k <= 7; k++) A.push([k, 0], [k, 10], [0, k], [10, k]);
    A.push([5, 1], [5, 9], [1, 5], [9, 5]);
    V.push([5, 3], [4, 4], [5, 4], [6, 4], [3, 5], [4, 5], [6, 5], [7, 5], [4, 6], [5, 6], [6, 6], [5, 7]);
  } else if (n === 9) {
    for (let k = 3; k <= 5; k++) A.push([k, 0], [k, 8], [0, k], [8, k]);
    A.push([4, 1], [4, 7], [1, 4], [7, 4]);
    V.push([4, 2], [4, 3], [4, 5], [4, 6], [2, 4], [3, 4], [5, 4], [6, 4]);
  } else {
    A.push([3, 0], [3, 1], [3, 5], [3, 6], [0, 3], [1, 3], [5, 3], [6, 3]);
    V.push([3, 2], [3, 4], [2, 3], [4, 3]);
  }
  A.forEach(([x, y]) => setz(x, y, 1)); V.forEach(([x, y]) => setz(x, y, 2)); setz(c, c, 3);
  return b;
}
function neu(n = 9) {
  if (!GROESSEN.includes(n)) n = 9;
  const b = aufbau(n), s = {n, b, turn: 1, zug: 0, last: null, weg: [], gef: {1: 0, 2: 0}, wdh: {}, start: {1: 0, 2: 0}};
  for (const v of b) { if (v === 1) s.start[1]++; else if (v) s.start[2]++; }
  s.wdh[schluessel(s)] = 1;
  return s;
}
const schluessel = s => s.turn + ':' + Array.prototype.join.call(s.b, '');
const seite = v => v === 1 ? 1 : v ? 2 : 0;

// ---------- Züge ----------
// Zielfelder eines Steins: gerade, ohne zu springen; Thron und Ecken nur für den König (über den leeren Thron darf jeder ziehen)
function ziele(b, g, i, out) {
  const k = b[i] === 3;
  for (let d = 0; d < 4; d++) {
    const r = g.strahl[i][d];
    for (let t = 0; t < r.length; t++) {
      const j = r[t];
      if (b[j]) break;
      if (!k && (j === g.thron)) continue;
      if (!k && g.ecke[j]) break;
      out.push(j);
    }
  }
  return out;
}
function zuegeRoh(b, g, p, out) {
  for (let i = 0; i < g.N; i++) {
    if (seite(b[i]) !== p) continue;
    const z = ziele(b, g, i, []);
    for (const j of z) out.push(i * 256 + j);
  }
  return out;
}
function zuege(s) { return zuegeRoh(s.b, geo(s.n), s.turn, []).map(m => ({von: m >> 8, nach: m & 255})); }
function zieleVon(s, i) { return seite(s.b[i]) === s.turn ? ziele(s.b, geo(s.n), i, []) : []; }

// ---------- Schlagen ----------
// feindlich für Seite q: gegnerischer Stein, Ecke, leerer Thron
function feindlich(b, g, c, q) {
  if (c < 0) return false;
  const v = b[c];
  if (v) return seite(v) !== q;
  return g.ecke[c] === 1 || c === g.thron;
}
function koenigUmstellt(b, g, k) {
  for (let d = 0; d < 4; d++) {
    const j = g.nb[k][d];
    if (j < 0) return false;
    if (b[j] === 1) continue;
    if (j === g.thron && !b[j]) continue;
    return false;
  }
  return true;
}
// Stein ist auf j gelandet: schlägt in place, liefert Liste [index, wert, ...]; setzt cap.koenig, wenn der König fällt
function schlagen(b, g, j, p, cap) {
  for (let d = 0; d < 4; d++) {
    const a = g.nb[j][d]; if (a < 0) continue;
    const v = b[a]; if (!v || seite(v) === p) continue;
    const c = g.nb[a][d];
    if (v === 3) {
      if (g.vier || g.nahThron[a]) { if (koenigUmstellt(b, g, a)) cap.koenig = a; }
      else if (feindlich(b, g, c, 2)) cap.koenig = a;
      continue;
    }
    if (feindlich(b, g, c, seite(v))) { cap.push(a, v); b[a] = 0; }
  }
  return cap;
}
function mach(b, g, von, nach, p) {
  b[nach] = b[von]; b[von] = 0;
  const cap = []; cap.koenig = -1;
  schlagen(b, g, nach, p, cap);
  cap.ecke = b[nach] === 3 && g.ecke[nach] === 1;
  return cap;
}
function zurueck(b, von, nach, cap) {
  b[von] = b[nach]; b[nach] = 0;
  for (let t = 0; t < cap.length; t += 2) b[cap[t]] = cap[t + 1];
}

// ---------- Spielzug für die Oberfläche ----------
function ziehen(s, m) {
  const g = geo(s.n), b = Int8Array.from(s.b), p = s.turn;
  const cap = mach(b, g, m.von, m.nach, p);
  const weg = []; for (let t = 0; t < cap.length; t += 2) weg.push(cap[t]);
  const n = {n: s.n, b, turn: 3 - p, zug: s.zug + 1, last: {von: m.von, nach: m.nach}, weg, gef: {1: s.gef[1], 2: s.gef[2]}, wdh: Object.assign({}, s.wdh), start: s.start, koenig: cap.koenig, ecke: cap.ecke};
  n.gef[p] += weg.length;
  const k = schluessel(n); n.wdh[k] = (n.wdh[k] || 0) + 1;
  return n;
}
function ende(s) {
  if (s.ecke) return {winner: 2, grund: 'ecke'};
  if (s.koenig >= 0) return {winner: 1, grund: 'gefangen'};
  if (!zuegeRoh(s.b, geo(s.n), s.turn, []).length) return {winner: 3 - s.turn, grund: 'keinZug'};
  if (s.wdh[schluessel(s)] >= 3) return {winner: 0, grund: 'wiederholung'};
  if (s.zug >= MAXZUG) return {winner: 0, grund: 'lang'};
  return null;
}
function koenigBei(b) { for (let i = 0; i < b.length; i++) if (b[i] === 3) return i; return -1; }

// ---------- Bewertung (aus Sicht der Seite p, die am Zug ist) ----------
function bewerte(b, g, p) {
  let A = 0, D = 0, k = -1, s = 0;
  for (let i = 0; i < g.N; i++) {
    const v = b[i];
    if (v === 1) { A++; if (g.wache[i]) s -= g.wache[i] === 2 ? 22 : 12; }
    else if (v === 2) D++;
    else if (v === 3) k = i;
  }
  s += D * 175 - A * 100;
  // Wege des Königs in die Ecken
  let r1 = 0, r2 = 0, eckM = 0, mob = 0;
  for (let d = 0; d < 4; d++) {
    const r = g.strahl[k][d];
    for (let t = 0; t < r.length; t++) {
      const j = r[t]; if (b[j]) break;
      mob++;
      if (g.ecke[j]) { r1++; continue; }
      if (g.rand[j]) {
        for (let e = 0; e < 4; e++) {
          const q = g.strahl[j][e];
          for (let u = 0; u < q.length; u++) { const c = q[u]; if (b[c] || c === k) break; if (g.ecke[c]) { r2++; eckM |= 1 << g.ecken.indexOf(c); } }
        }
      }
    }
  }
  if (r1) s += p === 2 ? 30000 : r1 >= 2 ? 9000 : 400;
  else { s += r2 * 70; for (let e = eckM; e; e &= e - 1) s += 35; if (r2 >= 2 && p === 2) s += 300; }
  s += mob * 5;
  // Angreifer rund um den König
  let um = 0;
  for (let d = 0; d < 4; d++) { const j = g.nb[k][d]; if (j >= 0 && b[j] === 1) um++; }
  s -= um * (g.vier || g.nahThron[k] ? 40 : 70);
  // Abstand zum Rand
  const x = k % g.n, y = (k - x) / g.n, ra = Math.min(x, y, g.n - 1 - x, g.n - 1 - y);
  s -= ra * 12;
  return p === 2 ? s : -s;
}

// ---------- Suche ----------
function sucher(s, ms) {
  const g = geo(s.n), b = Int8Array.from(s.b), t0 = performance.now();
  let knoten = 0, aus = false;
  const killer = [];
  function ordnen(ms2, p, ply, pv) {
    const sc = new Int32Array(ms2.length);
    for (let t = 0; t < ms2.length; t++) {
      const m = ms2[t], von = m >> 8, nach = m & 255;
      let w = 0;
      if (m === pv) w += 1e6;
      if (killer[ply] === m) w += 5e4;
      if (b[von] === 3) { w += 300; if (g.ecke[nach]) w += 9e5; else if (g.rand[nach]) w += 400; }
      // schlägt dieser Zug?
      for (let d = 0; d < 4; d++) {
        const a = g.nb[nach][d]; if (a < 0) continue;
        const v = b[a]; if (!v || seite(v) === p) continue;
        const c = g.nb[a][d];
        if (v === 3) { w += 2000; continue; }
        if (c >= 0 && c !== von && (seite(b[c]) === p || g.ecke[c] || (c === g.thron && !b[c]))) w += 3000;
      }
      // Angreifer: Felder neben dem König
      if (p === 1) { const k = koenigBei(b); for (let d = 0; d < 4; d++) if (g.nb[k][d] === nach) w += 600; }
      sc[t] = w;
    }
    const idx = Array.from(ms2.keys()).sort((a, c) => sc[c] - sc[a]);
    return idx.map(t => ms2[t]);
  }
  function nega(tiefe, al, be, p, ply) {
    if ((++knoten & 511) === 0 && performance.now() - t0 > ms) aus = true;
    if (aus) return 0;
    if (tiefe === 0) return bewerte(b, g, p);
    const roh = zuegeRoh(b, g, p, []);
    if (!roh.length) return -(SIEG - ply);
    const ms2 = ordnen(roh, p, ply, 0);
    let best = -Infinity;
    for (const m of ms2) {
      const von = m >> 8, nach = m & 255;
      const cap = mach(b, g, von, nach, p);
      let w;
      if (cap.ecke || cap.koenig >= 0) w = SIEG - ply - 1;
      else w = -nega(tiefe - 1, -be, -al, 3 - p, ply + 1);
      zurueck(b, von, nach, cap);
      if (aus) return 0;
      if (w > best) best = w;
      if (w > al) al = w;
      if (al >= be) { killer[ply] = m; break; }
    }
    return best;
  }
  // Wurzel: liefert alle Züge mit Wert für die gegebene Tiefe
  function wurzel(tiefe, pv, voll) {
    const p = s.turn, roh = ordnen(zuegeRoh(b, g, p, []), p, 0, pv), erg = [];
    let al = -Infinity;
    for (const m of roh) {
      const von = m >> 8, nach = m & 255;
      const cap = mach(b, g, von, nach, p);
      let w;
      if (cap.ecke || cap.koenig >= 0) w = SIEG;
      else w = -nega(tiefe - 1, -Infinity, voll ? Infinity : -al + 1, 3 - p, 1);
      zurueck(b, von, nach, cap);
      if (aus) return null;
      erg.push({m, w});
      if (w > al) al = w;
    }
    return erg.sort((a, c) => c.w - a.w);
  }
  return {wurzel};
}

function computer(s, stufe = 1, ms = 1200) {
  const roh = zuegeRoh(s.b, geo(s.n), s.turn, []);
  if (!roh.length) return null;
  const als = m => ({von: m >> 8, nach: m & 255});
  if (stufe === 0) {
    const S = sucher(s, 1e9), e = S.wurzel(1, 0);
    if (e[0].w >= SIEG / 2 && Math.random() < .7) return als(e[0].m);
    if (Math.random() < .25) return als(roh[Math.floor(Math.random() * roh.length)]);
    const r = e.map(x => ({m: x.m, w: x.w + (Math.random() - .5) * 160})).sort((a, c) => c.w - a.w);
    return als(r[0].m);
  }
  if (stufe === 1) {
    const S = sucher(s, 1e9), e = S.wurzel(2, 0, true);
    const top = e.filter(x => x.w >= e[0].w - 15);
    return als(top[Math.floor(Math.random() * top.length)].m);
  }
  // Meister: iterativ tiefer, solange Zeit bleibt
  let best = sucher(s, 1e9).wurzel(1, 0), pv = best[0].m;
  const S = sucher(s, ms);
  for (let t = 2; t <= 8; t++) {
    const e = S.wurzel(t, pv);
    if (!e) break;
    best = e; pv = e[0].m;
    if (Math.abs(e[0].w) >= SIEG / 2) break;
  }
  return als(best[0].m);
}

window.Tafl = {STUFEN, GROESSEN, MAXZUG, geo, neu, zuege, zieleVon, ziehen, ende, koenigBei, computer, seite};
})();
