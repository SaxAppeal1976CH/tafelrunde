// Sternhalma für 2–6 Spieler (Mensch oder Computer). Kugel antippen, dann ein goldenes Ziel – Sprungketten laufen von selbst.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Halma;
const {$, el, esc, ton} = T;
const SPIEL = 'halma';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .04 : 1; // nur für Tests
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const FARBEN = ['#d8473d', '#2f7fd0', '#e3b52c', '#3d9a5b', '#8a55c8', '#efe6d2'];
const FNAME = ['Rot', 'Blau', 'Gelb', 'Grün', 'Violett', 'Weiss'];
const STUFEN = R.STUFEN;
const S3 = Math.sqrt(3) / 2, RH = 8.45, RT = 6.928 + 1.1;

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.halma.wahl', {}));
const merken = () => T.store.set('tafelrunde.halma.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 6, stufen: STUFEN, farben: FARBEN, info: p => `${T.profile.partien(p, SPIEL)} Partien`};

const spiel = $('#spiel'), brett = $('#brett'), marken = $('#marken'), kugeln = $('#kugeln'), meld = $('#meldung');
const lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  start.querySelector('.motorinfo').innerHTML = 'Bring deine zehn Kugeln in den gegenüberliegenden Zacken. Ein Schritt ins Nachbarloch – oder Sprünge über einzelne Kugeln, auch viele hintereinander.<br>' +
    'In fremden Zacken bleibt man nicht stehen. Wer zuerst alle Kugeln drüben hat, gewinnt.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Layout ----------
function layout() {
  const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = T.leisteU(u, W, H);
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const pad = Math.max(10, u * 2), lh = Math.max(ub * 8.6, 54), seite = W > H * 1.25;
  [lO, lU].forEach(l => { l.classList.toggle('quer', seite); l.classList.toggle('eng', !seite && (W - 2 * pad) / Math.max(1, l.querySelectorAll('.sp').length) < 190); });
  let a, top;
  if (seite) {
    const pw = Math.min(u * 40, Math.max(u * 26, W * .2));
    a = Math.min((H - 2 * pad) / (2 * RH), (W - 2 * pw - 4 * pad) / (2 * RH * S3));
    top = (H - 2 * RH * a) / 2;
    const sw = Math.min(pw, (W - 2 * RH * S3 * a) / 2 - 2 * pad);
    Object.assign(lU.style, {left: pad + 'px', top: H / 2 + 'px', width: sw + 'px', height: (H / 2 - pad) + 'px', transform: ''});
    Object.assign(lO.style, {left: (W - pad - sw) + 'px', top: pad + 'px', width: sw + 'px', height: (H / 2 - pad) + 'px', transform: 'rotate(180deg)'});
  } else {
    const hatO = !!G && Mh.istTisch() && G.pl.some(p => p.sitz === 'o');
    const t = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
    Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
    Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
    a = Math.min((bot - t) / (2 * RH), (W - 2 * pad) / (2 * RH * S3));
    top = t + (bot - t - 2 * RH * a) / 2;
  }
  const BW = 2 * RH * S3 * a, BH = 2 * RH * a;
  Object.assign(brett.style, {left: (W - BW) / 2 + 'px', top: top + 'px', width: BW + 'px', height: BH + 'px'});
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  L = {a, BW, BH};
  brett.style.setProperty('--k', (a * .74).toFixed(1) + 'px');
  zeichneBrett();
  if (G && G.els) { G.els.forEach((e, i) => e && setze(e, i)); markieren(); spurZeichnen(); }
}
const pos = i => { const l = R.LOCH[i]; return [L.BW / 2 + L.a * (l.x + l.z / 2), L.BH / 2 + L.a * S3 * l.z]; };
function setze(e, i) { const [x, y] = pos(i); e.style.setProperty('--x', x.toFixed(1) + 'px'); e.style.setProperty('--y', y.toFixed(1) + 'px'); }

// ---------- Brett zeichnen ----------
const TEX = {};
function zeichneBrett() {
  const cv = $('#holz'), dp = Math.min(devicePixelRatio || 1, 2), {a, BW, BH} = L, cx = BW / 2, cy = BH / 2;
  cv.width = Math.round(BW * dp); cv.height = Math.round(BH * dp);
  const g = cv.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0);
  const key = Math.round(BW);
  if (TEX.key !== key) {
    TEX.key = key;
    TEX.nuss = T.holz(Math.round(BW), Math.round(BH), {seed: 81, base: '#4a2812', dark: '16,7,2', light: '160,100,54', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 42, fib: 1.2, pores: .0014});
    TEX.ahorn = T.holz(Math.round(BW), Math.round(BH), {seed: 23, base: '#d9b585', dark: '120,78,36', light: '255,240,212', fx: 1, fy: 3.5, amp: .04, amp2: .012, wv: 1, bands: 34, fib: .9, pores: .0008});
  }
  const pt = (r, w) => [cx + r * Math.cos(w * Math.PI / 180), cy + r * Math.sin(w * Math.PI / 180)];
  const poly = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const hex = r => [0, 1, 2, 3, 4, 5].map(k => pt(r, 90 + 60 * k));
  const gold = g.createLinearGradient(0, 0, BW, BH);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.clearRect(0, 0, BW, BH);
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = a * .8; g.shadowOffsetY = a * .22; poly(hex(RH * a * .985)); g.fillStyle = '#3a1e0c'; g.fill(); g.restore();
  g.save(); poly(hex(RH * a * .985)); g.clip(); g.drawImage(TEX.nuss, 0, 0, BW, BH);
  const lg = g.createLinearGradient(0, 0, BW, BH); lg.addColorStop(0, 'rgba(255,220,170,.16)'); lg.addColorStop(.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.32)');
  g.fillStyle = lg; g.fillRect(0, 0, BW, BH); g.restore();
  poly(hex(RH * a * .968)); g.strokeStyle = gold; g.lineWidth = Math.max(1.2, a * .045); g.stroke();
  // Stern aus Ahorn
  const stern = Array.from({length: 12}, (_, k) => pt(k % 2 ? RT * a / Math.sqrt(3) : RT * a, 90 + 30 * k));
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = a * .35; g.shadowOffsetY = a * .05; poly(stern); g.fillStyle = '#2a1608'; g.fill(); g.restore();
  g.save(); poly(stern); g.clip(); g.drawImage(TEX.ahorn, 0, 0, BW, BH);
  const zacke = k => { const w = 90 + 60 * k; return [pt(RT * a * 1.02, w), pt(RT * a / Math.sqrt(3), w + 30), pt(RT * a / Math.sqrt(3), w - 30)]; };
  if (G) {
    const starts = new Set(G.pl.map(sp => sp.zack));
    G.pl.forEach(sp => {
      poly(zacke(sp.zack)); g.globalAlpha = .42; g.fillStyle = sp.farbe; g.fill();
      const z = R.ziel(sp.zack);
      if (!starts.has(z)) { poly(zacke(z)); g.globalAlpha = .16; g.fill(); }
      g.globalAlpha = 1;
    });
  }
  const vg = g.createRadialGradient(cx, cy, RT * a * .25, cx, cy, RT * a);
  vg.addColorStop(0, 'rgba(255,240,210,.12)'); vg.addColorStop(1, 'rgba(60,30,10,.28)');
  g.fillStyle = vg; g.fillRect(0, 0, BW, BH);
  g.restore();
  poly(stern); g.strokeStyle = gold; g.lineWidth = Math.max(1.2, a * .05); g.lineJoin = 'round'; g.stroke();
  // Löcher
  const r = a * .25;
  R.LOCH.forEach((l, i) => {
    const [x, y] = pos(i);
    const hg = g.createRadialGradient(x - r * .15, y - r * .3, r * .1, x, y, r);
    hg.addColorStop(0, '#120802'); hg.addColorStop(.7, '#33200f'); hg.addColorStop(1, 'rgba(95,62,30,.85)');
    g.fillStyle = hg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,244,220,.5)'; g.lineWidth = Math.max(1, a * .03); g.beginPath(); g.arc(x, y, r * 1.02, .12 * Math.PI, .88 * Math.PI); g.stroke();
  });
}

// ---------- Kugeln, Markierungen ----------
function kugelnBauen() {
  kugeln.innerHTML = ''; G.els = new Array(R.N).fill(null);
  G.b.forEach((p, i) => {
    if (p < 0) return;
    const e = el('div', 'kg'); e.style.setProperty('--f', G.pl[p].farbe); kugeln.appendChild(e); G.els[i] = e; setze(e, i);
  });
}
function markieren() {
  marken.querySelectorAll('.ziel').forEach(e => e.remove());
  if (!G || !G.els) return;
  G.els.forEach(e => e && e.classList.remove('kann', 'sel'));
  if (G.over || G.busy) return;
  const sp = G.pl[G.dran]; if (sp.cpu != null) return;
  if (G.sel == null) new Set(G.moegl.map(m => m.von)).forEach(i => G.els[i].classList.add('kann'));
  else {
    G.els[G.sel].classList.add('sel');
    G.ziele.forEach((pfad, j) => { const z = el('div', 'ziel' + (pfad.length > 2 ? ' weit' : '')); setze(z, j); marken.appendChild(z); });
  }
}
function spurZeichnen() {
  marken.querySelectorAll('.spur,svg.pfad').forEach(e => e.remove());
  if (!G || !G.spur) return;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'pfad');
  s.innerHTML = `<polyline points="${G.spur.pfad.map(i => pos(i).map(v => v.toFixed(1)).join(',')).join(' ')}" stroke="${G.spur.farbe}" style="stroke-width:${Math.max(2, L.a * .07).toFixed(1)}px;stroke-dasharray:${(L.a * .04).toFixed(1)} ${(L.a * .14).toFixed(1)}"/>`;
  marken.appendChild(s);
  const r = el('div', 'spur'); r.style.setProperty('--f', G.spur.farbe); setze(r, G.spur.pfad[0]); marken.appendChild(r);
}
function melden(txt, sp, ms = 1500) {
  meld.textContent = txt; meld.classList.toggle('oben', !!sp && Mh.istTisch() && sp.sitz === 'o'); meld.classList.add('an');
  clearTimeout(meld._t); meld._t = setTimeout(() => meld.classList.remove('an'), ms * TEMPO);
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  G.pl.forEach(sp => {
    const d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">0<small>IM ZIEL</small></span>`;
    (tisch && sp.sitz === 'o' ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  G.pl.forEach((sp, p) => {
    const dran = !G.over && p === G.dran, f = FNAME[sp.i % FNAME.length];
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').firstChild.textContent = R.imZiel(G.b, p, sp.zack);
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null) sm.innerHTML = `${f} · <span class="denkt">am Zug <span></span><span></span><span></span></span>`;
    else if (dran) sm.textContent = `${f} · ${G.sel != null ? 'Ziel antippen' : 'Kugel wählen'}`;
    else sm.textContent = sp.cpu != null ? `${f} · Computer · ${STUFEN[sp.cpu].d}` : f;
  });
}

// ---------- Ablauf ----------
function starten() {
  const pl = Mh.spielerListe(CFG), tisch = Mh.istTisch();
  const zk = R.zackenVerteilen(pl.map(sp => tisch ? sp.sitz : 'u'));
  pl.forEach((sp, p) => { sp.zack = zk[p]; sp.idx = p; sp.letzter = null; });
  G = {pl, b: R.neu(zk), dran: 0, sel: null, ziele: new Map(), moegl: [], busy: false, over: false, zuege: 0, spur: null, els: null};
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); kugelnBauen(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [150, 300, 450].forEach(t => setTimeout(ton.setzen, t));
  const id = G; setTimeout(() => { if (G === id) weiter(); }, 800 * TEMPO);
}
function weiter() {
  if (!G || G.over) return;
  const sp = G.pl[G.dran];
  G.sel = null; G.ziele = new Map();
  G.moegl = R.zuege(G.b, G.dran, sp.zack);
  leistenAktualisieren(); markieren();
  if (!G.moegl.length) { melden(`${sp.name}: kein Zug möglich`, sp); const id = G; setTimeout(() => { if (G === id) naechster(); }, 1300 * TEMPO); return; }
  if (sp.cpu != null) cpuZug();
}
async function cpuZug() {
  const id = G, p = G.dran, sp = G.pl[p];
  G.busy = true;
  await sleep(600); if (G !== id) return;
  const m = R.computer(G.b, p, sp.zack, sp.cpu, sp.letzter);
  G.busy = false;
  if (m) ziehe(m); else naechster();
}
async function ziehe(m) {
  const id = G, p = G.dran, sp = G.pl[p], e = G.els[m.von], zz = R.ziel(sp.zack);
  G.busy = true; G.sel = null; G.ziele = new Map(); markieren();
  marken.querySelectorAll('.spur,svg.pfad').forEach(x => x.remove());
  e.classList.add('hopp'); ton.heben();
  for (let s = 1; s < m.pfad.length; s++) {
    setze(e, m.pfad[s]); await sleep(m.pfad.length > 2 ? 200 : 170); if (G !== id) return;
    if (m.pfad.length > 2) ton.klack(.5);
  }
  e.classList.remove('hopp');
  G.b = R.ziehen(G.b, m); G.els[m.nach] = e; G.els[m.von] = null;
  ton.setzen();
  sp.letzter = m; G.spur = {pfad: m.pfad, farbe: sp.farbe}; G.zuege++;
  if (R.LOCH[m.nach].ecke === zz && R.LOCH[m.von].ecke !== zz) { const r = e.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 14); }
  spurZeichnen();
  G.busy = false;
  if (R.fertig(G.b, p, sp.zack)) { beenden(sp); return; }
  if (G.zuege > 400 * G.pl.length) { beenden(null); return; }
  naechster();
}
function naechster() { if (!G || G.over) return; G.dran = (G.dran + 1) % G.pl.length; weiter(); }

// ---------- Eingaben ----------
function lochBei(ev) {
  const r = brett.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  let best = -1, bd = L.a * .55;
  for (let i = 0; i < R.N; i++) { const [px, py] = pos(i), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } }
  return best;
}
brett.addEventListener('pointerdown', ev => {
  if (!G || G.busy || G.over) return;
  const sp = G.pl[G.dran]; if (sp.cpu != null) return;
  const i = lochBei(ev);
  if (i >= 0 && G.sel != null && G.ziele.has(i)) { ziehe({von: G.sel, nach: i, pfad: G.ziele.get(i)}); return; }
  if (i >= 0 && G.b[i] === G.dran && G.moegl.some(m => m.von === i)) {
    if (G.sel === i) { G.sel = null; G.ziele = new Map(); }
    else { G.sel = i; G.ziele = R.zieleVon(G.b, i, sp.zack); ton.heben(); }
    markieren(); leistenAktualisieren(); return;
  }
  const kand = i >= 0 ? G.moegl.filter(m => m.nach === i) : [];
  if (kand.length === 1 && G.sel == null) { ziehe(kand[0]); return; }
  if (G.sel != null) { G.sel = null; G.ziele = new Map(); markieren(); leistenAktualisieren(); }
});
function tipp() {
  if (!G || G.busy || G.over) return;
  const sp = G.pl[G.dran]; if (sp.cpu != null) return;
  const m = R.computer(G.b, G.dran, sp.zack, 2, sp.letzter); if (!m) return;
  ton.tipp();
  G.sel = m.von; G.ziele = new Map([[m.nach, m.pfad]]); markieren(); leistenAktualisieren();
}

// Menü in den Leisten
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO;
  const menschDran = !G.over && G.pl[G.dran].cpu == null;
  m.innerHTML = (menschDran ? '<button data-m="tipp">Tipp</button>' : '') +
    `<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="ton">${T.tonAn() ? 'Ton aus' : 'Ton an'}</button><button data-m="zu">Weiter spielen</button>`;
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  const sl = l.classList.contains('quer');
  Object.assign(m.style, oben ? {left: (sl ? r.right - mr.width : r.left) + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} :
    {left: (sl ? r.left : r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf();
    const a = x.dataset.m;
    if (a === 'ton') { T.tonAn(!T.tonAn()); x.textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; return; }
    m.remove();
    if (a === 'tipp') tipp();
    else if (a === 'neu') zurAuswahl();
    else if (a === 'sammlung') T.zurSammlung();
  });
}));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ende ----------
function beenden(sieger) {
  G.over = true; G.busy = false; markieren(); leistenAktualisieren();
  const rang = G.pl.slice().sort((a, b) => (b === sieger) - (a === sieger) || R.imZiel(G.b, b.idx, b.zack) - R.imZiel(G.b, a.idx, a.zack) || R.rest(G.b, a.idx, a.zack) - R.rest(G.b, b.idx, b.zack));
  G.pl.forEach(sp => {
    if (!sp.p) return; const p = T.profile.hol(sp.p.id); if (!p) return;
    p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.siege = p.siege || {};
    if (sp === sieger) p.siege[SPIEL] = (p.siege[SPIEL] || 0) + 1;
    p.zuletzt = Date.now(); T.profile.aendern(p);
  });
  const liste = `<ol class="rang">${rang.map(s => `<li>${Mh.pa(s)}<b>${esc(s.name)}</b><i>${R.imZiel(G.b, s.idx, s.zack)}/10</i></li>`).join('')}</ol>`;
  const titel = sieger ? `${esc(sieger.name)} gewinnt!` : 'Partie beendet';
  const teil = cls => `<div class="haelfte ${cls}"><h2>${titel}</h2>${liste}<div class="acts"><button class="brass" data-e="nochmal">Nochmal</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const zwei = Mh.istTisch() && G.pl.some(p => p.sitz === 'o') && G.pl.some(p => p.sitz !== 'o') && G.pl.filter(p => p.cpu == null).length > 1;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben')}<div class="trenn"></div>${teil('unten')}</div>` : `<div class="karte">${teil('')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an');
    if (sieger && sieger.cpu == null) ton.sieg(); else ton.remis();
    for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260);
  }, 900);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'nochmal') { spiel.classList.remove('an'); setTimeout(starten, 350); }
  else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  marken.innerHTML = ''; kugeln.innerHTML = '';
  start.hidden = false; startZeichnen(); layout();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.halma : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__halma = {get G() { return G; }, get L() { return L; }, E, R, starten, ziehe, pos, tipp};
window.__ready = true;
})();
