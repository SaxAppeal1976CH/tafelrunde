// Eile mit Weile für 2–4 Spieler (Mensch oder Computer). Schweizer Regeln, leicht vereinfacht:
// 6 = Stein raus oder 6 vor, danach nochmals würfeln · Bänkli (weisse Bänke) sind sicher und sperren den Weg
// · Gegner schlagen = zurück ins Haus · alle Steine im Ziel gewinnt.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr;
const {$, el, esc, ton} = T;
const SPIEL = 'eile';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .04 : 1; // nur für Tests
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const FARBEN = ['#d8473d', '#2f7fd0', '#e3b52c', '#3d9a5b'];
const STUFEN = [{n: 'Glückspilz', d: 'zieht, was kommt'}, {n: 'Fuchs', d: 'denkt mit'}, {n: 'Stratege', d: 'spielt klug'}];

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.eile.wahl', {}));
const merken = () => T.store.set('tafelrunde.eile.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 4, stufen: STUFEN, farben: FARBEN, info: p => `${T.profile.partien(p, SPIEL)} Partien`};

// ---------- Brettgeometrie (Rasterkoordinaten −8…8, y nach unten) ----------
const rot = (k, [x, y]) => { for (let i = 0; i < k; i++) [x, y] = [-y, x]; return [x, y]; };
const B = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8], [0, 8], [-1, 8], [-1, 7], [-1, 6], [-1, 5], [-1, 4], [-1, 3], [-1, 2], [-1, 1]];
const BAHN = []; for (let k = 0; k < 4; k++) B.forEach(p => BAHN.push(rot(k, p)));
const STARTI = k => 16 * k + 8;
const BANK = new Set([0, 1, 2, 3].flatMap(k => [16 * k + 8, 16 * k + 15]));
const ZIEL = k => [[0, 7], [0, 6], [0, 5], [0, 4]].map(p => rot(k, p));
const HOF = k => [[-5.6, 4.4], [-4.4, 4.4], [-5.6, 5.6], [-4.4, 5.6]].map(p => rot(k, p));
const C = 100 / 17.4, pct = ([x, y]) => [50 + x * C, 50 + y * C];

const spiel = $('#spiel'), brett = $('#brett'), svg = $('#felder'), steine = $('#steine'), wuerfel = $('#wuerfel'), lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  start.querySelector('.motorinfo').innerHTML = 'Mit einer 6 kommt ein Stein heraus und du würfelst nochmals. Wer auf einen Gegner trifft, schickt ihn heim.<br>' +
    'Besetzte Bänkli (weisse Bänke) darf niemand überspringen. Wer zuerst alle 4 Steine im Ziel hat, gewinnt.' +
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
  const hatO = !!G && Mh.istTisch() && G.pl.some(p => p.sitz === 'o');
  const top = hatO ? pad + lh + pad : pad, bot = H - pad - lh - pad;
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: 'rotate(180deg)'});
  const s = Math.min(W - 2 * pad, bot - top);
  Object.assign(brett.style, {left: (W - s) / 2 + 'px', top: (top + (bot - top - s) / 2) + 'px', width: s + 'px', height: s + 'px'});
  brett.style.setProperty('--c', C + '%');
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
}

// ---------- Brett zeichnen ----------
function brettZeichnen() {
  const armF = k => { const sp = G && G.pl.find(p => p.arm === k); return sp ? sp.farbe : '#b9a88a'; };
  const kreis = (p, r, fill, extra = '') => { const [x, y] = pct(p); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`; };
  const a = 1.62 * C, l = 8.62 * C;
  const kreuz = `M${50 - a} ${50 + l}V${50 + a}H${50 - l}V${50 - a}H${50 - a}V${50 - l}H${50 + a}V${50 - a}H${50 + l}V${50 + a}H${50 + a}V${50 + l}Z`;
  let s = `<defs><linearGradient id="ahorn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfb5"/><stop offset=".5" stop-color="#e6c891"/><stop offset="1" stop-color="#d4ae72"/></linearGradient>
    <radialGradient id="loch" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fff8e6"/><stop offset="1" stop-color="#e2cc9c"/></radialGradient>
    <filter id="maser"><feTurbulence type="fractalNoise" baseFrequency=".9 .04" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .28  0 0 0 0 .1  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>`;
  s += `<path d="${kreuz}" fill="url(#ahorn)" stroke="#7a4f22" stroke-width=".5" stroke-linejoin="round"/>`;
  s += `<path d="${kreuz}" fill="#000" filter="url(#maser)"/>`;
  s += `<path d="${kreuz}" fill="none" stroke="#e8c372" stroke-width=".25" transform="translate(50 50) scale(.985) translate(-50 -50)"/>`;
  // Höfe
  for (let k = 0; k < 4; k++) {
    const [x, y] = pct(rot(k, [-5, 5])), f = armF(k);
    s += `<rect x="${x - 1.55 * C}" y="${y - 1.55 * C}" width="${3.1 * C}" height="${3.1 * C}" rx="${.6 * C}" fill="${f}" opacity=".9" stroke="#5a3a18" stroke-width=".3"/>`;
    s += `<rect x="${x - 1.55 * C}" y="${y - 1.55 * C}" width="${3.1 * C}" height="${3.1 * C}" rx="${.6 * C}" fill="url(#loch)" opacity=".25"/>`;
    HOF(k).forEach(p => { s += kreis(p, .36 * C, 'rgba(0,0,0,.28)'); });
  }
  // Bahn
  BAHN.forEach((p, i) => {
    const k = Math.floor(i / 16);
    if (i === STARTI(k)) s += kreis(p, .47 * C, armF(k), 'stroke="#5a3a18" stroke-width=".3"');
    if (BANK.has(i)) {
      const [x, y] = pct(p);
      s += `<rect x="${x - .47 * C}" y="${y - .47 * C}" width="${.94 * C}" height="${.94 * C}" rx="${.22 * C}" fill="#fffaf0" stroke="#7a4f22" stroke-width=".3"/>`;
      s += kreis(p, .32 * C, i === STARTI(k) ? armF(k) : 'url(#loch)', 'stroke="#7a4f22" stroke-width=".2"');
    } else s += kreis(p, .38 * C, 'url(#loch)', 'stroke="#7a4f22" stroke-width=".25"');
  });
  // Zielbahnen
  for (let k = 0; k < 4; k++) ZIEL(k).forEach(p => { s += kreis(p, .38 * C, armF(k), 'stroke="#5a3a18" stroke-width=".25" opacity=".85"'); s += kreis(p, .2 * C, 'rgba(255,255,255,.35)'); });
  // Mitte: Rosette
  s += `<g transform="translate(50 50)" opacity=".85">${[0, 45, 90, 135].map(r => `<path d="M0 ${-2.3 * C}L${.28 * C} 0L0 ${2.3 * C}L${-.28 * C} 0Z" fill="#b98a3e" transform="rotate(${r})"/>`).join('')}</g>`;
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.innerHTML = s;
}

// ---------- Spielerleisten ----------
function leistenBauen() {
  const tisch = Mh.istTisch();
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  G.pl.forEach(sp => {
    const d = el('div', 'sp'); d.dataset.i = sp.i;
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">0</span>`;
    (tisch && sp.sitz === 'o' ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren(text) {
  G.pl.forEach((sp, i) => {
    const dran = !G.over && i === G.dran;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').textContent = sp.st.filter(r => r >= 64).length + '/4';
    const sm = sp.el.querySelector('small');
    if (dran && sp.cpu != null) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran) sm.textContent = text || (G.wurf == null ? 'würfeln!' : 'Stein wählen');
    else sm.textContent = sp.cpu != null ? 'Computer · ' + STUFEN[sp.cpu].d : 'im Ziel';
  });
}

// ---------- Steine ----------
function steinPos(sp, j) {
  const r = sp.st[j];
  if (r < 0) return pct(HOF(sp.arm)[j]);
  if (r >= 64) return pct(ZIEL(sp.arm)[r - 64]);
  return pct(BAHN[(STARTI(sp.arm) + r) % 64]);
}
function setze(sp, j, p) { const e = sp.els[j], [x, y] = p || steinPos(sp, j); e.style.setProperty('--x', x + '%'); e.style.setProperty('--y', y + '%'); }
function steineBauen() {
  steine.innerHTML = '';
  G.pl.forEach(sp => {
    sp.els = sp.st.map((r, j) => { const e = el('div', 'st'); e.style.setProperty('--f', sp.farbe); steine.appendChild(e); return e; });
    sp.st.forEach((r, j) => setze(sp, j));
  });
}
const idxVon = (sp, r) => (STARTI(sp.arm) + r) % 64;
function besetzer(idx) { for (const sp of G.pl) for (let j = 0; j < 4; j++) if (sp.st[j] >= 0 && sp.st[j] < 64 && idxVon(sp, sp.st[j]) === idx) return {sp, j}; return null; }

// ---------- Regeln ----------
function optionen(sp, d) {
  const out = [];
  for (let j = 0; j < 4; j++) {
    const r = sp.st[j];
    if (r < 0) {
      if (d !== 6) continue;
      const b = besetzer(STARTI(sp.arm));
      if (b && b.sp === sp) continue;
      if (out.some(o => o.raus)) continue; // ein Stein reicht als Auswahl
      out.push({j, raus: true, nach: 0, schlag: b});
      continue;
    }
    const n = r + d; if (n > 67) continue;
    let ok = true;
    for (let s = r + 1; s <= n && ok; s++) {
      if (s <= 63) { const i = idxVon(sp, s), b = besetzer(i); if (b && BANK.has(i)) ok = false; if (s === n && b && b.sp === sp) ok = false; }
      else if (sp.st.some((x, jj) => jj !== j && x === s)) ok = false;
    }
    if (!ok) continue;
    const b = n <= 63 ? besetzer(idxVon(sp, n)) : null;
    out.push({j, nach: n, schlag: b && b.sp !== sp ? b : null});
  }
  return out;
}
function gefahr(sp, idx) {
  if (BANK.has(idx)) return 0;
  let g = 0;
  G.pl.forEach(o => { if (o === sp) return; o.st.forEach(r => { if (r < 0 || r > 63) return; const oi = idxVon(o, r); const dist = (idx - oi + 64) % 64; if (dist >= 1 && dist <= 6) g++; }); });
  return g;
}
function cpuWahl(sp, opts) {
  if (sp.cpu === 0) return opts[Math.floor(Math.random() * opts.length)];
  const wert = o => {
    let w = o.nach * .4;
    if (o.raus) w += 30;
    if (o.schlag) w += 40 + o.schlag.sp.st[o.schlag.j] * .5;
    if (o.nach >= 64) w += 35;
    if (o.nach <= 63) { const i = idxVon(sp, o.nach); if (BANK.has(i)) w += 14; w -= gefahr(sp, i) * (sp.cpu === 2 ? 18 : 8); }
    const alt = sp.st[o.j]; if (alt >= 0 && alt <= 63) w += gefahr(sp, idxVon(sp, alt)) * (sp.cpu === 2 ? 14 : 4);
    return w + Math.random() * (sp.cpu === 2 ? 2 : 10);
  };
  return opts.slice().sort((a, b) => wert(b) - wert(a))[0];
}

// ---------- Ablauf ----------
function starten() {
  const pl = Mh.spielerListe(CFG);
  const freiU = [0, 3, 1, 2], freiO = [2, 1, 3, 0], belegt = new Set();
  const tisch = Mh.istTisch();
  pl.forEach(sp => { const liste = tisch && sp.sitz === 'o' ? freiO : freiU; sp.arm = liste.find(k => !belegt.has(k)); belegt.add(sp.arm); sp.st = [-1, -1, -1, -1]; });
  G = {pl, dran: 0, wurf: null, versuche: 0, opts: [], busy: false, over: false, zuege: 0};
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); layout(); brettZeichnen(); steineBauen(); leistenAktualisieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [200, 420, 640].forEach(t => setTimeout(ton.setzen, t));
  setTimeout(weiter, 900);
}
const dranSp = () => G.pl[G.dran];
function wuerfelZeigen(d) {
  const AUGEN = {1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]};
  const w = wuerfel.querySelector('.w');
  if (!w.children.length) w.innerHTML = '<i></i>'.repeat(9);
  [...w.children].forEach((i, n) => i.classList.toggle('an', !!d && AUGEN[d].includes(n)));
}
function wuerfelBereit() {
  const sp = dranSp();
  wuerfel.style.setProperty('--r', Mh.istTisch() && sp.sitz === 'o' ? '180deg' : '0deg');
  wuerfel.style.setProperty('--wf', sp.farbe); wuerfel.classList.add('farbig');
  wuerfel.classList.toggle('bereit', !G.over && G.wurf == null && sp.cpu == null);
}
function weiter() {
  if (!G || G.over) return;
  leistenAktualisieren(); wuerfelBereit();
  if (dranSp().cpu != null) cpuZug();
}
async function cpuZug() {
  const id = G; await sleep(650); if (G !== id || G.over) return;
  await wuerfeln(true);
}
async function wuerfeln(vonCpu) {
  if (!G || G.busy || G.over || G.wurf != null) return;
  const sp = dranSp(); if (!vonCpu && sp.cpu != null) return;
  G.busy = true; wuerfel.classList.remove('bereit'); wuerfel.classList.add('rollt'); ton.rassel(7);
  const id = G;
  for (let i = 0; i < 6; i++) { wuerfelZeigen(1 + Math.floor(Math.random() * 6)); await sleep(80); }
  if (G !== id) return;
  const d = 1 + Math.floor(Math.random() * 6);
  wuerfel.classList.remove('rollt'); void wuerfel.offsetWidth; wuerfel.classList.add('landet'); wuerfelZeigen(d); ton.klack(1);
  setTimeout(() => wuerfel.classList.remove('landet'), 400);
  G.wurf = d; G.opts = optionen(sp, d);
  await sleep(350); G.busy = false;
  if (!G.opts.length) {
    const nichtsDraussen = sp.st.every(r => r < 0 || r >= 64);
    if (nichtsDraussen && d !== 6 && ++G.versuche < 3) { leistenAktualisieren(`keine 6 · noch ${3 - G.versuche}×`); G.wurf = null; await sleep(700); weiter(); return; }
    leistenAktualisieren(d === 6 ? 'kein Zug · nochmals' : 'kein Zug möglich'); await sleep(1000);
    naechster(d === 6); return;
  }
  if (sp.cpu != null) { await sleep(450); ausfuehren(cpuWahl(sp, G.opts)); return; }
  if (G.opts.length === 1 && G.opts[0].raus) { await sleep(250); ausfuehren(G.opts[0]); return; }
  markieren(); leistenAktualisieren();
}
function markieren() {
  steine.querySelectorAll('.ziel').forEach(z => z.remove());
  G.pl.forEach(sp => sp.els.forEach(e => e.classList.remove('kann')));
  if (!G.wurf || G.busy) return;
  const sp = dranSp();
  G.opts.forEach(o => {
    sp.els[o.j].classList.add('kann');
    const p = o.nach >= 64 ? pct(ZIEL(sp.arm)[o.nach - 64]) : pct(BAHN[idxVon(sp, o.nach)]);
    const z = el('div', 'ziel'); z.style.setProperty('--x', p[0] + '%'); z.style.setProperty('--y', p[1] + '%'); z.dataset.j = o.j; steine.appendChild(z);
  });
}
async function ausfuehren(o) {
  const sp = dranSp(), d = G.wurf;
  G.busy = true; markieren();
  const e = sp.els[o.j];
  if (o.raus) {
    if (o.schlag) heim(o.schlag);
    sp.st[o.j] = 0; e.classList.add('raus'); setze(sp, o.j); ton.setzen();
    await sleep(520); e.classList.remove('raus');
  } else {
    for (let s = sp.st[o.j] + 1; s <= o.nach; s++) {
      sp.st[o.j] = s; e.classList.add('hopp'); setze(sp, o.j); ton.klack(.45);
      await sleep(120); e.classList.remove('hopp'); await sleep(60);
    }
    if (o.schlag) { heim(o.schlag); ton.schlagen(); await sleep(450); }
    else ton.setzen();
    if (o.nach >= 64 && o.nach - (sp.st.filter(r => r >= 64).length) >= 0) { const r = e.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 24); }
  }
  G.zuege++;
  if (sp.st.every(r => r >= 64)) { G.busy = false; G.wurf = null; beenden(sp); return; }
  G.busy = false; naechster(d === 6);
}
function heim(b) {
  const e = b.sp.els[b.j], r = e.getBoundingClientRect();
  T.funken(r.left + r.width / 2, r.top + r.height / 2, 30);
  b.sp.st[b.j] = -1; e.classList.add('raus'); setze(b.sp, b.j);
  setTimeout(() => e.classList.remove('raus'), 600);
}
function naechster(nochmal) {
  G.wurf = null; G.opts = []; markieren();
  if (!nochmal) { G.dran = (G.dran + 1) % G.pl.length; G.versuche = 0; }
  weiter();
}

// ---------- Eingaben ----------
wuerfel.addEventListener('click', () => wuerfeln(false));
brett.addEventListener('pointerdown', e => {
  if (!G || G.busy || G.over || G.wurf == null || dranSp().cpu != null) return;
  if (e.target.closest('#wuerfel')) return;
  const sp = dranSp(), r = brett.getBoundingClientRect();
  let best = null, bd = 1e9;
  G.opts.forEach(o => {
    const p1 = sp.st[o.j] < 0 ? pct(HOF(sp.arm)[o.j]) : steinPos(sp, o.j);
    const p2 = o.nach >= 64 ? pct(ZIEL(sp.arm)[o.nach - 64]) : pct(BAHN[idxVon(sp, o.nach)]);
    [p1, p2].forEach(p => {
      const dx = r.left + p[0] / 100 * r.width - e.clientX, dy = r.top + p[1] / 100 * r.height - e.clientY, dd = Math.hypot(dx, dy);
      if (dd < bd) { bd = dd; best = o; }
    });
  });
  if (best && bd < r.width * C / 100 * 1.1) ausfuehren(best);
  else if (sp.st.some(x => x < 0) && G.opts.some(o => o.raus)) {
    // Antippen irgendwo im eigenen Hof bringt einen Stein heraus
    const [hx, hy] = pct(rot(sp.arm, [-5, 5]));
    if (Math.hypot(r.left + hx / 100 * r.width - e.clientX, r.top + hy / 100 * r.height - e.clientY) < r.width * C / 100 * 2) ausfuehren(G.opts.find(o => o.raus));
  }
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

// ---------- Ende ----------
function beenden(sieger) {
  G.over = true; leistenAktualisieren(); wuerfelBereit(); markieren();
  const fortschritt = sp => sp.st.reduce((a, r) => a + (r < 0 ? 0 : r + 1), 0);
  const rang = G.pl.slice().sort((a, b) => (b === sieger) - (a === sieger) || fortschritt(b) - fortschritt(a));
  G.pl.forEach(sp => {
    if (!sp.p) return; const p = T.profile.hol(sp.p.id); if (!p) return;
    p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.siege = p.siege || {};
    if (sp === sieger) p.siege[SPIEL] = (p.siege[SPIEL] || 0) + 1;
    p.zuletzt = Date.now(); T.profile.aendern(p);
  });
  const liste = `<ol class="rang">${rang.map(s => `<li>${Mh.pa(s)}<b>${esc(s.name)}</b><i>${s.st.filter(r => r >= 64).length}/4</i></li>`).join('')}</ol>`;
  const teil = cls => `<div class="haelfte ${cls}"><h2>${esc(sieger.name)} gewinnt!</h2>${liste}<div class="acts"><button class="brass" data-e="nochmal">Nochmal</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const zwei = Mh.istTisch() && G.pl.some(p => p.sitz === 'o') && G.pl.some(p => p.sitz === 'u');
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben')}<div class="trenn"></div>${teil('unten')}</div>` : `<div class="karte">${teil('')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an');
    if (sieger.cpu == null) ton.sieg(); else ton.remis();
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
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.eile : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__eile = {get G() { return G; }, E, starten, wuerfeln, ausfuehren, optionen};
window.__ready = true;
})();
