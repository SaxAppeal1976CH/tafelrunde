// Burg verteidigen: Karten, Türme, Räuber, Wellen und Rechenkern (ohne Bild). Feld 18 × 11, Längen in Feldern, Zeit in Sekunden.
(function (W) {
'use strict';
const B = 18, H = 11, LEBEN = 20, WELLEN = 20;
const KARTEN = {
  tal: {n: 'Wiesental', weg: [[-1, 2], [4, 2], [4, 7], [8, 7], [8, 3], [13, 3], [13, 8], [16, 8]], baum: [[1, 5], [2, 9], [6, 1], [10, 9], [11, 6], [15, 1], [16, 4], [0, 8], [6, 10], [12, 0]], fels: [[10, 1], [2, 6]], see: [[16, 10], [17, 10], [17, 9], [15, 10]]},
  pass: {n: 'Bergpass', weg: [[-1, 9], [3, 9], [3, 5], [7, 5], [7, 9], [11, 9], [11, 5], [8, 5], [8, 1], [15, 1], [15, 6]], baum: [[1, 7], [5, 7], [13, 9], [17, 9], [0, 1], [5, 1], [17, 0], [13, 4]], fels: [[1, 2], [2, 3], [5, 3], [13, 7], [17, 3], [9, 7], [0, 4], [12, 3]], see: []},
  fluss: {n: 'Flussufer', weg: [[8, -1], [8, 2], [2, 2], [2, 6], [6, 6], [6, 9], [11, 9], [11, 4], [15, 4], [15, 8]], baum: [[0, 0], [4, 0], [0, 8], [4, 8], [9, 7], [13, 1], [17, 2], [13, 6], [17, 6]], fels: [[5, 4], [13, 10], [0, 4]], see: [[11, 0], [11, 1], [11, 2], [10, 1], [12, 1], [12, 2], [12, 0], [3, 10], [2, 10], [2, 9], [1, 10]]}
};
// k Kosten, r Reichweite, s Schaden, t Sekunden je Schuss
const TUERME = {
  bogen: {n: 'Bogenturm', k: 50, r: 2.6, s: 9, t: .62, luft: true, i: 'schnell, trifft auch Raben'},
  schleuder: {n: 'Steinschleuder', k: 90, r: 3.1, s: 24, t: 1.9, fl: .95, i: 'trifft Gruppen am Boden'},
  eis: {n: 'Eisbrunnen', k: 75, r: 2.1, s: 4, t: 1, i: 'bremst alle ringsum'},
  armbrust: {n: 'Armbrust', k: 130, r: 4.3, s: 60, t: 1.7, luft: true, panzer: true, i: 'weit, durchschlägt Schilde'},
  glocke: {n: 'Glockenturm', k: 110, r: 2.1, s: 0, t: 99, i: 'Türme ringsum schiessen schneller'}
};
const GEGNER = {
  raeuber: {n: 'Räuber', hp: 34, v: 1.05, g: 5, l: 1}, laeufer: {n: 'Läufer', hp: 24, v: 1.95, g: 5, l: 1}, schild: {n: 'Schildträger', hp: 72, v: .85, g: 9, l: 1, p: 5},
  rabe: {n: 'Rabe', hp: 36, v: 1.35, g: 7, l: 1, luft: true}, ramme: {n: 'Rammbock', hp: 330, v: .55, g: 26, l: 4, p: 7}, haupt: {n: 'Räuberhauptmann', hp: 1250, v: .6, g: 110, l: 10, p: 4}
};
const STUFE = [{hp: .78, g: 165}, {hp: 1.1, g: 145}, {hp: 1.5, g: 130}];
function polylinie(P) { const L = []; let s = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push({a: P[i - 1], b: P[i], s, l}); s += l; } return {L, lang: s}; }
function punkt(W2, s) { const L = W2.L; let i = 0; while (i < L.length - 1 && s > L[i].s + L[i].l) i++; const q = L[i], u = Math.min(1, (s - q.s) / q.l); return [q.a[0] + (q.b[0] - q.a[0]) * u, q.a[1] + (q.b[1] - q.a[1]) * u, Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0])]; }
function belegt(k) { const K = KARTEN[k], Z = new Set(), w = polylinie(K.weg); for (let s = 0; s <= w.lang; s += .25) { const p = punkt(w, s); Z.add(Math.round(p[0]) + ',' + Math.round(p[1])); } [...K.baum, ...K.fels, ...K.see].forEach(q => Z.add(q.join())); const e = K.weg[K.weg.length - 1]; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) Z.add([e[0] + x, e[1] + y].join()); return Z; }
// Welle w (ab 1): Liste [Art, Zeit]
function welle(w) {
  const L = []; let t = 0; const g = (a, n, ab) => { for (let i = 0; i < n; i++) { L.push([a, t]); t += ab; } t += 1.2; };
  if (w % 10 === 0) { g('schild', 3 + w / 5, .8); L.push(['haupt', t]); t += 2; if (w >= 20) { L.push(['haupt', t + 3]); g('laeufer', 14, .35); } return L; }
  g('raeuber', 5 + Math.floor(w * 1.1), Math.max(.42, .95 - w * .03)); if (w >= 2 && w % 2 === 0) g('laeufer', 3 + Math.floor(w * .8), .45); if (w >= 4 && w % 3 === 1) g('schild', 2 + Math.floor(w * .55), .85); if (w >= 5 && w % 4 === 1) g('rabe', 4 + Math.floor(w * .7), .55); if (w >= 7 && w % 4 === 3) g('ramme', 1 + Math.floor((w - 5) / 5), 2.2); return L;
}
function neu(karte, stufe) { const K = KARTEN[karte], weg = polylinie(K.weg), a = K.weg[0], b = K.weg[K.weg.length - 1]; return {karte, stufe, weg, luft: polylinie([a, b]), zu: belegt(karte), gold: STUFE[stufe].g, leben: LEBEN, welle: 0, T: [], E: [], S: [], warte: [], zeit: 0, pkt: 0, aktiv: false, nr: 0, ende: null}; }
const kosten = t => Math.round(TUERME[t.a].k * [0, .8, 1.4][t.st] / 5) * 5, wert = t => { let g = TUERME[t.a].k; for (let i = 1; i < t.st; i++) g += Math.round(TUERME[t.a].k * [0, .8, 1.4][i] / 5) * 5; return Math.round(g * .7 / 5) * 5; };
const reich = t => TUERME[t.a].r + (t.st - 1) * .32, schaden = t => TUERME[t.a].s * [0, 1, 1.75, 3][t.st], frei = (S, x, y) => x >= 0 && y >= 0 && x < B && y < H && !S.zu.has(x + ',' + y) && !S.T.some(t => t.x === x && t.y === y);
function baue(S, a, x, y) { if (!frei(S, x, y) || S.gold < TUERME[a].k) return null; S.gold -= TUERME[a].k; const t = {a, x, y, st: 1, lad: .2, w: -Math.PI / 2, tempo: 1, puls: 0}; S.T.push(t); glocken(S); return t; }
function ausbau(S, t) { if (t.st > 2 || S.gold < kosten(t)) return false; S.gold -= kosten(t); t.st++; glocken(S); return true; }
function verkaufe(S, t) { S.gold += wert(t); S.T.splice(S.T.indexOf(t), 1); glocken(S); }
function glocken(S) { S.T.forEach(t => { let b = 0; S.T.forEach(g => { if (g.a === 'glocke' && g !== t && Math.hypot(g.x - t.x, g.y - t.y) <= reich(g)) b = Math.max(b, [0, .28, .45, .65][g.st]); }); t.tempo = 1 + b; }); }
function start(S) { if (S.aktiv || S.ende) return; S.welle++; S.aktiv = true; S.zeit = 0; S.warte = welle(S.welle); }
function treffe(S, e, s, panzer, ev) { if (e.tot) return; const z = Math.max(1, s - (panzer ? 0 : GEGNER[e.a].p || 0)); e.hp -= z; e.blitz = .1; if (e.hp <= 0) { e.tot = true; S.gold += GEGNER[e.a].g; S.pkt += Math.round(GEGNER[e.a].hp / 3); ev('tot', e); } }
function schritt(S, dt, ev) {
  if (S.ende) return; S.zeit += dt; while (S.warte.length && S.warte[0][1] <= S.zeit) { const [a] = S.warte.shift(), G = GEGNER[a], hp = G.hp * STUFE[S.stufe].hp * (1 + (S.welle - 1) * .105 + Math.max(0, S.welle - 9) * .06); S.E.push({a, s: 0, hp, max: hp, v: G.v * (G.luft ? Math.min(1, S.luft.lang / 17) : 1), luft: !!G.luft, off: ((S.nr++ * 7) % 5 - 2) * .09, brems: 0, eis: 0, gang: Math.random() * 6}); }
  for (const e of S.E) { if (e.brems > 0) e.brems -= dt; if (e.blitz > 0) e.blitz -= dt; const v = e.v * (e.brems > 0 ? 1 - e.eis : 1); e.s += v * dt; e.gang += v * dt * 6; const w = e.luft ? S.luft : S.weg, p = punkt(w, e.s); e.w = p[2]; e.x = p[0] - Math.sin(p[2]) * e.off; e.y = p[1] + Math.cos(p[2]) * e.off; if (e.s >= w.lang - .6) { e.tot = true; S.leben = Math.max(0, S.leben - GEGNER[e.a].l); ev('durch', e); } }
  for (const t of S.T) { if (t.puls > 0) t.puls -= dt; t.lad -= dt * t.tempo; if (t.lad > 0 || t.a === 'glocke') continue; const D = TUERME[t.a], r = reich(t), Z = S.E.filter(e => !e.tot && (!e.luft || D.luft || t.a === 'eis') && Math.hypot(e.x - t.x, e.y - t.y) <= r); if (!Z.length) continue; t.lad = D.t; t.puls = .18;
    if (t.a === 'eis') { Z.forEach(e => { e.brems = 1.5; e.eis = Math.max(e.brems > 0 ? 0 : 0, [0, .38, .48, .58][t.st]); treffe(S, e, schaden(t), true, ev); }); ev('eis', t); continue; }
    const z = Z.reduce((a, b) => (b.luft ? b.s / S.luft.lang : b.s / S.weg.lang) > (a.luft ? a.s / S.luft.lang : a.s / S.weg.lang) ? b : a); t.w = Math.atan2(z.y - t.y, z.x - t.x); S.S.push({a: t.a, x: t.x, y: t.y, x0: t.x, y0: t.y, z, zx: z.x, zy: z.y, s: schaden(t), panzer: D.panzer, fl: D.fl ? D.fl + (t.st - 1) * .15 : 0, v: t.a === 'schleuder' ? 6 : t.a === 'armbrust' ? 17 : 11, u: 0, d: Math.hypot(z.x - t.x, z.y - t.y)}); ev('schuss', t); }
  for (const q of S.S) { if (!q.fl && !q.z.tot) { q.zx = q.z.x; q.zy = q.z.y; } const dx = q.zx - q.x, dy = q.zy - q.y, d = Math.hypot(dx, dy), l = q.v * dt; q.u += l; if (d <= l) { q.weg = true; if (q.fl) { S.E.forEach(e => { if (!e.tot && !e.luft) { const a = Math.hypot(e.x - q.zx, e.y - q.zy); if (a < q.fl) treffe(S, e, q.s * (a < q.fl * .5 ? 1 : .6), false, ev); } }); ev('einschlag', q); } else treffe(S, q.z, q.s, q.panzer, ev); } else { q.x += dx / d * l; q.y += dy / d * l; } }
  S.S = S.S.filter(q => !q.weg); S.E = S.E.filter(e => !e.tot); if (S.leben <= 0) { S.ende = 'verloren'; S.aktiv = false; ev('ende', null); } else if (S.aktiv && !S.warte.length && !S.E.length) { S.aktiv = false; S.S = []; const b = 14 + S.welle * 3; S.gold += b; S.pkt += 40 + S.welle * 10; if (S.welle >= WELLEN) { S.ende = 'gewonnen'; S.pkt += S.leben * 50; } ev(S.ende ? 'ende' : 'welle', b); }
}
W.Burg = {B, H, LEBEN, WELLEN, KARTEN, TUERME, GEGNER, neu, welle, punkt, polylinie, frei, baue, ausbau, verkaufe, kosten, wert, reich, schaden, start, schritt, glocken};
})(window);
