// Patience (Klondike) für den Spieletisch: 52 Karten, sieben Reihen, vier Ablagen. Karte antippen = sie springt an den besten Platz,
// oder ziehen. Zurück ohne Grenze, Tipp, automatisches Ablegen am Schluss. Bestzeit für die Rangliste.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr;
const {$, el, esc, ton} = T;
const SPIEL = 'patience';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1; // nur für Tests
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const RANG = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'K'];
const istRot = c => c.s === 1 || c.s === 2;
const FARBE = c => istRot(c) ? '#bf1f2f' : '#1b1714';
const uhr = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}], ziehen: 1}, T.store.get('tafelrunde.patience.wahl', {}));
const ordnen = () => { E.spieler = [Object.assign({typ: 'm', id: null, sitz: 'u'}, E.spieler && E.spieler[0] || {}, {typ: 'm'})]; E.ziehen = E.ziehen === 3 ? 3 : 1; };
ordnen();
const merken = () => T.store.set('tafelrunde.patience.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 1, max: 1, stufen: null,
  info: p => { const r = (p.rekord || {})[SPIEL]; return r != null ? `Bestzeit ${uhr(r)} · ${(p.siege || {})[SPIEL] || 0} gewonnen` : `${T.profile.partien(p, SPIEL)} Partien`; }};

const spiel = $('#spiel'), feld = $('#feld'), plaetze = $('#plaetze'), kartenL = $('#karten'), meldung = $('#meldung'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null, D = null;
const API = {};

// ---------- Kartenbilder ----------
const PIPS = {
  2: [[125, 88], [125, 262]], 3: [[125, 88], [125, 175], [125, 262]],
  4: [[82, 88], [168, 88], [82, 262], [168, 262]],
  5: [[82, 88], [168, 88], [125, 175], [82, 262], [168, 262]],
  6: [[82, 88], [168, 88], [82, 175], [168, 175], [82, 262], [168, 262]],
  7: [[82, 88], [168, 88], [125, 131], [82, 175], [168, 175], [82, 262], [168, 262]],
  8: [[82, 88], [168, 88], [125, 131], [82, 175], [168, 175], [125, 219], [82, 262], [168, 262]],
  9: [[82, 88], [168, 88], [82, 146], [168, 146], [125, 175], [82, 204], [168, 204], [82, 262], [168, 262]],
  10: [[82, 88], [168, 88], [125, 117], [82, 146], [168, 146], [82, 204], [168, 204], [125, 233], [82, 262], [168, 262]]
};
const KRONE = {
  13: '<path d="M93 106L89 80L107 93L125 72L143 93L161 80L157 106Z" fill="url(#kGoldL)" stroke="#6a4510" stroke-width="2" stroke-linejoin="round"/><circle cx="125" cy="72" r="4.5" fill="#c3172f"/><circle cx="89" cy="80" r="3.6" fill="#c3172f"/><circle cx="161" cy="80" r="3.6" fill="#c3172f"/><path d="M94 100H156" stroke="#6a4510" stroke-width="1.5"/>',
  12: '<path d="M97 106Q94 90 103 87Q112 93 117 85Q125 72 133 85Q138 93 147 87Q156 90 153 106Z" fill="url(#kGoldL)" stroke="#6a4510" stroke-width="2"/><circle cx="125" cy="81" r="4.5" fill="#2f62c9"/><circle cx="103" cy="87" r="2.6" fill="#fff"/><circle cx="147" cy="87" r="2.6" fill="#fff"/>',
  11: '<path d="M98 106Q98 86 125 84Q152 86 152 106Z" fill="url(#kGoldL)" stroke="#6a4510" stroke-width="2"/><path d="M141 88Q158 64 172 72Q159 77 149 95" fill="#3d8a3d" stroke="#245a24" stroke-width="1.5"/>'
};
const RAND = '<rect x="1.5" y="1.5" width="247" height="347" rx="18" fill="url(#kPapier)" stroke="#bfa57a" stroke-width="3"/>';
function vorne(c, klein) {
  const f = FARBE(c), idx = RANG[c.r], sym = (x, y, w, extra = '') => `<use href="#s${c.s}" x="${x}" y="${y}" width="${w}" height="${w}" fill="${f}"${extra}/>`;
  let s = '<svg class="vo" viewBox="0 0 250 350" aria-hidden="true">' + RAND;
  if (klein) {
    s += `<text x="16" y="98" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="${idx.length > 1 ? 80 : 96}" fill="${f}" ${idx.length > 1 ? 'letter-spacing="-6"' : ''}>${idx}</text>` + sym(150, 20, 84);
    s += c.r > 10 ? `<g transform="translate(0 150)">${KRONE[c.r]}</g>` + sym(86, 268, 78) : sym(58, 150, 134);
    return s + '</svg>';
  }
  const ecke = `<text x="26" y="58" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="${idx.length > 1 ? 40 : 48}" fill="${f}" ${idx.length > 1 ? 'letter-spacing="-3"' : ''}>${idx}</text>` + sym(10, 66, 32);
  s += `<g>${ecke}</g><g transform="rotate(180 125 175)">${ecke}</g>`;
  if (c.r === 1) s += sym(65, 115, 120);
  else if (c.r <= 10) PIPS[c.r].forEach(([x, y]) => { s += sym(x - 22, y - 22, 44, y > 175 ? ` transform="rotate(180 ${x} ${y})"` : ''); });
  else {
    const tint = istRot(c) ? '#fbe8e2' : '#ecebe6';
    const halb = `${KRONE[c.r]}<text x="125" y="152" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="54" fill="${f}">${idx}</text>`;
    s += `<rect x="50" y="62" width="150" height="226" rx="9" fill="${tint}" stroke="url(#kGoldL)" stroke-width="4"/><rect x="57" y="69" width="136" height="212" rx="6" fill="none" stroke="${f}" stroke-opacity=".3" stroke-width="1.5"/>` +
      `<g>${halb}</g><g transform="rotate(180 125 175)">${halb}</g><path d="M62 175H106M144 175H188" stroke="#c9a24a" stroke-width="2.5"/>` + sym(110, 160, 30);
  }
  return s + '</svg>';
}
const RUECK = '<svg class="hi" viewBox="0 0 250 350" aria-hidden="true"><rect x="1.5" y="1.5" width="247" height="347" rx="18" fill="#f6eedc" stroke="#bfa57a" stroke-width="3"/>' +
  '<rect x="13" y="13" width="224" height="324" rx="11" fill="url(#kRueck)"/><rect x="13" y="13" width="224" height="324" rx="11" fill="url(#kGitter)"/>' +
  '<rect x="22" y="22" width="206" height="306" rx="8" fill="none" stroke="#e2bd62" stroke-width="2.5"/><rect x="28" y="28" width="194" height="294" rx="6" fill="none" stroke="#e2bd62" stroke-opacity=".45" stroke-width="1.2"/>' +
  '<circle cx="125" cy="175" r="46" fill="#3a0812" stroke="#e2bd62" stroke-width="3"/><circle cx="125" cy="175" r="38" fill="none" stroke="#e2bd62" stroke-opacity=".5" stroke-width="1.2"/>' +
  '<path d="M125 141L132 166L157 159L138 175L157 191L132 184L125 209L118 184L93 191L112 175L93 159L118 166Z" fill="url(#kGoldL)"/></svg>';

// ---------- Startkarte ----------
function startZeichnen() {
  ordnen();
  Mh.zeichnen(CFG, start);
  start.querySelector('[data-o="ziehen"]').innerHTML = `<button data-z="1" class="${E.ziehen === 1 ? 'an' : ''}">1 Karte · leichter</button><button data-z="3" class="${E.ziehen === 3 ? 'an' : ''}">3 Karten · klassisch</button>`;
  start.querySelector('.motorinfo').innerHTML = 'Alle Karten nach Farbe von <b>Ass bis König</b> auf die vier Ablagen bringen. In den Reihen absteigend und <b>rot auf schwarz</b> legen.<br>' +
    'Karte antippen – sie springt an den besten Platz. Oder ziehen.';
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.z) { ton.knopf(); E.ziehen = +b.dataset.z; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Stapel ----------
const pile = w => w.art === 'tab' ? G.tab[w.i] : w.art === 'found' ? G.found[w.i] : w.art === 'waste' ? G.waste : G.stock;
const oben = p => p[p.length - 1];
function wo(c) {
  let k = G.stock.indexOf(c); if (k >= 0) return {art: 'stock', k};
  k = G.waste.indexOf(c); if (k >= 0) return {art: 'waste', k};
  for (let i = 0; i < 4; i++) { k = G.found[i].indexOf(c); if (k >= 0) return {art: 'found', i, k}; }
  for (let i = 0; i < 7; i++) { k = G.tab[i].indexOf(c); if (k >= 0) return {art: 'tab', i, k}; }
  return null;
}
function legal(stapel, ziel) {
  const c = stapel[0], p = pile(ziel), t = oben(p);
  if (ziel.art === 'found') return stapel.length === 1 && (t ? t.s === c.s && c.r === t.r + 1 : c.r === 1);
  if (ziel.art === 'tab') return t ? t.offen && istRot(t) !== istRot(c) && t.r === c.r + 1 : c.r === 13;
  return false;
}

// ---------- Geometrie ----------
const istTisch = () => Mh.istTisch();
function layout() {
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = W < 700 ? Math.max(u, 6) : u;
  [lO, lU].forEach(l => { l.style.setProperty('--u', ub + 'px'); l.classList.toggle('eng', W < 700); });
  const pad = Math.max(10, u * 2), lh = ub * 8.6, gap = Math.max(6, u * 1.2);
  const ob = !!G && G.oben;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
  const ay = ob ? pad + lh + gap : pad, ab = ob ? H - pad : H - pad - lh - gap;
  const eng = W < 700, g0 = eng ? .07 : .14;
  let cw = Math.min((W - 2 * pad) / (7 + 8 * g0 + .3), (ab - ay) / (1.4 * 3.9 + .3));
  const m = eng ? 4 : cw * .14;
  cw = Math.min((W - 2 * pad - 2 * m) / (7 + 8 * g0), (ab - ay - 2 * m) / (1.4 * 3.9));
  const ch = cw * 1.4, g = cw * g0, fw = 7 * cw + 8 * g, fh = ab - ay - 2 * m;
  const fx = (W - fw) / 2, fy = ay + m;
  const kleinAlt = L ? L.klein : null;
  L = {W, H, u, cw, ch, g, fw, fh, fx, fy, topY: g * .7, tabY: g * .7 + ch + g * 1.2, klein: cw < 90};
  Object.assign(feld.style, {left: fx + 'px', top: fy + 'px', width: fw + 'px', height: fh + 'px'});
  feld.style.setProperty('--cw', cw + 'px'); feld.style.setProperty('--ch', ch + 'px');
  feld.classList.toggle('gedreht', !!G && G.rot);
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  if (G) {
    if (kleinAlt !== null && kleinAlt !== L.klein) G.alle.forEach(c => { c.el.innerHTML = vorne(c, L.klein) + RUECK; });
    plaetzeBauen(); lege();
  }
}
const colX = i => L.g + i * (L.cw + L.g);
function lege() {
  const {cw, ch, topY, tabY, fh} = L;
  G.stock.forEach((c, i) => pos(c, colX(0) - Math.min(i, 12) * cw * .004, topY - Math.min(i, 12) * cw * .004, 100 + i));
  const fan = G.ziehen === 3 ? 3 : 1, st = G.waste.length - fan;
  G.waste.forEach((c, i) => pos(c, colX(1) + Math.max(0, i - st) * cw * .26, topY, 100 + i));
  G.found.forEach((p, f) => p.forEach((c, i) => pos(c, colX(3 + f), topY, 100 + i)));
  G.tab.forEach((p, t) => {
    const downs = p.filter(c => !c.offen).length, ups = p.length - downs, avail = fh - tabY - ch - L.g * .3;
    let dS = ch * .11, uS = ch * .27;
    if (ups > 1 && downs * dS + (ups - 1) * uS > avail) { uS = Math.max(ch * .13, (avail - downs * dS) / (ups - 1)); if (downs * dS + (ups - 1) * uS > avail) dS = Math.max(ch * .05, (avail - (ups - 1) * uS) / Math.max(1, downs)); }
    let y = tabY;
    p.forEach((c, i) => { pos(c, colX(t), y, 100 + i); y += c.offen ? uS : dS; });
  });
}
function pos(c, x, y, z) { c.x = x; c.y = y; c.z = z; c.el.style.left = x + 'px'; c.el.style.top = y + 'px'; c.el.style.zIndex = z; }
function plaetzeBauen() {
  const {topY, tabY} = L;
  const sym = s => `<svg viewBox="-20 -20 40 40"><use href="#s${s}" x="-20" y="-20" width="40" height="40"/></svg>`;
  let h = `<div class="platz stapel" data-p="stock" style="left:${colX(0)}px;top:${topY}px"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 11-2.4-5.7"/><path d="M20 4v5h-5"/></svg></div>`;
  for (let f = 0; f < 4; f++) h += `<div class="platz" data-p="found${f}" style="left:${colX(3 + f)}px;top:${topY}px">${sym(f)}</div>`;
  for (let t = 0; t < 7; t++) h += `<div class="platz" data-p="tab${t}" style="left:${colX(t)}px;top:${tabY}px"><b style="font:700 calc(var(--cw)*.36)/1 Cinzel,serif">K</b></div>`;
  plaetze.innerHTML = h;
}
const lokal = e => {
  const r = feld.getBoundingClientRect(); let x = e.clientX - r.left, y = e.clientY - r.top;
  if (G && G.rot) { x = r.width - x; y = r.height - y; }
  return [x, y];
};
function treffer(x, y) {
  let best = null;
  G.alle.forEach(c => { if (x >= c.x && x <= c.x + L.cw && y >= c.y && y <= c.y + L.ch && (!best || c.z > best.z || (c.z === best.z && wo(c).art === 'waste'))) best = c; });
  return best;
}

// ---------- Leiste ----------
const ICON = {
  zurueck: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/></svg>',
  tipp: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0012 3z"/></svg>'
};
function leisteBauen() {
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  const l = G.oben ? lO : lU, sp = G.sp;
  const d = el('div', 'sp dran');
  d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt"></span>`;
  l.appendChild(d); G.el = d;
  l.insertAdjacentHTML('beforeend', `<button class="wz" data-a="zurueck">${ICON.zurueck}<span>Zurück</span></button><button class="wz" data-a="tipp">${ICON.tipp}<span>Tipp</span></button>`);
  const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m);
  lO.classList.toggle('leer', !G.oben); lU.classList.toggle('leer', G.oben);
}
const sekunden = () => !G || !G.t0 ? 0 : Math.floor(((G.tEnde || Date.now()) - G.t0) / 1000);
function aktualisieren() {
  if (!G || !G.el) return;
  G.el.querySelector('.pkt').textContent = G.found.reduce((a, p) => a + p.length, 0);
  G.el.querySelector('small').textContent = `${uhr(sekunden())} · ${G.zuege} ${G.zuege === 1 ? 'Zug' : 'Züge'}`;
  const l = G.oben ? lO : lU;
  l.querySelector('[data-a="zurueck"]').disabled = !G.verlauf.length || G.busy;
  l.querySelector('[data-a="tipp"]').disabled = G.over || G.busy;
}
function melden(t, klein, ms = 1800) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.toggle('oben', !!G && G.oben);
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}

// ---------- Ablauf ----------
function starten(seed) {
  const sp = Mh.spielerListe(CFG)[0];
  const schmal = !istTisch() && innerWidth < 700;
  const ob = istTisch() && !schmal && sp.sitz === 'o';
  seed = seed != null ? seed : Math.floor(Math.random() * 2e9);
  const r = T.rng(seed), deck = [];
  for (let s = 0; s < 4; s++) for (let k = 1; k <= 13; k++) deck.push({id: s * 13 + k - 1, s, r: k, offen: false});
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  clearInterval(G && G.uhr);
  G = {sp, seed, ziehen: E.ziehen, oben: ob, rot: ob, stock: [], waste: [], found: [[], [], [], []], tab: [[], [], [], [], [], [], []], alle: [],
    verlauf: [], zuege: 0, tipps: 0, zurueck: 0, t0: null, tEnde: null, over: false, busy: true, gezaehlt: false};
  ende.classList.remove('an'); ende.innerHTML = '';
  L = null; layout();
  kartenL.innerHTML = '';
  deck.forEach(c => { c.el = el('div', 'kt'); c.el.innerHTML = vorne(c, L.klein) + RUECK; kartenL.appendChild(c.el); G.alle[c.id] = c; });
  let n = 0;
  for (let t = 0; t < 7; t++) for (let k = t; k < 7; k++) { const c = deck[n++]; G.tab[k].push(c); }
  G.tab.forEach(p => { oben(p).offen = true; });
  G.stock = deck.slice(n);
  // Austeilen: alle Karten vom Stapel aus
  G.alle.forEach(c => { c.el.style.transition = 'none'; pos(c, colX(0), L.topY, 100); });
  void kartenL.offsetWidth;
  leisteBauen(); layout(); aktualisieren();
  let v = 0;
  G.tab.forEach((p, t) => p.forEach((c, i) => { c.el.style.transition = ''; c.el.style.transitionDelay = ((i * 7 + t) * 18 * TEMPO) + 'ms'; v++; }));
  G.stock.forEach(c => { c.el.style.transition = ''; });
  lege();
  G.alle.forEach(c => c.el.classList.toggle('offen', c.offen));
  setTimeout(() => { if (!G) return; G.alle.forEach(c => { c.el.style.transitionDelay = ''; }); G.busy = false; aktualisieren(); }, (v * 18 + 350) * TEMPO);
  for (let i = 0; i < 6; i++) setTimeout(() => ton.klack(.35), i * 90 * TEMPO);
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  G.uhr = setInterval(() => { if (G && G.t0 && !G.over) aktualisieren(); }, 1000);
}
function offen(c, ja, anim) {
  if (c.offen === ja && c.el.classList.contains('offen') === ja) return;
  c.offen = ja;
  if (!anim) { c.el.classList.toggle('offen', ja); return; }
  c.el.classList.remove('dreht'); void c.el.offsetWidth; c.el.classList.add('dreht');
  setTimeout(() => c.el.classList.toggle('offen', c.offen), 130);
  setTimeout(() => c.el.classList.remove('dreht'), 280);
}
const zustand = () => ({st: G.stock.map(c => c.id), wa: G.waste.map(c => c.id), fo: G.found.map(p => p.map(c => c.id)), ta: G.tab.map(p => p.map(c => c.id)),
  of: G.alle.filter(c => c.offen).map(c => c.id), z: G.zuege});
function merke() { G.verlauf.push(zustand()); }
function zugBeginnt() {
  if (!G.t0) G.t0 = Date.now();
  if (!G.gezaehlt && G.sp.p) {
    const pr = T.profile.hol(G.sp.p.id);
    if (pr) { pr.partien = pr.partien || {}; pr.partien[SPIEL] = (pr.partien[SPIEL] || 0) + 1; pr.zuletzt = Date.now(); T.profile.aendern(pr); }
  }
  G.gezaehlt = true;
  tippWeg();
}
function ziehe(w, k, ziel) {
  merke(); zugBeginnt();
  const teil = pile(w).splice(k);
  pile(ziel).push(...teil);
  G.zuege++;
  if (w.art === 'tab') { const t = oben(G.tab[w.i]); if (t && !t.offen) offen(t, true, true); }
  if (ziel.art === 'found') ton.setzen(); else ton.klack(.8);
  lege(); aktualisieren(); pruefen();
}
function stapelKlick() {
  if (!G || G.busy || G.over) return;
  if (!G.stock.length) {
    if (!G.waste.length) return;
    merke(); zugBeginnt();
    G.stock = G.waste.reverse(); G.waste = [];
    G.stock.forEach(c => offen(c, false, false));
    G.zuege++; ton.wisch(); lege(); aktualisieren(); return;
  }
  merke(); zugBeginnt();
  const n = Math.min(G.ziehen, G.stock.length);
  for (let i = 0; i < n; i++) { const c = G.stock.pop(); G.waste.push(c); offen(c, true, true); }
  G.zuege++; ton.klack(.5); lege(); aktualisieren(); pruefen();
}
// Antippen: Ablage zuerst, sonst eine passende Reihe
function autoZug(c, w) {
  const einzeln = w.art !== 'tab' || w.k === pile(w).length - 1;
  if (einzeln && w.art !== 'found') {
    let f = [0, 1, 2, 3].find(i => G.found[i].length && legal([c], {art: 'found', i}));
    if (f == null) f = [0, 1, 2, 3].find(i => legal([c], {art: 'found', i}));
    if (f != null) { ziehe(w, w.k, {art: 'found', i: f}); return true; }
  }
  const stapel = pile(w).slice(w.k);
  const reihen = [1, 2, 3, 4, 5, 6, 7].map(d => ((w.art === 'tab' ? w.i : -1) + d + 7) % 7).filter(i => !(w.art === 'tab' && i === w.i));
  let t = reihen.find(i => G.tab[i].length && legal(stapel, {art: 'tab', i}));
  if (t == null && !(w.art === 'tab' && w.k === 0)) t = reihen.find(i => !G.tab[i].length && legal(stapel, {art: 'tab', i}));
  if (t != null) { ziehe(w, w.k, {art: 'tab', i: t}); return true; }
  ton.fehler(); stapel.forEach(k => { k.el.classList.remove('wackel'); void k.el.offsetWidth; k.el.classList.add('wackel'); setTimeout(() => k.el.classList.remove('wackel'), 380); });
  return false;
}
function pruefen() {
  if (G.found.every(p => p.length === 13)) { gewonnen(); return; }
  if (!G.stock.length && !G.waste.length && G.tab.every(p => p.every(c => c.offen))) autoAblegen();
}
async function autoAblegen() {
  if (G.busy) return;
  const id = G; G.busy = true; aktualisieren();
  melden('Alles offen', 'Die Karten gehen von selbst auf die Ablagen', 1500);
  await sleep(500);
  merke();
  while (G === id && !G.found.every(p => p.length === 13)) {
    let best = null;
    G.tab.forEach((p, i) => { const c = oben(p); if (!c) return; const f = [0, 1, 2, 3].find(j => legal([c], {art: 'found', i: j})); if (f != null && (!best || c.r < best.c.r)) best = {c, i, f}; });
    if (!best) break;
    G.tab[best.i].pop(); G.found[best.f].push(best.c); G.zuege++;
    ton.klack(.6); lege(); aktualisieren();
    await sleep(110);
  }
  if (G !== id) return;
  G.busy = false;
  if (G.found.every(p => p.length === 13)) gewonnen();
}

// ---------- Zurück und Tipp ----------
function zuruecknehmen() {
  if (!G || G.busy || !G.verlauf.length) return;
  if (G.over) return;
  const s = G.verlauf.pop(), K = id => G.alle[id];
  G.stock = s.st.map(K); G.waste = s.wa.map(K); G.found = s.fo.map(p => p.map(K)); G.tab = s.ta.map(p => p.map(K));
  const of = new Set(s.of);
  G.alle.forEach(c => offen(c, of.has(c.id), c.offen !== of.has(c.id)));
  G.zuege = s.z; G.zurueck++;
  tippWeg(); ton.wisch(); lege(); aktualisieren();
}
function tippSuchen() {
  const quellen = [];
  if (G.waste.length) quellen.push({art: 'waste', k: G.waste.length - 1});
  G.tab.forEach((p, i) => { if (p.length) quellen.push({art: 'tab', i, k: p.length - 1}); });
  for (const q of quellen) {
    const c = pile(q)[q.k];
    for (let f = 0; f < 4; f++) if (legal([c], {art: 'found', i: f})) return {q, ziel: {art: 'found', i: f}};
  }
  for (let i = 0; i < 7; i++) {
    const p = G.tab[i], k = p.findIndex(c => c.offen); if (k < 0) continue;
    const stapel = p.slice(k);
    for (let j = 0; j < 7; j++) {
      if (j === i || !legal(stapel, {art: 'tab', i: j})) continue;
      if (k > 0 || (G.tab[j].length && stapel[0].r !== 13)) return {q: {art: 'tab', i, k}, ziel: {art: 'tab', i: j}};
    }
  }
  if (G.waste.length) {
    const c = oben(G.waste);
    for (let j = 0; j < 7; j++) if (legal([c], {art: 'tab', i: j})) return {q: {art: 'waste', k: G.waste.length - 1}, ziel: {art: 'tab', i: j}};
  }
  if (G.stock.length || G.waste.length) return {stapel: true};
  return null;
}
function tippWeg() { document.querySelectorAll('.kt.tipp,.platz.tipp').forEach(e => e.classList.remove('tipp')); }
function tipp() {
  if (!G || G.busy || G.over) return;
  tippWeg();
  const t = tippSuchen();
  if (!t) { ton.fehler(); melden('Keine Züge mehr', 'Neu geben im Menü ⋯ oder Züge zurücknehmen', 2600); return; }
  G.tipps++; ton.tipp();
  if (t.stapel) {
    const c = oben(G.stock); if (c) c.el.classList.add('tipp'); else plaetze.querySelector('[data-p="stock"]').classList.add('tipp');
    melden(G.stock.length ? 'Karte vom Stapel ziehen' : 'Stapel neu umdrehen', null, 1500); return;
  }
  pile(t.q).slice(t.q.k).forEach(c => c.el.classList.add('tipp'));
  const z = oben(pile(t.ziel));
  if (z) z.el.classList.add('tipp'); else plaetze.querySelector(`[data-p="${t.ziel.art}${t.ziel.i}"]`).classList.add('tipp');
  G.tippZug = t;
}

// ---------- Eingaben ----------
feld.addEventListener('pointerdown', e => {
  if (!G || G.over || G.busy || D) return;
  const [x, y] = lokal(e), c = treffer(x, y);
  if (!c) { if (x >= colX(0) && x <= colX(0) + L.cw && y >= L.topY && y <= L.topY + L.ch) stapelKlick(); return; }
  const w = wo(c);
  if (w.art === 'stock') { stapelKlick(); return; }
  if (!c.offen) return;
  if ((w.art === 'waste' || w.art === 'found') && c !== oben(pile(w))) return;
  const stapel = pile(w).slice(w.k);
  D = {c, w, stapel, x0: e.clientX, y0: e.clientY, lx: x, ly: y, zieht: false, id: e.pointerId, start: stapel.map(k => [k.x, k.y])};
  try { feld.setPointerCapture(e.pointerId); } catch (x2) { /* egal */ }
});
feld.addEventListener('pointermove', e => {
  if (!D || e.pointerId !== D.id) return;
  if (!D.zieht && Math.hypot(e.clientX - D.x0, e.clientY - D.y0) > 9) { D.zieht = true; D.stapel.forEach((k, j) => { k.el.classList.add('zieht'); k.el.style.zIndex = 2000 + j; }); tippWeg(); }
  if (!D.zieht) return;
  const [x, y] = lokal(e), dx = x - D.lx, dy = y - D.ly;
  D.stapel.forEach((k, j) => { k.el.style.left = (D.start[j][0] + dx) + 'px'; k.el.style.top = (D.start[j][1] + dy) + 'px'; });
  D.dx = dx; D.dy = dy;
});
function loslassen(e) {
  if (!D || e.pointerId !== D.id || !G) return;
  const d = D; D = null;
  if (!d.zieht) { autoZug(d.c, d.w); return; }
  d.stapel.forEach(k => k.el.classList.remove('zieht'));
  const cx = d.start[0][0] + (d.dx || 0) + L.cw / 2, cy = d.start[0][1] + (d.dy || 0) + L.ch / 2;
  let ziel = null;
  for (let f = 0; f < 4 && !ziel; f++) { const x = colX(3 + f); if (Math.abs(cx - (x + L.cw / 2)) < L.cw * .75 && Math.abs(cy - (L.topY + L.ch / 2)) < L.ch * .75) ziel = {art: 'found', i: f}; }
  if (!ziel && cy > L.tabY - L.ch * .4) {
    let bd = 1e9;
    for (let t = 0; t < 7; t++) { const dd = Math.abs(cx - (colX(t) + L.cw / 2)); if (dd < bd && dd < L.cw * .8) { bd = dd; ziel = {art: 'tab', i: t}; } }
  }
  if (ziel && !(ziel.art === d.w.art && ziel.i === d.w.i) && legal(d.stapel, ziel)) { ziehe(d.w, d.w.k, ziel); return; }
  if (ziel && !(ziel.art === d.w.art && ziel.i === d.w.i)) ton.fehler();
  lege();
}
feld.addEventListener('pointerup', loslassen);
feld.addEventListener('pointercancel', loslassen);

[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b || !G) return;
  if (b.dataset.a === 'zurueck') { zuruecknehmen(); return; }
  if (b.dataset.a === 'tipp') { tipp(); return; }
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), ob = l === lO;
  m.innerHTML = '<button data-m="neu">Neu geben</button><button data-m="gleich">Dasselbe Spiel von vorn</button><button data-m="wahl">Einstellungen</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, ob ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove();
    if (x.dataset.m === 'neu') starten(); else if (x.dataset.m === 'gleich') starten(G.seed); else if (x.dataset.m === 'wahl') zurAuswahl(); else if (x.dataset.m === 'sammlung') T.zurSammlung();
  });
}));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ende ----------
function gewonnen() {
  if (G.over) return;
  G.over = true; G.busy = false; G.tEnde = Date.now(); tippWeg();
  const sek = sekunden();
  let rek = null, neu = false;
  if (G.sp.p) {
    const pr = T.profile.hol(G.sp.p.id);
    if (pr) {
      pr.siege = pr.siege || {}; pr.siege[SPIEL] = (pr.siege[SPIEL] || 0) + 1;
      pr.rekord = pr.rekord || {}; neu = pr.rekord[SPIEL] == null || sek < pr.rekord[SPIEL]; if (neu) pr.rekord[SPIEL] = sek; rek = pr.rekord[SPIEL];
      pr.zuletzt = Date.now(); T.profile.aendern(pr);
    }
  }
  G.res = {sek, zuege: G.zuege, tipps: G.tipps, neu};
  aktualisieren();
  // Karten fächern sich in der Mitte auf
  const liste = [0, 1, 2, 3].flatMap(f => G.found[f]), {fw, fh, cw, ch} = L;
  liste.forEach((c, i) => {
    const a = -70 + 140 * i / 51, rr = Math.min(fw, fh) * .36;
    c.el.classList.add('faecher'); c.el.style.transitionDelay = (i * 22 * TEMPO) + 'ms';
    pos(c, fw / 2 - cw / 2 + Math.sin(a * Math.PI / 180) * rr, fh * .62 - ch / 2 - Math.cos(a * Math.PI / 180) * rr * .55, 100 + i);
    c.el.style.transform = `rotate(${a}deg)`;
  });
  ton.sieg();
  for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), (500 + i * 260) * TEMPO);
  const zahl = (w, n) => `<div><b>${w}</b><small>${n}</small></div>`;
  const stats = zahl(uhr(sek), 'Zeit') + zahl(G.zuege, 'Züge') + (G.tipps ? zahl(G.tipps, G.tipps === 1 ? 'Tipp' : 'Tipps') : '');
  const rekText = rek != null ? `<div class="rek">${neu ? 'Neue Bestzeit!' : 'Deine Bestzeit: ' + uhr(rek)}</div>` : '';
  ende.innerHTML = `<div class="karte"><div class="haelfte ${G.oben ? 'oben' : ''}"><h2>Gewonnen!</h2><p>Alle 52 Karten liegen auf den Ablagen.</p><div class="elo">${stats}</div>${rekText}` +
    '<div class="acts"><button class="brass" data-e="neu">Neues Spiel</button><button class="ghost" data-e="gleich">Dasselbe nochmal</button><button class="ghost" data-e="wahl">Einstellungen</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div></div>';
  T.ecken(ende.querySelector('.karte'));
  const id = G;
  setTimeout(() => { if (G === id && G.over) ende.classList.add('an'); }, 2200 * TEMPO);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'neu') starten(); else if (b.dataset.e === 'gleich') starten(G.seed); else if (b.dataset.e === 'wahl') zurAuswahl(); else T.zurSammlung();
});
function zurAuswahl() {
  if (G) clearInterval(G.uhr);
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  kartenL.innerHTML = ''; plaetze.innerHTML = '';
  start.hidden = false; startZeichnen(); L = null; layout();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.patience || '' : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
Object.defineProperties(API, {G: {get: () => G}, L: {get: () => L}});
Object.assign(API, {E, starten, ziehe, legal, wo, pile, tippSuchen, stapelKlick, autoZug, zuruecknehmen, lege, pruefen, offen,
  punkt: c => { const r = feld.getBoundingClientRect(); let x = c.x + L.cw / 2, y = c.y + L.ch * .2; if (G.rot) { x = L.fw - x; y = L.fh - y; } return [r.left + x, r.top + y]; },
  platz: (x0, y0) => { const r = feld.getBoundingClientRect(); let x = x0, y = y0; if (G.rot) { x = L.fw - x; y = L.fh - y; } return [r.left + x, r.top + y]; },
  colX: i => colX(i)});
window.__patience = API;
window.__ready = true;
})();
