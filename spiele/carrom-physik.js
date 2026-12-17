// Carrom: Physik in Zentimetern (Spielfläche 74 × 74), Sekunden. Steine 'w', 'b', 'q' (Königin), Schussstein 's'.
// Seite s: 0 unten, 1 rechts, 2 oben, 3 links. Lokale Koordinaten (u, v): jeder Spieler sieht seine Seite unten.
(function () {
'use strict';
const F = 74, RC = 1.59, RS = 2.06, MC = 5.5, MS = 15, RP = 2.3, PC = 2.45;
const A_FR = 105, E_CC = .9, E_W = .62, VMAX = 520, VSTOP = 1.6, DT = 1 / 720;
const VB = F - 10.15 - 1.59, UMIN = 15.1, UMAX = F - 15.1;
const TASCHEN = [[PC, PC], [F - PC, PC], [F - PC, F - PC], [PC, F - PC]];

const zuBrett = (s, u, v) => s === 0 ? [u, v] : s === 1 ? [v, F - u] : s === 2 ? [F - u, F - v] : [F - v, u];
const zuLokal = (s, x, y) => s === 0 ? [x, y] : s === 1 ? [F - y, x] : s === 2 ? [F - x, F - y] : [y, F - x];
const richtungBrett = (s, du, dv) => s === 0 ? [du, dv] : s === 1 ? [dv, -du] : s === 2 ? [-du, -dv] : [-dv, du];
const richtungLokal = (s, dx, dy) => s === 0 ? [dx, dy] : s === 1 ? [-dy, dx] : s === 2 ? [-dx, -dy] : [dy, -dx];

function aufstellen() {
  const d = [], c = F / 2, g = 2 * RC + .03;
  const stein = (t, x, y) => d.push({t, x, y, vx: 0, vy: 0, r: RC, m: MC, weg: false});
  stein('q', c, c);
  for (let k = 0; k < 6; k++) { const w = (90 + 60 * k) * Math.PI / 180; stein(k % 2 ? 'b' : 'w', c + g * Math.cos(w), c + g * Math.sin(w)); }
  for (let k = 0; k < 6; k++) {
    const w = (90 + 60 * k) * Math.PI / 180, w2 = (120 + 60 * k) * Math.PI / 180;
    stein('w', c + 2 * g * Math.cos(w), c + 2 * g * Math.sin(w));
    stein('b', c + 2 * g * Math.cos(w2) * Math.cos(Math.PI / 6), c + 2 * g * Math.sin(w2) * Math.cos(Math.PI / 6));
  }
  d.push({t: 's', x: c, y: VB, vx: 0, vy: 0, r: RS, m: MS, weg: true});
  return d;
}
const kopie = d => d.map(o => Object.assign({}, o));
const ruhig = d => d.every(o => o.weg || (o.vx === 0 && o.vy === 0));

// Ein Zeitschritt; ev sammelt {typ:'tasche', i} und {typ:'klack', v} / {typ:'bande', v}
function schritt(d, dt, ev) {
  const n = d.length;
  for (const o of d) {
    if (o.weg || (o.vx === 0 && o.vy === 0)) continue;
    o.x += o.vx * dt; o.y += o.vy * dt;
    const sp = Math.hypot(o.vx, o.vy), ns = sp - A_FR * dt;
    if (ns <= VSTOP * .5) { o.vx = 0; o.vy = 0; } else { o.vx *= ns / sp; o.vy *= ns / sp; }
  }
  for (let i = 0; i < n; i++) {
    const a = d[i]; if (a.weg) continue;
    for (let j = i + 1; j < n; j++) {
      const b = d[j]; if (b.weg) continue;
      const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, q = dx * dx + dy * dy;
      if (q >= rr * rr || q === 0) continue;
      const dd = Math.sqrt(q), nx = dx / dd, ny = dy / dd, ia = 1 / a.m, ib = 1 / b.m;
      const ueb = rr - dd; a.x -= nx * ueb * ia / (ia + ib); a.y -= ny * ueb * ia / (ia + ib); b.x += nx * ueb * ib / (ia + ib); b.y += ny * ueb * ib / (ia + ib);
      const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (vn >= 0) continue;
      const J = -(1 + E_CC) * vn / (ia + ib);
      a.vx -= J * ia * nx; a.vy -= J * ia * ny; b.vx += J * ib * nx; b.vy += J * ib * ny;
      if (ev) ev.push({typ: 'klack', v: -vn, i, j});
    }
  }
  for (let i = 0; i < n; i++) {
    const o = d[i]; if (o.weg) continue;
    for (const [px, py] of TASCHEN) if ((o.x - px) ** 2 + (o.y - py) ** 2 < RP * RP) { o.weg = true; o.vx = 0; o.vy = 0; if (ev) ev.push({typ: 'tasche', i, x: px, y: py}); break; }
    if (o.weg) continue;
    if (o.x < o.r) { o.x = o.r; if (o.vx < 0) { if (ev) ev.push({typ: 'bande', v: -o.vx}); o.vx = -o.vx * E_W; o.vy *= .96; } }
    if (o.x > F - o.r) { o.x = F - o.r; if (o.vx > 0) { if (ev) ev.push({typ: 'bande', v: o.vx}); o.vx = -o.vx * E_W; o.vy *= .96; } }
    if (o.y < o.r) { o.y = o.r; if (o.vy < 0) { if (ev) ev.push({typ: 'bande', v: -o.vy}); o.vy = -o.vy * E_W; o.vx *= .96; } }
    if (o.y > F - o.r) { o.y = F - o.r; if (o.vy > 0) { if (ev) ev.push({typ: 'bande', v: o.vy}); o.vy = -o.vy * E_W; o.vx *= .96; } }
  }
}
function laufen(d, sek, ev) { const n = Math.round(sek / DT); for (let k = 0; k < n; k++) { schritt(d, DT, ev); if (ruhig(d)) return true; } return ruhig(d); }
// Bis alles steht; gibt die versenkten Indizes in Reihenfolge zurück
function simulieren(d) { const ev = []; laufen(d, 25, ev); return ev.filter(e => e.typ === 'tasche').map(e => e.i); }

// Schussstein an Position u der Seite s; passt er hin?
function frei(d, x, y, r, ohne) { return d.every((o, i) => i === ohne || o.weg || o.t === 's' || (o.x - x) ** 2 + (o.y - y) ** 2 >= (o.r + r) ** 2); }

// Erster Kontakt eines Strahls (Zielhilfe): {t (cm), i (Stein oder -1 für Bande)}
function strahl(d, x, y, dx, dy, r, ohne) {
  let best = {t: Infinity, i: -1};
  d.forEach((o, i) => {
    if (i === ohne || o.weg || o.t === 's') return;
    const fx = x - o.x, fy = y - o.y, R = r + o.r, b = fx * dx + fy * dy, c = fx * fx + fy * fy - R * R, D = b * b - c;
    if (D < 0) return; const t = -b - Math.sqrt(D);
    if (t > 0 && t < best.t) best = {t, i};
  });
  const wand = [dx < 0 ? (r - x) / dx : dx > 0 ? (F - r - x) / dx : Infinity, dy < 0 ? (r - y) / dy : dy > 0 ? (F - r - y) / dy : Infinity];
  const tw = Math.min(...wand);
  if (tw < best.t) best = {t: tw, i: -1};
  return best;
}
// Abstand Punkt–Strecke
function abstand(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy, t = l ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l)) : 0;
  return Math.hypot(px - ax - t * vx, py - ay - t * vy);
}
function bahnFrei(d, ax, ay, bx, by, r, ohne) {
  return d.every((o, i) => ohne.includes(i) || o.weg || o.t === 's' || abstand(o.x, o.y, ax, ay, bx, by) >= r + o.r - .05);
}

// ---------- Computer ----------
const STUFEN = [{n: 'Anfänger', d: 'zielt ungefähr', wink: 4.5, kraft: .28, sims: 0}, {n: 'Könner', d: 'trifft oft', wink: 2, kraft: .12, sims: 0}, {n: 'Meister', d: 'prüft jeden Stoss', wink: .35, kraft: .04, sims: 14}];
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return u - 3; };
// wert(t) = Punkte für einen versenkten Stein dieses Typs (negativ = schlecht)
function kandidaten(d, s, wert) {
  const out = [], si = d.findIndex(o => o.t === 's');
  d.forEach((c, ci) => {
    if (c.weg || c.t === 's' || wert(c.t) <= 0) return;
    TASCHEN.forEach(([px, py]) => {
      const tx = px - c.x, ty = py - c.y, D = Math.hypot(tx, ty), ux = tx / D, uy = ty / D;
      const gx = c.x - ux * (RC + RS), gy = c.y - uy * (RC + RS);
      if (gx < RS || gx > F - RS || gy < RS || gy > F - RS) return;
      if (!bahnFrei(d, c.x, c.y, px, py, RC, [ci, si])) return;
      for (let k = 0; k <= 26; k++) {
        const u = UMIN + (UMAX - UMIN) * k / 26, [sx, sy] = zuBrett(s, u, VB);
        if (!frei(d, sx, sy, RS, si)) continue;
        const ax = gx - sx, ay = gy - sy, A = Math.hypot(ax, ay), [, lv] = richtungLokal(s, ax / A, ay / A);
        if (lv > -.12) continue;
        const cos = (ax * ux + ay * uy) / A;
        if (cos < .3) continue;
        if (!bahnFrei(d, sx, sy, gx, gy, RS, [ci, si])) continue;
        const vc = Math.sqrt(2 * A_FR * D) * 1.18 + 35, vsn = vc / ((1 + E_CC) * MS / (MS + MC)), vi = vsn / cos;
        const v = Math.sqrt(vi * vi + 2 * A_FR * A);
        if (v > VMAX) continue;
        out.push({u, dx: ax / A, dy: ay / A, v, score: wert(c.t) * (cos * cos) - (A + D) * .008, ziel: ci});
      }
    });
  });
  return out.sort((a, b) => b.score - a.score);
}
function bewerten(d, versenkt, wert) {
  let w = 0;
  versenkt.forEach(i => { const t = d[i].t; w += t === 's' ? -3 : wert(t) > 0 ? 1 + wert(t) * .2 : -1.2; });
  return w;
}
// Gibt {u, dx, dy, v} zurück (Richtung in Brettkoordinaten)
function computer(d, s, stufe, wert) {
  const st = STUFEN[stufe], si = d.findIndex(o => o.t === 's');
  let kand = kandidaten(d, s, wert), wahl = kand[0];
  if (st.sims && kand.length) {
    let bw = -Infinity;
    for (const k of kand.slice(0, st.sims)) {
      let w = 0;
      for (let r = 0; r < 3; r++) {
        const e = kopie(d), [sx, sy] = zuBrett(s, k.u, VB), a = Math.atan2(k.dy, k.dx) + gauss() * .004;
        Object.assign(e[si], {x: sx, y: sy, weg: false, vx: Math.cos(a) * k.v * (1 + gauss() * .02), vy: Math.sin(a) * k.v * (1 + gauss() * .02)});
        w += bewerten(e, simulieren(e), wert);
      }
      if (w > bw) { bw = w; wahl = k; }
    }
  }
  if (!wahl) {
    // Nichts Direktes: kräftig in Richtung des nächsten guten Steins
    let best = null;
    d.forEach((c, ci) => {
      if (c.weg || c.t === 's' || wert(c.t) <= 0) return;
      for (let k = 0; k <= 16; k++) {
        const u = UMIN + (UMAX - UMIN) * k / 16, [sx, sy] = zuBrett(s, u, VB);
        if (!frei(d, sx, sy, RS, si)) continue;
        const ax = c.x - sx, ay = c.y - sy, A = Math.hypot(ax, ay), [, lv] = richtungLokal(s, ax / A, ay / A);
        if (lv > -.12) continue;
        if (!best || A < best.A) best = {u, dx: ax / A, dy: ay / A, v: 330, A};
      }
    });
    wahl = best;
  }
  if (!wahl) {
    for (let k = 0; k <= 20 && !wahl; k++) { const u = UMIN + (UMAX - UMIN) * ((k * 7) % 21) / 20, [sx, sy] = zuBrett(s, u, VB); if (frei(d, sx, sy, RS, si)) { const [dx, dy] = richtungBrett(s, 0, -1); wahl = {u, dx, dy, v: 300}; } }
  }
  if (!wahl) return null;
  const a = Math.atan2(wahl.dy, wahl.dx) + gauss() * st.wink * Math.PI / 180;
  return {u: wahl.u, dx: Math.cos(a), dy: Math.sin(a), v: Math.min(VMAX, wahl.v * (1 + gauss() * st.kraft))};
}

window.Carrom = {F, RC, RS, MC, MS, RP, TASCHEN, VB, UMIN, UMAX, VMAX, VSTOP, DT, A_FR, zuBrett, zuLokal, richtungBrett, richtungLokal,
  aufstellen, kopie, ruhig, schritt, laufen, simulieren, frei, strahl, computer, kandidaten, STUFEN};
})();
