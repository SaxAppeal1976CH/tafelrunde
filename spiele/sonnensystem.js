// Wissen · Sonnensystem: Ablauf, Kamera, Zeit, Tafeln (Steckbriefe, Kalender, Himmel heute, Geburtstag).
(function () {
'use strict';
const H = window.Himmel, D = window.SonnenWissen, K = D.K, T = window.Tafel, ton = T ? T.ton : {knopf() {}, wisch() {}, tipp() {}, fehler() {}};
const $ = (s, w = document) => w.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const cv = $('#all'), G = window.SonnenBild(cv), body = document.body, tafel = $('#tafel'), innen = $('#tafel .inhalt'), marken = $('#marken'), kopf = $('#kopf');
if (!G) { body.classList.remove('laden'); $('#kopf nav').remove(); innen.innerHTML = '<h2>Geht hier leider nicht</h2><p>Dieses Gerät kann keine 3D-Grafik (WebGL 2) zeigen.</p>'; tafel.classList.add('offen'); window.__ready = true; return; }
const store = {get(k, d) { try { const v = JSON.parse(localStorage.getItem('tafelrunde.sonne.' + k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('tafelrunde.sonne.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } }};
const PL = H.NAMEN, GR = {sonne: 2.6, merkur: .3, venus: .47, erde: .5, mars: .37, jupiter: 1.5, saturn: 1.22, uranus: .86, neptun: .83, mond: .137};
const LOOK = {
  sonne: {art: 3}, merkur: {relief: 1.1, satt: .9, ton: [1.22, 1.12, 1.02]}, venus: {art: 2, satt: .85, ton: [1.06, .98, .88], luft: [1, .83, .5], luftS: .7, hoehe: .016, platt: 0},
  erde: {art: 1, satt: 1.05, luft: [.30, .56, 1], luftS: 1.3, hoehe: .0125, platt: .00335}, mond: {relief: 1.5, satt: .5, ton: [1.05, 1.02, .98]}, mars: {relief: .6, satt: .84, ton: [.90, .90, .86], luft: [1, .62, .42], luftS: .42, hoehe: .016, platt: .0059},
  jupiter: {art: 2, satt: 1.18, ton: [1.08, .98, .86], luft: [1, .82, .62], luftS: .18, hoehe: .008, platt: .0649}, saturn: {art: 2, satt: 1.12, ton: [1.06, .97, .82], luft: [1, .88, .62], luftS: .15, hoehe: .007, platt: .098, ring: 2},
  uranus: {art: 2, satt: 1.2, ton: [.66, .76, .80], luft: [.6, .95, 1], luftS: .36, hoehe: .011, platt: .0229, ring: 1}, neptun: {art: 2, satt: .74, ton: [1.15, 1.2, 1.12], luft: [.45, .65, 1], luftS: .42, hoehe: .013, platt: .0171}
};
const FARBE = {merkur: [.72, .66, .6], venus: [1, .82, .5], erde: [.42, .72, 1], mars: [1, .5, .32], jupiter: [.95, .72, .5], saturn: [.95, .84, .56], uranus: [.55, .92, .95], neptun: [.42, .58, 1], mond: [.8, .8, .85], sonne: [1, .78, .4]};
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t, mixv = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const plus = (a, b) => a.map((x, i) => x + b[i]), minus = (a, b) => a.map((x, i) => x - b[i]), mal = (a, s) => a.map(x => x * s), {eins, kreuz, len} = G;
const K0 = .42, G0 = 1.7; // Stauchung der Abstände und Vergrösserung in der Übersicht
const reiz = x => x.toLocaleString('de-CH').replace('.', ',').replace(/[’']/g, '\u202F');
const dauerText = l => { const s = Math.round(l), m = Math.round(l / 60); return l < 2 ? l.toFixed(1).replace('.', ',') + ' Sekunden' : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${Math.floor(m / 60)} h ${m % 60} min`; };

// ---------- Zustand ----------
const jetzt = () => H.tage(Date.now());
const TEMPO = [[1 / 86400, 'Echtzeit'], [1 / 24, '1 Stunde'], [1, '1 Tag'], [7, '1 Woche'], [30.4375, '1 Monat'], [365.25, '1 Jahr']];
const Z = {d: jetzt(), stufe: 2, pause: false, dreh: jetzt(), sprung: null, mondD: 0};
const V = {ziel: 'sonne', fokus: null, dist: 300, gier: -1.9, nick: 1.25, k: K0, gr: G0, ox: 0, oy: 0, flug: null, ruhe: 0, mitte: [0, 0, 0], schwung: 0, szene: null, geo: 0, kreis: 1, nahD: 0};
const AN = Object.assign({milch: true, bahnen: true, namen: true, echt: false, steine: true}, store.get('ansicht', {})); AN.echt = false;
const FOV = .52; let milchS = AN.milch ? 1 : 0, kiste = {}, zeitS = 0, EREIGNISSE = null, offen = null;

// ---------- Orte im Bild ----------
const karte = (p, k) => { const r = len(p); return mal(p, 55 * Math.pow(r / 30.07, k) / r); };
// Beim Heranzoomen schrumpfen die übrigen Körper, sonst hängen sie riesig im Hintergrund
const FX = {}; const radius = n => GR[n] * V.gr * (FX[n] == null ? 1 : FX[n]);
const nahSzene = s => s && (s.sofi || s.mofi || s.achse || s.regen || s.apophis || s.art === 'supermond');
function groessen(dt) { const f = V.fokus || (nahSzene(V.szene) ? 'erde' : null), e = f === 'erde' || f === 'mond'; for (const n in GR) { const s = V.szene, z = !f ? (n === 'sonne' && s && s.sf ? s.sf : n === 'sonne' && V.k < .7 ? .8 : s && s.geo && GEO[n] || 1) : n === f || (e && (n === 'erde' || n === 'mond')) ? 1 : n === 'sonne' ? .3 : s ? .0005 : f === 'sonne' ? .13 : .02; FX[n] = FX[n] == null ? z : FX[n] + (z - FX[n]) * Math.min(1, dt * 2.6); } }
const GEO = {merkur: 1.25, mars: 1.15, jupiter: .72, saturn: .62, uranus: .0005, neptun: .0005};
// Himmelskreis: Die Richtungen von der Erde aus stimmen genau, nur die Abstände sind zusammengedrückt
const geoR = n => V.kreis * (.15 + .75 * Math.log(1 + n / .3) / 3.63), geoE = () => ease(V.geo);
const geoF = () => innerWidth < 640 ? 1.2 : 1.1;
const geoGr = () => V.kreis / 46 * (innerWidth < 640 ? 3.5 : 2.4);
const g0 = () => hochkant() ? 2.15 : G0;
const mondFern = () => V.szene && V.szene.mond || 3.4 / Math.pow(Math.max(1, V.gr), 1.2);
function orte() {
  const o = {sonne: [0, 0, 0]}; kiste.helio = {sonne: [0, 0, 0]};
  for (const p of PL) { const v = H.planet(p, Z.d); kiste.helio[p] = v; o[p] = karte(v, V.k); }
  if (V.geo > 0) { const g = geoE(), E = kiste.helio.erde; for (const p of ['sonne', ...PL]) if (p !== 'erde') { const r = minus(kiste.helio[p], E), n = len(r); o[p] = mixv(o[p], plus(o.erde, mal(r, geoR(n) / n)), g); } }
  const s = V.szene, R = radius('erde');
  if (s && s.sofi) { const q = H.schatten(Z.d); kiste.schatten = q; o.mond = plus(o.erde, mal(minus(q.c, mal(q.n, s.mond)), R)); }
  else if (s && s.mofi) { const q = H.erdschatten(Z.d); kiste.schatten = q; o.mond = plus(o.erde, mal(plus(q.c, mal(q.n, s.mond)), R)); }
  else o.mond = plus(o.erde, mal(eins(H.mond(Z.mondD || Z.d).v), R * mondFern()));
  o.mitte = plus(mal(o.erde, .52), mal(o.mond, .48)); kiste.ort = o; return o;
}
// Abstand, bei dem ein Kreis mit Radius r ganz im freien Bildteil liegt
function passt(r, nick) { const t = Math.tan(FOV / 2), f = frei(); return Math.max(r / (t * f.h), r / (t * f.w)) * 1.0 + r * Math.cos(nick) * .55; }
function frei() { const W = innerWidth, Hh = innerHeight, a = tafel.classList.contains('offen') || body.classList.contains('tafel'); if (!a) return {w: W / Hh * .94, h: .9, ox: 0, oy: hochkant() ? .13 : V.fokus || V.szene ? 0 : .27};
  const q = hochkant(), r = tafel.getBoundingClientRect(), tw = tafel.offsetWidth + 20, th = hochkant() ? Hh - tafel.offsetTop : tafel.offsetHeight + 10; const oben = kopf.offsetHeight - 4; return q ? {w: W / Hh * .94, h: (1 - (th + oben) / Hh) * .96, ox: 0, oy: (th - oben) / Hh} : {w: (W - tw) / Hh * .92, h: .86, ox: -tw / W, oy: 0}; }
const hochkant = () => (innerWidth <= 1000 || innerHeight > innerWidth) && !(innerHeight <= 520 && innerWidth > innerHeight);
const uNick = () => hochkant() ? .95 : .41;
const ueberDist = () => { const t = Math.tan(FOV / 2), f = frei(), n = uNick(), r = 57, b = r / (t * f.w); return Math.max(Math.sqrt(b * b + Math.pow(r * Math.cos(n), 2)), hochkant() ? passt(48, n) : 0); };
// Flug zu einer neuen Ansicht
function fliege(z, dauer = 2.1) { V.flug = {t: 0, dauer, von: {ziel: V.ziel, mitte: V.mitte.slice(), dist: V.dist, gier: V.gier, nick: V.nick, k: V.k, gr: V.gr}, nach: Object.assign({ziel: V.ziel, gier: V.gier, nick: V.nick, k: AN.echt ? 1 : K0, gr: AN.echt ? .11 : 1}, z)}; V.ziel = V.flug.nach.ziel; V.schwung = 0;
  let dg = V.flug.nach.gier - V.gier; dg -= Math.round(dg / 6.28318) * 6.28318; V.flug.nach.gier = V.gier + dg; }
const sonnenwinkel = p => { const v = H.planet(p === 'mond' ? 'erde' : p, Z.sprung ? Z.sprung.nach : Z.d); return Math.atan2(-v[1], -v[0]); };
const seite = p => { if (!['merkur', 'venus', 'jupiter'].includes(p)) return .82; const g = sonnenwinkel(p) + Math.PI, wert = a => { const l = g + a; return Math.max(-Math.sin(l), Math.sin(l) * .94) - Math.abs(Math.abs(a) - .82) * .2 + (a > 0 ? .05 : 0); }; return [.82, -.82, 1.05, -1.05, .62, -.62].reduce((x, y) => wert(y) > wert(x) ? y : x); };
function zuPlanet(p) {
  const gs = seite(p);
  if (V.fokus !== p) { kiste.mz = 0; kiste.mw = 0; } if (V.fokus !== p && D.MONDE[p]) { const g = sonnenwinkel(p) + gs, n = p === 'saturn' ? .30 : p === 'uranus' ? .12 : .16, b = [Math.cos(n) * Math.cos(g), Math.cos(n) * Math.sin(g), Math.sin(n)], q = a => a.reduce((s, x, i) => s + x * b[i], 0); kiste.mw = Math.atan2(q(P0(p)[1]), q(P0(p)[0])); }
  if (p === 'mond') { const m = H.mond(Z.d); } V.szene = null; V.fokus = p; offen = null; leisteZeigen(); planetTafel(p);
  const f = frei(), R = GR[p] * (AN.echt ? .11 : 1), ext = p === 'saturn' ? 2.05 : p === 'sonne' ? 1.5 : p === 'uranus' ? (hochkant() ? 2.3 : 2.12) : 1.34, d = R * ext / (Math.tan(FOV / 2) * Math.min(f.w, f.h)) * 1.02;
  V.nahD = d; fliege({ziel: p, dist: Math.max(d, R * 3), gier: p === 'sonne' ? V.gier : sonnenwinkel(p) + gs, nick: p === 'saturn' ? .30 : p === 'uranus' ? .12 : .16}, V.dist / d > 5 ? 2.7 : 2.2);
  G.scharf(p); if (p === 'erde') { G.scharf('erde_nacht'); G.scharf('erde_wolken'); } if (p === 'mond' || p === 'jupiter' || p === 'mars') G.scharf('mond');
}
function zurUebersicht(dauer) { V.fokus = null; V.szene = null; leisteZeigen(); tafelZu(true); uebersicht({}, dauer || 2.2); }
function uebersicht(z, dauer) { fliege(Object.assign({ziel: 'sonne', dist: ueberDist(), nick: uNick(), gr: AN.echt ? .11 : g0()}, z), dauer); }
function springe(d, dauer, danach) { Z.zone = null; Z.sprung = {von: Z.d, nach: klemm(d, -73000, 45000), t: 0, dauer: dauer == null ? klemm(.8 + Math.log10(1 + Math.abs(d - Z.d)) * .75, .8, 3.8) : dauer, danach}; }

// ---------- Szenen für besondere Stellungen ----------
function szene(e) {
  const a = e.art, s = {art: a, e}, R = GR.erde, sw = d => { const v = H.planet('erde', d); return Math.atan2(-v[1], -v[0]); }, w = sw(e.d); V.fokus = null; let z;
  const nah = (f, g, n, o = {}) => { const fr = frei(); return Object.assign({ziel: 'erde', k: K0, gr: 1, dist: R * f / (Math.tan(FOV / 2) * Math.min(fr.w, fr.h)), gier: w + g, nick: n}, o); };
  // Rahmen in AE um die Erde, echte Abstände: Linien von der Erde stimmen dann genau
  const gross = (f, n = 1.02) => { const F = f * 55 / 30.07; s.kreis = F * 1.0; s.sf = f > 8 ? .26 : .42; return {ziel: 'erde', k: 1, gr: F / 46 * (f > 8 ? 1.5 : 2.6), dist: passt(F * 1.1, n), gier: w + Math.PI, nick: n}; };
  // Blick von oben auf den Himmelskreis um die Erde
  const geo = n => { const F = 22.3; s.geo = true; s.kreis = V.kreis = F; s.sf = .42; return {ziel: 'erde', k: 1, gr: geoGr(), dist: passt(F * geoF(), n), gier: w + Math.PI, nick: n}; };
  if (a === 'sonnenfinsternis') { s.sofi = true; s.mond = 3.6; z = nah(2.35, 1.02, .26, {ziel: 'mitte'}); }
  else if (a === 'mondfinsternis') { s.mofi = true; s.mond = 4.2; z = nah(2.7, 2.1, .30, {ziel: 'mitte'}); }
  else if (a === 'jahreszeit') { s.achse = true; z = nah(1.55, (e.q % 2 ? Math.PI / 2 : Math.PI / 2 - .25) * (e.q === 1 ? 1 : 1), .04); }
  else if (a === 'supermond') { s.mond = 3.0; s.weg = true; z = nah(2.9, .75, .25); }
  else if (a === 'schnuppen') { s.regen = true; z = nah(1.62, -2.15, .24); }
  else if (a === 'apophis') { s.apophis = true; z = nah(6.3, .8, .62); }
  else if (a === 'halley') { s.halley = true; const n = .62; z = {ziel: 'sonne', k: K0, gr: 1.25, dist: passt(24, n), nick: n, gier: .61}; }
  else if (a === 'sonnennah' || a === 'sonnenfern') { s.strecke = true; z = gross(1.35, .9); z.ziel = 'sonne'; s.kreis = 0; }
  else if (a === 'venus' || a === 'transit') { s.zu = [e.p || 'venus', 'sonne']; s.nur = ['merkur', 'venus', 'erde']; z = gross(1.9, .95); }
  else if (a === 'opposition') { s.zu = [e.p]; s.gegen = true; s.nur = PL.slice(0, PL.indexOf(e.p) + 1); z = gross(Math.max(2.75, e.ae + 2.05)); }
  else if (a === 'begegnung') { s.zu = [e.p, e.q]; z = geo(1.1); }
  else if (a === 'parade') { s.zu = H.HELLE.slice(); z = geo(1.15); }
  else if (a === 'tag') { z = {ziel: 'sonne', gr: g0(), dist: passt(48, .85), nick: .85}; }
  V.szene = s; return z;
}
// Jahreszeiten am Nachmittag zeigen, dann liegt die Schweiz im Bild
const zeitVon = e => { const g = besterBlick(e); if (g) return g.t; if (e.art !== 'jahreszeit' && e.art !== 'schnuppen') return e.d; const t = dat(e.d); if (e.art === 'schnuppen') t.setHours(4, 0, 0, 0); else t.setHours(15, 20, 0, 0); return H.tage(t.getTime()); };
function zeigeEreignis(e) {
  ereignisTafel(e); const z = szene(e); Z.pause = true; pauseZeigen(); springe(zeitVon(e)); leisteZeigen(); fliege(z, Math.max(2.2, Z.sprung.dauer));
  if (z.ziel !== 'sonne' && z.k === K0) { G.scharf('erde'); G.scharf('erde_nacht'); G.scharf('erde_wolken'); G.scharf('mond'); }
}

// ---------- Beschriftung ----------
const MK = new Map(), spaeter = []; let belegt = [];
const ueberMarke = (ax, ay, bx, by) => { for (let t = .12; t < .97; t += .07) { const x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (belegt.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3])) return true; } return false; };
const strecke = (ax, ay, bx, by, o) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = klemm(((o.x - ax) * dx + (o.y - ay) * dy) / l, 0, 1); return Math.hypot(ax + dx * t - o.x, ay + dy * t - o.y); };
// schneidet die Strecke A–B das Rechteck r?
function quer(A, B, r) { if (!(A.w > 0 && B.w > 0)) return false; let t0 = 0, t1 = 1; const dx = B.x - A.x, dy = B.y - A.y; for (const [p, q] of [[-dx, A.x - r[0]], [dx, r[2] - A.x], [-dy, A.y - r[1]], [dy, r[3] - A.y]]) { if (p === 0) { if (q < 0) return false; } else { const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } } return true; }
function marke(id, text, p, art = '', versatz = 0, aus = false, gern = -1) {
  let m = MK.get(id); if (!m) { m = {e: document.createElement('div')}; marken.appendChild(m.e); MK.set(id, m); }
  if (m.text !== text) { m.e.textContent = text; m.text = text; m.b = 0; } const kl = 'marke ' + art; if (m.kl !== kl) { m.e.className = kl; m.kl = kl; m.b = 0; m.aufAn = false; }
  if (!m.b) { m.b = m.e.offsetWidth; m.h = m.e.offsetHeight; }
  const tol = /gross|tier/.test(art) ? 50 : -8, istTier = art.startsWith('tier'), eig = aus && (kiste.orte || []).find(o => o.n === id), fremd = o => o !== eig && !(eig && eig.teil && eig.teil.has(o.n)); let nah = 1;
  let x = p.x - m.b / 2, y = p.y + versatz; let da = p.w > 0 && p.x > -tol && p.x < G.S.W + tol && p.y > -tol && p.y < G.S.H + tol;
  if (da) { const P = [[x, y]], sx = id.startsWith('m:') ? .86 : .7, sy = id.startsWith('m:') ? .62 : .5; if (p.mehr) { P[0] = [p.x + p.dx * (m.b / 2 + 3) - m.b / 2, p.y + p.dy * (m.h / 2 + 2) - m.h / 2]; for (const q of p.mehr) P.push([q.x + q.dx * (m.b / 2 + 3) - m.b / 2, q.y + q.dy * (m.h / 2 + 2) - m.h / 2]); } if (aus) P.push([x, p.y - versatz - m.h], [p.x + versatz + 2, p.y - m.h / 2], [p.x - versatz - m.b - 2, p.y - m.h / 2], [p.x - versatz * sx - m.b, p.y + versatz * sy], [p.x + versatz * sx, p.y + versatz * sy], [p.x - versatz * sx - m.b, p.y - versatz * sy - m.h], [p.x + versatz * sx, p.y - versatz * sy - m.h]); nah = p.mehr ? 1 : P.length; if (eig) for (const r of [24, 44, 68, 96, 128]) for (let i = 0; i < 16; i++) { const c = Math.cos(i * Math.PI / 8), s = Math.sin(i * Math.PI / 8), R = versatz + r; P.push([p.x + c * R + (c - 1) * m.b / 2, p.y + s * R + (s - 1) * m.h / 2]); }
    da = false; let notP = null; const ab = (r, o) => Math.hypot(Math.max(r[0] + 3 - o.x, 0, o.x - r[2] + 3), Math.max(r[1] + 1 - o.y, 0, o.y - r[3] + 1)) - o.r, alt = m.lage == null ? -1 : m.lage, bn = p.bahn || eig && eig.bahn, LI = istTier ? [] : kiste.linien || [], trifft = P.map(([a, b], j) => { const r = [a - 1, b + 2, a + m.b + 1, b + m.h - 2]; if (p.punkte && p.punkte.some(o => ab([a, b, a + m.b, b + m.h], o) < 0)) return 8; if (p.ring) { const u = klemm(a, 6, Math.max(6, G.S.W - m.b - 6)); if (p.ring.some(l => quer(l[0], l[1], [u - 1, b + 1, u + m.b + 1, b + m.h - 1]))) return 5.5; } if (id.startsWith('m:')) { const e = [a - 3, b - 1, a + m.b + 3, b + m.h + 1]; if ((kiste.monde || []).some(o => o.n !== id && ab(e, o) < 6)) return 2; if (kiste.scheibe && ab(e, kiste.scheibe) < 3) return 1; } if (j < nah && bn) for (let k = 1; k < bn.length; k++) if (quer(bn[k - 1], bn[k], r)) return true; if (j < nah || LI.length < 90) for (const l of LI) if (quer(l[0], l[1], r)) return LI.length < 90 && eig ? 6 : true; return false; }), BL = eig && !istTier && kiste.bahnL ? kiste.bahnL.filter(l => { const w = m.b + versatz + 20; return Math.max(l[0].x, l[1].x) > p.x - w && Math.min(l[0].x, l[1].x) < p.x + w && Math.max(l[0].y, l[1].y) > p.y - w && Math.min(l[0].y, l[1].y) < p.y + w; }) : [], frisch = bildNr - (m.wahl || -99) > 70, weich = P.map(([a, b], j) => { if (j >= nah || !BL.length) return 0; const r = [a - 1, b + 3, a + m.b + 1, b + m.h - 3]; let n = 0, k = 0; for (const l of BL) if (l[2] !== id && quer(l[0], l[1], r)) { n++; if (l[2] === 'ring') k = 1; } return k ? 112 : Math.min(2, n) * (j === alt && !frisch ? .4 : 4); }), rang = j => trifft[j] * 20 + weich[j] + (p.mehr ? j - (j === alt ? 1.5 : 0) : j === gern ? -2 : j === alt ? (j < nah ? -1 : 50) : j < nah ? j : j + 100);
    for (const i of P.map((_, j) => j).sort((a, b) => rang(a) - rang(b))) { const u = klemm(P[i][0], 6, Math.max(6, G.S.W - m.b - 6)), v = P[i][1], r = [u - 3, v - 1, u + m.b + 3, v + m.h + 1]; if (id.startsWith('m:') && Math.abs(u - P[i][0]) > 3) continue; if (belegt.some(q => !(q[4] === 'erde' && (id === 'ch' || id === 'aqn')) && r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) continue; if (eig && i < nah) { const e0 = ab(r, eig); if (kiste.orte.some(o => fremd(o) && ab(r, o) < e0 - .5)) continue; }
      if (eig && i >= nah) { const qx = klemm(p.x, u - 2, u + m.b + 2), qy = klemm(p.y, v + 3, v + m.h - 3); if (ueberMarke(p.x, p.y, qx, qy)) continue; if (kiste.orte.some(o => fremd(o) && (strecke(p.x, p.y, qx, qy, o) < o.r + 5 || ab(r, o) < 4))) { const kr = kiste.orte.filter(o => fremd(o) && strecke(p.x, p.y, qx, qy, o) < o.r + 5); if (!kiste.orte.some(o => fremd(o) && ab(r, o) < 2) && kr.every(o => o.r < 12) && (!notP || kr.length < notP[4])) notP = [i, u, v, r, kr.length]; continue; } } belegt.push(r); m.r = r; m.auf = !istTier && (weich[i] > 0 || !!trifft[i]); x = u; y = v; m.lage = i; if (frisch) m.wahl = bildNr; da = true; break; }
    if (!da && notP) { belegt.push(notP[3]); x = notP[1]; y = notP[2]; m.lage = notP[0]; da = true; } }
  if (!!m.auf !== !!m.aufAn) { m.aufAn = !!m.auf; m.e.classList.toggle('auf', m.aufAn); }
  if (da) m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; m.e.style.opacity = da ? 1 : 0; m.n = bildNr;
  const l = da && eig && m.lage >= nah; if (l && !m.l) { m.l = document.createElement('div'); m.l.className = 'zeig'; marken.appendChild(m.l); } if (m.l) { m.l.style.opacity = l ? 1 : 0; if (l) { const dx = klemm(p.x, x - 2, x + m.b + 2) - p.x, dy = klemm(p.y, y + 3, y + m.h - 3) - p.y, n = Math.hypot(dx, dy) || 1, a = eig.r + 2; m.l.style.width = Math.max(0, n - a - 2).toFixed(1) + 'px'; m.l.style.transform = `translate(${(p.x + dx / n * a).toFixed(1)}px,${(p.y + dy / n * a).toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`; } }
}
let bildNr = 0;
// Flächen der Bedienung: dort keine Namen
const BEDIEN = ['#tafel', '#zeit .datum', '#zeit .steuer', '#leiste', '#kopf .titel', '#kopf nav'].map(x => document.querySelector(x));
function sperren() { return BEDIEN.filter(e => e && (e !== tafel || tafel.classList.contains('offen')) && getComputedStyle(e.closest('#zeit,#leiste,#kopf') || e).opacity > .05).map(e => { const r = e.getBoundingClientRect(); return e.classList.contains('datum') ? [r.left - 12, r.top - 12, r.right + 14, r.bottom + 2] : [r.left - 4, r.top - 2, r.right + 4, r.bottom + 2]; }).filter(r => r[2] - r[0] > 12); }
// liegt ein Punkt hinter Tafel, Datum oder Knöpfen?
const verdeckt = p => (kiste.sperr || []).some(r => p.x > r[0] && p.x < r[2] && p.y > r[1] && p.y < r[3]);
function lochVon(p) { const o = kiste.liste.find(x => x.n === p); if (!o || o.w <= o.R) return null; const q = G.aufBild(o.C), m = G.gl.drawingBufferWidth / G.S.W, F = G.S.H / 2 / G.S.tan, n = o.w * o.w - o.R * o.R, r = o.R * F / Math.sqrt(n); if (!(q.w > 0 && r > 2)) return null;
  const dx = q.x - (G.S.ox * .5 + .5) * G.S.W, dy = q.y - (.5 - G.S.oy * .5) * G.S.H, l = Math.hypot(dx, dy) || 1e-6, L = l / F * o.w, a = o.R * Math.sqrt(Math.max(1e-9, n + L * L)) / n * F, v = L * o.R * o.R / (o.w * n) * F, ux = dx / l, uy = dy / l;
  return {p: [(q.x + ux * v) * m, (G.S.H - q.y - uy * v) * m, r * m], e: [ux, -uy, r / a]}; }

// ---------- Zeichnen ----------
const BAHN = {}, BAHNP = {}; let bahnD = 1e9;
function bahnen() { if (Math.abs(Z.d - bahnD) < 3000) return; bahnD = Z.d; for (const p of PL) { BAHNP[p] = H.bahn(p, Z.d, 720); BAHN[p] = G.linie(BAHNP[p], BAHN[p]); } }
// Bahnstück beim Planeten in Bildpunkten
function bahnStueck(p) { const L = BAHNP[p]; if (!L || !AN.bahnen || V.geo > .4) return null; const n = L.length - 1, i0 = Math.round(H.phase(p, Z.d) * n), R = []; for (let j = -20; j <= 20; j++) { const q = G.aufBild(minus(karte(L[((i0 + j) % n + n) % n], V.k), V.mitte)); R.push(q); } return R; }
const HAL = [17.834, .96714, 162.26, 0, 0, 58.42]; let halley = null; // a, e, i, (L, Perihel), Knoten; Argument 111.33
function halleyOrt(d) { const P = 27509, t0 = 22489.2, M = (d - t0) / P * 2 * Math.PI, el = [HAL[0], HAL[1], HAL[2], 0, HAL[5] + 111.33, HAL[5]]; return H.ausElementen(el, H.kepler(M, HAL[1])); }
const DYN = {}; const dyn = (n, pkt) => (DYN[n] = G.linie(pkt, DYN[n]));
const kreisP = (c, r, n = 128, a0 = 0, a1 = 360) => Array.from({length: n + 1}, (_, i) => { const w = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r, c[2]]; });
let vorherD = null;
function malen(dt) {
  G.groesse(); bahnen(); zeitS += dt; const O = orte(), M = V.mitte, S = G.S, rel = p => minus(p, M), s = V.szene, nahErde = nahSzene(s);
  const zb = k => ({k: V.k, mitte: M, zeit: zeitS, breit: k || 1.1});
  G.kamera(V.dist, V.gier, V.nick, FOV, V.ox, V.oy); milchS += ((AN.milch ? 1 : 0) - milchS) * Math.min(1, dt * 3); kiste.tief = (kiste.tief || 0) + ((V.fokus || nahErde ? 1 : 0) - (kiste.tief || 0)) * Math.min(1, dt * 1.8); G.anfang(milchS, kiste.tief, kiste.mehr = (kiste.mehr || 0) + ((V.fokus ? 1 : 0) - (kiste.mehr || 0)) * Math.min(1, dt * 1.8));
  const sonneC = rel(O.sonne), Rs = radius('sonne'), fern = len(minus(sonneC, S.auge)); G.korona(sonneC, Rs, zeitS, V.fokus === 'sonne' ? .62 : V.fokus ? 1.3 : 1.7);
  // Körper von hinten nach vorne
  const L = [], dazu = (n, C, R, x) => L.push(Object.assign({n, C, R, w: len(minus(C, S.auge))}, x));
  for (const n of ['sonne', ...PL]) if (!(s && s.nur && n !== 'sonne' && !s.nur.includes(n)) && !((nahErde && n !== 'sonne' && n !== 'erde' || s && s.geo && GEO[n] < .01) && radius(n) < .01)) dazu(n, rel(O[n]), radius(n), Object.assign({name: n, achsen: H.achsen(n, Z.dreh)}, LOOK[n]));
  const mondSicht = (V.k < .7 || V.fokus === 'erde' || V.fokus === 'mond' || nahErde) && !(s && (s.apophis || s.achse || s.regen)); if (mondSicht) dazu('mond', rel(O.mond), s && (s.sofi || s.mofi) ? radius('erde') * .2725 : radius('mond'), Object.assign({name: 'mond', achsen: H.achsen('mond', Z.mondD || Z.d)}, LOOK.mond));
  const ML = V.fokus && D.MONDE[V.fokus]; if (ML) { const P = H.achsen(V.fokus, Z.dreh), R = radius(V.fokus); ML.forEach((m, i) => { const w = kiste.mz / m[3] * 6.28318 + (m[5] || 0) + (kiste.mw || 0), ri = plus(mal(P0(V.fokus)[0], Math.cos(w)), mal(P0(V.fokus)[1], Math.sin(w))), x = mal(ri, -1);
    // Alle diese Monde zeigen ihrem Planeten immer dieselbe Seite
    const mc = plus(rel(O[V.fokus]), mal(ri, R * m[1])); dazu('m:' + m[0], mc, R * m[2] * 1.5 * klemm(Math.pow(len(minus(mc, S.auge)) / len(minus(rel(O[V.fokus]), S.auge)), .6), .6, 1.5), Object.assign({name: '', art: 4, mond: m[4], achsen: [x, kreuz(P[2], x), P[2]], platt: V.fokus === 'mars' ? .24 : 0, text: m[0]}, m[4] === 5 ? {luft: [1, .66, .30], luftS: .8, hoehe: .030} : {})); }); }
  L.sort((a, b) => b.w - a.w); kiste.liste = L;
  const vorher = V.fokus && V.fokus !== 'sonne'; if (vorher) bahnenMalen(O, rel, s, ML, nahErde); if (s) lichtMalen(s, O, rel);
  for (const o of L) {
    const px = o.R * S.H / 2 / S.tan / o.w; o.px = px; if (o.n.startsWith('m:') && px < .3) continue; o.sonne = o.n === 'sonne' ? [1, 0, 0] : eins(minus(sonneC, o.C)); if (o.n === 'erde') o.wolke = (Z.dreh * .02) % 1;
    if (s && s.sofi) { const q = kiste.schatten; if (o.n === 'erde' || o.n === 'mond') o.sonne = mal(q.n, -1); if (o.n === 'erde' && q) o.schatten = {c: q.c, n: q.n, r: .065}; }
    if (s && s.mofi) { const q = kiste.schatten; if (o.n === 'erde' || o.n === 'mond') o.sonne = mal(q.n, -1); if (o.n === 'mond') o.schatten = {c: mal(q.c, -1 / .2725), n: q.n, r: q.kern / .2725, blut: q.halb / .2725}; }
    o.grund = .006 + .20 * klemm((40 - px) / 30, 0, 1) * (V.fokus || nahErde ? .4 : 1); if (s && s.regen && o.n === 'erde') { o.grund = .035; o.glut = .16; } if (o.n === 'sonne') o.relief = V.fokus === 'sonne' ? 0 : klemm((84 - px) / 24, 0, 1); if (px > .4) G.koerper(o, zeitS);
    if (px < 5 && o.n !== 'mond' && !o.n.startsWith('m:') && o.n !== 'sonne') G.punkt(plus(o.C, mal(eins(minus(S.auge, o.C)), o.R * 1.1)), o.w * S.tan * 2 / S.H * klemm(9 - px, 4, 9), mal(FARBE[o.n], .85 - px * .1));
  }
  if (AN.steine && !s && !V.fokus) G.brocken(V.k, M, Z.d / 365.25, .55); else if (AN.steine && s && s.halley) G.brocken(V.k, M, Z.d / 365.25, .3);
  if (!vorher) bahnenMalen(O, rel, s, ML, nahErde);
  namenMalen(dt, L, s, O, rel, nahErde);
}
// Bahnen: beim Planeten hinter allen Körpern, sonst laufen sie quer darüber
function bahnenMalen(O, rel, s, ML, nahErde) {
  const g1 = 1 - geoE(), zb = k => ({k: V.k, mitte: V.mitte, zeit: zeitS, breit: k || 1.1});
  if (AN.bahnen && !nahErde && g1 > .02) for (const p of PL) { if (p === 'erde' && V.fokus === 'mond' || s && s.nur && !s.nur.includes(p)) continue; const f = FARBE[p], f2 = V.fokus ? (p === V.fokus ? .20 : V.fokus === 'sonne' ? .12 : .022) : s ? .34 : .46; G.zieh(BAHN[p], Object.assign(zb(V.fokus ? 1 : 1.5), {farbe: [f[0], f[1], f[2], f2 * g1], phase: H.phase(p, Z.d), spur: V.fokus ? 0 : 5.5, loch: lochVon(p)})); }
  // Mondbahnen in der Nahansicht
  if (AN.bahnen && ML) { const A = P0(V.fokus), R = radius(V.fokus), c = rel(O[V.fokus]); ML.forEach((m, i) => G.zieh(dyn('mb' + i, Array.from({length: 97}, (_, j) => { const w = j / 96 * 6.28318; return plus(c, plus(mal(A[0], Math.cos(w) * R * m[1]), mal(A[1], Math.sin(w) * R * m[1]))); })), {roh: true, farbe: [.8, .74, .6, .16], breit: 1})); }
  if (AN.bahnen && V.fokus === 'erde') { const R = radius('erde') * 3.4, pk = Array.from({length: 97}, (_, j) => plus(rel(O.erde), mal(eins(H.mond(Z.d + (j / 96 - .5) * 27.3).v), R))); G.zieh(dyn('mb0', pk), {roh: true, farbe: [.8, .8, .9, .2], breit: 1}); }
}
function namenMalen(dt, L, s, O, rel, nahErde) {
  if ((kiste.sperrT = (kiste.sperrT || 0) - dt) <= 0) { kiste.sperrT = .3; kiste.sperr = sperren(); } belegt = kiste.sperr.slice(); bildNr++;
  const weit2 = !nahErde && !V.fokus, SO = L.find(x => x.n === 'sonne'), so = SO && G.aufBild(SO.C), echt = AN.echt && !s && !V.fokus;
  if (AN.namen && weit2 && SO && SO.px >= 27) marke('sonne', K.sonne.n, so, 'drin', -12);
  // Namen
  // Platz der Planetenscheiben freihalten
  const mit = weit2 || V.fokus === 'sonne'; kiste.orte = []; if (mit) for (const o of L) if (o.n !== 'mond' && !o.n.startsWith('m:')) { const p = G.aufBild(o.C), r = Math.max(o.px * .8, 3), rx = o.n === 'saturn' ? r * 2.1 : r; belegt.push([p.x - rx, p.y - r, p.x + rx, p.y + r]); kiste.orte.push({n: o.n, x: p.x, y: p.y, r: Math.max(o.px, 4) * (o.n === 'saturn' ? 1.7 : 1), bahn: o.n === 'sonne' ? null : bahnStueck(o.n)}); }
  if (nahErde) for (const o of L) if (o.n === 'erde' || o.n === 'mond') { const p = G.aufBild(o.C), r = o.px + 3; if (o.n === 'mond') kiste.mondPx = o.px; belegt.push([p.x - r, p.y - r, p.x + r, p.y + r, o.n]); }
  kiste.bahnL = null; if (weit2 && AN.bahnen && V.geo < .4 && AN.namen) { kiste.bahnL = []; for (const p of PL) if (BAHNP[p] && !(s && s.nur && !s.nur.includes(p))) { const Q = []; for (let i = 0; i <= 720; i += 8) Q.push(G.aufBild(minus(karte(BAHNP[p][i % 720], V.k), V.mitte))); for (let i = 1; i < Q.length; i++) kiste.bahnL.push([Q[i - 1], Q[i], p]); } }
  kiste.linien = []; if (s) szeneMalen(s, O, rel);
  // echte Abstände: Die vier inneren Planeten stehen fast aufeinander, darum ein gemeinsamer Name
  const eng = echt && so ? ['merkur', 'venus', 'erde', 'mars'].filter(n => { const o = L.find(x => x.n === n), p = o && G.aufBild(o.C); return p && Math.hypot(p.x - so.x, p.y - so.y) < 58; }) : [];
  if (AN.namen && eng.length > 1) marke('eng', eng.map(n => K[n].n).join(' · '), so, '', 34);
  const FK = V.fokus && L.find(x => x.n === V.fokus), fp = FK && G.aufBild(FK.C);
  // wo es eng ist, zuerst beschriften
  const REIH = ['sonne', 'erde', 'mars', 'jupiter', 'saturn', 'venus', 'merkur', 'uranus', 'neptun'], gedr = n => { const a = kiste.orte.find(o => o.n === n); return a ? kiste.orte.filter(o => o !== a && Math.hypot(o.x - a.x, o.y - a.y) < 46).length : 0; };
  // Planeten, die fast aufeinander stehen: ein gemeinsamer Name in Reihenfolge
  const kl = weit2 && !echt ? kiste.orte.filter(o => o.n !== 'sonne' && K[o.n]) : [], grp = kl.map((_, i) => i), wurzel = i => grp[i] === i ? i : (grp[i] = wurzel(grp[i])), haufen = new Map(), imHaufen = new Set();
  kl.forEach((x, i) => kl.forEach((y, j) => { if (i < j && Math.hypot(x.x - y.x, x.y - y.y) < 10) grp[wurzel(i)] = wurzel(j); }));
  kl.forEach((x, i) => { const w = wurzel(i); if (!haufen.has(w)) haufen.set(w, []); haufen.get(w).push(x); });
  if (AN.namen) for (const h of haufen.values()) if (h.length > 1) { h.sort((x, y) => x.x - y.x); h.forEach(o => imHaufen.add(o.n)); const cx = h.reduce((q, o) => q + o.x, 0) / h.length, cy = h.reduce((q, o) => q + o.y, 0) / h.length, rr = Math.max(...h.map(o => Math.hypot(o.x - cx, o.y - cy) + o.r)), id = 'hf:' + h.map(o => o.n).join(); kiste.orte.push({n: id, x: cx, y: cy, r: rr, teil: new Set(h.map(o => o.n))}); marke(id, h.map(o => K[o.n].n).join(V.geo > .4 && G.S.W < 640 ? '\n' : ' · '), {x: cx, y: cy, w: 1}, '', rr + 7, true); }
  if (AN.namen) for (const n of weit2 ? REIH.slice().sort((x, y) => gedr(y) - gedr(x)) : REIH) {
    const o = L.find(x => x.n === n); if (!o || V.fokus === n || imHaufen.has(n) || (eng.length > 1 && eng.includes(n)) || (n === 'sonne' && weit2 && (o.px >= 27 || (!s && !echt))) || (nahErde && n !== 'erde') || (V.fokus && o.w > V.dist * 40 && n !== 'sonne')) continue; if (nahErde && s.achse) continue;
    const p = G.aufBild(o.C); if (verdeckt(p) || fp && Math.hypot(p.x - fp.x, p.y - fp.y) < FK.px * (V.fokus === 'saturn' ? 2.2 : 1) + (V.fokus === 'sonne' ? 3 : 62)) continue; const dx = so ? p.x - so.x : 0, gern = n === 'sonne' ? (echt ? 1 : 0) : weit2 && so && ['merkur', 'venus', 'erde', 'mars'].includes(n) && !(s && s.geo && n === 'erde') ? (Math.abs(dx) > SO.px * .6 ? (dx > 0 ? 2 : 3) : p.y < so.y ? 1 : 0) : -1;
    marke(n, K[n].n, p, V.fokus ? 'klein' : '', Math.max(o.px, 4) * (n === 'saturn' ? (weit2 ? 1.7 : 1.25) : 1) + 7, mit, gern);
  }
  // Sternbild-Namen zuletzt: Planeten-Namen gehen vor
  for (const f of spaeter.splice(0)) f();
  const ring = V.fokus === 'uranus' && FK ? Array.from({length: 49}, (_, j) => { const A = P0('uranus'), q = j / 48 * 6.28318; return G.aufBild(plus(FK.C, plus(mal(A[0], Math.cos(q) * FK.R * 2), mal(A[1], Math.sin(q) * FK.R * 2)))); }) : null;
  kiste.monde = L.filter(o => o.n.startsWith('m:') && o.px > .8).map(o => { const p = G.aufBild(o.C); return {n: o.n, x: p.x, y: p.y, r: o.px}; }); kiste.scheibe = fp ? {x: fp.x, y: fp.y, r: FK.px} : null;
  for (const o of L) if (o.n.startsWith('m:') && o.px > .8) { const p = G.aufBild(o.C); if (!verdeckt(p) && !(fp && o.w > FK.w && Math.hypot(p.x - fp.x, p.y - fp.y) < FK.px + 4)) marke(o.n, o.text, Object.assign(p, {bahn: ring}), 'klein', o.px + 5, true); } else if (o.n === 'mond' && V.fokus !== 'mond' && (V.fokus === 'erde' || nahErde && !s.achse && !s.regen && !s.apophis)) marke('mond', 'Mond', G.aufBild(o.C), '', o.px + 7);
  for (const [id, m] of MK) if (m.n !== bildNr) { m.e.remove(); if (m.l) m.l.remove(); MK.delete(id); }
}
const P0cache = {}; function P0(p) { if (!P0cache[p]) { const z = H.pol(p), x = eins(kreuz([0, 1, 0], z)); P0cache[p] = [x, kreuz(z, x)]; } return P0cache[p]; }
const QF = () => kiste.schatten;
function lichtMalen(s, O, rel) {
  if (!(s.sofi || s.mofi)) return; const E = rel(O.erde), R = radius('erde'), q = QF(), hell = a => [1, .84, .56, a], anz = (x, b) => plus(E, mal(q.n, R * x));
  if (s.sofi) { const M = rel(O.mond), Z2 = plus(E, mal(q.c, R)); G.band(anz(-9), anz(5.5), R * 2.3, R * 2.1, hell(.27), hell(0), 0); G.band(E, anz(5.5), R, R * .6, [1, 1, 1, .85], [1, 1, 1, .8], 1, true); G.band(M, Z2, R * .2725, R * .56, [1, 1, 1, .5], [1, 1, 1, .25], .6, true); G.band(M, Z2, R * .2725, R * .06, [1, 1, 1, .97], [1, 1, 1, .9], 1, true); }
  else { G.band(anz(-7), anz(9), R * 2.6, R * 2.6, hell(.24), hell(.16), 0); G.band(E, anz(9), R, R * 2.0, [1, 1, 1, .5], [1, 1, 1, .4], .5, true); G.band(E, anz(9), R, R * .42, [1, 1, 1, .96], [1, 1, 1, .8], 1, true); G.band(E, anz(9), R * .96, R * .4, [.9, .22, .12, .10], [.9, .22, .12, .03], .15); }
}
// Sonnenstrahlen mit Pfeilspitze; l zeigt zur Sonne
function strahlen(E, R, l, liste) {
  const f = [1, .75, .35, .8], px = G.aufBild(E).px * R, pf = Math.max(.12, 8 / px), br = px < 130 ? 1.2 : 2; liste.forEach(([h, a, b], i) => { const z = plus(E, plus(mal(l, R * b), [0, 0, h * R])); G.zieh(dyn('so' + i, [plus(E, plus(mal(l, R * a), [0, 0, h * R])), z]), {roh: true, farbe: f, breit: br, strich: Math.max(2, (a - b) * px / (px < 130 ? 34 : 92)), zeit: zeitS});
    for (const v of [-1, 1]) G.zieh(dyn('sp' + i + v, [plus(z, plus(mal(l, R * pf), [0, 0, v * R * pf * .5])), z]), {roh: true, farbe: f, breit: br + .2}); });
}
// Punkt auf der Erdkugel
function aufErde(E, R, br, lg) { const A = H.achsen('erde', Z.dreh), b = br * Math.PI / 180, l = lg * Math.PI / 180, n = plus(plus(mal(A[0], Math.cos(b) * Math.cos(l)), mal(A[1], Math.cos(b) * Math.sin(l))), mal(A[2], Math.sin(b))); return {p: plus(E, mal(n, R * 1.01)), vorn: n.reduce((x, y, i) => x + y * eins(minus(G.S.auge, E))[i], 0)}; }
function szeneMalen(s, O, rel) {
  const E = rel(O.erde), So = rel(O.sonne), gold = a => [1, .82, .5, a], R = radius('erde');
  if (s.kreis) { // Tierkreis um die Erde
    const r = s.kreis, EP = G.aufBild(E), TR = new Set((s.zu || []).map(p => { const v = minus(O[p], O.erde), l = (Math.atan2(v[1], v[0]) * 180 / Math.PI + 360) % 360; return H.BILDER.findIndex(([w], i) => ((l - w) % 360 + 360) % 360 < ((H.BILDER[(i + 1) % 13][0] - w) % 360 + 360) % 360); })); G.zieh(dyn('t1', kreisP(E, r, 180)), {roh: true, farbe: gold(.5), breit: 1.4}); G.zieh(dyn('t2', kreisP(E, r * 1.09, 180)), {roh: true, farbe: gold(.22), breit: 1});
    const RI = []; for (const x of [r, r * 1.09]) { const q = kreisP(E, x, 72).map(c => G.aufBild(c)); for (let i = 1; i < q.length; i++) RI.push([q[i - 1], q[i], 'ring']); } kiste.bahnL = (kiste.bahnL || []).concat(RI);
    const ZP = (s.zu || []).map(p => { const v = eins(minus(O[p], O.erde)), l = (Math.atan2(v[1], v[0]) * 180 / Math.PI + 360) % 360, q = G.aufBild(plus(E, mal(v, r))); return {x: q.x, y: q.y, i: H.BILDER.findIndex(([w], i) => ((l - w) % 360 + 360) % 360 < ((H.BILDER[(i + 1) % 13][0] - w) % 360 + 360) % 360)}; });
    H.BILDER.forEach(([w, n], i) => { const q = H.BILDER[(i + 1) % 13][0], b = ((q - w) % 360 + 360) % 360, a = w * Math.PI / 180, m = (w + b / 2) * Math.PI / 180; G.zieh(dyn('tk' + i, [plus(E, [Math.cos(a) * r, Math.sin(a) * r, 0]), plus(E, [Math.cos(a) * r * 1.09, Math.sin(a) * r * 1.09, 0])]), {roh: true, farbe: gold(.5), breit: 1.2});
      if (AN.namen) { const ort = (k, rr) => { const x = (w + b * k) * Math.PI / 180, q = G.aufBild(plus(E, [Math.cos(x) * r * rr, Math.sin(x) * r * rr, 0])), n2 = Math.hypot(q.x - EP.x, q.y - EP.y) || 1; q.dx = (q.x - EP.x) / n2; q.dy = (q.y - EP.y) / n2; return q; }, pz = ort(.5, 1.11); pz.mehr = [[.35, 1.11], [.65, 1.11], [.2, 1.11], [.8, 1.11], [.5, 1.2], [.3, 1.2], [.7, 1.2], [.5, 1.3], [.2, 1.3], [.8, 1.3], [1.15, 1.18], [-.15, 1.18], [1.4, 1.24], [-.4, 1.24], [1.8, 1.24], [-.8, 1.24]].map(q => ort(...q)); for (const k of [.5, .3, .7]) { const q = ort(k, .97); q.dx = -q.dx; q.dy = -q.dy; pz.mehr.push(q); } pz.punkte = ZP.map(o => ({x: o.x, y: o.y, r: o.i === i ? 5 : G.S.W < 640 ? 22 : 46})); pz.ring = RI; const mach = () => marke('z' + n, G.S.W < 640 ? n.replace('Schlangenträger', 'Schlangen-\nträger') : n, pz, TR.has(i) ? 'tier ziel' : 'tier'); if (TR.has(i)) mach(); else spaeter.push(mach); } });
    for (const p of s.zu || []) { const v = eins(minus(O[p], O.erde)), f = FARBE[p]; kiste.linien.push([EP, G.aufBild(plus(E, mal(v, s.gegen || p !== 'sonne' ? r : len(minus(O[p], O.erde)))))]); G.zieh(dyn('l' + p, [E, plus(E, mal(v, s.gegen || p !== 'sonne' ? r : len(minus(O[p], O.erde))))]), {roh: true, farbe: [f[0], f[1], f[2], s.geo && s.zu.length > 2 ? .42 : .62], breit: innerWidth < 640 ? 1.4 : 2}); if (p !== 'sonne') G.punkt(plus(E, mal(v, r)), r * .045, mal(f, .9)); }
    if (s.gegen) kiste.linien.push([EP, G.aufBild(So)]); if (s.gegen) G.zieh(dyn('lg', [E, So]), {roh: true, farbe: gold(.8), breit: 2.2, strich: 14, zeit: 0});
  }
  if (s.strecke) { G.zieh(dyn('st', [So, E]), {roh: true, farbe: gold(.9), breit: 2.2}); marke('km', reiz(Math.round(len(kiste.helio.erde) * 149.5978707 * 10) / 10) + ' Mio. km', G.aufBild(mal(plus(So, E), .5)), 'gross', 8); }
  if (s.achse) { const z = H.pol('erde'); G.zieh(dyn('a1', [plus(E, mal(z, -R * 1.42)), plus(E, mal(z, R * 1.42))]), {roh: true, farbe: gold(1), breit: 2.4}); marke('np', 'Nordpol', G.aufBild(plus(E, mal(z, R * 1.5))), 'gross', -22);
    const A = H.achsen('erde', 0), k = Array.from({length: 97}, (_, j) => { const w = j / 96 * 6.28318; return plus(E, plus(mal(A[0], Math.cos(w) * R * 1.004), mal(A[1], Math.sin(w) * R * 1.004))); }); G.zieh(dyn('aq', k), {roh: true, farbe: gold(.7), breit: 1.6}); { const v = eins(minus(G.S.auge, E)), sx = v.reduce((q, y, i) => q + y * A[0][i], 0), sy = v.reduce((q, y, i) => q + y * A[1][i], 0), w = Math.atan2(sy, sx) + .75; marke('aqn', 'Äquator', G.aufBild(plus(E, plus(mal(A[0], Math.cos(w) * R * 1.004), mal(A[1], Math.sin(w) * R * 1.004)))), 'klein', 7, true); }
    const l = eins(minus(So, E)); strahlen(E, R, l, [-2, -1, 0, 1, 2].map(i => [i * .42, 2.6, 1.18])); marke('sl', 'Sonnenlicht', G.aufBild(plus(E, plus(mal(l, R * 2), [0, 0, R * 1.12]))), 'gross', -10); const c = aufErde(E, R, 46.9, 8.2); if (c.vorn > .16) { G.punkt(c.p, R * .05, [1, .25, .2]); marke('ch', 'Schweiz', G.aufBild(c.p), 'gross', 9, true); } }
  if (s.sofi) { const l = mal(QF().n, -1), m = s.mond; strahlen(E, R, l, [[-1, m + 1.5, 1.25], [-.55, m + 1.5, 1.2], [0, m + 1.5, m + .42], [.55, m + 1.5, 1.2], [1, m + 1.5, 1.25]]); marke('sl', 'Sonnenlicht', G.aufBild(plus(E, plus(mal(l, R * (m + .55)), [0, 0, R * 1.0]))), 'gross', -36); }
  if (s.mofi) { const l = mal(QF().n, -1), n = QF().n; strahlen(E, R, l, [-2, -1, 0, 1, 2].map(i => [i * .42, 3.1, 1.62 - Math.abs(i) * .09])); marke('sl', 'Sonnenlicht', G.aufBild(plus(E, plus(mal(l, R * 1.9), [0, 0, R * 1.12]))), 'gross', -10); marke('sch', 'Schatten der Erde', G.aufBild(plus(E, plus(mal(n, R * 2.5), [0, 0, R * .55]))), 'klein', -8); }
  if (s.weg) { const v = eins(minus(O.mond, O.erde)); G.zieh(dyn('wg', [plus(E, mal(v, R * 1.07)), plus(E, mal(v, R * (s.mond - .33)))]), {roh: true, farbe: gold(.9), breit: 2, strich: 12}); marke('wg', reiz(Math.round(s.e.km)) + ' km', G.aufBild(plus(E, mal(v, R * s.mond))), 'gross', -((kiste.mondPx || 20) + 34)); }
  if (s.regen) { const w = H.planet('erde', Z.d), RQ = Math.PI / 180, er = s.e, v = er && er.ra != null ? mal(eins(H.eklip([Math.cos(er.de * RQ) * Math.cos(er.ra * 15 * RQ), Math.cos(er.de * RQ) * Math.sin(er.ra * 15 * RQ), Math.sin(er.de * RQ)])), -1) : eins([w[1], -w[0], .25]), a = eins(kreuz(v, [0, 0, 1])), b = kreuz(a, v), nm = MK.get('erde'), weg = q => verdeckt(q) || nm && nm.r && q.x > nm.r[0] - 8 && q.x < nm.r[2] + 8 && q.y > nm.r[1] - 6 && q.y < nm.r[3] + 6, zf = (n, k) => ((Math.sin(n * k + 1.7) * 43758.5453) % 1 + 1) % 1;
    // v: Flugrichtung der Körnchen, weg vom Ausstrahlungspunkt am Himmel
    for (let i = 0; i < 78; i++) { const nah = i < 52, x = zf(i, 12.9898), q = zf(i, 39.425), T = zeitS * (nah ? .10 + .09 * x : .07 + .05 * x) + zf(i, 78.233) * 9, m = Math.floor(T), t = T - m, x2 = zf(i * 7 + m, 5.133), y2 = zf(i * 3 + m, 9.417);
      if (nah) { if (t > .42) continue; const u = t / .42, k = Math.min(1, u * 1.6), ro = Math.sqrt(.04 + .96 * x2) * 1.034, ph = y2 * 6.28318, C = plus(E, plus(mal(a, Math.cos(ph) * ro * R), mal(b, Math.sin(ph) * ro * R))), s0 = -Math.sqrt(Math.max(0, 1.034 * 1.034 - ro * ro)) - (1 - k) * (.12 + .2 * q), al = (u < .62 ? Math.min(1, u * 5) : 1 - (u - .62) / .38) * (.45 + .55 * q) * klemm((1.062 - Math.hypot(ro, s0)) / .022, 0, 1), p = plus(C, mal(v, R * s0)), e2 = plus(C, mal(v, R * (s0 - (.10 + .42 * q * q) * k)));
        if (al > .02 && !weg(G.aufBild(p)) && !weg(G.aufBild(e2))) { const f = i % 5 ? [1, .92, .74] : [.72, 1, .82], w2 = R * (.0055 + .0065 * q); G.band(p, e2, w2, w2 * .15, [...f, al], [.45, .80, 1, 0], 0); G.punkt(p, w2 * (3 + 3 * k), mal(f, al)); } }
      else { const p = plus(E, plus(plus(mal(a, (x2 - .5) * 4.6 * R), mal(b, (y2 - .5) * 3.8 * R)), mal(v, (-3 + t * 2.1) * R))), al = .30 * Math.sin(t * Math.PI), e2 = plus(p, mal(v, -R * .16)); if (!weg(G.aufBild(p)) && !weg(G.aufBild(e2))) { const w2 = R * .005; G.band(p, e2, w2, w2 * .2, [.7, .84, 1, al], [.7, .84, 1, 0], 0); G.punkt(p, w2 * 2.4, mal([.74, .86, 1], al)); } } } }
  if (s.apophis) { const v = eins([.3, -1, .12]), a = eins(kreuz(v, [0, 0, 1])), p0 = plus(E, mal(a, R * 5.96)), q = t => { const b = t * t * .05; return plus(p0, plus(mal(v, t * R), mal(a, -b * R))); }; const W = Array.from({length: 57}, (_, i) => q((i - 28) * .32)), fa = i => gold(.95 * Math.pow(Math.max(0, 1 - Math.pow((i - 28) / 28, 2)), 1.2)); for (let i = 0; i < 56; i++) G.band(W[i], W[i + 1], R * .026, R * .026, fa(i), fa(i + 1), 0);
    const A = H.achsen('erde', 0), k = Array.from({length: 121}, (_, j) => { const w = j / 120 * 6.28318; return plus(E, plus(mal(A[0], Math.cos(w) * R * 6.62), mal(A[1], Math.sin(w) * R * 6.62))); }); G.zieh(dyn('sat', k), {roh: true, farbe: [.55, .78, 1, .55], breit: 1.5, strich: 90, zeit: 0}); const pk = k.map(c => G.aufBild(c)), bot = pk.reduce((a, c) => c.y > a.y ? c : a), xs = pk.map(c => c.x), ys = pk.map(c => c.y), aa = (Math.max(...xs) - Math.min(...xs)) / 2, bb = (Math.max(...ys) - Math.min(...ys)) / 2, ms = MK.get('sat') || {}, qq = Math.min(.97, ((ms.b || 230) / 2 + 12) / aa), u = {x: bot.x, y: bot.y - bb * (1 - Math.sqrt(1 - qq * qq)) - 8, w: 1}; if (bot.w > 0 && !verdeckt({x: u.x, y: u.y - 8})) marke('sat', 'Fernseh-Satelliten, 36\u202F000 km hoch', u, 'klein', -(ms.h || 14));
    if (s.t0 == null) s.t0 = zeitS; const t = -7.5 * (1 - ease(klemm((zeitS - s.t0 - 1.5) / 5.5, 0, 1))), p = q(t); G.punkt(p, R * (.17 + .025 * Math.sin(zeitS * 2.4)), [1, .9, .7]); { const Q = [...W.map(c => G.aufBild(c)), {w: 0}, ...pk]; marke('ap', 'Apophis', Object.assign(G.aufBild(p), {bahn: Q}), 'gross', 12, true); } { const q0 = G.aufBild(plus(E, mal(a, R))), q1 = G.aufBild(p0); marke('ap2', '32\u202F000 km', Object.assign(G.aufBild(plus(E, mal(a, R * 3.4))), {bahn: [q0, q1]}), 'klein', 8, true); } G.zieh(dyn('ap2', [plus(E, mal(a, R)), p0]), {roh: true, farbe: gold(.4), breit: 1.2, strich: 12}); }
  if (s.halley) { if (!halley) halley = G.linie(Array.from({length: 721}, (_, i) => H.ausElementen([HAL[0], HAL[1], HAL[2], 0, HAL[5] + 111.33, HAL[5]], i / 720 * 6.28318))); G.zieh(halley, {k: V.k, mitte: V.mitte, farbe: [.6, .9, 1, .8], breit: 1.8, loch: (q => q && Object.assign(q, {p: [q.p[0], q.p[1], q.p[2] * 1.42]}))(lochVon('saturn'))}); { const L = kiste.halP || (kiste.halP = Array.from({length: 73}, (_, i) => H.ausElementen([HAL[0], HAL[1], HAL[2], 0, HAL[5] + 111.33, HAL[5]], i / 72 * 6.28318))), Q = L.map(v => G.aufBild(rel(karte(v, V.k)))); for (let i = 1; i < Q.length; i++) kiste.linien.push([Q[i - 1], Q[i]]); }
    const h = halleyOrt(Z.d), p = rel(karte(h, V.k)), l = eins(minus(p, So)); const hv = eins(minus(rel(karte(halleyOrt(Z.d - 1), V.k)), p)), st = t => plus(p, plus(mal(l, t * 15), mal(hv, t * t * 5.5))), N = 18; for (let i = 0; i < N; i++) { const t = i / N, u = (i + 1) / N, c = (x, a) => [1, .86, .62, a * Math.pow(1 - x, 1.6)]; G.band(st(t), st(u), .22 + t * 3.1, .22 + u * 3.1, c(t, 1.05), c(u, 1.05), .0); }
    G.band(p, plus(p, mal(l, 23)), .2, 1.7, [.5, .78, 1, 1], [.3, .55, 1, 0], .08); G.band(p, plus(p, mal(l, 16)), .07, .35, [.85, .97, 1, .9], [.5, .8, 1, 0], .2); G.punkt(p, 1.9, [.75, .95, 1]); G.punkt(p, .7, [1, 1, 1]); kiste.linien.push([G.aufBild(p), G.aufBild(plus(p, mal(l, 20)))], [G.aufBild(p), G.aufBild(st(.4))], [G.aufBild(st(.4)), G.aufBild(st(.8))]); marke('hal', 'Halley', G.aufBild(p), 'gross', 14, true); }
}

// ---------- Ablauf ----------
let zuletzt = 0, textT = 0;
function bild(now) {
  const dt = Math.min(.06, zuletzt ? (now - zuletzt) / 1000 : .016); zuletzt = now; rechne(dt); malen(dt); if ((textT += dt) > .12) { textT = 0; texte(); } requestAnimationFrame(bild);
}
const rate = () => Z.pause ? 0 : TEMPO[Math.abs(Z.stufe)][0] * (Z.stufe < 0 ? -1 : 1);
function rechne(dt) {
  const v0 = Z.d; groessen(dt); { const z = V.szene && V.szene.geo ? 1 : 0; V.geo = klemm(V.geo + klemm(z - V.geo, -dt / 1.7, dt / 1.7), 0, 1); }
  if (Z.sprung) { const s = Z.sprung; s.t += dt; const e = ease(Math.min(1, s.t / s.dauer)); Z.d = mix(s.von, s.nach, e); if (s.t >= s.dauer) { Z.d = s.nach; Z.sprung = null; Z.dreh = Z.d; if (s.danach) s.danach(); } }
  else { Z.d += rate() * dt; if (Z.d < -73000 || Z.d > 45000) { Z.d = klemm(Z.d, -73000, 45000); Z.pause = true; pauseZeigen(); } }
  // Drehung höchstens 1 Stunde pro Sekunde, sonst flimmern die Planeten
  const dd = Z.d - v0, m = dt / 24; Z.dreh = V.szene && !Z.sprung ? Z.d : Math.abs(dd) <= m * 1.01 ? (Math.abs(Z.dreh - Z.d) < .003 ? Z.d : Z.dreh + dd) : Z.dreh + Math.sign(dd) * m;
  kiste.mz = (kiste.mz || 0) + klemm(dd, -dt / 7, dt / 7); // Monde: höchstens 3½ Stunden pro Sekunde
  Z.mondD = V.fokus === 'erde' || V.fokus === 'mond' || V.szene ? Z.d : Z.d;
  const alt = V.mitte, O = orte();
  if (V.flug) {
    const f = V.flug; f.t += dt; const x = Math.min(1, f.t / f.dauer), e = ease(x), a = f.von, b = f.nach; V.k = mix(a.k, b.k, e); V.gr = Math.exp(mix(Math.log(a.gr), Math.log(b.gr), e)); const O2 = orte(), q = a.dist / b.dist; let D = Math.exp(mix(Math.log(a.dist), Math.log(b.dist), e)), w;
    const von = a.ziel === 'sonne' ? a.mitte : O2[a.ziel] || a.mitte, nach = O2[b.ziel];
    if (q > 1.6 || q < .62) w = (D - b.dist) / (a.dist - b.dist); else { w = 1 - e; const l = len(minus(von, nach)); D *= 1 + Math.sin(Math.PI * e) * Math.min(3, l / a.dist * .35); }
    V.mitte = plus(nach, mal(minus(von, nach), w)); V.dist = D; V.gier = mix(a.gier, b.gier, e); V.nick = mix(a.nick, b.nick, e); if (x >= 1) V.flug = null;
  } else {
    V.mitte = (O[V.ziel] || O.erde).slice();
    // beim Planeten: mit der Sonne mitdrehen, damit die Tagseite sichtbar bleibt
    if (V.fokus && V.fokus !== 'sonne' && !Z.sprung) { const p = V.fokus === 'mond' ? 'erde' : V.fokus, a0 = H.planet(p, v0, true), a1 = H.planet(p, Z.d, true); let g = Math.atan2(a1[1], a1[0]) - Math.atan2(a0[1], a0[0]); g -= Math.round(g / 6.28318) * 6.28318; V.gier += g; }
    if (!zeiger.size) { V.gier += V.schwung * dt; V.schwung *= Math.pow(.04, dt); V.ruhe += dt; if (V.ruhe > 6 && !V.szene && !V.fokus) V.gier += dt * .012 * Math.min(1, (V.ruhe - 6) / 4); } else V.ruhe = 0;
  }
  const f = frei(), s = Math.min(1, dt * 4.5); V.ox += (f.ox - V.ox) * s; V.oy += (f.oy - V.oy) * s;
}
const datumF = new Intl.DateTimeFormat('de-CH', {day: 'numeric', month: 'long', year: 'numeric'}), zeitF = new Intl.DateTimeFormat('de-CH', {hour: '2-digit', minute: '2-digit'}), tagF = new Intl.DateTimeFormat('de-CH', {weekday: 'long'});
const dat = d => new Date(H.ms(d)), zeitText = d => zeitF.format(dat(d)), datumText = d => datumF.format(dat(d));
// Uhrzeit am Geburtsort statt auf diesem Gerät
const ZF = {}; function zonenText(d, tag) { const k = Z.zone + (tag ? 't' : 'u'), f = ZF[k] || (ZF[k] = new Intl.DateTimeFormat('de-CH', Object.assign({timeZone: Z.zone}, tag ? {day: 'numeric', month: 'long', year: 'numeric'} : {hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}))); return f.format(new Date(Math.round(+dat(d) / 1000) * 1000)); }
let altD = '', altT = '';
const satz = document.createElement('p'); satz.id = 'satz'; const SATZ = ['Echte Abstände: So leer ist das All. Die Planeten sind trotzdem noch über hundertmal zu gross gezeichnet, sonst sähe man sie gar nicht.', 'Der Mond ist hier viel näher gezeichnet. In Wirklichkeit hätten 30 Erden dazwischen Platz.']; body.appendChild(satz);
function texte() {
  const sn = V.szene && (V.szene.sofi || V.szene.mofi || V.szene.weg), sa = !!((AN.echt && !V.fokus && !V.szene || sn) && !(offen && hochkant())), st0 = SATZ[sn ? 1 : 0]; if (sa && satz.textContent !== st0) satz.textContent = st0; if (sa !== satz.classList.contains('an')) { satz.style.top = kopf.offsetHeight + 'px'; satz.classList.toggle('an', sa); }
  const a = Z.zone ? zonenText(Z.d, true) : datumText(Z.d); if (a !== altD) { altD = a; $('#datum').textContent = a; }
  const st = TEMPO[Math.abs(Z.stufe)][1], r = Math.abs(Z.stufe) < 2 || Z.pause ? (Z.zone ? zonenText(Z.d) : zeitText(Z.d)) + ' Uhr' : '', t = Z.sprung ? 'Zeitreise …' : Z.pause ? 'Angehalten · ' + r : Z.stufe === 0 ? 'Echtzeit · ' + r : `1 Sekunde = ${st}${Z.stufe < 0 ? ' zurück' : ''}${r ? ' · ' + r : ''}`;
  if (t !== altT) { altT = t; $('#tempo').textContent = t; } if (offen && offen.live) offen.live();
}
function pauseZeigen() { body.classList.toggle('pause', Z.pause); }

// ---------- Finger ----------
const zeiger = new Map(); let spann = 0, tipp = null;
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } zeiger.set(e.pointerId, [e.clientX, e.clientY]); tipp = zeiger.size === 1 ? {x: e.clientX, y: e.clientY, t: performance.now()} : null; spann = 0; V.schwung = 0; });
cv.addEventListener('pointermove', e => {
  const p = zeiger.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (tipp && Math.hypot(e.clientX - tipp.x, e.clientY - tipp.y) > 9) tipp = null; if (tipp || (V.flug && V.flug.t < V.flug.dauer * .8)) return; V.flug = null;
  if (zeiger.size === 1) { const q = 3.4 / Math.min(innerWidth, innerHeight); V.gier -= dx * q; V.nick = klemm(V.nick + dy * q, -1.35, 1.5); V.schwung = mix(V.schwung, -dx * q * 60, .35); }
  else { const [a, b] = [...zeiger.values()], s = Math.hypot(a[0] - b[0], a[1] - b[1]); if (spann) zoom(spann / s); spann = s; V.gier -= dx * .0015; }
});
const los = e => { if (!zeiger.delete(e.pointerId)) return; spann = 0; if (tipp && e.type === 'pointerup' && performance.now() - tipp.t < 450) antippen(tipp.x, tipp.y); tipp = null; };
cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
cv.addEventListener('wheel', e => { e.preventDefault(); if (!V.flug) zoom(Math.exp(klemm(e.deltaY, -120, 120) * .0016)); }, {passive: false});
function zoom(f) {
  V.ruhe = 0; if (V.fokus) { const R = radius(V.fokus); V.dist = Math.max(R * (V.fokus === 'saturn' ? 2.7 : 1.75), V.dist * f); if (V.dist > Math.max(R * (V.fokus === 'sonne' ? 20 : 17), V.nahD * 1.45) && f > 1) { ton.wisch(); zurUebersicht(); } }
  else if (V.szene) V.dist = klemm(V.dist * f, radius('erde') * 2, 640); else V.dist = klemm(V.dist * f, 9, 680);
}
function antippen(x, y) {
  if (V.fokus && D.MONDE[V.fokus]) { let m = null; for (const o of kiste.liste || []) if (o.n.startsWith('m:') && o.px > .8) { const p = G.aufBild(o.C), e = MK.get(o.n), r = e && +e.e.style.opacity ? e.e.getBoundingClientRect() : null, d = Math.min(Math.hypot(p.x - x, p.y - y) - o.px, r && x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8 ? 0 : 1e3); if (d < 16 && (!m || d < m.d)) m = {n: o.text, d}; }
    if (m) { ton.knopf(); if (!offen || offen.art !== 'planet') planetTafel(V.fokus); offen.zeig('monde'); const li = $(`[data-m="${m.n}"]`, innen); if (li) { li.classList.add('an'); innen.scrollTop = Math.max(0, li.offsetTop - 90); } return; } }
  let b = null; for (const o of kiste.liste || []) { if (o.n.startsWith('m:')) continue; const p = G.aufBild(o.C); if (p.w < 0) continue; const d = Math.hypot(p.x - x, p.y - y) - o.px, g = o.n === 'mond' ? 16 : 34; if (d < g && (!b || d < b.d)) b = {n: o.n, d}; }
  if (b && b.n !== V.fokus) { ton.knopf(); Z.pause = V.szene ? false : Z.pause; pauseZeigen(); zuPlanet(b.n); }
}

// ---------- Tafeln ----------
const fest = t => t.replace(/([\d½]) (?=Stunden|Minuten|Tage|Jahre|Monate|Kilometer|Milliarden|Millionen|Mio|Mrd|km|kg|°C|%)/g, '$1\u00A0');
function tafelAuf(html, o) { const neu = !tafel.classList.contains('offen'); innen.innerHTML = fest(html); innen.scrollTop = 0; tafel.classList.add('offen'); body.classList.add('tafel'); offen = o || {}; tafel.classList.toggle('pf', !!$('.pfeile', innen)); tafel.classList.toggle('kurz', !!offen.kurz); tafel.classList.remove('passt', 'klein'); body.classList.remove('platz'); document.querySelectorAll('#kopf .pille').forEach(b => b.classList.toggle('offen', b.dataset.a === offen.art)); if (neu && !V.fokus && !V.szene) uebersicht({nick: V.nick}, 1.3); }
function tafelZu(nur) { tafel.classList.remove('offen'); body.classList.remove('tafel', 'platz'); offen = null; document.querySelectorAll('#kopf .pille').forEach(b => b.classList.remove('offen')); if (!nur) zurUebersicht(V.fokus || V.szene ? 2.2 : 1.3); }
const kopie = (n, px) => { const c = document.createElement('canvas'); c.width = c.height = Math.round(px * Math.min(2, devicePixelRatio || 1)); const q = kiste.bilder[n]; if (q) c.getContext('2d').drawImage(q, 0, 0, c.width, c.height); c.style.width = c.style.height = px + 'px'; return c; };
const bilderSetzen = () => innen.querySelectorAll('[data-bild]').forEach(e => e.replaceWith(kopie(e.dataset.bild, +e.dataset.px || 42)));
// grosses Bild eines Mondes für die Tafel
function mondBild(m, px) {
  const id = 'm:' + m[0]; if (!kiste.bilder[id]) { const w = D.MONDTEXT[m[0]][3], c = Math.cos(w), s = Math.sin(w); kiste.bilder[id] = G.bildchen(Object.assign({name: '', art: 4, mond: m[4], achsen: [[c, -s, 0], [s, c, 0], [0, 0, 1]], sonne: eins([.75, -.62, .25]), platt: m[4] > 13 ? .24 : 0, grund: .02}, m[4] === 5 ? {luft: [1, .66, .30], luftS: .8} : {}), 300, 4.62); } return kopie(id, px);
}
const balken = t => { const s = t.reduce((a, x) => a + x[1], 0); return `<div class="balken">${t.map(x => `<i style="width:${x[1] / s * 100}%;background:${x[2]}"></i>`).join('')}</div><div class="legende">${t.map(x => `<span style="--f:${x[2]}">${x[0]} ${String(x[1]).replace('.', ',')} %</span>`).join('')}</div>`; };
const JA = {ja: ['ja', 'Ja'], nein: ['nein', 'Nein'], spuren: ['spuren', 'Ein wenig'], offen: ['offen2', 'Noch offen']}, frage = (t, [a, x], ueb) => `<div class="frage ${JA[a][0]}"><header><b>${t}</b><em>${ueb || JA[a][1]}</em></header><p>${x}</p></div>`;
function kmh(v) { const x = v * 3600; return reiz(x > 1e4 ? Math.round(x / 100) * 100 : Math.round(x / 10) * 10); }
function planetTafel(p, tab = 'brief') {
  const k = K[p], i = D.FOLGE.indexOf(p), vor = D.FOLGE[(i + D.FOLGE.length - 1) % D.FOLGE.length], nach = D.FOLGE[(i + 1) % D.FOLGE.length], T2 = [['brief', 'Steckbrief'], ['bau', 'Aufbau'], ['leben', 'Wasser & Leben'], ['spez', 'Besonderes']]; if (D.MONDE[p]) T2.push(['monde', D.MONDE[p].length > 1 ? 'Monde' : 'Mond']); if (p === 'erde') T2.push(['luft', 'Luft'], ['arten', 'Arten']); if (p === 'sonne') T2.splice(2, 0, ['sturm', 'Ausbrüche']);
  tafelAuf(`<div class="art">${k.typ}</div><h2>${k.n}</h2><p class="lead">${k.satz}</p><div class="reiter${T2.length === 5 ? ' eng' : ''}">${T2.map(([a, n]) => `<button data-t="${a}">${n}</button>`).join('')}</div><div class="blatt"></div><div class="pfeile"><button class="pille" data-p="${vor}">‹ ${K[vor].n}</button><button class="pille" data-p="${nach}">${K[nach].n} ›</button></div>`, {art: 'planet', p});
  const blatt = $('.blatt', innen);
  const zeig = t => {
    const roll = innen.scrollTop || tafel.classList.contains('klein'); tafel.classList.remove('klein'); innen.querySelectorAll('.reiter button').forEach(b => b.classList.toggle('an', b.dataset.t === t)); offen.live = null; tafel.classList.toggle('passt', t !== 'brief'); let h = '';
    if (t === 'brief') { h = '';
      const r = k.r * 2 / 12756.2, gr = r >= 1 ? `${r > 20 ? Math.round(r) : r.toFixed(1).replace('.', ',')}-mal so breit wie die Erde` : `${Math.round(r * 100)} % der Erdbreite`, m = p === 'sonne' ? '333\u202F000-mal so schwer wie die Erde' : k.m >= 2 ? `${String(k.m).replace('.', ',')}-mal so schwer wie die Erde` : p === 'erde' ? '' : p === 'mond' ? 'ein Einundachtzigstel der Erde' : `${Math.round(k.m * 100)} % der Erde`;
      if (p !== 'erde') h += `<h3 style="margin-top:4px">Abstand zur Erde</h3><div class="jetzt"><b id="jkm"></b><small id="jl"></small><small id="jf"></small></div>${k.nah ? `<p style="margin-top:8px">Am nächsten ${p === 'mond' ? '356\u202F000 km, am weitesten 407\u202F000 km' : `${reiz(k.nah)}, am weitesten ${reiz(k.fern)} Mio. km`}.</p>` : ''}`;
      h += `<dl class="fakten"><dt>Grösse</dt><dd>${reiz(Math.round(k.r * 2))} km<small>${p === 'erde' ? 'Durchmesser' : gr}</small></dd><dt>Gewicht</dt><dd>${k.kg}${m ? `<small>${m}</small>` : ''}</dd><dt>Tempo</dt><dd>${k.v ? `${kmh(k.v)} km/h<small>${p === 'mond' ? 'auf seiner Bahn um die Erde' : 'auf der Bahn um die Sonne'}</small>` : k.f.tempo}</dd><dt>${p === 'sonne' ? 'Drehung' : 'Ein Tag'}</dt><dd>${k.f.tag}</dd><dt>${p === 'sonne' ? 'Reise' : p === 'mond' ? 'Umlauf' : 'Ein Jahr'}</dt><dd>${k.f.jahr}</dd><dt>Temperatur</dt><dd>${k.f.temp}</dd>${k.f.sonne ? `<dt>Zur Sonne</dt><dd>${k.f.sonne}</dd>` : ''}<dt>${p === 'sonne' ? 'Familie' : 'Monde'}</dt><dd>${k.f.monde}</dd></dl>`;
      if (p !== 'erde') h += `<h3>Im Vergleich zur Erde</h3><div class="vergleich" id="vgl"></div>`;
      if (p !== 'erde') h += `<h3>Wie schwer wärst du dort?</h3><div class="gewicht"><button class="rund" data-g="-5" aria-label="weniger">−</button><div><b id="g1"></b><small>auf der Erde</small></div><div><b id="g2"></b><small>auf ${p === 'sonne' ? 'der Sonne' : p === 'venus' ? 'der Venus' : p === 'mond' ? 'dem Mond' : k.n}</small></div><button class="rund" data-g="5" aria-label="mehr">+</button></div>`;
      if (p === 'sonne' || p === 'uranus') h += `<p class="quelle">${p === 'sonne' ? 'Farben und Flecken sind verstärkt gezeichnet, damit man mehr sieht.' : 'Wolken und Ringe sind verstärkt gezeichnet. In Wirklichkeit sind die Ringe dunkel wie Kohle.'}</p>`;
    } else if (t === 'bau') {
      h = p === 'sonne' ? `${sonnenSchnitt()}<p class="bildtext">Sonne mit herausgeschnittenem Viertel. Die äusseren Schichten sind dicker gezeichnet, als sie sind.</p><ul class="schichten">${D.SONNE.schicht.map(([n, g, x, f]) => `<li><i style="background:${f}"></i><div><b>${n}</b><em>${g}</em><span>${x}</span></div></li>`).join('')}</ul><h3>Woraus sie besteht</h3>${balken(k.stoff)}<p style="margin-top:8px;color:#b9b2a6;font-size:15px">${k.stoffText}</p>` : `${schnitt(k)}<ul class="schichten">${k.schicht.map(s => `<li><i style="background:${s[3]}"></i><div><b>${s[1]}</b><span>${s[2]}</span></div></li>`).join('')}</ul><h3>Woraus ${p === 'sonne' || p === 'venus' || p === 'erde' ? 'sie' : 'er'} besteht</h3>${balken(k.stoff)}<p style="margin-top:8px;color:#b9b2a6;font-size:15px">${k.stoffText}</p>${k.luft ? `<h3>Lufthülle</h3><p>${k.luft}</p>` : ''}`;
    } else if (t === 'sturm') {
      const S = D.SONNE; h = `${sturmBild()}<p class="bildtext">Eine Gaswolke fliegt zur Erde. Trifft sie das Magnetfeld, leuchten an den Polen Polarlichter.</p><p>Im grossen Bild siehst du am Rand der Sonne glühende Bögen und Fontänen. Manchmal reisst einer ab und fliegt als Wolke davon.</p><ul class="ausbruch">${S.sturm.map(([n, x]) => `<li><b>${n}</b><span>${x}</span></li>`).join('')}</ul><h3>Berühmte Sonnenstürme</h3><ul class="ausbruch jahre">${S.beruehmt.map(([j, x]) => `<li><b>${j}</b><span>${x}</span></li>`).join('')}</ul><div class="warnung"><b>Achtung, Augen!</b><p>${S.sicher}</p></div>`;
    } else if (t === 'leben') {
      h = frage('Wasser', k.wasser) + frage('Leben', k.leben, k.leben[0] === 'ja' ? 'Ja, überall' : k.leben[0] === 'offen' ? 'Noch offen' : 'Nicht gefunden');
      if (p === 'erde') h += `<h3>Das Wasser der Erde</h3><p>${D.WASSER.text}</p>${balken(D.WASSER.teile)}<h3>${D.WASSER.suess}</h3>${balken(D.WASSER.teile2)}<p style="margin-top:10px">Trinkbar und leicht erreichbar ist also nur ein winziger Teil.</p>`;
    } else if (t === 'spez') h = `<ul class="punkte">${k.spezial.map(x => `<li>${x}</li>`).join('')}</ul>`;
    else if (t === 'monde') { const L = D.MONDE[p], ALLE = {mars: '', jupiter: 'Die vier grossen Monde. Galilei hat sie 1610 mit dem Fernrohr entdeckt.', saturn: 'Drei von sehr vielen.', uranus: 'Die fünf grossen Monde. Sie heissen nach Figuren von Shakespeare und Alexander Pope.', neptun: 'Der einzige grosse Mond des Neptun.'}[p]; h = `${ALLE ? `<p>${ALLE}</p>` : ''}<ul class="mondliste">${L.map((m, i) => { const x = D.MONDTEXT[m[0]]; return `<li data-m="${m[0]}"><span data-mond="${i}"></span><div><b>${m[0]}</b><small>${x[0].replace(/ /g, '\u00A0')}\u00A0breit · eine\u00A0Runde: ${x[1].replace(/ /g, '\u00A0')}</small><p>${x[2]}</p></div></li>`; }).join('')}</ul>`; }
    else if (t === 'luft') h = `<p>Die Luft besteht aus 78 % Stickstoff, 21 % Sauerstoff, 0,9 % Argon und 0,04 % Kohlendioxid.</p>${balken([['Stickstoff', 78, '#5f8fe0'], ['Sauerstoff', 21, '#8fe0ff'], ['Anderes', 1, '#e0b070']])}<h3>Die Stockwerke der Lufthülle</h3><div class="luft">${D.LUFT.slice().reverse().map(([km, n, x, f]) => `<div style="background:${f}"><small>bis ${reiz(km)} km</small><b>${n}</b><span>${x}</span></div>`).join('')}</div>`;
    else if (t === 'arten') { const mx = Math.log10(D.ARTEN.liste[0][1]); h = `<p>${D.ARTEN.text}</p><h3>Bekannte Arten</h3><ul class="arten">${D.ARTEN.liste.map(([n, z]) => `<li>${n}<i style="width:${Math.max(3, z / D.ARTEN.liste[0][1] * 100)}%"></i><b>${reiz(z)}</b></li>`).join('')}</ul><h3>Wie viele leben gerade?</h3><dl class="fakten">${D.ARTEN.zahl.map(([n, z]) => `<dt>${n}</dt><dd>${z}</dd>`).join('')}</dl><p style="margin-top:12px;color:#b9b2a6;font-size:15px">Gerundet, teils geschätzt.</p>`; }
    blatt.innerHTML = fest(h); if (t === 'monde') blatt.querySelectorAll('[data-mond]').forEach(e => e.replaceWith(mondBild(D.MONDE[p][+e.dataset.mond], 104)));
    if (t === 'brief' && p !== 'erde') {
      const g = () => { const w = store.get('kg', 70); $('#g1').textContent = w + ' kg'; $('#g2').textContent = reiz(Math.round(w * k.g)) + ' kg'; }; g(); blatt.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; ton.knopf(); store.set('kg', klemm(store.get('kg', 70) + +b.dataset.g, 10, 200)); g(); };
      const re = k.r / 6378.1, mxp = 132, a = re >= 1 ? mxp : mxp * .8 * re, b = re >= 1 ? mxp / re : mxp * .8, v = $('#vgl'), st = p === 'saturn' ? 2.3 : 1; for (const [n, s] of [[p, a], ['erde', b]]) { const d = document.createElement('div'), px = Math.max(3, s) / (n === 'saturn' ? .40 : .86) ; const c = kopie(n, px); if (n === 'saturn') { c.style.margin = `${-(px - s) / 2 + 6}px auto ${-(px - s) / 2 + 10}px`; } const t = document.createElement('span'); t.textContent = K[n].n; if (n === 'saturn') t.style.cssText = 'position:relative;top:16px;text-shadow:0 0 6px #0a0b18,0 0 3px #0a0b18'; d.append(c, t); v.appendChild(d); }
      offen.live = () => { const x = len(H.geo(p, Z.d)) * H.AE, l = x / 299792.458; $('#jkm').textContent = x < 1e6 ? reiz(Math.round(x / 100) * 100) + ' km' : reiz(Math.round(x / 1e5) / 10) + ' Mio. km'; $('#jl').textContent = 'Licht braucht ' + dauerText(l); const j = x / 900 / 24; $('#jf').textContent = 'Im Flugzeug mit 900 km/h: ' + (j < 60 ? Math.round(j) + ' Tage' : Math.round(j / 365.25) + ' Jahre'); }; offen.live();
    } else blatt.onclick = null;
    if (innen.clientHeight < 560) { tafel.classList.toggle('klein', (t !== 'brief' || !!roll) && innen.scrollHeight > innen.clientHeight + 4); innen.scrollTop = 0; }
    body.classList.toggle('platz', t !== 'brief' && hochkant() && tafel.offsetTop + tafel.offsetHeight < G.S.H - 150);
  };
  innen.querySelectorAll('.reiter button').forEach(b => { b.onclick = () => { ton.knopf(); zeig(b.dataset.t); }; }); innen.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { ton.knopf(); zuPlanet(b.dataset.p); }; }); zeig(tab); offen.zeig = zeig;
}
// Querschnitt: Kugel mit herausgeschnittenem Viertel
function schnitt(k) {
  const R = 112, cx = 114, cy = 131, S2 = k.schicht.slice().reverse(), id = 'sg' + Math.round(k.r); let d = '', t = '';
  S2.forEach((s, i) => { const r = Math.max(s[0] * R, 3); d += `<path d="M${cx} ${cy}V${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z" fill="${s[3]}"/><path d="M${cx} ${cy}V${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z" fill="url(#${id}b)"/>`; });
  const n = k.schicht.length; k.schicht.forEach((s, i) => { const u = i ? k.schicht[i - 1][0] : 0, rm = (u + s[0]) / 2 * R, w = (-78 + i * (60 / Math.max(1, n - 1))) * -1 * Math.PI / 180, y = 34 + (n - 1 - i) * 33, a = .30 + (n - 1 - i) * .02, x1 = cx + Math.cos(.62 + i * .06) * rm, y1 = cy - Math.sin(.62 + i * .06) * rm; t += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L244 ${y}H254" stroke="#f4e6c8" stroke-opacity=".75" stroke-width="1.1"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.6" fill="#fff6dc" stroke="none"/><text x="260" y="${y + 6}" fill="#f8f1e2" stroke="none" font-size="17.5" font-family="Jost">${s[1]}</text>`; });
  return `<svg class="schnitt" viewBox="0 0 470 262"><defs><radialGradient id="${id}a" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#02030a" stop-opacity=".85"/></radialGradient><radialGradient id="${id}b" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R}"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${R}" fill="${k.farbe}" stroke="none"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}a)" stroke="none"/><g stroke="none">${d}</g>${t}</svg>`;
}

// Sonne im Querschnitt: Kern, Strahlungszone (Zickzack des Lichts), Brodelzone (Kreisläufe), Oberfläche, Chromosphäre, Korona, Protuberanz
function sonnenSchnitt() {
  const cx = 156, cy = 152, R = 106, P = (r, g) => [cx + r * Math.sin(g * Math.PI / 180), cy - r * Math.cos(g * Math.PI / 180)], f = v => v.map(z => z.toFixed(1)).join(' ');
  const keil = r => `M${cx} ${cy}V${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`;
  let weg = `M${f(P(14, 40))}`; for (let i = 1; i <= 16; i++) { const r = 14 + i * 4.1, g = 40 + Math.sin(i * 2.3) * 16 + (i % 2 ? 9 : -9); weg += ` L${f(P(r, g))}`; }
  const zelle = g => { const [x, y] = P(97, g); return `<g class="brodel" style="transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px"><path d="M${(x - 8).toFixed(1)} ${y.toFixed(1)}a8 8 0 1 1 8 8" stroke="#fff3d0" stroke-width="1.6" fill="none" stroke-opacity=".85"/><path d="M${(x - 0.5).toFixed(1)} ${(y + 4.6).toFixed(1)}l3 3.400-3.600 2.200" stroke="#fff3d0" stroke-width="1.6" fill="none" stroke-opacity=".85"/></g>`; };
  const [a1x, a1y] = P(R + 1, 125), [a2x, a2y] = P(R + 1, 145), [b1x, b1y] = P(R + 52, 122), [b2x, b2y] = P(R + 52, 148), spx = .125 * (a1x + a2x) + .375 * (b1x + b2x), spy = .125 * (a1y + a2y) + .375 * (b1y + b2y);
  const L = [['Kern', '15 Mio. °C', P(12, 45)], ['Strahlungszone', '7–2 Mio. °C', P(56, 30)], ['Brodelzone', 'bis 5500 °C', P(100, 72)], ['Oberfläche', '5500 °C', P(R - 2, 99)], ['Chromosphäre', 'bis 20\u202F000 °C', P(R + 1.6, 106)], ['Korona', '1–3 Mio. °C', P(R + 24, 113)], ['Protuberanz', 'glühendes Gas', [spx, spy]]];
  const marke = L.map(([n, g, [x, y]], i) => { const ty = 26 + i * 37; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L292 ${ty - 5}H300" stroke="#f4e6c8" stroke-opacity=".6" stroke-width="1" fill="none"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.500" fill="#fff6dc" stroke="none"/><text x="306" y="${ty}" stroke="none" fill="#f8f1e2" font-size="16" font-weight="600" font-family="Jost">${n}</text><text x="306" y="${ty + 15}" stroke="none" fill="#e6c483" font-size="12.500" font-family="Jost">${g}</text>`; }).join('');
  return `<svg class="schnitt sonnenschnitt" viewBox="0 0 470 300"><defs>
<radialGradient id="ssKor" cx="${cx}" cy="${cy}" r="${R * 1.45}" gradientUnits="userSpaceOnUse"><stop offset=".62" stop-color="#ffd38a" stop-opacity=".55"/><stop offset=".78" stop-color="#ffb35a" stop-opacity=".16"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
<radialGradient id="ssOb" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#ffe7a6"/><stop offset=".75" stop-color="#ffb13d"/><stop offset="1" stop-color="#e8741c"/></radialGradient>
<radialGradient id="ssKe" cx="${cx}" cy="${cy}" r="${R * .25}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff0b8"/></radialGradient>
<pattern id="ssKorn" width="7" height="7" patternUnits="userSpaceOnUse"><ellipse cx="3.500" cy="3.500" rx="2.600" ry="2.200" fill="#fff6c8" fill-opacity=".22" stroke="none"/></pattern></defs>
<circle cx="${cx}" cy="${cy}" r="${R * 1.45}" fill="url(#ssKor)" stroke="none"/>
<path class="prot" d="M${a1x.toFixed(1)} ${a1y.toFixed(1)}C${b1x.toFixed(1)} ${b1y.toFixed(1)} ${b2x.toFixed(1)} ${b2y.toFixed(1)} ${a2x.toFixed(1)} ${a2y.toFixed(1)}" stroke="#ff6a3a" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="${R + 1.6}" fill="none" stroke="#ff5a3a" stroke-width="3.200"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#ssOb)" stroke="none"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#ssKorn)" stroke="none"/>
<circle cx="${cx - 52}" cy="${cy + 40}" r="6" fill="#6a3210" stroke="none"/><circle cx="${cx - 40}" cy="${cy + 46}" r="3.500" fill="#6a3210" stroke="none"/>
<path d="${keil(R)}" fill="#e8661a" stroke="none"/><path d="${keil(R * .7)}" fill="#ffbf45" stroke="none"/><path d="${keil(R * .25)}" fill="url(#ssKe)" stroke="none"/>
<path class="weg" d="${weg}" stroke="#fff8e0" stroke-width="1.400" fill="none" stroke-linejoin="round"/>
${[18, 45, 72].map(zelle).join('')}
<circle class="glut" cx="${cx + 9}" cy="${cy - 9}" r="5" fill="#fff" stroke="none"/>
${marke}</svg>`;
}
// Vom Ausbruch zum Polarlicht: Wolke fliegt zur Erde, Magnetfeld, Polarlicht
function sturmBild() {
  const ex = 398, ey = 108;
  return `<svg class="sturm" viewBox="0 0 470 216"><defs>
<radialGradient id="stS" cx="-40" cy="108" r="128" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff1c0"/><stop offset=".8" stop-color="#ffb13d"/><stop offset=".86" stop-color="#ff8a2a"/><stop offset=".87" stop-color="#ff9d45" stop-opacity=".5"/><stop offset="1" stop-color="#ff9d45" stop-opacity="0"/></radialGradient>
<radialGradient id="stW" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset=".55" stop-color="#ff8a3a" stop-opacity=".5"/><stop offset="1" stop-color="#ff6a2a" stop-opacity="0"/></radialGradient>
<radialGradient id="stE" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#9fd4ff"/><stop offset=".6" stop-color="#2f72c4"/><stop offset="1" stop-color="#14305a"/></radialGradient></defs>
<g class="wind" stroke="#ffcf8a" stroke-opacity=".35" stroke-width="1.200">${[40, 70, 96, 120, 146, 176].map((y, i) => `<line x1="96" y1="${y}" x2="360" y2="${y + (y - 108) * .25}" style="animation-delay:-${i * .37}s"/>`).join('')}</g>
<circle cx="-40" cy="108" r="128" fill="url(#stS)" stroke="none"/>
<path d="M84 60C108 36 122 58 98 70" stroke="#ff6a3a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M80 150c26 4 30 26 6 26" stroke="#ff6a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
<g class="cme"><ellipse cx="112" cy="104" rx="24" ry="34" fill="url(#stW)" stroke="none"/><path d="M94 82c10-14 30-12 34 6s-6 40-24 36-22-26-10-42z" stroke="#ff7a3a" stroke-width="2.400" fill="none" stroke-opacity=".9"/></g>
<g class="mag" fill="none" stroke="#8fc4ff" stroke-opacity=".55" stroke-width="1.300">
<path d="M${ex + 6} 18Q${ex - 74} ${ey} ${ex + 6} 198" stroke-dasharray="3 4" stroke-opacity=".7"/>
${[16, 26, 38].map(r => `<path d="M${ex} ${ey - r * .9}C${ex - r * 1.3} ${ey - r * .9} ${ex - r * 1.3} ${ey + r * .9} ${ex} ${ey + r * .9}"/><path d="M${ex} ${ey - r * .9}C${ex + r * 2.4} ${ey - r * 1.1} ${ex + r * 3.6} ${ey - r * .4} 470 ${ey - r * .3}M${ex} ${ey + r * .9}C${ex + r * 2.4} ${ey + r * 1.1} ${ex + r * 3.6} ${ey + r * .4} 470 ${ey + r * .3}"/>`).join('')}</g>
<circle cx="${ex}" cy="${ey}" r="13" fill="url(#stE)" stroke="none"/>
<g class="polar"><path d="M${ex - 9} ${ey - 13}q9-7 18 0" stroke="#5dff9a" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M${ex - 9} ${ey + 13}q9 7 18 0" stroke="#5dff9a" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M${ex - 7} ${ey - 17}q7-5 14 0" stroke="#ff5a8a" stroke-width="2" fill="none" stroke-linecap="round"/></g>
<g font-family="Jost" font-size="14" fill="#f8f1e2" stroke="none"><text x="8" y="206">Sonne</text><text x="150" y="26">Gaswolke, 1 bis 4 Tage unterwegs</text><text x="${ex - 18}" y="${ey + 40}" font-size="13">Erde</text><text x="${ex - 92}" y="206" font-size="13" fill="#8fc4ff">Magnetfeld</text><text x="${ex - 34}" y="${ey - 30}" font-size="13" fill="#5dff9a" class="polar">Polarlicht</text></g>
<path d="M150 34H330" stroke="#e6c483" stroke-opacity=".6" stroke-width="1.200"/><path d="M324 30l6 4-6 4" stroke="#e6c483" stroke-opacity=".6" stroke-width="1.200" fill="none"/></svg>`;
}

// ---------- Kalender ----------
const GRUPPEN = [['tipp', 'Höhepunkte'], ['finster', 'Finsternisse'], ['treffen', 'Begegnungen'], ['nah', 'Ganz nah'], ['jahr', 'Jahreslauf'], ['selten', 'Selten']];
let gruppe = 'tipp';
function listeBauen() { if (EREIGNISSE) return; EREIGNISSE = D.alleEreignisse(H, jetzt()).map(e => Object.assign(e, {b: D.beschreibe(e, H, zeitText)})); }
const istTipp = e => e.alt || e.b.gruppe === 'selten' || e.art === 'parade' || (e.art === 'sonnenfinsternis' && (e.ch > .02 || e.typ === 'total')) || (e.art === 'mondfinsternis' && e.hoch > 0 && e.typ === 'total') || (e.art === 'begegnung' && e.w < .5 && H.nacht(e.p, e.d) && H.nacht(e.q, e.d)) || (e.art === 'opposition' && e.p === 'mars') || (e.d - jetzt() < 400 && ['jahreszeit', 'supermond', 'schnuppen', 'opposition', 'venus'].includes(e.art));
function symbol(e) {
  const k = (x, y, r, f, z = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="none" ${z}/>`, s = h => `<svg class="sym" viewBox="0 0 50 50">${h}</svg>`, F = p => K[p].farbe;
  switch (e.art) {
    case 'sonnenfinsternis': return s(k(25, 25, 19, '#ffcf6a', 'opacity=".25"') + k(25, 25, 15, '#ffcf6a') + k(e.typ === 'teil' ? 31 : 25, e.typ === 'teil' ? 20 : 25, e.typ === 'ring' ? 11.5 : 14.2, '#0b0d1c'));
    case 'mondfinsternis': return s(k(25, 25, 19, '#c2452a', 'opacity=".2"') + k(25, 25, 14, e.typ === 'total' ? '#c2552f' : '#e9e4da') + (e.typ === 'total' ? k(21, 21, 5, '#e88a5a', 'opacity=".5"') : '<path d="M25 11a14 14 0 0 1 14 14 14 14 0 0 1-5 10.700A18 18 0 0 1 25 11z" fill="#5a1c10" stroke="none"/>'));
    case 'jahreszeit': return s(k(25, 25, 14, '#2f72c4') + '<path d="M25 11a14 14 0 0 1 0 28z" fill="#0a1030" opacity=".7" stroke="none"/><path d="M18.500 7.500l13 35" stroke="#ffe0a0" stroke-width="2"/>');
    case 'sonnennah': case 'sonnenfern': return s('<ellipse cx="25" cy="25" rx="20" ry="17" stroke="#8fb8f0" stroke-width="1.500"/>' + k(e.art === 'sonnennah' ? 30 : 30, 25, 6, '#ffcf6a') + k(e.art === 'sonnennah' ? 45 : 5, 25, 3.500, '#6db6ff'));
    case 'opposition': return s(k(6, 25, 7, '#ffcf6a') + k(23, 25, 3.600, '#6db6ff') + k(40, 25, 6, F(e.p)) + (e.p === 'saturn' ? '<ellipse cx="40" cy="25" rx="10" ry="2.600" stroke="#f0dfae" stroke-width="1.500"/>' : '') + '<path d="M13 25h6M27 25h6" stroke="#e6c483" stroke-width="1.400"/>');
    case 'venus': return s(k(25, 23, 9, '#fff3cf', 'opacity=".25"') + k(25, 23, 5, '#fff3cf') + '<path d="M25 7v32M9 23h32" stroke="#fff3cf" stroke-width="1.200"/><path d="M4 44h42" stroke="#d98a4a" stroke-width="2"/>');
    case 'transit': return s(k(25, 25, 18, '#ffcf6a') + k(29, 20, 2.600, '#0b0d1c'));
    case 'begegnung': return s(k(20, 28, 7, F(e.p)) + k(33, 20, 5.500, F(e.q)) + '<path d="M6 41L44 9" stroke="#e6c483" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 3"/>');
    case 'parade': return s(H.HELLE.map((p, i) => k(7 + i * 9, 36 - i * 6, 3.600 + (p === 'jupiter' ? 1.500 : 0), F(p))).join(''));
    case 'supermond': return s(k(25, 25, 20, '#f2ead8', 'opacity=".2"') + k(25, 25, 16, '#efe6d2') + k(20, 20, 4, '#cfc5b0') + k(31, 28, 5, '#d3c9b4'));
    case 'schnuppen': return s([[12, 10], [27, 18], [18, 30]].map(([x, y]) => `<path d="M${x} ${y}l13 9" stroke="#bcd8ff" stroke-width="1.600"/>` + k(x + 13, y + 9, 2, '#fff')).join(''));
    default: return s('<path d="M8 12l24 18" stroke="#9fe0ff" stroke-width="5" opacity=".35"/><path d="M14 10l18 20M8 18l24 12" stroke="#9fe0ff" stroke-width="1.200"/>' + k(33, 31, 6, '#eaffff'));
  }
}
const inTagen = d => { const t = Math.round((new Date(dat(d)).setHours(12, 0, 0, 0) - new Date().setHours(12, 0, 0, 0)) / 864e5); return t === 0 ? 'heute' : t === 1 ? 'morgen' : t < 0 ? '' : t < 60 ? `in ${t} Tagen` : t < 700 ? `in ${Math.round(t / 30.4)} Monaten` : `in ${Math.round(t / 365.25)} Jahren`; };
function kalenderTafel() {
  listeBauen(); const L = EREIGNISSE.filter(e => gruppe === 'tipp' ? istTipp(e) : e.b.gruppe === gruppe), kommt = L.filter(e => !e.alt), alt = L.filter(e => e.alt); let j = '', h = '';
  const zeile = (e, v) => `<li><button data-e="${EREIGNISSE.indexOf(e)}" class="${v ? 'vorbei' : ''}">${symbol(e)}<span><b>${esc(e.b.titel)}</b><small>${datumText(e.d).replace(/ \d{4}$/, v ? '$&' : '')}${v ? '' : ` · <em>${inTagen(e.d)}</em>`}</small><small>${esc(e.b.kurz)}</small></span></button></li>`;
  for (const e of kommt) { const y = dat(e.d).getFullYear(); if (y !== j) { j = y; h += `<li class="jahr">${y}</li>`; } h += zeile(e); } if (alt.length) h += '<li class="jahr">Schon vorbei</li>' + alt.map(e => zeile(e, true)).join('');
  tafelAuf(`<div class="art">Kalender</div><h2>Besondere Stellungen</h2><div class="chips">${GRUPPEN.map(([a, n]) => `<button data-c="${a}" class="${a === gruppe ? 'an' : ''}">${n}</button>`).join('')}</div><ul class="termine">${h}</ul><p class="quelle">Alles wird in der App berechnet und gilt für die Schweiz. Finsternisse verglichen mit der NASA.</p>`, {art: 'kalender'});
  innen.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { ton.knopf(); gruppe = b.dataset.c; kalenderTafel(); }; }); innen.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => { ton.knopf(); kiste.roll = innen.scrollTop; zeigeEreignis(EREIGNISSE[+b.dataset.e]); }; });
}
function ereignisTafel(e) {
  const b = e.b, i = EREIGNISSE.filter(x => gruppe === 'tipp' ? istTipp(x) : x.b.gruppe === gruppe), n = i[i.indexOf(e) + 1], t = inTagen(e.d);
  tafelAuf(`<div class="art">${tagF.format(dat(e.d))}, ${datumText(e.d)}</div><h2>${esc(b.titel)}</h2><p class="lead">${esc(b.kurz)}${t ? ` · ${t}` : ''}</p>${['supermond', 'mondfinsternis', 'sonnenfinsternis'].includes(e.art) ? `<p class="nurhoch">${SATZ[1]}</p>` : ''}${e.art === 'sonnenfinsternis' && e.ch > .02 && !e.alt ? '<p class="warn">Nie ohne Schutzbrille in die Sonne schauen!</p>' : ''}<h3>Was ist daran besonders?</h3><p>${esc(b.warum)}</p><h3>${e.art === 'jahreszeit' || e.art === 'sonnennah' || e.art === 'sonnenfern' ? 'Was heisst das für uns?' : e.alt ? 'Und sonst?' : 'So siehst du es'}</h3><p>${esc(sehen(e, b))}</p><div class="blick"></div><div class="pfeile"><button class="pille" data-z="liste">‹ Kalender</button>${n ? '<button class="pille" data-z="weiter">Nächstes ›</button>' : ''}</div>`, {art: 'kalender', e, kurz: true}); himmelDazu(e);
  innen.querySelectorAll('[data-z]').forEach(x => { x.onclick = () => { ton.knopf(); if (x.dataset.z === 'weiter') zeigeEreignis(n); else { const r = kiste.roll || 0; kalenderTafel(); innen.scrollTop = r; } }; });
}

// ---------- Heute am Himmel ----------
function heuteTafel() {
  V.fokus = null; V.szene = {art: 'heute', zu: H.HELLE.slice(), geo: true, sf: .42, kreis: 22.3}; V.kreis = 22.3; leisteZeigen(); Z.pause = false; Z.stufe = 0; pauseZeigen(); springe(jetzt(), 1.2); const d = jetzt(), d0 = H.mittagVor(d), sh = sonnenHoehe; let auf = d0 + 1, ab = d0; for (let i = 0; i < 288; i++) { const t = d0 + i / 288; if (sh(t) > -.8 && sh(t + 1 / 288) <= -.8) ab = t; if (sh(t) <= -.8 && sh(t + 1 / 288) > -.8) auf = t; }
  const m = H.mondphase(Math.max(d, ab)), morgen = dat(d).getHours() < 12 && d < d0; // vormittags geht es um die nächste Nacht
  const PN = m.hell < .03 ? 'Neumond' : m.hell > .97 ? 'Vollmond' : Math.abs(m.hell - .5) < .06 ? (m.zu ? 'Halbmond, zunehmend' : 'Halbmond, abnehmend') : (m.zu ? 'zunehmend' : 'abnehmend') + `, ${Math.round(m.hell * 100)}\u00A0%\u00A0hell`;
  const zeile = p => { const n = H.nacht(p, d), st = H.sternbild(H.laenge(H.geo(p, d))); return `<li><button data-p="${p}" class="${n ? '' : 'aus'}"><span data-bild="${p}" data-px="42"></span><span><b>${K[p].n}</b><small>${p === 'mond' ? PN : `im Sternbild ${st}`}</small></span><em>${n ? `${zeitText(n.von)}–${zeitText(n.bis)}<small>am höchsten im ${H.richtung(n.az)}</small>` : 'nicht zu sehen<small>zu nah bei der Sonne</small>'}</em></button></li>`; };
  tafelAuf(`<div class="art">Himmel über der Schweiz</div><h2 class="zeile">${morgen ? 'Kommende Nacht' : 'Heute Nacht'}</h2><canvas class="himmel"></canvas><input type="range" min="0" max="1000" aria-label="Uhrzeit"><p id="hz" style="text-align:center;margin:-4px 0 6px;color:#ffe9bd;font-weight:500"></p><ul class="sicht">${['mond', ...H.HELLE].map(zeile).join('')}</ul><p class="quelle">Zeiten der Planeten: solange sie gut über dem Horizont stehen. Beim Mond: bis er untergeht. Gerechnet für klare Sicht in der Mitte der Schweiz. Berge können etwas verdecken.</p>`, {art: 'heute'});
  bilderSetzen(); const c = $('.himmel', innen), sl = $('input', innen), W = innen.clientWidth - 52 || 400, Hh = Math.round(W * .62), q = Math.min(2, devicePixelRatio || 1); c.width = W * q; c.height = Hh * q; c.style.height = Hh + 'px';
  const mal2 = () => { const t = mix(ab + .01, auf - .01, sl.value / 1000); himmelBild(c.getContext('2d'), W, Hh, q, t, sh(t), m); $('#hz').textContent = zeitText(t) + ' Uhr'; }; const j = jetzt(); sl.step = 'any'; sl.value = j > ab && j < auf ? klemm((j - ab - .01) / (auf - ab - .02), 0, 1) * 1000 : 130; sl.oninput = mal2; mal2();
  innen.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { ton.knopf(); zuPlanet(b.dataset.p); }; });
  const F = V.kreis; fliege({ziel: 'erde', k: 1, gr: geoGr(), dist: passt(F * geoF(), 1.05), nick: 1.05}, 2.4);
}
const sonnenHoehe = t => { const e = H.planet('erde', t, true); return H.hoehe([-e[0], -e[1], -e[2]], t).h; };
// bester Zeitpunkt am Tag des Ereignisses, um die Planeten bei uns zu sehen
function besterBlick(e) {
  if (e.blick !== undefined) return e.blick; e.blick = null; const P = e.art === 'parade' ? H.HELLE : e.art === 'begegnung' ? [e.p, e.q] : e.art === 'opposition' ? [e.p] : e.art === 'venus' ? ['venus'] : null; if (!P || e.alt) return null; const m0 = dat(e.d); m0.setHours(0, 0, 0, 0); const t0 = H.tage(m0.getTime()); let g = null;
  for (const [gr, min] of [[-6, 3], [-4, 1.2], [-2, .4]]) { g = null; for (let i = 0; i < 288; i++) { const t = t0 + i / 288; if (sonnenHoehe(t) > gr) continue; const E = H.planet('erde', t), O = P.map(p => H.hoehe(H.geo(p, t, E), t)), h = Math.min(...O.map(o => o.h)); if (!g || h > g.h) g = {t, h, O}; } if (g && g.h >= min) break; g = null; }
  return e.blick = g;
}
const blickAz = g => { const mi = g.O[0].az, da = g.O.map(o => ((o.az - mi + 540) % 360) - 180); return (mi + (Math.min(...da) + Math.max(...da)) / 2 + 360) % 360; };
const sehen = (e, b) => { const g = besterBlick(e); return g ? b.sehen.replace(/im (Osten|Westen)/, 'im ' + H.richtung(blickAz(g))) : b.sehen; };
// Bild vom Himmel zum besten Zeitpunkt der Nacht, für Ereignisse mit Planeten; bei der Sonnenfinsternis die Sonne, wie man sie bei uns sieht
function himmelDazu(e, v = .56) {
  const w = $('.blick', innen); if (!w) return;
  if (e.art === 'sonnenfinsternis' && e.ch > .02 && e.ch < .995) { const A = x => { const a = Math.acos(klemm(x / 2, 0, 1)); return (2 * a - Math.sin(2 * a)) / Math.PI; }; let a = 0, b = 2; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (A(c) > e.ch) a = c; else b = c; } const s = a * 46;
    w.innerHTML = `<svg class="scheibe" viewBox="0 0 300 130"><defs><radialGradient id="sfg"><stop offset="0" stop-color="#fff3c4"/><stop offset=".7" stop-color="#ffcf6a"/><stop offset="1" stop-color="#f08a28"/></radialGradient><radialGradient id="sfh"><stop offset=".5" stop-color="#ffb24a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb24a" stop-opacity="0"/></radialGradient></defs><circle cx="150" cy="65" r="80" fill="url(#sfh)" stroke="none"/><circle cx="150" cy="65" r="46" fill="url(#sfg)" stroke="none"/><circle cx="${150 + s * .8}" cy="${65 + s * .6}" r="46" fill="#0c0e1f" stroke="none"/></svg><small>So viel fehlt bei uns von der Sonne</small>`; return; }
  if (e.art === 'supermond') { const D1 = Math.min(150, (innen.clientWidth - 70) * .36), q = e.km / 406000, bild = (D2, b, s2) => `<figure><span style="width:${D1}px;height:${D1}px"><i data-bild="vollmond" data-px="${(D2 / .868).toFixed(1)}"></i></span><b>${b}</b>${s2}</figure>`; w.innerHTML = `<div class="monde">${bild(D1, reiz(Math.round(e.km)) + ' km', 'dieser Vollmond')}${bild(D1 * q, '406\u202F000 km', 'kleinster Vollmond')}</div>`; bilderSetzen(); return; }
  const g = besterBlick(e);
  if (!g) return; const mi = g.O[0].az, da = g.O.map(o => ((o.az - mi + 540) % 360) - 180), lo = Math.min(...da), ho = Math.max(...da), mx = Math.max(...g.O.map(o => o.h)), az = (mi + (lo + ho) / 2 + 360) % 360, aw = klemm(Math.max(34, (ho - lo) * 1.9, mx * 1.28 / (.86 * v)), 34, 240);
  w.innerHTML = `<small>${zeitText(g.t)} Uhr, Blick nach ${H.richtung(az)}</small><canvas class="himmel"></canvas>`; const c = $('canvas', w), W = innen.clientWidth - 52 || 400, Hh = Math.round(W * v), q = Math.min(2, devicePixelRatio || 1); c.width = W * q; c.height = Hh * q; c.style.height = Hh + 'px';
  himmelBild(c.getContext('2d'), W, Hh, q, g.t, sonnenHoehe(g.t), H.mondphase(g.t), {mi: az, aw, hm: aw * .86 * v});
  const zuviel = innen.scrollHeight - innen.clientHeight; if (zuviel > 2 && v === .56 && zuviel < W * .2) himmelDazu(e, klemm(.56 - (zuviel + 4) / W, .36, .55));
}
function himmelBild(x, W, Hh, q, t, so, m, B) {
  x.setTransform(q, 0, 0, q, 0, 0); const hor = Hh * .86, f = klemm((so + 18) / 18, 0, 1), g = x.createLinearGradient(0, 0, 0, hor), F = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], f))).join()})`; g.addColorStop(0, F([5, 7, 22], [38, 62, 120])); g.addColorStop(.6, F([12, 17, 46], [96, 110, 160])); g.addColorStop(1, F([26, 32, 70], [244, 150, 84])); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
  const b0 = B || {mi: 180, aw: 240, hm: 78}, rel0 = az => ((az - b0.mi + 540) % 360) - 180, X = az => W / 2 + rel0(az) / b0.aw * W, Y = h => hor - h / b0.hm * hor, NL = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) { x.globalAlpha = (1 - f) * (.2 + r() * .6); x.fillStyle = '#fff'; x.fillRect(r() * W, r() * hor * .95, r() < .12 ? 1.8 : 1.1, 1.1); } x.globalAlpha = 1;
  const e = H.planet('erde', t), G2 = {merkur: 2.4, venus: 5, mars: 3.2, jupiter: 4.2, saturn: 2.9}; x.font = '500 13px Jost, sans-serif'; x.textAlign = 'center';
  for (const p of ['mond', ...H.HELLE]) { const o = H.hoehe(H.geo(p, t, e), t); if (o.h < (B ? -1 : p === 'mond' ? 1 : p === 'merkur' ? 5 : 8) || Math.abs(rel0(o.az)) > b0.aw * .517) continue; const px = X(o.az), py = Y(o.h);
    if (p === 'mond') { const R = 10; x.save(); x.translate(px, py); x.shadowColor = '#ffeec8'; x.shadowBlur = 16; x.fillStyle = 'rgba(70,74,100,.9)'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); x.shadowBlur = 0; x.rotate((o.az - 180) / 180 * .8); const k = Math.cos(m.w * Math.PI / 180), se = m.zu ? 1 : -1; x.fillStyle = '#fdf3da'; x.beginPath(); x.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, se < 0); x.ellipse(0, 0, Math.abs(k) * R, R, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === (se > 0)); x.fill(); x.restore(); }
    else { const w = x.createRadialGradient(px, py, 0, px, py, G2[p] * 4); w.addColorStop(0, '#fff'); w.addColorStop(.2, K[p].farbe); w.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = w; x.beginPath(); x.arc(px, py, G2[p] * 4, 0, 7); x.fill(); }
    NL.push([px, py, K[p].n, p === 'mond' ? 17 : Math.max(12, G2[p] * 3.5)]); }
  const berg = (h, a, c2, sa) => { x.fillStyle = c2; x.beginPath(); x.moveTo(0, Hh); for (let i = 0; i <= W + 3; i += 3) { const u = i / W * 9 + sa; x.lineTo(i, hor + h - (Math.abs(Math.sin(u * 1.3)) * .5 + Math.abs(Math.sin(u * 2.9 + 1)) * .3 + Math.abs(Math.sin(u * 6.1)) * .14) * a); } x.lineTo(W, Hh); x.fill(); }; berg(6, Hh * .10, `rgba(20,24,52,${.95})`, 1); berg(14, Hh * .075, '#0a0c1e', 4.4);
  // im Ausschnitt stehen die Namen neben den Punkten und weichen einander aus
  { x.font = '500 14px Jost, sans-serif'; x.textAlign = 'left'; x.fillStyle = 'rgba(255,248,230,.96)'; NL.sort((a, b) => a[1] - b[1]); const voll = NL.map(([px, py, , r]) => [px - r + 3, py - r + 3, px + r - 3, py + r - 3]);
    for (const [px, py, n, r] of NL) { const w = x.measureText(n).width, P = [[px + r, py - 7], [px - r - w, py - 7], [px - w / 2, py + r], [px - w / 2, py - r - 14], [px + r * .7, py + r * .7], [px - r * .7 - w, py + r * .7], [px + r * .7, py - r * .7 - 14], [px - r * .7 - w, py - r * .7 - 14], [px + r, py + r + 10], [px - r - w, py + r + 10]];
      if (!B) P.unshift(P.splice(3, 1)[0]); const ok = ([a, b]) => a > 4 && a + w < W - 4 && b > 2 && b + 14 < hor + 4 && !voll.some(v => a < v[2] + 2 && a + w > v[0] - 2 && b < v[3] && b + 14 > v[1]), weg = ([a, b], X2, Y2) => Math.hypot(Math.max(a - X2, 0, X2 - a - w), Math.max(b - Y2, 0, Y2 - b - 14)), klar = c => NL.every(o => o[0] === px && o[1] === py || weg(c, o[0], o[1]) > weg(c, px, py) + 5), p = P.find(c => ok(c) && klar(c)) || P.find(ok) || P[0]; voll.push([p[0], p[1], p[0] + w, p[1] + 14]); x.fillText(n, p[0], p[1] + 12); } x.textAlign = 'center'; }
  x.fillStyle = '#e6c483'; x.font = '600 14px Jost, sans-serif'; if (B) x.fillText(H.richtung(b0.mi), W / 2, Hh - 9); else [[90, 'Osten'], [180, 'Süden'], [270, 'Westen']].forEach(([a, n]) => x.fillText(n, X(a), Hh - 9));
}

// ---------- Geburtstag ----------
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const BG = window.Geburt, BW = window.GeburtWissen, BB = window.GeburtBlatt, JA0 = 1900; let EIN = null, ortGruppe = 'ch';
const leer = () => { const g = store.get('geburtstag', [1, 0, 1980]); return {name: '', t: g[0], m: g[1], j: g[2], h: 12, mi: 0, zeit: true, ort: 'Luzern'}; };
const zweiS = n => String(n).padStart(2, '0'), zSym = (w, kl = '') => `<svg class="zs ${kl}" viewBox="0 0 24 24"><path d="${w}"/></svg>`;
function lies() { const l = n => { const r = $(`[data-r="${n}"]`, innen); return r ? Math.round(r.scrollTop / 44) : null; }; if (l('t') == null) return; EIN.j = JA0 + l('j'); EIN.m = l('m'); EIN.t = Math.min(l('t') + 1, new Date(EIN.j, EIN.m + 1, 0).getDate()); EIN.h = l('h'); EIN.mi = l('mi'); }
function geburtstagTafel() {
  if (!EIN) EIN = store.get('person', null) || leer(); const j1 = new Date().getFullYear(), rad = (n, w) => `<div class="rad" data-r="${n}">${w.map(x => `<div>${x}</div>`).join('')}</div>`, P = store.get('personen', []), o = BW.ort(EIN.ort);
  tafelAuf(`<div class="art">Geburtstag</div><h2>Dein Himmel</h2><p class="lead">Wann und wo bist du geboren?</p>${P.length ? `<div class="chips leute">${P.map((p, i) => `<button data-wer="${i}" class="${p.name === EIN.name ? 'an' : ''}">${esc(p.name)}</button>`).join('')}<button data-wer="neu">+ Neu</button></div>` : ''}<div class="felder2"><button data-f="name"><small>Name</small><b>${EIN.name ? esc(EIN.name) : '<i>antippen</i>'}</b></button><button data-f="ort"><small>Geburtsort</small><b>${esc(o.name)}</b></button></div><div class="radkopf"><span>Tag</span><span>Monat</span><span>Jahr</span><span>Std.</span><span>Min.</span></div><div class="raeder fuenf${EIN.zeit ? '' : ' ohne'}">${rad('t', Array.from({length: 31}, (_, i) => i + 1))}${rad('m', MONATE)}${rad('j', Array.from({length: j1 - JA0 + 1}, (_, i) => JA0 + i))}${rad('h', Array.from({length: 24}, (_, i) => zweiS(i)))}${rad('mi', Array.from({length: 60}, (_, i) => zweiS(i)))}</div><ul class="schalter eng"><li><button data-f="zeit" class="${EIN.zeit ? 'an' : ''}"><span><b>Uhrzeit bekannt</b><small>Nötig für den Aszendenten</small></span><i></i></button></li></ul><button class="pille voll" data-los>Zeig mir meinen Himmel</button><p class="quelle">Alles bleibt nur auf diesem Gerät.${EIN.name && P.some(p => p.name === EIN.name) ? ` <button class="weg" data-f="weg">${esc(EIN.name)} entfernen</button>` : ''}</p>`, {art: 'geburtstag', kurz: true});
  const R = n => $(`[data-r="${n}"]`, innen); R('t').scrollTop = (EIN.t - 1) * 44; R('m').scrollTop = EIN.m * 44; R('j').scrollTop = (EIN.j - JA0) * 44; R('h').scrollTop = EIN.h * 44; R('mi').scrollTop = EIN.mi * 44;
  innen.querySelectorAll('.rad').forEach(r => r.addEventListener('click', e => { const i = [...r.children].indexOf(e.target); if (i >= 0) r.scrollTo({top: i * 44, behavior: 'smooth'}); }));
  innen.querySelectorAll('[data-wer]').forEach(b => { b.onclick = () => { ton.knopf(); EIN = b.dataset.wer === 'neu' ? Object.assign(leer(), {name: ''}) : Object.assign({}, P[+b.dataset.wer]); geburtstagTafel(); }; });
  innen.querySelectorAll('[data-f]').forEach(b => { b.onclick = async () => { ton.knopf(); lies(); const f = b.dataset.f;
    if (f === 'ort') ortTafel(); else if (f === 'zeit') { EIN.zeit = !EIN.zeit; b.classList.toggle('an', EIN.zeit); $('.raeder', innen).classList.toggle('ohne', !EIN.zeit); }
    else if (f === 'name') { const n = await T.tastatur({titel: 'Name für das Blatt', wert: EIN.name, max: 24}); if (n) { EIN.name = n; if (offen && offen.art === 'geburtstag') geburtstagTafel(); } }
    else if (f === 'weg') { store.set('personen', P.filter(p => p.name !== EIN.name)); store.set('person', null); EIN = leer(); geburtstagTafel(); } }; });
  $('[data-los]', innen).onclick = () => { ton.tipp(); lies(); store.set('person', EIN); if (EIN.name) store.set('personen', [...P.filter(p => p.name !== EIN.name), Object.assign({}, EIN)].slice(-12)); geburtstagZeigen(EIN); };
}
function ortTafel() {
  const L = BW.ORTE.filter(o => o.gruppe === ortGruppe), land = [...new Set(L.map(o => o.land))], jetzt = EIN.ort && EIN.ort.id || EIN.ort, knopf = o => `<button data-ort="${esc(o.id)}" class="${jetzt === o.id ? 'an' : ''}">${esc(o.name)}</button>`;
  tafelAuf(`<div class="art">Geburtsort</div><h2>Wo war es?</h2><button class="suchfeld" data-suche><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.500 15.500 21 21" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg><span>Ort oder Postleitzahl suchen</span></button><p>Alle Orte der Schweiz und 34'000 Städte weltweit. Oder nimm einen Ort aus der Liste.</p><div class="chips">${BW.ORTGRUPPEN.map(([a, n]) => `<button data-c="${a}" class="${a === ortGruppe ? 'an' : ''}">${n}</button>`).join('')}</div>${land.map(l => `${l ? `<h3>${l}</h3>` : ''}<div class="orte">${L.filter(o => o.land === l).map(knopf).join('')}</div>`).join('')}<div class="pfeile"><button class="pille" data-z="zurueck">‹ Zurück</button></div>`, {art: 'geburtstag'});
  innen.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { ton.knopf(); ortGruppe = b.dataset.c; ortTafel(); }; }); innen.querySelectorAll('[data-ort]').forEach(b => { b.onclick = () => { ton.knopf(); EIN.ort = b.dataset.ort; geburtstagTafel(); }; }); $('[data-z]', innen).onclick = () => { ton.knopf(); geburtstagTafel(); }; $('[data-suche]', innen).onclick = () => { ton.knopf(); ortSuche(); };
}
// ---------- Ortssuche: alle Ortschaften der Schweiz (swisstopo) und rund 34'000 Städte weltweit (GeoNames) ----------
let ORTSDATEN = null, LANDNAME = null;
const falte = s => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
function ortsdaten() {
  if (!ORTSDATEN) ORTSDATEN = fetch('orte.txt').then(r => { if (!r.ok) throw new Error('Ortsliste ' + r.status); return r.text(); }).then(t => {
    const L = [], Z = []; let teil = '';
    for (const z of t.split('\n')) {
      if (!z) continue;
      if (z[0] === '#') { if (z.startsWith('#ZONEN ')) Z.push(...z.slice(7).split(',')); else if (z === '#CH' || z === '#WELT') teil = z; continue; }
      const f = z.split('|');
      if (teil === '#CH') L.push({n: f[0], k: falte(f[0]), plz: f[1], kt: f[2], lat: +f[3], lon: +f[4], zone: 'Europe/Zurich', ch: true, alt: f[5] ? [falte(f[5])] : null});
      else L.push({n: f[0], k: falte(f[0]), cc: f[1], zone: Z[+f[2]], lat: +f[3], lon: +f[4], alt: f[5] ? f[5].split(';').map(falte) : null});
    }
    return L;
  }).catch(e => { ORTSDATEN = null; throw e; });
  return ORTSDATEN;
}
const landName = cc => { if (!cc || cc.length > 2) return cc || ''; try { LANDNAME = LANDNAME || new Intl.DisplayNames(['de'], {type: 'region'}); return LANDNAME.of(cc) || cc; } catch (e) { return cc; } };
function ortFinden(L, q) {
  q = falte(q.trim()); if (!q) return [];
  const zahl = /^\d+$/.test(q), R = [], wort = k => k.includes(' ' + q) || k.includes('-' + q) || k.includes('/' + q);
  for (let i = 0; i < L.length; i++) {
    const o = L[i]; let s = -1;
    if (zahl) { if (o.plz && o.plz.startsWith(q)) s = o.plz === q ? 1 + o.n.length / 100 : 2 + o.n.length / 100; }
    else if (o.k === q) s = 0; else if (o.alt && o.alt.includes(q)) s = .5; else if (o.k.startsWith(q)) s = 1; else if (wort(o.k)) s = 2;
    else if (o.alt && q.length > 2 && o.alt.some(a => a.startsWith(q))) s = 3; else if (q.length > 3 && o.k.includes(q)) s = 4;
    if (s >= 0) R.push([s, i]);
  }
  R.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return R.slice(0, 8).map(x => L[x[1]]);
}
function ortSuche() {
  const REIHEN = ['1234567890', 'qwertzuiopü', 'asdfghjklöä', 'yxcvbnm-⌫'];
  tafelAuf(`<div class="art">Geburtsort</div><h2>Ort suchen</h2><div class="sfeld"><span class="txt"></span><span class="cur"></span><button data-x aria-label="Löschen">✕</button></div><div class="treffer"></div><div class="tasten">${REIHEN.map(r => `<div class="row">${[...r].map(k => `<button data-k="${k}"${k === '⌫' ? ' class="weg" aria-label="Löschen"' : ''}>${k}</button>`).join('')}</div>`).join('')}<div class="row"><button data-k=" " class="leer">Leerschlag</button></div></div><p class="quelle">Ortsdaten: Amtliches Ortschaftenverzeichnis der Schweiz (swisstopo) und GeoNames (CC BY 4.0).</p><div class="pfeile"><button class="pille" data-z="zurueck">‹ Zurück</button></div>`, {art: 'geburtstag'});
  const txt = $('.sfeld .txt', innen), box = $('.treffer', innen); let L = null, v = '', R = [];
  const aus = () => removeEventListener('keydown', kd);
  const waehle = o => { aus(); EIN.ort = {id: (o.ch ? 'ch:' + o.plz + ':' : 'w:' + o.cc + ':') + o.n, name: o.n, land: o.ch ? '' : landName(o.cc), zone: o.zone, lat: o.lat, lon: o.lon}; geburtstagTafel(); };
  const zeig = () => {
    txt.textContent = v.replace(/(^|[\s\-/])\S/g, m => m.toUpperCase());
    if (!v.trim()) { box.innerHTML = '<p class="leise">Tippe die ersten Buchstaben oder die Postleitzahl.</p>'; return; }
    if (!L) { box.innerHTML = '<p class="leise">Ortsliste wird geladen …</p>'; return; }
    R = ortFinden(L, v);
    box.innerHTML = R.length ? `<div class="orte eins">${R.map((o, i) => `<button data-i="${i}"><b>${esc(o.n)}</b><small>${o.ch ? `${o.plz} · ${o.kt}` : esc(landName(o.cc))}</small></button>`).join('')}</div>` : '<p class="leise">Kein Ort gefunden. Versuch es mit weniger Buchstaben.</p>';
    box.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { ton.knopf(); waehle(R[+b.dataset.i]); }; });
  };
  const tippe = k => { if (k === '⌫') v = v.slice(0, -1); else if (v.length < 30) v += k; zeig(); };
  const kd = e => {
    if (!txt.isConnected) return aus();
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Backspace') { e.preventDefault(); tippe('⌫'); }
    else if (e.key === 'Enter') { if (R[0]) waehle(R[0]); }
    else if (e.key === 'Escape') { aus(); ortTafel(); }
    else if (e.key.length === 1) { e.preventDefault(); tippe(e.key.toLowerCase()); }
  };
  addEventListener('keydown', kd);
  innen.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (ton.taste) ton.taste(); tippe(b.dataset.k); }; });
  $('[data-x]', innen).onclick = () => { ton.knopf(); v = ''; zeig(); };
  $('[data-z]', innen).onclick = () => { ton.knopf(); aus(); ortTafel(); };
  zeig();
  ortsdaten().then(d => { L = d; if (txt.isConnected) zeig(); }).catch(() => { if (txt.isConnected) box.innerHTML = '<p class="leise">Die Ortsliste konnte nicht geladen werden. Nimm einen Ort aus der Liste.</p>'; });
}
// Reiter «Details»: Häuser, Mondknoten, Lilith, Chiron, Asteroiden, Zwergplaneten, Fixsterne, galaktische Punkte
function tiefeHtml(r) {
  const W = BW, ZE = W.ZEICHEN, wo = l => `${ZE[BG.zeichen(l)].n} ${BG.gradText(l)}`, X = r.X || [], STERN = 'M12 3L14.200 9.300H21L15.500 13.200 17.600 19.800 12 15.900 6.400 19.800 8.500 13.200 3 9.300H9.800Z', PUNKT = 'M15.500 12A3.500 3.500 0 1 1 8.500 12 3.500 3.500 0 1 1 15.500 12';
  const nm = p => p === 'AC' ? 'Aszendent' : p === 'MC' ? 'Himmelsmitte' : W.PLANET[p].n, rz = (w, b, s, em, kl = '') => `<li class="${kl}">${zSym(w)}<span><b>${b}</b>${s ? `<small>${s}</small>` : ''}</span><em>${em}</em></li>`;
  const pos = x => `${wo(x.l)}${x.haus ? `<small>Haus ${x.haus}</small>` : ''}${x.rueck ? '<small class="r">rückläufig</small>' : ''}`;
  let h = '';
  if (r.spitzen) h += `<h3 style="margin-top:4px">Deine Häuser</h3><p class="leise">Die Häuser teilen den Himmel über dem Geburtsort in zwölf Lebensbereiche. Gerechnet nach Koch. Jedes Haus beginnt an seiner Spitze.</p><ul class="pzeichen haeuser">${r.spitzen.map((s, i) => `<li><i class="nr">${i + 1}</i><span><b>${W.HAUS[i]}</b>${i % 3 === 0 ? `<small>${['Aszendent', 'Himmelstiefe', 'Deszendent', 'Himmelsmitte'][i / 3]}</small>` : ''}</span><em>${wo(s)}</em></li>`).join('')}</ul><h3>Häuserachsen</h3><p class="leise">Gegenüberliegende Häuser gehören zusammen wie zwei Seiten einer Waage.</p><ul class="pzeichen achsen">${W.HAUSACHSE.map(([n, t, x]) => `<li><i class="nr">${n}</i><span><b>${t}</b><small>${x}</small></span><em></em></li>`).join('')}</ul>`;
  else h += '<p class="leise" style="margin-top:4px">Mit der Uhrzeit der Geburt kommen hier noch die Häuser dazu.</p>';
  const kn = X.find(x => x.p === 'knoten');
  h += `<h3>Mondknoten, Lilith und Chiron</h3><p class="leise">Im grossen Rad stehen sie in Gold. Antippen erklärt sie.</p><ul class="pzeichen">${X.filter(x => ['knoten', 'lilith', 'chiron'].includes(x.p)).map(x => rz(W.PLANET[x.p].w, W.PLANET[x.p].n, W.PLANET[x.p].thema, pos(x), 'gold')).join('')}${kn ? rz(W.PLANET.knoten.w, 'Südknoten', 'Gegenüber dem Mondknoten', wo(kn.l + 180), 'gold sued') : ''}</ul>`;
  for (const [g, t, x0] of [['a', 'Asteroiden', 'Kleine Felsbrocken zwischen Mars und Jupiter. In der Astrologie stehen sie für feine Seiten des Lebens.'], ['f', 'Zwergplaneten und ferne Welten', 'Eisige Welten jenseits von Neptun, die meisten erst seit 2000 entdeckt. Sie wandern sehr langsam und prägen ganze Jahrgänge.']]) {
    const L = X.filter(x => W.PUNKT[x.p] && W.PUNKT[x.p][1] === g); if (!L.length) continue;
    h += `<h3>${t}</h3><p class="leise">${x0}</p><ul class="pzeichen klein">${L.map(x => { const [n, , f, s] = W.PUNKT[x.p]; return rz(PUNKT, n, `${s}. ${f}`, pos(x)); }).join('')}</ul>`;
  }
  if (r.sterne) {
    const F = W.FIXSTERN, tr = r.fix || [], von = i => tr.filter(f => f.s === i), kon = i => von(i).map(f => `mit ${nm(f.p)} (${f.ab.toFixed(1).replace('.', ',')}°)`).join(', ');
    h += `<h3>Fixsterne</h3><p class="leise">Ein Fixstern zählt, wenn er höchstens 1,5° neben einem Planeten, dem Aszendenten oder der Himmelsmitte steht.</p>${tr.length ? `<ul class="pzeichen fix">${[...new Set(tr.map(f => f.s))].filter(i => !F[i][6]).map(i => rz(STERN, F[i][0], `${kon(i)}. ${F[i][5]}`, wo(r.sterne[i].l), 'fixtr')).join('')}</ul>` : ''}${tr.some(f => !F[f.s][6]) ? '' : '<p>Bei dir steht keiner der grossen Fixsterne eng bei einem Planeten.</p>'}
      <ul class="pzeichen klein">${r.sterne.filter(s => !s.gal && !von(s.i).length).map(s => rz(STERN, s.n, F[s.i][5], wo(s.l))).join('')}</ul>
      <h3>Galaktische Punkte</h3><p class="leise">Richtungen zu den grössten Dingen im All, auf den Tierkreis gelegt.</p><ul class="pzeichen klein">${r.sterne.filter(s => s.gal).map(s => rz(PUNKT, s.n, (von(s.i).length ? `<b class="mit">${kon(s.i)}.</b> ` : '') + F[s.i][5], wo(s.l), von(s.i).length ? 'fixtr' : '')).join('')}</ul>`;
  }
  return h + '<p class="quelle">Die Bahnen von Chiron, den Asteroiden und Zwergplaneten sowie der wahre Mondknoten stammen von der NASA (JPL Horizons). Lilith ist der mittlere Punkt. Die Deutungen sind Überlieferung und nicht bewiesen.</p>';
}
// Vorname: Herkunft, Bedeutung, verwandte Namen und die Rechnung zur Namenszahl
function nameHtml(r) {
  const n = r.e.name, L = Vornamen.finde(n), z = r.name && BW.ZAHL[r.name], wert = [...n.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z]/g, '')].map(c => [c.toUpperCase(), (c.charCodeAt(0) - 97) % 9 + 1]), summe = wert.reduce((s, q) => s + q[1], 0);
  const eins = q => { const F = q.formen.filter(f => f.toLowerCase() !== q.name.toLowerCase()), offen = q.sinn === 'Herkunft offen'; return `<div class="vorname"><small>${q.art === 'u' ? 'Herkunft umstritten' : `${q.unsicher ? 'Vermutlich ' : ''}${q.her}`}</small><b>${esc(q.name)}</b>${offen ? '<em>Bedeutung nicht bekannt</em>' : `<em>${q.unsicher || q.art === 'u' ? 'vielleicht ' : ''}«${q.sinn.replace('vielleicht: ', '')}»</em>`}${q.mehr ? `<p>${q.mehr}</p>` : ''}${F.length ? `<div class="formen"><small>Verwandte Namen</small><p>${F.slice(0, 12).join(', ')}</p></div>` : ''}</div>`; };
  return `${L.length ? L.map(eins).join('') : `<div class="vorname"><b>${esc(n)}</b><p>Diesen Vornamen kenne ich noch nicht. Die Sammlung enthält rund ${reiz(Math.floor(Vornamen.alle().namen / 100) * 100)} Schreibweisen aus vielen Sprachen.</p></div>`}${z ? `<h3>Deine Namenszahl</h3><div class="buchst">${wert.map(q => `<span><b>${q[0]}</b><i>${q[1]}</i></span>`).join('')}</div><div class="zahl2"><i>${r.name}</i><div><small>Zusammengezählt ${summe}${summe !== r.name ? `, das gibt ${r.name}` : ''}</small><b>${z[0].replace('Meisterzahl: ', '')}</b><p>${z[1]}</p></div></div>` : ''}<p class="quelle">Herkunft und Bedeutung stammen aus der Namenforschung. «Vermutlich» heisst: Die Fachleute sind sich nicht einig. Die Namenszahl ist Überlieferung und kein Beweis.</p>`;
}
function geburtstagZeigen(p, tab = 'himmel') {
  EIN = Object.assign({}, p); const e = Object.assign({}, p, {ort: BW.ort(p.ort)}), r = BG.rechne(e), d = r.d, n = jetzt(), h0 = new Date(), tg = Math.round((Date.UTC(h0.getFullYear(), h0.getMonth(), h0.getDate()) - Date.UTC(e.j, e.m, e.t)) / 864e5), wt = BW.WOCHE[BB.wochentag(e)], uz = x => BG.uhr(H.ms(x), e.ort.zone) + ' Uhr';
  const UM = [['merkur', 87.969], ['venus', 224.701], ['mars', 686.98], ['jupiter', 4332.59], ['saturn', 10759.22], ['uranus', 30688.5]], mt = r.mond.hell < .03 || r.mond.hell > .97 ? BB.mondText(r.mond) : `Mond ${BB.mondText(r.mond)}`;
  const naechst = UM.map(([q, u]) => { const z = Math.ceil(Math.max(0, n - d) / u + 1e-6); return {p: q, d: d + z * u, z}; }).sort((a, b) => a.d - b.d)[0], S = r.P[0], M = r.P[1], ZE = BW.ZEICHEN, w = r.wechsel || {};
  tafelAuf(`<div class="art">${e.name ? esc(e.name) : 'Geburtstag'}</div><h2>${BB.datum(e)}</h2><p class="lead">Ein ${wt[0]}${e.zeit ? `, ${BB.zeitText(e)}` : ''} in ${esc(e.ort.name)}. ${mt}.</p><div class="reiter${e.name ? ' eng' : ''}">${[['himmel', 'Himmel'], ['zeichen', 'Sternzeichen'], ['tiefe', 'Details'], ['zahlen', 'Zahlen'], ...(e.name ? [['name', 'Name']] : []), ['mehr', 'Mehr']].map(([a, x]) => `<button data-t="${a}">${x}</button>`).join('')}</div><div class="blatt"></div><div class="pfeile drei"><button class="pille" data-z="neu">‹ Ändern</button><button class="pille" data-z="heute">Heute</button><button class="pille voll" data-z="blatt">Blatt drucken</button></div>`, {art: 'geburtstag', r});
  const blatt = $('.blatt', innen), karte = (sym, ueber, name, text) => `<div class="zkarte"><span>${zSym(sym)}</span><div><small>${ueber}</small><b>${name}</b></div><p>${text}</p></div>`, g0 = l => BG.gradText(l).split('\u202F')[0], paar = (a, b, x) => `<div class="paar"><small>${a}</small><b>${b}</b>${x ? `<p>${x}</p>` : ''}</div>`;
  const zeig = t => {
    innen.querySelectorAll('.reiter button').forEach(b => b.classList.toggle('an', b.dataset.t === t)); let h = '';
    if (t === 'himmel') h = `<h3 style="margin-top:4px">Wo die Planeten standen</h3><ul class="sicht">${H.HELLE.map(q => { const x = r.P.find(y => y.p === q); return `<li><button data-p="${q}"><span data-bild="${q}" data-px="42"></span><span><b>${K[q].n}</b></span><em>vor dem Sternbild ${x.bild}${e.zeit ? `<small>${x.hoch > 0 ? `am Himmel im ${H.richtung(x.az)}` : 'unter dem Horizont'}</small>` : ''}</em></button></li>`; }).join('')}</ul>${tg > 0 ? `<h3>So alt bist du auf anderen Planeten</h3><div class="alter">${UM.map(([q, u]) => `<div><span data-bild="${q}" data-px="40"></span><b>${(tg / u) >= 10 ? Math.floor(tg / u) : (tg / u).toFixed(1).replace('.', ',')}</b><small>${K[q].n}</small></div>`).join('')}</div><div class="jetzt"><b>${reiz(tg)} Tage</b><small>bist du alt. In dieser Zeit bist du mit der Erde rund ${reiz(Math.round(tg * 2.5732 / 100) / 10)} Milliarden km um die Sonne geflogen.</small></div><p style="margin-top:12px">Dein nächster Planeten-Geburtstag: <b>${datumText(naechst.d)}</b>. Dann wirst du ${naechst.z} auf ${naechst.p === 'venus' ? 'der Venus' : K[naechst.p].n}.</p>` : ''}`;
    else if (t === 'zeichen') h = `<canvas class="horo" title="Antippen zum Vergrössern"></canvas><p class="horotipp">Antippen zum Vergrössern</p>${karte(ZE[S.z].w, 'Sternzeichen', `${ZE[S.z].n} <em>${g0(S.l)}</em>`, (w.sonne ? `An diesem Tag wechselte die Sonne um ${uz(w.sonne.d)} vom Zeichen ${ZE[w.sonne.von].n} ins Zeichen ${ZE[w.sonne.nach].n}. ` : '') + ZE[S.z].S)}${r.az != null ? karte(ZE[r.az].w, 'Aszendent', `${ZE[r.az].n} <em>${g0(r.asc)}</em>`, ZE[r.az].A) : karte('M12 3V12L18 15.500M21 12A9 9 0 1 1 3 12 9 9 0 1 1 21 12', 'Aszendent', 'Uhrzeit fehlt', 'Er wechselt etwa alle zwei Stunden. Tippe auf «Ändern» und stell die Uhrzeit ein. Das Zivilstandsamt am Geburtsort kann sie meistens nachschauen.')}${w.mond ? karte(ZE[w.mond.nach].w, 'Mondzeichen', `${ZE[w.mond.von].n} / ${ZE[w.mond.nach].n}`, `Der Mond wechselte an diesem Tag um ${uz(w.mond.d)} das Zeichen. Mit der Uhrzeit weiss man, welches deines ist.`) : karte(ZE[M.z].w, 'Mondzeichen', `${ZE[M.z].n}${e.zeit ? ` <em>${g0(M.l)}</em>` : ''}`, ZE[M.z].M)}<h3>Alle Planeten</h3><ul class="pzeichen">${r.P.map(x => `<li>${zSym(BW.PLANET[x.p].w)}<span><b>${BW.PLANET[x.p].n}</b><small>${BW.PLANET[x.p].thema}</small></span><em>${ZE[x.z].im}${!e.zeit && x.p === 'mond' ? '' : ' ' + BG.gradText(x.l)}${x.haus ? `<small>Haus ${x.haus}: ${BW.HAUS[x.haus - 1]}</small>` : ''}${x.rueck ? '<small class="r">rückläufig</small>' : ''}</em></li>`).join('')}</ul><h3>Deine Elemente</h3>${balken(BW.ELEMENT.map((x, i) => [x.n, r.element[i], x.f]).filter(x => x[1])).replace(/ %</g, '<')}<p class="quelle">Die Orte sind genau gerechnet${r.sommer ? ', die Sommerzeit von damals ist berücksichtigt' : ''}${e.zeit ? ', die Häuser nach Koch (Geburtsorthäuser)' : ''}. Die Planetenbahnen stammen von der NASA (JPL Horizons). Was die Zeichen über dich sagen, ist alte Überlieferung und nicht bewiesen. Durch das Taumeln der Erdachse steht die Sonne heute meist vor einem anderen Sternbild als dem Sternzeichen, bei dir vor dem Sternbild ${S.bild}.</p>`;
    else if (t === 'tiefe') h = tiefeHtml(r);
    else if (t === 'name') h = nameHtml(r);
    else if (t === 'zahlen') { const z = BW.ZAHL[r.leben], jz = BG.jahreszahl(e.t, e.m, h0.getFullYear()), kl = (a, q, x) => `<div class="zahl2"><i>${q}</i><div><small>${a}</small><b>${BW.ZAHL[q][0].replace('Meisterzahl: ', '')}</b><p>${x || BW.ZAHL[q][1]}</p></div></div>`; h = `<div class="leben"><i>${r.leben}</i><small>Deine Lebenszahl</small><b>${z[0]}</b><p>${z[1]}</p><small>${r.weg}</small></div>${kl('Geburtstagszahl', r.tagzahl)}${r.name ? kl('Namenszahl', r.name) : '<p style="margin-top:14px;color:#b9b2a6">Mit deinem Namen gibt es auch die Namenszahl und die Bedeutung des Namens.</p>'}<div class="zahl2"><i>${jz}</i><div><small>Dein Jahr ${h0.getFullYear()}</small><b>${BW.JAHR[jz]}</b></div></div><p class="quelle">Numerologie zählt die Ziffern des Datums zusammen, beim Namen hat jeder Buchstabe eine Zahl von 1 bis 9. Das ist Überlieferung und kein Beweis.</p>`; }
    else { const C = r.china, MY = r.maya, a = tg / 365.2425, st = BW.sternZu(a), so = r.sonne, nj = BG.neujahr(C.jahr); h = `${tg > 1000 ? paar('Dein Geburtsstern', st[0], Math.abs(st[2] - a) < 6 ? `Sternbild ${st[1]}. ${BB.sternText(st, a)}` : `Er ist ${String(st[2]).replace('.', ',')} Lichtjahre entfernt.`) : ''}${paar('Sonne an diesem Tag', so.auf && so.unter ? `${uz(so.auf).replace(' Uhr', '')} bis ${uz(so.unter)}` : so.hell ? 'ging nicht unter' : 'ging nicht auf', `Aufgang und Untergang in ${esc(e.ort.name)}.`)}${paar('Chinesisches Jahr', `${BW.STOFF[C.element]}-${BW.TIER[C.tier][0]}`, `Gilt als ${BW.TIER[C.tier][1].replace(/, ([^,]*)$/, ' und $1')}. Das Jahr begann am ${nj[1]}. ${MONATE[nj[0]]} ${C.jahr}.`)}${paar('Tag bei den Maya', `${MY.zahl} ${BW.MAYA[MY.tag][0]} (${BW.MAYA[MY.tag][1]})`, `In der langen Zählung: ${MY.lang.join('.')}`)}${paar('Wochentag', wt[0], `Er ist seit der Antike ${wt[1]} geweiht.`)}${paar('Geburtsstein', `<i class="stein" style="--f:${BW.STEINF[e.m]}"></i>${BW.STEIN[e.m]}`)}${paar('Geburtsblume', BW.BLUME[e.m])}`; }
    blatt.innerHTML = fest(h); innen.scrollTop = 0; bilderSetzen(); blatt.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { ton.knopf(); zuPlanet(b.dataset.p); }; });
    const c = $('.horo', blatt); if (c) { const W2 = Math.min(blatt.clientWidth || 400, 520), q = Math.min(2, devicePixelRatio || 1) * 1.5; c.width = c.height = W2 * q; c.style.width = c.style.height = W2 + 'px'; const x = c.getContext('2d'); x.scale(q, q); BB.schriften().then(() => { x.clearRect(0, 0, W2, W2); BB.rad(x, W2 / 2, W2 / 2, W2 * .455, r, false); }); c.onclick = () => { ton.knopf(); radGross(r); }; }
  };
  innen.querySelectorAll('.reiter button').forEach(b => { b.onclick = () => { ton.knopf(); zeig(b.dataset.t); }; }); offen.zeig = zeig; zeig(tab);
  innen.querySelectorAll('.pfeile [data-z]').forEach(b => { b.onclick = () => { ton.knopf(); if (b.dataset.z === 'neu') geburtstagTafel(); else if (b.dataset.z === 'blatt') blattZeigen(r); else { springe(jetzt()); zurUebersicht(); Z.pause = false; Z.stufe = 0; pauseZeigen(); } }; });
  V.fokus = null; leisteZeigen(); const z = szene({art: 'tag', d}); Z.pause = true; pauseZeigen(); springe(d, 4); Z.zone = e.ort.zone; fliege(z, 3.2);
}
// Blatt zum Drucken: Vorschau, dann drucken oder als PDF sichern
// Horoskop-Rad gross: Antippen öffnet, zwei Finger oder Mausrad zoomen, ziehen verschiebt, Doppeltippen springt
// Grosses Horoskop-Rad: vergrössern, verschieben, und jedes Zeichen antippen → Erklärung in der Legende
function radGross(r) {
  const W = BW, o = document.createElement('div'), quer = innerWidth >= innerHeight * 1.05;
  const PB = quer ? Math.round(Math.max(290, Math.min(470, innerWidth * .36))) : 0, bw = innerWidth - PB, bh = quer ? innerHeight : Math.round(innerHeight * .56);
  const S = Math.floor(Math.min(bw * (quer ? .96 : .97), bh - 30));
  o.className = 'radgross' + (quer ? ' quer' : '');
  o.innerHTML = `<div class="radbox" style="${quer ? `width:${bw}px;height:100%` : `width:100%;height:${bh}px`}"><div class="flaeche"><canvas></canvas><i class="ring"></i></div><p>Zeichen antippen erklärt es · zwei Finger vergrössern</p></div><aside class="radleg"><div class="info"></div><div class="liste"></div></aside><button class="zu" aria-label="Schliessen">✕</button>`;
  document.body.appendChild(o);
  const box = o.querySelector('.radbox'), fl = o.querySelector('.flaeche'), c = o.querySelector('canvas'), ring = o.querySelector('.ring'), info = o.querySelector('.info'), liste = o.querySelector('.liste'), leg = o.querySelector('.radleg');
  const q = Math.min(3200, S * (devicePixelRatio || 1) * 3) / S; let ZI = [];
  c.width = c.height = Math.round(S * q); c.style.width = c.style.height = S + 'px';
  const x = c.getContext('2d'); x.scale(q, q); BB.schriften().then(() => { x.clearRect(0, 0, S, S); ZI = BB.rad(x, S / 2, S / 2, S * .455, r, false) || []; });
  // ---- Texte ----
  const gl = (w, k = '') => `<svg viewBox="0 0 24 24" class="gl ${k}"><path d="${w}"/></svg>`, gross = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ART = {konjunktion: ['Konjunktion', 0], sextil: ['Sextil', 60], quadrat: ['Quadrat', 90], trigon: ['Trigon', 120], opposition: ['Opposition', 180]};
  const ohne = p => !r.e.zeit && p.p === 'mond', ort = l => `${W.ZEICHEN[BG.zeichen(l)].n} ${BG.gradText(l)}`, pn = p => W.PLANET[p].n;
  const zeile = (k, inhalt, d) => `<button class="zl" data-k="${k}">${inhalt}</button>`;
  const planetText = p => {
    const P = r.P.find(v => v.p === p) || (r.X || []).find(v => v.p === p), z = W.ZEICHEN[P.z], A = r.aspekte.filter(s => s.a === p || s.b === p);
    return `<div class="kopf">${gl(W.PLANET[p].w)}<div><b>${pn(p)}</b><span>${W.PLANET[p].thema}</span></div></div>
      <p class="wo">steht ${z.im}${ohne(P) ? '' : ' auf ' + BG.gradText(P.l)}${P.haus ? `, im ${P.haus}. Haus` : ''}${P.rueck ? ' · rückläufig' : ''}</p>
      <p>${W.PLANETLANG[p]}</p>${p === 'knoten' ? `<p class="wo">Südknoten gegenüber: ${ort(P.l + 180)}</p>` : ''}<p>${gross(z.im)} heisst das: ${z.wort}.${p === 'sonne' ? ' Darum ist dein Sternzeichen ' + z.n + '.' : p === 'mond' ? ' Darum ist dein Mondzeichen ' + z.n + '.' : ''}</p>
      ${P.haus ? `<p><b>${P.haus}. Haus, ${W.HAUS[P.haus - 1]}:</b> ${W.HAUSLANG[P.haus - 1]}</p>` : ''}
      ${P.rueck ? (p === 'knoten' ? '<p><b>Rückläufig:</b> Der Mondknoten wandert meistens rückwärts durch den Tierkreis, in 18,6 Jahren einmal ganz herum.</p>' : '<p><b>Rückläufig:</b> Von der Erde aus scheint er gerade rückwärts zu wandern, weil die Erde ihn auf ihrer Bahn überholt. Seine Kraft wirkt dann eher nach innen.</p>') : ''}
      ${A.length ? `<p class="unter">Aspekte: Winkel zu anderen Planeten</p><ul>${A.map(s => `<li><i class="asp ${s.art}"></i>mit ${pn(s.a === p ? s.b : s.a)}: ${W.ASPEKT[s.art][0]} <small>${ART[s.art][0]} ${ART[s.art][1]}°</small></li>`).join('')}</ul>` : ''}`;
  };
  const zeichenText = i => {
    const z = W.ZEICHEN[i], el = W.ELEMENT[i % 4], kr = W.KREUZ[i % 3], da = r.P.filter(v => v.z === i && !ohne(v)).map(v => pn(v.p));
    if (r.az === i) da.push('Aszendent'); if (r.mz === i) da.push('Himmelsmitte');
    return `<div class="kopf">${gl(z.w, 'el' + i % 4)}<div><b>${z.n}</b><span>${z.ab}</span></div></div>
      <p><b>Element ${el.n}:</b> ${el.t}. Die Farbe im Ring zeigt das Element.</p><p><b>${gross(kr[0])}:</b> ${kr[1]}</p>
      <p><b>Herrscher:</b> ${z.herr} · <b>Typisch:</b> ${z.wort}</p>${da.length ? `<p class="wo">In deinem Horoskop hier: ${da.join(', ')}</p>` : ''}`;
  };
  const hausText = i => { const da = r.P.filter(v => v.haus === i + 1).map(v => pn(v.p));
    return `<div class="kopf"><em class="nr">${i + 1}</em><div><b>${i + 1}. Haus</b><span>${W.HAUS[i]}</span></div></div><p>${W.HAUSLANG[i]}</p>
      <p class="wo">beginnt bei ${ort(r.spitzen[i])}${da.length ? ` · hier stehen: ${da.join(', ')}` : ' · hier steht kein Planet'}</p>
      <p class="leise">Die Häuser teilen den Himmel über dem Geburtsort in zwölf Lebensbereiche (nach Koch). Sie hängen von Uhrzeit und Ort ab.</p>`; };
  const achsText = n => { const l = {AC: r.asc, DC: r.asc + 180, MC: r.mc, IC: r.mc + 180}[n], [na, tx] = W.ACHSE[n];
    return `<div class="kopf"><em class="nr">${n}</em><div><b>${na}</b><span>${ort(l)}</span></div></div><p>${tx}</p>`; };
  const aspText = s => `<div class="kopf"><i class="asp gross ${s.art}"></i><div><b>${ART[s.art][0]} · ${ART[s.art][1]}°</b><span>${pn(s.a)} und ${pn(s.b)}</span></div></div>
    <p>${pn(s.a)} und ${pn(s.b)} ${W.ASPEKT[s.art][0]}. Im Tierkreis stehen sie ${abst(s).toFixed(1).replace(".", ",")}° auseinander, nahe bei ${ART[s.art][1]}°.</p>
    <p class="leise">${/quadrat|opp/.test(s.art) ? 'Rote Linien zeigen Spannung: Da reibt sich etwas, das gibt aber auch Antrieb.' : 'Blaue Linien zeigen Harmonie: Da arbeiten zwei Kräfte gut zusammen. Gestrichelt ist das schwächere Sextil.'}</p>`;
  const abst = s => { const la = r.P.find(v => v.p === s.a).l, lb = r.P.find(v => v.p === s.b).l; return Math.abs(((lb - la) % 360 + 540) % 360 - 180); };
  const TEXT = {planet: z => planetText(z.p), zeichen: z => zeichenText(z.i), haus: z => hausText(z.i), achse: z => achsText(z.n), aspekt: z => aspText(z.s)};
  const zeig = z => {
    info.innerHTML = TEXT[z.t](z) + '<button class="pille alle">Zur ganzen Legende</button>'; info.classList.add('an'); leg.scrollTop = 0;
    info.querySelector('.alle').onclick = () => { ton.knopf(); leer(); };
    if (z.t === 'aspekt') ring.style.display = 'none';
    else { const rr = Math.max(z.r * 1.25, 16); Object.assign(ring.style, {display: 'block', left: z.x - rr + 'px', top: z.y - rr + 'px', width: 2 * rr + 'px', height: 2 * rr + 'px'}); }
  };
  const leer = () => { info.innerHTML = '<p class="hinweis">Tippe auf ein Zeichen im Rad oder auf eine Zeile hier.</p>'; info.classList.remove('an'); ring.style.display = 'none'; };
  // ---- Legende ----
  const ziel = (t, k) => ZI.find(z => z.t === t && (t === 'planet' ? z.p === k : t === 'achse' ? z.n === k : z.i === k)) || {t, p: k, i: k, n: k, x: -999, y: -999, r: 0};
  liste.innerHTML = `<h3>Planeten</h3>${r.P.map(p => zeile('planet:' + p.p, `${gl(W.PLANET[p.p].w)}<b>${pn(p.p)}</b><span>${ohne(p) ? W.ZEICHEN[p.z].n + ' (Zeit fehlt)' : ort(p.l)}${p.rueck ? ' R' : ''}</span><small>${p.haus ? p.haus + '. Haus' : ''}</small>`)).join('')}
    ${(r.X || []).some(p => ['knoten', 'lilith', 'chiron'].includes(p.p)) ? `<h3>Weitere Punkte (gold)</h3>${r.X.filter(p => ['knoten', 'lilith', 'chiron'].includes(p.p)).map(p => zeile('planet:' + p.p, `${gl(W.PLANET[p.p].w, 'gold')}<b>${pn(p.p)}</b><span>${ort(p.l)}${p.rueck ? ' R' : ''}</span><small>${p.haus ? p.haus + '. Haus' : ''}</small>`)).join('')}` : ''}
    ${r.spitzen ? `<h3>Achsen</h3>${['AC', 'MC', 'DC', 'IC'].map(n => zeile('achse:' + n, `<em class="nr">${n}</em><b>${W.ACHSE[n][0]}</b><span>${ort({AC: r.asc, DC: r.asc + 180, MC: r.mc, IC: r.mc + 180}[n])}</span>`)).join('')}` : ''}
    <h3>Tierkreis (äusserer Ring)</h3><div class="zgitter">${W.ZEICHEN.map((z, i) => `<button class="zl" data-k="zeichen:${i}">${gl(z.w, 'el' + i % 4)}<span>${z.n}</span></button>`).join('')}</div>
    <div class="farben">${W.ELEMENT.map((e, i) => `<span><i class="f${i}"></i>${e.n}</span>`).join('')}</div>
    <h3>Linien in der Mitte</h3><p class="lin"><i class="asp quadrat"></i>rot: Spannung (Quadrat 90°, Opposition 180°)</p><p class="lin"><i class="asp trigon"></i>blau: Harmonie (Trigon 120°)</p><p class="lin"><i class="asp sextil"></i>blau gestrichelt: leichte Harmonie (Sextil 60°)</p>
    <p class="leise">Die kleinen Kreise neben den Planeten zeigen Grad und Minuten im Zeichen. Ein Zeichen hat 30 Grad (0 bis 29), ein Grad 60 Minuten (′).</p>
    ${r.spitzen ? `<h3>Häuser (Zahlen innen)</h3>${W.HAUS.map((h, i) => zeile('haus:' + i, `<em class="nr">${i + 1}</em><b>${h}</b><span>ab ${ort(r.spitzen[i])}</span>`)).join('')}` : '<p class="leise">Für Häuser, Aszendent und Himmelsmitte braucht es die Uhrzeit der Geburt.</p>'}`;
  liste.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { ton.knopf(); const [t, k] = b.dataset.k.split(':'); zeig(ziel(t, t === 'zeichen' || t === 'haus' ? +k : k)); }; });
  leer();
  // ---- Zoom und Antippen ----
  let z = 1, tx = 0, ty = 0, vorher = null, tipp = 0, bewegt = 0; const P = new Map();
  const setz = (glatt) => { z = Math.max(1, Math.min(4, z)); const m = S * (z - 1) / 2; tx = Math.max(-m, Math.min(m, tx)); ty = Math.max(-m, Math.min(m, ty)); fl.style.transition = glatt ? 'transform .25s ease' : 'none'; fl.style.transform = `translate(${tx}px,${ty}px) scale(${z})`; ring.style.borderWidth = 2.5 / z + 'px'; };
  const mitte = e => { const b = box.getBoundingClientRect(); return {x: e.clientX - b.left - b.width / 2, y: e.clientY - b.top - b.height / 2}; };
  const zoomUm = (p, z2) => { z2 = Math.max(1, Math.min(4, z2)); tx = p.x - (p.x - tx) * z2 / z; ty = p.y - (p.y - ty) * z2 / z; z = z2; };
  const lage = () => { const a = [...P.values()]; if (a.length < 2) return null; return {d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), p: {x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2}}; };
  const treffer = p => {
    const cx = (p.x - tx) / z + S / 2, cy = (p.y - ty) / z + S / 2; let best = null, bd = 0;
    for (const t of ZI) { if (t.t === 'aspekt') continue; const d = Math.hypot(cx - t.x, cy - t.y) / Math.max(t.r, 20 / z); if (d < 1 && (!best || d < bd)) { best = t; bd = d; } }
    if (best) return best;
    for (const t of ZI) { if (t.t !== 'aspekt') continue; const vx = t.x2 - t.x1, vy = t.y2 - t.y1, k = Math.max(0, Math.min(1, ((cx - t.x1) * vx + (cy - t.y1) * vy) / (vx * vx + vy * vy))), d = Math.hypot(cx - t.x1 - k * vx, cy - t.y1 - k * vy); if (d < 12 / z && (!best || d < bd)) { best = t; bd = d; } }
    return best;
  };
  const zu = () => { removeEventListener('keydown', taste, true); o.classList.add('weg'); setTimeout(() => o.remove(), 220); };
  const taste = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); zu(); } };
  addEventListener('keydown', taste, true);
  o.querySelector('.zu').onclick = e => { e.stopPropagation(); ton.knopf(); zu(); };
  box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); P.set(e.pointerId, mitte(e)); vorher = lage(); bewegt = 0; });
  box.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const alt = P.get(e.pointerId), neu = mitte(e); P.set(e.pointerId, neu); bewegt += Math.hypot(neu.x - alt.x, neu.y - alt.y);
    const l = lage(); if (l && vorher) { zoomUm(l.p, z * l.d / vorher.d); tx += l.p.x - vorher.p.x; ty += l.p.y - vorher.p.y; vorher = l; setz(); }
    else if (P.size === 1 && z > 1) { tx += neu.x - alt.x; ty += neu.y - alt.y; setz(); } });
  const los = e => { if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); P.delete(e.pointerId); vorher = lage();
    if (e.type !== 'pointerup' || P.size || bewegt > 12) return;
    const jetzt = performance.now();
    if (jetzt - tipp < 320) { tipp = 0; zoomUm(p, z > 1.2 ? 1 : 2.5); if (z === 1) tx = ty = 0; setz(true); return; }
    tipp = jetzt; const t = treffer(p);
    if (t) { ton.knopf(); zeig(t); return; }
    const ausserhalb = Math.hypot(p.x - tx, p.y - ty) > S * z * .5;
    if (ausserhalb && z === 1) setTimeout(() => { if (tipp === jetzt) zu(); }, 330); };
  box.addEventListener('pointerup', los); box.addEventListener('pointercancel', los);
  box.addEventListener('wheel', e => { e.preventDefault(); zoomUm(mitte(e), z * Math.exp(-e.deltaY / 300)); if (z === 1) tx = ty = 0; setz(); }, {passive: false});
  window.__rad = {treffer: (px, py) => treffer({x: px, y: py}), ziele: () => ZI, S};
}
async function blattZeigen(r) {
  let o = $('#vorschau'); if (o) o.remove(); o = document.createElement('div'); o.id = 'vorschau'; o.innerHTML = `<header><b>Dein Blatt</b><button class="rund" data-v="zu" aria-label="Schliessen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="seiten"><p>Dein Blatt wird gezeichnet …</p></div><footer></footer>`; body.appendChild(o); requestAnimationFrame(() => o.classList.add('an'));
  const URLS = [], zu = () => { o.classList.remove('an'); setTimeout(() => { o.remove(); const d = $('#druck'); if (d) d.remove(); URLS.forEach(u => URL.revokeObjectURL(u)); }, 350); }; $('[data-v]', o).onclick = () => { ton.knopf(); zu(); }; await new Promise(f => setTimeout(f, 380));
  let b; try { b = await BB.bauen(G, LOOK, r); } catch (x) { console.error(x); $('.seiten', o).innerHTML = '<p>Das hat nicht geklappt. Bitte nochmals versuchen.</p>'; return; } if (!o.isConnected) return; window.__blatt = b;
  for (const s of b.seiten) URLS.push(URL.createObjectURL(s)); const pu = URL.createObjectURL(b.pdf), name = b.titel.replace(/[^\wäöüÄÖÜéèà. -]/g, '') + '.pdf', datei = new File([b.pdf], name, {type: 'application/pdf'}); URLS.push(pu);
  $('.seiten', o).innerHTML = b.seiten.map((_, i) => `<figure><img src="${URLS[i]}" alt="Seite ${i + 1}"><figcaption>${i ? 'Rückseite' : 'Vorderseite'}</figcaption></figure>`).join(''); $('footer', o).innerHTML = '<button class="pille" data-k="pdf">Als PDF sichern</button><button class="pille voll" data-k="druck">Drucken</button><small>Beidseitig drucken: im Druckfenster «über lange Kante» wählen.</small>';
  o.querySelectorAll('figure').forEach(f => { f.onclick = () => { ton.knopf(); const g = !f.classList.contains('gross'); o.querySelectorAll('figure').forEach(x => x.classList.remove('gross')); f.classList.toggle('gross', g); $('.seiten', o).classList.toggle('eine', g); $('.seiten', o).scrollTop = 0; }; });
  let d = $('#druck'); if (d) d.remove(); d = document.createElement('div'); d.id = 'druck'; d.innerHTML = b.seiten.map((_, i) => `<img src="${URLS[i]}" alt="">`).join(''); body.appendChild(d);
  const ios = /iP(ad|hone|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), mobil = ios || /Android/.test(navigator.userAgent), teilbar = mobil && navigator.canShare && navigator.canShare({files: [datei]}), teilen = () => navigator.share({files: [datei], title: b.titel}).catch(() => {});
  $('[data-k="pdf"]', o).onclick = () => { ton.knopf(); if (teilbar) { teilen(); return; } const a = document.createElement('a'); a.href = pu; a.download = name; body.appendChild(a); a.click(); a.remove(); };
  // iPhone und iPad: Drucken steht dort im Teilen-Fenster
  $('[data-k="druck"]', o).onclick = () => { ton.tipp(); if (ios && teilbar) teilen(); else window.print(); };
  if (ios && teilbar) $('footer small', o).textContent = 'Im nächsten Fenster «Drucken» wählen, dann «Beidseitig».';
}

// ---------- Ansicht ----------
function ansichtTafel() {
  const S2 = [['milch', 'Milchstrasse', 'Das Band aus Milliarden Sternen'], ['bahnen', 'Umlaufbahnen', 'Die Wege um die Sonne'], ['namen', 'Namen', 'Beschriftung der Planeten'], ['steine', 'Kleinplaneten', 'Tausende Brocken zwischen Mars und Jupiter'], ['echt', 'Echte Abstände', 'Zeigt, wie leer das All wirklich ist']];
  const z = () => { tafelAuf(`<div class="art">Ansicht</div><h2>Was willst du sehen?</h2><ul class="schalter">${S2.map(([a, n, x]) => `<li><button data-s="${a}" class="${AN[a] ? 'an' : ''}"><span><b>${n}</b><small>${x}</small></span><i></i></button></li>`).join('')}</ul>${Math.min(innerWidth, innerHeight) < 600 ? '' : '<button class="pille" style="margin-top:20px;width:100%;justify-content:center" data-dreh>Zur anderen Tischseite drehen</button>'}<p class="quelle">In der normalen Ansicht sind Planeten vergrössert und Abstände gestaucht, sonst wären sie nur Pünktchen. Läuft die Zeit schnell, drehen sich Planeten und Monde langsamer, als sie müssten. Sonst würde alles flimmern.<br><br>Planetenbilder: Solar System Scope (CC BY 4.0), auf Grundlage von NASA-Daten, für die App verkleinert und eingefärbt. Sonne und Uranus haben zusätzlich selbst gezeichnete Einzelheiten. Die Oberflächen der fremden Monde sind nach Bildern der Raumsonden nachgezeichnet. Zahlen: NASA.</p>`, {art: 'ansicht', kurz: true});
    innen.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { ton.knopf(); schalte(b.dataset.s); b.classList.toggle('an', AN[b.dataset.s]); }; }); const dr = $('[data-dreh]', innen); if (dr) dr.onclick = drehen; }; z();
}
function schalte(a) { AN[a] = !AN[a]; store.set('ansicht', AN); $('[data-a="milch"]').classList.toggle('an', AN.milch); if (a === 'echt' && !V.szene) { if (V.fokus) zuPlanet(V.fokus); else uebersicht({nick: V.nick}, 2.6); } }
function drehen() { ton.knopf(); const TS = window.TafelSeite, u = new URL(location.href); if (TS && TS.rahmen) { TS.rahmen.wenden(); return; } if (TS && TS.solo) TS.setzen(true, TS.seite === 180 ? 0 : 180); else if (u.searchParams.get('gedreht') === '1') u.searchParams.delete('gedreht'); else u.searchParams.set('gedreht', '1'); location.replace(u.href); }

// ---------- Knöpfe ----------
const leiste = $('#leiste');
function leisteBauen() {
  kiste.bilder = {}; const l = eins([.75, -.62, .35]);
  for (const p of D.FOLGE) { const R = H.achsen(p, p === 'erde' ? -.35 : 0), z = eins(p === 'uranus' ? [.60, -.76, .22] : p === 'saturn' ? [.32, .30, .9] : [0, .25, .97]), x0 = eins(kreuz([0, 1, 0], z)), y0 = kreuz(z, x0), w = {erde: .25, mars: 2.4, jupiter: 2.9, mond: 0}[p] || 0, c = Math.cos(w), s = Math.sin(w), x = plus(mal(x0, c), mal(y0, s)); kiste.bilder[p] = G.bildchen(Object.assign({}, LOOK[p], {name: p, achsen: [x, kreuz(z, x), z], sonne: p === 'sonne' ? [1, 0, 0] : l, relief: p === 'sonne' ? .7 : LOOK[p].relief, ring: p === 'uranus' ? .9 : LOOK[p].ring}), 320, p === 'saturn' ? 9.9 : 4.62); }
  kiste.bilder.vollmond = G.bildchen(Object.assign({}, LOOK.mond, {name: 'mond', achsen: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], sonne: eins([1, -.10, .24])}), 400, 4.62);
  leiste.innerHTML = D.FOLGE.map(p => `<button data-p="${p}"><span data-bild="${p}"></span>${K[p].n}</button>`).join(''); leiste.querySelectorAll('[data-bild]').forEach(e => { const c = kopie(e.dataset.bild, 62); c.removeAttribute('style'); e.replaceWith(c); });
  leiste.onclick = e => { const b = e.target.closest('button'); if (!b) return; ton.knopf(); if (V.fokus === b.dataset.p) zurUebersicht(); else { if (V.szene) { Z.pause = false; pauseZeigen(); } zuPlanet(b.dataset.p); } };
}
function leisteZeigen() { leiste.querySelectorAll('button').forEach(b => b.classList.toggle('an', b.dataset.p === V.fokus)); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; ton.knopf();
  if (a === 'zurueck') { if (V.fokus || V.szene) { if (V.szene) { springe(jetzt()); Z.pause = false; Z.stufe = 0; pauseZeigen(); } zurUebersicht(); return; } body.classList.add('laden'); setTimeout(() => location.replace('../wissen.html'), 420); }
  else if (a === 'zu') tafelZu();
  else if (a === 'milch') schalte('milch');
  else if (a === 'pause') { Z.pause = !Z.pause; if (!Z.pause && V.szene && V.szene.kreis && Z.stufe < 2) Z.stufe = 2; pauseZeigen(); }
  else if (a === 'schneller' || a === 'langsamer') { Z.pause = false; pauseZeigen(); Z.stufe = klemm(Z.stufe + (a === 'schneller' ? 1 : -1), -5, 5); }
  else if (a === 'jetzt') { springe(jetzt()); Z.stufe = 0; Z.pause = false; pauseZeigen(); if (V.szene) zurUebersicht(); }
  else if (offen && offen.art === a && !(a === 'kalender' && offen.e)) tafelZu();
  else if (a === 'heute') heuteTafel();
  else if (a === 'kalender') { kalenderTafel(); }
  else if (a === 'geburtstag') geburtstagTafel();
  else if (a === 'ansicht') ansichtTafel();
  textT = 1;
});
addEventListener('resize', () => { G.groesse(); if (!V.flug && !V.fokus && !V.szene) uebersicht({}, .6); });

// ---------- Start ----------
window.__sonne = {Z, V, AN, H, D, G, kiste, zuPlanet, zurUebersicht, zeigeEreignis, kalenderTafel, heuteTafel, geburtstagTafel, geburtstagZeigen, ortTafel, blattZeigen, LOOK, ansichtTafel, springe, schalte, get liste() { listeBauen(); return EREIGNISSE; }, get offen() { return offen; }};
(async () => {
  await Promise.all(['sonne', 'merkur', 'venus', 'erde', 'erde_nacht', 'erde_wolken', 'mond', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'].map(n => G.laden(n, n + '_2k.jpg')).concat(G.laden('ring', 'ring.png')));
  G.groesse(); G.milchMalen(); leisteBauen(); $('[data-a="milch"]').classList.toggle('an', AN.milch); pauseZeigen(); texte(); requestAnimationFrame(bild);
  setTimeout(() => { body.classList.remove('laden'); uebersicht({gier: -1.25}, 4.2); window.__ready = true; }, 120); setTimeout(listeBauen, 5200);
})();
})();
