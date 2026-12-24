// Rätselkiste: eine verschlossene Holzkiste mit fünf Mechaniken, die aufeinander aufbauen. Jede neue Kiste ist anders.
// 1 Schieber vorne (Sternbild links) → Lade mit Rädern und Kurbel · 2 Räderwerk rechts → der Deckel wendet sich ·
// 3 Drehringe oben → vier Zeichen · 4 Zahlenräder hinten (Zeichen auf der Kiste zählen) → Schlüssel · 5 Schloss vorne → offen.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, {$, el, esc, ton} = T, SPIEL = 'raetsel', PI = Math.PI;
const KS = 'tafelrunde.raetsel.stand';
const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}]}, T.store.get('tafelrunde.raetsel.wahl', {}));
E.spieler = [Object.assign({typ: 'm', id: null, sitz: 'u'}, E.spieler && E.spieler[0] || {}, {typ: 'm'})];
const merken = () => T.store.set('tafelrunde.raetsel.wahl', E);
const zeitText = s => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');
const CFG = {spiel: SPIEL, E, merken, min: 1, max: 1, stufen: null, info: p => p.rekord && p.rekord[SPIEL] != null ? `Bestzeit ${zeitText(p.rekord[SPIEL])}` : 'noch keine Kiste geöffnet'};
const spiel = $('#spiel'), cv = $('#kiste'), lU = $('#lU'), meldung = $('#meldung'), ende = $('#ende'), start = $('#start');
const SZ = window.RaetselSzene(cv);
let G = null, D = null, bildAn = true;

// ---------- Bauplan ----------
function zufall(saat) { let s = (saat * 2654435761) >>> 0 || 1; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; for (let i = 0; i < 5; i++) r(); return r; }
const PLAETZE = {
  vorn: [[46, 114], [68, 114], [47, 49], [68, 49], [89, 49]], rechts: [[-44, 12], [-22, 12], [0, 12], [22, 12], [44, 12]], links: [[-44, 14], [-15, 14], [15, 14], [44, 14]],
  hinten: [[-78, 97], [78, 97], [-90, 78], [90, 78], [-66, 70], [66, 70], [-88, 40], [88, 40], [-52, 24], [52, 24]], oben: [[-99, 48], [99, 48], [-99, -48], [99, -48], [-99, 0], [99, 0]]
};
function plan(saat) {
  const r = zufall(saat), misch = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let sterne; do { sterne = Array.from({length: 5}, () => Math.floor(r() * 5)); } while (new Set(sterne).size < 3 || sterne.every((v, i) => Math.abs(v - SCHIEBER0[i]) < 2));
  const folge = misch(['blatt', 'tropfen', 'mond', 'raute']); let zahl; do { zahl = misch([2, 3, 4, 5, 6, 7, 8]).slice(0, 4); } while (zahl.reduce((a, b) => a + b) > 23);
  const platz = misch(Object.entries(PLAETZE).flatMap(([s, l]) => l.map(p => ({seite: s, x: p[0], y: p[1]})))), einlagen = []; folge.forEach((z, i) => { for (let k = 0; k < zahl[i]; k++) einlagen.push(Object.assign({z, w: (r() - .5) * .5}, platz.pop())); });
  let ring; do { ring = [0, 1, 2].map(() => Math.floor(r() * 12)); } while (ring.some(v => v === 0 || v === 11 || v === 1));
  return {saat, sterne, raeder: misch([10, 15, 20]), folge, zahl, einlagen, ring, holz: ['nuss', 'kirsche', 'palisander'][Math.floor(r() * 3)]};
}
const SCHIEBER0 = [0, 0, 0, 0, 0];
const neuerStand = p => ({sch: SCHIEBER0.slice(), lade: false, hat: [], stifte: [null, null, null], kurbelDran: false, kurbel: 0, weg: 0, kipp: false, ring: p.ring.slice(), kern: false, code: [0, 0, 0, 0], tuer: false, steck: false, auf: false});

// ---------- Blickrichtungen ----------
const BLICK = {
  rund: {ziel: [0, 66, 0], gier: .55, nick: .42, w: 300, h: 215, tief: 60}, vorn: {ziel: [0, 70, 80], gier: 0, nick: .10, w: 246, h: 164}, lade: {ziel: [0, 24, 112], gier: 0, nick: .92, w: 216, h: 118},
  rechts: {ziel: [110, 70, 0], gier: PI / 2, nick: .08, w: 186, h: 164}, hinten: {ziel: [0, 70, -80], gier: PI, nick: .08, w: 246, h: 164}, tuer: {ziel: [0, 52, -80], gier: PI + .22, nick: .12, w: 130, h: 116},
  links: {ziel: [-110, 70, 0], gier: -PI / 2, nick: .08, w: 186, h: 164}, oben: {ziel: [0, 150, 0], gier: 0, nick: 1.36, w: 240, h: 186}, kern: {ziel: [0, 150, 0], gier: 0, nick: 1.40, w: 176, h: 172}, schatz: {ziel: [0, 158, -20], gier: .3, nick: .34, w: 330, h: 300}
};
const KREIS = ['vorn', 'rechts', 'hinten', 'links'], GRUPPE = {lade: 'vorn', tuer: 'hinten', kern: 'oben'};
const ortVon = n => /^(sch\d|vorn|schloss)$/.test(n) ? 'vorn' : n === 'lade' || /^nimm:(r|k)/.test(n) ? 'lade' : /^(achse|stift|rechts)/.test(n) ? 'rechts' : /^(code|hinten)/.test(n) ? 'hinten' : n === 'tuer' || n === 'nimm:schluessel' ? 'tuer' : n === 'links' ? 'links' : /^(oben|scheibe|ring|kern)/.test(n) ? 'oben' : null;
function blick(o) { if (!G) return; G.ort = o; SZ.blick(BLICK[o], frei()); $('.pf.ob').classList.toggle('ab', GRUPPE[o] === 'oben' || o === 'oben'); }
function frei() { const W = innerWidth, H = innerHeight, l = lU.getBoundingClientRect(), hoch = l.height + 2 * Math.max(10, L.pad); return {l: W > H ? L.pf * 1.15 : 8, r: W > H ? W - L.pf * 1.15 : W - 8, t: Math.max(16, H * .03), b: H - hoch - 6 - (L.unten || 0)}; }

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start); const s = T.store.get(KS, null), w = $('#btnWeiter'); w.hidden = !(s && s.z && !s.z.auf); $('#btnLos').className = w.hidden ? 'brass' : 'ghost'; w.className = w.hidden ? 'ghost' : 'brass';
  start.querySelector('.motorinfo').innerHTML = SZ ? 'In der Kiste liegt ein Schatz, aber sie ist <b>fünffach verriegelt</b>. Drehe sie, schau genau hin, schiebe, kurble und zähle.<br>Jede neue Kiste ist anders. Du kannst jederzeit aufhören und später <b>weiterspielen</b>.' : 'Dieses Gerät kann die 3D-Kiste leider nicht zeichnen.';
  if (!SZ) $('#btnLos').disabled = true;
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') T.zurSammlung(); else if (b.id === 'btnLos') { ton.knopf(); starten(); } else if (b.id === 'btnWeiter') { ton.knopf(); starten(T.store.get(KS, null)); }
});

// ---------- Layout ----------
const L = {pad: 10, pf: 60};
function layout() {
  const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 118)), ub = W < 700 ? Math.max(u, 6) : Math.max(u, 5), pad = Math.max(8, u * 1.6);
  document.documentElement.style.setProperty('--u', u + 'px'); lU.style.setProperty('--u', ub + 'px'); lU.classList.toggle('eng', W < 900); meldung.style.setProperty('--u', ub + 'px'); L.pad = pad;
  const lh = ub * 8.6; Object.assign(lU.style, {left: (W - Math.min(W - 2 * pad, ub * 112)) / 2 + 'px', width: Math.min(W - 2 * pad, ub * 112) + 'px', top: H - pad - lh + 'px', height: lh + 'px'}); Object.assign(ende.style, {left: 0, top: 0, width: W + 'px', height: H + 'px'});
  const pf = Math.max(54, u * 8.4), my = W > H ? (H - lh - pad) / 2 - pf / 2 : H - lh - pad * 2 - pf - 4; L.pf = pf + pad; L.unten = W > H ? 0 : pf + 6;
  const [l, r, o] = ['li', 're', 'ob'].map(k => $('.pf.' + k)); Object.assign(l.style, {left: pad + 'px', top: my + 'px'}); Object.assign(r.style, {left: W - pad - pf + 'px', top: my + 'px'}); Object.assign(o.style, {left: W - pad - pf + 'px', top: pad + 'px'});
  if (G) blick(G.ort);
}

// ---------- Leiste ----------
const radSvg = r => { const n = r, P = []; for (let i = 0; i < n; i++) for (const [t, h] of [[-.27, -3], [-.13, 3], [.13, 3], [.27, -3]]) { const a = (i + t) / n * 2 * PI, R = 16 + r * 1.35 + h; P.push((50 + R * Math.cos(a)).toFixed(1) + ',' + (50 + R * Math.sin(a)).toFixed(1)); } return `<svg viewBox="0 0 100 100"><polygon points="${P.join(' ')}" fill="url(#gGoldF)" stroke="#5a3a10" stroke-width="1.5"/><circle cx="50" cy="50" r="7" fill="#1c0f07"/></svg>`; };
const BILD = {r10: radSvg(10), r15: radSvg(15), r20: radSvg(20), kurbel: '<svg viewBox="0 0 100 100"><path d="M30 72L66 34" stroke="#c9ccd2" stroke-width="12" stroke-linecap="round"/><circle cx="30" cy="72" r="13" fill="#aeb2ba" stroke="#4a4d55" stroke-width="2"/><rect x="60" y="14" width="17" height="30" rx="7" fill="#7a4a26" stroke="#2c170a" stroke-width="2"/></svg>',
  schluessel: '<svg viewBox="0 0 100 100" fill="none" stroke="url(#gGoldF)" stroke-width="8"><circle cx="30" cy="34" r="15"/><path d="M41 45L80 84M68 72l9-9M76 80l9-9" stroke="#d6a648"/></svg>'};
const NAME = {r10: 'kleines Rad', r15: 'mittleres Rad', r20: 'grosses Rad', kurbel: 'Kurbel', schluessel: 'Schlüssel'};
const IC = {tipp: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0012 3z"/></svg>'};
function leiste() {
  const z = G.z, n = [z.lade, z.kipp, z.kern, z.tuer, z.auf].filter(Boolean).length;
  lU.innerHTML = `<div class="sp dran">${Mh.pa(G.sp)}<div class="nm"><b>${esc(G.sp.name)}</b><small>${innerWidth < 900 ? n + ' von 5' : n + ' von 5 Riegeln offen'}</small></div><span class="pkt">${zeitText(G.zeit)}</span></div>` +
    `<div class="taschen">${z.hat.map(t => `<button class="teil${G.hand === t ? ' an' : ''}" data-t="${t}" aria-label="${NAME[t]}">${BILD[t]}</button>`).join('')}</div>` +
    `<button class="wz" data-a="tipp">${IC.tipp}<span>Tipp</span></button><button class="menueK" data-a="menue">⋯</button>`;
}
function melden(t, ms = 3200) { meldung.innerHTML = T.esc(t); meldung.classList.add('an'); clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms); }
const sichern = () => { if (G) T.store.set(KS, {saat: G.p.saat, z: G.z, zeit: G.zeit, tipps: G.tipps}); };

// ---------- Ablauf ----------
function starten(alt) {
  const sp = Mh.spielerListe(CFG)[0], saat = alt ? alt.saat : 1 + Math.floor(Math.random() * 1e9), p = plan(saat), z = alt ? alt.z : neuerStand(p);
  const oben = Mh.istTisch() && sp.sitz === 'o'; spiel.classList.toggle('gedreht', oben); spiel.classList.remove('offen');
  G = {sp, p, z, zeit: alt ? alt.zeit || 0 : 0, tipps: alt ? alt.tipps || 0 : 0, hand: null, ort: 'rund', oben, tippStufe: 0, tippBei: '', fertig: false}; window.__raetsel.G = G;
  SZ.laden(p, z); SZ.blinken(null); ende.classList.remove('an'); ende.innerHTML = ''; leiste(); layout(); blick('rund'); SZ.sofort(); spiel.classList.add('an');
  start.classList.add('weg'); setTimeout(() => { if (G) start.hidden = true; }, 450); sichern();
  setTimeout(() => { if (G && !alt) melden('Die Kiste ist verschlossen. Drehe sie und schau dir jede Seite an.', 4200); }, 900);
}
const gleich = (a, b) => a.every((v, i) => v === b[i]);
const sperren = ms => { G.zu = performance.now() + ms; }, gesperrt = () => !G || G.fertig || performance.now() < (G.zu || 0);
function danach(ms, fn) { const g = G; setTimeout(() => { if (G === g) fn(); }, ms); }
function schritt() { G.tippStufe = 0; SZ.blinken(null); leiste(); sichern(); }

function schieberPruefen() {
  if (G.z.lade || !gleich(G.z.sch, G.p.sterne)) return; sperren(1500);
  danach(350, () => { ton.klack(1.6); G.z.lade = true; blick('lade'); ton.wisch(); schritt(); melden('Klack! Unten springt eine Lade auf.'); });
}
function nehmen(t) { if (G.z.hat.includes(t)) return; G.z.hat.push(t); ton.eintrag(); schritt(); melden(t === 'schluessel' ? 'Ein Schlüssel! Wo passt er?' : `Gefunden: ${NAME[t]}`); if (G.z.hat.length + G.z.stifte.filter(Boolean).length + +G.z.kurbelDran === 4 && t !== 'schluessel') danach(1100, () => { if (G.ort === 'lade') blick('vorn'); }); }
function stift(i) {
  const z = G.z, liegt = z.stifte[i]; if (z.kipp) { ton.fehler(); return; }
  const h = G.hand && G.hand[0] === 'r' ? G.hand : null;
  if (liegt) { z.stifte[i] = null; z.hat.push('r' + liegt); ton.heben(); if (!h) { schritt(); return; } }
  if (!h) { melden(z.hat.some(t => t[0] === 'r') ? 'Wähle unten zuerst ein Zahnrad aus.' : 'Ein leerer Stift. Hier fehlt etwas.'); ton.fehler(); schritt(); return; }
  const r = +h.slice(1), soll = G.p.raeder[i]; if (r > soll) { ton.fehler(); melden(`Das ${NAME[h].replace('es', 'e')} ist zu gross. Es klemmt.`); return; }
  z.hat = z.hat.filter(t => t !== h); z.stifte[i] = r; G.hand = null; ton.setzen(); schritt(); if (r < soll) melden('Es sitzt locker. Die Zähne greifen nicht ineinander.');
}
function kurbelAn() { G.z.hat = G.z.hat.filter(t => t !== 'kurbel'); G.z.kurbelDran = true; G.hand = null; ton.setzen(); schritt(); melden('Die Kurbel sitzt. Drehe sie im Kreis.'); }
function kurbeln(d) {
  const z = G.z; z.kurbel += d; G.kt = (G.kt || 0) + Math.abs(d); if (G.kt > .42) { G.kt = 0; ton.uhr(); }
  if (z.kipp) return; if (SZ.kette() < 4) { G.leer = (G.leer || 0) + Math.abs(d); if (G.leer > 5) { G.leer = -30; melden('Die Kraft kommt nicht bis zum Kupferrad.'); } return; }
  z.weg += Math.abs(d); if (z.weg > 4 * PI) { D = null; sperren(3200); z.kipp = true; ton.klack(1.6); schritt(); danach(500, () => { blick('oben'); ton.wisch(); }); danach(1500, () => melden('Oben hat sich etwas gewendet!')); }
}
// Ring 0 (aussen) dreht Ring 1 rückwärts mit, Ring 1 dreht Ring 2 vorwärts mit, Ring 2 dreht allein
const KOPPEL = [[1, -1, 0], [0, 1, 1], [0, 0, 1]];
function ringDrehen(i, n) { if (!G.z.kipp || G.z.kern) return; G.z.ring = G.z.ring.map((v, k) => v + KOPPEL[i][k] * n); }
function ringPruefen() {
  G.z.ring = G.z.ring.map(v => Math.round(v)); sichern(); if (G.z.kern || !G.z.ring.every(v => ((v % 12) + 12) % 12 === 0)) return; sperren(2000);
  danach(350, () => { ton.klack(1.6); G.z.kern = true; blick('kern'); ton.tipp(); schritt(); melden('Die Bahnen laufen zusammen – und die Mitte öffnet sich.'); });
}
function codePruefen() {
  G.z.code = G.z.code.map(v => Math.round(v)); sichern(); if (G.z.tuer || !G.z.code.every((v, i) => ((v % 10) + 10) % 10 === G.p.zahl[i])) return; sperren(1500);
  danach(350, () => { ton.klack(1.6); G.z.tuer = true; blick('tuer'); ton.wisch(); schritt(); melden('Das Geheimfach ist offen!'); });
}
function schloss() {
  const z = G.z; if (!z.hat.includes('schluessel')) { ton.fehler(); melden('Ein Schlüsselloch. Der Schlüssel fehlt noch.'); return; }
  z.hat = z.hat.filter(t => t !== 'schluessel'); z.steck = true; G.hand = null; sperren(9000); ton.setzen(); schritt();
  danach(900, () => { z.auf = true; ton.klack(1.8); leiste(); sichern(); }); danach(1500, () => { blick('schatz'); spiel.classList.add('offen'); musik(); }); danach(5600, beenden);
}
function musik() { [[392, 0], [523, .3], [659, .6], [784, .9], [659, 1.35], [880, 1.65], [784, 2.1], [523, 2.55], [587, 2.85], [659, 3.15], [1047, 3.6]].forEach(([f, t]) => danach(t * 1000, () => ton.note(f, .9, .09))); }

// ---------- Eingaben ----------
const wo = e => G && G.oben ? {x: innerWidth - e.clientX, y: innerHeight - e.clientY} : {x: e.clientX, y: e.clientY};
const gruppe = o => GRUPPE[o] || o, winkelAuf = (s, q, mx, my) => { const p = SZ.lokal(s, q.x, q.y); return p ? Math.atan2(p[1] - my, p[0] - mx) : 0; };
cv.addEventListener('pointerdown', e => {
  if (gesperrt() || D) return; const q = wo(e), n = SZ.treffer(q.x, q.y); D = {id: e.pointerId, x0: q.x, y0: q.y, x: q.x, y: q.y, n, art: null, zug: false}; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
  const da = n && ortVon(n) && gruppe(ortVon(n)) === gruppe(G.ort), z = G.z; if (!da) return;
  let m; if ((m = /^sch(\d)/.exec(n)) && !z.lade) { D.art = 'sch'; D.i = +m[1]; D.v0 = z.sch[D.i]; D.p0 = SZ.lokal('vorn', q.x, q.y)[1]; }
  else if (n === 'achse0' && z.kurbelDran) { D.art = 'kurbel'; D.a = winkelAuf('rechts', q, SZ.weg[0].x, SZ.weg[0].y); }
  else if ((m = /^ring(\d)/.exec(n)) && z.kipp && !z.kern) { D.art = 'ring'; D.i = +m[1]; D.a = winkelAuf('oben', q, 0, 0); D.sum = 0; D.r0 = z.ring.slice(); }
  else if ((m = /^code(\d)/.exec(n)) && !z.tuer) { D.art = 'code'; D.i = +m[1]; D.v0 = z.code[D.i]; D.p0 = SZ.lokal('hinten', q.x, q.y)[1]; }
});
const kurz = d => { while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
cv.addEventListener('pointermove', e => {
  if (!D || e.pointerId !== D.id || !G || G.fertig) return; const q = wo(e), dx = q.x - D.x, dy = q.y - D.y; if (!D.zug && Math.hypot(q.x - D.x0, q.y - D.y0) > 9) D.zug = true; if (!D.zug) return; D.x = q.x; D.y = q.y;
  if (D.art === 'sch') { const v = Math.max(0, Math.min(4, D.v0 + (SZ.lokal('vorn', q.x, q.y)[1] - D.p0) / 11)), alt = Math.round(G.z.sch[D.i]); G.z.sch[D.i] = v; if (Math.round(v) !== alt) ton.uhr(); }
  else if (D.art === 'kurbel') { const a = winkelAuf('rechts', q, SZ.weg[0].x, SZ.weg[0].y); kurbeln(kurz(a - D.a)); if (D) D.a = a; }
  else if (D.art === 'ring') { const a = winkelAuf('oben', q, 0, 0), alt = Math.round(D.sum); D.sum -= kurz(a - D.a) / (PI / 6); D.a = a; G.z.ring = D.r0.map((v, k) => v + KOPPEL[D.i][k] * D.sum); if (Math.round(D.sum) !== alt) ton.uhr(); }
  else if (D.art === 'code') { const alt = Math.round(G.z.code[D.i]); G.z.code[D.i] = D.v0 + (SZ.lokal('hinten', q.x, q.y)[1] - D.p0) / 10.4; if (Math.round(G.z.code[D.i]) !== alt) ton.uhr(); }
  else { if (G.ort !== 'rund') { const g = SZ.soll.gier, n = SZ.soll.nick; G.ort = 'rund'; SZ.blick(Object.assign({}, BLICK.rund, {gier: g, nick: n}), frei()); $('.pf.ob').classList.remove('ab'); } SZ.drehen(dx, dy); }
});
function los(e) {
  if (!D || e.pointerId !== D.id) return; const d = D; D = null; if (!G || G.fertig) return;
  if (d.zug) {
    if (d.art === 'sch') { G.z.sch[d.i] = Math.round(G.z.sch[d.i]); ton.klack(.5); sichern(); schieberPruefen(); } else if (d.art === 'ring') { G.z.ring = d.r0.map((v, k) => v + KOPPEL[d.i][k] * Math.round(d.sum)); ton.klack(.6); ringPruefen(); } else if (d.art === 'code') { ton.klack(.5); codePruefen(); } else if (d.art === 'kurbel') sichern();
    return;
  }
  if (e.type === 'pointercancel' || gesperrt()) return; tippen(d);
}
cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
function tippen(d) {
  const n = d.n, z = G.z; if (!n) { if (G.ort !== 'rund') { ton.wisch(); blick('rund'); } return; }
  const o = ortVon(n); if (!o) return; if (gruppe(o) !== gruppe(G.ort)) { ton.wisch(); blick(o === 'lade' && !z.lade ? 'vorn' : o === 'tuer' && !z.tuer ? 'hinten' : o === 'oben' && z.kern ? 'kern' : o); return; }
  if (d.art === 'sch') { const y = SZ.lokal('vorn', d.x0, d.y0)[1]; z.sch[d.i] = Math.max(0, Math.min(4, Math.round((y - 60) / 11))); ton.klack(.5); sichern(); schieberPruefen(); return; }
  if (d.art === 'kurbel') { for (let i = 0; i < 6; i++) danach(i * 70, () => { if (!gesperrt()) kurbeln(PI / 12); }); return; }
  if (d.art === 'ring') { ringDrehen(d.i, 1); ton.klack(.6); ringPruefen(); return; }
  if (d.art === 'code') { const oben = SZ.lokal('hinten', d.x0, d.y0)[1] > 91; z.code[d.i] += oben ? -1 : 1; ton.klack(.5); codePruefen(); return; }
  if (n.startsWith('nimm:')) { if (n === 'nimm:schluessel' || G.ort === 'lade') nehmen(n.slice(5)); else blick('lade'); return; }
  if (n === 'schloss') { schloss(); return; } if (n.startsWith('stift')) { stift(+n[5]); return; }
  if (n === 'achse0') { if (z.hat.includes('kurbel')) kurbelAn(); else { ton.fehler(); melden('Eine Welle mit Vierkant. Hier passt etwas drauf.'); } return; }
  if (n === 'lade' && !z.lade) { ton.fehler(); melden('Die Lade ist verriegelt.'); return; } if (n === 'lade' && G.ort !== 'lade') { ton.wisch(); blick('lade'); return; }
  if (n === 'tuer' && !z.tuer) { ton.fehler(); melden('Ein Geheimfach, fest verschlossen.'); return; } if (n === 'tuer' && G.ort !== 'tuer') { ton.wisch(); blick('tuer'); return; }
  if (n === 'scheibe' && !z.kipp) { ton.fehler(); melden('Die Scheibe sitzt fest. Etwas im Inneren hält sie.'); return; } if (n === 'kern' && !z.kern) { ton.fehler(); melden('Die Mitte ist verriegelt.'); return; }
  if (['lade', 'tuer'].includes(G.ort)) blick(gruppe(G.ort));
}
spiel.addEventListener('click', e => {
  const b = e.target.closest('.pf'); if (!b || gesperrt()) return; ton.knopf(); if (b.dataset.p === 'o') { blick(gruppe(G.ort) === 'oben' ? 'rund' : G.z.kern ? 'kern' : 'oben'); return; }
  const d = b.dataset.p === 'r' ? 1 : -1; let i = KREIS.indexOf(gruppe(G.ort)); if (i < 0) { const g = SZ.soll.gier / (PI / 2); i = d > 0 ? Math.floor(g + .01) : Math.ceil(g - .01); } blick(KREIS[(((i + d) % 4) + 4) % 4]);
});
cv.addEventListener('wheel', e => e.preventDefault(), {passive: false});

// ---------- Tipps: wo → wie → wird gelöst ----------
function tippListe() {
  const z = G.z, p = G.p, frei = ['r10', 'r15', 'r20'].filter(t => !z.hat.includes(t) && !z.stifte.includes(+t.slice(1)));
  if (!z.lade) return {id: 'sch', ort: 'vorn', blink: [0, 1, 2, 3, 4].map(i => 'sch' + i), t: ['Vorne sind fünf Schieber mit Sternen. Irgendwo auf der Kiste gibt es noch mehr Sterne.', 'Das Sternbild links zeigt, wie hoch jeder Schieber stehen muss.'], tu() { z.sch = p.sterne.slice(); schieberPruefen(); }};
  if (!z.kipp) {
    if (frei.length || (!z.hat.includes('kurbel') && !z.kurbelDran)) return {id: 'nimm', ort: 'lade', blink: frei.map(t => 'nimm:' + t).concat('nimm:kurbel'), t: ['Schau in die offene Lade.', 'Tippe alles an, was in der Lade liegt.'], tu() { frei.forEach(t => nehmen(t)); if (!z.kurbelDran && !z.hat.includes('kurbel')) nehmen('kurbel'); }};
    if (!z.kurbelDran) return {id: 'kurbel', ort: 'rechts', blink: ['achse0'], t: ['Rechts an der Kiste ist ein Räderwerk mit einer Vierkant-Welle.', 'Tippe die Welle an: Die Kurbel passt darauf.'], tu: kurbelAn};
    if (SZ.kette() < 4) return {id: 'rad', ort: 'rechts', blink: ['stift0', 'stift1', 'stift2'], t: ['Im Räderwerk fehlen drei Räder. Unten ein Rad wählen, dann einen Stift antippen.', 'Je grösser die Lücke um den Stift, desto grösser das Rad. Falsche Räder antippen nimmt sie wieder weg.'], tu() { z.hat = z.hat.filter(t => t[0] !== 'r'); z.stifte = p.raeder.slice(); ton.setzen(); schritt(); }};
    return {id: 'dreh', ort: 'rechts', blink: ['achse0'], t: ['Jetzt greift alles ineinander. Dreh die Kurbel.', 'Mit dem Finger im Kreis ziehen, zwei ganze Umdrehungen.'], tu() { for (let i = 0; i < 40; i++) danach(i * 45, () => { if (!z.kipp) kurbeln(PI / 9); }); }};
  }
  if (!z.kern) return {id: 'ring', ort: 'oben', blink: ['ring0', 'ring1', 'ring2'], t: ['Oben sind drei Ringe mit Messingbahnen. Sie sollen ohne Bruch von aussen nach innen laufen.', 'Zuerst den äusseren Ring richtig stellen, dann den mittleren, zuletzt den inneren. So verstellt nichts mehr das Fertige.'], tu() { z.ring = z.ring.map(() => 0); ringPruefen(); }};
  if (!z.tuer) return {id: 'code', ort: 'hinten', blink: [0, 1, 2, 3].map(i => 'code' + i), t: ['Hinten braucht es vier Zahlen. Oben in der Mitte stehen vier Zeichen, von links nach rechts.', 'Zähle, wie oft jedes Zeichen aussen auf der Kiste eingelegt ist: vorne, hinten, links, rechts und auf dem Deckel.'], tu() { z.code = p.zahl.slice(); codePruefen(); }};
  if (!z.hat.includes('schluessel') && !z.steck) return {id: 'key', ort: 'tuer', blink: ['nimm:schluessel'], t: ['Im Geheimfach hängt etwas.', 'Tippe den Schlüssel an.'], tu() { nehmen('schluessel'); }};
  return {id: 'schloss', ort: 'vorn', blink: ['schloss'], t: ['Vorne rechts ist ein Schloss.', 'Tippe das Schloss an.'], tu: schloss};
}
async function tipp() {
  if (gesperrt()) return; const t = tippListe(); if (G.tippBei !== t.id) { G.tippBei = t.id; G.tippStufe = 0; }
  const s = G.tippStufe; if (s < 2) { G.tipps++; G.tippStufe++; ton.tipp(); if (s) { blick(t.ort); SZ.blinken(t.blink); danach(5000, () => SZ.blinken(null)); } melden(t.t[s], 6500); sichern(); return; }
  const g = G; if (await T.frage({text: 'Soll ich diesen Schritt für dich lösen?', ja: 'Ja, lösen', nein: 'Selber weiter', rot: G.oben ? 180 : 0}) && G === g && !gesperrt()) { G.tipps++; blick(t.ort); danach(900, t.tu); }
}
lU.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !G || G.fertig) return;
  if (b.dataset.t) { const t = b.dataset.t; G.hand = G.hand === t ? null : t; ton.knopf(); leiste(); if (G.hand && gruppe(G.ort) !== (t === 'schluessel' ? 'vorn' : 'rechts')) melden(t === 'schluessel' ? 'Such das passende Schloss.' : `${NAME[t][0].toUpperCase() + NAME[t].slice(1)} in der Hand. Wo gehört das hin?`); return; }
  if (b.dataset.a === 'tipp') { tipp(); return; } ton.knopf(); document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(); m.innerHTML = '<button data-m="sammlung">Zur Spielesammlung</button><button data-m="neu">Andere Kiste</button><button data-m="zu">Weiter spielen</button>'; document.body.appendChild(m); const mr = m.getBoundingClientRect();
  Object.assign(m.style, G.oben ? {left: r.left + 'px', top: r.bottom + 8 + 'px', transform: 'rotate(180deg)'} : {left: r.right - mr.width + 'px', top: r.top - mr.height - 8 + 'px'});
  m.addEventListener('click', ev => { const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove(); if (x.dataset.m === 'neu') { sichern(); zurAuswahl(); } else if (x.dataset.m === 'sammlung') { sichern(); T.zurSammlung(); } });
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ende ----------
function beenden() {
  G.fertig = true; let rek = null, neu = false; const s = Math.round(G.zeit);
  if (G.sp.p) { const pr = T.profile.hol(G.sp.p.id); if (pr) { pr.partien = pr.partien || {}; pr.siege = pr.siege || {}; pr.rekord = pr.rekord || {}; pr.partien[SPIEL] = (pr.partien[SPIEL] || 0) + 1; pr.siege[SPIEL] = (pr.siege[SPIEL] || 0) + 1; if (!G.tipps && (pr.rekord[SPIEL] == null || s < pr.rekord[SPIEL])) { pr.rekord[SPIEL] = s; neu = true; } rek = pr.rekord[SPIEL]; pr.zuletzt = Date.now(); T.profile.aendern(pr); } }
  T.store.set(KS, null); const zahl = (w, n) => `<div><b>${w}</b><small>${n}</small></div>`;
  ende.innerHTML = `<div class="karte"><div class="haelfte"><h2>Offen!</h2><p>${G.tipps ? 'Du hast alle fünf Riegel gelöst.' : 'Alle fünf Riegel gelöst – ganz ohne Tipp!'}</p><div class="elo">${zahl(zeitText(s), 'Zeit')}${zahl(G.tipps, G.tipps === 1 ? 'Tipp' : 'Tipps')}</div>` +
    (rek != null ? `<div class="rek">${neu ? 'Neue Bestzeit!' : 'Deine Bestzeit ohne Tipp: ' + zeitText(rek)}</div>` : '') + '<div class="acts"><button class="brass" data-e="neu">Neue Kiste</button><button class="ghost" data-e="sehen">Schatz ansehen</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div></div>';
  T.ecken(ende.querySelector('.karte')); ende.classList.add('an'); ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.25 + Math.random() * .4), 60), i * 260);
}
ende.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ton.knopf(); if (b.dataset.e === 'neu') starten(); else if (b.dataset.e === 'sammlung') T.zurSammlung(); else { ende.classList.remove('an'); setTimeout(() => { if (G && G.fertig) ende.classList.add('an'); }, 9000); } });
function zurAuswahl() { G = null; window.__raetsel.G = null; spiel.classList.remove('an', 'offen'); ende.classList.remove('an'); start.hidden = false; startZeichnen(); requestAnimationFrame(() => start.classList.remove('weg')); }

// ---------- Start ----------
start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.raetsel || '' : ''; T.ecken(start.querySelector('.karte'));
window.__raetsel = {G: null, SZ, plan, tipp, tippListe, starten, blick, ortVon, BLICK, frei, halt(v) { bildAn = !v; }};
let sek = 0; T.tick.push((now, dt) => { if (!SZ || !G || !bildAn) return; if (!G.z.auf && !document.hidden) { G.zeit += dt; if (Math.floor(G.zeit) !== sek) { sek = Math.floor(G.zeit); const p = lU.querySelector('.pkt'); if (p) p.textContent = zeitText(G.zeit); if (sek % 10 === 0) sichern(); } } SZ.bild(dt); });
startZeichnen(); layout(); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
addEventListener('pagehide', sichern); T.start(); window.__ready = true;
})();
