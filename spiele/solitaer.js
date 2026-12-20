// Solitär für den Spieletisch: rundes Holzbrett mit Glaskugeln. Eine Kugel springt über ihre Nachbarin in ein freies Loch,
// die übersprungene rollt in die Rinne. Ziel: nur noch eine Kugel, am besten im goldenen Loch in der Mitte.
// Antippen und Ziel antippen oder Kugel ziehen. Zurück-Knopf ohne Grenze, Tipp-Knopf mit Löser.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, S = window.Solitaer;
const {$, el, esc, ton} = T;
const SPIEL = 'solitaer';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1; // nur für Tests
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const RB = 4.45, RG = 3.93; // Brett- und Rinnenradius in Lochabständen des Kreuzbretts
// Glasfarben: hell, Grundton, dunkel
const GLAS = [['#ffd79a', '#d98a1e', '#4a2604'], ['#a8f0c8', '#25996a', '#06331f'], ['#b4ceff', '#2f62c9', '#0b1d4a'], ['#ffb0b8', '#c2364a', '#4a0714'],
  ['#a6f1f7', '#22a2b5', '#053a42'], ['#dcc8ff', '#7a52c4', '#2a1450'], ['#fff1a0', '#d8b02a', '#5a4205'], ['#eef3f8', '#93a3b6', '#2c3440']];
const KFS = 'tafelrunde.solitaer.fortschritt';

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}], aufgabe: 'kreuz'}, T.store.get('tafelrunde.solitaer.wahl', {}));
const ordnen = () => { E.spieler = [Object.assign({typ: 'm', id: null, sitz: 'u'}, E.spieler && E.spieler[0] || {}, {typ: 'm'})]; E.aufgabe = S.aufgabe(E.aufgabe).id; };
ordnen();
const merken = () => T.store.set('tafelrunde.solitaer.wahl', E);
const fortschritt = pid => (T.store.get(KFS, {})[pid || 'gast']) || {};
const geloest = pid => Object.keys(fortschritt(pid)).length;
const CFG = {spiel: SPIEL, E, merken, min: 1, max: 1, stufen: null, info: p => `${geloest(p.id)} von ${S.AUFGABEN.length} Aufgaben gelöst`};

const spiel = $('#spiel'), brett = $('#brett'), holz = $('#holz'), zieleL = $('#ziele'), kugelnL = $('#kugeln'), meldung = $('#meldung'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null, D = null;
const TEX = {};
const API = {};

// Glas-Verläufe einmal anlegen
$('#defs').insertAdjacentHTML('beforeend', GLAS.map((g, i) =>
  `<radialGradient id="gK${i}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${g[0]}"/><stop offset=".48" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></radialGradient>`).join(''));
function kugelSvg(f, w) {
  const g = GLAS[f];
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47" fill="url(#gK${f})"/>` +
    `<g clip-path="url(#kClip)" transform="rotate(${w})"><path d="M-48 16C-24 -30 8 36 48 -12" fill="none" stroke="${g[0]}" stroke-opacity=".6" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M-42 -10C-20 -40 10 10 42 -32" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="5" stroke-linecap="round"/></g>` +
    '<ellipse cx="13" cy="24" rx="23" ry="14" fill="url(#kLicht)"/>' +
    '<ellipse cx="-17" cy="-21" rx="14" ry="8.5" transform="rotate(-38 -17 -21)" fill="#fff" fill-opacity=".82"/><circle cx="-1" cy="-33" r="3.2" fill="#fff" fill-opacity=".7"/>' +
    '<circle r="46.5" fill="none" stroke="rgba(0,0,0,.38)" stroke-width="2"/></svg>';
}

// ---------- Startkarte ----------
function mini(a) {
  const b = S.BRETTER[a.brett];
  let s = '<svg viewBox="-4.7 -4.7 9.4 9.4" aria-hidden="true"><circle r="4.45" fill="#9a6436" stroke="#3a1f0c" stroke-width=".18"/><circle r="3.93" fill="none" stroke="#4a260e" stroke-width=".5"/>';
  b.pts.forEach((p, i) => {
    s += a.voll[i] ? `<circle cx="${p[0]}" cy="${p[1]}" r="${b.rk + .03}" fill="#f0c060" stroke="#7a4a10" stroke-width=".07"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="${b.rk * .8}" fill="#2a1408"/>`;
  });
  if (a.ziel != null) { const p = b.pts[a.ziel]; s += `<circle cx="${p[0]}" cy="${p[1]}" r="${b.rl + .1}" fill="none" stroke="#ffd76a" stroke-width=".12"/>`; }
  return s + '</svg>';
}
const kugelWort = n => n === 1 ? '1 Kugel' : n + ' Kugeln';
function startZeichnen() {
  ordnen();
  Mh.zeichnen(CFG, start);
  const fs = fortschritt(E.spieler[0].id);
  start.querySelector('.aufgaben').innerHTML = S.AUFGABEN.map((a, i) => {
    const n = a.voll.filter(Boolean).length, st = fs[a.id] === 2 ? ' <i>★</i>' : fs[a.id] ? ' <i>✓</i>' : '';
    return `<button data-auf="${a.id}" class="${E.aufgabe === a.id ? 'an' : ''}">${mini(a)}<b>${i + 1}. ${esc(a.name)}</b><small>${kugelWort(n)}${st}</small></button>`;
  }).join('');
  const a = S.aufgabe(E.aufgabe);
  start.querySelector('.motorinfo').innerHTML = 'Mit einer Kugel über eine Nachbarkugel in ein freies Loch springen – die übersprungene rollt in die Rinne.<br>' +
    (a.ziel != null ? 'Ziel: nur noch <b>eine Kugel</b>, am besten im <b>goldenen Loch</b> in der Mitte.' : 'Ziel: nur noch <b>eine Kugel</b> auf dem Brett.');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.auf) { ton.knopf(); E.aufgabe = b.dataset.auf; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Geometrie ----------
const istTisch = () => Mh.istTisch();
const px = p => { const s = G && G.rot ? -1 : 1; return [(RB + s * p[0]) * L.z, (RB + s * p[1]) * L.z]; };
const lokal = e => { const r = brett.getBoundingClientRect(), s = G && G.rot ? -1 : 1; return [s * ((e.clientX - r.left) / L.z - RB), s * ((e.clientY - r.top) / L.z - RB)]; };
function nahLoch(q, max) {
  let best = null, bd = 1e9;
  G.b.pts.forEach((p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; best = i; } });
  return bd <= max * G.b.abst ? best : null;
}
function rinnePunkt(i) {
  const step = 2 * G.b.rk * 1.06 / RG, k = Math.ceil(i / 2), a = Math.PI / 2 + (i % 2 ? 1 : -1) * k * step;
  return [RG * Math.cos(a), RG * Math.sin(a)];
}

function layout() {
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = W < 700 ? Math.max(u, 6) : u;
  [lO, lU].forEach(l => { l.style.setProperty('--u', ub + 'px'); l.classList.toggle('eng', W < 700); });
  const pad = Math.max(10, u * 2), lh = ub * 8.6, gap = Math.max(6, u * 1.2);
  const oben = !!G && G.oben;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
  const ay = oben ? pad + lh + gap : pad, ab = oben ? H - pad : H - pad - lh - gap;
  const A = {x: pad, y: ay, w: W - 2 * pad, h: Math.max(80, ab - ay)};
  const z = Math.min(A.w, A.h) / (2 * RB), bw = 2 * RB * z;
  const bx = A.x + (A.w - bw) / 2, by = A.y + (A.h - bw) / 2;
  const neu = !L || L.z !== z || (G && L.brett !== G.b.id + G.rot);
  L = {W, H, u, z, bx, by, bw, A, brett: G ? G.b.id + G.rot : ''};
  Object.assign(brett.style, {left: bx + 'px', top: by + 'px', width: bw + 'px', height: bw + 'px'});
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  if (G) {
    brett.style.setProperty('--d', (2 * G.b.rk * z) + 'px');
    if (neu) brettZeichnen();
    kugelnSetzen(); zieleZeigen();
  }
}

// ---------- Brett zeichnen ----------
function brettZeichnen() {
  const b = G.b, z = L.z, d = Math.min(devicePixelRatio || 1, 2), bw = L.bw, c = bw / 2;
  holz.width = Math.round(bw * d); holz.height = Math.round(bw * d);
  const g = holz.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const key = Math.round(bw);
  if (TEX.key !== key) {
    TEX.key = key;
    TEX.holz = T.holz(key, key, {seed: 23, base: '#a8693a', dark: '78,36,12', light: '236,178,118', fx: 1.1, fy: 2.4, amp: .05, amp2: .014, wv: 1.1, bands: 30, fib: 1.1, pores: .0012});
  }
  g.clearRect(0, 0, bw, bw);
  g.save(); g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.clip();
  g.drawImage(TEX.holz, 0, 0, bw, bw);
  // Wölbung: Licht oben links, dunkler Rand
  const w = g.createRadialGradient(c * .7, c * .62, c * .1, c, c, c);
  w.addColorStop(0, 'rgba(255,235,200,.2)'); w.addColorStop(.7, 'rgba(0,0,0,0)'); w.addColorStop(.93, 'rgba(40,14,2,.28)'); w.addColorStop(1, 'rgba(20,6,0,.6)');
  g.fillStyle = w; g.fillRect(0, 0, bw, bw);
  g.restore();
  // Kante
  g.lineWidth = Math.max(1, z * .05); g.strokeStyle = 'rgba(255,215,160,.35)'; g.beginPath(); g.arc(c, c, c - z * .08, Math.PI * .95, Math.PI * 1.75); g.stroke();
  // Rinne
  const rr = RG * z, rb = .74 * z;
  const rg = g.createRadialGradient(c, c, rr - rb / 2, c, c, rr + rb / 2);
  rg.addColorStop(0, 'rgba(255,220,170,.28)'); rg.addColorStop(.18, 'rgba(48,20,6,.9)'); rg.addColorStop(.6, 'rgba(70,32,10,.78)'); rg.addColorStop(.9, 'rgba(120,64,26,.6)'); rg.addColorStop(1, 'rgba(255,214,160,.32)');
  g.strokeStyle = rg; g.lineWidth = rb; g.beginPath(); g.arc(c, c, rr, 0, Math.PI * 2); g.stroke();
  // Löcher
  const rl = b.rl * z;
  b.pts.forEach(p => {
    const [x, y] = px(p);
    const h = g.createRadialGradient(x - rl * .18, y - rl * .22, rl * .05, x, y, rl);
    h.addColorStop(0, '#140802'); h.addColorStop(.62, '#2a1306'); h.addColorStop(.9, '#4a2510'); h.addColorStop(1, 'rgba(90,45,15,.9)');
    g.fillStyle = h; g.beginPath(); g.arc(x, y, rl, 0, Math.PI * 2); g.fill();
    const lip = g.createLinearGradient(x, y - rl, x, y + rl);
    lip.addColorStop(0, 'rgba(0,0,0,.5)'); lip.addColorStop(.55, 'rgba(0,0,0,0)'); lip.addColorStop(1, 'rgba(255,222,175,.55)');
    g.strokeStyle = lip; g.lineWidth = Math.max(1, rl * .14); g.beginPath(); g.arc(x, y, rl, 0, Math.PI * 2); g.stroke();
  });
  // goldener Ring um das Ziel-Loch
  if (G.a.ziel != null) {
    const [x, y] = px(b.pts[G.a.ziel]), r = rl * 1.34;
    const gr = g.createLinearGradient(x - r, y - r, x + r, y + r);
    gr.addColorStop(0, '#fff1b8'); gr.addColorStop(.35, '#d9a947'); gr.addColorStop(.65, '#f6d887'); gr.addColorStop(1, '#8a5a18');
    g.strokeStyle = 'rgba(40,16,2,.6)'; g.lineWidth = Math.max(1.5, z * .1); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = gr; g.lineWidth = Math.max(1, z * .065); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }
}

// ---------- Kugeln ----------
function kugelnBauen() {
  kugelnL.innerHTML = '';
  G.kugeln = Array(G.b.n).fill(null);
  let v = 0;
  G.voll.forEach((voll, i) => {
    if (!voll) return;
    const f = Math.floor(Math.random() * GLAS.length), k = {el: el('div', 'kugel ein'), f};
    k.el.innerHTML = kugelSvg(f, Math.floor(Math.random() * 360));
    k.el.style.setProperty('--v', (v++ * .025) + 's');
    kugelnL.appendChild(k.el); G.kugeln[i] = k;
  });
  setTimeout(() => G && G.kugeln.forEach(k => k && k.el.classList.remove('ein')), 1500);
}
function setz(k, p) { const [x, y] = px(p); k.el.style.left = x + 'px'; k.el.style.top = y + 'px'; }
function kugelnSetzen() {
  G.kugeln.forEach((k, i) => { if (k) setz(k, G.b.pts[i]); });
  G.rinne.forEach((k, i) => setz(k, rinnePunkt(i)));
}
const zuegeVon = i => S.moeglich(G.b, G.voll).filter(m => m[0] === i);
function waehle(i, tipp) {
  G.sel = i; G.tipp = tipp || null;
  G.kugeln.forEach((k, j) => { if (k) { k.el.classList.toggle('gewaehlt', j === i); k.el.classList.toggle('tipp', j === i && !!tipp); } });
  zieleZeigen();
}
function zieleZeigen() {
  zieleL.innerHTML = '';
  if (!G || G.sel == null || G.over) return;
  const ziele = G.tipp ? [G.tipp.z] : zuegeVon(G.sel).map(m => m[2]);
  ziele.forEach(z => { const d = el('div', 'ziel' + (G.tipp ? ' tipp' : '')), [x, y] = px(G.b.pts[z]); d.style.left = x + 'px'; d.style.top = y + 'px'; zieleL.appendChild(d); });
}
function wackeln(i) { const k = G.kugeln[i]; if (!k) return; k.el.classList.remove('wackel'); void k.el.offsetWidth; k.el.classList.add('wackel'); setTimeout(() => k.el.classList.remove('wackel'), 400); }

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
function leisteAktualisieren() {
  if (!G || !G.el) return;
  const rest = G.voll.filter(Boolean).length;
  G.el.querySelector('.pkt').textContent = rest;
  G.el.querySelector('small').textContent = innerWidth < 700 ? G.a.name : `${G.a.name} · ${G.spruenge} ${G.spruenge === 1 ? 'Sprung' : 'Sprünge'}`;
  const l = G.oben ? lO : lU;
  l.querySelector('[data-a="zurueck"]').disabled = !G.verlauf.length || G.busy;
  const t = l.querySelector('[data-a="tipp"]'); t.disabled = G.over; t.classList.toggle('denkt', !!G.denkt);
}
function melden(t, klein, ms = 1600) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.toggle('oben', !!G && G.oben);
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}

// ---------- Ablauf ----------
function starten() {
  const sp = Mh.spielerListe(CFG)[0], a = S.aufgabe(E.aufgabe);
  const schmal = !istTisch() && innerWidth < 700;
  const oben = istTisch() && !schmal && sp.sitz === 'o';
  G = {sp, a, b: S.BRETTER[a.brett], voll: a.voll.slice(), rinne: [], verlauf: [], sel: null, tipp: null, over: false, busy: false, denkt: false,
    spruenge: 0, tipps: 0, zurueck: 0, oben, rot: oben, weg: null, gezaehlt: false, t0: Date.now()};
  ende.classList.remove('an'); ende.innerHTML = ''; zieleL.innerHTML = '';
  kugelnBauen(); leisteBauen(); L = null; layout(); leisteAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [150, 330, 510].forEach(t => setTimeout(() => ton.klack(.5), t * TEMPO));
}

async function springen(a, z, gezogen) {
  if (!G || G.busy || G.over) return false;
  const mv = zuegeVon(a).find(m => m[2] === z); if (!mv) return false;
  const m = mv[1], id = G, k = G.kugeln[a], opfer = G.kugeln[m];
  G.busy = true; waehle(null);
  G.voll[a] = false; G.voll[m] = false; G.voll[z] = true;
  G.kugeln[z] = k; G.kugeln[a] = null; G.kugeln[m] = null;
  G.verlauf.push({a, m, z, opfer});
  G.spruenge++;
  if (G.weg && G.weg.length && G.weg[0][0] === a && G.weg[0][2] === z) G.weg.shift(); else G.weg = null;
  const [ax, ay] = px(G.b.pts[a]), [zx, zy] = px(G.b.pts[z]), [mx, my] = px(G.b.pts[m]);
  k.el.classList.add('springt');
  if (gezogen) {
    const v = [parseFloat(k.el.style.left), parseFloat(k.el.style.top)];
    k.el.animate([{left: v[0] + 'px', top: v[1] + 'px'}, {left: zx + 'px', top: zy + 'px'}], {duration: 110 * TEMPO, easing: 'ease-out'});
  } else {
    ton.heben();
    k.el.animate([
      {left: ax + 'px', top: ay + 'px', transform: 'translate(-50%,-50%) scale(1.1)'},
      {left: mx + 'px', top: (my - L.z * .55) + 'px', transform: 'translate(-50%,-50%) scale(1.32)', offset: .5},
      {left: zx + 'px', top: zy + 'px', transform: 'translate(-50%,-50%) scale(1)'}], {duration: 360 * TEMPO, easing: 'ease-in-out'});
  }
  k.el.style.left = zx + 'px'; k.el.style.top = zy + 'px';
  await sleep(gezogen ? 110 : 360);
  k.el.classList.remove('springt', 'zieht');
  ton.klack(1);
  if (G !== id) return false;
  // übersprungene Kugel rollt in die Rinne
  G.rinne.push(opfer); opfer.el.classList.add('rinne');
  ton.schlagen();
  setz(opfer, rinnePunkt(G.rinne.length - 1));
  setTimeout(() => ton.klack(.3), 470 * TEMPO);
  await sleep(160); if (G !== id) return false;
  G.busy = false; leisteAktualisieren();
  if (!S.moeglich(G.b, G.voll).length) beenden();
  return true;
}

function zuruecknehmen() {
  if (!G || G.busy || !G.verlauf.length) return;
  if (G.over) { G.over = false; ende.classList.remove('an'); G.kugeln.forEach(k => k && k.el.classList.remove('sieger')); }
  const v = G.verlauf.pop(), k = G.kugeln[v.z];
  G.voll[v.z] = false; G.voll[v.a] = true; G.voll[v.m] = true;
  G.kugeln[v.a] = k; G.kugeln[v.z] = null; G.kugeln[v.m] = v.opfer;
  G.rinne.pop(); v.opfer.el.classList.remove('rinne');
  G.zurueck++; G.spruenge--; G.weg = null;
  setz(k, G.b.pts[v.a]); setz(v.opfer, G.b.pts[v.m]);
  ton.wisch(); waehle(null); leisteAktualisieren();
}

async function tipp() {
  if (!G || G.busy || G.over || G.denkt) return;
  const id = G;
  let weg = G.weg && G.weg.length ? G.weg : null, ohneMitte = false;
  if (!weg) {
    G.denkt = true; leisteAktualisieren(); waehle(null);
    let w = await S.loese(G.b, G.voll, G.a.ziel, 4000);
    if (w === false && G.a.ziel != null) { w = await S.loese(G.b, G.voll, null, 3000); ohneMitte = !!w; }
    if (G !== id) return;
    G.denkt = false; leisteAktualisieren();
    if (!w) {
      ton.fehler();
      melden(w === null ? 'Kein sicherer Weg gefunden' : 'Von hier geht es nicht mehr auf eine Kugel', 'Nimm ein paar Sprünge zurück', 2600);
      return;
    }
    G.weg = weg = w;
  }
  const [a, , z] = weg[0];
  G.tipps++; ton.tipp();
  waehle(a, {a, z});
  if (ohneMitte) melden('Die Mitte geht nicht mehr', 'aber eine einzelne Kugel schon', 2200);
}

// ---------- Eingaben: antippen oder ziehen ----------
brett.addEventListener('pointerdown', e => {
  if (!G || G.over || G.busy || G.denkt) return;
  const i = nahLoch(lokal(e), .5);
  if (i == null) { if (G.sel != null) waehle(null); return; }
  if (G.voll[i]) {
    if (!zuegeVon(i).length) { ton.fehler(); wackeln(i); if (G.sel != null) waehle(null); return; }
    const war = G.sel === i && !G.tipp;
    if (G.sel !== i) { ton.heben(); waehle(i); }
    else if (G.tipp) waehle(i);
    D = {i, x0: e.clientX, y0: e.clientY, zieht: false, war, id: e.pointerId};
    try { brett.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
  } else if (G.sel != null && zuegeVon(G.sel).some(m => m[2] === i)) springen(G.sel, i, false);
  else { if (G.sel != null) { ton.fehler(); waehle(null); } }
});
brett.addEventListener('pointermove', e => {
  if (!D || e.pointerId !== D.id || !G) return;
  if (!D.zieht && Math.hypot(e.clientX - D.x0, e.clientY - D.y0) > 10) { D.zieht = true; G.kugeln[D.i].el.classList.add('zieht'); }
  if (D.zieht) { const r = brett.getBoundingClientRect(), k = G.kugeln[D.i]; k.el.style.left = (e.clientX - r.left) + 'px'; k.el.style.top = (e.clientY - r.top) + 'px'; }
});
function loslassen(e) {
  if (!D || e.pointerId !== D.id || !G) return;
  const d = D; D = null;
  const k = G.kugeln[d.i]; if (!k) return;
  if (d.zieht) {
    const z = nahLoch(lokal(e), .6);
    if (z != null && zuegeVon(d.i).some(m => m[2] === z)) { springen(d.i, z, true); return; }
    k.el.classList.remove('zieht'); setz(k, G.b.pts[d.i]);
  } else if (d.war) waehle(null);
}
brett.addEventListener('pointerup', loslassen);
brett.addEventListener('pointercancel', loslassen);

// Werkzeuge und Menü in der Leiste
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b || !G) return;
  if (b.dataset.a === 'zurueck') { zuruecknehmen(); return; }
  if (b.dataset.a === 'tipp') { tipp(); return; }
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO;
  m.innerHTML = '<button data-m="neu">Andere Aufgabe</button><button data-m="nochmal">Von vorn</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove();
    if (x.dataset.m === 'neu') zurAuswahl(); else if (x.dataset.m === 'nochmal') starten(); else if (x.dataset.m === 'sammlung') T.zurSammlung();
  });
}));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ende ----------
function beenden() {
  G.over = true; waehle(null); leisteAktualisieren();
  const rest = G.voll.filter(Boolean).length, letzte = G.voll.indexOf(true);
  const eins = rest === 1, mitte = eins && G.a.ziel != null && letzte === G.a.ziel, voll = eins && (mitte || G.a.ziel == null);
  // Profil: Partie zählen (einmal je Partie), Rekord auf dem ganzen Brett (weniger Kugeln = besser)
  let rek = null;
  if (G.sp.p) {
    const pr = T.profile.hol(G.sp.p.id);
    if (pr) {
      pr.partien = pr.partien || {};
      if (!G.gezaehlt) pr.partien[SPIEL] = (pr.partien[SPIEL] || 0) + 1;
      if (G.a.id === 'voll') { pr.rekord = pr.rekord || {}; if (pr.rekord[SPIEL] == null || rest < pr.rekord[SPIEL]) pr.rekord[SPIEL] = rest; rek = pr.rekord[SPIEL]; }
      pr.zuletzt = Date.now(); T.profile.aendern(pr);
    }
  }
  G.gezaehlt = true;
  if (eins) {
    const alle = T.store.get(KFS, {}), pid = G.sp.p ? G.sp.p.id : 'gast';
    alle[pid] = alle[pid] || {}; alle[pid][G.a.id] = Math.max(alle[pid][G.a.id] || 0, voll ? 2 : 1); T.store.set(KFS, alle);
  }
  G.res = {rest, mitte, eins, spruenge: G.spruenge, tipps: G.tipps};
  const titel = mitte ? 'Meisterlich!' : eins ? 'Geschafft!' : rest === 2 ? 'Fast!' : rest <= 4 ? 'Gut gespielt' : 'Keine Sprünge mehr';
  const text = mitte ? 'Die letzte Kugel liegt genau in der Mitte.' : eins ? (G.a.ziel != null ? 'Nur noch eine Kugel – nächstes Mal ins goldene Loch?' : 'Nur noch eine Kugel auf dem Brett.') :
    `Noch ${rest} Kugeln auf dem Brett.`;
  const idx = S.AUFGABEN.indexOf(G.a), naechste = S.AUFGABEN[idx + 1];
  const zahl = (w, n) => `<div><b>${w}</b><small>${n}</small></div>`;
  const stats = zahl(rest, rest === 1 ? 'Kugel' : 'Kugeln') + zahl(G.spruenge, 'Sprünge') + (G.tipps ? zahl(G.tipps, G.tipps === 1 ? 'Tipp' : 'Tipps') : '') + (G.zurueck ? zahl(G.zurueck, 'zurück') : '');
  const knoepfe = (!eins ? '<button class="brass" data-e="zurueck">Sprung zurück</button>' : '') +
    (eins && naechste ? '<button class="brass" data-e="weiter">Nächste Aufgabe</button>' : '') +
    `<button class="${eins && !naechste ? 'brass' : 'ghost'}" data-e="nochmal">Nochmal</button><button class="ghost" data-e="neu">Andere Aufgabe</button><button class="ghost" data-e="sammlung">Zur Sammlung</button>`;
  const rekText = rek != null ? `<div class="rek">Dein Bestes auf dem ganzen Brett: ${kugelWort(rek)}</div>` : '';
  ende.innerHTML = `<div class="karte"><div class="haelfte ${G.oben ? 'oben' : ''}"><h2>${titel}</h2><p>${esc(text)}</p><div class="elo">${stats}</div>${rekText}<div class="acts">${knoepfe}</div></div></div>`;
  T.ecken(ende.querySelector('.karte'));
  if (eins) {
    const k = G.kugeln[letzte]; k.el.classList.add('sieger');
    const r = k.el.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 50);
  }
  const id = G;
  setTimeout(() => {
    if (G !== id || !G.over) return;
    ende.classList.add('an');
    if (eins) { ton.sieg(); if (mitte) for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, (eins ? 1100 : 700) * TEMPO);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'zurueck') zuruecknehmen();
  else if (b.dataset.e === 'nochmal') starten();
  else if (b.dataset.e === 'weiter') { const i = S.AUFGABEN.indexOf(G.a); E.aufgabe = S.AUFGABEN[Math.min(i + 1, S.AUFGABEN.length - 1)].id; merken(); starten(); }
  else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  kugelnL.innerHTML = ''; zieleL.innerHTML = '';
  start.hidden = false; startZeichnen(); L = null; layout();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.solitaer || '' : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (G && L) brettZeichnen(); });
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
Object.defineProperties(API, {G: {get: () => G}, L: {get: () => L}});
Object.assign(API, {E, S, starten, springen, zuruecknehmen, tipp, px, punkt: i => { const r = brett.getBoundingClientRect(), [x, y] = px(G.b.pts[i]); return [r.left + x, r.top + y]; }});
window.__solitaer = API;
window.__ready = true;
})();
