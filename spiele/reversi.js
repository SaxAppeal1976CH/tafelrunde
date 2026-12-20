// Reversi für den Spieletisch: zwei Spieler am Tisch oder gegen den Computer (3 Stufen), Elo pro Spieler.
// Mögliche Züge leuchten als kleine Punkte, eingeschlossene Steine wenden sich nacheinander um.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Reversi;
const {$, el, esc, ton} = T;
const SPIEL = 'reversi';
const ELO = [800, 1300, 1750];
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN;
const FN = {1: 'Dunkel', 2: 'Hell'};

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.reversi.wahl', {}));
const merken = () => T.store.set('tafelrunde.reversi.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 2, stufen: STUFEN, farben: ['#4a2c1e', '#efdcb0']};

const spiel = $('#spiel'), brett = $('#brett'), marken = $('#marken'), steine = $('#steine'), meldung = $('#meldung'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  Mh.infos(start, (s, i) => { s.textContent = (i === 0 ? 'Dunkel · beginnt' : 'Hell') + (s.textContent ? ' · ' + s.textContent : ''); });
  start.querySelector('.motorinfo').innerHTML = 'Setze so, dass du gegnerische Steine zwischen zwei eigenen <b>einschliesst</b> – sie werden gewendet und gehören dir.<br>' +
    'Wer am Schluss <b>mehr Steine</b> seiner Farbe auf dem Brett hat, gewinnt.' +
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
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = W < 700 ? Math.max(u, 6) : T.leisteU(u, W, H);
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const pad = Math.max(10, u * 2), lh = ub * 8.6;
  const hatO = !!G && (G.schmal || Mh.istTisch() && Object.values(G.pl).some(p => p.sitz === 'o'));
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: G && G.schmal ? '' : 'rotate(180deg)'});
  const B = Math.min(W - 2 * pad, bot - top), fr = B * .045, q = (B - 2 * fr) / 8;
  Object.assign(brett.style, {left: (W - B) / 2 + 'px', top: (top + (bot - top - B) / 2) + 'px', width: B + 'px', height: B + 'px'});
  brett.style.setProperty('--q', q + 'px'); brett.style.setProperty('--fr', fr + 'px');
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = !L || L.B !== B;
  L = {B, fr, q};
  if (neu) zeichneBrett();
}
const TEX = {};
function leder(n) {
  // grünes Leder: Grundton, feine Narbung, Lichtschimmer
  const c = document.createElement('canvas'); c.width = n; c.height = n;
  const g = c.getContext('2d'), rnd = T.rng(77);
  g.fillStyle = '#1d4a33'; g.fillRect(0, 0, n, n);
  const img = g.getImageData(0, 0, n, n), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const v = (rnd() - .5) * 16; d[i] += v * .6; d[i + 1] += v; d[i + 2] += v * .7; }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < n * 1.4; k++) {
    g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '160,220,180'},${(.03 + rnd() * .05).toFixed(3)})`;
    g.beginPath(); g.arc(rnd() * n, rnd() * n, .6 + rnd() * 1.8, 0, Math.PI * 2); g.fill();
  }
  const sch = g.createRadialGradient(n * .4, n * .35, n * .05, n * .5, n * .5, n * .75);
  sch.addColorStop(0, 'rgba(170,230,190,.14)'); sch.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = sch; g.fillRect(0, 0, n, n);
  return c;
}
function zeichneBrett() {
  const c = $('#holz'), d = Math.min(devicePixelRatio || 1, 2), B = L.B, fr = L.fr, q = L.q;
  c.width = Math.round(B * d); c.height = Math.round(B * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.round(q * 8);
  if (TEX.n !== n) {
    TEX.n = n;
    TEX.rahmen = T.holz(Math.round(B), Math.round(B), {seed: 47, base: '#4a2812', dark: '16,7,2', light: '160,100,54', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.leder = leder(n);
  }
  g.drawImage(TEX.rahmen, 0, 0, B, B);
  const kante = g.createLinearGradient(0, 0, B, B);
  kante.addColorStop(0, 'rgba(255,220,170,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, B, B);
  g.drawImage(TEX.leder, fr, fr, q * 8, q * 8);
  // Goldprägung: Linien zwischen den Feldern, doppelter Rand, vier Punkte
  const gold = g.createLinearGradient(0, 0, B, B);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.save(); g.globalAlpha = .55; g.strokeStyle = gold; g.lineWidth = Math.max(1, q * .022);
  g.beginPath();
  for (let i = 1; i < 8; i++) { g.moveTo(fr + i * q, fr); g.lineTo(fr + i * q, fr + 8 * q); g.moveTo(fr, fr + i * q); g.lineTo(fr + 8 * q, fr + i * q); }
  g.stroke(); g.restore();
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.strokeRect(fr - 1.5, fr - 1.5, q * 8 + 3, q * 8 + 3);
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, q * .03); g.strokeRect(fr + q * .06, fr + q * .06, q * 8 - q * .12, q * 8 - q * .12);
  g.fillStyle = gold;
  [[2, 2], [6, 2], [2, 6], [6, 6]].forEach(([x, y]) => { g.beginPath(); g.arc(fr + x * q, fr + y * q, q * .06, 0, Math.PI * 2); g.fill(); });
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, fr * .08); g.strokeRect(fr * .5, fr * .5, B - fr, B - fr);
}

// ---------- Koordinaten ----------
function setzePos(e, sq) { e.style.setProperty('--x', sq & 7); e.style.setProperty('--y', sq >> 3); }
function feldBei(ev) {
  const r = brett.getBoundingClientRect(), s = r.width / L.B;
  const cx = Math.floor((ev.clientX - r.left - L.fr * s) / (L.q * s)), cy = Math.floor((ev.clientY - r.top - L.fr * s) / (L.q * s));
  return cx < 0 || cx > 7 || cy < 0 || cy > 7 ? -1 : cy * 8 + cx;
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  [1, 2].forEach(k => {
    const sp = G.pl[k], d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">2</span>`;
    (tisch && sp.sitz === 'o' || G.schmal && k === 2 ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length && !(G.schmal && l === lO)) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  const n = R.zaehlen(G.s.b);
  [1, 2].forEach(k => {
    const sp = G.pl[k], dran = !G.over && G.s.turn === k;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').textContent = n[k];
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran) sm.textContent = `${FN[k]} · am Zug`;
    else sm.textContent = sp.cpu != null ? `${FN[k]} · Computer · ${STUFEN[sp.cpu].d}` : `${FN[k]} · Steine`;
  });
}

// ---------- Steine ----------
const STEIN = new Map();
function steinEl(p) { const e = el('div', 'st' + (p === 1 ? ' d' : '')); e.innerHTML = '<div class="hub"><div class="in"><div class="f h"></div><div class="f d"></div></div></div>'; return e; }
function aufstellen() {
  steine.innerHTML = ''; STEIN.clear();
  G.s.b.forEach((p, i) => { if (!p) return; const e = steinEl(p); setzePos(e, i); steine.appendChild(e); STEIN.set(i, e); });
}
function mk(sq, cls) { const e = el('div', 'mk ' + cls); setzePos(e, sq); marken.appendChild(e); return e; }
const kannSpielen = () => G && !G.over && !G.busy && G.pl[G.s.turn].cpu == null;
function markieren() {
  marken.innerHTML = '';
  if (!G) return;
  if (G.s.last != null) mk(G.s.last, 'letzt');
  if (G.tipp != null) mk(G.tipp, 'tipp');
  if (kannSpielen()) G.zs.forEach(m => mk(m.sq, 'zug p' + G.s.turn));
}
function melden(t, klein, ms = 1700) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG);
  const pl = {1: liste[0], 2: liste[1]};
  G = {pl, s: R.neu(), hist: [], zs: [], busy: false, over: false, tipp: null, gewertet: true, schmal: !Mh.istTisch() && innerWidth < 700};
  G.zs = R.zuege(G.s);
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); aufstellen(); markieren(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [200, 330, 460, 590].forEach(t => setTimeout(ton.setzen, t));
  setTimeout(weiter, 800);
}
async function weiter() {
  if (!G || G.over) return;
  const res = R.ende(G.s);
  if (res) { beenden(res); return; }
  G.zs = R.zuege(G.s);
  leistenAktualisieren(); markieren();
  const sp = G.pl[G.s.turn];
  if (sp.cpu == null) return;
  const id = G; G.busy = true; leistenAktualisieren(); markieren();
  await sleep(420);
  if (G !== id) return;
  const t0 = performance.now(), m = R.computer(G.s, sp.cpu, TEMPO < 1 ? 60 : 1000);
  await sleep(Math.max(0, 450 - (performance.now() - t0)));
  if (G !== id) return;
  G.busy = false;
  await ausfuehren(m);
}
async function ausfuehren(m) {
  const id = G, p = G.s.turn;
  G.busy = true; G.tipp = null; markieren();
  G.hist.push(G.s);
  const e = steinEl(p); e.classList.add('neu'); setzePos(e, m.sq); steine.appendChild(e); STEIN.set(m.sq, e);
  ton.setzen();
  await sleep(200);
  // Steine der Reihe nach wenden, nahe zuerst
  const x0 = m.sq & 7, y0 = m.sq >> 3;
  const fl = m.flips.slice().sort((a, b) => Math.max(Math.abs((a & 7) - x0), Math.abs((a >> 3) - y0)) - Math.max(Math.abs((b & 7) - x0), Math.abs((b >> 3) - y0)));
  fl.forEach((i, k) => setTimeout(() => {
    if (G !== id) return;
    const s = STEIN.get(i); if (!s) return;
    s.classList.toggle('d', p === 1); s.classList.remove('wend'); void s.offsetWidth; s.classList.add('wend');
    ton.klack(.55);
  }, k * 70 * TEMPO));
  await sleep(fl.length * 70 + 420);
  if (G !== id) return;
  const vorher = p;
  G.s = R.ziehen(G.s, m);
  leistenAktualisieren(); markieren();
  if (G.s.pass && !R.ende(G.s)) {
    const wer = 3 - vorher;
    melden(`${G.pl[wer].name} kann nicht setzen`, `${G.pl[vorher].name} ist nochmals dran`);
    ton.fehler();
    await sleep(1300);
    if (G !== id) return;
  }
  G.busy = false;
  weiter();
}
// Eingabe: Feld antippen
brett.addEventListener('pointerdown', ev => {
  if (!kannSpielen()) return;
  const sq = feldBei(ev); if (sq < 0) return;
  const m = G.zs.find(z => z.sq === sq);
  if (m) { ausfuehren(m); return; }
  if (!G.s.b[sq]) { ton.fehler(); melden('Hier wird nichts eingeschlossen', 'Die Punkte zeigen, wo es geht', 1300); }
});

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
    else if (a === 'tipp' && kannSpielen()) { const t = R.computer(G.s, 2, 700); G.tipp = t ? t.sq : null; ton.tipp(); markieren(); }
    else if (a === 'zurueck' && !G.busy && G.hist.length) {
      while (G.hist.length) { G.s = G.hist.pop(); if (G.pl[G.s.turn].cpu == null) break; }
      G.gewertet = false; G.tipp = null; G.zs = R.zuege(G.s); aufstellen(); markieren(); leistenAktualisieren();
    } else if (a === 'aufgeben') {
      const k = hier.length === 1 ? hier[0] : G.s.turn;
      if (await T.frage({text: `${G.pl[k].name} gibt auf?`, ja: 'Aufgeben', rot: oben ? 180 : 0})) beenden({winner: 3 - k, n: R.zaehlen(G.s.b), end: 'Aufgabe'});
    }
  });
}));

// ---------- Ende ----------
function beenden(res) {
  if (!G || G.over) return;
  G.over = true; G.busy = false; G.tipp = null; markieren(); leistenAktualisieren();
  const w = res.winner, a = G.pl[1], b = G.pl[2], score = w === 1 ? 1 : w === 2 ? 0 : .5;
  let diff = [null, null];
  if (G.gewertet && G.s.zug >= 10) {
    if (a.cpu == null && b.cpu == null && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (a.cpu != null || b.cpu != null) {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p && m.cpu == null) { const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score); diff = m === a ? [d[0], null] : [null, d[0]]; }
    }
  }
  const eloT = [1, 2].map((k, i) => diff[i] ? `<div class="elo2">${esc(G.pl[k].name)}: ${diff[i].alt} → <b>${diff[i].neu}</b> (${diff[i].diff >= 0 ? '+' : '−'}${Math.abs(diff[i].diff)})</div>` : '').join('');
  const stand = `<div class="stand">${res.n[1]} : ${res.n[2]}</div>`;
  const text = res.end === 'Aufgabe' ? `${esc(G.pl[3 - w].name)} gibt auf.` : !w ? 'Gleich viele Steine.' : `${esc(G.pl[w].name)} hat mehr Steine.`;
  const titel = k => !w ? 'Unentschieden' : !k ? `${esc(G.pl[w].name)} gewinnt!` : k === w ? 'Gewonnen!' : 'Verloren';
  const teil = (cls, k) => `<div class="haelfte ${cls}"><h2>${titel(k)}</h2>${stand}<p>${text}</p>${eloT}<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const oben = [1, 2].find(k => G.pl[k].sitz === 'o'), unten = [1, 2].find(k => G.pl[k].sitz !== 'o');
  const zwei = Mh.istTisch() && oben && unten && a.cpu == null && b.cpu == null;
  const ich = a.cpu == null && b.cpu != null ? 1 : b.cpu == null && a.cpu != null ? 2 : null;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben', oben)}<div class="trenn"></div>${teil('unten', unten)}</div>` : `<div class="karte">${teil('', ich)}</div>`;
  T.ecken(ende.querySelector('.karte'));
  // Steine des Siegers kurz aufleuchten lassen
  if (w) STEIN.forEach((e, i) => { if (G.s.b[i] === w) e.classList.add('wend'); });
  setTimeout(() => {
    if (!G || !G.over) return;
    ende.classList.add('an');
    if (w && G.pl[w].cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, 1100);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') {
    // Farben tauschen: wer Hell hatte, beginnt mit Dunkel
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

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.reversi : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (G) { STEIN.forEach((e, i) => setzePos(e, i)); markieren(); } else startZeichnen(); }, 150); });
T.start();
window.__reversi = {get G() { return G; }, E, starten, ausfuehren, R, get L() { return L; }};
window.__ready = true;
})();
