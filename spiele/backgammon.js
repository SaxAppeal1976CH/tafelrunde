// Backgammon für den Spieletisch: zwei Spieler am Tisch oder gegen den Computer (3 Stufen), Elo pro Spieler.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Backgammon;
const {$, el, esc, ton} = T;
const SPIEL = 'backgammon';
const ELO = [850, 1250, 1600];
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .04 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN.map(s => ({n: s.n, d: s.d}));
const NAMEF = {w: 'Hell', b: 'Dunkel'};
const PIPS = {1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]};
const ohne = (w, d) => { const i = w.indexOf(d); return w.slice(0, i).concat(w.slice(i + 1)); };
const wuerfelWert = () => 1 + Math.floor(Math.random() * 6);

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.backgammon.wahl', {}));
const merken = () => T.store.set('tafelrunde.backgammon.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 2, stufen: STUFEN, farben: ['#e8d3a4', '#4a2c1e']};

const spiel = $('#spiel'), brett = $('#brett'), marken = $('#marken'), steine = $('#steine'), wbox = $('#wuerfel'), meld = $('#meldung');
const lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null, STK = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  Mh.infos(start, (s, i) => { s.textContent = (i === 0 ? 'Hell' : 'Dunkel') + (s.textContent ? ' · ' + s.textContent : ''); });
  start.querySelector('.motorinfo').innerHTML = 'Würfeln, ziehen und alle fünfzehn Steine nach Hause bringen – dann hinauswürfeln.<br>Einzelne Steine dürfen geschlagen werden. Wer zuerst alle draussen hat, gewinnt.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Masse ----------
function layout() {
  const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = T.leisteU(u, W, H), pad = Math.max(10, u * 2), lh = ub * 8.6;
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const hatO = !!G && Mh.istTisch() && Object.values(G.pl).some(p => p.sitz === 'o');
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
  const ratio = 1.34, BW = Math.min(W - 2 * pad, (bot - top) * ratio), BH = BW / ratio;
  Object.assign(brett.style, {left: (W - BW) / 2 + 'px', top: (top + (bot - top - BH) / 2) + 'px', width: BW + 'px', height: BH + 'px'});
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const fr = BH * .05, cw = (BW - 2 * fr) / 14.4, barW = cw * 1.1, trayW = cw * 1.2, PL = (BH - 2 * fr) * .42, d = Math.min(cw * .94, PL / 4.7);
  const neu = !L || Math.abs(L.BW - BW) > .5;
  L = {BW, BH, fr, cw, barW, trayW, PL, d, u, barX: fr + 6 * cw, trayX: fr + 12 * cw + barW + cw * .1};
  brett.style.setProperty('--d', d + 'px');
  if (neu) zeichneBrett();
  if (G && STK) { stapelSetzen(); markieren(); wuerfelZeichnen(); }
}
const colX = col => L.fr + col * L.cw + (col >= 6 ? L.barW : 0);
function punktGeo(i) {
  if (i <= 12) { const col = 12 - i; return {col, x: colX(col) + L.cw / 2, y0: L.BH - L.fr, dir: -1}; }
  const col = i - 13; return {col, x: colX(col) + L.cw / 2, y0: L.fr, dir: 1};
}
function stapelPos(i, k, n) { const g = punktGeo(i), d = L.d, sp = n <= 5 ? d : Math.min(d, (L.PL - d) / (n - 1)); return [g.x, g.y0 + g.dir * (d / 2 + k * sp)]; }
function barPos(c, k, n) {
  const d = L.d, sp = n <= 3 ? d * .9 : Math.min(d * .9, (L.BH / 2 - L.fr - d * 1.3) / (n - 1)), x = L.barX + L.barW / 2;
  return c === 'w' ? [x, L.BH / 2 + d * .8 + k * sp] : [x, L.BH / 2 - d * .8 - k * sp];
}
function ausPos(c, k) { const h = L.d * .27, x = L.trayX + L.trayW / 2; return c === 'w' ? [x, L.BH - L.fr - h / 2 - 2 - k * (h + 1.5)] : [x, L.fr + h / 2 + 2 + k * (h + 1.5)]; }

// ---------- Brett zeichnen ----------
const TEX = {};
function filz(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#1c4a32'; g.fillRect(0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), D = img.data, nz = T.vnoise(33), nz2 = T.vnoise(71), r = T.rng(4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y * w + x) * 4, v = (nz(x / 40, y / 40) - .5) * 16 + (nz2(x / 3, y / 3) - .5) * 14 + (r() - .5) * 10;
    D[k] += v * .5; D[k + 1] += v; D[k + 2] += v * .7;
  }
  g.putImageData(img, 0, 0);
  return c;
}
function zeichneBrett() {
  const cv = $('#holz'), dp = Math.min(devicePixelRatio || 1, 2), {BW, BH, fr, cw, barW, trayW, PL, barX, trayX} = L;
  cv.width = Math.round(BW * dp); cv.height = Math.round(BH * dp);
  const g = cv.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0);
  const key = Math.round(BW);
  if (TEX.key !== key) {
    TEX.key = key;
    TEX.rahmen = T.holz(Math.round(BW), Math.round(BH), {seed: 61, base: '#4a2812', dark: '16,7,2', light: '160,100,54', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 42, fib: 1.2, pores: .0014});
    TEX.filz = filz(Math.round(6 * cw * dp), Math.round((BH - 2 * fr) * dp));
  }
  g.drawImage(TEX.rahmen, 0, 0, BW, BH);
  const kante = g.createLinearGradient(0, 0, BW, BH);
  kante.addColorStop(0, 'rgba(255,220,170,.14)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, BW, BH);
  const gold = g.createLinearGradient(0, 0, BW, BH);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  const ih = BH - 2 * fr;
  for (const x0 of [fr, fr + 6 * cw + barW]) {
    g.drawImage(TEX.filz, x0, fr, 6 * cw, ih);
    for (let k = 0; k < 6; k++) for (const unten of [true, false]) {
      const col = (x0 === fr ? 0 : 6) + k, x = colX(col), y0 = unten ? BH - fr : fr, dir = unten ? -1 : 1;
      const rot = (col + (unten ? 0 : 1)) % 2 === 0;
      const gr = g.createLinearGradient(0, y0, 0, y0 + dir * PL);
      if (rot) { gr.addColorStop(0, '#a3322a'); gr.addColorStop(1, '#7a1f19'); } else { gr.addColorStop(0, '#efe2c2'); gr.addColorStop(1, '#cdb88c'); }
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + cw * .05, y0); g.lineTo(x + cw / 2, y0 + dir * PL); g.lineTo(x + cw * .95, y0); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,20,8,.45)'; g.lineWidth = 1; g.stroke();
    }
    const sh = g.createLinearGradient(0, fr, 0, fr + ih);
    sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(.06, 'rgba(0,0,0,0)'); sh.addColorStop(.94, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.3)');
    g.fillStyle = sh; g.fillRect(x0, fr, 6 * cw, ih);
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(x0 - 1, fr - 1, 6 * cw + 2, ih + 2);
    g.strokeStyle = gold; g.lineWidth = Math.max(1.2, fr * .06); g.strokeRect(x0 - fr * .3, fr * .7, 6 * cw + fr * .6, ih + fr * .6);
  }
  // Mittelsteg mit Scharnieren
  const bg = g.createLinearGradient(barX, 0, barX + barW, 0);
  bg.addColorStop(0, 'rgba(0,0,0,.45)'); bg.addColorStop(.15, 'rgba(0,0,0,0)'); bg.addColorStop(.85, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,.45)');
  g.fillStyle = bg; g.fillRect(barX, 0, barW, BH);
  for (const y of [BH * .22, BH * .78]) {
    const hg = g.createLinearGradient(barX, 0, barX + barW, 0); hg.addColorStop(0, '#8a6424'); hg.addColorStop(.5, '#f3d68a'); hg.addColorStop(1, '#8a6424');
    g.fillStyle = hg; g.fillRect(barX + barW * .3, y - cw * .45, barW * .4, cw * .9);
    g.fillStyle = 'rgba(60,40,10,.8)'; for (const dy of [-.3, 0, .3]) { g.beginPath(); g.arc(barX + barW / 2, y + dy * cw, cw * .05, 0, 7); g.fill(); }
  }
  // Ablage rechts
  const tg = g.createLinearGradient(trayX, 0, trayX + trayW, 0); tg.addColorStop(0, 'rgba(0,0,0,.55)'); tg.addColorStop(1, 'rgba(0,0,0,.25)');
  g.fillStyle = tg; g.fillRect(trayX, fr, trayW, ih);
  g.strokeStyle = gold; g.lineWidth = Math.max(1, fr * .05); g.strokeRect(trayX, fr, trayW, ih);
  g.beginPath(); g.moveTo(trayX, BH / 2); g.lineTo(trayX + trayW, BH / 2); g.stroke();
}

// ---------- Steine ----------
function steinEl(c) { const e = el('div', 'st ' + c); e.innerHTML = '<div class="s"></div>'; e.dataset.c = c; return e; }
function leereStapel() { return {p: Array.from({length: 25}, () => []), bar: {w: [], b: []}, off: {w: [], b: []}}; }
function aufstellen() {
  steine.innerHTML = ''; STK = leereStapel();
  const s = G.s;
  for (let i = 1; i <= 24; i++) { const n = Math.abs(s.p[i]), c = s.p[i] > 0 ? 'w' : 'b'; for (let k = 0; k < n; k++) { const e = steinEl(c); steine.appendChild(e); STK.p[i].push(e); } }
  for (const c of ['w', 'b']) {
    for (let k = 0; k < s.bar[c]; k++) { const e = steinEl(c); steine.appendChild(e); STK.bar[c].push(e); }
    for (let k = 0; k < s.off[c]; k++) { const e = steinEl(c); steine.appendChild(e); STK.off[c].push(e); }
  }
  stapelSetzen();
}
// Steine neu zuordnen (Rückgängig): vorhandene Elemente wandern an ihre Plätze
function neuVerteilen() {
  const pool = {w: [], b: []};
  for (let i = 1; i <= 24; i++) STK.p[i].forEach(e => pool[e.dataset.c].push(e));
  for (const c of ['w', 'b']) { pool[c].push(...STK.bar[c], ...STK.off[c]); }
  STK = leereStapel();
  const s = G.s, nimm = c => pool[c].pop() || (() => { const e = steinEl(c); steine.appendChild(e); return e; })();
  for (let i = 1; i <= 24; i++) { const n = Math.abs(s.p[i]), c = s.p[i] > 0 ? 'w' : 'b'; for (let k = 0; k < n; k++) STK.p[i].push(nimm(c)); }
  for (const c of ['w', 'b']) { for (let k = 0; k < s.bar[c]; k++) STK.bar[c].push(nimm(c)); for (let k = 0; k < s.off[c]; k++) STK.off[c].push(nimm(c)); }
  pool.w.concat(pool.b).forEach(e => e.remove());
  stapelSetzen();
}
function setzeEl(e, x, y, aus, z) {
  const d = L.d, h = aus ? d * .27 : d;
  e.classList.toggle('aus', aus); e.style.height = h + 'px';
  e.style.transform = `translate3d(${(x - d / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px,0)`;
  if (!e.classList.contains('hoch')) e.style.zIndex = z;
}
function zahl(a, aus) {
  a.forEach((e, k) => {
    let z = e.querySelector('.zahl');
    const soll = !aus && a.length > 5 && k === a.length - 1;
    if (soll && !z) { z = el('b', 'zahl'); e.appendChild(z); }
    if (z) { if (soll) z.textContent = a.length; else z.remove(); }
  });
}
function stapelSetzen() {
  for (let i = 1; i <= 24; i++) { const a = STK.p[i]; a.forEach((e, k) => { const [x, y] = stapelPos(i, k, a.length); setzeEl(e, x, y, false, k + 2); }); zahl(a); }
  for (const c of ['w', 'b']) {
    const b = STK.bar[c]; b.forEach((e, k) => { const [x, y] = barPos(c, k, b.length); setzeEl(e, x, y, false, 20 + k); }); zahl(b);
    const o = STK.off[c]; o.forEach((e, k) => { const [x, y] = ausPos(c, k); setzeEl(e, x, y, true, 2 + k); }); zahl(o, true);
  }
}

// ---------- Würfel ----------
const dreh = c => { const oben = Mh.istTisch() && G.pl[c].sitz === 'o'; return oben !== G.flip; };
const dieHtml = (v, c, cls = '') => `<div class="wf ${c === 'b' ? 'dunkel' : ''} ${cls}" style="--w:${(L.cw * .78).toFixed(1)}px">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => `<i class="${PIPS[v].includes(k) ? 'p' : ''}"></i>`).join('')}</div>`;
const halbMitte = c => c === 'w' ? L.fr + L.barW + 9 * L.cw : L.fr + 3 * L.cw;
function gruppe(c, html) {
  const g = el('div', 'wgruppe', html);
  Object.assign(g.style, {left: halbMitte(c) + 'px', top: L.BH / 2 + 'px', transform: `translate(-50%,-50%) rotate(${dreh(c) ? 180 : 0}deg)`});
  wbox.appendChild(g); return g;
}
function wuerfelZeichnen() {
  wbox.innerHTML = '';
  if (!G || G.over) return;
  if (G.phase === 'eroeffnung') {
    if (G.eroeff) for (const c of ['w', 'b']) gruppe(c, dieHtml(G.eroeff[c], c, G.eroeff.roll ? 'roll' : ''));
    return;
  }
  const c = G.zugC;
  if (G.phase === 'wurf') {
    if (G.pl[c].cpu != null) return;
    const b = el('button', 'wurfknopf', `<div class="paar">${dieHtml(5, c)}${dieHtml(2, c)}</div><span>Würfeln</span>`);
    Object.assign(b.style, {left: halbMitte(c) + 'px', top: L.BH / 2 + 'px', transform: `translate(-50%,-50%) rotate(${dreh(c) ? 180 : 0}deg)`});
    b.addEventListener('click', () => { if (G && G.phase === 'wurf' && G.pl[G.zugC].cpu == null) wuerfeln(); });
    wbox.appendChild(b); return;
  }
  if (G.phase === 'rollt') { gruppe(c, dieHtml(G.anz[0], c, 'roll') + dieHtml(G.anz[1], c, 'roll')); return; }
  if (G.phase === 'zug') {
    const liste = G.wurfListe, html = [];
    if (liste.length === 4) { const benutzt = 4 - G.rest.length; liste.forEach((v, k) => html.push(dieHtml(v, c, k < benutzt ? 'weg' : ''))); }
    else { let rest = G.rest.slice(); liste.forEach(v => { const da = rest.includes(v); if (da) rest = ohne(rest, v); html.push(dieHtml(v, c, da ? '' : 'weg')); }); }
    gruppe(c, html.join(''));
  }
}
function melden(txt, c, ms = 1500, x) {
  meld.style.left = (x != null ? x : c ? halbMitte(R.anders(c)) : L.BW / 2) + 'px';
  meld.textContent = txt; meld.classList.toggle('oben', !!c && dreh(c)); meld.classList.add('an');
  clearTimeout(meld._t); meld._t = setTimeout(() => meld.classList.remove('an'), ms * TEMPO);
}

// ---------- Markierungen ----------
function mkPunkt(i, cls) {
  const g = punktGeo(i), m = el('div', 'mk ' + cls);
  Object.assign(m.style, {left: colX(g.col) + 'px', width: L.cw + 'px', top: (g.dir < 0 ? L.BH - L.fr - L.PL : L.fr) + 'px', height: L.PL + 'px'});
  m.style.setProperty('--rg', g.dir < 0 ? '0deg' : '180deg');
  marken.appendChild(m);
}
function mkAus(c) {
  const m = el('div', 'mk ziel'), h = (L.BH - 2 * L.fr) / 2;
  Object.assign(m.style, {left: L.trayX + 'px', width: L.trayW + 'px', top: (c === 'w' ? L.BH / 2 : L.fr) + 'px', height: h + 'px'});
  m.style.setProperty('--rg', c === 'w' ? '0deg' : '180deg');
  marken.appendChild(m);
}
function ring(x, y, flach) {
  const m = el('div', 'mk ring' + (flach ? ' flach' : ''));
  Object.assign(m.style, {left: (x - L.d / 2) + 'px', top: (y - (flach ? L.d * .175 : L.d / 2)) + 'px'});
  steine.appendChild(m);
}
const topEl = (q, c) => { const a = q === 'bar' ? STK.bar[c] : STK.p[q]; return a[a.length - 1]; };
const kannSpielen = () => G && !G.over && !G.busy && G.phase === 'zug' && G.pl[G.zugC].cpu == null;
function markieren() {
  marken.innerHTML = ''; steine.querySelectorAll('.ring').forEach(e => e.remove());
  steine.querySelectorAll('.kann,.sel').forEach(e => e.classList.remove('kann', 'sel'));
  if (!G || G.over) return;
  if (G.letzter && G.letzter.c !== G.zugC) G.letzter.moves.forEach(m => { if (typeof m.from === 'number') mkPunkt(m.from, 'last'); if (typeof m.to === 'number') mkPunkt(m.to, 'last'); });
  if (!kannSpielen()) return;
  const c = G.zugC;
  new Set(G.er.map(m => m.from)).forEach(q => { const e = topEl(q, c); if (e) e.classList.add(q === G.sel ? 'sel' : 'kann'); });
  if (G.sel != null) G.ziele.forEach((pf, z) => { if (z === 'off') { mkAus(c); ring(...ausPos(c, G.s.off[c]), true); } else { mkPunkt(z, 'ziel'); const n = G.s.p[z] * (c === 'w' ? 1 : -1) > 0 ? STK.p[z].length : 0; ring(...stapelPos(z, n, n + 1)); } });
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  ['w', 'b'].forEach(c => {
    const sp = G.pl[c], d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div>` +
      (sp.cpu == null ? `<div class="knoepfe"><button data-a="wurf" class="brass" data-c="${c}" hidden>Würfeln</button><button data-a="rueck" data-c="${c}" hidden>Rückgängig</button></div>` : '') +
      `<span class="pkt">0<small>PIPS</small></span>`;
    (tisch && sp.sitz === 'o' ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  if (!G) return;
  ['w', 'b'].forEach(c => {
    const sp = G.pl[c], dran = !G.over && G.zugC === c && G.phase !== 'eroeffnung';
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').firstChild.textContent = R.pips(G.s, c);
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null) sm.innerHTML = `${NAMEF[c]} · <span class="denkt">am Zug <span></span><span></span><span></span></span>`;
    else if (dran && G.phase === 'wurf') sm.textContent = `${NAMEF[c]} · würfeln`;
    else if (dran) sm.textContent = `${NAMEF[c]} · ziehen`;
    else sm.textContent = sp.cpu != null ? `${NAMEF[c]} · Computer · ${STUFEN[sp.cpu].d}` : `${NAMEF[c]} · ${G.s.off[c]} draussen`;
    const wb = sp.el.querySelector('[data-a="wurf"]'), rb = sp.el.querySelector('[data-a="rueck"]');
    if (wb) wb.hidden = !(dran && G.phase === 'wurf');
    if (rb) rb.hidden = !(dran && G.phase === 'zug' && G.teil.length > 0);
  });
}
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !G) return;
  const a = b.dataset.a;
  if (a === 'wurf') { if (G.phase === 'wurf' && G.zugC === b.dataset.c) wuerfeln(); return; }
  if (a === 'rueck') { rueckgaengig(); return; }
  if (a === 'menue') menue(b, l);
}));
function menue(b, l) {
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO;
  const hier = ['w', 'b'].filter(c => G.pl[c].el.parentElement === l && G.pl[c].cpu == null);
  m.innerHTML = (G.over ? '' : (hier.length ? '<button data-m="aufgeben">Aufgeben</button>' : '')) +
    `<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="ton">${T.tonAn() ? 'Ton aus' : 'Ton an'}</button><button data-m="zu">Weiter spielen</button>`;
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', async ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf();
    const a = x.dataset.m;
    if (a === 'ton') { T.tonAn(!T.tonAn()); x.textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; return; }
    m.remove();
    if (a === 'neu') zurAuswahl();
    else if (a === 'sammlung') T.zurSammlung();
    else if (a === 'aufgeben') {
      const c = hier.length === 1 ? hier[0] : G.zugC;
      if (await T.frage({text: `${G.pl[c].name} gibt auf?`, ja: 'Aufgeben', rot: oben ? 180 : 0})) beenden({winner: R.anders(c), art: 1, aufgabe: true});
    }
  });
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG), pl = {w: liste[0], b: liste[1]};
  pl.w.c = 'w'; pl.b.c = 'b';
  const tisch = Mh.istTisch();
  G = {pl, s: R.neu(), zugC: 'w', phase: 'eroeffnung', eroeff: null, rest: [], wurfListe: [], teil: [], sel: null, ziele: new Map(), er: [],
    over: false, busy: false, zuege: 0, letzter: null, flip: tisch && pl.w.sitz === 'o' && pl.b.sitz !== 'o'};
  brett.classList.toggle('flip', G.flip);
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); aufstellen(); markieren(); leistenAktualisieren(); wuerfelZeichnen();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  setTimeout(eroeffnung, 800 * TEMPO);
}
async function eroeffnung() {
  const id = G; if (!G) return;
  let a, b;
  do {
    G.eroeff = {w: 1, b: 1, roll: true}; ton.rassel(10);
    for (let k = 0; k < 8; k++) { G.eroeff.w = wuerfelWert(); G.eroeff.b = wuerfelWert(); wuerfelZeichnen(); await sleep(75); if (G !== id) return; }
    a = wuerfelWert(); b = wuerfelWert();
    G.eroeff = {w: a, b, roll: false}; wuerfelZeichnen(); ton.klack();
    await sleep(700); if (G !== id) return;
    if (a === b) { melden('Gleich hoch – nochmals', null, 1000); await sleep(1100); if (G !== id) return; }
  } while (a === b);
  const c = a > b ? 'w' : 'b';
  melden(`${G.pl[c].name} beginnt`, c, 1400, L.BW / 2); ton.tipp();
  await sleep(1300); if (G !== id) return;
  G.zugC = c; G.eroeff = null;
  nachWurf(a, b);
}
async function wuerfeln() {
  if (!G || G.phase !== 'wurf') return;
  const id = G, c = G.zugC;
  G.phase = 'rollt'; G.anz = [1, 1]; ton.rassel(9); leistenAktualisieren();
  for (let k = 0; k < 8; k++) { G.anz = [wuerfelWert(), wuerfelWert()]; wuerfelZeichnen(); await sleep(70); if (G !== id) return; }
  ton.klack();
  nachWurf(wuerfelWert(), wuerfelWert(), c);
}
async function nachWurf(a, b) {
  const id = G, c = G.zugC;
  G.wurfListe = a === b ? [a, a, a, a] : [Math.max(a, b), Math.min(a, b)];
  G.rest = G.wurfListe.slice(); G.zugStart = G.s; G.teil = []; G.sel = null; G.ziele = new Map();
  G.phase = 'zug';
  G.er = R.erlaubt(G.s, c, G.rest);
  wuerfelZeichnen(); leistenAktualisieren();
  if (a === b) melden(`Pasch – viermal ${a}`, c, 1100);
  if (!G.er.length) {
    await sleep(500); if (G !== id) return;
    melden('Kein Zug möglich', c, 1600); await sleep(1700); if (G !== id) return;
    zugEnde(); return;
  }
  if (G.pl[c].cpu != null) { cpuZug(); return; }
  if (G.s.bar[c]) { G.sel = 'bar'; G.ziele = zieleVon('bar'); }
  markieren();
}
async function cpuZug() {
  const id = G, c = G.zugC;
  G.busy = true; markieren(); leistenAktualisieren();
  await sleep(500); if (G !== id) return;
  const moves = R.computer(G.s, c, G.rest, G.pl[c].cpu);
  for (const m of moves) {
    await einzelZug(c, m); if (G !== id) return;
    if (pruefeEnde()) return;
    await sleep(200); if (G !== id) return;
  }
  G.busy = false;
  await sleep(450); if (G !== id) return;
  zugEnde();
}
function zugEnde() {
  if (!G || G.over) return;
  clearTimeout(G.commitT);
  G.letzter = {c: G.zugC, moves: G.teil.slice()};
  G.zugC = R.anders(G.zugC); G.phase = 'wurf'; G.rest = []; G.wurfListe = []; G.teil = []; G.sel = null; G.er = []; G.zuege++;
  wuerfelZeichnen(); markieren(); leistenAktualisieren();
  if (G.pl[G.zugC].cpu != null) { const id = G; setTimeout(() => { if (G === id && G.phase === 'wurf') wuerfeln(); }, 600 * TEMPO); }
}
async function einzelZug(c, m) {
  const quelle = m.from === 'bar' ? STK.bar[c] : STK.p[m.from], e = quelle.pop();
  let geschlagen = null;
  if (m.hit) geschlagen = STK.p[m.to].pop();
  (m.to === 'off' ? STK.off[c] : STK.p[m.to]).push(e);
  G.s = R.anwenden(G.s, c, m); G.rest = ohne(G.rest, m.d); G.teil.push(m);
  e.classList.add('hoch'); e.style.zIndex = 40;
  ton.heben();
  stapelSetzen();
  await sleep(330);
  e.classList.remove('hoch');
  stapelSetzen();
  if (geschlagen) {
    STK.bar[R.anders(c)].push(geschlagen); stapelSetzen(); ton.schlagen();
    const r = e.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 22);
  } else if (m.to === 'off') { ton.klack(1.2); } else ton.setzen();
  wuerfelZeichnen(); leistenAktualisieren();
}
// Ziele für einen Stein: mit einem Würfel oder mehreren hintereinander
function zieleVon(src) {
  const out = new Map(), c = G.zugC;
  const rec = (s, rest, from, pfad) => {
    for (const m of R.erlaubt(s, c, rest)) {
      if (m.from !== from) continue;
      const np = pfad.concat([m]);
      if (!out.has(m.to) || out.get(m.to).length > np.length) out.set(m.to, np);
      if (m.to !== 'off' && rest.length > 1) rec(R.anwenden(s, c, m), ohne(rest, m.d), m.to, np);
    }
  };
  rec(G.s, G.rest, src, []);
  return out;
}
function feldBei(ev) {
  const r = brett.getBoundingClientRect(), k = r.width / L.BW;
  let x = (ev.clientX - r.left) / k, y = (ev.clientY - r.top) / k;
  if (G.flip) { x = L.BW - x; y = L.BH - y; }
  if (x >= L.trayX - L.cw * .1 && x <= L.trayX + L.trayW + L.fr * .5) return 'off';
  if (x >= L.barX && x < L.barX + L.barW) return 'bar';
  let col;
  if (x < L.fr - 2 || x > L.trayX) return null;
  if (x < L.barX) col = Math.floor((x - L.fr) / L.cw); else col = 6 + Math.floor((x - L.barX - L.barW) / L.cw);
  if (col < 0 || col > 11) return null;
  return y > L.BH / 2 ? 12 - col : 13 + col;
}
brett.addEventListener('pointerdown', ev => {
  if (!kannSpielen() || ev.target.closest('.wurfknopf')) return;
  const f = feldBei(ev); if (f == null) return;
  const c = G.zugC;
  if (G.sel != null) {
    const pf = G.ziele.get(f);
    if (pf) { ausfuehren(pf); return; }
    if (f === G.sel) {
      const m = G.er.filter(x => x.from === G.sel).sort((a, b) => b.d - a.d)[0];
      if (m) { ausfuehren([m]); return; }
    }
  }
  if (G.er.some(m => m.from === f)) { G.sel = f; G.ziele = zieleVon(f); ton.heben(); markieren(); return; }
  // Ziel ohne Auswahl: wenn genau ein Stein dorthin kann
  const kand = [];
  new Set(G.er.map(m => m.from)).forEach(q => { const pf = zieleVon(q).get(f); if (pf) kand.push(pf); });
  if (kand.length === 1) { ausfuehren(kand[0]); return; }
  if (G.s.bar[c]) { G.sel = 'bar'; G.ziele = zieleVon('bar'); markieren(); return; }
  if (G.sel != null) { G.sel = null; markieren(); }
});
async function ausfuehren(pfad) {
  const id = G, c = G.zugC;
  G.busy = true; G.sel = null; markieren();
  for (const m of pfad) { await einzelZug(c, m); if (G !== id) return; if (pruefeEnde()) return; }
  G.busy = false;
  G.er = R.erlaubt(G.s, c, G.rest);
  if (G.s.bar[c] && G.er.length) { G.sel = 'bar'; G.ziele = zieleVon('bar'); }
  leistenAktualisieren(); markieren();
  if (!G.er.length) { G.commitT = setTimeout(() => { if (G === id && !G.over && G.zugC === c && !G.er.length) zugEnde(); }, 1100 * TEMPO); }
}
function rueckgaengig() {
  if (!G || G.busy || G.phase !== 'zug' || !G.teil.length || G.pl[G.zugC].cpu != null) return;
  clearTimeout(G.commitT);
  ton.wisch();
  G.s = G.zugStart; G.rest = G.wurfListe.slice(); G.teil = []; G.sel = null; G.ziele = new Map();
  G.er = R.erlaubt(G.s, G.zugC, G.rest);
  if (G.s.bar[G.zugC]) { G.sel = 'bar'; G.ziele = zieleVon('bar'); }
  neuVerteilen(); wuerfelZeichnen(); leistenAktualisieren(); markieren();
}
function pruefeEnde() { const r = R.ende(G.s); if (r) { beenden(r); return true; } return false; }

// ---------- Ende ----------
function beenden(res) {
  if (!G || G.over) return;
  clearTimeout(G.commitT);
  G.over = true; G.busy = false; G.sel = null; markieren(); wuerfelZeichnen(); leistenAktualisieren();
  const w = res.winner, a = G.pl.w, b = G.pl.b, score = w === 'w' ? 1 : 0;
  let diff = [null, null];
  if (G.zuege >= 4 || res.aufgabe == null) {
    if (a.cpu == null && b.cpu == null && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (a.cpu != null || b.cpu != null) {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p && m.cpu == null) { const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score); diff = m === a ? [d[0], null] : [null, d[0]]; }
    }
  }
  const eloT = ['w', 'b'].map((c, i) => diff[i] ? `<div class="elo2">${esc(G.pl[c].name)}: ${diff[i].alt} → <b>${diff[i].neu}</b> (${diff[i].diff >= 0 ? '+' : '−'}${Math.abs(diff[i].diff)})</div>` : '').join('');
  const art = res.aufgabe ? `${esc(G.pl[R.anders(w)].name)} gibt auf` : res.art === 3 ? 'Backgammon!' : res.art === 2 ? 'Gammon!' : 'alle Steine draussen';
  const text = `${esc(G.pl[w].name)} gewinnt – ${art}`;
  const titel = c => !c ? `${esc(G.pl[w].name)} gewinnt!` : c === w ? 'Gewonnen!' : 'Verloren';
  const teil = (cls, c) => `<div class="haelfte ${cls}"><h2>${titel(c)}</h2><p>${text}</p>${eloT}<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const oben = ['w', 'b'].find(c => G.pl[c].sitz === 'o'), unten = ['w', 'b'].find(c => G.pl[c].sitz !== 'o');
  const zwei = Mh.istTisch() && oben && unten && a.cpu == null && b.cpu == null;
  const ich = a.cpu == null && b.cpu != null ? 'w' : b.cpu == null && a.cpu != null ? 'b' : null;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben', oben)}<div class="trenn"></div>${teil('unten', unten)}</div>` : `<div class="karte">${teil('', ich)}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an');
    if (G.pl[w].cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, 900);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') { E.spieler.reverse(); merken(); spiel.classList.remove('an'); setTimeout(starten, 350); }
  else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  if (G) clearTimeout(G.commitT);
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.backgammon : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__bg = {get G() { return G; }, get L() { return L; }, E, R, starten, wuerfeln, rueckgaengig};
window.__ready = true;
})();
