// Wikinger-Schach für den Spieletisch: Angreifer gegen Verteidiger mit König, zu zweit oder gegen den Computer (3 Stufen), Elo pro Spieler.
// Stein antippen – die Zielfelder leuchten; Zielfeld antippen (oder Stein hinziehen).
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Tafl;
const {$, el, esc, ton} = T;
const SPIEL = 'tafl';
const ELO = [750, 1200, 1600];
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN;
const ROLLE = {1: 'Angreifer', 2: 'Verteidiger'};
const BRETTER = [[7, 'Klein'], [9, 'Mittel'], [11, 'Gross']];

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}], brett: 9}, T.store.get('tafelrunde.tafl.wahl', {}));
if (!R.GROESSEN.includes(E.brett)) E.brett = 9;
const merken = () => T.store.set('tafelrunde.tafl.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 2, stufen: STUFEN, farben: ['#3a3836', '#f4ead2']};

const spiel = $('#spiel'), brett = $('#brett'), marken = $('#marken'), steine = $('#steine'), meldung = $('#meldung'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  Mh.infos(start, (s, i) => { s.textContent = (i === 0 ? 'Angreifer · beginnt' : 'Verteidiger · König') + (s.textContent ? ' · ' + s.textContent : ''); });
  start.querySelector('[data-o="brett"]').innerHTML = BRETTER.map(([n, t]) => `<button data-g="${n}" class="${E.brett === n ? 'an' : ''}">${t} ${n}×${n}</button>`).join('');
  start.querySelector('.motorinfo').innerHTML = 'Die <b>Verteidiger</b> bringen ihren König in eine <b>Ecke</b>, die <b>Angreifer</b> wollen ihn umzingeln.<br>' +
    'Alle Steine ziehen gerade wie ein Turm. Wer einen Gegner zwischen zwei eigene nimmt, schlägt ihn.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.g) { ton.knopf(); E.brett = +b.dataset.g; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Layout ----------
const istTisch = () => Mh.istTisch();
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
  const n = G ? G.s.n : E.brett;
  const B = Math.min(W - 2 * pad, bot - top), fr = B * .045, q = (B - 2 * fr) / n;
  Object.assign(brett.style, {left: (W - B) / 2 + 'px', top: (top + (bot - top - B) / 2) + 'px', width: B + 'px', height: B + 'px'});
  brett.style.setProperty('--q', q + 'px'); brett.style.setProperty('--fr', fr + 'px'); brett.style.setProperty('--t', (.34 * TEMPO) + 's');
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = !L || L.B !== B || L.n !== n;
  L = {B, fr, q, n};
  if (neu) zeichneBrett();
}
const TEX = {};
function burg(g, x, y, q, gold, thron) {
  const m = q * .09;
  g.fillStyle = thron ? 'rgba(70,30,8,.42)' : 'rgba(70,30,8,.34)'; g.fillRect(x + m, y + m, q - 2 * m, q - 2 * m);
  g.strokeStyle = 'rgba(40,16,4,.7)'; g.lineWidth = Math.max(1, q * .03); g.strokeRect(x + m, y + m, q - 2 * m, q - 2 * m);
  g.strokeStyle = gold; g.lineWidth = Math.max(1, q * .028);
  g.strokeRect(x + m * 1.7, y + m * 1.7, q - 3.4 * m, q - 3.4 * m);
  g.beginPath(); g.moveTo(x + q / 2, y + q * .24); g.lineTo(x + q * .76, y + q / 2); g.lineTo(x + q / 2, y + q * .76); g.lineTo(x + q * .24, y + q / 2); g.closePath(); g.stroke();
  g.beginPath(); g.arc(x + q / 2, y + q / 2, q * (thron ? .11 : .08), 0, Math.PI * 2); g.stroke();
  if (thron) { g.fillStyle = gold; g.beginPath(); g.arc(x + q / 2, y + q / 2, q * .045, 0, Math.PI * 2); g.fill(); }
}
function zeichneBrett() {
  const c = $('#holz'), d = Math.min(devicePixelRatio || 1, 2), B = L.B, fr = L.fr, q = L.q, n = L.n, F = q * n;
  c.width = Math.round(B * d); c.height = Math.round(B * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  if (TEX.B !== Math.round(B)) {
    TEX.B = Math.round(B);
    TEX.rahmen = T.holz(TEX.B, TEX.B, {seed: 23, base: '#3b2414', dark: '14,6,2', light: '140,90,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.feld = T.holz(Math.round(F), Math.round(F), {seed: 88, base: '#c9a370', dark: '110,70,35', light: '250,226,182', fx: 1, fy: 2.6, amp: .04, amp2: .012, wv: 1, bands: 30, fib: 1, pores: .001});
  }
  g.drawImage(TEX.rahmen, 0, 0, B, B);
  const kante = g.createLinearGradient(0, 0, B, B);
  kante.addColorStop(0, 'rgba(255,220,170,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, B, B);
  g.drawImage(TEX.feld, fr, fr, F, F);
  const vg = g.createRadialGradient(fr + F * .42, fr + F * .38, F * .1, fr + F / 2, fr + F / 2, F * .75);
  vg.addColorStop(0, 'rgba(255,240,200,.12)'); vg.addColorStop(1, 'rgba(60,25,5,.28)');
  g.fillStyle = vg; g.fillRect(fr, fr, F, F);
  // Startfelder der Angreifer leicht getönt
  const st = R.neu(n).b;
  g.fillStyle = 'rgba(95,45,12,.17)';
  st.forEach((v, i) => { if (v === 1) g.fillRect(fr + (i % n) * q, fr + Math.floor(i / n) * q, q, q); });
  // eingebrannte Linien
  g.strokeStyle = 'rgba(55,25,8,.6)'; g.lineWidth = Math.max(1, q * .024);
  g.beginPath();
  for (let i = 0; i <= n; i++) { g.moveTo(fr + i * q, fr); g.lineTo(fr + i * q, fr + F); g.moveTo(fr, fr + i * q); g.lineTo(fr + F, fr + i * q); }
  g.stroke();
  const gold = g.createLinearGradient(0, 0, B, B);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  const geo = R.geo(n);
  [geo.thron, ...geo.ecken].forEach(i => burg(g, fr + (i % n) * q, fr + Math.floor(i / n) * q, q, gold, i === geo.thron));
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.strokeRect(fr - 1.5, fr - 1.5, F + 3, F + 3);
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, fr * .08); g.strokeRect(fr * .5, fr * .5, B - fr, B - fr);
}

// ---------- Koordinaten ----------
function setzePos(e, sq) { const n = L.n; e.style.setProperty('--x', sq % n); e.style.setProperty('--y', Math.floor(sq / n)); }
function feldBei(ev) {
  const r = brett.getBoundingClientRect(), s = r.width / L.B, n = L.n;
  const cx = Math.floor((ev.clientX - r.left - L.fr * s) / (L.q * s)), cy = Math.floor((ev.clientY - r.top - L.fr * s) / (L.q * s));
  return cx < 0 || cx >= n || cy < 0 || cy >= n ? -1 : cy * n + cx;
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
    sp.el.querySelector('.pkt').textContent = G.s.gef[k];
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null && G.busy) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran) sm.textContent = `${ROLLE[k]} · am Zug`;
    else sm.textContent = sp.cpu != null ? `${ROLLE[k]} · Computer · ${STUFEN[sp.cpu].d}` : `${ROLLE[k]} · geschlagen`;
  });
}

// ---------- Steine ----------
const STEIN = new Map();
function steinEl(v) { const e = el('div', 'st ' + (v === 1 ? 'a' : v === 2 ? 'v' : 'v k')); e.innerHTML = '<div class="f"></div>'; return e; }
function aufstellen() {
  steine.innerHTML = ''; STEIN.clear();
  G.s.b.forEach((v, i) => { if (!v) return; const e = steinEl(v); setzePos(e, i); steine.appendChild(e); STEIN.set(i, e); });
}
function mk(sq, cls) { const e = el('div', 'mk ' + cls); setzePos(e, sq); marken.appendChild(e); return e; }
const kannSpielen = () => G && !G.over && !G.busy && G.pl[G.s.turn].cpu == null;
// Ecken, die der König im nächsten Zug erreicht
function freieEcken(s) {
  const k = R.koenigBei(s.b); if (k < 0) return [];
  const g = R.geo(s.n);
  return R.zieleVon(Object.assign({}, s, {turn: 2}), k).filter(j => g.ecke[j]);
}
function markieren() {
  marken.innerHTML = '';
  STEIN.forEach(e => e.classList.remove('wahl'));
  if (!G) return;
  if (G.s.last) { mk(G.s.last.von, 'von'); mk(G.s.last.nach, 'letzt'); }
  if (G.tipp) { mk(G.tipp.von, 'tipp'); mk(G.tipp.nach, 'tipp'); }
  if (!G.over && G.s.turn === 1) freieEcken(G.s).forEach(j => mk(j, 'gefahr'));
  if (G.wahl != null && kannSpielen()) {
    const s = STEIN.get(G.wahl); if (s) s.classList.add('wahl');
    const g = R.geo(G.s.n);
    G.ziele.forEach(j => mk(j, 'ziel' + (g.ecke[j] ? ' ecke' : '')));
  }
}
function melden(t, klein, ms = 1600, wer) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.toggle('oben', !!wer && blick(wer) === 180);
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG);
  G = {pl: {1: liste[0], 2: liste[1]}, s: R.neu(E.brett), hist: [], busy: false, over: false, tipp: null, wahl: null, ziele: [], gewertet: true, schmal: !istTisch() && innerWidth < 700};
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); aufstellen(); markieren(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [200, 330, 460].forEach(t => setTimeout(ton.setzen, t));
  setTimeout(weiter, 800);
}
async function weiter() {
  if (!G || G.over) return;
  const res = R.ende(G.s);
  if (res) { beenden(res); return; }
  leistenAktualisieren(); markieren();
  const sp = G.pl[G.s.turn];
  if (sp.cpu == null) {
    if (G.s.turn === 1 && freieEcken(G.s).length) melden('Achtung: Der König sieht eine Ecke!', 'Versperre ihm den Weg', 1700, 1);
    return;
  }
  const id = G; G.busy = true; leistenAktualisieren(); markieren();
  await sleep(380);
  if (G !== id) return;
  const t0 = performance.now(), m = R.computer(G.s, sp.cpu, TEMPO < 1 ? 60 : 1200);
  await sleep(Math.max(0, 420 - (performance.now() - t0)));
  if (G !== id) return;
  G.busy = false;
  await ausfuehren(m);
}
async function ausfuehren(m) {
  const id = G, p = G.s.turn;
  G.busy = true; G.tipp = null; G.wahl = null; G.ziele = []; markieren();
  G.hist.push(G.s);
  const neu = R.ziehen(G.s, m);
  const e = STEIN.get(m.von);
  STEIN.delete(m.von); STEIN.set(m.nach, e);
  e.classList.add('zieht'); setzePos(e, m.nach);
  ton.klack(.5);
  await sleep(360);
  if (G !== id) return;
  e.classList.remove('zieht'); ton.setzen();
  if (neu.weg.length) {
    neu.weg.forEach(i => { const x = STEIN.get(i); if (!x) return; STEIN.delete(i); x.classList.add('weg'); setTimeout(() => x.remove(), 560 * TEMPO); });
    ton.schlagen();
    await sleep(420);
    if (G !== id) return;
  }
  G.s = neu;
  if (neu.koenig >= 0) { const k = STEIN.get(neu.koenig); if (k) k.classList.add('fall'); }
  if (neu.ecke) { const k = STEIN.get(m.nach); if (k) k.classList.add('sieg'); }
  leistenAktualisieren(); markieren();
  G.busy = false;
  weiter();
}
// Eingabe: Stein antippen, dann Zielfeld; oder Stein aufs Ziel ziehen
let zug = null;
brett.addEventListener('pointerdown', ev => {
  if (!kannSpielen()) return;
  const sq = feldBei(ev); if (sq < 0) return;
  const v = G.s.b[sq];
  if (G.wahl != null && G.ziele.includes(sq)) { ausfuehren({von: G.wahl, nach: sq}); return; }
  if (R.seite(v) === G.s.turn) {
    if (G.wahl === sq) { G.wahl = null; G.ziele = []; markieren(); return; }
    G.wahl = sq; G.ziele = R.zieleVon(G.s, sq); G.tipp = null;
    zug = sq; try { brett.setPointerCapture(ev.pointerId); } catch (_) {}
    ton.klack(.35); markieren();
    if (!G.ziele.length) melden('Dieser Stein ist eingesperrt', 'Er hat kein freies Feld', 1300, G.s.turn);
    return;
  }
  ton.fehler();
  const g = R.geo(G.s.n);
  if (v) melden('Das sind die Steine des Gegners', `Du spielst die ${ROLLE[G.s.turn]}`, 1400, G.s.turn);
  else if (G.wahl != null && (sq === g.thron || g.ecke[sq]) && G.s.b[G.wahl] !== 3) melden('Nur der König darf hierhin', sq === g.thron ? 'Der Thron gehört dem König' : 'Die Ecken gehören dem König', 1500, G.s.turn);
  else if (G.wahl != null) melden('So weit geht es nicht', 'Steine ziehen gerade und springen nicht', 1400, G.s.turn);
  else melden('Tippe zuerst einen eigenen Stein an', '', 1300, G.s.turn);
});
brett.addEventListener('pointerup', ev => {
  const von = zug; zug = null;
  if (von == null || !kannSpielen() || G.wahl !== von) return;
  const sq = feldBei(ev);
  if (sq >= 0 && sq !== von && G.ziele.includes(sq)) ausfuehren({von, nach: sq});
});
brett.addEventListener('pointercancel', () => { zug = null; });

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
    else if (a === 'tipp' && kannSpielen()) { G.tipp = R.computer(G.s, 2, 700); G.wahl = null; ton.tipp(); markieren(); }
    else if (a === 'zurueck' && !G.busy && G.hist.length) {
      while (G.hist.length) { G.s = G.hist.pop(); if (G.pl[G.s.turn].cpu == null) break; }
      G.gewertet = false; G.tipp = null; G.wahl = null; G.ziele = []; aufstellen(); markieren(); leistenAktualisieren();
    } else if (a === 'aufgeben') {
      const k = hier.length === 1 ? hier[0] : G.s.turn;
      if (await T.frage({text: `${G.pl[k].name} gibt auf?`, ja: 'Aufgeben', rot: oben ? 180 : 0})) beenden({winner: 3 - k, grund: 'Aufgabe'});
    }
  });
}));

// ---------- Ende ----------
const KOPF = {ecke: 'König entkommt', gefangen: 'König gefangen', keinZug: 'Kein Zug mehr', wiederholung: 'Wiederholung', lang: 'Zu lange', Aufgabe: 'Aufgabe'};
function beenden(res) {
  if (!G || G.over) return;
  G.over = true; G.res = res; G.busy = false; G.tipp = null; G.wahl = null; markieren(); leistenAktualisieren();
  const w = res.winner, a = G.pl[1], b = G.pl[2], score = w === 1 ? 1 : w === 2 ? 0 : .5;
  let diff = [null, null];
  if (G.gewertet && G.s.zug >= 8) {
    if (a.cpu == null && b.cpu == null && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (a.cpu != null || b.cpu != null) {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p && m.cpu == null) { const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score); diff = m === a ? [d[0], null] : [null, d[0]]; }
    }
  }
  const nm = k => esc(G.pl[k].name);
  const eloT = [1, 2].map((k, i) => diff[i] ? `<div class="elo2">${nm(k)}: ${diff[i].alt} → <b>${diff[i].neu}</b> (${diff[i].diff >= 0 ? '+' : '−'}${Math.abs(diff[i].diff)})</div>` : '').join('');
  const g = res.grund;
  const text = g === 'ecke' ? `${nm(2)} bringt den König in die Ecke.` : g === 'gefangen' ? `${nm(1)} umzingelt den König.` : g === 'keinZug' ? `${nm(3 - w)} kann nicht mehr ziehen.` :
    g === 'wiederholung' ? 'Dreimal dieselbe Stellung.' : g === 'lang' ? `Nach ${R.MAXZUG} Zügen ohne Entscheidung.` : `${nm(3 - w)} gibt auf.`;
  const stand = `<div class="stand">${KOPF[g] || ''}</div>`;
  const titel = k => !w ? 'Unentschieden' : !k ? `${nm(w)} gewinnt!` : k === w ? 'Gewonnen!' : 'Verloren';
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
  }, 1300);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') {
    // Rollen tauschen: wer verteidigt hat, greift an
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

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.tafl || '' : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (G) { STEIN.forEach((e, i) => setzePos(e, i)); markieren(); } else startZeichnen(); }, 150); });
T.start();
window.__tafl = {get G() { return G; }, E, starten, ausfuehren, R, get L() { return L; }, STEIN};
window.__ready = true;
})();
