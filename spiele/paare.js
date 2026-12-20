// Paare finden (Memory) für 1–6 Spieler, auch gegen Computer mit verschieden gutem Gedächtnis.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr;
const {$, el, esc, ton} = T;
const SPIEL = 'paare';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const STUFEN = [{n: 'Träumer', d: 'vergisst viel', m: .25}, {n: 'Aufpasser', d: 'merkt sich einiges', m: .6}, {n: 'Elefant', d: 'vergisst nichts', m: 1}];
const MOTIVE = {
  natur: {n: 'Natur', z: ['🍎', '🍋', '🍇', '🍓', '🍒', '🥝', '🌻', '🌷', '🍄', '🌵', '🍁', '🌈', '⭐', '🌙', '☀️', '❄️', '🔥', '🌊', '🍀', '🌸', '🥕', '🍐', '🍉', '🥥']},
  tiere: {n: 'Tiere', z: ['🦊', '🐻', '🐼', '🦉', '🐢', '🐙', '🦋', '🐝', '🐞', '🐸', '🦁', '🐯', '🐨', '🐧', '🦄', '🐳', '🦒', '🦓', '🐘', '🦔', '🐿️', '🦜', '🐌', '🦀']},
  reise: {n: 'Reise', z: ['🚲', '⛵', '🏰', '🗝️', '🎈', '🎲', '🎻', '🚂', '✈️', '🚀', '⚓', '🏔️', '🗼', '🎡', '⛺', '🧭', '🎒', '📷', '🏝️', '🚁', '🛶', '🎠', '🗽', '🚗']}
};
const PAARE = [8, 12, 18, 24];

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'm', id: null, sitz: 'o'}], paare: 12, motiv: 'tiere'}, T.store.get('tafelrunde.paare.wahl', {}));
const merken = () => T.store.set('tafelrunde.paare.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 1, max: 6, stufen: STUFEN, info: p => `${T.profile.partien(p, SPIEL)} Partien`};

const spiel = $('#spiel'), feld = $('#feld'), lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  start.querySelector('[data-o="paare"]').innerHTML = PAARE.map(n => `<button data-p="${n}" class="${E.paare === n ? 'an' : ''}">${n}</button>`).join('');
  start.querySelector('[data-o="motiv"]').innerHTML = Object.entries(MOTIVE).map(([k, m]) => `<button data-mo="${k}" class="${E.motiv === k ? 'an' : ''}">${m.z[0]} ${m.n}</button>`).join('');
  start.querySelector('.motorinfo').innerHTML = 'Zwei Karten aufdecken. Gleiches Paar: behalten und nochmals. Sonst ist der Nächste dran.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.dataset.p) { ton.knopf(); E.paare = +b.dataset.p; merken(); startZeichnen(); return; }
  if (b.dataset.mo) { ton.knopf(); E.motiv = b.dataset.mo; merken(); startZeichnen(); return; }
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Aufbau ----------
function raster(n, w, h) {
  // beste Spalten-/Zeilenzahl für Karten 3:4 in der Fläche w×h
  let best = null;
  for (let c = 2; c <= n; c++) {
    const r = Math.ceil(n / c); if (r * c - n >= c) continue;
    const kw = Math.min(w / (c + (c + 1) * .12), h / (r * 1.3 + (r + 1) * .12));
    if (!best || kw > best.kw) best = {c, r, kw};
  }
  return best;
}
function layout() {
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const pad = Math.max(10, u * 2);
  const hatO = G && G.pl.some(p => p.sitz === 'o' && Mh.istTisch());
  const ub = T.leisteU(u, W, H), lh = ub * 8.6;
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
  const fw = W - 2 * pad, fh = bot - top;
  Object.assign(feld.style, {left: pad + 'px', top: top + 'px', width: fw + 'px', height: fh + 'px'});
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  if (!G) return;
  const n = G.karten.length, R = raster(n, fw, fh), kw = R.kw, kh = kw * 1.3, g = kw * .12;
  const gw = R.c * kw + (R.c - 1) * g, gh = R.r * kh + (R.r - 1) * g, x0 = (fw - gw) / 2, y0 = (fh - gh) / 2;
  feld.style.setProperty('--kw', kw + 'px'); feld.style.setProperty('--kh', kh + 'px');
  L = {kw, kh};
  G.karten.forEach((k, i) => {
    const r = Math.floor(i / R.c), c = i % R.c, inZeile = r === R.r - 1 ? n - r * R.c : R.c;
    const off = (R.c - inZeile) * (kw + g) / 2;
    k.e.style.setProperty('--x', (x0 + off + c * (kw + g)) + 'px'); k.e.style.setProperty('--y', (y0 + r * (kh + g)) + 'px');
  });
}
function mischen(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  G.pl.forEach(sp => {
    const d = el('div', 'sp'); d.dataset.i = sp.i;
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small>${sp.cpu != null ? 'Computer · ' + STUFEN[sp.cpu].d : 'Paare'}</small></div><span class="pkt">0</span>`;
    (tisch && sp.sitz === 'o' ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  G.pl.forEach((sp, i) => {
    sp.el.classList.toggle('dran', !G.over && i === G.dran);
    sp.el.querySelector('.pkt').textContent = sp.paare;
    const sm = sp.el.querySelector('small');
    sm.innerHTML = !G.over && i === G.dran && sp.cpu != null ? '<span class="denkt"><span></span><span></span><span></span></span>' :
      sp.cpu != null ? 'Computer · ' + esc(STUFEN[sp.cpu].d) : (!G.over && i === G.dran ? 'ist dran' : 'Paare');
  });
}

function starten() {
  const pl = Mh.spielerListe(CFG).map(sp => Object.assign(sp, {paare: 0}));
  const motive = mischen(MOTIVE[E.motiv].z.slice()).slice(0, E.paare);
  const werte = mischen(motive.concat(motive));
  G = {pl, dran: 0, karten: [], offen: [], busy: false, over: false, gedaechtnis: new Map(), zuege: 0};
  feld.innerHTML = '';
  werte.forEach((v, i) => {
    const e = el('div', 'k ein'); e.innerHTML = `<div class="in"><div class="rs"></div><div class="vs"><span>${v}</span></div></div>`;
    e.style.setProperty('--d', (i * .018) + 's'); e.dataset.i = i;
    feld.appendChild(e);
    G.karten.push({v, e, weg: false, i});
  });
  setTimeout(() => feld.querySelectorAll('.k.ein').forEach(k => k.classList.remove('ein')), 1500);
  leistenBauen(); layout(); leistenAktualisieren();
  ende.classList.remove('an'); ende.innerHTML = '';
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [200, 420, 640].forEach(t => setTimeout(ton.setzen, t));
  setTimeout(weiter, 1300);
}

const dranSp = () => G.pl[G.dran];
const obenDran = () => Mh.istTisch() && dranSp().sitz === 'o';
function merke(k) {
  // jeder Computer merkt sich die Karte je nach Stufe
  G.pl.forEach(sp => {
    if (sp.cpu == null) return;
    if (!sp.mem) sp.mem = new Map();
    if (Math.random() < STUFEN[sp.cpu].m) sp.mem.set(k.i, k.v); else if (Math.random() < .3) sp.mem.delete(k.i);
  });
}
async function aufdecken(k) {
  if (!G || G.busy || G.over || k.weg || G.offen.includes(k)) return;
  G.offen.push(k);
  k.e.classList.toggle('oben', obenDran());
  k.e.classList.add('auf'); ton.knopf(); merke(k);
  if (G.offen.length < 2) return;
  G.busy = true; G.zuege++;
  const [a, b] = G.offen;
  if (a.v === b.v) {
    await sleep(420);
    a.e.classList.add('treffer'); b.e.classList.add('treffer'); ton.setzen(); setTimeout(ton.setzen, 120);
    const r = a.e.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 30);
    await sleep(650);
    // Karten fliegen zum Spieler
    const ziel = dranSp().el.getBoundingClientRect(), fr = feld.getBoundingClientRect();
    [a, b].forEach(k => {
      k.weg = true;
      k.e.style.setProperty('--x', (ziel.left + ziel.width / 2 - fr.left - L.kw / 2) + 'px');
      k.e.style.setProperty('--y', (ziel.top + ziel.height / 2 - fr.top - L.kh / 2) + 'px');
      k.e.style.zIndex = 20;
      setTimeout(() => k.e.classList.add('weg'), 380);
      G.pl.forEach(sp => sp.mem && sp.mem.delete(k.i));
    });
    dranSp().paare++;
    G.offen = []; await sleep(500); G.busy = false;
    leistenAktualisieren();
    if (G.karten.every(k => k.weg)) { beenden(); return; }
    weiter();
  } else {
    await sleep(1100);
    a.e.classList.add('falsch'); b.e.classList.add('falsch'); ton.fehler();
    await sleep(350);
    [a, b].forEach(k => k.e.classList.remove('auf', 'falsch'));
    G.offen = []; await sleep(420); G.busy = false;
    G.dran = (G.dran + 1) % G.pl.length;
    leistenAktualisieren(); weiter();
  }
}
async function weiter() {
  if (!G || G.over) return;
  leistenAktualisieren();
  const sp = dranSp(); if (sp.cpu == null) return;
  const id = G;
  await sleep(700); if (G !== id) return;
  const mem = sp.mem || new Map(), offen = G.karten.filter(k => !k.weg);
  // bekanntes Paar?
  const nachWert = {};
  for (const [i, v] of mem) { if (G.karten[i].weg) continue; (nachWert[v] = nachWert[v] || []).push(G.karten[i]); }
  const paar = Object.values(nachWert).find(a => a.length >= 2);
  let erste = paar ? paar[0] : offen.filter(k => !mem.has(k.i))[Math.floor(Math.random() * offen.filter(k => !mem.has(k.i)).length)] || offen[Math.floor(Math.random() * offen.length)];
  await aufdecken(erste); await sleep(650); if (G !== id) return;
  const bekannt = [...mem].map(([i, v]) => G.karten[i]).find(k => k !== erste && !k.weg && k.v === erste.v);
  let zweite = paar ? paar[1] : bekannt;
  if (!zweite) { const rest = offen.filter(k => k !== erste && !mem.has(k.i)); zweite = rest[Math.floor(Math.random() * rest.length)] || offen.find(k => k !== erste); }
  await aufdecken(zweite);
}
feld.addEventListener('pointerdown', e => {
  const ke = e.target.closest('.k'); if (!ke || !G || dranSp().cpu != null) return;
  aufdecken(G.karten[+ke.dataset.i]);
});

// Menü in den Leisten
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO;
  m.innerHTML = '<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove();
    if (x.dataset.m === 'neu') zurAuswahl(); else if (x.dataset.m === 'sammlung') T.zurSammlung();
  });
}));

function beenden() {
  G.over = true; leistenAktualisieren();
  const rang = G.pl.slice().sort((a, b) => b.paare - a.paare), best = rang[0].paare;
  const sieger = rang.filter(s => s.paare === best);
  G.pl.forEach(sp => {
    if (!sp.p) return; const p = T.profile.hol(sp.p.id); if (!p) return;
    p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.siege = p.siege || {};
    if (sieger.length === 1 && sieger[0] === sp && G.pl.length > 1) p.siege[SPIEL] = (p.siege[SPIEL] || 0) + 1;
    p.zuletzt = Date.now(); T.profile.aendern(p);
  });
  const titel = G.pl.length === 1 ? `Geschafft in ${G.zuege} Zügen` : sieger.length > 1 ? 'Unentschieden!' : `${esc(sieger[0].name)} gewinnt!`;
  const liste = `<ol class="rang">${rang.map(s => `<li>${Mh.pa(s)}<b>${esc(s.name)}</b><i>${s.paare}</i></li>`).join('')}</ol>`;
  const teil = cls => `<div class="haelfte ${cls}"><h2>${titel}</h2>${liste}<div class="acts"><button class="brass" data-e="nochmal">Nochmal</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const zwei = Mh.istTisch() && G.pl.some(p => p.sitz === 'o') && G.pl.some(p => p.sitz === 'u');
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben')}<div class="trenn"></div>${teil('unten')}</div>` : `<div class="karte">${teil(G.pl.every(p => p.sitz === 'o') && Mh.istTisch() ? 'gedreht' : '')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an'); ton.sieg();
    for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260);
  }, 600);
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
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.paare : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__paare = {get G() { return G; }, E, starten};
window.__ready = true;
})();
