// Leiterspiel für den Spieletisch: 2–6 Spieler (Mensch oder Computer). Würfeln, ziehen, Leitern hinauf, Rutschen hinunter.
// Würfel antippen genügt – die Figur zieht von selbst. Wer zuerst das letzte Feld erreicht, gewinnt.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Leiter;
const {$, el, esc, ton} = T;
const SPIEL = 'leiter';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1; // nur für Tests
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const FARBEN = ['#d8473d', '#2f7fd0', '#e3b52c', '#3d9a5b', '#8e5bc4', '#e07b2a'];
const STUFEN = [{n: 'Computer', d: 'würfelt selbst'}];
const RFARBEN = [['#b8322a', '#e0675a'], ['#1d7a74', '#4fb3a9'], ['#c07f17', '#efb94f'], ['#2b5ea6', '#6a9be0'], ['#7a3c96', '#b07cd0']];
const FR = .45; // Rahmenbreite in Feldern

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 0, sitz: 'o'}], brett: 100, genau: true}, T.store.get('tafelrunde.leiter.wahl', {}));
if (!R.BRETTER[E.brett]) E.brett = 100;
E.genau = E.genau !== false;
E.spieler.forEach(s => { if (s.typ === 'c') s.stufe = 0; });
const merken = () => T.store.set('tafelrunde.leiter.wahl', E);
const CFG = {spiel: SPIEL, E, merken, min: 2, max: 6, stufen: STUFEN, farben: FARBEN, info: p => `${T.profile.partien(p, SPIEL)} Partien`};

const spiel = $('#spiel'), brett = $('#brett'), holz = $('#holz'), svg = $('#felder'), figuren = $('#figuren'), wuerfel = $('#wuerfel'), meldung = $('#meldung'),
  lO = $('#lO'), lU = $('#lU'), ende = $('#ende'), start = $('#start');
let G = null, L = null;
const TEX = {};
const API = {wuerfe: []};

// ---------- Startkarte ----------
function startZeichnen() {
  E.spieler.forEach(s => { if (s.typ === 'c') s.stufe = 0; });
  Mh.zeichnen(CFG, start, startZeichnen);
  Mh.infos(start, (s, i) => { if (E.spieler[i] && E.spieler[i].typ === 'c') s.textContent = 'Computer · würfelt selbst'; });
  start.querySelector('[data-o="brett"]').innerHTML = [50, 100].map(n => `<button data-b="${n}" class="${E.brett === n ? 'an' : ''}">${R.BRETTER[n].name} · ${n} Felder</button>`).join('');
  start.querySelector('[data-o="genau"]').innerHTML = `<button data-g="1" class="${E.genau ? 'an' : ''}">Genau treffen</button><button data-g="0" class="${E.genau ? '' : 'an'}">Drüber reicht</button>`;
  start.querySelector('.motorinfo').innerHTML = 'Würfel antippen, die Figur zieht von selbst. Unten an einer <b>Leiter</b> geht es hinauf, oben an einer <b>Rutsche</b> hinunter.<br>' +
    `Wer zuerst Feld ${E.brett} erreicht, gewinnt.` + (E.genau ? ' Wer zu viel würfelt, prallt zurück.' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.b) { ton.knopf(); E.brett = +b.dataset.b; merken(); startZeichnen(); return; }
  if (b.dataset.g) { ton.knopf(); E.genau = b.dataset.g === '1'; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Plätze ----------
const istTisch = () => Mh.istTisch();
const seiteVon = p => G.schmal ? (p === G.ichSchmal ? 'u' : 'o') : (istTisch() && G.pl[p].sitz === 'o' ? 'o' : 'u');
const blick = p => G && !G.schmal && seiteVon(p) === 'o' ? 180 : 0;

// ---------- Geometrie (Einheiten = Felder, 0/0 = obere linke Ecke des Spielfelds) ----------
const B = () => G ? G.b : R.BRETTER[E.brett];
function mitte(n) { const b = B(), {r, c} = R.rc(n); return [c + .5, b.reihen - 1 - r + .5]; }
const px = ([x, y]) => [(FR + x) * L.z, (FR + y) * L.z];
function kurve(a, z, i) {
  const A = mitte(a), Z = mitte(z), dx = Z[0] - A[0], dy = Z[1] - A[1], len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len, s = (i % 2 ? 1 : -1) * Math.min(.85, len * .24);
  return [A, [A[0] + dx * .25 + nx * s, A[1] + dy * .25 + ny * s], [A[0] + dx * .75 - nx * s, A[1] + dy * .75 - ny * s], Z];
}
function aufKurve(k, t) {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * k[0][0] + b * k[1][0] + c * k[2][0] + d * k[3][0], a * k[0][1] + b * k[1][1] + c * k[2][1] + d * k[3][1]];
}

function layout() {
  const W = innerWidth, H = innerHeight;
  const u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const ub = W < 700 ? Math.max(u, 6) : T.leisteU(u, W, H);
  [lO, lU].forEach(l => l.style.setProperty('--u', ub + 'px'));
  const pad = Math.max(10, u * 2), lh = ub * 8.6, gap = Math.max(6, u * 1.2);
  const schmal = G ? G.schmal : (!istTisch() && W < 700);
  const hatO = !!G && G.pl.some((_, p) => seiteVon(p) === 'o');
  Object.assign(lU.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: (H - pad - lh) + 'px', height: lh + 'px', transform: ''});
  Object.assign(lO.style, {left: pad + 'px', width: (W - 2 * pad) + 'px', top: pad + 'px', height: lh + 'px', transform: schmal ? '' : 'rotate(180deg)'});
  const ay = hatO ? pad + lh + gap : pad, ab = H - pad - lh - gap;
  const A = {x: pad, y: ay, w: W - 2 * pad, h: Math.max(80, ab - ay)};
  const b = B(), bwE = 10 + 2 * FR, bhE = b.reihen + 2 * FR;
  const quer = A.w > A.h * 1.1, beide = T.geteilt() && A.h > A.w * 1.4; // beide: Würfelplatz an jedem Ende
  let z, bx, by;
  if (quer) {
    z = Math.min(A.h / bhE, A.w / (bwE + 4.6));
    bx = A.x + (A.w - z * bwE) / 2; by = A.y + (A.h - z * bhE) / 2;
  } else {
    const rand = beide ? 5.6 : 3.2;
    z = Math.min(A.w / bwE, A.h / (bhE + rand));
    bx = A.x + (A.w - z * bwE) / 2; by = A.y + (A.h - z * bhE - (beide ? 0 : z * rand)) / 2;
  }
  const bw = z * bwE, bh = z * bhE;
  const ws = Math.max(56, Math.min(120, z * (quer ? 1.35 : 1.9)));
  const neu = !L || L.z !== z || L.reihen !== b.reihen;
  L = {W, H, u, beide, z, bx, by, bw, bh, ws, quer, A, reihen: b.reihen};
  Object.assign(brett.style, {left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px'});
  brett.style.setProperty('--z', z + 'px');
  wuerfel.style.setProperty('--ws', ws + 'px');
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  if (neu) brettZeichnen();
  if (G) { setzeFiguren(); wuerfelPlatz(); }
}
function wuerfelPlatz() {
  if (!G) return;
  const p = G.dran, o = seiteVon(p) === 'o' && !G.schmal;
  let x, y;
  if (L.quer) {
    const rechts = L.bx + L.bw, frei = L.A.x + L.A.w - rechts;
    x = rechts + Math.max(L.ws * .9, Math.min(frei / 2, L.ws * 1.8));
    y = L.by + L.bh * (o ? .22 : .78);
  } else {
    x = L.A.x + L.A.w / 2;
    y = L.beide && o ? L.A.y + (L.by - L.A.y) / 2 + L.ws * .15 : L.by + L.bh + (L.A.y + L.A.h - L.by - L.bh) / 2 - L.ws * .15;
  }
  Object.assign(wuerfel.style, {left: x + 'px', top: y + 'px'});
  wuerfel.style.setProperty('--r', o ? '180deg' : '0deg');
}

// ---------- Brett zeichnen ----------
function brettZeichnen() {
  const b = B(), z = L.z, d = Math.min(devicePixelRatio || 1, 2), bw = L.bw, bh = L.bh, n = b.reihen;
  holz.width = Math.round(bw * d); holz.height = Math.round(bh * d);
  const g = holz.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const fw = 10 * z, fh = n * z, o = FR * z;
  const key = Math.round(bw) + 'x' + Math.round(bh);
  if (TEX.key !== key) {
    TEX.key = key;
    TEX.rahmen = T.holz(Math.round(bw), Math.round(bh), {seed: 31, base: '#3b2414', dark: '14,6,2', light: '140,90,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.feld = T.holz(Math.round(fw), Math.round(fh), {seed: 57, base: '#d2ab72', dark: '120,76,36', light: '252,230,188', fx: 1, fy: 2.6, amp: .04, amp2: .012, wv: 1, bands: 34, fib: 1, pores: .001});
  }
  g.clearRect(0, 0, bw, bh);
  g.save(); g.beginPath(); g.roundRect(0, 0, bw, bh, z * .3); g.clip();
  g.drawImage(TEX.rahmen, 0, 0, bw, bh);
  const kante = g.createLinearGradient(0, 0, bw, bh);
  kante.addColorStop(0, 'rgba(255,220,170,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, bw, bh);
  g.restore();
  g.drawImage(TEX.feld, o, o, fw, fh);
  // Schachbrett-Tönung, Start und Ziel
  for (let k = 1; k <= b.n; k++) {
    const [cx, cy] = mitte(k), x = o + (cx - .5) * z, y = o + (cy - .5) * z;
    const {r, c} = R.rc(k);
    if ((r + c) % 2) { g.fillStyle = 'rgba(110,62,20,.16)'; g.fillRect(x, y, z, z); }
    if (k === 1) { g.fillStyle = 'rgba(70,140,70,.28)'; g.fillRect(x, y, z, z); }
    if (k === b.n) {
      const gr = g.createRadialGradient(x + z * .4, y + z * .35, z * .05, x + z / 2, y + z / 2, z * .7);
      gr.addColorStop(0, 'rgba(255,240,170,.95)'); gr.addColorStop(.6, 'rgba(226,180,70,.85)'); gr.addColorStop(1, 'rgba(150,100,25,.85)');
      g.fillStyle = gr; g.fillRect(x, y, z, z);
    }
  }
  const vg = g.createRadialGradient(o + fw * .42, o + fh * .38, Math.min(fw, fh) * .1, o + fw / 2, o + fh / 2, Math.max(fw, fh) * .7);
  vg.addColorStop(0, 'rgba(255,240,200,.1)'); vg.addColorStop(1, 'rgba(60,25,5,.25)');
  g.fillStyle = vg; g.fillRect(o, o, fw, fh);
  // eingebrannte Linien
  g.strokeStyle = 'rgba(55,25,8,.5)'; g.lineWidth = Math.max(1, z * .022);
  g.beginPath();
  for (let i = 0; i <= 10; i++) { g.moveTo(o + i * z, o); g.lineTo(o + i * z, o + fh); }
  for (let i = 0; i <= n; i++) { g.moveTo(o, o + i * z); g.lineTo(o + fw, o + i * z); }
  g.stroke();
  g.strokeStyle = 'rgba(230,190,110,.55)'; g.lineWidth = Math.max(1, z * .03); g.strokeRect(o - z * .06, o - z * .06, fw + z * .12, fh + z * .12);
  // Zahlen (eingebrannt)
  g.textBaseline = 'top'; g.textAlign = 'left';
  for (let k = 1; k <= b.n; k++) {
    const [cx, cy] = mitte(k), x = o + (cx - .5) * z, y = o + (cy - .5) * z;
    g.font = `600 ${Math.round(z * .24)}px Jost, "Segoe UI", sans-serif`;
    g.fillStyle = 'rgba(255,240,210,.35)'; g.fillText(String(k), x + z * .09, y + z * .08 + 1);
    g.fillStyle = k === b.n ? 'rgba(90,50,5,.9)' : 'rgba(70,35,10,.78)'; g.fillText(String(k), x + z * .09, y + z * .08);
  }
  // Start- und Zielschrift
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `700 ${Math.round(z * .17)}px Cinzel, serif`;
  { const [cx, cy] = mitte(1); g.fillStyle = 'rgba(30,70,30,.85)'; g.fillText('START', o + cx * z, o + (cy + .42) * z); }
  { const [cx, cy] = mitte(b.n); g.fillStyle = 'rgba(90,50,5,.9)'; g.fillText('ZIEL', o + cx * z, o + (cy + .42) * z);
    stern(g, o + cx * z, o + (cy - .02) * z, z * .2); }
  svgZeichnen();
}
function stern(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = 'rgba(255,248,215,.9)'; g.fill(); g.strokeStyle = 'rgba(120,70,10,.8)'; g.lineWidth = Math.max(1, r * .1); g.stroke();
}
function svgZeichnen() {
  const b = B(), n = b.reihen;
  svg.setAttribute('viewBox', `${-FR} ${-FR} ${10 + 2 * FR} ${n + 2 * FR}`);
  let s = `<defs><filter id="lsch" filterUnits="userSpaceOnUse" x="-1" y="-1" width="12" height="${n + 2}"><feGaussianBlur stdDeviation=".05"/></filter>` +
    '<linearGradient id="holm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e3615"/><stop offset=".45" stop-color="#c88d4c"/><stop offset="1" stop-color="#6e4019"/></linearGradient></defs>';
  // Rutschen
  Object.entries(b.rutschen).forEach(([a, zz], i) => {
    const k = kurve(+a, zz, i), d = `M${k[0]}C${k[1]} ${k[2]} ${k[3]}`, [dunkel, hell] = RFARBEN[i % RFARBEN.length];
    s += `<g class="rutsche" data-von="${a}">`;
    s += `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".38" stroke-width=".5" stroke-linecap="round" transform="translate(.06 .1)" filter="url(#lsch)"/>`;
    s += `<path d="${d}" fill="none" stroke="${dunkel}" stroke-width=".46" stroke-linecap="round"/>`;
    s += `<path d="${d}" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".36" stroke-linecap="round"/>`;
    s += `<path d="${d}" fill="none" stroke="${hell}" stroke-width=".3" stroke-linecap="round"/>`;
    s += `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".05" stroke-linecap="round" transform="translate(-.05 -.05)"/>`;
    s += `<circle cx="${k[0][0]}" cy="${k[0][1]}" r=".28" fill="none" stroke="${dunkel}" stroke-width=".07"/><circle cx="${k[0][0]}" cy="${k[0][1]}" r=".28" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".02"/>`;
    s += '</g>';
  });
  // Leitern
  Object.entries(b.leitern).forEach(([a, zz]) => {
    const A = mitte(+a), Z = mitte(zz), dx = Z[0] - A[0], dy = Z[1] - A[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy * .17, ny = ux * .17;
    const ax = A[0] - ux * .12, ay = A[1] - uy * .12, zx = Z[0] + ux * .12, zy = Z[1] + uy * .12;
    let sp = '', sh = '';
    for (let t = .22; t < len + .1; t += .3) {
      const x = ax + ux * t, y = ay + uy * t;
      sp += `<line x1="${x - nx}" y1="${y - ny}" x2="${x + nx}" y2="${y + ny}" stroke="#7e4f22" stroke-width=".065" stroke-linecap="round"/><line x1="${x - nx * .9}" y1="${y - ny * .9 - .012}" x2="${x + nx * .9}" y2="${y + ny * .9 - .012}" stroke="#d9a464" stroke-width=".022" stroke-linecap="round"/>`;
      sh += `<line x1="${x - nx}" y1="${y - ny}" x2="${x + nx}" y2="${y + ny}" stroke-width=".07"/>`;
    }
    const holm = (f) => `<line x1="${ax + nx * f}" y1="${ay + ny * f}" x2="${zx + nx * f}" y2="${zy + ny * f}"`;
    s += `<g class="leiter" data-von="${a}"><g stroke="#000" stroke-opacity=".4" stroke-linecap="round" transform="translate(.07 .11)" filter="url(#lsch)">${holm(1)} stroke-width=".1"/>${holm(-1)} stroke-width=".1"/>${sh}</g>`;
    s += sp;
    [1, -1].forEach(f => { s += `${holm(f)} stroke="#5a3313" stroke-width=".1" stroke-linecap="round"/>${holm(f)} stroke="#b97a3c" stroke-width=".06" stroke-linecap="round"/>${holm(f * 1.12)} stroke="#f0c48a" stroke-opacity=".7" stroke-width=".018" stroke-linecap="round"/>`; });
    s += '</g>';
  });
  svg.innerHTML = s;
}

// ---------- Figuren ----------
const FIG = '<svg viewBox="0 0 40 56" aria-hidden="true"><ellipse class="ring" cx="20" cy="51" rx="17" ry="5.5" fill="none" stroke="#fff3c4" stroke-width="2.2"/>' +
  '<ellipse cx="20" cy="51" rx="13" ry="4" fill="#000" fill-opacity=".38"/>' +
  '<path d="M7 50Q7 44.5 12.5 43L16 30Q11 27.5 12.5 22.5A8.6 8.6 0 1 1 27.5 22.5Q29 27.5 24 30L27.5 43Q33 44.5 33 50Q20 54.5 7 50Z" style="fill:var(--f)" stroke="rgba(0,0,0,.55)" stroke-width="1"/>' +
  '<path d="M7 50Q7 44.5 12.5 43L16 30Q11 27.5 12.5 22.5A8.6 8.6 0 1 1 27.5 22.5Q29 27.5 24 30L27.5 43Q33 44.5 33 50Q20 54.5 7 50Z" fill="url(#fGlanz)"/>' +
  '<circle cx="20" cy="16" r="8.2" fill="url(#fKopf)"/><path d="M11.5 29.5Q20 32.5 28.5 29.5" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/></svg>';
const VERSATZ = {1: [[0, 0]], 2: [[-.2, .04], [.2, .04]], 3: [[-.22, .12], [.22, .12], [0, -.1]], 4: [[-.2, -.08], [.2, -.08], [-.2, .16], [.2, .16]],
  5: [[-.26, -.08], [0, -.08], [.26, -.08], [-.13, .16], [.13, .16]], 6: [[-.26, -.08], [0, -.08], [.26, -.08], [-.26, .16], [0, .16], [.26, .16]]};
function figurenBauen() {
  figuren.innerHTML = '';
  G.pl.forEach(sp => { const e = el('div', 'fig'); e.style.setProperty('--f', sp.farbe); e.innerHTML = FIG; figuren.appendChild(e); sp.fig = e; });
}
function setzeFiguren(ohne) {
  const gruppen = {};
  G.pl.forEach((sp, p) => { if (ohne === p) return; (gruppen[G.pos[p]] = gruppen[G.pos[p]] || []).push(p); });
  Object.entries(gruppen).forEach(([f, liste]) => {
    const [cx, cy] = mitte(+f), v = VERSATZ[liste.length];
    liste.forEach((p, i) => {
      const k = liste.length > 2 ? .78 : liste.length > 1 ? .9 : 1;
      platz(p, [cx + v[i][0], cy + .3 + v[i][1]], k);
    });
  });
  G.pl.forEach((sp, p) => sp.fig.classList.toggle('dran', !G.over && p === G.dran));
}
function platz(p, pt, k = 1) {
  const e = G.pl[p].fig, [x, y] = px(pt);
  e.style.setProperty('--x', x + 'px'); e.style.setProperty('--y', y + 'px'); e.style.setProperty('--k', k);
  e.style.zIndex = Math.round(pt[1] * 20) + (p === G.dran ? 5 : 0);
}

// ---------- Leisten ----------
function leistenBauen() {
  [lO, lU].forEach(l => { l.innerHTML = ''; });
  G.pl.forEach((sp, p) => {
    const d = el('div', 'sp');
    d.innerHTML = `${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt">1</span>`;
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
    const dran = !G.over && G.dran === p;
    sp.el.classList.toggle('dran', dran);
    sp.el.querySelector('.pkt').textContent = G.pos[p];
    const sm = sp.el.querySelector('small'), st = G.stat[p];
    const zahl = `${st.l} ${st.l === 1 ? 'Leiter' : 'Leitern'} · ${st.r} ${st.r === 1 ? 'Rutsche' : 'Rutschen'}`;
    if (dran && sp.cpu != null) sm.innerHTML = '<span class="denkt"><span></span><span></span><span></span></span>';
    else if (dran && !G.busy) sm.textContent = 'am Zug · würfeln!';
    else sm.textContent = (sp.cpu != null ? 'Computer · ' : '') + zahl;
  });
}
function melden(t, klein, ms = 1400, wer, art) {
  meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : '');
  meldung.classList.toggle('oben', wer != null && blick(wer) === 180);
  meldung.classList.toggle('hoch', art === 'hoch'); meldung.classList.toggle('runter', art === 'runter');
  meldung.classList.add('an');
  clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms * TEMPO);
}

// ---------- Ablauf ----------
function starten() {
  const liste = Mh.spielerListe(CFG);
  const schmal = !istTisch() && innerWidth < 700;
  G = {pl: liste, b: R.BRETTER[E.brett], genau: E.genau, pos: liste.map(() => 1), stat: liste.map(() => ({l: 0, r: 0})), dran: 0, busy: false, over: false, wuerfe: 0, schmal,
    ichSchmal: Math.max(0, liste.findIndex(p => p.cpu == null))};
  ende.classList.remove('an'); ende.innerHTML = '';
  leistenBauen(); figurenBauen(); L = null; layout(); setzeFiguren(); leistenAktualisieren(); wuerfelZeigen(1 + Math.floor(Math.random() * 6));
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [200, 380, 560].forEach(t => setTimeout(ton.setzen, t * TEMPO));
  setTimeout(weiter, 800 * TEMPO);
}
function wuerfelZeigen(d) {
  const AUGEN = {1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]};
  const w = wuerfel.querySelector('.w');
  if (!w.children.length) w.innerHTML = '<i></i>'.repeat(9);
  [...w.children].forEach((i, n) => i.classList.toggle('an', !!d && AUGEN[d].includes(n)));
}
function wuerfelBereit() {
  const sp = G.pl[G.dran];
  wuerfel.style.setProperty('--wf', sp.farbe); wuerfel.classList.add('farbig');
  wuerfel.dataset.hinweis = 'antippen';
  wuerfel.classList.toggle('bereit', !G.over && !G.busy && sp.cpu == null);
  wuerfelPlatz();
}
function weiter() {
  if (!G || G.over) return;
  setzeFiguren(); leistenAktualisieren(); wuerfelBereit();
  if (G.pl[G.dran].cpu != null) cpuZug();
}
async function cpuZug() {
  const id = G; await sleep(700); if (G !== id || G.over) return;
  await wuerfeln(true);
}
async function wuerfeln(vonCpu) {
  if (!G || G.busy || G.over) return;
  const p = G.dran, sp = G.pl[p]; if (!vonCpu && sp.cpu != null) return;
  const id = G;
  G.busy = true; wuerfel.classList.remove('bereit'); wuerfel.classList.add('rollt'); ton.rassel(7); leistenAktualisieren();
  for (let i = 0; i < 6; i++) { wuerfelZeigen(1 + Math.floor(Math.random() * 6)); await sleep(75); }
  if (G !== id) return;
  const d = API.wuerfe.length ? API.wuerfe.shift() : 1 + Math.floor(Math.random() * 6);
  wuerfel.classList.remove('rollt'); void wuerfel.offsetWidth; wuerfel.classList.add('landet'); wuerfelZeigen(d); ton.klack(1);
  setTimeout(() => wuerfel.classList.remove('landet'), 400);
  G.wuerfe++; G.letzterWurf = d;
  await sleep(380); if (G !== id) return;
  await ziehen(p, d);
}
async function ziehen(p, d) {
  const id = G, z = R.zug(G.b, G.pos[p], d, G.genau), fig = G.pl[p].fig, rest = G.b.n - G.pos[p];
  for (const f of z.weg) {
    G.pos[p] = f; fig.classList.add('hopp'); setzeFiguren(); ton.klack(.45);
    await sleep(120); fig.classList.remove('hopp'); await sleep(45);
    if (G !== id) return;
  }
  leistenAktualisieren();
  if (z.prall) { melden('Zurückgeprallt', `Nur mit genau ${rest} ins Ziel`, 1300, p); await sleep(500); }
  if (z.sprung) {
    await sleep(200); if (G !== id) return;
    const {von, nach} = z.sprung;
    if (z.sprung.art === 'leiter') {
      G.stat[p].l++;
      melden(`Leiter! ${von} → ${nach}`, G.pl[p].name + ' klettert hinauf', 1500, p, 'hoch');
      [523, 587, 659, 784, 880].forEach((f, i) => setTimeout(() => ton.note(f, .25, .07), i * 150 * TEMPO));
      fig.classList.add('klettert'); fig.style.zIndex = 400;
      const [cx, cy] = mitte(nach); platz(p, [cx, cy + .3]); fig.style.zIndex = 400;
      await sleep(900); fig.classList.remove('klettert');
    } else {
      G.stat[p].r++;
      melden(`Rutsche! ${von} → ${nach}`, G.pl[p].name + ' rutscht hinunter', 1500, p, 'runter');
      ton.wisch(); [784, 659, 523, 440].forEach((f, i) => setTimeout(() => ton.note(f, .2, .05), i * 170 * TEMPO));
      const idx = Object.keys(G.b.rutschen).indexOf(String(von)), k = kurve(von, nach, idx);
      fig.classList.add('rutscht');
      for (let i = 1; i <= 22; i++) {
        const [x, y] = aufKurve(k, i / 22); platz(p, [x, y + .3]); fig.style.zIndex = 400;
        await sleep(42); if (G !== id) return;
      }
      fig.classList.remove('rutscht');
    }
    if (G !== id) return;
    G.pos[p] = nach;
  }
  setzeFiguren(); ton.setzen(); leistenAktualisieren();
  if (G.pos[p] === G.b.n) { beenden(p); return; }
  await sleep(z.sprung ? 450 : 250); if (G !== id) return;
  G.busy = false; G.dran = (G.dran + 1) % G.pl.length;
  weiter();
}

// ---------- Eingaben ----------
wuerfel.addEventListener('click', () => wuerfeln(false));

// Menü in den Leisten
[lO, lU].forEach(l => l.addEventListener('click', e => {
  const b = e.target.closest('button[data-a="menue"]'); if (!b || !G) return;
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), oben = l === lO && !G.schmal;
  m.innerHTML = '<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: r.left + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove();
    if (x.dataset.m === 'neu') zurAuswahl(); else if (x.dataset.m === 'sammlung') T.zurSammlung();
  });
}));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ende ----------
function beenden(sieger) {
  G.over = true; G.busy = false;
  leistenAktualisieren(); wuerfel.classList.remove('bereit'); setzeFiguren();
  const sp = G.pl[sieger]; sp.fig.classList.add('sieger');
  { const r = sp.fig.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 40); }
  G.pl.forEach((s, p) => {
    if (!s.p) return; const pr = T.profile.hol(s.p.id); if (!pr) return;
    pr.partien[SPIEL] = (pr.partien[SPIEL] || 0) + 1; pr.siege = pr.siege || {};
    if (p === sieger) pr.siege[SPIEL] = (pr.siege[SPIEL] || 0) + 1;
    pr.zuletzt = Date.now(); T.profile.aendern(pr);
  });
  G.res = {sieger, pos: G.pos.slice(), wuerfe: G.wuerfe};
  const rang = G.pl.map((s, p) => ({s, p})).sort((a, b) => (b.p === sieger) - (a.p === sieger) || G.pos[b.p] - G.pos[a.p]);
  const liste = `<ol class="rang">${rang.map(({s, p}) => `<li>${Mh.pa(s)}<b>${esc(s.name)}</b><i>Feld ${G.pos[p]}</i></li>`).join('')}</ol>`;
  const runden = Math.ceil(G.wuerfe / G.pl.length);
  const teil = cls => `<div class="haelfte ${cls}"><h2>${esc(sp.name)} gewinnt!</h2><div class="ziel2">${G.b.name}es Brett · ${runden} Runden</div>${liste}<div class="acts"><button class="brass" data-e="nochmal">Nochmal</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  const zwei = istTisch() && !G.schmal && G.pl.some((s, i) => s.cpu == null && seiteVon(i) === 'o') && G.pl.some((s, i) => s.cpu == null && seiteVon(i) === 'u');
  ende.innerHTML = zwei ? `<div class="karte zwei">${teil('oben')}<div class="trenn"></div>${teil('unten')}</div>` : `<div class="karte">${teil('')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    if (!G || !G.over) return;
    ende.classList.add('an');
    if (sp.cpu == null) { ton.sieg(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(innerWidth * (.2 + Math.random() * .6), innerHeight * (.3 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
  }, 1300 * TEMPO);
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
  figuren.innerHTML = '';
  start.hidden = false; startZeichnen(); L = null; layout();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.leiter || '' : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
startZeichnen(); layout();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (L) brettZeichnen(); });
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); });
T.start();
Object.defineProperties(API, {G: {get: () => G}, L: {get: () => L}});
Object.assign(API, {E, R, starten, wuerfeln, kurve, mitte, zeigen: () => { setzeFiguren(); leistenAktualisieren(); }});
window.__leiter = API;
window.__ready = true;
})();
