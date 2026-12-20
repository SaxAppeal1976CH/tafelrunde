// Dame für den Spieletisch: zwei Spieler am Tisch oder gegen den Computer (3 Stufen), Elo pro Spieler.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Dame;
const {$, el, esc, ton} = T;
const SPIEL = 'dame';
const ELO = [800, 1250, 1650];
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN.map(s => ({n: s.n, d: s.d}));

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.dame.wahl', {}));
const merken = () => T.store.set('tafelrunde.dame.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 2, stufen: STUFEN, farben: ['#e8d3a4', '#5a3426']};

const spiel = $('#spiel'), brett = $('#brett'), marken = $('#marken'), steine = $('#steine'), lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  // Farben in der Liste: erster Spieler = Hell (beginnt)
  Mh.infos(start, (s, i) => { if (!s.textContent) s.textContent = i === 0 ? 'Hell · beginnt' : 'Dunkel'; else s.textContent = (i === 0 ? 'Hell · beginnt · ' : 'Dunkel · ') + s.textContent; });
  start.querySelector('.motorinfo').innerHTML = 'Steine ziehen schräg vorwärts und schlagen durch Überspringen – auch rückwärts. Wer schlagen kann, muss.<br>' +
    'Auf der letzten Reihe wird der Stein zur Dame: Sie zieht und schlägt weit. Wer nicht mehr ziehen kann, verliert.' +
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
  const ub = T.leisteU(u, W, H), pad = Math.max(10, u * 2), lh = ub * 8.6;
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const hatO = !!G && Mh.istTisch() && Object.values(G.pl).some(p => p.sitz === 'o');
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
  const B = Math.min(W - 2 * pad, bot - top), fr = B * .045, q = (B - 2 * fr) / 8;
  Object.assign(brett.style, {left: (W - B) / 2 + 'px', top: (top + (bot - top - B) / 2) + 'px', width: B + 'px', height: B + 'px'});
  brett.style.setProperty('--q', q + 'px'); brett.style.setProperty('--fr', fr + 'px');
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = !L || L.B !== B;
  L = {B, fr, q};
  if (neu) zeichneBrett();
}
const TEX = {};
function zeichneBrett() {
  const c = $('#holz'), d = Math.min(devicePixelRatio || 1, 2), B = L.B, fr = L.fr, q = L.q;
  c.width = Math.round(B * d); c.height = Math.round(B * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.round(q * 8);
  if (TEX.n !== n) {
    TEX.n = n;
    TEX.rahmen = T.holz(Math.round(B), Math.round(B), {seed: 41, base: '#43230f', dark: '14,6,2', light: '150,92,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.hell = T.holz(n, n, {seed: 9, base: '#dcbc8c', dark: '150,100,50', light: '255,238,205', fx: 1.1, fy: 5, amp: .03, amp2: .008, wv: 1, bands: 36, fib: 1.4, pores: .0007});
    TEX.dunkel = T.holz(n, n, {seed: 17, base: '#6e4024', dark: '34,14,5', light: '175,110,62', fx: 1.1, fy: 5, amp: .035, amp2: .01, wv: 1.1, bands: 38, fib: 1.4, pores: .0012});
  }
  g.drawImage(TEX.rahmen, 0, 0, B, B);
  const kante = g.createLinearGradient(0, 0, B, B);
  kante.addColorStop(0, 'rgba(255,220,170,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, B, B);
  for (let i = 0; i < 64; i++) {
    const f = i & 7, rk = i >> 3, x = fr + f * q, y = fr + rk * q, hell = (f + rk) % 2 === 0;
    const tex = hell ? TEX.hell : TEX.dunkel;
    g.save(); g.beginPath(); g.rect(x, y, q + .5, q + .5); g.clip();
    if ((f + rk) % 4 < 2) g.drawImage(tex, f * q, rk * q, q, q, x, y, q, q);
    else { g.translate(x + q / 2, y + q / 2); g.rotate(Math.PI / 2); g.drawImage(tex, rk * q, f * q, q, q, -q / 2, -q / 2, q, q); }
    g.restore();
  }
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.strokeRect(fr - 1.5, fr - 1.5, q * 8 + 3, q * 8 + 3);
  const gold = g.createLinearGradient(0, 0, B, B);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, fr * .08); g.strokeRect(fr * .5, fr * .5, B - fr, B - fr);
}

// ---------- Koordinaten ----------
const xy = sq => { const x = sq & 7, y = sq >> 3; return G && G.flip ? [7 - x, 7 - y] : [x, y]; };
function setzePos(e, sq) { const [x, y] = xy(sq); e.style.setProperty('--x', x); e.style.setProperty('--y', y); }
function feldBei(ev) {
  const r = brett.getBoundingClientRect(), s = r.width / L.B;
  const cx = Math.floor((ev.clientX - r.left - L.fr * s) / (L.q * s)), cy = Math.floor((ev.clientY - r.top - L.fr * s) / (L.q * s));
  if (cx < 0 || cx > 7 || cy < 0 || cy > 7) return -1;
  return G.flip ? (7 - cy) * 8 + 7 - cx : cy * 8 + cx;
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  ['w', 'b'].forEach(c => {
    const sp = G.pl[c], d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">0</span>`;
    (tisch && sp.sitz === 'o' ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  ['w', 'b'].forEach(c => {
    const sp = G.pl[c], dran = !G.over && G.s.turn === c;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').textContent = 12 - G.s.b.filter(p => R.farbe(p) === R.anders(c)).length;
    const sm = sp.el.querySelector('small');
    const fn = c === 'w' ? 'Hell' : 'Dunkel';
    if (dran && sp.cpu != null) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran && G.zs.length && G.zs[0].caps.length) sm.innerHTML = `<span class="muss">${fn} · muss schlagen!</span>`;
    else if (dran) sm.textContent = `${fn} · am Zug`;
    else sm.textContent = sp.cpu != null ? `${fn} · Computer · ${STUFEN[sp.cpu].d}` : `${fn} · geschlagen`;
  });
}

// ---------- Steine ----------
const STEIN = new Map();
function steinEl(p) { const e = el('div', 'st ' + R.farbe(p) + (R.istDame(p) ? ' k' : '')); e.innerHTML = '<div class="s"></div>'; return e; }
function aufstellen() {
  steine.innerHTML = ''; STEIN.clear();
  G.s.b.forEach((p, i) => { if (!p) return; const e = steinEl(p); setzePos(e, i); steine.appendChild(e); STEIN.set(i, e); });
}
function mk(sq, cls) { const e = el('div', 'mk ' + cls); setzePos(e, sq); marken.appendChild(e); return e; }
const kannSpielen = () => G && !G.over && !G.busy && G.pl[G.s.turn].cpu == null;
function markieren() {
  marken.innerHTML = '';
  if (!G) return;
  if (G.last) G.last.pfad.forEach((sq, k) => { if (k === 0 || k === G.last.pfad.length - 1) mk(sq, 'last'); });
  if (G.tipp) { mk(G.tipp.from, 'tipp'); mk(G.tipp.to, 'tipp'); }
  const mensch = kannSpielen(), von = new Set(mensch ? G.zs.map(m => m.from) : []);
  STEIN.forEach((e, i) => { e.classList.toggle('kann', mensch && von.has(i) && G.sel !== i); e.classList.toggle('sel', mensch && G.sel === i); });
  if (mensch && G.zs.length && G.zs[0].caps.length && G.sel < 0) von.forEach(i => mk(i, 'pflicht'));
  if (mensch && G.sel >= 0) G.zs.filter(m => m.from === G.sel).forEach(m => {
    mk(m.to, 'ziel');
    m.pfad.slice(1, -1).forEach(sq => mk(sq, 'weg'));
  });
}

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG);
  const pl = {w: liste[0], b: liste[1]};
  pl.w.c = 'w'; pl.b.c = 'b';
  // Hell steht immer vor dem eigenen Platz: sitzt Hell oben, wird das Brett gedreht
  const tisch = Mh.istTisch();
  G = {pl, s: R.neu(), hist: [], sel: -1, zs: [], busy: false, over: false, last: null, tipp: null,
    flip: tisch && pl.w.sitz === 'o' && pl.b.sitz !== 'o', gewertet: true};
  G.zs = R.zuege(G.s);
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); aufstellen(); markieren(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [200, 420, 640].forEach(t => setTimeout(ton.setzen, t));
  setTimeout(weiter, 900);
}
async function weiter() {
  if (!G || G.over) return;
  G.zs = R.zuege(G.s);
  const res = R.ende(G.s);
  if (res) { beenden(res); return; }
  leistenAktualisieren(); markieren();
  const sp = G.pl[G.s.turn];
  if (sp.cpu == null) return;
  const id = G; G.busy = true; leistenAktualisieren();
  await sleep(450);
  const t0 = performance.now(), m = R.computer(G.s, sp.cpu);
  await sleep(Math.max(0, 500 - (performance.now() - t0)));
  if (G !== id) return;
  G.busy = false;
  await ausfuehren(m);
}
async function ausfuehren(m) {
  const id = G;
  G.busy = true; G.sel = -1; G.tipp = null; markieren();
  G.hist.push({s: G.s, last: G.last});
  const e = STEIN.get(m.from); STEIN.delete(m.from);
  e.classList.add('hoch'); ton.heben();
  await sleep(140);
  for (let k = 1; k < m.pfad.length; k++) {
    setzePos(e, m.pfad[k]);
    await sleep(260);
    if (G !== id) return;
    if (m.caps.length) {
      // den übersprungenen Stein finden (liegt zwischen pfad[k-1] und pfad[k])
      const a = m.pfad[k - 1], b = m.pfad[k], dx = Math.sign((b & 7) - (a & 7)), dy = Math.sign((b >> 3) - (a >> 3));
      for (let s = a + dy * 8 + dx; s !== b; s += dy * 8 + dx) if (m.caps.includes(s) && STEIN.has(s)) {
        const g = STEIN.get(s); STEIN.delete(s); g.classList.add('weg');
        const r = g.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 22); ton.schlagen();
        setTimeout(() => g.remove(), 450);
      }
    }
  }
  e.classList.remove('hoch'); ton.setzen();
  STEIN.set(m.to, e);
  if (m.prom) {
    e.classList.add('k', 'neuK'); setTimeout(() => e.classList.remove('neuK'), 1000);
    ton.tipp(); const r = e.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 40);
  }
  G.s = R.ziehen(G.s, m); G.last = m;
  await sleep(200);
  if (G !== id) return;
  G.busy = false;
  weiter();
}
// Eingabe: Stein antippen, dann Ziel
brett.addEventListener('pointerdown', ev => {
  if (!kannSpielen()) return;
  const sq = feldBei(ev); if (sq < 0) return;
  if (G.sel >= 0) {
    const ms = G.zs.filter(m => m.from === G.sel && m.to === sq);
    if (ms.length) { ausfuehren(ms.sort((a, b) => b.caps.length - a.caps.length)[0]); return; }
  }
  if (G.zs.some(m => m.from === sq)) { G.sel = sq === G.sel ? -1 : sq; ton.heben(); markieren(); return; }
  if (R.farbe(G.s.b[sq]) === G.s.turn) { ton.fehler(); G.sel = -1; markieren(); }
  else if (G.sel >= 0) { G.sel = -1; markieren(); }
});

// ---------- Menü in den Leisten ----------
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO;
  const hier = ['w', 'b'].filter(c => G.pl[c].el.parentElement === l && G.pl[c].cpu == null);
  const cpuSpiel = G.pl.w.cpu != null || G.pl.b.cpu != null;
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
    else if (a === 'tipp' && kannSpielen()) { G.tipp = R.computer(G.s, 2); ton.tipp(); markieren(); }
    else if (a === 'zurueck' && !G.busy) {
      // bis der Mensch wieder am Zug ist
      while (G.hist.length) { const h = G.hist.pop(); G.s = h.s; G.last = h.last; if (G.pl[G.s.turn].cpu == null) break; }
      G.gewertet = false; G.sel = -1; G.tipp = null; G.zs = R.zuege(G.s); aufstellen(); markieren(); leistenAktualisieren();
    } else if (a === 'aufgeben') {
      const c = hier.length === 1 ? hier[0] : G.s.turn;
      if (await T.frage({text: `${G.pl[c].name} gibt auf?`, ja: 'Aufgeben', rot: oben ? 180 : 0})) beenden({winner: R.anders(c), end: 'Aufgabe'});
    }
  });
}));

// ---------- Ende ----------
function beenden(res) {
  if (!G || G.over) return;
  G.over = true; G.busy = false; G.sel = -1; markieren(); leistenAktualisieren();
  const w = res.winner, a = G.pl.w, b = G.pl.b, score = w === 'w' ? 1 : w === 'b' ? 0 : .5;
  let diff = [null, null];
  if (G.gewertet && G.hist.length >= 6) {
    if (a.cpu == null && b.cpu == null && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (a.cpu != null || b.cpu != null) {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p && m.cpu == null) { const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score); diff = m === a ? [d[0], null] : [null, d[0]]; }
    }
  }
  const eloT = ['w', 'b'].map((c, i) => diff[i] ? `<div class="elo2">${esc(G.pl[c].name)}: ${diff[i].alt} → <b>${diff[i].neu}</b> (${diff[i].diff >= 0 ? '+' : '−'}${Math.abs(diff[i].diff)})</div>` : '').join('');
  const text = w ? `${esc(G.pl[w].name)} gewinnt – ${esc(G.pl[R.anders(w)].name)} ${esc(res.end === 'Aufgabe' ? 'gibt auf' : res.end)}` : `Unentschieden – ${esc(res.end)}`;
  const titel = c => !w ? 'Remis' : !c ? `${esc(G.pl[w].name)} gewinnt!` : c === w ? 'Gewonnen!' : 'Verloren';
  const teil = (cls, c) => `<div class="haelfte ${cls}"><h2>${titel(c)}</h2><p>${text}</p>${eloT}<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const oben = ['w', 'b'].find(c => G.pl[c].sitz === 'o'), unten = ['w', 'b'].find(c => G.pl[c].sitz !== 'o');
  const zwei = Mh.istTisch() && oben && unten && a.cpu == null && b.cpu == null;
  const ich = a.cpu == null && b.cpu != null ? 'w' : b.cpu == null && a.cpu != null ? 'b' : null;
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben', oben)}<div class="trenn"></div>${teil('unten', unten)}</div>` : `<div class="karte">${teil('', ich)}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an');
    if (w && G.pl[w].cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, 900);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') {
    // Farben tauschen: wer Dunkel hatte, beginnt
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

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.dame : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (G) { STEIN.forEach((e, i) => setzePos(e, i)); markieren(); } else startZeichnen(); }, 150); });
T.start();
window.__dame = {get G() { return G; }, E, starten, ausfuehren, R};
window.__ready = true;
})();
