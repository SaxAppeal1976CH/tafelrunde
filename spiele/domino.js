// Domino für den Spieletisch: 2–4 Spieler (Mensch oder Computer), Ziehspiel bis 50/100/150 Punkte.
// Passenden Stein antippen; passt er an beide Enden, das gewünschte Ende antippen. Passt keiner, wird automatisch gezogen.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Domino;
const {$, el, esc, ton} = T;
const SPIEL = 'domino';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const STUFEN = R.STUFEN, ST = R.ST;
const ZIELE = [50, 100, 150];
const FARBEN = ['#c88a3c', '#6d8fd0', '#c0504d', '#5d9a62'];

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}], ziel: 100}, T.store.get('tafelrunde.domino.wahl', {}));
if (!ZIELE.includes(E.ziel)) E.ziel = 100;
const merken = () => T.store.set('tafelrunde.domino.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 4, stufen: STUFEN, farben: FARBEN, info: p => `${T.profile.partien(p, SPIEL)} Partien`};

const spiel = $('#spiel'), feld = $('#feld'), matte = $('#matte'), vzahl = $('#vzahl'), meldung = $('#meldung'), rundeK = $('#runde'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;

// ---------- Startkarte ----------
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  start.querySelector('[data-o="ziel"]').innerHTML = ZIELE.map(z => `<button data-z="${z}" class="${E.ziel === z ? 'an' : ''}">${z} Punkte</button>`).join('');
  start.querySelector('.motorinfo').innerHTML = 'Lege Steine mit <b>gleicher Augenzahl</b> an eines der beiden Enden. Passt keiner, ziehst du aus dem Vorrat.<br>' +
    'Wer zuerst alle Steine los ist, bekommt die <b>Augen der anderen</b> als Punkte.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.z) { ton.knopf(); E.ziel = +b.dataset.z; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Steine ----------
const AUG = {0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]};
function gesicht(a, b) {
  const p = (v, oy) => AUG[v].map(([x, y]) => `<circle cx="${22 + x * 28}" cy="${oy + 22 + y * 28}" r="9.5" fill="url(#dAuge)"/><circle cx="${19.5 + x * 28}" cy="${oy + 19 + y * 28}" r="2.4" fill="rgba(255,255,255,.28)"/>`).join('');
  return `<svg viewBox="0 0 100 200" aria-hidden="true"><rect x="2" y="2" width="96" height="196" rx="14" fill="url(#dBein)" stroke="#8d7a55" stroke-width="2.5"/>` +
    `<rect x="6.5" y="6.5" width="87" height="187" rx="10.5" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.5"/>${p(a, 0)}${p(b, 100)}` +
    `<path d="M13 100H87" stroke="#7a6440" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="100" r="6" fill="url(#dStift)" stroke="#5a3a0c" stroke-width="1"/></svg>`;
}
function steinEl(id) { const e = el('div', 'dom zu'); e.dataset.id = id; e.innerHTML = gesicht(ST[id][0], ST[id][1]) + '<div class="rs"></div>'; return e; }

// ---------- Plätze ----------
const istTisch = () => Mh.istTisch();
const seiteVon = p => G.schmal ? (p === G.ichSchmal ? 'u' : 'o') : (istTisch() && G.pl[p].sitz === 'o' ? 'o' : 'u');
const gedreht = p => !G.schmal && seiteVon(p) === 'o';
const blick = p => G && gedreht(p) ? 180 : 0;

function layout() {
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = W < 700 ? Math.max(u, 6) : T.leisteU(u, W, H);
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const pad = Math.max(10, u * 2), lh = ub * 8.6, gap = Math.max(6, u * 1.2);
  const schmal = G ? G.schmal : (!istTisch() && W < 700);
  const sh = T.geteilt() ? Math.max(18, Math.min(60, W / 19, H / 16)) : Math.max(18, Math.min(56, W / (schmal ? 10 : 40), H / 13));
  let zU = 0, zO = 0;
  if (G) G.pl.forEach((sp, p) => { const z = sp.cpu == null ? sh * 2 + gap : sh * .62 * 2 + gap; if (seiteVon(p) === 'o') zO = Math.max(zO, z); else zU = Math.max(zU, z); });
  else zU = sh * 2 + gap;
  const hatO = !!G && G.pl.some((_, p) => seiteVon(p) === 'o');
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: schmal ? '' : 'rotate(180deg)'});
  const hO = hatO ? {y: pad + lh + gap, h: zO} : null, hU = {y: H - pad - lh - gap - zU, h: zU};
  const ay = hO ? hO.y + hO.h + gap : pad, ab = hU.y - gap;
  const A = {x: pad, y: ay, w: W - 2 * pad, h: Math.max(80, ab - ay)};
  const quer = A.w > A.h;
  const vz = quer ? {x: A.x + A.w - sh * 1.5, y: A.y + A.h / 2} : {x: A.x + A.w - sh * 1.4, y: A.y + sh * 1.15};
  const LA = quer ? {x: A.x + sh * .4, y: A.y + sh * .4, w: A.w - sh * 3.4, h: A.h - sh * .8} : {x: A.x + sh * .3, y: A.y + sh * 2.4, w: A.w - sh * .6, h: A.h - sh * 2.7};
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = !L || L.A.w !== A.w || L.A.h !== A.h || L.A.y !== A.y;
  L = {W, H, u, sh, gap, hO, hU, A, LA, vz, quer};
  if (neu) matteZeichnen();
  Object.assign(matte.style, {left: A.x + 'px', top: A.y + 'px', width: A.w + 'px', height: A.h + 'px'});
  if (G) alleSetzen();
}
function matteZeichnen() {
  const A = L.A, d = Math.min(devicePixelRatio || 1, 2);
  matte.width = Math.round(A.w * d); matte.height = Math.round(A.h * d);
  const g = matte.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const r = L.u * 2.2, rnd = T.rng(5);
  g.save(); g.beginPath(); g.roundRect(0, 0, A.w, A.h, r); g.clip();
  g.fillStyle = '#1f4d36'; g.fillRect(0, 0, A.w, A.h);
  for (let k = 0; k < A.w * A.h / 90; k++) {
    g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '150,210,170'},${(.03 + rnd() * .05).toFixed(3)})`;
    g.fillRect(rnd() * A.w, rnd() * A.h, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
  }
  const vg = g.createRadialGradient(A.w * .45, A.h * .4, Math.min(A.w, A.h) * .1, A.w / 2, A.h / 2, Math.max(A.w, A.h) * .7);
  vg.addColorStop(0, 'rgba(170,230,190,.12)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  g.fillStyle = vg; g.fillRect(0, 0, A.w, A.h);
  g.restore();
  // Goldnaht
  const m = L.u * 1.1;
  g.setLineDash([L.u * 1.1, L.u * .7]); g.strokeStyle = 'rgba(226,185,85,.55)'; g.lineWidth = Math.max(1, L.u * .22);
  g.beginPath(); g.roundRect(m, m, A.w - 2 * m, A.h - 2 * m, r * .7); g.stroke(); g.setLineDash([]);
  g.strokeStyle = 'rgba(10,30,18,.8)'; g.lineWidth = 3; g.beginPath(); g.roundRect(1.5, 1.5, A.w - 3, A.h - 3, r); g.stroke();
}

// ---------- Schlange der gelegten Steine (in Halb-Stein-Feldern) ----------
function setzeArm(st, innen, aussen, dbl, vs, Wc) {
  const {x, y, dir} = st;
  dbl = dbl && !st.ecke;   // direkt nach einer Ecke liegt ein Pasch längs, sonst stösst er an den Eckstein
  const passt = dbl ? (dir > 0 ? x <= Wc - 1 : x >= 0) : (dir > 0 ? x + 1 <= Wc - 1 : x - 1 >= 0);
  if (passt) {
    if (dbl) return {r: [x, y - .5, 1, 2], oben: innen, rot: 0, st: {x: x + dir, y, dir}};
    if (dir > 0) return {r: [x, y, 2, 1], oben: innen, rot: -90, st: {x: x + 2, y, dir}};
    return {r: [x - 1, y, 2, 1], oben: innen, rot: 90, st: {x: x - 2, y, dir}};
  }
  if (vs > 0) return {r: [x, y, 1, 2], oben: innen, rot: 0, st: {x, y: y + 2, dir: -dir, ecke: true}};
  return {r: [x, y - 1, 1, 2], oben: innen, rot: 180, st: {x, y: y - 2, dir: -dir, ecke: true}};
}
function linie(s, Wc) {
  const out = [];
  if (s.mitte == null) return {teile: out, sr: null, sl: null, box: [0, -.5, 0, 1.5], Wc};
  const m = s.mitte, dbl = R.pasch(m), cx = Math.floor(Wc / 2), a = ST[m][0];
  out.push(dbl ? {id: m, r: [cx, -.5, 1, 2], oben: a, rot: 0} : {id: m, r: [cx - 1, 0, 2, 1], oben: a, rot: -90});
  let sr = {x: cx + 1, y: 0, dir: 1}, sl = {x: dbl ? cx - 1 : cx - 2, y: 0, dir: -1};
  s.r.forEach(t => { const q = setzeArm(sr, t.innen, t.aussen, R.pasch(t.id), 1, Wc); out.push({id: t.id, r: q.r, oben: q.oben, rot: q.rot}); sr = q.st; });
  s.l.forEach(t => { const q = setzeArm(sl, t.innen, t.aussen, R.pasch(t.id), -1, Wc); out.push({id: t.id, r: q.r, oben: q.oben, rot: q.rot}); sl = q.st; });
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  out.forEach(({r}) => { box[0] = Math.min(box[0], r[0]); box[1] = Math.min(box[1], r[1]); box[2] = Math.max(box[2], r[0] + r[2]); box[3] = Math.max(box[3], r[1] + r[3]); });
  return {teile: out, sr, sl, box, Wc};
}
function linienMass() {
  const LA = L.LA, sMax = L.sh * 1.05;
  const Wc = Math.max(8, Math.min(30, Math.floor(LA.w / sMax) - 2));
  const li = linie(G.s, Wc), bh = li.box[3] - li.box[1];
  const s = Math.min(LA.w / (Wc + 2), LA.h / Math.max(bh + 1, 4), sMax);
  const ox = LA.x + LA.w / 2 - (li.box[0] + li.box[2]) / 2 * s, oy = LA.y + LA.h / 2 - (li.box[1] + li.box[3]) / 2 * s;
  return {li, s, ox, oy};
}

// ---------- alle Steine an ihren Platz ----------
function winkel(id, r) {
  // nächstgelegenen gleichwertigen Winkel wählen, damit Steine nicht unnötig kreiseln
  const alt = G.rot[id]; if (alt == null) return (G.rot[id] = r);
  while (r - alt > 180) r -= 360;
  while (alt - r > 180) r += 360;
  return (G.rot[id] = r);
}
function setze(e, x, y, w, rot) {
  e.style.setProperty('--x', x.toFixed(1) + 'px'); e.style.setProperty('--y', y.toFixed(1) + 'px');
  e.style.setProperty('--w', w.toFixed(1) + 'px'); e.style.setProperty('--r', winkel(+e.dataset.id, rot) + 'deg');
}
// Hände einer Seite als Gruppe nebeneinander (Reihenfolge wie die Namen in der Leiste), mittig, ohne Überlappung
const handB = p => G.pl[p].cpu == null ? L.sh : L.sh * .62;
function handBreite(p, dx) { const k = G.s.hand[p].length; return Math.max(1, k - 1) * dx + handB(p); }
function handMitte(p) {
  const z = seiteVon(p) === 'o' ? L.hO : L.hU, y = z ? z.y + z.h / 2 : L.H / 2;
  const gleiche = G.pl.map((_, q) => q).filter(q => seiteVon(q) === seiteVon(p));
  const xs = q => { const r = G.pl[q].el ? G.pl[q].el.getBoundingClientRect() : null; return r && r.width ? r.left + r.width / 2 : q; };
  gleiche.sort((a, b) => xs(a) - xs(b));
  const luecke = L.sh * .9, platz = (L.W - 40 - luecke * (gleiche.length - 1)) / gleiche.length;
  const dxe = gleiche.map(q => { const k = G.s.hand[q].length, w = handB(q); return Math.min(w * 1.14, (platz - w) / Math.max(1, k - 1)); });
  const br = gleiche.map((q, i) => handBreite(q, dxe[i]));
  let x = L.W / 2 - (br.reduce((a, b) => a + b, 0) + luecke * (gleiche.length - 1)) / 2;
  for (let i = 0; i < gleiche.length; i++) {
    if (gleiche[i] === p) return {x: x + br[i] / 2, y, dx: dxe[i]};
    x += br[i] + luecke;
  }
  return {x: L.W / 2, y, dx: L.sh};
}
const menschen = () => G.pl.filter(p => p.cpu == null).length;
const kannSpielen = () => G && !G.over && !G.busy && !G.pause && G.pl[G.s.dran].cpu == null;
function alleSetzen() {
  if (!G) return;
  const s = G.s, M = linienMass(), sp1 = menschen() === 1;
  feld.querySelectorAll('.ziel').forEach(z => z.remove());
  const da = new Set();
  // gelegte Steine
  M.li.teile.forEach(t => {
    const e = G.els[t.id]; da.add(t.id);
    const x = M.ox + (t.r[0] + t.r[2] / 2) * M.s, y = M.oy + (t.r[1] + t.r[3] / 2) * M.s;
    setze(e, x, y, M.s, t.rot + (t.oben !== ST[t.id][0] ? 180 : 0));
    e.className = 'dom oben' + (G.letzt === t.id ? ' letzt' : '');
  });
  // Hände
  s.hand.forEach((h, p) => {
    const sp = G.pl[p], hm = handMitte(p), w = handB(p);
    const sort = h.slice().sort((a, b) => a - b), k = sort.length;
    const dx = hm.dx, dreh = gedreht(p);
    const offen = G.offen || (sp.cpu == null && (sp1 || p === s.dran) && !G.verdeckt);
    const meinZug = kannSpielen() && p === s.dran;
    sort.forEach((id, j) => {
      const e = G.els[id]; da.add(id);
      const x = hm.x + (j - (k - 1) / 2) * dx * (dreh ? -1 : 1);
      setze(e, x, hm.y, w, dreh ? 180 : 0);
      let c = 'dom' + (offen ? '' : ' zu');
      if (meinZug && offen) c += R.seiten(s, id).length ? ' kann' : ' nicht';
      if (G.sel === id) c += ' wahl';
      if (G.tipp === id) c += ' tipp';
      e.className = c;
    });
  });
  // Vorrat
  const vw = L.sh * .6;
  s.vorrat.forEach((id, j) => {
    const e = G.els[id]; da.add(id);
    setze(e, L.vz.x + (j % 2) * 2 - 1, L.vz.y - j * Math.min(2.2, L.sh * .05) + L.sh * .3, vw, 90);
    e.className = 'dom zu';
    e.style.zIndex = j;
  });
  s.hand.forEach(h => h.forEach(id => { G.els[id].style.zIndex = 30; }));
  M.li.teile.forEach(t => { G.els[t.id].style.zIndex = 20; });
  vzahl.innerHTML = `${s.vorrat.length}<small>VORRAT</small>`;
  Object.assign(vzahl.style, {left: L.vz.x + 'px', top: (L.vz.y + L.sh * 1.15) + 'px'});
  // Ziele für den gewählten Stein
  if (G.sel != null && kannSpielen()) {
    R.seiten(s, G.sel).forEach(seite => {
      if (seite === 'm') return;
      const k = seite === 'l' ? 0 : 1, innen = s.enden[k], aussen = R.anderes(G.sel, innen);
      const q = setzeArm(seite === 'l' ? M.li.sl : M.li.sr, innen, aussen, R.pasch(G.sel), seite === 'l' ? -1 : 1, M.li.Wc);
      const z = el('div', 'ziel'); z.dataset.seite = seite;
      z.style.setProperty('--x', (M.ox + q.r[0] * M.s) + 'px'); z.style.setProperty('--y', (M.oy + q.r[1] * M.s) + 'px');
      z.style.setProperty('--zw', (q.r[2] * M.s) + 'px'); z.style.setProperty('--zh', (q.r[3] * M.s) + 'px'); z.style.setProperty('--s', M.s + 'px');
      feld.appendChild(z);
    });
  }
}

// ---------- Leisten ----------
function leistenBauen() {
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  G.pl.forEach((sp, p) => {
    const d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">0</span>`;
    (seiteVon(p) === 'o' ? lO : lU).appendChild(d);
    sp.el = d;
  });
  [lO, lU].forEach(l => {
    l.classList.toggle('leer', !l.children.length);
    if (l.children.length && !(G.schmal && l === lO)) { const m = el('button', 'menueK', '⋯'); m.dataset.a = 'menue'; l.appendChild(m); }
  });
}
function leistenAktualisieren() {
  G.pl.forEach((sp, p) => {
    const dran = !G.over && !G.pause && G.s.dran === p;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').textContent = G.punkte[p];
    const sm = sp.el.querySelector('small'), k = G.s.hand[p].length;
    if (dran && sp.cpu != null && G.busy) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran) sm.textContent = `am Zug · ${k} Steine`;
    else sm.textContent = sp.cpu != null ? `Computer · ${k} Steine` : `${k} Steine`;
  });
}
function melden(t, klein, ms = 1500, wer) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.toggle('oben', wer != null && blick(wer) === 180);
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG);
  const schmal = !istTisch() && innerWidth < 700;
  G = {pl: liste, punkte: liste.map(() => 0), runde: 0, starter: null, els: [], rot: {}, busy: false, over: false, pause: false, sel: null, tipp: null, letzt: null, offen: false, schmal,
    ichSchmal: Math.max(0, liste.findIndex(p => p.cpu == null))};
  ende.classList.remove('an'); ende.innerHTML = ''; rundeK.classList.remove('an');
  feld.innerHTML = '';
  G.els = ST.map((_, id) => { const e = steinEl(id); feld.appendChild(e); return e; });
  G.s = R.neueRunde(G.pl.length, 0); G.s.vorrat = ST.map((_, i) => i); G.s.hand = G.pl.map(() => []);
  leistenBauen(); layout();
  feld.classList.add('ohne'); alleSetzen(); void feld.offsetWidth; feld.classList.remove('ohne');
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  setTimeout(rundeStarten, 500);
}
async function rundeStarten() {
  if (!G) return;
  const id = G;
  G.runde++; G.offen = false; G.sel = null; G.tipp = null; G.letzt = null; G.pause = false;
  rundeK.classList.remove('an');
  // alles zurück in den Vorrat, dann austeilen
  const leer = R.neueRunde(G.pl.length, 0); leer.hand = G.pl.map(() => []); leer.vorrat = R.mischen(ST.map((_, i) => i)); leer.mitte = null;
  G.s = leer; G.busy = true; alleSetzen(); leistenAktualisieren();
  await sleep(550);
  if (G !== id) return;
  G.s = R.neueRunde(G.pl.length, G.starter);
  G.els.forEach((e, i) => { e.style.transitionDelay = (Math.random() * 260 * TEMPO).toFixed(0) + 'ms'; });
  alleSetzen(); leistenAktualisieren();
  for (let k = 0; k < 5; k++) setTimeout(() => ton.klack(.4 + Math.random() * .3), k * 90 * TEMPO);
  await sleep(800);
  G.els.forEach(e => { e.style.transitionDelay = ''; });
  if (G !== id) return;
  G.busy = false;
  const p = G.s.dran;
  if (G.s.pflicht != null) {
    const [a, b] = ST[G.s.pflicht];
    melden(`Runde ${G.runde}: ${G.pl[p].name} beginnt`, `${R.pasch(G.s.pflicht) ? 'mit dem höchsten Pasch' : 'mit dem höchsten Stein'} ${a}|${b}`, 1900, p);
  } else melden(`Runde ${G.runde}: ${G.pl[p].name} beginnt`, 'Wer zuletzt gewonnen hat, legt zuerst', 1700, p);
  await sleep(900);
  if (G !== id) return;
  weiter();
}
async function weiter() {
  if (!G || G.over) return;
  const s = G.s;
  if (s.fertig) { rundeEnde(); return; }
  const p = s.dran, sp = G.pl[p], id = G;
  leistenAktualisieren(); alleSetzen();
  if (sp.cpu == null) {
    if (R.zuege(s, p).length) return;          // Mensch wählt
    G.busy = true; alleSetzen();
    if (s.vorrat.length) {
      melden('Kein Stein passt', 'Du ziehst aus dem Vorrat', 1300, p);
      await sleep(700);
      while (G === id && !R.zuege(s, p).length && s.vorrat.length) { R.ziehen(s, p); ton.klack(.45); alleSetzen(); leistenAktualisieren(); await sleep(420); }
    }
    if (G !== id) return;
    G.busy = false;
    if (!R.zuege(s, p).length) { await passen(p); return; }
    alleSetzen(); return;
  }
  G.busy = true; leistenAktualisieren();
  await sleep(450);
  if (G !== id) return;
  let m = R.computer(s, p, sp.cpu, TEMPO < 1 ? 40 : 400);
  while (!m && s.vorrat.length) {
    R.ziehen(s, p); ton.klack(.45); alleSetzen(); leistenAktualisieren();
    await sleep(380);
    if (G !== id) return;
    m = R.computer(s, p, sp.cpu, TEMPO < 1 ? 40 : 400);
  }
  G.busy = false;
  if (!m) { await passen(p); return; }
  await legen(p, m.id, m.seite);
}
async function passen(p) {
  const id = G;
  G.busy = true;
  melden(`${G.pl[p].name} passt`, 'Kein Stein passt, der Vorrat ist leer', 1300, p);
  ton.fehler();
  await sleep(1100);
  if (G !== id) return;
  R.passen(G.s, p);
  G.busy = false;
  weiter();
}
async function legen(p, sid, seite) {
  const id = G, s = G.s;
  // gleiche Enden: an den kürzeren Arm legen
  if (seite !== 'm' && s.enden[0] === s.enden[1]) seite = s.l.length <= s.r.length ? 'l' : 'r';
  G.busy = true; G.sel = null; G.tipp = null;
  R.legen(s, p, sid, seite);
  G.letzt = sid;
  alleSetzen(); leistenAktualisieren();
  ton.setzen();
  await sleep(520);
  if (G !== id) return;
  if (R.pasch(sid)) ton.klack(.6);
  G.busy = false;
  weiter();
}
// Eingabe
feld.addEventListener('click', ev => {
  if (!kannSpielen()) return;
  const z = ev.target.closest('.ziel');
  if (z && G.sel != null) { legen(G.s.dran, G.sel, z.dataset.seite); return; }
  const d = ev.target.closest('.dom'); if (!d) return;
  const sid = +d.dataset.id, p = G.s.dran;
  if (!G.s.hand[p].includes(sid)) {
    if (G.pl.some((_, q) => q !== p && G.s.hand[q].includes(sid))) { ton.fehler(); melden(`${G.pl[p].name} ist am Zug`, '', 1100, p); }
    return;
  }
  const sei = R.seiten(G.s, sid);
  if (!sei.length) {
    ton.fehler();
    if (G.s.pflicht != null) { const [a, b] = ST[G.s.pflicht]; melden(`Beginne mit ${a}|${b}`, 'Der höchste Stein eröffnet die erste Runde', 1500, p); }
    else melden('Dieser Stein passt nicht', `An den Enden liegen ${G.s.enden[0]} und ${G.s.enden[1]}`, 1500, p);
    return;
  }
  if (sei.length === 1) { legen(p, sid, sei[0]); return; }
  ton.klack(.35);
  G.sel = G.sel === sid ? null : sid; G.tipp = null; alleSetzen();
  if (G.sel != null) melden('An welches Ende?', 'Tippe auf den hellen Platz', 1200, p);
});
spiel.addEventListener('click', ev => {
  if (G && G.sel != null && !ev.target.closest('.dom,.ziel,.pmenue,.leiste')) { G.sel = null; alleSetzen(); }
});

// ---------- Rundenende ----------
async function rundeEnde() {
  const id = G, s = G.s, w = R.wertung(s);
  G.pause = true; G.offen = true; G.sel = null; G.tipp = null;
  alleSetzen(); leistenAktualisieren();
  if (w.sieger != null) G.punkte[w.sieger] += w.punkte;
  G.starter = w.sieger;
  if (w.sieger != null && G.pl[w.sieger].cpu == null) ton.sieg(); else ton.remis();
  leistenAktualisieren();
  await sleep(900);
  if (G !== id) return;
  const nm = p => esc(G.pl[p].name);
  const titel = s.fertig.grund === 'domino' ? `${nm(w.sieger)} legt den letzten Stein!` : 'Nichts geht mehr';
  const text = s.fertig.grund === 'domino' ? `Die Augen der anderen zählen für ${nm(w.sieger)}.` :
    w.sieger != null ? `Blockiert – ${nm(w.sieger)} hat die wenigsten Augen.` : 'Blockiert – gleich wenig Augen, keine Punkte.';
  const zeilen = G.pl.map((sp, p) => `<tr class="${p === w.sieger ? 'sieger' : ''}"><td>${nm(p)}</td><td>${w.augen[p]}</td><td class="plus">${p === w.sieger ? '+' + w.punkte : ''}</td><td>${G.punkte[p]}</td></tr>`).join('');
  const fertig = Math.max(...G.punkte) >= E.ziel;
  rundeK.innerHTML = `<h3>${titel}</h3><p>${text}</p><table><tr><th>Runde ${G.runde}</th><th>Augen</th><th></th><th>Total</th></tr>${zeilen}</table>` +
    `<button class="brass" data-r="weiter">${fertig ? 'Zum Ergebnis' : 'Nächste Runde'}</button>`;
  rundeK.style.top = (L.A.y + L.A.h * (L.quer ? .8 : .84)) + 'px';
  rundeK.classList.add('an');
  if (!menschen() && !window.__domino.halt) { await sleep(1800); if (G === id && rundeK.classList.contains('an')) rundeWeiter(); }
}
function rundeWeiter() {
  if (!G) return;
  ton.knopf(); rundeK.classList.remove('an');
  if (Math.max(...G.punkte) >= E.ziel) beenden(); else rundeStarten();
}
rundeK.addEventListener('click', e => { if (e.target.closest('button[data-r="weiter"]')) rundeWeiter(); });

// ---------- Menü in den Leisten ----------
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO && !G.schmal;
  m.innerHTML = (G.over ? '' : '<button data-m="tipp">Tipp</button>') +
    '<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove();
    const a = x.dataset.m;
    if (a === 'neu') zurAuswahl();
    else if (a === 'sammlung') T.zurSammlung();
    else if (a === 'tipp' && kannSpielen()) {
      const t = R.computer(G.s, G.s.dran, 2, 400);
      if (t) { G.tipp = t.id; G.sel = null; ton.tipp(); alleSetzen(); }
    }
  });
}));

// ---------- Ende ----------
function beenden() {
  if (!G || G.over) return;
  G.over = true; G.busy = false; G.pause = false;
  const max = Math.max(...G.punkte), sieger = G.pl.filter((_, p) => G.punkte[p] === max);
  G.pl.forEach(sp => {
    if (!sp.p) return; const p = T.profile.hol(sp.p.id); if (!p) return;
    p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.siege = p.siege || {};
    if (sieger.length === 1 && sieger[0] === sp) p.siege[SPIEL] = (p.siege[SPIEL] || 0) + 1;
    p.zuletzt = Date.now(); T.profile.aendern(p);
  });
  leistenAktualisieren();
  G.res = {punkte: G.punkte.slice(), sieger: sieger.length === 1 ? G.pl.indexOf(sieger[0]) : null, runden: G.runde};
  const rang = G.pl.map((sp, p) => ({sp, p})).sort((a, b) => G.punkte[b.p] - G.punkte[a.p]);
  const liste = `<ol class="rang">${rang.map(({sp, p}) => `<li>${Mh.pa(sp)}<b>${esc(sp.name)}</b><i>${G.punkte[p]}</i></li>`).join('')}</ol>`;
  const titel = sieger.length === 1 ? `${esc(sieger[0].name)} gewinnt!` : 'Unentschieden';
  const teil = cls => `<div class="haelfte ${cls}"><h2>${titel}</h2><div class="ziel2">Spiel bis ${E.ziel} Punkte · ${G.runde} Runden</div>${liste}<div class="acts"><button class="brass" data-e="nochmal">Nochmal</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const zwei = istTisch() && !G.schmal && G.pl.some((p, i) => p.cpu == null && seiteVon(i) === 'o') && G.pl.some((p, i) => p.cpu == null && seiteVon(i) === 'u');
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben')}<div class="trenn"></div>${teil('unten')}</div>` : `<div class="karte">${teil('')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    if (!G || !G.over) return;
    ende.classList.add('an');
    if (sieger.length === 1 && sieger[0].cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, 500);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'nochmal') { spiel.classList.remove('an'); setTimeout(starten, 350); }
  else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  G = null; spiel.classList.remove('an'); ende.classList.remove('an'); rundeK.classList.remove('an');
  feld.innerHTML = '';
  start.hidden = false; startZeichnen(); layout();
  requestAnimationFrame(() => start.classList.remove('weg'));
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.domino || '' : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
window.__domino = {get G() { return G; }, E, R, starten, legen, rundeWeiter, get L() { return L; }, linienMass: () => linienMass()};
window.__ready = true;
})();
