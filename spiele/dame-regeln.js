// Dame (8×8, deutsche/internationale Grundregeln): Weiss beginnt unten, Steine ziehen diagonal vorwärts,
// schlagen vor- und rückwärts, Schlagpflicht, Mehrfachsprung bis zum Ende, Damen ziehen und schlagen weit («fliegende Dame»),
// geschlagene Steine verschwinden erst nach dem Zug (kein doppeltes Überspringen). Umwandlung nur, wenn der Zug auf der Grundlinie endet.
// Feld = y*8+x, y=0 oben (Schwarz), y=7 unten (Weiss). Spielfelder: (x+y) ungerade.
(function () {
'use strict';
const DIRS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const farbe = p => p ? p.toLowerCase() : null;
const istDame = p => p === 'W' || p === 'B';
const anders = c => c === 'w' ? 'b' : 'w';
const auf = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;

function neu() {
  const b = Array(64).fill(null);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) {
    if (y < 3) b[y * 8 + x] = 'b'; else if (y > 4) b[y * 8 + x] = 'w';
  }
  return {b, turn: 'w', ruhig: 0, zug: 0};
}

function schlaege(s, from) {
  const p = s.b[from], c = farbe(p), dame = istDame(p), out = [];
  const b = s.b.slice(); b[from] = null;
  const dfs = (sq, pfad, caps) => {
    const x = sq & 7, y = sq >> 3;
    let weiter = false;
    for (const [dx, dy] of DIRS) {
      if (dame) {
        let k = 1;
        while (auf(x + dx * k, y + dy * k) && !b[(y + dy * k) * 8 + x + dx * k]) k++;
        const ex = x + dx * k, ey = y + dy * k;
        if (!auf(ex, ey)) continue;
        const e = ey * 8 + ex;
        if (farbe(b[e]) !== anders(c) || caps.includes(e)) continue;
        let j = k + 1;
        while (auf(x + dx * j, y + dy * j) && !b[(y + dy * j) * 8 + x + dx * j]) {
          const l = (y + dy * j) * 8 + x + dx * j;
          weiter = true; dfs(l, pfad.concat(l), caps.concat(e)); j++;
        }
      } else {
        const ex = x + dx, ey = y + dy, lx = x + 2 * dx, ly = y + 2 * dy;
        if (!auf(lx, ly)) continue;
        const e = ey * 8 + ex, l = ly * 8 + lx;
        if (farbe(b[e]) !== anders(c) || caps.includes(e) || b[l]) continue;
        weiter = true; dfs(l, pfad.concat(l), caps.concat(e));
      }
    }
    if (!weiter && caps.length) {
      const ziel = pfad[pfad.length - 1], zy = ziel >> 3;
      out.push({from, to: ziel, pfad, caps, prom: !dame && ((c === 'w' && zy === 0) || (c === 'b' && zy === 7))});
    }
  };
  dfs(from, [from], []);
  return out;
}
function schritte(s, from) {
  const p = s.b[from], c = farbe(p), dame = istDame(p), out = [], x = from & 7, y = from >> 3;
  for (const [dx, dy] of DIRS) {
    if (!dame && dy !== (c === 'w' ? -1 : 1)) continue;
    let k = 1;
    while (auf(x + dx * k, y + dy * k) && !s.b[(y + dy * k) * 8 + x + dx * k]) {
      const to = (y + dy * k) * 8 + x + dx * k, ty = to >> 3;
      out.push({from, to, pfad: [from, to], caps: [], prom: !dame && ((c === 'w' && ty === 0) || (c === 'b' && ty === 7))});
      if (!dame) break;
      k++;
    }
  }
  return out;
}
// alle erlaubten Züge (Schlagpflicht)
function zuege(s) {
  const sch = [], st = [];
  for (let i = 0; i < 64; i++) if (farbe(s.b[i]) === s.turn) { sch.push(...schlaege(s, i)); }
  if (sch.length) return sch;
  for (let i = 0; i < 64; i++) if (farbe(s.b[i]) === s.turn) st.push(...schritte(s, i));
  return st;
}
function ziehen(s, m) {
  const b = s.b.slice(), p = b[m.from];
  b[m.from] = null; m.caps.forEach(i => { b[i] = null; });
  b[m.to] = m.prom ? p.toUpperCase() : p;
  const ruhig = m.caps.length || !istDame(p) ? 0 : s.ruhig + 1;
  return {b, turn: anders(s.turn), ruhig, zug: s.zug + 1};
}
// Ende: {winner, end} oder null
function ende(s) {
  if (!zuege(s).length) {
    const hat = s.b.some(p => farbe(p) === s.turn);
    return {winner: anders(s.turn), end: hat ? 'kann nicht mehr ziehen' : 'keine Steine mehr'};
  }
  if (s.ruhig >= 50) return {winner: null, end: '25 Damenzüge ohne Schlag'};
  return null;
}

// ---------- Computer ----------
function bewertung(s) {
  // aus Sicht von s.turn
  let w = 0;
  for (let i = 0; i < 64; i++) {
    const p = s.b[i]; if (!p) continue;
    const c = farbe(p), x = i & 7, y = i >> 3, vz = c === s.turn ? 1 : -1;
    let v;
    if (istDame(p)) v = 330 + (3.5 - Math.abs(3.5 - x)) * 2 + (3.5 - Math.abs(3.5 - y)) * 2;
    else {
      const vor = c === 'w' ? 7 - y : y;
      v = 100 + vor * 4 + (vor >= 5 ? 10 : 0) + (x > 1 && x < 6 ? 3 : 0);
      if (vor === 0) v += 7; // Grundreihe schützt vor Damen
    }
    w += vz * v;
  }
  return w;
}
function sortiert(ms) { return ms.sort((a, b) => b.caps.length - a.caps.length || (b.prom - a.prom)); }
function suche(s, tiefe, alpha, beta, ply, stopp) {
  if (stopp.t && performance.now() > stopp.t) { stopp.aus = true; return 0; }
  const ms = zuege(s);
  if (!ms.length) return -100000 + ply;
  if (s.ruhig >= 50) return 0;
  if (tiefe <= 0 && (!ms[0].caps.length || ply > 24)) return bewertung(s);
  let best = -Infinity;
  for (const m of sortiert(ms)) {
    const v = -suche(ziehen(s, m), tiefe - 1, -beta, -alpha, ply + 1, stopp);
    if (stopp.aus) return 0;
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}
const STUFEN = [{n: 'Lehrling', d: 'spielt locker', tiefe: 1, rausch: 70}, {n: 'Geselle', d: 'denkt drei Züge voraus', tiefe: 3, rausch: 18}, {n: 'Meister', d: 'rechnet tief', tiefe: 12, rausch: 0, zeit: 900}];
function computer(s, stufe) {
  const st = STUFEN[stufe], ms = sortiert(zuege(s));
  if (ms.length === 1) return ms[0];
  let bester = ms[0];
  const bis = st.zeit ? performance.now() + st.zeit : 0;
  for (let t = 1; t <= st.tiefe; t++) {
    const stopp = {t: bis, aus: false};
    let bw = -Infinity, bm = null;
    for (const m of ms) {
      const v = -suche(ziehen(s, m), t - 1, -Infinity, Infinity, 1, stopp) + (st.rausch ? (Math.random() - .5) * st.rausch : 0);
      if (stopp.aus) break;
      if (v > bw) { bw = v; bm = m; }
    }
    if (stopp.aus) break;
    if (bm) { bester = bm; ms.splice(ms.indexOf(bm), 1); ms.unshift(bm); }
    if (!st.zeit && t >= st.tiefe) break;
  }
  return bester;
}

window.Dame = {neu, zuege, ziehen, ende, computer, STUFEN, farbe, istDame, anders, bewertung};
})();
