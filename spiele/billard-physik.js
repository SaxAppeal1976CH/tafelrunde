// Billard: Physik und Computerstösse. Tisch 254 × 127 (cm), Kugelradius 2.86. Kugel 0 = weiss, 1–7 volle, 8 schwarz, 9–15 halbe.
(function (W) {
'use strict';
const L = 254, B = 127, R = 2.86, E = 7.4, S = 6.7, DT = 1 / 480, D2 = 4 * R * R;
const TASCHEN = [[-1.6, -1.6, 6.6], [L / 2, -3.6, 5.9], [L + 1.6, -1.6, 6.6], [-1.6, B + 1.6, 6.6], [L / 2, B + 3.6, 5.9], [L + 1.6, B + 1.6, 6.6]];
const KANTEN = [[E, L / 2 - S], [L / 2 + S, L - E]], PFOSTEN = []; [0, B].forEach(y => [E, L / 2 - S, L / 2 + S, L - E].forEach(x => PFOSTEN.push([x, y]))); [0, L].forEach(x => [E, B - E].forEach(y => PFOSTEN.push([x, y])));
const kugel = (n, x, y) => ({n, x, y, vx: 0, vy: 0, weg: false, sy: 0, sx: 0});
function aufstellen() { const K = [kugel(0, L * .25, B / 2)], a = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15], misch = a.filter(n => n !== 8).sort(() => Math.random() - .5); // Dreieck: 8 in der Mitte, hinten aussen eine volle und eine halbe
  let i = 0; const P = []; for (let r = 0; r < 5; r++) for (let k = 0; k <= r; k++) P.push([L * .73 + r * (R * 1.745), B / 2 + (k - r / 2) * (R * 2.02)]); const O = Array(15).fill(0); O[4] = 8; const v = misch.findIndex(n => n < 8); O[10] = misch.splice(v, 1)[0]; const h = misch.findIndex(n => n > 8); O[14] = misch.splice(h, 1)[0]; for (let q = 0; q < 15; q++) if (!O[q]) O[q] = misch[i++]; O.forEach((n, q) => K.push(kugel(n, P[q][0], P[q][1]))); return K.sort((p, q) => p.n - q.n); }
const kopie = K => K.map(k => Object.assign({}, k)), bewegt = K => K.some(k => !k.weg && (k.vx || k.vy));
// Ein Zeitschritt; ev(art, stärke, kugel, andere) meldet Ereignisse
function schritt(K, ev) {
  for (const k of K) { if (k.weg) continue; const v = Math.hypot(k.vx, k.vy); if (v < 1.6) { k.vx = k.vy = 0; k.sy = k.sx = 0; continue; } const n = Math.max(0, v - (17 + v * .34) * DT) / v; k.vx *= n; k.vy *= n; k.x += k.vx * DT; k.y += k.vy * DT; }
  for (let i = 0; i < K.length; i++) { const a = K[i]; if (a.weg) continue; for (let j = i + 1; j < K.length; j++) { const b = K[j]; if (b.weg) continue; const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= D2 || d2 === 0) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ue = (2 * R - d) / 2; a.x -= nx * ue; a.y -= ny * ue; b.x += nx * ue; b.y += ny * ue; const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv <= 0) continue; const p = rv * .97, ax = a.vx, ay = a.vy, av = Math.hypot(ax, ay); a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; if (a.n === 0 && a.sy && av) { a.vx += ax * a.sy * (rv / av); a.vy += ay * a.sy * (rv / av); a.sy = 0; } ev('k', rv, a.n, b.n); } }
  for (const k of K) { if (k.weg) continue;
    if (k.x < 8 || k.x > L - 8 || k.y < 8 || k.y > B - 8) {
      for (const [x, y, r] of TASCHEN) { const dx = k.x - x, dy = k.y - y; if (dx * dx + dy * dy < r * r) { k.weg = true; k.vx = k.vy = 0; ev('t', 0, k.n, TASCHEN.findIndex(t => t[0] === x && t[1] === y)); break; } } if (k.weg) continue;
      const inX = KANTEN.some(([a, b]) => k.x >= a && k.x <= b), inY = k.y >= E && k.y <= B - E; let v = 0;
      if (inX && k.y < R && k.vy < 0) { v = -k.vy; k.y = R; k.vy *= -.79; k.vx = k.vx * .97 + k.sx * v * .5; k.sx *= .5; k.sy *= .3; } else if (inX && k.y > B - R && k.vy > 0) { v = k.vy; k.y = B - R; k.vy *= -.79; k.vx = k.vx * .97 - k.sx * v * .5; k.sx *= .5; k.sy *= .3; }
      if (inY && k.x < R && k.vx < 0) { v = -k.vx; k.x = R; k.vx *= -.79; k.vy = k.vy * .97 - k.sx * v * .5; k.sx *= .5; k.sy *= .3; } else if (inY && k.x > L - R && k.vx > 0) { v = k.vx; k.x = L - R; k.vx *= -.79; k.vy = k.vy * .97 + k.sx * v * .5; k.sx *= .5; k.sy *= .3; }
      for (const [x, y] of PFOSTEN) { const dx = k.x - x, dy = k.y - y, d = Math.hypot(dx, dy); if (d >= R || !d) continue; const nx = dx / d, ny = dy / d; k.x = x + nx * R; k.y = y + ny * R; const q = k.vx * nx + k.vy * ny; if (q < 0) { k.vx -= 1.7 * q * nx; k.vy -= 1.7 * q * ny; v = Math.max(v, -q); } } if (v) ev('b', v, k.n);
      if (k.x < -9 || k.x > L + 9 || k.y < -9 || k.y > B + 9) { k.weg = true; k.vx = k.vy = 0; ev('t', 0, k.n, 0); }
    } }
}
// Stoss: w = Winkel, kraft 0…1, sy −1…1 (Rückzug…Nachlauf), sx −1…1 (Seite)
function stoss(K, w, kraft, sy = 0, sx = 0) { const k = K[0], v = 40 + kraft * 620; k.vx = Math.cos(w) * v; k.vy = Math.sin(w) * v; k.sy = .1 + sy * .42; k.sx = sx * .55; }
function bericht() { return {erste: 0, rein: [], bande: false}; }
function melder(b, extra) { return (a, v, x, y) => { if (a === 'k' && !b.erste) b.erste = x === 0 ? y : y === 0 ? x : 0; else if (a === 't') b.rein.push(x); else if (a === 'b' && b.erste) b.bande = true; if (extra) extra(a, v, x, y); }; }
function rechne(K, w, kraft, sy, sx) { const N = kopie(K), b = bericht(), m = melder(b); stoss(N, w, kraft, sy, sx); let n = 0; do { schritt(N, m); n++; } while (n < 14000 && bewegt(N)); b.K = N; b.n = n; return b; }
const art = n => n === 0 || n === 8 ? null : n < 8 ? 'voll' : 'halb', rest = (K, g) => K.filter(k => !k.weg && art(k.n) === g).length;
// Regeln: liefert {foul, grund, wechsel, sieg (true/false/null), gruppe}
function werten(vor, b, gruppe, anstoss) {
  const eigen = gruppe ? rest(vor, gruppe) : 8, r = {foul: false, grund: '', wechsel: true, sieg: null, gruppe}, acht = b.rein.includes(8), darf8 = gruppe && eigen === 0;
  if (b.rein.includes(0)) { r.foul = true; r.grund = 'Weisse Kugel versenkt'; } else if (!b.erste) { r.foul = true; r.grund = 'Keine Kugel getroffen'; } else if (!anstoss) { if (b.erste === 8 ? !darf8 && gruppe : gruppe && (darf8 || art(b.erste) !== gruppe)) { r.foul = true; r.grund = darf8 ? 'Zuerst muss die Acht getroffen werden' : 'Falsche Kugel zuerst'; } else if (b.erste === 8 && !gruppe) { r.foul = true; r.grund = 'Die Acht zuerst getroffen'; } }
  if (acht && !anstoss) { r.sieg = !!(darf8 && !r.foul); if (!r.sieg) r.grund = darf8 ? r.grund : 'Die Acht fiel zu früh'; return r; }
  const N = b.rein.filter(n => n && n !== 8); if (!gruppe && !anstoss && N.length && !r.foul) r.gruppe = art(N[0]); if (!r.foul && (anstoss ? N.length : N.some(n => art(n) === r.gruppe))) r.wechsel = false; return r;
}
const frei = (K, x0, y0, x1, y1, ohne) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (!l) return true; return !K.some(k => { if (k.weg || ohne.includes(k.n)) return false; const t = ((k.x - x0) * dx + (k.y - y0) * dy) / l; if (t < 0 || t > l) return false; return Math.abs((k.x - x0) * dy - (k.y - y0) * dx) / l < 2 * R * .99; }); };
const ziele = (K, g) => K.filter(k => !k.weg && k.n && (g ? rest(K, g) ? art(k.n) === g : k.n === 8 : k.n !== 8));
function chancen(K, g) { const w = K[0], O = []; ziele(K, g).forEach(z => TASCHEN.forEach(([tx, ty], ti) => { const px = Math.max(1, Math.min(L - 1, tx)), py = Math.max(.6, Math.min(B - .6, ty)), d = Math.hypot(px - z.x, py - z.y), nx = (px - z.x) / d, ny = (py - z.y) / d, gx = z.x - nx * 2 * R, gy = z.y - ny * 2 * R; if (gx < R || gy < R || gx > L - R || gy > B - R) return; const e = Math.hypot(gx - w.x, gy - w.y); if (!e) return; const c = ((gx - w.x) * nx + (gy - w.y) * ny) / e; if (c < .22) return; if (ti % 3 === 1 && Math.abs(ny) < .5) return; if (!frei(K, z.x, z.y, px, py, [0, z.n]) || !frei(K, w.x, w.y, gx, gy, [0, z.n])) return; O.push({w: Math.atan2(gy - w.y, gx - w.x), wert: c * c * 100 / (60 + d) / (100 + e) * 100, d, e, c, n: z.n}); })); return O.sort((a, b) => b.wert - a.wert); }
function note(vor, b, g) { const r = werten(vor, b, g, false); if (r.sieg === true) return 200; if (r.sieg === false) return -200; let p = 0; const G = r.gruppe; b.rein.forEach(n => { if (n && n !== 8) p += art(n) === G ? 12 : -6; }); if (r.foul) p -= 22; if (!r.wechsel) { const c = chancen(b.K, G)[0]; p += c ? Math.min(6, c.wert * 9) : 0; } else { const h = G === 'voll' ? 'halb' : 'voll', c = G ? chancen(b.K, h)[0] : null; p -= c ? Math.min(5, c.wert * 7) : 0; } return p; }
// Computer: Stufe 0–2; liefert {w, kraft, sy}. pause() lässt zwischendurch das Bild atmen
async function cpu(K, g, stufe, pause) {
  const w = K[0], C = chancen(K, g).slice(0, [2, 4, 7][stufe]), V = []; C.forEach(c => { const f = Math.min(1, .16 + (c.d + c.e / 1.2) / 620 / Math.max(.45, c.c)); [f, Math.min(1, f * 1.5)].concat(stufe === 2 ? [Math.min(1, f * 2.1)] : []).forEach(k => (stufe === 2 ? [0, -.8, .8] : [0]).forEach(sy => V.push({w: c.w, kraft: k, sy}))); });
  if (V.length < 4) { ziele(K, g).forEach(z => { const a = Math.atan2(z.y - w.y, z.x - w.x); [-.03, 0, .03].forEach(d => V.push({w: a + d, kraft: .35, sy: 0})); }); for (let i = 0; i < [6, 16, 40][stufe]; i++) V.push({w: Math.random() * Math.PI * 2, kraft: .3 + Math.random() * .5, sy: 0}); }
  let best = null, n = 0; for (const v of V) { const q = note(K, rechne(K, v.w, v.kraft, v.sy, 0), g) + Math.random(); if (!best || q > best.q) best = {q, ...v}; if (++n % 6 === 0 && pause) await pause(); } const f = [.03, .0105, .0028][stufe], z = Math.random() + Math.random() + Math.random() - 1.5; return {w: best.w + z * f, kraft: Math.max(.08, Math.min(1, best.kraft * (1 + (Math.random() - .5) * [.3, .14, .05][stufe]))), sy: best.sy, q: best.q};
}
const platzOk = (K, x, y) => x > R && y > R && x < L - R && y < B - R && !K.some(k => k.n && !k.weg && Math.hypot(k.x - x, k.y - y) < 2 * R + .05);
function cpuLegen(K, g) { let best = null; for (let i = 0; i < 140; i++) { const x = R + 2 + Math.random() * (L - 2 * R - 4), y = R + 2 + Math.random() * (B - 2 * R - 4); if (!platzOk(K, x, y)) continue; const N = kopie(K); N[0].x = x; N[0].y = y; N[0].weg = false; const c = chancen(N, g)[0], q = c ? c.wert : 0; if (!best || q > best.q) best = {q, x, y}; } return best; }
// Ziellinie: erster Treffer in Richtung w
function strahl(K, w) { const k = K[0], dx = Math.cos(w), dy = Math.sin(w); let t = 1e9, z = null; for (const b of K) { if (!b.n || b.weg) continue; const ax = b.x - k.x, ay = b.y - k.y, s = ax * dx + ay * dy; if (s <= 0) continue; const q = ax * ax + ay * ay - s * s; if (q >= D2) continue; const u = s - Math.sqrt(D2 - q); if (u < t && u > -1) { t = u; z = b; } } const tx = dx > 0 ? (L - R - k.x) / dx : dx < 0 ? (R - k.x) / dx : 1e9, ty = dy > 0 ? (B - R - k.y) / dy : dy < 0 ? (R - k.y) / dy : 1e9, tb = Math.min(tx, ty); if (tb < t) { t = tb; z = null; } const x = k.x + dx * t, y = k.y + dy * t; let nx = 0, ny = 0; if (z) { nx = (z.x - x) / (2 * R); ny = (z.y - y) / (2 * R); } return {x, y, z, nx, ny, c: z ? dx * nx + dy * ny : 0}; }
W.Billard = {L, B, R, DT, TASCHEN, KANTEN, E, S, aufstellen, kopie, bewegt, schritt, stoss, bericht, melder, rechne, art, rest, werten, cpu, cpuLegen, platzOk, strahl, chancen, ziele};
})(window);
