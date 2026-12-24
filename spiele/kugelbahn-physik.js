// Kugelbahn: Physik. Feld 110 × 100, y nach unten. Alles sind Strecken mit Dicke, Stifte und Zonen; fester Zeitschritt = immer gleiches Ergebnis.
(function (W) {
'use strict';
const BR = 110, HO = 100, R = 2.2, DK = .9, DT = 1 / 240, G = 85;
const TEILE = {brett: {n: 'Brett', l: 26}, kurz: {n: 'Kurzes Brett', l: 14}, bogen: {n: 'Bogen', l: 24}, feder: {n: 'Federbrett', l: 14}};
const rad = a => a * Math.PI / 180;
// Strecken eines Teils: [x1, y1, x2, y2, feder]
function strecken([typ, x, y, a]) {
  const c = Math.cos(rad(a)), s = Math.sin(rad(a)), d = (u, v) => [x + u * c - v * s, y + u * s + v * c]; if (typ !== 'bogen') { const l = TEILE[typ].l / 2; return [[...d(-l, 0), ...d(l, 0), typ === 'feder' ? 1 : 0]]; }
  const O = [], n = 9, r = 15; let p = null; for (let i = 0; i <= n; i++) { const w = rad(35 + i * 110 / n), q = d(Math.cos(w) * r, Math.sin(w) * r - 10.6); if (p) O.push([...p, ...q, 0]); p = q; } return O;
}
const becher = ([x, y]) => [[x - 6.5, y - 9, x - 5, y, 0], [x - 5, y, x + 5, y, 0], [x + 5, y, x + 6.5, y - 9, 0]];
function welt(st, T) { const S = []; (st.w || []).forEach(w => S.push([w[0], w[1], w[2], w[3], 0])); (T || []).forEach(t => S.push(...strecken(t))); S.push(...becher(st.z)); return {S, st, k: {x: st.s[0], y: st.s[1], vx: st.s[2] || 0, vy: 0, w: 0}, t: 0, ruhe: 0, tp: 0, sterne: (st.st || []).map(() => false)}; }
// liefert null, 'ziel', 'raus' oder 'liegt'
function schritt(V, ev) {
  const k = V.k, st = V.st; let ax = 0, ay = G; for (const f of st.f || []) if (Math.abs(k.x - f[0]) < f[2] / 2 && Math.abs(k.y - f[1]) < f[3] / 2) { ax += f[4]; ay += f[5]; }
  k.vx += ax * DT; k.vy += ay * DT; const v = Math.sqrt(k.vx * k.vx + k.vy * k.vy); if (v > 130) { k.vx *= 130 / v; k.vy *= 130 / v; } k.x += k.vx * DT; k.y += k.vy * DT; V.t += DT; let boden = false;
  for (const [x1, y1, x2, y2, fe] of V.S) { const dx = x2 - x1, dy = y2 - y1, u = Math.max(0, Math.min(1, ((k.x - x1) * dx + (k.y - y1) * dy) / (dx * dx + dy * dy))), nx = k.x - x1 - u * dx, ny = k.y - y1 - u * dy, d2 = nx * nx + ny * ny, m = R + DK; if (d2 >= m * m || d2 === 0) continue; const d = Math.sqrt(d2), a = nx / d, b = ny / d; k.x += a * (m - d); k.y += b * (m - d); const vn = k.vx * a + k.vy * b; if (vn < 0) { if (fe) { const z = Math.max(58, -vn * .95); k.vx += (z - vn) * a; k.vy += (z - vn) * b; ev && ev('feder', z); } else { const e = -vn > 9 ? .34 : 0; k.vx -= (1 + e) * vn * a; k.vy -= (1 + e) * vn * b; if (-vn > 9) ev && ev('stoss', -vn); } const tx = -b, ty = a, vt = k.vx * tx + k.vy * ty; k.w = vt / R; k.vx -= vt * .0006 * tx; k.vy -= vt * .0006 * ty; } boden = true; }
  for (const [x, y, r] of st.n || []) { const nx = k.x - x, ny = k.y - y, d = Math.sqrt(nx * nx + ny * ny), m = R + r; if (d >= m || !d) continue; const a = nx / d, b = ny / d; k.x = x + a * m; k.y = y + b * m; const vn = k.vx * a + k.vy * b; if (vn < 0) { k.vx -= 1.55 * vn * a; k.vy -= 1.55 * vn * b; if (-vn > 9) ev && ev('stoss', -vn); } }
  if (V.tp > 0) V.tp -= DT; else for (const [x1, y1, x2, y2] of st.t || []) if ((k.x - x1) ** 2 + (k.y - y1) ** 2 < 14) { k.x = x2; k.y = y2; V.tp = .5; ev && ev('tunnel', 0); break; }
  (st.st || []).forEach(([x, y], i) => { if (!V.sterne[i] && (k.x - x) ** 2 + (k.y - y) ** 2 < 26) { V.sterne[i] = true; ev && ev('stern', i); } });
  if (Math.abs(k.x - st.z[0]) < 5 && k.y > st.z[1] - 5.5 && k.y < st.z[1] + 1) return 'ziel'; if (k.y > HO + 8 || k.x < -8 || k.x > BR + 8) return 'raus'; V.ruhe = Math.abs(k.vx) + Math.abs(k.vy) < 3 && boden ? V.ruhe + DT : 0; return V.ruhe > .9 || V.t > 25 ? 'liegt' : null;
}
function lauf(st, T, spur) { const V = welt(st, T); let e = null, n = 0; while (!e) { e = schritt(V); if (spur && n % 4 === 0) spur.push([V.k.x, V.k.y, V.t]); n++; } return {e, t: V.t, sterne: V.sterne.filter(Boolean).length, k: V.k}; }
W.Bahn = {BR, HO, R, DK, DT, TEILE, strecken, becher, welt, schritt, lauf};
})(window);
