// Kalaha für den Spieletisch: zwei Spieler am Tisch oder gegen den Computer (3 Stufen), Elo pro Spieler.
// Mulde antippen – die Glassteine wandern einzeln weiter. Jede Reihe gehört dem Spieler, der davor sitzt.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Kalaha;
const {$, el, esc, ton} = T;
const SPIEL = 'kalaha';
const ELO = [800, 1250, 1700];
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN;
const ANZAHL = [3, 4, 5, 6];
const A = 8.6 / 3.5;   // Seitenverhältnis des Bretts
const FARBEN = [['#e0a040', '#8a4e0c'], ['#3fa37a', '#155238'], ['#c8394a', '#6a0f1c'], ['#3d6fd1', '#142f72'], ['#efe3c4', '#9c8a62'], ['#8a5fb8', '#3e2163']];

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}], steine: 4}, T.store.get('tafelrunde.kalaha.wahl', {}));
if (!ANZAHL.includes(E.steine)) E.steine = 4;
const merken = () => T.store.set('tafelrunde.kalaha.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 2, stufen: STUFEN, farben: ['#c88a3c', '#6d8fd0']};

const spiel = $('#spiel'), brett = $('#brett'), mulden = $('#mulden'), steine = $('#steine'), zahlen = $('#zahlen'), meldung = $('#meldung'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null, SAAT = [];

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  Mh.infos(start, (s, i) => { if (i === 0) s.textContent = 'beginnt' + (s.textContent ? ' · ' + s.textContent : ''); });
  start.querySelector('[data-o="steine"]').innerHTML = ANZAHL.map(n => `<button data-n="${n}" class="${E.steine === n ? 'an' : ''}">${n}</button>`).join('');
  start.querySelector('.motorinfo').innerHTML = 'Nimm alle Steine einer eigenen Mulde und lege sie einzeln <b>gegen den Uhrzeigersinn</b> weiter.<br>' +
    'Landet der letzte im <b>eigenen Schatz</b>, bist du nochmals dran. Wer am Schluss mehr im Schatz hat, gewinnt.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.n) { ton.knopf(); E.steine = +b.dataset.n; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Geometrie (Brett liegt quer; im Hochformat um 90° gedreht) ----------
function pos(k) {
  const c = L.c;
  if (k === 6) return {x: L.Bw - .8 * c, y: 1.75 * c, rx: .5 * c, ry: 1.05 * c};
  if (k === 13) return {x: .8 * c, y: 1.75 * c, rx: .5 * c, ry: 1.05 * c};
  if (k < 6) return {x: (1.8 + k) * c, y: 2.35 * c, rx: .43 * c, ry: .43 * c};
  return {x: (1.8 + 12 - k) * c, y: 1.15 * c, rx: .43 * c, ry: .43 * c};
}
function zahlPos(k) {
  const c = L.c, p = pos(k);
  return {x: p.x, y: k <= 6 ? 3.05 * c : .45 * c};
}
const istTisch = () => Mh.istTisch();
// Blickrichtung eines Spielers am Bildschirm (0 = unten, 180 = oben)
const blick = k => G && istTisch() && G.pl[k].sitz === 'o' ? 180 : 0;

function layout() {
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = W < 700 ? Math.max(u, 6) : T.leisteU(u, W, H);
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const pad = Math.max(10, u * 2), lh = ub * 8.6;
  const hatO = !!G && (G.schmal || istTisch() && Object.values(G.pl).some(p => p.sitz === 'o'));
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: G && G.schmal ? '' : 'rotate(180deg)'});
  const bw = W - 2 * pad, bh = bot - top, hoch = bh > bw;
  const Bw = Math.floor((hoch ? Math.min(bh, bw * A) : Math.min(bw, bh * A)) * .97), Bh = Bw / A;
  const dreh = hoch ? 90 : G && istTisch() && G.pl[1].sitz === 'o' ? 180 : 0;
  Object.assign(brett.style, {left: (W / 2 - Bw / 2) + 'px', top: (top + bh / 2 - Bh / 2) + 'px', width: Bw + 'px', height: Bh + 'px', transform: `rotate(${dreh}deg)`});
  const c = Bw / 8.6;
  brett.style.setProperty('--c', c + 'px'); brett.style.setProperty('--t', (.26 * TEMPO) + 's');
  meldung.style.setProperty('--u', u + 'px');
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = !L || L.Bw !== Bw || L.dreh !== dreh;
  L = {Bw, Bh, c, dreh, hoch};
  if (neu) { zeichneBrett(); muldenBauen(); }
  if (G) { zahlenBauen(); for (let k = 0; k < 14; k++) legen(k, true); markieren(); }
}
const TEX = {};
function zeichneBrett() {
  const cv = $('#holz'), d = Math.min(devicePixelRatio || 1, 2), Bw = L.Bw, Bh = L.Bh, c = L.c;
  cv.width = Math.round(Bw * d); cv.height = Math.round(Bh * d);
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  if (TEX.w !== Math.round(Bw)) {
    TEX.w = Math.round(Bw);
    TEX.holz = T.holz(TEX.w, Math.round(Bh), {seed: 61, base: '#7a4a22', dark: '40,18,6', light: '210,150,90', fx: 1.1, fy: 2.4, amp: .05, amp2: .015, wv: 1, bands: 36, fib: 1.1, pores: .0012});
  }
  const rr = c * .9;
  g.save(); g.beginPath(); g.roundRect(0, 0, Bw, Bh, rr); g.clip();
  g.drawImage(TEX.holz, 0, 0, Bw, Bh);
  const li = g.createLinearGradient(0, 0, 0, Bh);
  li.addColorStop(0, 'rgba(255,225,180,.16)'); li.addColorStop(.5, 'rgba(0,0,0,0)'); li.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = li; g.fillRect(0, 0, Bw, Bh);
  // eingeschnitzte Rille rund um die Mulden
  g.strokeStyle = 'rgba(20,8,2,.45)'; g.lineWidth = Math.max(1.5, c * .03);
  g.beginPath(); g.roundRect(c * .16, c * .16, Bw - c * .32, Bh - c * .32, rr * .8); g.stroke();
  g.strokeStyle = 'rgba(255,220,170,.18)'; g.lineWidth = 1;
  g.beginPath(); g.roundRect(c * .16 + 1.5, c * .16 + 1.5, Bw - c * .32, Bh - c * .32, rr * .8); g.stroke();
  // Mulden: ausgehöhlt, Licht von oben links
  for (let k = 0; k < 14; k++) {
    const p = pos(k);
    g.save(); g.translate(p.x, p.y); g.scale(p.rx / p.ry > 1 ? 1 : p.rx / p.ry, 1);
    const r = p.ry;
    const gr = g.createRadialGradient(r * .18, r * .25, r * .1, 0, 0, r);
    gr.addColorStop(0, '#5a3418'); gr.addColorStop(.7, '#3c200c'); gr.addColorStop(1, '#1e0e04');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.lineWidth = Math.max(1.5, c * .035);
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(0, 0, r, Math.PI * .8, Math.PI * 1.85); g.stroke();
    g.strokeStyle = 'rgba(255,215,160,.35)'; g.beginPath(); g.arc(0, 0, r, -Math.PI * .2, Math.PI * .75); g.stroke();
    g.restore();
  }
  g.restore();
  g.strokeStyle = 'rgba(255,225,180,.3)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(.75, .75, Bw - 1.5, Bh - 1.5, rr); g.stroke();
}
function muldenBauen() {
  mulden.innerHTML = '';
  for (let k = 0; k < 14; k++) {
    const p = pos(k), b = el('button', 'mulde' + (k === 6 || k === 13 ? ' schatz' : ''));
    b.dataset.k = k;
    b.style.setProperty('--x', p.x + 'px'); b.style.setProperty('--y', p.y + 'px');
    b.style.width = 2 * p.rx + 'px'; b.style.height = 2 * p.ry + 'px';
    b.setAttribute('aria-label', k === 6 || k === 13 ? 'Schatz' : 'Mulde');
    mulden.appendChild(b);
  }
}
function zahlenBauen() {
  zahlen.innerHTML = '';
  for (let k = 0; k < 14; k++) {
    const p = zahlPos(k), z = el('div', 'zahl' + (k === 6 || k === 13 ? ' gross' : ''));
    z.style.setProperty('--x', p.x + 'px'); z.style.setProperty('--y', p.y + 'px');
    const besitzer = k <= 6 ? 1 : 2;
    z.style.setProperty('--zr', (blick(besitzer) - L.dreh) + 'deg');
    z.textContent = SAAT[k] ? SAAT[k].length : 0;
    zahlen.appendChild(z);
  }
}
function zahlSetzen(k, puls) {
  const z = zahlen.children[k]; if (!z) return;
  z.textContent = SAAT[k].length;
  if (puls) { z.classList.remove('neu'); void z.offsetWidth; z.classList.add('neu'); }
}

// ---------- Steine ----------
function korn(id, rnd) {
  const e = el('div', 'korn'), f = FARBEN[id % FARBEN.length];
  e.style.setProperty('--k', f[0]); e.style.setProperty('--k2', f[1]);
  e.dataset.j = Math.round(rnd() * 1000);
  return e;
}
// Steine einer Mulde anordnen (Spirale, leicht unregelmässig)
function legen(k, sofort) {
  if (!L || !SAAT[k]) return;
  const p = pos(k), m = SAAT[k].length, schatz = k === 6 || k === 13;
  const rmx = (schatz ? .34 : .27) * L.c, rmy = (schatz ? .82 : .27) * L.c;
  SAAT[k].forEach((e, j) => {
    const q = Math.sqrt((j + .5) / Math.max(m, schatz ? 14 : 6)), a = j * 2.39996 + k * .7, jit = (+e.dataset.j / 1000 - .5) * .14 * L.c;
    e.style.setProperty('--kx', (p.x + Math.cos(a) * rmx * q + jit) + 'px');
    e.style.setProperty('--ky', (p.y + Math.sin(a) * rmy * q - jit * .6) + 'px');
    e.style.zIndex = j;
    if (sofort) e.classList.remove('hand');
  });
}
// Steine in der Hand über einer Mulde schweben lassen
function handHalten(hand, k) {
  const p = pos(k), r = .12 * L.c;
  hand.forEach((e, j) => {
    const a = j * 2.39996, q = Math.sqrt((j + .5) / Math.max(hand.length, 4));
    e.style.setProperty('--kx', (p.x + Math.cos(a) * r * q * 1.6) + 'px');
    e.style.setProperty('--ky', (p.y - .18 * L.c + Math.sin(a) * r * q) + 'px');
    e.style.zIndex = 50 + j;
  });
}
function aufstellen() {
  steine.innerHTML = ''; SAAT = Array.from({length: 14}, () => []);
  const rnd = T.rng(17 + G.s.n); let id = 0;
  steine.style.setProperty('--s', (L.c * (G.s.n <= 4 ? .21 : G.s.n === 5 ? .19 : .175)) + 'px');
  for (let k = 0; k < 14; k++) for (let j = 0; j < G.s.b[k]; j++) { const e = korn(id++, rnd); steine.appendChild(e); SAAT[k].push(e); }
  steine.classList.add('ohne');
  for (let k = 0; k < 14; k++) legen(k, true);
  void steine.offsetWidth; requestAnimationFrame(() => steine.classList.remove('ohne'));
  zahlenBauen();
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  [1, 2].forEach(k => {
    const sp = G.pl[k], d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">0</span>`;
    (istTisch() && sp.sitz === 'o' || G.schmal && k === 2 ? lO : lU).appendChild(d);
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
    sp.el.querySelector('.pkt').textContent = G.s.b[R.SCHATZ[k]];
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null && G.busy) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran) sm.textContent = 'am Zug';
    else sm.textContent = sp.cpu != null ? `Computer · ${STUFEN[sp.cpu].d}` : 'im Schatz';
  });
}
const kannSpielen = () => G && !G.over && !G.busy && G.pl[G.s.turn].cpu == null;
function markieren() {
  if (!G) return;
  [...mulden.children].forEach((b, k) => {
    b.classList.toggle('kann', kannSpielen() && R.seiteVon(k) === G.s.turn && G.s.b[k] > 0);
    b.classList.toggle('letzt', G.s.last === k);
    b.classList.toggle('tipp', G.tipp === k);
    b.classList.remove('ziel');
  });
}
function melden(t, klein, ms = 1500, wer) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.toggle('oben', !!wer && blick(wer) === 180);
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}
// wo landet der letzte Stein?
function landet(s, i) {
  let n = s.b[i], k = i; const fremd = s.turn === 1 ? 13 : 6;
  while (n) { k = (k + 1) % 14; if (k === fremd) continue; n--; }
  return k;
}

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG);
  G = {pl: {1: liste[0], 2: liste[1]}, s: R.neu(E.steine), hist: [], busy: false, over: false, tipp: null, gewertet: true, schmal: !istTisch() && innerWidth < 700};
  ende.classList.remove('an'); ende.innerHTML = '';
  L = null;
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
  if (sp.cpu == null) return;
  const id = G; G.busy = true; leistenAktualisieren(); markieren();
  await sleep(450);
  if (G !== id) return;
  const t0 = performance.now(), m = R.computer(G.s, sp.cpu, TEMPO < 1 ? 60 : 900);
  await sleep(Math.max(0, 350 - (performance.now() - t0)));
  if (G !== id) return;
  G.busy = false;
  await ausfuehren(m);
}
function umlegen(von, nach) {
  const e = SAAT[von].splice(0);
  SAAT[nach].push(...e);
  e.forEach(x => x.classList.remove('hand'));
  zahlSetzen(von); zahlSetzen(nach, true);
  legen(nach);
}
async function ausfuehren(i) {
  const id = G, p = G.s.turn;
  G.busy = true; G.tipp = null; markieren();
  G.hist.push(G.s);
  const neu = R.ziehen(G.s, i);
  // aufnehmen
  const hand = SAAT[i].splice(0);
  zahlSetzen(i);
  hand.forEach(e => e.classList.add('hand'));
  handHalten(hand, i); ton.heben();
  await sleep(300);
  // einzeln säen
  for (const k of neu.pfad) {
    if (G !== id) return;
    const e = hand.shift(); e.classList.remove('hand');
    SAAT[k].push(e); legen(k); zahlSetzen(k, true);
    if (hand.length) handHalten(hand, k);
    ton.klack(.35 + Math.random() * .25);
    await sleep(230);
  }
  if (G !== id) return;
  if (neu.fang) {
    await sleep(250);
    const sch = R.SCHATZ[p];
    umlegen(neu.fang.gegen, sch); umlegen(neu.fang.von, sch);
    ton.schlagen(); melden(`${G.pl[p].name} fängt ${neu.fang.n} Steine`, 'Letzter Stein in eigener leerer Mulde', 1500, p);
    await sleep(900);
  }
  if (neu.rest) {
    await sleep(350);
    [1, 2].forEach(k => neu.rest[k].forEach(j => umlegen(j, R.SCHATZ[k])));
    ton.setzen();
    await sleep(700);
  }
  if (G !== id) return;
  G.s = neu;
  leistenAktualisieren(); markieren();
  if (neu.extra && !neu.fertig) {
    melden(`${G.pl[p].name} ist nochmals dran`, 'Letzter Stein im eigenen Schatz', 1300, p);
    ton.tipp(); await sleep(600);
  }
  G.busy = false;
  weiter();
}
mulden.addEventListener('click', e => {
  const b = e.target.closest('.mulde'); if (!b || !G) return;
  const k = +b.dataset.k;
  if (!kannSpielen() || k === 6 || k === 13) return;
  if (R.seiteVon(k) !== G.s.turn) { ton.fehler(); melden('Das ist die Reihe des Gegners', 'Du spielst nur aus deinen eigenen Mulden', 1400, G.s.turn); return; }
  if (!G.s.b[k]) { ton.fehler(); melden('Diese Mulde ist leer', '', 1100, G.s.turn); return; }
  ausfuehren(k);
});
// Vorschau: wo landet der letzte Stein (Maus darüber oder Finger drauf)
mulden.addEventListener('pointerover', e => {
  const b = e.target.closest('.mulde.kann'); if (!b || !G) return;
  const z = landet(G.s, +b.dataset.k);
  [...mulden.children].forEach((x, k) => x.classList.toggle('ziel', k === z));
});
mulden.addEventListener('pointerout', () => { [...mulden.children].forEach(x => x.classList.remove('ziel')); });

// ---------- Menü in den Leisten ----------
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO && !G.schmal;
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
    else if (a === 'tipp' && kannSpielen()) { G.tipp = R.computer(G.s, 2, 600); ton.tipp(); markieren(); }
    else if (a === 'zurueck' && !G.busy && G.hist.length) {
      while (G.hist.length) { G.s = G.hist.pop(); if (G.pl[G.s.turn].cpu == null) break; }
      G.gewertet = false; G.tipp = null; aufstellen(); markieren(); leistenAktualisieren();
    } else if (a === 'aufgeben') {
      const k = hier.length === 1 ? hier[0] : G.s.turn;
      if (await T.frage({text: `${G.pl[k].name} gibt auf?`, ja: 'Aufgeben', rot: oben ? 180 : 0})) beenden({winner: 3 - k, n: {1: G.s.b[6], 2: G.s.b[13]}, end: 'Aufgabe'});
    }
  });
}));

// ---------- Ende ----------
function beenden(res) {
  if (!G || G.over) return;
  G.over = true; G.res = res; G.busy = false; G.tipp = null; markieren(); leistenAktualisieren();
  const w = res.winner, a = G.pl[1], b = G.pl[2], score = w === 1 ? 1 : w === 2 ? 0 : .5;
  let diff = [null, null];
  if (G.gewertet && G.s.zug >= 6) {
    if (a.cpu == null && b.cpu == null && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (a.cpu != null || b.cpu != null) {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p && m.cpu == null) { const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score); diff = m === a ? [d[0], null] : [null, d[0]]; }
    }
  }
  const eloT = [1, 2].map((k, i) => diff[i] ? `<div class="elo2">${esc(G.pl[k].name)}: ${diff[i].alt} → <b>${diff[i].neu}</b> (${diff[i].diff >= 0 ? '+' : '−'}${Math.abs(diff[i].diff)})</div>` : '').join('');
  const stand = `<div class="stand">${res.n[1]} : ${res.n[2]}</div>`;
  const text = res.end === 'Aufgabe' ? `${esc(G.pl[3 - w].name)} gibt auf.` : !w ? 'Gleich viele Steine im Schatz.' : `${esc(G.pl[w].name)} hat mehr Steine im Schatz.`;
  const titel = k => !w ? 'Unentschieden' : !k ? `${esc(G.pl[w].name)} gewinnt!` : k === w ? 'Gewonnen!' : 'Verloren';
  const teil = (cls, k) => `<div class="haelfte ${cls}"><h2>${titel(k)}</h2>${stand}<p>${text}</p>${eloT}<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const oben = [1, 2].find(k => G.pl[k].sitz === 'o'), unten = [1, 2].find(k => G.pl[k].sitz !== 'o');
  const zwei = istTisch() && oben && unten && a.cpu == null && b.cpu == null;
  const ich = a.cpu == null && b.cpu != null ? 1 : b.cpu == null && a.cpu != null ? 2 : null;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben', oben)}<div class="trenn"></div>${teil('unten', unten)}</div>` : `<div class="karte">${teil('', ich)}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    if (!G || !G.over) return;
    ende.classList.add('an');
    if (w && G.pl[w].cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, 900);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') {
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

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.kalaha || '' : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__kalaha = {get G() { return G; }, E, starten, ausfuehren, R, get L() { return L; }, get SAAT() { return SAAT; }};
window.__ready = true;
})();
