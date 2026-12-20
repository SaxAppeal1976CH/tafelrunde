// Go für den Spieletisch: 9×9, 13×13 oder 19×19, zwei Spieler am Tisch oder gegen den Computer (3 Stufen), Elo pro Spieler.
// Zielen mit Fadenkreuz (Finger halten und schieben, loslassen setzt), Passen in der Leiste, am Schluss gemeinsam zählen.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Go;
const {$, el, esc, ton} = T;
const SPIEL = 'go';
const ELO = [700, 1150, 1550];
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN;
const FN = {1: 'Schwarz', 2: 'Weiss'};
const GROESSEN = [9, 13, 19];
const fmt = x => { const g = Math.floor(x), h = x - g >= .5; return (g || !h ? String(g) : '') + (h ? '½' : ''); };

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}], groesse: 9}, T.store.get('tafelrunde.go.wahl', {}));
if (!GROESSEN.includes(E.groesse)) E.groesse = 9;
const merken = () => T.store.set('tafelrunde.go.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 2, stufen: STUFEN, farben: ['#55555e', '#f2efe6']};

const spiel = $('#spiel'), brett = $('#brett'), gebiet = $('#gebiet'), marken = $('#marken'), steine = $('#steine'), meldung = $('#meldung'),
  lO = $('#lO'), lU = $('#lU'), zO = $('#zO'), zU = $('#zU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  Mh.infos(start, (s, i) => { s.textContent = (i === 0 ? 'Schwarz · beginnt' : `Weiss · +${fmt(R.KOMI)} Punkte`) + (s.textContent ? ' · ' + s.textContent : ''); });
  start.querySelector('[data-o="groesse"]').innerHTML = GROESSEN.map(n => `<button data-g="${n}" class="${E.groesse === n ? 'an' : ''}">${n} × ${n}</button>`).join('');
  start.querySelector('.motorinfo').innerHTML = 'Setzt abwechselnd Steine auf die Kreuzungen. Steine ohne freien Nachbarpunkt werden <b>geschlagen</b>.<br>' +
    'Am Schluss zählen eigene Steine und umschlossenes Gebiet – wer <b>mehr Fläche</b> hat, gewinnt.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.g) { ton.knopf(); E.groesse = +b.dataset.g; merken(); startZeichnen(); return; }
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
  [lO, lU, zO, zU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const pad = Math.max(10, u * 2), lh = ub * 8.6;
  const hatO = !!G && (G.schmal || Mh.istTisch() && Object.values(G.pl).some(p => p.sitz === 'o'));
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  const unten = {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''};
  const oben = {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: G && G.schmal ? '' : 'rotate(180deg)'};
  Object.assign(lU.style, unten); Object.assign(zU.style, unten);
  Object.assign(lO.style, oben); Object.assign(zO.style, oben);
  const n = G ? G.s.n : E.groesse;
  const B = Math.min(W - 2 * pad, bot - top), q = B / (n - 1 + 1.6), rand = (B - (n - 1) * q) / 2;
  Object.assign(brett.style, {left: (W - B) / 2 + 'px', top: (top + (bot - top - B) / 2) + 'px', width: B + 'px', height: B + 'px'});
  brett.style.setProperty('--q', q + 'px'); brett.style.setProperty('--rand', rand + 'px');
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = !L || L.B !== B || L.n !== n;
  L = {B, q, rand, n};
  if (neu) zeichneBrett();
}
const TEX = {};
const HOSHI = {9: [[2, 2], [6, 2], [2, 6], [6, 6], [4, 4]], 13: [[3, 3], [9, 3], [3, 9], [9, 9], [6, 6]],
  19: [3, 9, 15].flatMap(x => [3, 9, 15].map(y => [x, y]))};
function zeichneBrett() {
  const c = $('#holz'), d = Math.min(devicePixelRatio || 1, 2), B = L.B, q = L.q, r0 = L.rand, n = L.n;
  c.width = Math.round(B * d); c.height = Math.round(B * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  if (TEX.B !== Math.round(B)) {
    TEX.B = Math.round(B);
    // helles Brett mit feiner, gerader Maserung
    TEX.holz = T.holz(TEX.B, TEX.B, {seed: 19, base: '#dcae63', dark: '128,78,26', light: '255,232,170', fx: .6, fy: 2, amp: .012, amp2: .004, wv: .6, bands: 70, fib: 1.6, pores: .0006});
  }
  g.drawImage(TEX.holz, 0, 0, B, B);
  const li = g.createLinearGradient(0, 0, B, B);
  li.addColorStop(0, 'rgba(255,240,200,.2)'); li.addColorStop(.6, 'rgba(0,0,0,0)'); li.addColorStop(1, 'rgba(90,45,0,.2)');
  g.fillStyle = li; g.fillRect(0, 0, B, B);
  g.strokeStyle = 'rgba(255,236,190,.4)'; g.lineWidth = 2; g.strokeRect(1, 1, B - 2, B - 2);
  // Tuschelinien
  const len = (n - 1) * q;
  g.strokeStyle = 'rgba(30,17,6,.85)'; g.lineWidth = Math.max(1, q * .035);
  g.beginPath();
  for (let i = 0; i < n; i++) { g.moveTo(r0 + i * q, r0); g.lineTo(r0 + i * q, r0 + len); g.moveTo(r0, r0 + i * q); g.lineTo(r0 + len, r0 + i * q); }
  g.stroke();
  g.lineWidth = Math.max(1.6, q * .07); g.strokeRect(r0, r0, len, len);
  g.fillStyle = 'rgba(30,17,6,.92)';
  (HOSHI[n] || []).forEach(([x, y]) => { g.beginPath(); g.arc(r0 + x * q, r0 + y * q, Math.max(2.2, q * .1), 0, Math.PI * 2); g.fill(); });
}

// ---------- Koordinaten ----------
function setzePos(e, sq) { e.style.setProperty('--x', sq % L.n); e.style.setProperty('--y', (sq / L.n) | 0); }
function feldBei(ev) {
  const r = brett.getBoundingClientRect(), s = r.width / L.B;
  const x = Math.round((ev.clientX - r.left - L.rand * s) / (L.q * s)), y = Math.round((ev.clientY - r.top - L.rand * s) / (L.q * s));
  return x < 0 || x >= L.n || y < 0 || y >= L.n ? -1 : y * L.n + x;
}

// ---------- Spielerleisten ----------
function leisteVon(k) { return G.pl[k].el.parentElement; }
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  [1, 2].forEach(k => {
    const sp = G.pl[k], d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">0</span>`;
    (tisch && sp.sitz === 'o' || G.schmal && k === 2 ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if ([1, 2].some(k => leisteVon(k) === l && G.pl[k].cpu == null)) { const p = el('button', 'passK', 'Passen'); p.dataset.a = 'passen'; l.appendChild(p); }
    if (l.children.length && !(G.schmal && l === lO)) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  [1, 2].forEach(k => {
    const sp = G.pl[k], dran = !G.over && !G.zaehlen && G.s.turn === k;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').textContent = G.s.gef[k];
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null && G.busy) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran) sm.textContent = `${FN[k]} · am Zug`;
    else sm.textContent = sp.cpu != null ? `${FN[k]} · Computer · ${STUFEN[sp.cpu].d}` : `${FN[k]} · Gefangene`;
  });
  [lO, lU].forEach(l => { const b = l.querySelector('.passK'); if (b) b.disabled = !(kannSpielen() && leisteVon(G.s.turn) === l); });
}

// ---------- Steine ----------
const STEIN = new Map();
function steinEl(p) { const e = el('div', 'st p' + p); e.innerHTML = '<div class="in"></div>'; return e; }
function aufstellen() {
  steine.innerHTML = ''; STEIN.clear();
  G.s.b.forEach((p, i) => { if (!p) return; const e = steinEl(p); setzePos(e, i); steine.appendChild(e); STEIN.set(i, e); });
}
function mk(sq, cls) { const e = el('div', 'mk ' + cls); setzePos(e, sq); marken.appendChild(e); return e; }
const kannSpielen = () => G && !G.over && !G.busy && !G.zaehlen && G.pl[G.s.turn].cpu == null;
function markieren() {
  marken.innerHTML = '';
  if (!G) return;
  if (G.s.last != null && G.s.last >= 0 && !G.zaehlen && G.s.b[G.s.last]) mk(G.s.last, 'letzt p' + G.s.b[G.s.last]);
  if (G.tipp != null) mk(G.tipp, 'tipp');
}
function melden(t, klein, ms = 1700) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}
// Zielen: halbdurchsichtiger Stein + Fadenkreuz
const ZIEL = {geist: null, h: null, v: null};
function zielen(sq) {
  if (!ZIEL.h) {
    ZIEL.h = el('div', 'kreuz h'); ZIEL.v = el('div', 'kreuz v'); ZIEL.geist = el('div', 'st geist'); ZIEL.geist.innerHTML = '<div class="in"></div>';
  }
  if (sq < 0 || !G) { [ZIEL.h, ZIEL.v, ZIEL.geist].forEach(e => e.remove()); return; }
  const x = sq % L.n, y = (sq / L.n) | 0;
  [ZIEL.h, ZIEL.v].forEach(e => { e.style.setProperty('--x', x); e.style.setProperty('--y', y); if (!e.parentElement) gebiet.appendChild(e); });
  if (G.s.b[sq]) ZIEL.geist.remove();
  else { ZIEL.geist.className = 'st geist p' + G.s.turn; setzePos(ZIEL.geist, sq); if (!ZIEL.geist.parentElement) steine.appendChild(ZIEL.geist); }
}

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG);
  const pl = {1: liste[0], 2: liste[1]};
  G = {pl, s: R.neu(E.groesse), hist: [], busy: false, over: false, tipp: null, gewertet: true, zaehlen: null, schmal: !Mh.istTisch() && innerWidth < 700};
  ende.classList.remove('an'); ende.innerHTML = '';
  [zO, zU].forEach(z => z.classList.remove('an'));
  gebiet.innerHTML = ''; ZIEL.h = null;
  leistenBauen(); layout(); aufstellen(); markieren(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  setTimeout(weiter, 700);
}
async function weiter() {
  if (!G || G.over || G.zaehlen) return;
  if (G.s.passen >= 2 || G.s.zug >= G.s.n * G.s.n * 3) { zaehlenStarten(); return; }
  leistenAktualisieren(); markieren();
  const sp = G.pl[G.s.turn];
  if (sp.cpu == null) return;
  const id = G; G.busy = true; leistenAktualisieren();
  await sleep(300);
  if (G !== id) return;
  const t0 = performance.now(), m = await R.computerAsync(G.s, sp.cpu, TEMPO < 1 ? 80 : undefined);
  await sleep(Math.max(0, 400 - (performance.now() - t0)));
  if (G !== id || G.over) return;
  G.busy = false;
  await ausfuehren(m);
}
async function ausfuehren(sq) {
  const id = G, p = G.s.turn;
  const neu = R.ziehen(G.s, sq);
  if (!neu) return;
  G.busy = true; G.tipp = null;
  G.hist.push(G.s); G.s = neu;
  if (sq < 0) {
    ton.knopf();
    melden(`${G.pl[p].name} passt`, neu.passen >= 2 ? 'Beide haben gepasst – jetzt wird gezählt' : 'Passt der andere auch, wird gezählt', 1700);
  } else {
    const e = steinEl(p); e.classList.add('neu'); setzePos(e, sq); steine.appendChild(e); STEIN.set(sq, e);
    ton.setzen();
    if (neu.weg.length) {
      await sleep(150);
      neu.weg.forEach(i => { const s = STEIN.get(i); if (s) { STEIN.delete(i); s.classList.add('weg'); setTimeout(() => s.remove(), 470 * TEMPO); } });
      ton.schlagen();
    }
  }
  leistenAktualisieren(); markieren();
  await sleep(sq < 0 ? 1000 : 160);
  if (G !== id) return;
  G.busy = false;
  weiter();
}
function versuchen(sq) {
  if (G.s.b[sq]) return;
  const warn = (t, k) => { ton.fehler(); const m = mk(sq, 'verbot'); setTimeout(() => m.remove(), 1200 * TEMPO); melden(t, k, 1900); };
  if (sq === G.s.ko) { warn('Ko – hier noch nicht', 'Erst woanders spielen, dann darfst du zurückschlagen'); return; }
  if (!R.legal(G.s, sq)) { warn('Hier hätte dein Stein keine Freiheit', 'Selbstmord ist nicht erlaubt'); return; }
  ausfuehren(sq);
}
// Eingabe: Finger aufsetzen, schieben, loslassen
let zielId = null;
brett.addEventListener('pointerdown', ev => {
  if (!G || !L) return;
  if (G.zaehlen && !G.over) { const sq = feldBei(ev); if (sq >= 0 && G.s.b[sq]) totUmschalten(sq); return; }
  if (!kannSpielen()) return;
  zielId = ev.pointerId;
  try { brett.setPointerCapture(ev.pointerId); } catch (e) { /* egal */ }
  zielen(feldBei(ev));
});
brett.addEventListener('pointermove', ev => { if (ev.pointerId === zielId) zielen(feldBei(ev)); });
brett.addEventListener('pointerup', ev => {
  if (ev.pointerId !== zielId) return;
  zielId = null; const sq = feldBei(ev); zielen(-1);
  if (sq >= 0 && kannSpielen()) versuchen(sq);
});
brett.addEventListener('pointercancel', ev => { if (ev.pointerId === zielId) { zielId = null; zielen(-1); } });

// ---------- Zählen ----------
function zaehlenStarten() {
  zielen(-1);
  G.zaehlen = {tot: R.totSchaetzen(G.s, TEMPO < 1 ? 150 : 500)};
  G.busy = false; G.tipp = null;
  leistenAktualisieren(); markieren(); zaehlAnzeige();
  ton.tipp();
  if (G.pl[1].cpu != null && G.pl[2].cpu != null) setTimeout(() => { if (G && G.zaehlen && !G.over) zaehlenFertig(); }, 1800 * TEMPO);
}
function zaehlAnzeige() {
  const z = R.zaehlen(G.s, G.zaehlen.tot); G.zaehlen.r = z;
  gebiet.innerHTML = '';
  z.gebiet.forEach((o, i) => { if (o) { const e = el('div', 'gb p' + o); setzePos(e, i); gebiet.appendChild(e); } });
  STEIN.forEach((e, i) => e.classList.toggle('tot', G.zaehlen.tot.has(i)));
  const nurCpu = G.pl[1].cpu != null && G.pl[2].cpu != null;
  const html = `<div class="tx"><b>Schwarz ${fmt(z.pkt[1])} · Weiss ${fmt(z.pkt[2])}</b><small>${nurCpu ? 'Die Computer zählen …' : 'Tote Steine antippen (rotes Kreuz), dann «Fertig»'}</small></div>` +
    (nurCpu ? '' : '<button class="ghost" data-z="weiter">Weiterspielen</button><button class="brass" data-z="fertig">Fertig</button>');
  zU.innerHTML = html; zU.classList.add('an');
  const obenMensch = [1, 2].some(k => leisteVon(k) === lO && G.pl[k].cpu == null);
  zO.innerHTML = obenMensch ? html : ''; zO.classList.toggle('an', obenMensch);
}
function totUmschalten(sq) {
  const grp = R.gruppe(G.s, sq), weg = G.zaehlen.tot.has(sq);
  grp.forEach(i => { if (weg) G.zaehlen.tot.delete(i); else G.zaehlen.tot.add(i); });
  ton.klack(.6); zaehlAnzeige();
}
function zaehlenFertig() {
  const z = G.zaehlen.r || R.zaehlen(G.s, G.zaehlen.tot);
  beenden({winner: z.winner, pkt: z.pkt, end: 'Zählung'});
}
function zaehlenAbbrechen() {
  G.zaehlen = null; G.s = Object.assign({}, G.s, {passen: 0});
  gebiet.innerHTML = ''; ZIEL.h = null;
  STEIN.forEach(e => e.classList.remove('tot'));
  [zO, zU].forEach(z => z.classList.remove('an'));
  leistenAktualisieren(); markieren();
  weiter();
}
[zO, zU].forEach(z => z.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !G || !G.zaehlen || G.over) return;
  ton.knopf();
  if (b.dataset.z === 'fertig') zaehlenFertig(); else zaehlenAbbrechen();
}));

// ---------- Leisten: Passen und Menü ----------
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const pb = e.target.closest('button[data-a="passen"]');
  if (pb && G && kannSpielen() && leisteVon(G.s.turn) === l) { ausfuehren(-1); return; }
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO && !G.schmal;
  const hier = [1, 2].filter(k => leisteVon(k) === l && G.pl[k].cpu == null);
  const cpuSpiel = G.pl[1].cpu != null || G.pl[2].cpu != null;
  m.innerHTML = (G.over ? '' : (G.zaehlen ? '' : '<button data-m="tipp">Tipp</button>') + (cpuSpiel ? '<button data-m="zurueck">Zug zurück</button>' : '') + (hier.length ? '<button data-m="aufgeben">Aufgeben</button>' : '')) +
    '<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', async ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove();
    const a = x.dataset.m;
    if (a === 'neu') zurAuswahl();
    else if (a === 'sammlung') T.zurSammlung();
    else if (a === 'tipp' && kannSpielen()) {
      const t = R.computer(G.s, 2, 900);
      if (t < 0) { G.tipp = null; melden('Tipp: passen', 'Es gibt keine umstrittenen Punkte mehr'); }
      else G.tipp = t;
      ton.tipp(); markieren();
    } else if (a === 'zurueck' && !G.busy && G.hist.length) {
      while (G.hist.length) { G.s = G.hist.pop(); if (G.pl[G.s.turn].cpu == null) break; }
      G.gewertet = false; G.tipp = null; G.zaehlen = null;
      gebiet.innerHTML = ''; ZIEL.h = null; [zO, zU].forEach(z => z.classList.remove('an'));
      aufstellen(); markieren(); leistenAktualisieren();
    } else if (a === 'aufgeben') {
      const k = hier.length === 1 ? hier[0] : G.s.turn;
      if (await T.frage({text: `${G.pl[k].name} gibt auf?`, ja: 'Aufgeben', rot: oben ? 180 : 0})) beenden({winner: 3 - k, end: 'Aufgabe'});
    }
  });
}));

// ---------- Ende ----------
function beenden(res) {
  if (!G || G.over) return;
  G.over = true; G.res = res; G.busy = false; G.tipp = null; zielen(-1); markieren(); leistenAktualisieren();
  [zO, zU].forEach(z => z.classList.remove('an'));
  const w = res.winner, a = G.pl[1], b = G.pl[2], score = w === 1 ? 1 : w === 2 ? 0 : .5;
  let diff = [null, null];
  if (G.gewertet && G.s.zug >= G.s.n * 2) {
    if (a.cpu == null && b.cpu == null && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (a.cpu != null || b.cpu != null) {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p && m.cpu == null) { const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score); diff = m === a ? [d[0], null] : [null, d[0]]; }
    }
  }
  const eloT = [1, 2].map((k, i) => diff[i] ? `<div class="elo2">${esc(G.pl[k].name)}: ${diff[i].alt} → <b>${diff[i].neu}</b> (${diff[i].diff >= 0 ? '+' : '−'}${Math.abs(diff[i].diff)})</div>` : '').join('');
  const stand = res.pkt ? `<div class="stand">${fmt(res.pkt[1])} : ${fmt(res.pkt[2])}</div>` : '';
  const text = res.end === 'Aufgabe' ? `${esc(G.pl[3 - w].name)} gibt auf.` :
    `${esc(G.pl[w].name)} (${FN[w]}) hat ${fmt(Math.abs(res.pkt[1] - res.pkt[2]))} Punkte mehr.<br><small>Steine + Gebiet, Weiss mit ${fmt(R.KOMI)} Punkten Ausgleich</small>`;
  const titel = k => !k ? `${esc(G.pl[w].name)} gewinnt!` : k === w ? 'Gewonnen!' : 'Verloren';
  const teil = (cls, k) => `<div class="haelfte ${cls}"><h2>${titel(k)}</h2>${stand}<p>${text}</p>${eloT}<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const oben = [1, 2].find(k => G.pl[k].sitz === 'o'), unten = [1, 2].find(k => G.pl[k].sitz !== 'o');
  const zwei = Mh.istTisch() && oben && unten && a.cpu == null && b.cpu == null;
  const ich = a.cpu == null && b.cpu != null ? 1 : b.cpu == null && a.cpu != null ? 2 : null;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben', oben)}<div class="trenn"></div>${teil('unten', unten)}</div>` : `<div class="karte">${teil('', ich)}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    if (!G || !G.over) return;
    ende.classList.add('an');
    if (G.pl[w].cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, res.end === 'Aufgabe' ? 300 : 900);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') {
    // Farben tauschen: wer Weiss hatte, beginnt mit Schwarz
    E.spieler.reverse(); merken();
    spiel.classList.remove('an'); setTimeout(starten, 350);
  } else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  [zO, zU].forEach(z => z.classList.remove('an'));
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.go || '' : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__go = {get G() { return G; }, E, starten, ausfuehren, versuchen, zaehlenFertig, totUmschalten, R, get L() { return L; }};
window.__ready = true;
})();
