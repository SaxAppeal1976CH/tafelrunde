// Vier in einer Reihe für den Spieletisch: zwei Spieler am Tisch oder gegen den Computer (3 Stufen), Elo pro Spieler.
// Sitzen sich zwei Menschen gegenüber, liegt der Rahmen quer: Beide sehen ihn von der Seite, die Steine fallen nach links.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Vier;
const {$, el, esc, ton} = T;
const SPIEL = 'vier';
const ELO = [800, 1300, 1750];
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN;
const FN = {1: 'Hell', 2: 'Rot'};

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.vier.wahl', {}));
const merken = () => T.store.set('tafelrunde.vier.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 2, stufen: STUFEN, farben: ['#eedcb0', '#a8352a']};

const spiel = $('#spiel'), brett = $('#brett'), steine = $('#steine'), marken = $('#marken'), spalten = $('#spalten'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  Mh.infos(start, (s, i) => { s.textContent = (i === 0 ? 'Hell · beginnt' : 'Rot') + (s.textContent ? ' · ' + s.textContent : ''); });
  start.querySelector('.motorinfo').innerHTML = 'Abwechselnd einen Stein oben in eine Spalte werfen – er fällt ganz nach unten.<br>' +
    'Wer zuerst <b>vier eigene Steine in einer Linie</b> hat – waagrecht, senkrecht oder schräg – gewinnt.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Layout ----------
const FR = .32, DZ = 1.15, FW = R.SP + 2 * FR, FH = DZ + R.RE + 2 * FR;
function layout() {
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  // auf dem Handy grössere Leisten, sonst wird der Name abgeschnitten
  const ub = W < 700 ? Math.max(u, 6) : T.leisteU(u, W, H);
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const pad = Math.max(10, u * 2), lh = ub * 8.6;
  const hatO = !!G && (G.schmal || Mh.istTisch() && Object.values(G.pl).some(p => p.sitz === 'o'));
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: G && G.schmal ? '' : 'rotate(180deg)'});
  const dreh = G ? G.dreh : 0, quer = dreh % 180 === 90, aw = W - 2 * pad, ah = bot - top;
  const q = quer ? Math.min(aw / FH, ah / FW) : Math.min(aw / FW, ah / FH);
  const bw = FW * q, bh = FH * q, fr = FR * q, dz = DZ * q, d = q * .88;
  Object.assign(brett.style, {left: (W - bw) / 2 + 'px', top: (top + (ah - bh) / 2) + 'px', width: bw + 'px', height: bh + 'px', transform: `rotate(${dreh}deg)`});
  [['--q', q], ['--d', d], ['--fr', fr], ['--dz', dz]].forEach(([k, v]) => brett.style.setProperty(k, v + 'px'));
  marken.setAttribute('viewBox', `0 0 ${bw.toFixed(1)} ${bh.toFixed(1)}`);
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = !L || L.q !== q;
  L = {q, fr, dz, d, bw, bh};
  if (neu) { zeichneBrett(); spaltenBauen(); }
}
// Lochmitte in Brett-Pixeln
const mx = c => L.fr + (c + .5) * L.q, my = r => L.dz + L.fr + (R.RE - 1 - r + .5) * L.q, my0 = () => L.dz / 2;
const TEX = {};
function zeichneBrett() {
  const c = $('#holz'), dpr = Math.min(devicePixelRatio || 1, 2), w = L.bw, h = L.bh - L.dz, q = L.q, fr = L.fr;
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px';
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const key = Math.round(w) + 'x' + Math.round(h);
  if (TEX.key !== key) {
    TEX.key = key;
    TEX.holz = T.holz(Math.round(w), Math.round(h), {seed: 23, base: '#7a4520', dark: '34,13,4', light: '190,124,66', fx: 3, fy: 1.1, amp: .05, amp2: .014, wv: 1.2, bands: 34, fib: 1.3, pores: .0012});
  }
  const rr = fr * .55;
  g.save(); g.beginPath(); g.roundRect(0, 0, w, h, rr); g.clip();
  g.drawImage(TEX.holz, 0, 0, w, h);
  const kante = g.createLinearGradient(0, 0, w, h);
  kante.addColorStop(0, 'rgba(255,225,180,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = kante; g.fillRect(0, 0, w, h);
  g.restore();
  const rl = q * .41, hy = r => fr + (R.RE - 1 - r + .5) * q;
  // Löcher ausstanzen
  g.globalCompositeOperation = 'destination-out';
  for (let col = 0; col < R.SP; col++) for (let r = 0; r < R.RE; r++) { g.beginPath(); g.arc(fr + (col + .5) * q, hy(r), rl, 0, Math.PI * 2); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  for (let col = 0; col < R.SP; col++) for (let r = 0; r < R.RE; r++) {
    const x = fr + (col + .5) * q, y = hy(r);
    // Lochwand: Schatten nach innen, über dem Stein
    const sg = g.createRadialGradient(x, y - rl * .12, rl * .72, x, y, rl * 1.02);
    sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.62)');
    g.fillStyle = sg; g.beginPath(); g.arc(x, y, rl, 0, Math.PI * 2); g.fill();
    // Fase: oben dunkel, unten hell
    const fg = g.createLinearGradient(x, y - rl, x, y + rl);
    fg.addColorStop(0, 'rgba(20,8,2,.75)'); fg.addColorStop(.5, 'rgba(60,30,10,.2)'); fg.addColorStop(1, 'rgba(255,220,160,.45)');
    g.strokeStyle = fg; g.lineWidth = Math.max(1.5, q * .045); g.beginPath(); g.arc(x, y, rl + q * .02, 0, Math.PI * 2); g.stroke();
  }
  // Messing-Einlage und dunkle Kante
  const gold = g.createLinearGradient(0, 0, w, h);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, fr * .09);
  g.beginPath(); g.roundRect(fr * .42, fr * .42, w - fr * .84, h - fr * .84, rr * .6); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.beginPath(); g.roundRect(1, 1, w - 2, h - 2, rr); g.stroke();
}
function spaltenBauen() {
  spalten.innerHTML = '';
  for (let c = 0; c < R.SP; c++) { const s = el('div', 'sc'); s.dataset.c = c; s.style.left = (L.fr + c * L.q) + 'px'; spalten.appendChild(s); }
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  [1, 2].forEach(k => {
    const sp = G.pl[k], d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">21</span>`;
    (tisch && sp.sitz === 'o' || G.schmal && k === 2 ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length && !(G.schmal && l === lO)) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  [1, 2].forEach(k => {
    const sp = G.pl[k], dran = !G.over && G.s.turn === k;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').textContent = 21 - G.s.b.filter(x => x === k).length;
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran) sm.textContent = `${FN[k]} · am Zug`;
    else sm.textContent = sp.cpu != null ? `${FN[k]} · Computer · ${STUFEN[sp.cpu].d}` : `${FN[k]} · Steine übrig`;
  });
}

// ---------- Steine ----------
const STEIN = new Map();
let geist = null, hl = null;
function pos(e, c, r) {
  e.style.setProperty('--px', (mx(c) - L.d / 2) + 'px');
  e.style.setProperty('--py', ((r == null ? my0() : my(r)) - L.d / 2) + 'px');
}
function steinEl(p) { const e = el('div', 'st p' + p); e.innerHTML = '<div class="s"></div>'; return e; }
function aufstellen() {
  steine.innerHTML = ''; STEIN.clear();
  hl = steinEl(1); hl.className = 'st ziel aus'; steine.appendChild(hl);
  G.s.b.forEach((p, i) => { if (!p) return; const e = steinEl(p); pos(e, Math.floor(i / R.RE), i % R.RE); steine.appendChild(e); STEIN.set(i, e); });
  geist = steinEl(G.s.turn); geist.classList.add('geist', 'aus'); pos(geist, G.gc, null); steine.appendChild(geist);
}
function zeigeGeist(c, an) {
  if (!geist) return;
  G.gc = c;
  geist.className = 'st geist p' + G.s.turn + (an ? '' : ' ruhe');
  pos(geist, c, null);
  const r = G.s.h[c];
  hl.className = 'st ziel p' + G.s.turn + (an && r < R.RE ? '' : ' aus');
  if (r < R.RE) pos(hl, c, r);
}
function geistAus() { if (geist) geist.classList.add('aus'); if (hl) hl.classList.add('aus'); }
const kannSpielen = () => G && !G.over && !G.busy && G.pl[G.s.turn].cpu == null;
const NS = 'http://www.w3.org/2000/svg';
function markieren() {
  marken.innerHTML = '';
  if (!G || !L) return;
  const add = (tag, a) => { const e = document.createElementNS(NS, tag); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); marken.appendChild(e); return e; };
  if (G.s.last != null && !G.sieg) { const i = G.s.last; add('circle', {class: 'letzt', cx: mx(Math.floor(i / R.RE)), cy: my(i % R.RE), r: L.q * .47}); }
  if (G.tipp != null) add('circle', {class: 'tipp', cx: mx(G.tipp), cy: my0(), r: L.d * .52});
  if (G.sieg) {
    const pts = G.sieg.map(i => [mx(Math.floor(i / R.RE)), my(i % R.RE)]);
    G.sieg.forEach((i, k) => add('circle', {class: 'siegR', cx: pts[k][0], cy: pts[k][1], r: L.q * .47}));
    // längste Strecke durch die Gewinnsteine (bei mehreren Linien: je Linie eine)
    R.FEN.filter(f => f.every(i => G.sieg.includes(i))).forEach(f => {
      const a = [mx(Math.floor(f[0] / R.RE)), my(f[0] % R.RE)], b = [mx(Math.floor(f[3] / R.RE)), my(f[3] % R.RE)];
      add('line', {class: 'siegL', x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'stroke-width': L.q * .09, pathLength: 1});
    });
  }
}

// ---------- Ablauf ----------
function drehung(pl) {
  if (!Mh.istTisch()) return 0;
  const m = Object.values(pl).filter(p => p.cpu == null), o = m.some(p => p.sitz === 'o'), u = m.some(p => p.sitz !== 'o');
  return o && u ? 90 : o ? 180 : 0;
}
function starten() {
  const liste = Mh.spielerListe(CFG);
  const pl = {1: liste[0], 2: liste[1]};
  G = {pl, s: R.neu(), hist: [], busy: false, over: false, tipp: null, sieg: null, gc: 3, dreh: drehung(pl), gewertet: true,
    schmal: !Mh.istTisch() && innerWidth < 700};
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); aufstellen(); markieren(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  setTimeout(weiter, 700);
}
async function weiter() {
  if (!G || G.over) return;
  const res = R.ende(G.s);
  if (res) { beenden(res); return; }
  leistenAktualisieren(); markieren();
  const sp = G.pl[G.s.turn];
  if (sp.cpu == null) { zeigeGeist(G.gc, false); return; }
  const id = G; G.busy = true; leistenAktualisieren();
  zeigeGeist(G.gc, false);
  await sleep(380);
  if (G !== id) return;
  const t0 = performance.now(), c = R.computer(G.s, sp.cpu, TEMPO < 1 ? 60 : 1100);
  await sleep(Math.max(0, 350 - (performance.now() - t0)));
  if (G !== id) return;
  // der Stein wandert sichtbar zur gewählten Spalte
  const schritt = c > G.gc ? 1 : -1;
  for (let k = G.gc; k !== c; k += schritt) { zeigeGeist(k + schritt, true); ton.taste(); await sleep(110); if (G !== id) return; }
  zeigeGeist(c, true);
  await sleep(220);
  if (G !== id) return;
  G.busy = false;
  await einwerfen(c);
}
async function einwerfen(c) {
  if (G.s.h[c] >= R.RE) return;
  const id = G, p = G.s.turn, r = G.s.h[c], i = c * R.RE + r;
  G.busy = true; G.tipp = null;
  G.hist.push(G.s);
  geistAus();
  const e = steinEl(p); pos(e, c, null); steine.insertBefore(e, geist); STEIN.set(i, e);
  e.getBoundingClientRect();
  const t = (.17 + .055 * (R.RE - r)) * TEMPO;
  e.classList.add('fall'); e.style.transition = `transform ${t}s cubic-bezier(.5,0,.95,.5)`;
  pos(e, c, r);
  ton.heben();
  await sleep(t * 1000 / TEMPO);
  if (G !== id) return;
  e.classList.remove('fall'); e.style.transition = ''; e.classList.add('land');
  ton.klack(.7 + (R.RE - r) * .08); ton.setzen();
  G.s = R.ziehen(G.s, c);
  markieren(); leistenAktualisieren();
  await sleep(160);
  if (G !== id) return;
  G.busy = false;
  weiter();
}

// ---------- Eingabe: Spalte berühren, Stein schwebt mit, loslassen = einwerfen ----------
let fing = null;
function spalteBei(ev) {
  const e = document.elementFromPoint(ev.clientX, ev.clientY), s = e && e.closest && e.closest('#spalten .sc');
  return s ? +s.dataset.c : -1;
}
spalten.addEventListener('pointerdown', ev => {
  if (!kannSpielen() || fing) return;
  const c = spalteBei(ev); if (c < 0) return;
  fing = {id: ev.pointerId, c};
  G.tipp = null; markieren();
  zeigeGeist(c, true); ton.heben();
});
addEventListener('pointermove', ev => {
  if (!fing || ev.pointerId !== fing.id || !kannSpielen()) return;
  const c = spalteBei(ev);
  if (c >= 0 && c !== fing.c) { fing.c = c; zeigeGeist(c, true); ton.taste(); }
});
addEventListener('pointerup', ev => {
  if (!fing || ev.pointerId !== fing.id) return;
  const c = spalteBei(ev) >= 0 ? spalteBei(ev) : -1; fing = null;
  if (!kannSpielen()) return;
  if (c < 0) { zeigeGeist(G.gc, false); return; }
  if (G.s.h[c] >= R.RE) { ton.fehler(); geist.classList.add('voll'); setTimeout(() => geist && geist.classList.remove('voll'), 400); hl.classList.add('aus'); return; }
  einwerfen(c);
});
addEventListener('pointercancel', ev => { if (fing && ev.pointerId === fing.id) { fing = null; if (kannSpielen()) zeigeGeist(G.gc, false); } });

// ---------- Menü in den Leisten ----------
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO;
  const hier = [1, 2].filter(k => G.pl[k].el.parentElement === l && G.pl[k].cpu == null);
  const cpuSpiel = G.pl[1].cpu != null || G.pl[2].cpu != null;
  m.innerHTML = (G.over ? '' : '<button data-m="tipp">Tipp</button>' + (cpuSpiel ? '<button data-m="zurueck">Zug zurück</button>' : '') + (hier.length ? '<button data-m="aufgeben">Aufgeben</button>' : '')) +
    '<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', async ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove();
    const a = x.dataset.m;
    if (a === 'neu') zurAuswahl();
    else if (a === 'sammlung') T.zurSammlung();
    else if (a === 'tipp' && kannSpielen()) { G.tipp = R.computer(G.s, 2, 700); ton.tipp(); zeigeGeist(G.tipp, false); markieren(); }
    else if (a === 'zurueck' && !G.busy && G.hist.length) {
      // bis der Mensch wieder am Zug ist
      while (G.hist.length) { G.s = G.hist.pop(); if (G.pl[G.s.turn].cpu == null) break; }
      G.gewertet = false; G.tipp = null; aufstellen(); markieren(); leistenAktualisieren(); zeigeGeist(G.gc, false);
    } else if (a === 'aufgeben') {
      const k = hier.length === 1 ? hier[0] : G.s.turn;
      if (await T.frage({text: `${G.pl[k].name} gibt auf?`, ja: 'Aufgeben', rot: oben ? 180 : 0})) beenden({winner: 3 - k, cells: [], end: 'Aufgabe'});
    }
  });
}));

// ---------- Ende ----------
function beenden(res) {
  if (!G || G.over) return;
  G.over = true; G.busy = false; G.tipp = null; geistAus();
  const w = res.winner, a = G.pl[1], b = G.pl[2], score = w === 1 ? 1 : w === 2 ? 0 : .5;
  if (res.cells.length) {
    G.sieg = res.cells;
    res.cells.forEach((i, k) => { const e = STEIN.get(i); if (!e) return; e.classList.add('sieg');
      setTimeout(() => { const r = e.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 26); }, 200 + k * 120); });
  }
  markieren(); leistenAktualisieren();
  let diff = [null, null];
  if (G.gewertet && G.s.zug >= 7) {
    if (a.cpu == null && b.cpu == null && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (a.cpu != null || b.cpu != null) {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p && m.cpu == null) { const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score); diff = m === a ? [d[0], null] : [null, d[0]]; }
    }
  }
  const eloT = [1, 2].map((k, i) => diff[i] ? `<div class="elo2">${esc(G.pl[k].name)}: ${diff[i].alt} → <b>${diff[i].neu}</b> (${diff[i].diff >= 0 ? '+' : '−'}${Math.abs(diff[i].diff)})</div>` : '').join('');
  const text = !w ? 'Das Brett ist voll – niemand hat vier in einer Reihe.' : res.end === 'Aufgabe' ? `${esc(G.pl[3 - w].name)} gibt auf.` : `${esc(G.pl[w].name)} hat vier in einer Reihe.`;
  const titel = k => !w ? 'Unentschieden' : !k ? `${esc(G.pl[w].name)} gewinnt!` : k === w ? 'Gewonnen!' : 'Verloren';
  const teil = (cls, k) => `<div class="haelfte ${cls}"><h2>${titel(k)}</h2><p>${text}</p>${eloT}<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const oben = [1, 2].find(k => G.pl[k].sitz === 'o'), unten = [1, 2].find(k => G.pl[k].sitz !== 'o');
  const zwei = Mh.istTisch() && oben && unten && a.cpu == null && b.cpu == null;
  const ich = a.cpu == null && b.cpu != null ? 1 : b.cpu == null && a.cpu != null ? 2 : null;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben', oben)}<div class="trenn"></div>${teil('unten', unten)}</div>` : `<div class="karte">${teil('', ich)}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    if (!G || !G.over) return;
    ende.classList.add('an');
    if (w && G.pl[w].cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, res.cells.length ? 1700 : 700);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') {
    // Farben tauschen: wer Rot hatte, beginnt
    E.spieler.reverse(); merken();
    spiel.classList.remove('an'); setTimeout(starten, 350);
  } else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.vier : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    layout();
    if (G) { STEIN.forEach((e, i) => pos(e, Math.floor(i / R.RE), i % R.RE)); if (geist) pos(geist, G.gc, null); if (hl && G.s.h[G.gc] < R.RE) pos(hl, G.gc, G.s.h[G.gc]); markieren(); }
    else startZeichnen();
  }, 150);
});
T.start();
window.__vier = {get G() { return G; }, E, starten, einwerfen, R, get L() { return L; }};
window.__ready = true;
})();
