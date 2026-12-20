// Carrom für 2–4 Spieler. 2 Spieler: Weiss gegen Schwarz · 4 Spieler: zwei Teams (gegenüber) · 3 Spieler: Punktespiel.
// Schussstein auf der eigenen Linie verschieben, zurückziehen wie eine Schleuder und loslassen.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, C = window.Carrom;
const {$, el, esc, ton} = T;
const SPIEL = 'carrom';
const SCHNELL = new URLSearchParams(location.search).has('schnell');
const TEMPO = SCHNELL ? .04 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const FARBEN = ['#d8473d', '#2f7fd0', '#e3b52c', '#3d9a5b'];
const STUFEN = C.STUFEN;
const RAND = 7, GES = C.F + 2 * RAND, ZUG = 20;
const WERT = {w: 20, b: 10, q: 50};
const TNAME = {w: 'Weiss', b: 'Schwarz'};

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.carrom.wahl', {}));
const merken = () => T.store.set('tafelrunde.carrom.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 4, stufen: STUFEN, farben: FARBEN, info: p => `${T.profile.partien(p, SPIEL)} Partien`};

const spiel = $('#spiel'), brett = $('#brett'), meld = $('#meldung'), lauf = $('#lauf');
const lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  const n = E.spieler.length;
  const art = n === 3 ? '<b>Punktespiel:</b> jeder Stein zählt – Schwarz 10, Weiss 20, die rote Dame 50.' :
    n === 4 ? '<b>Zwei Teams</b> (Partner sitzen sich gegenüber): Weiss gegen Schwarz.' : '<b>Weiss gegen Schwarz:</b> versenke deine neun Steine.';
  start.querySelector('.motorinfo').innerHTML = `Schussstein auf deiner Linie verschieben, zurückziehen wie eine Schleuder und loslassen.<br>${art}` +
    (n !== 3 ? ' Die rote Dame muss mit einem eigenen Stein «gedeckt» werden.' : '') +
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
  const pad = Math.max(10, u * 2), lh = Math.max(ub * 8.6, 54), quer = W > H * 1.25;
  [lO, lU].forEach(l => { l.classList.toggle('quer', quer); l.classList.toggle('eng', !quer && (W - 2 * pad) / Math.max(1, l.querySelectorAll('.sp').length) < 190); });
  let BS, top;
  if (quer) {
    const pw = Math.min(u * 40, Math.max(u * 26, W * .2));
    BS = Math.min(H - 2 * pad, W - 2 * pw - 4 * pad); top = (H - BS) / 2;
    const sw = Math.min(pw, (W - BS) / 2 - 2 * pad);
    Object.assign(lU.style, {left: pad + 'px', top: H / 2 + 'px', width: sw + 'px', height: (H / 2 - pad) + 'px', transform: ''});
    Object.assign(lO.style, {left: (W - pad - sw) + 'px', top: pad + 'px', width: sw + 'px', height: (H / 2 - pad) + 'px', transform: 'rotate(180deg)'});
  } else {
    const hatO = !!G && Mh.istTisch() && G.pl.some(p => p.sitz === 'o');
    const t = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
    Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
    Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
    BS = Math.min(W - 2 * pad, bot - t); top = t + (bot - t - BS) / 2;
  }
  Object.assign(brett.style, {left: (W - BS) / 2 + 'px', top: top + 'px', width: BS + 'px', height: BS + 'px'});
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const dp = Math.min(devicePixelRatio || 1, 2);
  L = {BS, k: BS / GES, dp};
  lauf.width = Math.round(BS * dp); lauf.height = Math.round(BS * dp);
  SPR.key = null;
  zeichneBrett(); zeichne();
}
const px = v => (RAND + v) * L.k;

// ---------- Brett ----------
const TEX = {};
function zeichneBrett() {
  const cv = $('#holz'), {BS, k, dp} = L, o = RAND * k, F = C.F * k;
  cv.width = Math.round(BS * dp); cv.height = Math.round(BS * dp);
  const g = cv.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0);
  const key = Math.round(BS);
  if (TEX.key !== key) {
    TEX.key = key;
    TEX.rahmen = T.holz(Math.round(BS), Math.round(BS), {seed: 47, base: '#2a1307', dark: '8,3,1', light: '125,72,36', fx: 1.1, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0012});
    TEX.flaeche = T.holz(Math.round(F), Math.round(F), {seed: 9, base: '#e9cf9f', dark: '150,105,55', light: '255,244,218', fx: .9, fy: 2.6, amp: .035, amp2: .01, wv: .8, bands: 26, fib: .7, pores: .0005});
  }
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  g.clearRect(0, 0, BS, BS);
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = k * 3; g.shadowOffsetY = k; rr(0, 0, BS, BS, k * 2.4); g.fillStyle = '#2a1408'; g.fill(); g.restore();
  g.save(); rr(0, 0, BS, BS, k * 2.4); g.clip(); g.drawImage(TEX.rahmen, 0, 0, BS, BS);
  const lg = g.createLinearGradient(0, 0, BS, BS); lg.addColorStop(0, 'rgba(255,220,170,.18)'); lg.addColorStop(.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = lg; g.fillRect(0, 0, BS, BS); g.restore();
  rr(.75, .75, BS - 1.5, BS - 1.5, k * 2.4); g.strokeStyle = 'rgba(255,215,150,.4)'; g.lineWidth = 1.5; g.stroke();
  const gold = g.createLinearGradient(0, 0, BS, BS); gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  rr(k * 2.2, k * 2.2, BS - k * 4.4, BS - k * 4.4, k * 1.2); g.strokeStyle = gold; g.lineWidth = Math.max(1.2, k * .16); g.stroke();
  // Bande: helle Innenkante
  g.strokeStyle = 'rgba(255,220,160,.35)'; g.lineWidth = Math.max(1, k * .18); g.strokeRect(o - k * .5, o - k * .5, F + k, F + k);
  // Spielfläche
  g.drawImage(TEX.flaeche, o, o, F, F);
  const sh = g.createRadialGradient(o + F / 2, o + F / 2, F * .2, o + F / 2, o + F / 2, F * .75);
  sh.addColorStop(0, 'rgba(255,250,235,.16)'); sh.addColorStop(1, 'rgba(90,50,15,.22)');
  g.fillStyle = sh; g.fillRect(o, o, F, F);
  g.save(); g.beginPath(); g.rect(o, o, F, F); g.clip();
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = k * 1.6; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = k * 1.2; g.strokeRect(o - k * .6, o - k * .6, F + k * 1.2, F + k * 1.2);
  g.restore();
  const tinte = '#2b1a10', rot = '#b0281f', lw = Math.max(1, k * .13);
  g.lineCap = 'round';
  const P = (s, u, v) => { const [x, y] = C.zuBrett(s, u, v); return [px(x), px(y)]; };
  for (let s = 0; s < 4; s++) {
    // Grundlinien
    g.strokeStyle = tinte; g.lineWidth = lw;
    for (const v of [C.F - 10.15, C.F - 10.15 - 3.18]) { const a = P(s, 13.5, v), b = P(s, C.F - 13.5, v); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    for (const u of [13.5 + 1.59, C.F - 13.5 - 1.59]) {
      const [x, y] = P(s, u, C.VB);
      g.beginPath(); g.arc(x, y, 1.59 * k, 0, 7); g.fillStyle = rot; g.fill(); g.stroke();
      g.beginPath(); g.arc(x, y, .7 * k, 0, 7); g.fillStyle = 'rgba(255,230,200,.35)'; g.fill();
    }
  }
  // Diagonale Pfeile
  for (const [cx, cy] of [[0, 0], [C.F, 0], [C.F, C.F], [0, C.F]]) {
    const dx = cx ? -1 : 1, dy = cy ? -1 : 1, q = Math.SQRT1_2;
    const a = [px(cx + dx * 6.2), px(cy + dy * 6.2)], b = [px(cx + dx * 25), px(cy + dy * 25)];
    g.strokeStyle = tinte; g.lineWidth = lw; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    const h = 1.4 * k; g.beginPath(); g.moveTo(a[0] + dx * h * 1.4 - dy * h * .0, a[1] + dy * h * 1.4); g.lineTo(...a); g.lineTo(a[0] + dx * h * .1, a[1] + dy * h * 1.5); g.stroke();
    g.beginPath(); g.moveTo(a[0] + dx * h * 1.5, a[1] + dy * h * .1); g.lineTo(...a); g.stroke();
    const m = [px(cx + dx * 22.3), px(cy + dy * 22.3)];
    g.beginPath(); g.arc(m[0], m[1], 3.2 * k, Math.atan2(dy, dx) + Math.PI - 1.05, Math.atan2(dy, dx) + Math.PI + 1.05); g.stroke();
    void q;
  }
  // Mittelkreis und Rosette
  const mx = px(C.F / 2), my = px(C.F / 2);
  g.strokeStyle = tinte; g.lineWidth = lw;
  g.beginPath(); g.arc(mx, my, 17 * k, 0, 7); g.stroke();
  g.beginPath(); g.arc(mx, my, 16.2 * k, 0, 7); g.lineWidth = lw * .6; g.stroke();
  for (let i = 0; i < 8; i++) {
    const w = i * Math.PI / 4, r1 = 7.6 * k, r0 = 2 * k, sw = .26;
    g.beginPath(); g.moveTo(mx + r0 * Math.cos(w - sw), my + r0 * Math.sin(w - sw)); g.lineTo(mx + r1 * Math.cos(w), my + r1 * Math.sin(w)); g.lineTo(mx + r0 * Math.cos(w + sw), my + r0 * Math.sin(w + sw)); g.closePath();
    g.fillStyle = i % 2 ? tinte : rot; g.globalAlpha = .85; g.fill(); g.globalAlpha = 1;
  }
  g.beginPath(); g.arc(mx, my, 1.59 * k, 0, 7); g.fillStyle = rot; g.fill(); g.lineWidth = lw; g.stroke();
  // Taschen
  C.TASCHEN.forEach(([x, y]) => {
    const r = C.RP * k * 1.06, gx = px(x), gy = px(y);
    const tg = g.createRadialGradient(gx - r * .2, gy - r * .2, r * .1, gx, gy, r);
    tg.addColorStop(0, '#000'); tg.addColorStop(.8, '#120904'); tg.addColorStop(1, '#3a2412');
    g.fillStyle = tg; g.beginPath(); g.arc(gx, gy, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,225,170,.45)'; g.lineWidth = Math.max(1, k * .14); g.beginPath(); g.arc(gx, gy, r, 0, 7); g.stroke();
  });
}

// ---------- Steine (Sprites) ----------
const SPR = {};
function sprite(t) {
  if (SPR.key !== L.k) { SPR.key = L.k; SPR.c = {}; }
  if (SPR.c[t]) return SPR.c[t];
  const r = (t === 's' ? C.RS : C.RC) * L.k, dp = L.dp, S = Math.ceil(r * 2 * dp + 4);
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'); g.setTransform(dp, 0, 0, dp, S / 2, S / 2);
  const F = {w: ['#f7e9c9', '#dcc394', '#a9875a', 'rgba(120,85,40,.5)'], b: ['#4a3122', '#24150c', '#0d0704', 'rgba(210,170,120,.38)'],
    q: ['#e2463f', '#b11f1f', '#5e0b0b', 'rgba(255,200,180,.45)'], s: ['#fffdf6', '#ece4d2', '#b9ae96', 'rgba(60,90,160,.85)']}[t];
  const gr = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
  gr.addColorStop(0, F[0]); gr.addColorStop(.7, F[1]); gr.addColorStop(1, F[2]);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.lineWidth = Math.max(1, r * .07); g.strokeStyle = F[3];
  if (t === 's') {
    g.beginPath(); g.arc(0, 0, r * .74, 0, 7); g.stroke();
    g.beginPath(); g.arc(0, 0, r * .62, 0, 7); g.stroke();
    g.fillStyle = F[3];
    for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4; g.beginPath(); g.moveTo(r * .1 * Math.cos(w - .5), r * .1 * Math.sin(w - .5)); g.lineTo(r * .48 * Math.cos(w), r * .48 * Math.sin(w)); g.lineTo(r * .1 * Math.cos(w + .5), r * .1 * Math.sin(w + .5)); g.fill(); }
  } else {
    g.beginPath(); g.arc(0, 0, r * .8, 0, 7); g.stroke();
    g.beginPath(); g.arc(0, 0, r * .52, 0, 7); g.stroke();
    g.beginPath(); g.arc(0, 0, r * .16, 0, 7); g.fillStyle = F[3]; g.fill();
  }
  const hl = g.createRadialGradient(-r * .35, -r * .45, 0, -r * .35, -r * .45, r * .7);
  hl.addColorStop(0, 'rgba(255,255,255,.55)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hl; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r - .5, 0, 7); g.stroke();
  SPR.c[t] = c; return c;
}
function zeichneStein(g, t, x, y, sk = 1, alpha = 1) {
  const sp = sprite(t), w = sp.width / L.dp * sk, r = (t === 's' ? C.RS : C.RC) * L.k * sk;
  g.globalAlpha = alpha * .45; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + r * .12, y + r * .2, r * 1.02, r * .98, 0, 0, 7); g.fill();
  g.globalAlpha = alpha; g.drawImage(sp, x - w / 2, y - w / 2, w, w); g.globalAlpha = 1;
}

// ---------- Zeichnen pro Bild ----------
function zeichne() {
  if (!L) return;
  const g = lauf.getContext('2d'), {BS, k, dp} = L;
  g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, BS, BS);
  if (!G) return;
  const sp = G.pl[G.dran];
  // aktive Linie leuchtet
  if (!G.over && G.phase !== 'lauf') {
    const [ax, ay] = C.zuBrett(sp.seite, 13.5, C.VB), [bx, by] = C.zuBrett(sp.seite, C.F - 13.5, C.VB);
    g.strokeStyle = sp.farbe; g.globalAlpha = .35 + .15 * Math.sin(performance.now() / 300); g.lineWidth = 3.4 * k; g.lineCap = 'round';
    g.beginPath(); g.moveTo(px(ax), px(ay)); g.lineTo(px(bx), px(by)); g.stroke(); g.globalAlpha = 1;
  }
  const now = performance.now();
  G.sinken = G.sinken.filter(s => now - s.t0 < 320);
  G.sinken.forEach(s => { const f = (now - s.t0) / 320; zeichneStein(g, s.t, px(s.x + (s.px - s.x) * f), px(s.y + (s.py - s.y) * f), 1 - .55 * f, 1 - f); });
  G.d.forEach(o => { if (!o.weg && o.t !== 's') zeichneStein(g, o.t, px(o.x), px(o.y)); });
  const st = G.d[G.si];
  if (!st.weg) {
    zeichneStein(g, 's', px(st.x), px(st.y));
    if (G.phase === 'zielen' && !G.ok) { g.strokeStyle = 'rgba(220,40,30,.9)'; g.lineWidth = Math.max(2, k * .3); g.beginPath(); g.arc(px(st.x), px(st.y), C.RS * k * 1.1, 0, 7); g.stroke(); }
  }
  if (G.ziel) zielhilfe(g);
}
// Zeichentakt (ausser während die Physik selbst zeichnet)
function takt() { if (!G) return; if (G.phase !== 'lauf') zeichne(); G.raf = requestAnimationFrame(takt); }
function zielhilfe(g) {
  const {k} = L, st = G.d[G.si], z = G.ziel, fw = z.ok;
  const sx = px(st.x), sy = px(st.y);
  if (z.fx != null) { // Gummiband zum Finger
    g.strokeStyle = 'rgba(60,30,8,.45)'; g.lineWidth = Math.max(2, k * .25); g.setLineDash([]);
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(px(z.fx), px(z.fy)); g.stroke();
  }
  const h = C.strahl(G.d, st.x, st.y, z.dx, z.dy, C.RS, G.si), t = Math.min(h.t, 90);
  const ex = st.x + z.dx * t, ey = st.y + z.dy * t;
  g.strokeStyle = fw ? 'rgba(60,30,8,.9)' : 'rgba(120,110,95,.55)'; g.lineWidth = Math.max(2, k * .22); g.setLineDash([k * .5, k * .9]);
  g.beginPath(); g.moveTo(sx, sy); g.lineTo(px(ex), px(ey)); g.stroke();
  g.setLineDash([]);
  g.beginPath(); g.arc(px(ex), px(ey), C.RS * k, 0, 7); g.stroke();
  if (h.i >= 0 && fw) {
    const c = G.d[h.i], nx = c.x - ex, ny = c.y - ey, n = Math.hypot(nx, ny) || 1;
    g.strokeStyle = 'rgba(176,40,31,.95)'; g.setLineDash([k * .4, k * .7]);
    g.beginPath(); g.moveTo(px(c.x), px(c.y)); g.lineTo(px(c.x + nx / n * 14), px(c.y + ny / n * 14)); g.stroke(); g.setLineDash([]);
  }
  // Kraftring
  const kr = z.v / C.VMAX;
  g.strokeStyle = `hsl(${120 - kr * 120},85%,55%)`; g.lineWidth = Math.max(3, k * .45);
  g.beginPath(); g.arc(sx, sy, C.RS * k * 1.45, -Math.PI / 2, -Math.PI / 2 + kr * Math.PI * 2); g.stroke();
}
function anim() {}

function melden(txt, sp, ms = 1600) {
  meld.textContent = txt; meld.classList.toggle('oben', !!sp && Mh.istTisch() && sp.sitz === 'o'); meld.classList.add('an');
  clearTimeout(meld._t); meld._t = setTimeout(() => meld.classList.remove('an'), ms * TEMPO);
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  G.pl.forEach(sp => {
    const d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">0<small>${G.punkte ? 'PUNKTE' : 'VERSENKT'}</small></span>`;
    (tisch && sp.sitz === 'o' ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
const versenkt = t => G.d.filter(o => o.t === t && o.weg).length;
function leistenAktualisieren() {
  G.pl.forEach((sp, p) => {
    const dran = !G.over && p === G.dran;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').firstChild.textContent = G.punkte ? sp.punkte : versenkt(sp.team);
    const sm = sp.el.querySelector('small');
    const vor = G.punkte ? '' : `<i class="team ${sp.team}"></i>${TNAME[sp.team]} · `;
    if (dran && sp.cpu != null) sm.innerHTML = `${vor}<span class="denkt">am Zug <span></span><span></span><span></span></span>`;
    else if (dran) sm.innerHTML = `${vor}schieben, zurückziehen, loslassen`;
    else sm.innerHTML = vor + (sp.cpu != null ? `Computer · ${esc(STUFEN[sp.cpu].d)}` : (G.punkte ? 'Punktespiel' : 'Mensch'));
  });
}

// ---------- Ablauf ----------
function starten() {
  const tisch = Mh.istTisch(), liste = Mh.spielerListe(CFG), n = liste.length;
  const frei = new Set(n === 2 ? [0, 2] : [0, 1, 2, 3]);
  liste.forEach(sp => {
    const pref = !tisch ? [0, 2, 1, 3] : sp.sitz === 'o' ? [2, 1, 3, 0] : [0, 3, 1, 2];
    sp.seite = pref.find(s => frei.has(s)); frei.delete(sp.seite);
  });
  const pl = liste.slice().sort((a, b) => a.seite - b.seite);
  pl.forEach((sp, p) => { sp.team = n === 4 ? (sp.seite % 2 ? 'b' : 'w') : p === 0 ? 'w' : 'b'; sp.punkte = 0; sp.u = C.F / 2; sp.idx = p; });
  const d = C.aufstellen();
  G = {pl, d, si: d.findIndex(o => o.t === 's'), qi: d.findIndex(o => o.t === 'q'), dran: 0, phase: 'warten', punkte: n === 3,
    dame: 'brett', dameVon: null, over: false, sinken: [], ziel: null, drag: null, ok: true, schuesse: 0, raf: 0};
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  ton.rassel(6);
  cancelAnimationFrame(G.raf); takt();
  const id = G; setTimeout(() => { if (G === id) zugBeginnen(); }, 700 * TEMPO);
}
function strikerSetzen(u) {
  const sp = G.pl[G.dran], st = G.d[G.si];
  u = Math.max(C.UMIN, Math.min(C.UMAX, u));
  const [x, y] = C.zuBrett(sp.seite, u, C.VB);
  Object.assign(st, {x, y, vx: 0, vy: 0, weg: false});
  sp.u = u; G.ok = C.frei(G.d, x, y, C.RS, G.si);
}
function freieStelle(sp) {
  for (let k = 0; k < 60; k++) {
    const u = sp.u + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .8;
    if (u < C.UMIN || u > C.UMAX) continue;
    const [x, y] = C.zuBrett(sp.seite, u, C.VB);
    if (C.frei(G.d, x, y, C.RS, G.si)) return u;
  }
  return sp.u;
}
function zugBeginnen() {
  if (!G || G.over) return;
  const sp = G.pl[G.dran];
  G.ziel = null; G.drag = null;
  strikerSetzen(freieStelle(sp));
  leistenAktualisieren();
  if (sp.cpu != null) { G.phase = 'cpu'; anim(); cpuZug(); }
  else { G.phase = 'zielen'; anim(); }
}
async function cpuZug() {
  const id = G, sp = G.pl[G.dran];
  await sleep(500); if (G !== id) return;
  const sh = C.computer(G.d, sp.seite, sp.cpu, wertFuer(sp));
  if (!sh) { naechster(false); return; }
  // Schussstein hinschieben
  const u0 = sp.u, n = SCHNELL ? 1 : 18;
  for (let i = 1; i <= n; i++) { strikerSetzen(u0 + (sh.u - u0) * i / n); await new Promise(r => setTimeout(r, SCHNELL ? 0 : 22)); if (G !== id) return; }
  G.ziel = {dx: sh.dx, dy: sh.dy, v: sh.v, ok: true};
  await sleep(750); if (G !== id) return;
  G.ziel = null;
  schiessen(sh.dx, sh.dy, sh.v);
}
function wertFuer(sp) {
  if (G.punkte) return t => ({w: 2, b: 1, q: 4})[t] || 0;
  const eig = sp.team, rest = G.d.filter(o => o.t === eig && !o.weg).length;
  return t => {
    if (t === eig) return G.dame === 'offen' ? 2 : (G.dame === 'brett' && rest === 1 ? -.5 : 1);
    if (t === 'q') return G.dame === 'brett' && rest >= 2 ? 1.3 : G.dame === 'brett' && rest === 1 ? 1.5 : 0;
    return -1;
  };
}
function schiessen(dx, dy, v) {
  const st = G.d[G.si];
  st.vx = dx * v; st.vy = dy * v;
  G.phase = 'lauf'; G.versenkt = []; G.schuesse++;
  ton.klack(Math.min(1, v / 400));
  leistenAktualisieren();
  if (SCHNELL) {
    const ev = []; C.laufen(G.d, 30, ev); ev.forEach(e => { if (e.typ === 'tasche') G.versenkt.push(e.i); });
    zeichne(); setTimeout(auswerten, 10); return;
  }
  let last = performance.now(), klackT = 0;
  const id = G;
  const loop = now => {
    if (G !== id) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const ev = [], n = Math.round(dt / C.DT);
    for (let i = 0; i < n; i++) { C.schritt(G.d, C.DT, ev); if (C.ruhig(G.d)) break; }
    ev.forEach(e => {
      if (e.typ === 'tasche') {
        const o = G.d[e.i]; G.versenkt.push(e.i);
        G.sinken.push({t: o.t, x: o.x, y: o.y, px: e.x, py: e.y, t0: now});
        if (o.t === 's') ton.fehler(); else { ton.setzen(); const r = brett.getBoundingClientRect(); T.funken(r.left + px(e.x), r.top + px(e.y), 16); }
      } else if (now - klackT > 45 && e.v > 25) { klackT = now; ton.klack(Math.min(1, e.v / (e.typ === 'bande' ? 500 : 300)) * (e.typ === 'bande' ? .6 : 1)); }
    });
    zeichne();
    if (C.ruhig(G.d) && !G.sinken.length) { auswerten(); return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
// Stein zurück in die Mitte
function zurueck(i) {
  const o = G.d[i];
  for (let r = 0; r < 20; r += .6) for (let a = 0; a < 12; a++) {
    const w = a / 12 * Math.PI * 2, x = C.F / 2 + r * Math.cos(w), y = C.F / 2 + r * Math.sin(w);
    if (C.frei(G.d, x, y, o.r, i)) { Object.assign(o, {x, y, vx: 0, vy: 0, weg: false}); return; }
  }
}
function auswerten() {
  if (!G || G.over) return;
  const sp = G.pl[G.dran], vers = G.versenkt, foul = vers.includes(G.si), steine = vers.filter(i => i !== G.si);
  G.d[G.si].weg = true;
  let weiter = false, text = '';
  if (G.punkte) {
    if (foul) {
      steine.forEach(zurueck);
      const letzter = sp.gesammelt && sp.gesammelt.pop();
      if (letzter != null) { sp.punkte -= WERT[G.d[letzter].t]; zurueck(letzter); }
      text = 'Schussstein versenkt – Strafe';
    } else if (steine.length) {
      sp.gesammelt = sp.gesammelt || [];
      steine.forEach(i => { sp.punkte += WERT[G.d[i].t]; sp.gesammelt.push(i); });
      weiter = true; text = `+${steine.reduce((a, i) => a + WERT[G.d[i].t], 0)} · nochmals`;
    }
  } else {
    const eig = sp.team, own = steine.filter(i => G.d[i].t === eig), dame = steine.includes(G.qi);
    if (foul) {
      own.forEach(zurueck);
      if (dame || (G.dame === 'offen' && G.dameVon === eig)) { zurueck(G.qi); G.dame = 'brett'; }
      const straf = G.d.findIndex(o => o.t === eig && o.weg);
      if (straf >= 0) zurueck(straf);
      text = 'Schussstein versenkt – Strafe';
    } else {
      if (G.dame === 'offen' && G.dameVon === eig && !dame) {
        if (own.length) { G.dame = eig; text = 'Dame gedeckt!'; }
        else { zurueck(G.qi); G.dame = 'brett'; text = 'Dame nicht gedeckt – zurück in die Mitte'; }
      }
      if (dame) {
        if (own.length) { G.dame = eig; text = 'Dame versenkt und gedeckt!'; }
        else { G.dame = 'offen'; G.dameVon = eig; text = 'Dame versenkt – jetzt decken!'; }
      }
      weiter = own.length > 0 || dame;
      if (weiter && !text) text = 'Nochmals!';
    }
    // Letzter Stein erst nach der Dame
    for (const t of ['w', 'b']) {
      if (G.d.every(o => o.t !== t || o.weg) && (G.dame === 'brett' || G.dame === 'offen')) {
        const i = G.d.map((o, j) => j).filter(j => G.d[j].t === t).pop(); zurueck(i);
        if (G.dame === 'offen') { zurueck(G.qi); G.dame = 'brett'; }
        text = 'Zuerst die Dame!'; if (t === eig) weiter = false;
      }
    }
  }
  leistenAktualisieren(); zeichne();
  // Ende?
  if (G.punkte) {
    if (G.d.every(o => o.t === 's' || o.weg)) { beenden(); return; }
  } else {
    const gew = [sp.team, sp.team === 'w' ? 'b' : 'w'].find(t => G.d.every(o => o.t !== t || o.weg) && (G.dame === 'w' || G.dame === 'b'));
    if (gew) { beenden(gew); return; }
  }
  if (text) melden(text, sp, 1500);
  if (foul) ton.fehler();
  naechster(weiter);
}
function naechster(weiter) {
  if (!G || G.over) return;
  if (!weiter) G.dran = (G.dran + 1) % G.pl.length;
  G.phase = 'warten'; leistenAktualisieren();
  const id = G; setTimeout(() => { if (G === id) zugBeginnen(); }, (weiter ? 450 : 900) * TEMPO);
}

// ---------- Eingaben ----------
function cm(ev) { const r = brett.getBoundingClientRect(), k = r.width / GES; return [(ev.clientX - r.left) / k - RAND, (ev.clientY - r.top) / k - RAND]; }
function zielSetzen(fx, fy) {
  const sp = G.pl[G.dran], st = G.d[G.si], ax = st.x - fx, ay = st.y - fy, len = Math.hypot(ax, ay);
  if (len < .6) { G.ziel = null; return; }
  const dx = ax / len, dy = ay / len, [, lv] = C.richtungLokal(sp.seite, dx, dy);
  const kraft = Math.min(1, len / ZUG);
  G.ziel = {dx, dy, v: 25 + kraft * (C.VMAX - 25), ok: lv < -.08 && G.ok && len > 1.5, fx, fy};
}
brett.addEventListener('pointerdown', ev => {
  if (!G || G.phase !== 'zielen' || G.over) return;
  const sp = G.pl[G.dran]; if (sp.cpu != null) return;
  const [x, y] = cm(ev), st = G.d[G.si], [u, v] = C.zuLokal(sp.seite, x, y);
  if (Math.hypot(x - st.x, y - st.y) < C.RS * 2.4) G.drag = {id: ev.pointerId, art: null, x0: x, y0: y, u0: sp.u, uf: u};
  else if (Math.abs(v - C.VB) < 5 && u > C.UMIN - 5 && u < C.UMAX + 5) { strikerSetzen(u); G.drag = {id: ev.pointerId, art: 'schieben', u0: sp.u, uf: u}; ton.heben(); }
  else return;
  brett.setPointerCapture(ev.pointerId);
  anim();
});
brett.addEventListener('pointermove', ev => {
  if (!G || !G.drag || G.drag.id !== ev.pointerId) return;
  const sp = G.pl[G.dran], [x, y] = cm(ev), [u, v] = C.zuLokal(sp.seite, x, y), dr = G.drag;
  if (!dr.art) {
    const [, v0] = C.zuLokal(sp.seite, dr.x0, dr.y0), du = u - dr.uf, dv = v - v0;
    if (Math.hypot(du, dv) < .9) return;
    dr.art = Math.abs(du) > Math.abs(dv) * 1.3 && Math.abs(v - C.VB) < 3.5 ? 'schieben' : 'zielen';
  }
  if (dr.art === 'schieben') strikerSetzen(dr.u0 + (u - dr.uf));
  else zielSetzen(x, y);
});
const loslassen = ev => {
  if (!G || !G.drag || G.drag.id !== ev.pointerId) return;
  const dr = G.drag; G.drag = null;
  if (dr.art === 'zielen' && G.ziel && G.ziel.ok) { const z = G.ziel; G.ziel = null; schiessen(z.dx, z.dy, z.v); return; }
  if (dr.art === 'zielen' && G.ziel && !G.ok) melden('Schussstein liegt auf einem Stein', G.pl[G.dran], 1200);
  G.ziel = null; anim();
};
brett.addEventListener('pointerup', loslassen);
brett.addEventListener('pointercancel', loslassen);

// Menü in den Leisten
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO, sl = l.classList.contains('quer');
  m.innerHTML = `<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="ton">${T.tonAn() ? 'Ton aus' : 'Ton an'}</button><button data-m="zu">Weiter spielen</button>`;
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: (sl ? r.right - mr.width : r.left) + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} :
    {left: (sl ? r.left : r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf();
    const a = x.dataset.m;
    if (a === 'ton') { T.tonAn(!T.tonAn()); x.textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; return; }
    m.remove();
    if (a === 'neu') zurAuswahl(); else if (a === 'sammlung') T.zurSammlung();
  });
}));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ende ----------
function beenden(gewTeam) {
  G.over = true; G.phase = 'ende'; G.ziel = null; leistenAktualisieren(); zeichne();
  let rang, titel, zeile;
  if (G.punkte) {
    rang = G.pl.slice().sort((a, b) => b.punkte - a.punkte);
    const best = rang[0];
    titel = rang[1] && rang[1].punkte === best.punkte ? 'Unentschieden' : `${esc(best.name)} gewinnt!`;
    zeile = s => `<i>${s.punkte}</i>`;
    G.sieger = rang[1] && rang[1].punkte === best.punkte ? [] : [best];
  } else {
    const anderes = gewTeam === 'w' ? 'b' : 'w', rest = G.d.filter(o => o.t === anderes && !o.weg).length, pkt = rest + (G.dame === gewTeam ? 3 : 0);
    rang = G.pl.slice().sort((a, b) => (b.team === gewTeam) - (a.team === gewTeam));
    const sieger = G.pl.filter(s => s.team === gewTeam);
    titel = `${sieger.map(s => esc(s.name)).join(' & ')} ${sieger.length > 1 ? 'gewinnen' : 'gewinnt'}!`;
    zeile = s => `<i>${s.team === gewTeam ? '+' + pkt : ''}</i>`;
    G.sieger = sieger;
  }
  G.pl.forEach(sp => {
    if (!sp.p) return; const p = T.profile.hol(sp.p.id); if (!p) return;
    p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.siege = p.siege || {};
    if (G.sieger.includes(sp)) p.siege[SPIEL] = (p.siege[SPIEL] || 0) + 1;
    p.zuletzt = Date.now(); T.profile.aendern(p);
  });
  const liste = `<ol class="rang">${rang.map(s => `<li>${Mh.pa(s)}<b>${esc(s.name)}${G.punkte ? '' : ` <small>${TNAME[s.team]}</small>`}</b>${zeile(s)}</li>`).join('')}</ol>`;
  const teil = cls => `<div class="haelfte ${cls}"><h2>${titel}</h2>${liste}<div class="acts"><button class="brass" data-e="nochmal">Nochmal</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const zwei = Mh.istTisch() && G.pl.some(p => p.sitz === 'o') && G.pl.some(p => p.sitz !== 'o') && G.pl.filter(p => p.cpu == null).length > 1;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben')}<div class="trenn"></div>${teil('unten')}</div>` : `<div class="karte">${teil('')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an');
    if (G.sieger.some(s => s.cpu == null)) ton.sieg(); else ton.remis();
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
  if (G) cancelAnimationFrame(G.raf);
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  start.hidden = false; startZeichnen(); layout();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.carrom : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__carrom = {get G() { return G; }, get L() { return L; }, E, C, starten, schiessen, zielSetzen, strikerSetzen, px, cm};
window.__ready = true;
})();
