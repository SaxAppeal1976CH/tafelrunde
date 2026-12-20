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
  jupiter: {art: 2, satt: 1.18, ton: [1.08, .98, .86], luft: [1, .82, .62], luftS: .28, hoehe: .012, platt: .0649}, saturn: {art: 2, satt: 1.12, ton: [1.06, .97, .82], luft: [1, .88, .62], luftS: .28, hoehe: .012, platt: .098, ring: 2},
  uranus: {art: 2, satt: 1.2, ton: [.66, .76, .80], luft: [.6, .95, 1], luftS: .5, hoehe: .02, platt: .0229, ring: 1}, neptun: {art: 2, satt: .74, ton: [1.15, 1.2, 1.12], luft: [.45, .65, 1], luftS: .6, hoehe: .022, platt: .0171}
};
const FARBE = {merkur: [.72, .66, .6], venus: [1, .82, .5], erde: [.42, .72, 1], mars: [1, .5, .32], jupiter: [.95, .72, .5], saturn: [.95, .84, .56], uranus: [.55, .92, .95], neptun: [.42, .58, 1], mond: [.8, .8, .85], sonne: [1, .78, .4]};
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t, mixv = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const plus = (a, b) => a.map((x, i) => x + b[i]), minus = (a, b) => a.map((x, i) => x - b[i]), mal = (a, s) => a.map(x => x * s), {eins, kreuz, len} = G;
const K0 = .42, G0 = 1.7; // Stauchung der Abstände und Vergrösserung in der Übersicht
const reiz = x => x.toLocaleString('de-CH').replace('.', ',').replace(/[’']/g, '\u2009');
const dauerText = l => { const s = Math.round(l), m = Math.round(l / 60); return l < 2 ? l.toFixed(1).replace('.', ',') + ' Sekunden' : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${Math.floor(m / 60)} h ${m % 60} min`; };

// ---------- Zustand ----------
const jetzt = () => H.tage(Date.now());
const TEMPO = [[1 / 86400, 'Echtzeit'], [1 / 24, '1 Stunde'], [1, '1 Tag'], [7, '1 Woche'], [30.4375, '1 Monat'], [365.25, '1 Jahr']];
const Z = {d: jetzt(), stufe: 2, pause: false, dreh: jetzt(), sprung: null, mondD: 0};
const V = {ziel: 'sonne', fokus: null, dist: 300, gier: -1.9, nick: 1.25, k: K0, gr: G0, ox: 0, oy: 0, flug: null, ruhe: 0, mitte: [0, 0, 0], schwung: 0, szene: null};
const AN = Object.assign({milch: true, bahnen: true, namen: true, echt: false, steine: true}, store.get('ansicht', {})); AN.echt = false;
const FOV = .7; let milchS = AN.milch ? 1 : 0, kiste = {}, zeitS = 0, EREIGNISSE = null, offen = null;

// ---------- Orte im Bild ----------
const karte = (p, k) => { const r = len(p); return mal(p, 55 * Math.pow(r / 30.07, k) / r); };
// Beim Heranzoomen schrumpfen die übrigen Körper, sonst hängen sie riesig im Hintergrund
const FX = {}; const radius = n => GR[n] * V.gr * (FX[n] == null ? 1 : FX[n]);
const nahSzene = s => s && (s.sofi || s.mofi || s.achse || s.regen || s.apophis || s.art === 'supermond');
function groessen(dt) { const f = V.fokus || (nahSzene(V.szene) ? 'erde' : null), e = f === 'erde' || f === 'mond'; for (const n in GR) { const z = !f ? (n === 'sonne' && V.szene && V.szene.sf ? V.szene.sf : n === 'sonne' && V.k < .7 ? .8 : 1) : n === f || (e && (n === 'erde' || n === 'mond')) ? 1 : n === 'sonne' ? .3 : .13; FX[n] = FX[n] == null ? z : FX[n] + (z - FX[n]) * Math.min(1, dt * 2.6); } }
const mondFern = () => V.szene && V.szene.mond || 3.4 / Math.pow(Math.max(1, V.gr), 1.2);
function orte() {
  const o = {sonne: [0, 0, 0]}; kiste.helio = {sonne: [0, 0, 0]};
  for (const p of PL) { const v = H.planet(p, Z.d); kiste.helio[p] = v; o[p] = karte(v, V.k); }
  const s = V.szene, R = radius('erde');
  if (s && s.sofi) { const q = H.schatten(Z.d); kiste.schatten = q; o.mond = plus(o.erde, mal(minus(q.c, mal(q.n, s.mond)), R)); }
  else if (s && s.mofi) { const q = H.erdschatten(Z.d); kiste.schatten = q; o.mond = plus(o.erde, mal(plus(q.c, mal(q.n, s.mond)), R)); }
  else o.mond = plus(o.erde, mal(eins(H.mond(Z.mondD || Z.d).v), R * mondFern()));
  o.mitte = plus(mal(o.erde, .52), mal(o.mond, .48)); kiste.ort = o; return o;
}
// Abstand, bei dem ein Kreis mit Radius r ganz im freien Bildteil liegt
function passt(r, nick) { const t = Math.tan(FOV / 2), f = frei(); return Math.max(r / (t * f.h), r / (t * f.w)) * 1.0 + r * Math.cos(nick) * .55; }
function frei() { const W = innerWidth, Hh = innerHeight, a = tafel.classList.contains('offen') || body.classList.contains('tafel'); if (!a) return {w: W / Hh * .94, h: .9, ox: 0, oy: hochkant() ? .13 : V.fokus || V.szene ? 0 : .27};
  const q = hochkant(), r = tafel.getBoundingClientRect(), tw = tafel.offsetWidth + 20, th = tafel.offsetHeight + 10; const oben = kopf.offsetHeight - 4; return q ? {w: W / Hh * .94, h: (1 - (th + oben) / Hh) * .96, ox: 0, oy: (th - oben) / Hh} : {w: (W - tw) / Hh * .92, h: .86, ox: -tw / W, oy: 0}; }
const hochkant = () => (innerWidth <= 1000 || innerHeight > innerWidth) && !(innerHeight <= 520 && innerWidth > innerHeight);
const uNick = () => hochkant() ? .95 : .41;
const ueberDist = () => { const t = Math.tan(FOV / 2), f = frei(), n = uNick(), r = 57, b = r / (t * f.w); return Math.max(Math.sqrt(b * b + Math.pow(r * Math.cos(n), 2)), hochkant() ? passt(48, n) : 0); };
// Flug zu einer neuen Ansicht
function fliege(z, dauer = 2.1) { V.flug = {t: 0, dauer, von: {ziel: V.ziel, mitte: V.mitte.slice(), dist: V.dist, gier: V.gier, nick: V.nick, k: V.k, gr: V.gr}, nach: Object.assign({ziel: V.ziel, gier: V.gier, nick: V.nick, k: AN.echt ? 1 : K0, gr: AN.echt ? .11 : 1}, z)}; V.ziel = V.flug.nach.ziel; V.schwung = 0;
  let dg = V.flug.nach.gier - V.gier; dg -= Math.round(dg / 6.28318) * 6.28318; V.flug.nach.gier = V.gier + dg; }
const sonnenwinkel = p => { const v = H.planet(p === 'mond' ? 'erde' : p, Z.sprung ? Z.sprung.nach : Z.d); return Math.atan2(-v[1], -v[0]); };
function zuPlanet(p) {
  if (p === 'mond') { const m = H.mond(Z.d); } V.szene = null; V.fokus = p; offen = null; leisteZeigen(); planetTafel(p);
  const f = frei(), R = GR[p] * (AN.echt ? .11 : 1), ext = p === 'saturn' ? 2.05 : p === 'sonne' ? 1.5 : 1.34, d = R * ext / (Math.tan(FOV / 2) * Math.min(f.w, f.h)) * 1.02;
  fliege({ziel: p, dist: Math.max(d, R * 3), gier: p === 'sonne' ? V.gier : sonnenwinkel(p) + .82, nick: p === 'saturn' ? .30 : p === 'uranus' ? .12 : .16}, V.dist / d > 5 ? 2.7 : 2.2);
  G.scharf(p); if (p === 'erde') { G.scharf('erde_nacht'); G.scharf('erde_wolken'); } if (p === 'mond' || p === 'jupiter' || p === 'mars') G.scharf('mond');
}
function zurUebersicht(dauer) { V.fokus = null; V.szene = null; leisteZeigen(); tafelZu(true); uebersicht({}, dauer || 2.2); }
function uebersicht(z, dauer) { fliege(Object.assign({ziel: 'sonne', dist: ueberDist(), nick: uNick(), gr: AN.echt ? .11 : G0}, z), dauer); }
function springe(d, dauer, danach) { Z.sprung = {von: Z.d, nach: klemm(d, -73000, 45000), t: 0, dauer: dauer == null ? klemm(.8 + Math.log10(1 + Math.abs(d - Z.d)) * .75, .8, 3.8) : dauer, danach}; }

// ---------- Szenen für besondere Stellungen ----------
function szene(e) {
  const a = e.art, s = {art: a, e}, R = GR.erde, sw = d => { const v = H.planet('erde', d); return Math.atan2(-v[1], -v[0]); }, w = sw(e.d); V.fokus = null; let z;
  const nah = (f, g, n, o = {}) => { const fr = frei(); return Object.assign({ziel: 'erde', k: K0, gr: 1, dist: R * f / (Math.tan(FOV / 2) * Math.min(fr.w, fr.h)), gier: w + g, nick: n}, o); };
  // Rahmen in AE um die Erde, echte Abstände: Linien von der Erde stimmen dann genau
  const gross = (f, n = 1.02) => { const F = f * 55 / 30.07; s.kreis = F * 1.0; s.sf = f > 8 ? .26 : .42; return {ziel: 'erde', k: 1, gr: F / 46 * (f > 8 ? 1.5 : 2.6), dist: passt(F * 1.1, n), gier: w + Math.PI, nick: n}; };
  if (a === 'sonnenfinsternis') { s.sofi = true; s.mond = 3.6; z = nah(2.35, 1.02, .26, {ziel: 'mitte'}); }
  else if (a === 'mondfinsternis') { s.mofi = true; s.mond = 4.2; z = nah(2.7, 2.1, .30, {ziel: 'mitte'}); }
  else if (a === 'jahreszeit') { s.achse = true; z = nah(1.55, (e.q % 2 ? Math.PI / 2 : Math.PI / 2 - .25) * (e.q === 1 ? 1 : 1), .04); }
  else if (a === 'supermond') { s.mond = 3.2; z = nah(3.6, .75, .25); }
  else if (a === 'schnuppen') { s.regen = true; z = nah(1.9, .9, .2); }
  else if (a === 'apophis') { s.apophis = true; z = nah(5.2, .8, .55); }
  else if (a === 'halley') { s.halley = true; const n = .55; z = {ziel: 'sonne', k: K0, gr: G0, dist: passt(48, n), nick: n, gier: .61}; }
  else if (a === 'sonnennah' || a === 'sonnenfern') { s.strecke = true; z = gross(1.35, .9); z.ziel = 'sonne'; s.kreis = 0; }
  else if (a === 'venus' || a === 'transit') { s.zu = [e.p || 'venus', 'sonne']; z = gross(1.9, .95); }
  else if (a === 'opposition') { s.zu = [e.p]; s.gegen = true; z = gross(Math.max(1.6, e.ae * 1.32)); }
  else if (a === 'begegnung') { s.zu = [e.p, e.q]; const v = H.planet('erde', e.d); z = gross(Math.max(1.5, ...s.zu.map(p => len(minus(H.planet(p, e.d), v)))) * 1.3); }
  else if (a === 'parade') { s.zu = H.HELLE.slice(); z = gross(12.2, 1.1); }
  else if (a === 'tag') { z = {ziel: 'sonne', gr: G0, dist: passt(48, .85), nick: .85}; }
  V.szene = s; return z;
}
function zeigeEreignis(e) {
  ereignisTafel(e); const z = szene(e); Z.pause = true; pauseZeigen(); springe(e.d); leisteZeigen(); fliege(z, Math.max(2.2, Z.sprung.dauer));
  if (z.ziel !== 'sonne' && z.k === K0) { G.scharf('erde'); G.scharf('erde_nacht'); G.scharf('erde_wolken'); G.scharf('mond'); }
}

// ---------- Beschriftung ----------
const MK = new Map(); let belegt = [];
function marke(id, text, p, art = '', versatz = 0, aus = false) {
  let m = MK.get(id); if (!m) { m = {e: document.createElement('div')}; marken.appendChild(m.e); MK.set(id, m); }
  if (m.text !== text) { m.e.textContent = text; m.text = text; m.b = 0; } const kl = 'marke ' + art; if (m.kl !== kl) { m.e.className = kl; m.kl = kl; m.b = 0; }
  if (!m.b) { m.b = m.e.offsetWidth; m.h = m.e.offsetHeight; }
  let x = p.x - m.b / 2, y = p.y + versatz; let da = p.w > 0 && p.x > -60 && p.x < G.S.W + 60 && p.y > -40 && p.y < G.S.H + 40;
  if (da) { const P = [[x, y]]; if (aus) P.push([x, p.y - versatz - m.h], [p.x + versatz + 2, p.y - m.h / 2], [p.x - versatz - m.b - 2, p.y - m.h / 2]); da = false; const alt = m.lage || 0;
    for (const i of P.map((_, j) => j).sort((a, b) => (a === alt ? -1 : a) - (b === alt ? -1 : b))) { const u = klemm(P[i][0], 6, Math.max(6, G.S.W - m.b - 6)), v = P[i][1], r = [u - 3, v - 1, u + m.b + 3, v + m.h + 1]; if (belegt.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) continue; belegt.push(r); x = u; y = v; m.lage = i; da = true; break; } }
  m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; m.e.style.opacity = da ? 1 : 0; m.n = bildNr;
}
let bildNr = 0;
// Flächen der Bedienung: dort keine Namen
const BEDIEN = ['#tafel', '#zeit .datum', '#zeit .steuer', '#leiste', '#kopf .titel', '#kopf nav'].map(x => document.querySelector(x));
function sperren() { return BEDIEN.filter(e => e && (e !== tafel || tafel.classList.contains('offen')) && getComputedStyle(e.closest('#zeit,#leiste,#kopf') || e).opacity > .05).map(e => { const r = e.getBoundingClientRect(); return [r.left - 4, r.top - 2, r.right + 4, r.bottom + 2]; }).filter(r => r[2] - r[0] > 12); }
function lochVon(p) { const o = kiste.liste.find(x => x.n === p); if (!o || o.w <= o.R) return null; const q = G.aufBild(o.C), m = G.gl.drawingBufferWidth / G.S.W, F = G.S.H / 2 / G.S.tan, n = o.w * o.w - o.R * o.R, r = o.R * F / Math.sqrt(n); if (!(q.w > 0 && r > 2)) return null;
  const dx = q.x - (G.S.ox * .5 + .5) * G.S.W, dy = q.y - (.5 - G.S.oy * .5) * G.S.H, l = Math.hypot(dx, dy) || 1e-6, L = l / F * o.w, a = o.R * Math.sqrt(Math.max(1e-9, n + L * L)) / n * F, v = L * o.R * o.R / (o.w * n) * F, ux = dx / l, uy = dy / l;
  return {p: [(q.x + ux * v) * m, (G.S.H - q.y - uy * v) * m, r * m], e: [ux, -uy, r / a]}; }

// ---------- Zeichnen ----------
const BAHN = {}; let bahnD = 1e9;
function bahnen() { if (Math.abs(Z.d - bahnD) < 3000) return; bahnD = Z.d; for (const p of PL) BAHN[p] = G.linie(H.bahn(p, Z.d, 720), BAHN[p]); }
const HAL = [17.834, .96714, 162.26, 0, 0, 58.42]; let halley = null; // a, e, i, (L, Perihel), Knoten; Argument 111.33
function halleyOrt(d) { const P = 27509, t0 = 22489.2, M = (d - t0) / P * 2 * Math.PI, el = [HAL[0], HAL[1], HAL[2], 0, HAL[5] + 111.33, HAL[5]]; return H.ausElementen(el, H.kepler(M, HAL[1])); }
const DYN = {}; const dyn = (n, pkt) => (DYN[n] = G.linie(pkt, DYN[n]));
const kreisP = (c, r, n = 128, a0 = 0, a1 = 360) => Array.from({length: n + 1}, (_, i) => { const w = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r, c[2]]; });
let vorherD = null;
function malen(dt) {
  G.groesse(); bahnen(); zeitS += dt; const O = orte(), M = V.mitte, S = G.S, rel = p => minus(p, M), s = V.szene, nahErde = nahSzene(s);
  const zb = k => ({k: V.k, mitte: M, zeit: zeitS, breit: k || 1.1});
  G.kamera(V.dist, V.gier, V.nick, FOV, V.ox, V.oy); milchS += ((AN.milch ? 1 : 0) - milchS) * Math.min(1, dt * 3); G.anfang(milchS);
  const sonneC = rel(O.sonne), Rs = radius('sonne'), fern = len(minus(sonneC, S.auge)); G.korona(sonneC, Rs, zeitS, V.fokus === 'sonne' ? 1 : V.fokus ? 1.3 : 1.7);
  // Körper von hinten nach vorne
  const L = [], dazu = (n, C, R, x) => L.push(Object.assign({n, C, R, w: len(minus(C, S.auge))}, x));
  for (const n of ['sonne', ...PL]) dazu(n, rel(O[n]), radius(n), Object.assign({name: n, achsen: H.achsen(n, Z.dreh)}, LOOK[n]));
  const mondSicht = (V.k < .7 || V.fokus === 'erde' || V.fokus === 'mond' || nahErde) && !(s && (s.apophis || s.achse || s.regen)); if (mondSicht) dazu('mond', rel(O.mond), s && (s.sofi || s.mofi) ? radius('erde') * .2725 : radius('mond'), Object.assign({name: 'mond', achsen: H.achsen('mond', Z.mondD || Z.d)}, LOOK.mond));
  const ML = V.fokus && D.MONDE[V.fokus]; if (ML) { const P = H.achsen(V.fokus, Z.dreh), R = radius(V.fokus); ML.forEach((m, i) => { const w = kiste.mz / m[3] * 6.28318 + i * 2.1, C = plus(rel(O[V.fokus]), plus(mal(P0(V.fokus)[0], Math.cos(w) * R * m[1]), mal(P0(V.fokus)[1], Math.sin(w) * R * m[1])));
    dazu('m:' + m[0], C, R * m[2] * 1.25, {name: m[5], achsen: P, ton: m[4], satt: m[5] === 'venus' ? .6 : .2, relief: m[5] === 'mond' ? 1.2 : 0, text: m[0]}); }); }
  L.sort((a, b) => b.w - a.w); kiste.liste = L;
  for (const o of L) {
    const px = o.R * S.H / 2 / S.tan / o.w; o.px = px; if (o.n.startsWith('m:') && px < .3) continue; o.sonne = o.n === 'sonne' ? [1, 0, 0] : eins(minus(sonneC, o.C)); if (o.n === 'erde') o.wolke = (Z.dreh * .02) % 1;
    if (s && s.sofi) { const q = kiste.schatten; if (o.n === 'erde' || o.n === 'mond') o.sonne = mal(q.n, -1); if (o.n === 'erde' && q) o.schatten = {c: q.c, n: q.n, r: .065}; }
    if (s && s.mofi) { const q = kiste.schatten; if (o.n === 'erde' || o.n === 'mond') o.sonne = mal(q.n, -1); if (o.n === 'mond') o.schatten = {c: mal(q.c, -1 / .2725), n: q.n, r: q.kern / .2725, blut: q.halb / .2725}; }
    o.grund = .006 + .20 * klemm((40 - px) / 30, 0, 1) * (V.fokus || nahErde ? .4 : 1); if (px > .4) G.koerper(o, zeitS);
    if (px < 5 && o.n !== 'mond' && !o.n.startsWith('m:') && o.n !== 'sonne') G.punkt(o.C, o.w * S.tan * 2 / S.H * klemm(9 - px, 4, 9), mal(FARBE[o.n], .85 - px * .1));
  }
  if (AN.steine && !s && !V.fokus) G.brocken(V.k, M, Z.d / 365.25, .55); else if (AN.steine && s && s.halley) G.brocken(V.k, M, Z.d / 365.25, .3);
  if (AN.bahnen && !nahErde) for (const p of PL) { if (p === 'erde' && V.fokus === 'mond') continue; const f = FARBE[p], f2 = V.fokus ? (p === V.fokus ? .20 : V.fokus === 'sonne' ? .12 : .04) : s ? .34 : .46; G.zieh(BAHN[p], Object.assign(zb(V.fokus ? 1 : 1.5), {farbe: [f[0], f[1], f[2], f2], phase: H.phase(p, Z.d), spur: V.fokus ? 0 : 5.5, loch: lochVon(p)})); }
  // Mondbahnen in der Nahansicht
  if (AN.bahnen && ML) { const A = P0(V.fokus), R = radius(V.fokus), c = rel(O[V.fokus]); ML.forEach((m, i) => G.zieh(dyn('mb' + i, Array.from({length: 97}, (_, j) => { const w = j / 96 * 6.28318; return plus(c, plus(mal(A[0], Math.cos(w) * R * m[1]), mal(A[1], Math.sin(w) * R * m[1]))); })), {roh: true, farbe: [.8, .74, .6, .16], breit: 1})); }
  if (AN.bahnen && V.fokus === 'erde') { const R = radius('erde') * 3.4, pk = Array.from({length: 97}, (_, j) => plus(rel(O.erde), mal(eins(H.mond(Z.d + (j / 96 - .5) * 27.3).v), R))); G.zieh(dyn('mb0', pk), {roh: true, farbe: [.8, .8, .9, .2], breit: 1}); }
  if ((kiste.sperrT = (kiste.sperrT || 0) - dt) <= 0) { kiste.sperrT = .3; kiste.sperr = sperren(); } belegt = kiste.sperr.slice(); bildNr++;
  if (s) szeneMalen(s, O, rel);
  // Namen
  // Platz der Planetenscheiben freihalten
  if (!s && !V.fokus) for (const o of L) if (o.n !== 'mond' && !o.n.startsWith('m:')) { const p = G.aufBild(o.C), r = Math.max(o.px * .8, 3); belegt.push([p.x - r, p.y - r, p.x + r, p.y + r]); }
  const FK = V.fokus && L.find(x => x.n === V.fokus), fp = FK && G.aufBild(FK.C);
  if (AN.namen) for (const n of ['sonne', 'erde', 'jupiter', 'saturn', 'venus', 'mars', 'uranus', 'neptun', 'merkur']) {
    const o = L.find(x => x.n === n); if (!o || V.fokus === n || (nahErde && n !== 'erde') || (V.fokus && o.w > V.dist * 40 && n !== 'sonne')) continue; if (nahErde && s.achse) continue;
    const p = G.aufBild(o.C); if (fp && o.w > FK.w && Math.hypot(p.x - fp.x, p.y - fp.y) < FK.px * (V.fokus === 'saturn' ? 2.2 : 1) + 24) continue; marke(n, K[n].n, p, V.fokus ? 'klein' : '', Math.max(o.px, 4) * (n === 'saturn' ? 1.25 : 1) + 7, !s);
  }
  for (const o of L) if (o.n.startsWith('m:') && o.px > .8) marke(o.n, o.text, G.aufBild(o.C), 'klein', o.px + 5); else if (o.n === 'mond' && V.fokus !== 'mond' && (V.fokus === 'erde' || nahErde && !s.achse && !s.regen && !s.apophis)) marke('mond', 'Mond', G.aufBild(o.C), '', o.px + 7);
  for (const [id, m] of MK) if (m.n !== bildNr) { m.e.remove(); MK.delete(id); }
}
const P0cache = {}; function P0(p) { if (!P0cache[p]) { const z = H.pol(p), x = eins(kreuz([0, 1, 0], z)); P0cache[p] = [x, kreuz(z, x)]; } return P0cache[p]; }
function szeneMalen(s, O, rel) {
  const E = rel(O.erde), So = rel(O.sonne), gold = a => [1, .82, .5, a], R = radius('erde');
  if (s.kreis) { // Tierkreis um die Erde
    const r = s.kreis; G.zieh(dyn('t1', kreisP(E, r, 180)), {roh: true, farbe: gold(.5), breit: 1.4}); G.zieh(dyn('t2', kreisP(E, r * 1.09, 180)), {roh: true, farbe: gold(.22), breit: 1});
    H.BILDER.forEach(([w, n], i) => { const q = H.BILDER[(i + 1) % 13][0], b = ((q - w) % 360 + 360) % 360, a = w * Math.PI / 180, m = (w + b / 2) * Math.PI / 180; G.zieh(dyn('tk' + i, [plus(E, [Math.cos(a) * r, Math.sin(a) * r, 0]), plus(E, [Math.cos(a) * r * 1.09, Math.sin(a) * r * 1.09, 0])]), {roh: true, farbe: gold(.5), breit: 1.2});
      if (AN.namen) marke('z' + n, n, G.aufBild(plus(E, [Math.cos(m) * r * 1.16, Math.sin(m) * r * 1.16, 0])), 'tier', -8); });
    for (const p of s.zu || []) { const v = eins(minus(O[p], O.erde)), f = FARBE[p]; G.zieh(dyn('l' + p, [E, plus(E, mal(v, s.gegen || p !== 'sonne' ? r : len(minus(O[p], O.erde))))]), {roh: true, farbe: [f[0], f[1], f[2], .62], breit: 2}); if (p !== 'sonne') G.punkt(plus(E, mal(v, r)), r * .045, mal(f, .9)); }
    if (s.gegen) G.zieh(dyn('lg', [E, So]), {roh: true, farbe: gold(.8), breit: 2.2, strich: 14, zeit: 0});
  }
  if (s.strecke) { G.zieh(dyn('st', [So, E]), {roh: true, farbe: gold(.9), breit: 2.2}); marke('km', reiz(Math.round(len(kiste.helio.erde) * 149.5978707 * 10) / 10) + ' Mio. km', G.aufBild(mal(plus(So, E), .5)), 'gross', 8); }
  if (s.achse) { const z = H.pol('erde'); G.zieh(dyn('a1', [plus(E, mal(z, -R * 1.42)), plus(E, mal(z, R * 1.42))]), {roh: true, farbe: gold(1), breit: 2.4}); marke('np', 'Nordpol', G.aufBild(plus(E, mal(z, R * 1.5))), 'gross', -22);
    const A = H.achsen('erde', 0), k = Array.from({length: 97}, (_, j) => { const w = j / 96 * 6.28318; return plus(E, plus(mal(A[0], Math.cos(w) * R * 1.004), mal(A[1], Math.sin(w) * R * 1.004))); }); G.zieh(dyn('aq', k), {roh: true, farbe: gold(.7), breit: 1.6});
    const l = eins(minus(So, E)), q = eins(kreuz(l, [0, 0, 1])); for (let i = -2; i <= 2; i++) G.zieh(dyn('so' + i, [plus(E, plus(mal(l, R * 2.6), [0, 0, i * R * .42])), plus(E, plus(mal(l, R * 1.18), [0, 0, i * R * .42]))]), {roh: true, farbe: [1, .75, .35, .75], breit: 2, strich: 4, zeit: zeitS}); marke('sl', 'Sonnenlicht', G.aufBild(plus(E, plus(mal(l, R * 2), [0, 0, R * 1.12]))), 'gross', -10); }
  if (s.sofi) { const q = kiste.schatten, M = rel(O.mond), a = plus(E, mal(q.c, R)), f = [.5, .62, 1], g = q.c.reduce((x, y) => x + y * y, 0), ziel = plus(a, mal(q.n, g < 1 ? -Math.sqrt(1 - g) * R : 0)); G.band(M, ziel, R * .2725, R * .56, [...f, .12], [...f, 0]); G.band(M, ziel, R * .2725, R * .05, [...f, .36], [...f, .03]); }
  if (s.mofi) { const q = kiste.schatten, e2 = plus(E, mal(q.n, R * s.mond * 2.1)), f = [.95, .34, .2]; G.band(E, e2, R, R * 1.4, [.5, .6, 1, .06], [.5, .6, 1, 0]); G.band(E, e2, R, R * .54, [...f, .20], [...f, 0]); }
  if (s.regen) { const w = H.planet('erde', Z.d), v = eins([w[1], -w[0], .25]), a = eins(kreuz(v, [0, 0, 1])), b = kreuz(a, v); for (let i = 0; i < 46; i++) { const x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, y = (Math.sin(i * 78.233) * 12543.123 % 1 + 1) % 1, t = ((zeitS * (.16 + x * .12) + y) % 1), p = plus(E, plus(plus(mal(a, (x - .5) * 5 * R), mal(b, (y - .5) * 4.2 * R)), mal(v, (2.8 - t * 5.6) * -R))), n = len(minus(p, E)) / R, al = Math.sin(t * Math.PI) * (n < 1.05 ? 0 : .75);
      if (al > .02) G.zieh(dyn('r' + i, [p, plus(p, mal(v, -R * (.18 + x * .3)))]), {roh: true, farbe: n < 1.25 ? [1, .72, .35, al * 1.2] : [.7, .82, 1, al], breit: 1.5}); } }
  if (s.apophis) { const v = eins([.3, -1, .12]), a = eins(kreuz(v, [0, 0, 1])), p0 = plus(E, mal(a, R * 5.96)), q = t => { const b = t * t * .05; return plus(p0, plus(mal(v, t * R), mal(a, -b * R))); }; G.zieh(dyn('ap', Array.from({length: 61}, (_, i) => q((i - 30) * .3))), {roh: true, farbe: gold(.8), breit: 2}); const t = ((zeitS * .12) % 1 - .5) * 14, p = q(t); G.punkt(p, R * .16, [1, .9, .7]); marke('ap', 'Apophis', G.aufBild(p), 'gross', 10); marke('ap2', '32\u2009000 km', G.aufBild(plus(E, mal(a, R * 3.4))), 'klein', 8); G.zieh(dyn('ap2', [plus(E, mal(a, R)), p0]), {roh: true, farbe: gold(.4), breit: 1.2, strich: 12}); }
  if (s.halley) { if (!halley) halley = G.linie(Array.from({length: 721}, (_, i) => H.ausElementen([HAL[0], HAL[1], HAL[2], 0, HAL[5] + 111.33, HAL[5]], i / 720 * 6.28318))); G.zieh(halley, {k: V.k, mitte: V.mitte, farbe: [.6, .9, 1, .8], breit: 1.8});
    const h = halleyOrt(Z.d), p = rel(karte(h, V.k)), l = eins(minus(p, So)); G.band(p, plus(p, mal(l, 15)), .25, 2.2, [.65, .9, 1, .85], [.35, .65, 1, 0]); G.band(p, plus(p, mal(l, 11)), .12, .7, [.9, 1, 1, .8], [.6, .85, 1, 0]); G.punkt(p, 1.5, [.9, 1, 1]); marke('hal', 'Halley', G.aufBild(p), 'gross', 12); }
}

// ---------- Ablauf ----------
let zuletzt = 0, textT = 0;
function bild(now) {
  const dt = Math.min(.06, zuletzt ? (now - zuletzt) / 1000 : .016); zuletzt = now; rechne(dt); malen(dt); if ((textT += dt) > .12) { textT = 0; texte(); } requestAnimationFrame(bild);
}
const rate = () => Z.pause ? 0 : TEMPO[Math.abs(Z.stufe)][0] * (Z.stufe < 0 ? -1 : 1);
function rechne(dt) {
  const v0 = Z.d; groessen(dt);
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
let altD = '', altT = '';
function texte() {
  const a = datumText(Z.d); if (a !== altD) { altD = a; $('#datum').textContent = a; }
  const st = TEMPO[Math.abs(Z.stufe)][1], r = Math.abs(Z.stufe) < 2 || Z.pause ? zeitText(Z.d) + ' Uhr' : '', t = Z.sprung ? 'Zeitreise …' : Z.pause ? 'Angehalten · ' + r : Z.stufe === 0 ? 'Echtzeit · ' + r : `1 Sekunde = ${st}${Z.stufe < 0 ? ' zurück' : ''}${r ? ' · ' + r : ''}`;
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
  V.ruhe = 0; if (V.fokus) { const R = radius(V.fokus); V.dist = Math.max(R * (V.fokus === 'saturn' ? 2.7 : 1.75), V.dist * f); if (V.dist > R * (V.fokus === 'sonne' ? 16 : 13) && f > 1) { ton.wisch(); zurUebersicht(); } }
  else if (V.szene) V.dist = klemm(V.dist * f, radius('erde') * 2, 400); else V.dist = klemm(V.dist * f, 7, 420);
}
function antippen(x, y) {
  let b = null; for (const o of kiste.liste || []) { if (o.n.startsWith('m:')) continue; const p = G.aufBild(o.C); if (p.w < 0) continue; const d = Math.hypot(p.x - x, p.y - y) - o.px, g = o.n === 'mond' ? 16 : 34; if (d < g && (!b || d < b.d)) b = {n: o.n, d}; }
  if (b && b.n !== V.fokus) { ton.knopf(); Z.pause = V.szene ? false : Z.pause; pauseZeigen(); zuPlanet(b.n); }
}

// ---------- Tafeln ----------
function tafelAuf(html, o) { const neu = !tafel.classList.contains('offen'); innen.innerHTML = html; innen.scrollTop = 0; tafel.classList.add('offen'); body.classList.add('tafel'); offen = o || {}; document.querySelectorAll('#kopf .pille').forEach(b => b.classList.toggle('offen', b.dataset.a === offen.art)); if (neu && !V.fokus && !V.szene) uebersicht({nick: V.nick}, 1.3); }
function tafelZu(nur) { tafel.classList.remove('offen'); body.classList.remove('tafel'); offen = null; document.querySelectorAll('#kopf .pille').forEach(b => b.classList.remove('offen')); if (!nur) zurUebersicht(V.fokus || V.szene ? 2.2 : 1.3); }
const kopie = (n, px) => { const c = document.createElement('canvas'); c.width = c.height = Math.round(px * Math.min(2, devicePixelRatio || 1)); const q = kiste.bilder[n]; if (q) c.getContext('2d').drawImage(q, 0, 0, c.width, c.height); c.style.width = c.style.height = px + 'px'; return c; };
const bilderSetzen = () => innen.querySelectorAll('[data-bild]').forEach(e => e.replaceWith(kopie(e.dataset.bild, +e.dataset.px || 42)));
const balken = t => { const s = t.reduce((a, x) => a + x[1], 0); return `<div class="balken">${t.map(x => `<i style="width:${x[1] / s * 100}%;background:${x[2]}"></i>`).join('')}</div><div class="legende">${t.map(x => `<span style="--f:${x[2]}">${x[0]} ${String(x[1]).replace('.', ',')} %</span>`).join('')}</div>`; };
const JA = {ja: ['ja', 'Ja'], nein: ['nein', 'Nein'], spuren: ['spuren', 'Ein wenig'], offen: ['offen2', 'Noch offen']}, frage = (t, [a, x], ueb) => `<div class="frage ${JA[a][0]}"><header><b>${t}</b><em>${ueb || JA[a][1]}</em></header><p>${x}</p></div>`;
function kmh(v) { const x = v * 3600; return reiz(x > 1e4 ? Math.round(x / 100) * 100 : Math.round(x / 10) * 10); }
function planetTafel(p, tab = 'brief') {
  const k = K[p], i = D.FOLGE.indexOf(p), vor = D.FOLGE[(i + D.FOLGE.length - 1) % D.FOLGE.length], nach = D.FOLGE[(i + 1) % D.FOLGE.length], T2 = [['brief', 'Steckbrief'], ['bau', 'Aufbau'], ['leben', 'Wasser & Leben'], ['spez', 'Besonderes']]; if (p === 'erde') T2.push(['luft', 'Luft'], ['arten', 'Arten']);
  tafelAuf(`<div class="art">${k.typ}</div><h2>${k.n}</h2><p class="lead">${k.satz}</p><div class="reiter">${T2.map(([a, n]) => `<button data-t="${a}">${n}</button>`).join('')}</div><div class="blatt"></div><div class="pfeile"><button class="pille" data-p="${vor}">‹ ${K[vor].n}</button><button class="pille" data-p="${nach}">${K[nach].n} ›</button></div>`, {art: 'planet', p});
  const blatt = $('.blatt', innen);
  const zeig = t => {
    innen.querySelectorAll('.reiter button').forEach(b => b.classList.toggle('an', b.dataset.t === t)); offen.live = null; let h = '';
    if (t === 'brief') {
      const r = k.r * 2 / 12756.2, gr = r >= 1 ? `${r > 20 ? Math.round(r) : r.toFixed(1).replace('.', ',')}-mal so breit wie die Erde` : `${Math.round(r * 100)} % der Erdbreite`, m = p === 'sonne' ? '333\u2009000-mal so schwer wie die Erde' : k.m >= 2 ? `${String(k.m).replace('.', ',')}-mal so schwer wie die Erde` : p === 'erde' ? '' : p === 'mond' ? 'ein Einundachtzigstel der Erde' : `${Math.round(k.m * 100)} % der Erde`;
      h = `<dl class="fakten"><dt>Grösse</dt><dd>${reiz(Math.round(k.r * 2))} km<small>${p === 'erde' ? 'Durchmesser' : gr}</small></dd><dt>Gewicht</dt><dd>${k.kg}${m ? `<small>${m}</small>` : ''}</dd><dt>Tempo</dt><dd>${k.v ? `${kmh(k.v)} km/h<small>${p === 'mond' ? 'auf seiner Bahn um die Erde' : 'auf der Bahn um die Sonne'}</small>` : k.f.tempo}</dd><dt>${p === 'sonne' ? 'Drehung' : 'Ein Tag'}</dt><dd>${k.f.tag}</dd><dt>${p === 'sonne' ? 'Reise' : p === 'mond' ? 'Umlauf' : 'Ein Jahr'}</dt><dd>${k.f.jahr}</dd><dt>Temperatur</dt><dd>${k.f.temp}</dd>${k.f.sonne ? `<dt>Zur Sonne</dt><dd>${k.f.sonne}</dd>` : ''}<dt>${p === 'sonne' ? 'Familie' : 'Monde'}</dt><dd>${k.f.monde}</dd></dl>`;
      if (p !== 'erde') h += `<h3>Abstand zur Erde</h3><div class="jetzt"><b id="jkm"></b><small id="jl"></small><small id="jf"></small></div>${k.nah ? `<p style="margin-top:8px">Am nächsten ${p === 'mond' ? '356\u2009000 km, am weitesten 407\u2009000 km' : `${reiz(k.nah)}, am weitesten ${reiz(k.fern)} Mio. km`}.</p>` : ''}`;
      if (p !== 'erde') h += `<h3>Im Vergleich zur Erde</h3><div class="vergleich" id="vgl"></div>`;
      if (p !== 'erde') h += `<h3>Wie schwer wärst du dort?</h3><div class="gewicht"><button class="rund" data-g="-5" aria-label="weniger">−</button><div><b id="g1"></b><small>auf der Erde</small></div><div><b id="g2"></b><small>auf ${p === 'sonne' ? 'der Sonne' : p === 'venus' ? 'der Venus' : p === 'mond' ? 'dem Mond' : k.n}</small></div><button class="rund" data-g="5" aria-label="mehr">+</button></div>`;
    } else if (t === 'bau') {
      h = `${schnitt(k)}<ul class="schichten">${k.schicht.map(s => `<li><i style="background:${s[3]}"></i><div><b>${s[1]}</b><span>${s[2]}</span></div></li>`).join('')}</ul><h3>Woraus ${p === 'sonne' || p === 'venus' || p === 'erde' ? 'sie' : 'er'} besteht</h3>${balken(k.stoff)}<p style="margin-top:8px;color:#b9b2a6;font-size:15px">${k.stoffText}</p>${k.luft ? `<h3>Lufthülle</h3><p>${k.luft}</p>` : ''}`;
    } else if (t === 'leben') {
      h = frage('Wasser', k.wasser) + frage('Leben', k.leben, k.leben[0] === 'ja' ? 'Ja, überall' : k.leben[0] === 'offen' ? 'Noch offen' : 'Nicht gefunden');
      if (p === 'erde') h += `<h3>Das Wasser der Erde</h3><p>${D.WASSER.text}</p>${balken(D.WASSER.teile)}<h3>${D.WASSER.suess}</h3>${balken(D.WASSER.teile2)}<p style="margin-top:10px">Trinkbar und leicht erreichbar ist also nur ein winziger Teil.</p>`;
    } else if (t === 'spez') h = `<ul class="punkte">${k.spezial.map(x => `<li>${x}</li>`).join('')}</ul>`;
    else if (t === 'luft') h = `<p>Die Luft besteht aus 78 % Stickstoff, 21 % Sauerstoff, 0,9 % Argon und 0,04 % Kohlendioxid.</p>${balken([['Stickstoff', 78, '#5f8fe0'], ['Sauerstoff', 21, '#8fe0ff'], ['Anderes', 1, '#e0b070']])}<h3>Die Stockwerke der Lufthülle</h3><div class="luft">${D.LUFT.slice().reverse().map(([km, n, x, f]) => `<div style="background:${f}"><small>bis ${reiz(km)} km</small><b>${n}</b><span>${x}</span></div>`).join('')}</div>`;
    else if (t === 'arten') { const mx = Math.log10(D.ARTEN.liste[0][1]); h = `<p>${D.ARTEN.text}</p><h3>Bekannte Arten</h3><ul class="arten">${D.ARTEN.liste.map(([n, z]) => `<li>${n}<i style="width:${Math.max(3, z / D.ARTEN.liste[0][1] * 100)}%"></i><b>${reiz(z)}</b></li>`).join('')}</ul><h3>Wie viele leben gerade?</h3><dl class="fakten">${D.ARTEN.zahl.map(([n, z]) => `<dt>${n}</dt><dd>${z}</dd>`).join('')}</dl><p style="margin-top:12px;color:#b9b2a6;font-size:15px">Gerundet, teils geschätzt.</p>`; }
    blatt.innerHTML = h;
    if (t === 'brief' && p !== 'erde') {
      const g = () => { const w = store.get('kg', 70); $('#g1').textContent = w + ' kg'; $('#g2').textContent = reiz(Math.round(w * k.g)) + ' kg'; }; g(); blatt.onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; ton.knopf(); store.set('kg', klemm(store.get('kg', 70) + +b.dataset.g, 10, 200)); g(); };
      const re = k.r / 6378.1, mxp = 132, a = re >= 1 ? mxp : mxp * .8 * re, b = re >= 1 ? mxp / re : mxp * .8, v = $('#vgl'), st = p === 'saturn' ? 2.3 : 1; for (const [n, s] of [[p, a], ['erde', b]]) { const d = document.createElement('div'), px = Math.max(3, s) / (n === 'saturn' ? .40 : .86) ; const c = kopie(n, px); if (n === 'saturn') { c.style.margin = `${-(px - s) / 2 + 6}px auto ${-(px - s) / 2 + 10}px`; } d.append(c, document.createTextNode(K[n].n)); v.appendChild(d); }
      offen.live = () => { const x = len(H.geo(p, Z.d)) * H.AE, l = x / 299792.458; $('#jkm').textContent = x < 1e6 ? reiz(Math.round(x / 100) * 100) + ' km' : reiz(Math.round(x / 1e5) / 10) + ' Mio. km'; $('#jl').textContent = 'Licht braucht ' + dauerText(l); const j = x / 900 / 24; $('#jf').textContent = 'Im Flugzeug mit 900 km/h: ' + (j < 60 ? Math.round(j) + ' Tage' : Math.round(j / 365.25) + ' Jahre'); }; offen.live();
    } else blatt.onclick = null;
  };
  innen.querySelectorAll('.reiter button').forEach(b => { b.onclick = () => { ton.knopf(); zeig(b.dataset.t); }; }); innen.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { ton.knopf(); zuPlanet(b.dataset.p); }; }); zeig(tab); offen.zeig = zeig;
}
// Querschnitt: Kugel mit herausgeschnittenem Viertel
function schnitt(k) {
  const R = 118, cx = 150, cy = 132, S2 = k.schicht.slice().reverse(), id = 'sg' + Math.round(k.r); let d = '', t = '';
  S2.forEach((s, i) => { const r = Math.max(s[0] * R, 3); d += `<path d="M${cx} ${cy}V${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z" fill="${s[3]}"/><path d="M${cx} ${cy}V${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z" fill="url(#${id}b)"/>`; });
  const n = k.schicht.length; k.schicht.forEach((s, i) => { const u = i ? k.schicht[i - 1][0] : 0, rm = (u + s[0]) / 2 * R, w = (-78 + i * (60 / Math.max(1, n - 1))) * -1 * Math.PI / 180, y = 34 + (n - 1 - i) * 33, a = .30 + (n - 1 - i) * .02, x1 = cx + Math.cos(.62 + i * .06) * rm, y1 = cy - Math.sin(.62 + i * .06) * rm; t += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L286 ${y}H296" stroke="#f4e6c8" stroke-opacity=".75" stroke-width="1.1"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.6" fill="#fff6dc" stroke="none"/><text x="301" y="${y + 5}" fill="#f4ecdc" stroke="none" font-size="14.5" font-family="Jost">${s[1]}</text>`; });
  return `<svg class="schnitt" viewBox="0 0 470 262"><defs><radialGradient id="${id}a" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#02030a" stop-opacity=".85"/></radialGradient><radialGradient id="${id}b" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R}"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${R}" fill="${k.farbe}" stroke="none"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}a)" stroke="none"/><g stroke="none">${d}</g>${t}</svg>`;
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
  tafelAuf(`<div class="art">${tagF.format(dat(e.d))}, ${datumText(e.d)}</div><h2>${esc(b.titel)}</h2><p class="lead">${esc(b.kurz)}${t ? ` · ${t}` : ''}</p><h3>Was ist daran besonders?</h3><p>${esc(b.warum)}</p><h3>${e.art === 'jahreszeit' || e.art === 'sonnennah' || e.art === 'sonnenfern' ? 'Was heisst das für uns?' : e.alt ? 'Und sonst?' : 'So siehst du es'}</h3><p>${esc(b.sehen)}</p><div class="pfeile"><button class="pille" data-z="liste">‹ Kalender</button>${n ? '<button class="pille" data-z="weiter">Nächstes ›</button>' : ''}</div>`, {art: 'kalender', e});
  innen.querySelectorAll('[data-z]').forEach(x => { x.onclick = () => { ton.knopf(); if (x.dataset.z === 'weiter') zeigeEreignis(n); else { const r = kiste.roll || 0; kalenderTafel(); innen.scrollTop = r; } }; });
}

// ---------- Heute am Himmel ----------
function heuteTafel() {
  V.fokus = null; V.szene = {art: 'heute', zu: H.HELLE.slice()}; leisteZeigen(); Z.pause = false; Z.stufe = 0; pauseZeigen(); springe(jetzt(), 1.2); const d = jetzt(), m = H.mondphase(d);
  const tage = new Date(), mittag = new Date(tage.getFullYear(), tage.getMonth(), tage.getDate() - (tage.getHours() < 6 ? 1 : 0), 12).getTime(), d0 = H.tage(mittag), sh = t => { const e = H.planet('erde', t, true); return H.hoehe([-e[0], -e[1], -e[2]], t).h; }; let auf = d0 + 1, ab = d0; for (let i = 0; i < 288; i++) { const t = d0 + i / 288; if (sh(t) > -.8 && sh(t + 1 / 288) <= -.8) ab = t; if (sh(t) <= -.8 && sh(t + 1 / 288) > -.8) auf = t; }
  const PN = m.hell < .03 ? 'Neumond' : m.hell > .97 ? 'Vollmond' : Math.abs(m.hell - .5) < .06 ? (m.zu ? 'Halbmond, zunehmend' : 'Halbmond, abnehmend') : (m.zu ? 'zunehmend' : 'abnehmend') + `, ${Math.round(m.hell * 100)} % hell`;
  const zeile = p => { const n = H.nacht(p, d), st = H.sternbild(H.laenge(H.geo(p, d))); return `<li><button data-p="${p}" class="${n ? '' : 'aus'}"><span data-bild="${p}" data-px="42"></span><span><b>${K[p].n}</b><small>${p === 'mond' ? PN : `im Sternbild ${st}`}</small></span><em>${n ? `${zeitText(n.von)}–${zeitText(n.bis)}<small>am höchsten im ${H.richtung(n.az)}</small>` : 'nicht zu sehen<small>zu nah bei der Sonne</small>'}</em></button></li>`; };
  tafelAuf(`<div class="art">Himmel über der Schweiz</div><h2>${tage.getHours() >= 5 && tage.getHours() < 12 ? 'Kommende Nacht' : 'Heute Nacht'}</h2><canvas class="himmel"></canvas><input type="range" min="0" max="1000" aria-label="Uhrzeit"><p id="hz" style="text-align:center;margin:-4px 0 6px;color:#ffe9bd;font-weight:500"></p><ul class="sicht">${['mond', ...H.HELLE].map(zeile).join('')}</ul><p class="quelle">Gerechnet für klare Sicht in der Mitte der Schweiz. Berge können etwas verdecken.</p>`, {art: 'heute'});
  bilderSetzen(); const c = $('.himmel', innen), sl = $('input', innen), W = innen.clientWidth - 52 || 400, Hh = Math.round(W * .62), q = Math.min(2, devicePixelRatio || 1); c.width = W * q; c.height = Hh * q; c.style.height = Hh + 'px';
  const mal2 = () => { const t = mix(ab + .01, auf - .01, sl.value / 1000); himmelBild(c.getContext('2d'), W, Hh, q, t, sh(t), m); $('#hz').textContent = zeitText(t) + ' Uhr'; }; const j = jetzt(); sl.value = j > ab && j < auf ? (j - ab) / (auf - ab) * 1000 : 130; sl.oninput = mal2; mal2();
  innen.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { ton.knopf(); zuPlanet(b.dataset.p); }; });
  const F = 12.2 * 55 / 30.07; V.szene.kreis = F; V.szene.sf = .26; fliege({ziel: 'erde', k: 1, gr: F / 46 * 1.5, dist: passt(F * 1.1, 1.05), nick: 1.05}, 2.4);
}
function himmelBild(x, W, Hh, q, t, so, m) {
  x.setTransform(q, 0, 0, q, 0, 0); const hor = Hh * .86, f = klemm((so + 18) / 18, 0, 1), g = x.createLinearGradient(0, 0, 0, hor), F = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], f))).join()})`; g.addColorStop(0, F([5, 7, 22], [38, 62, 120])); g.addColorStop(.6, F([12, 17, 46], [96, 110, 160])); g.addColorStop(1, F([26, 32, 70], [244, 150, 84])); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
  const X = az => (az - 60) / 240 * W, Y = h => hor - h / 78 * hor; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) { x.globalAlpha = (1 - f) * (.2 + r() * .6); x.fillStyle = '#fff'; x.fillRect(r() * W, r() * hor * .95, r() < .12 ? 1.8 : 1.1, 1.1); } x.globalAlpha = 1;
  const e = H.planet('erde', t), G2 = {merkur: 2.4, venus: 5, mars: 3.2, jupiter: 4.2, saturn: 2.9}; x.font = '500 13px Jost, sans-serif'; x.textAlign = 'center';
  for (const p of ['mond', ...H.HELLE]) { const o = H.hoehe(H.geo(p, t, e), t); if (o.h < -1 || o.az < 56 || o.az > 304) continue; const px = X(o.az), py = Y(o.h);
    if (p === 'mond') { const R = 10; x.save(); x.translate(px, py); x.shadowColor = '#ffeec8'; x.shadowBlur = 16; x.fillStyle = 'rgba(70,74,100,.9)'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); x.shadowBlur = 0; x.rotate((o.az - 180) / 180 * .8); const k = Math.cos(m.w * Math.PI / 180), se = m.zu ? 1 : -1; x.fillStyle = '#fdf3da'; x.beginPath(); x.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, se < 0); x.ellipse(0, 0, Math.abs(k) * R, R, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === (se > 0)); x.fill(); x.restore(); }
    else { const w = x.createRadialGradient(px, py, 0, px, py, G2[p] * 4); w.addColorStop(0, '#fff'); w.addColorStop(.2, K[p].farbe); w.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = w; x.beginPath(); x.arc(px, py, G2[p] * 4, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,248,230,.95)'; x.fillText(K[p].n, klemm(px, 26, W - 26), py - (p === 'mond' ? 16 : 11)); }
  const berg = (h, a, c2, sa) => { x.fillStyle = c2; x.beginPath(); x.moveTo(0, Hh); for (let i = 0; i <= W; i += 3) { const u = i / W * 9 + sa; x.lineTo(i, hor + h - (Math.abs(Math.sin(u * 1.3)) * .5 + Math.abs(Math.sin(u * 2.9 + 1)) * .3 + Math.abs(Math.sin(u * 6.1)) * .14) * a); } x.lineTo(W, Hh); x.fill(); }; berg(6, Hh * .10, `rgba(20,24,52,${.95})`, 1); berg(14, Hh * .075, '#0a0c1e', 4.4);
  x.fillStyle = '#e6c483'; x.font = '600 14px Jost, sans-serif'; [[90, 'Osten'], [180, 'Süden'], [270, 'Westen']].forEach(([a, n]) => x.fillText(n, X(a), Hh - 9));
}

// ---------- Geburtstag ----------
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
function geburtstagTafel() {
  const g = store.get('geburtstag', [1, 0, 1980]), j1 = new Date().getFullYear(), rad = (n, w) => `<div class="rad" data-r="${n}">${w.map(x => `<div>${x}</div>`).join('')}</div>`;
  tafelAuf(`<div class="art">Geburtstag</div><h2>Dein Himmel</h2><p class="lead">Stell dein Geburtsdatum ein. Dann siehst du, wie die Planeten an diesem Tag standen.</p><div class="raeder">${rad('t', Array.from({length: 31}, (_, i) => i + 1))}${rad('m', MONATE)}${rad('j', Array.from({length: j1 - 1899}, (_, i) => 1900 + i))}</div><button class="pille voll" data-los>Zeig mir meinen Himmel</button><p class="quelle">Das Datum bleibt nur auf diesem Gerät.</p>`, {art: 'geburtstag'});
  const R = n => $(`[data-r="${n}"]`, innen); R('t').scrollTop = (g[0] - 1) * 44; R('m').scrollTop = g[1] * 44; R('j').scrollTop = (g[2] - 1900) * 44;
  innen.querySelectorAll('.rad').forEach(r => r.addEventListener('click', e => { const i = [...r.children].indexOf(e.target); if (i >= 0) r.scrollTo({top: i * 44, behavior: 'smooth'}); }));
  $('[data-los]', innen).onclick = () => { ton.tipp(); const l = n => Math.round(R(n).scrollTop / 44), j = 1900 + l('j'), m = l('m'), t = Math.min(l('t') + 1, new Date(j, m + 1, 0).getDate()); store.set('geburtstag', [t, m, j]); geburtstagZeigen(t, m, j); };
}
function geburtstagZeigen(t, m, j) {
  const zeit = new Date(j, m, t, 12), d = H.tage(zeit.getTime()), n = jetzt(), tg = Math.floor((new Date().setHours(12, 0, 0, 0) - zeit.getTime()) / 864e5 + .5), mo = H.mondphase(d), UM = [['merkur', 87.969], ['venus', 224.701], ['mars', 686.98], ['jupiter', 4332.59], ['saturn', 10759.22], ['uranus', 30688.5]];
  const phase = mo.hell < .03 ? 'Neumond' : mo.hell > .97 ? 'Vollmond' : `${mo.zu ? 'zunehmender' : 'abnehmender'} Mond, ${Math.round(mo.hell * 100)} % hell`, st = p => H.sternbild(H.laenge(H.geo(p, d)));
  const naechst = UM.map(([p, u]) => ({p, d: d + Math.ceil(Math.max(0, n - d) / u + 1e-6) * u, z: Math.ceil(Math.max(0, n - d) / u + 1e-6)})).sort((a, b) => a.d - b.d)[0];
  tafelAuf(`<div class="art">Geburtstag</div><h2>${datumF.format(zeit)}</h2><p class="lead">Ein ${tagF.format(zeit)}. Am Himmel: ${phase}.</p>${tg > 0 ? `<h3>So alt bist du auf anderen Planeten</h3><div class="alter">${UM.map(([p, u]) => `<div><span data-bild="${p}" data-px="40"></span><b>${(tg / u) >= 10 ? Math.floor(tg / u) : (tg / u).toFixed(1).replace('.', ',')}</b><small>${K[p].n}</small></div>`).join('')}</div><div class="jetzt"><b>${reiz(tg)} Tage</b><small>bist du alt. In dieser Zeit bist du mit der Erde rund ${reiz(Math.round(tg * 2.5732 / 100) / 10)} Milliarden km um die Sonne geflogen.</small></div><p style="margin-top:12px">Dein nächster Planeten-Geburtstag: <b>${datumText(naechst.d)}</b>. Dann wirst du ${naechst.z} auf ${naechst.p === 'venus' ? 'der Venus' : K[naechst.p].n}.</p>` : ''}<h3>Wo die Planeten standen</h3><ul class="sicht">${H.HELLE.map(p => `<li><button data-p="${p}"><span data-bild="${p}" data-px="42"></span><span><b>${K[p].n}</b></span><em>${st(p)}</em></button></li>`).join('')}</ul><p>Die Sonne stand vor dem Sternbild ${st('sonne')}. Das ist oft ein anderes als dein Sternzeichen: Die Erdachse taumelt langsam, darum hat sich seit der Antike alles um etwa ein Bild verschoben.</p><div class="pfeile"><button class="pille" data-z="neu">‹ Anderes Datum</button><button class="pille" data-z="heute">Zurück zu heute</button></div>`, {art: 'geburtstag'});
  bilderSetzen(); innen.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { ton.knopf(); zuPlanet(b.dataset.p); }; }); innen.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { ton.knopf(); if (b.dataset.z === 'neu') geburtstagTafel(); else { springe(jetzt()); zurUebersicht(); Z.pause = false; Z.stufe = 0; pauseZeigen(); } }; });
  V.fokus = null; leisteZeigen(); const z = szene({art: 'tag', d}); Z.pause = true; pauseZeigen(); springe(d, 4); fliege(z, 3.2);
}

// ---------- Ansicht ----------
function ansichtTafel() {
  const S2 = [['milch', 'Milchstrasse', 'Das Band aus Milliarden Sternen'], ['bahnen', 'Umlaufbahnen', 'Die Wege um die Sonne'], ['namen', 'Namen', 'Beschriftung der Planeten'], ['steine', 'Kleinplaneten', 'Tausende Brocken zwischen Mars und Jupiter'], ['echt', 'Echte Abstände', 'Zeigt, wie leer das All wirklich ist']];
  const z = () => { tafelAuf(`<div class="art">Ansicht</div><h2>Was willst du sehen?</h2><ul class="schalter">${S2.map(([a, n, x]) => `<li><button data-s="${a}" class="${AN[a] ? 'an' : ''}"><span><b>${n}</b><small>${x}</small></span><i></i></button></li>`).join('')}</ul><button class="pille" style="margin-top:20px;width:100%;justify-content:center" data-dreh>Zur anderen Tischseite drehen</button><p class="quelle">In der normalen Ansicht sind Planeten vergrössert und Abstände gestaucht, sonst wären sie nur Pünktchen. Drehung und Monde laufen höchstens 1 bzw. 3½ Stunden pro Sekunde.<br><br>Planetenbilder: Solar System Scope (CC BY 4.0), auf Grundlage von NASA-Daten, für die App verkleinert und eingefärbt. Zahlen: NASA.</p>`, {art: 'ansicht'});
    innen.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { ton.knopf(); schalte(b.dataset.s); b.classList.toggle('an', AN[b.dataset.s]); }; }); $('[data-dreh]', innen).onclick = drehen; }; z();
}
function schalte(a) { AN[a] = !AN[a]; store.set('ansicht', AN); $('[data-a="milch"]').classList.toggle('an', AN.milch); if (a === 'echt' && !V.szene) { if (V.fokus) zuPlanet(V.fokus); else uebersicht({nick: V.nick}, 2.6); } }
function drehen() { ton.knopf(); const TS = window.TafelSeite, u = new URL(location.href); if (TS && TS.rahmen) { TS.rahmen.wenden(); return; } if (TS && TS.solo) TS.setzen(true, TS.seite === 180 ? 0 : 180); else if (u.searchParams.get('gedreht') === '1') u.searchParams.delete('gedreht'); else u.searchParams.set('gedreht', '1'); location.replace(u.href); }

// ---------- Knöpfe ----------
const leiste = $('#leiste');
function leisteBauen() {
  kiste.bilder = {}; const l = eins([.75, -.62, .35]);
  for (const p of D.FOLGE) { const R = H.achsen(p, p === 'erde' ? -.35 : 0), z = eins(p === 'uranus' ? [.1, .95, .25] : p === 'saturn' ? [.32, .30, .9] : [0, .25, .97]), x0 = eins(kreuz([0, 1, 0], z)), y0 = kreuz(z, x0), w = {erde: .25, mars: 2.4, jupiter: 2.9, mond: 0}[p] || 0, c = Math.cos(w), s = Math.sin(w), x = plus(mal(x0, c), mal(y0, s)); kiste.bilder[p] = G.bildchen(Object.assign({}, LOOK[p], {name: p, achsen: [x, kreuz(z, x), z], sonne: p === 'sonne' ? [1, 0, 0] : l}), 320, p === 'saturn' ? 9.9 : 4.62); }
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
window.__sonne = {Z, V, AN, H, D, G, kiste, zuPlanet, zurUebersicht, zeigeEreignis, kalenderTafel, heuteTafel, geburtstagTafel, geburtstagZeigen, ansichtTafel, springe, schalte, get liste() { listeBauen(); return EREIGNISSE; }, get offen() { return offen; }};
(async () => {
  await Promise.all(['sonne', 'merkur', 'venus', 'erde', 'erde_nacht', 'erde_wolken', 'mond', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun'].map(n => G.laden(n, n + '_2k.jpg')).concat(G.laden('ring', 'ring.png')));
  G.groesse(); G.milchMalen(); leisteBauen(); $('[data-a="milch"]').classList.toggle('an', AN.milch); pauseZeigen(); texte(); requestAnimationFrame(bild);
  setTimeout(() => { body.classList.remove('laden'); uebersicht({gier: -1.25}, 4.2); window.__ready = true; }, 120); setTimeout(listeBauen, 5200);
})();
})();
