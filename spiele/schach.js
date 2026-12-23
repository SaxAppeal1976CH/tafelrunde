// Schach für den Spieletisch: zwei Menschen am Tisch oder gegen Stockfish (8 Stufen), Elo pro Spieler.
(function () {
'use strict';
const T = window.Tafel, S = window.Schach, F = window.Figuren, MO = window.Motor;
const {$, el, esc, clamp, ton} = T;
const SPIEL = 'schach';
const UHREN = [{n: 'Ohne Uhr', b: 0, i: 0}, {n: '5 Min', b: 5, i: 0}, {n: '10 Min', b: 10, i: 0}, {n: '15 + 10', b: 15, i: 10}, {n: '30 Min', b: 30, i: 0}];
const WERT = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
const NAMEF = {w: 'Weiss', b: 'Schwarz'};
const anders = c => c === 'w' ? 'b' : 'w';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);

const E = Object.assign({modus: '2', w: null, b: null, mensch: null, cpuFarbe: 'b', stufe: 2, uhr: 0}, T.store.get('tafelrunde.schach.wahl', {}));
const merken = () => T.store.set('tafelrunde.schach.wahl', E);
const motor = new MO.Motor('../engine/stockfish.js');

const brett = $('#brett'), figs = $('#figs'), marken = $('#marken'), pfeile = $('#pfeile'), spiel = $('#spiel'), ende = $('#ende');
const pU = $('#pU'), pO = $('#pO'), nU = $('#nU'), nO = $('#nO'), wap = $('#wappen'), start = $('#start');
let G = null, L = null;
const FIG = new Map();

// ---------- Spieler ----------
function personVon(id) {
  if (!id || id === 'gast') return null;
  return T.profile.hol(id);
}
function spielerFuer(c) {
  if (E.modus === 'cpu' && E.cpuFarbe === c) {
    const st = MO.STUFEN[E.stufe];
    return {c, cpu: E.stufe, p: null, name: st.n, info: `Computer · Stufe ${E.stufe + 1} · ≈${st.elo} Elo`, farbe: '#5d6f86'};
  }
  const id = E.modus === 'cpu' ? E.mensch : E[c], p = personVon(id);
  if (p) return {c, cpu: null, p, name: p.name.charAt(0).toUpperCase() + p.name.slice(1), info: `${T.profile.elo(p, SPIEL)} Elo · ${T.profile.partien(p, SPIEL)} Partien`, farbe: p.farbe};
  return {c, cpu: null, p: null, name: id === 'gast' ? 'Gast' : (E.modus === 'cpu' ? 'Spieler' : `Spieler ${c === 'w' ? 1 : 2}`), info: 'ohne Wertung', farbe: c === 'w' ? '#b89a6a' : '#5a4636', leer: !id};
}

// ---------- Neue Partie (Auswahl) ----------
// Zu zweit geöffnet: gleich Mensch gegen Mensch, Namen von den beiden Plätzen am Tisch
const TS = window.TafelSeite || {}, hochDuo = () => !!(TS.geteilt && TS.geteilt());
function plaetzeLesen() { [['w', 'u'], ['b', 'o']].forEach(([c, s]) => { const id = TS.platz(s); E[c] = id && (id === 'gast' || T.profile.hol(id)) ? id : null; }); }
let vorbereitet = false;
function vorbereiten() {
  if (vorbereitet) return; vorbereitet = true;
  if (!hochDuo()) { if (E.solo) { E.modus = E.solo; delete E.solo; merken(); } return; }
  if (!E.solo) E.solo = E.modus;
  E.modus = '2';
  if (!TS.platz('u') && !TS.platz('o')) { if (E.w) TS.platzSetzen('u', E.w); if (E.b) TS.platzSetzen('o', E.b); }
  plaetzeLesen(); merken();
  addEventListener('tischgewendet', () => { plaetzeLesen(); merken(); startZeichnen(); });
}
function startZeichnen() {
  vorbereiten();
  start.querySelectorAll('.modus button').forEach(b => b.classList.toggle('an', b.dataset.m === E.modus));
  start.querySelectorAll('.seite').forEach(sd => {
    const c = sd.dataset.c, sp = spielerFuer(c);
    const name = sp.cpu != null ? `<i style="--f:${sp.farbe}">⚙</i><b>${esc(sp.name)}</b>` :
      sp.leer ? '<span>Spieler wählen</span>' : `<i style="--f:${sp.farbe}">${esc(sp.name[0])}</i><b>${esc(sp.name)}</b>`;
    sd.innerHTML = F.svg(c === 'w' ? 'K' : 'k') + `<div class="farbe">${NAMEF[c]}</div>` +
      `<button class="wer2 ${sp.leer ? '' : 'voll'}" data-c="${c}">${name}</button><small>${sp.leer ? '' : esc(sp.info)}</small>`;
  });
  const sf = start.querySelector('.stufen');
  sf.hidden = E.modus !== 'cpu';
  sf.innerHTML = MO.STUFEN.map((s, i) => `<button data-i="${i}" class="${i === E.stufe ? 'an' : ''}"><b>${i + 1}</b><span>${s.n}</span><small>≈${s.elo}</small></button>`).join('');
  start.querySelector('.chips').innerHTML = UHREN.map((u, i) => `<button data-i="${i}" class="${i === E.uhr ? 'an' : ''}">${u.n}</button>`).join('');
  motorInfo();
  // Zwei Spieler am Tisch (hoch): jeder wählt auf seiner Hälfte, gleichzeitig
  T.startTeilen(() => istTisch() && innerHeight > innerWidth * 1.05 && E.modus === '2', start.querySelector('.seite[data-c="b"]'));
}
function motorInfo() {
  const mi = start.querySelector('.motorinfo');
  if (E.modus !== 'cpu') { mi.textContent = ''; return; }
  mi.textContent = motor.ok ? 'Schachcomputer: Stockfish 19, offline' : motor.kaputt ?
    'Stockfish nicht verfügbar (Seite als Datei geöffnet) – der eingebaute Notmotor spielt, Stufen 4–8 sind dann schwächer.' : 'Schachcomputer wird geladen …';
}
motor.bereit.then(motorInfo);
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.m === 'lernen') { ton.wisch(); document.body.classList.add('weg'); setTimeout(() => location.replace('schach-lernen.html' + location.search), 350); return; }
  if (b.dataset.m) { ton.knopf(); E.modus = b.dataset.m; merken(); startZeichnen(); return; }
  if (b.closest('.stufen')) { ton.knopf(); E.stufe = +b.dataset.i; merken(); startZeichnen(); return; }
  if (b.closest('.chips')) { ton.knopf(); E.uhr = +b.dataset.i; merken(); startZeichnen(); return; }
  if (b.classList.contains('tausch')) {
    ton.wisch();
    // am Zweier-Tisch wandern die Farben, nicht die Leute: ganze Fläche zum Gegenüber drehen
    if (E.modus === '2' && hochDuo() && TS.rahmen) { TS.rahmen.wenden(); return; }
    if (E.modus === 'cpu') E.cpuFarbe = anders(E.cpuFarbe); else [E.w, E.b] = [E.b, E.w];
    merken(); startZeichnen(); return;
  }
  if (b.classList.contains('wer2')) {
    const c = b.dataset.c;
    if (E.modus === 'cpu' && E.cpuFarbe === c) { ton.knopf(); start.querySelector('.stufen').animate([{transform: 'scale(1)'}, {transform: 'scale(1.03)'}, {transform: 'scale(1)'}], 400); return; }
    ton.knopf();
    const tisch = istTisch();
    const ausser = E.modus === '2' ? [E[anders(c)]].filter(Boolean) : [];
    const r = await T.spielerWahl({titel: E.modus === 'cpu' ? 'Wer spielt?' : `Wer spielt ${NAMEF[c]}?`, rot: tisch && E.modus === '2' && c === 'b' ? 180 : 0, spiel: SPIEL, ausser, haelfte: start.classList.contains('geteilt') ? (c === 'b' ? 'o' : 'u') : null});
    if (!r) return;
    const id = r.gast ? 'gast' : r.id;
    if (E.modus === 'cpu') E.mensch = id; else { E[c] = id; if (id !== 'gast' && E[anders(c)] === id) E[anders(c)] = null; if (hochDuo()) TS.platzSetzen(c === 'b' ? 'o' : 'u', id); }
    merken(); startZeichnen(); return;
  }
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Aufbau und Masse ----------
const istTisch = () => window.TafelSeite ? window.TafelSeite.tisch() : Math.min(innerWidth, innerHeight) >= 600; // Tisch quer oder hoch: Spieler oben + unten
function layout() {
  const W = innerWidth, H = innerHeight, quer = W / H >= 1.25;
  let u = quer ? Math.min(W / 192, H / 108) : Math.min(W / 82, H / 150);
  u = Math.max(u, 3.4);
  document.documentElement.style.setProperty('--u', u + 'px');
  const pad = Math.max(10, u * 2.4);
  let B, bx, by;
  const setz = (e, x, y, w, h, rot) => Object.assign(e.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', transform: rot ? 'rotate(180deg)' : ''});
  const dreh = G ? G.dreh : false;
  if (quer) {
    B = Math.min(H * .94, W * .5); bx = (W - B) / 2; by = (H - B) / 2;
    const sw = bx - pad * 2, ph = Math.min(H * .56, Math.max(u * 37, 250)), nh = H - ph - pad * 3;
    setz(pU, pad, H - pad - ph, sw, ph, false);
    setz(pO, bx + B + pad, pad, sw, ph, dreh);
    setz(nU, bx + B + pad, pad * 2 + ph, sw, nh, false);
    setz(nO, pad, pad, sw, nh, dreh); setz(wap, pad, pad, sw, nh, false);
    nU.hidden = false; nO.hidden = !dreh; wap.hidden = dreh || !G;
    pU.classList.remove('flach'); pO.classList.remove('flach');
  } else {
    B = Math.min(W - pad, H * .6); bx = (W - B) / 2; by = (H - B) / 2;
    const ph = by - pad * 1.5;
    setz(pO, pad, pad * .5, W - pad * 2, ph, dreh);
    setz(pU, pad, by + B + pad, W - pad * 2, ph, false);
    nU.hidden = nO.hidden = wap.hidden = true;
    pU.classList.add('flach'); pO.classList.add('flach');
  }
  const fr = Math.round(B * .045), q = (B - fr * 2) / 8;
  Object.assign(brett.style, {left: bx + 'px', top: by + 'px', width: B + 'px', height: B + 'px'});
  brett.style.setProperty('--q', q + 'px'); brett.style.setProperty('--fr', fr + 'px');
  ende.style.cssText = `left:${bx}px;top:${by}px;width:${B}px;height:${B}px`;
  const neu = !L || L.B !== B;
  L = {W, H, B, bx, by, fr, q, u, quer};
  if (neu && G) zeichneBrett();
}

// ---------- Brett zeichnen (Ahorn und Nussbaum, Messingeinlage, Koordinaten) ----------
const TEX = {};
function zeichneBrett() {
  const c = $('#holzbrett'), d = Math.min(devicePixelRatio || 1, 2), B = L.B, fr = L.fr, q = L.q;
  c.width = Math.round(B * d); c.height = Math.round(B * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.round(q * 8);
  if (TEX.n !== n) {
    TEX.n = n;
    TEX.rahmen = T.holz(Math.round(B), Math.round(B), {seed: 31, base: '#43230f', dark: '14,6,2', light: '150,92,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.hell = T.holz(n, n, {seed: 7, base: '#dcbc8c', dark: '150,100,50', light: '255,238,205', fx: 1.1, fy: 5, amp: .03, amp2: .008, wv: 1, bands: 36, fib: 1.4, pores: .0007});
    TEX.dunkel = T.holz(n, n, {seed: 13, base: '#6e4024', dark: '34,14,5', light: '175,110,62', fx: 1.1, fy: 5, amp: .035, amp2: .01, wv: 1.1, bands: 38, fib: 1.4, pores: .0012});
  }
  g.drawImage(TEX.rahmen, 0, 0, B, B);
  // Rahmen: Kante oben hell, unten dunkel
  const kante = g.createLinearGradient(0, 0, B, B);
  kante.addColorStop(0, 'rgba(255,220,170,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, B, B);
  const r = T.rng(91);
  for (let i = 0; i < 64; i++) {
    const f = i & 7, rk = i >> 3, x = fr + f * q, y = fr + rk * q, hell = (f + rk) % 2 === 0;
    // Feld liegt auf dem Bildschirm (f,rk); Farbe so, dass a1 dunkel ist
    const tex = hell ? TEX.hell : TEX.dunkel;
    g.save(); g.beginPath(); g.rect(x, y, q + .5, q + .5); g.clip();
    if ((f + rk) % 4 < 2) g.drawImage(tex, f * q, rk * q, q, q, x, y, q, q);
    else { g.translate(x + q / 2, y + q / 2); g.rotate(Math.PI / 2); g.drawImage(tex, rk * q, f * q, q, q, -q / 2, -q / 2, q, q); }
    g.restore();
    g.fillStyle = r() < .5 ? `rgba(255,240,210,${(r() * .05).toFixed(3)})` : `rgba(0,0,0,${(r() * .06).toFixed(3)})`;
    g.fillRect(x, y, q, q);
  }
  // Fugen
  g.strokeStyle = 'rgba(30,14,4,.35)'; g.lineWidth = 1;
  for (let k = 1; k < 8; k++) {
    g.beginPath(); g.moveTo(fr + k * q, fr); g.lineTo(fr + k * q, fr + 8 * q); g.stroke();
    g.beginPath(); g.moveTo(fr, fr + k * q); g.lineTo(fr + 8 * q, fr + k * q); g.stroke();
  }
  // Schatten am Rand der Spielfläche und Messingeinlage
  const S8 = q * 8;
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.strokeRect(fr - 1.5, fr - 1.5, S8 + 3, S8 + 3);
  const gold = g.createLinearGradient(0, 0, B, B);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, fr * .07); g.strokeRect(fr * .55, fr * .55, B - fr * 1.1, B - fr * 1.1);
  g.lineWidth = Math.max(1, fr * .03); g.strokeRect(fr * .72, fr * .72, B - fr * 1.44, B - fr * 1.44);
  // Koordinaten
  const ff = 'abcdefgh', wU = !G || G.unten === 'w';
  g.fillStyle = 'rgba(240,210,140,.9)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `500 ${Math.round(fr * .42)}px Jost, "Segoe UI", sans-serif`;
  const schreib = (txt, x, y, rot) => { g.save(); g.translate(x, y); if (rot) g.rotate(Math.PI); g.fillText(txt, 0, 0); g.restore(); };
  for (let k = 0; k < 8; k++) {
    const file = wU ? ff[k] : ff[7 - k], rank = wU ? 8 - k : k + 1;
    schreib(file, fr + (k + .5) * q, B - fr * .3, false);
    schreib(String(rank), fr * .3, fr + (k + .5) * q, false);
    if (G && G.dreh) { schreib(file, fr + (k + .5) * q, fr * .3, true); schreib(String(rank), B - fr * .3, fr + (k + .5) * q, true); }
  }
}

// Feld (0..63) → Spalte/Zeile auf dem Bildschirm
const xy = sq => G.unten === 'w' ? [sq & 7, 7 - (sq >> 3)] : [7 - (sq & 7), sq >> 3];
function feldBei(e) {
  const r = figs.getBoundingClientRect(), q = r.width / 8;
  const cx = Math.floor((e.clientX - r.left) / q), cy = Math.floor((e.clientY - r.top) / q);
  if (cx < 0 || cx > 7 || cy < 0 || cy > 7) return -1;
  return G.unten === 'w' ? (7 - cy) * 8 + cx : cy * 8 + (7 - cx);
}
function setzePos(e, sq) {
  const [x, y] = xy(sq); e.style.setProperty('--x', `calc(var(--q) * ${x})`); e.style.setProperty('--y', `calc(var(--q) * ${y})`);
  // nähere Figuren verdecken die hinteren (gedrehte Figuren schauen zum oberen Spieler)
  e.style.setProperty('--zi', 10 + (e.classList.contains('dreh') ? 7 - y : y));
}
const figInhalt = p => F.bild ? F.bild(p) : F.svg(p);
// Figur läuft zum Ziel: hebt sich, wippt Schritt für Schritt, landet federnd; Springer hüpft
function laufen(e, von, nach) {
  const [x0, y0] = xy(von), [x1, y1] = xy(nach), weit = Math.hypot(x1 - x0, y1 - y0);
  const dur = Math.min(.95, .34 + weit * .09);
  e.style.transition = `transform ${dur}s cubic-bezier(.45,.08,.35,1)`; e.style.zIndex = 50;
  setzePos(e, nach);
  setTimeout(() => { e.style.transition = ''; e.style.zIndex = ''; }, dur * 1000 + 60);
  const img = e.querySelector('.fs.bild img');
  if (!img || !img.animate) return;
  let kf;
  if ((e.dataset.p || '').toLowerCase() === 'n') {
    kf = [{transform: 'none'}, {transform: 'translateY(-24%) scale(1.08) rotate(-7deg)', offset: .45},
      {transform: 'translateY(-3%) rotate(3deg)', offset: .8}, {transform: 'scale(1.06,.92)', offset: .9}, {transform: 'none'}];
  } else {
    const n = Math.max(2, Math.round(weit * 1.6)); kf = [{transform: 'none'}];
    for (let i = 1; i <= n; i++) kf.push({transform: `translateY(${i % 2 ? -9 : -6}%) rotate(${i % 2 ? -6 : 6}deg)`, offset: .1 + .72 * (i - 1) / Math.max(1, n - 1)});
    kf.push({transform: 'translateY(0) scale(1.06,.92)', offset: .92}, {transform: 'none'});
  }
  img.animate(kf, {duration: dur * 1000 + 120, easing: 'ease-in-out'});
}
function figur(p, sq) {
  const e = el('div', 'fig'); e.innerHTML = figInhalt(p); e.dataset.p = p;
  if (G.dreh && p !== p.toUpperCase()) e.classList.add('dreh');
  setzePos(e, sq); return e;
}
function aufstellen(einflug) {
  figs.innerHTML = ''; FIG.clear();
  let k = 0;
  for (let sq = 0; sq < 64; sq++) {
    const p = G.s.b[sq]; if (!p) continue;
    const e = figur(p, sq);
    if (einflug) { e.classList.add('ein'); const [, y] = xy(sq); e.style.setProperty('--d', (.15 + (y < 4 ? y : 7 - y) * .09 + (k++ % 8) * .025) + 's'); }
    figs.appendChild(e); FIG.set(sq, e);
  }
  if (einflug) { setTimeout(() => figs.querySelectorAll('.ein').forEach(e => e.classList.remove('ein')), 1400); [0, 180, 360, 540].forEach(t => setTimeout(ton.setzen, 250 + t)); }
}

// ---------- Markierungen und Pfeil ----------
function mk(sq, cls) { const e = el('div', 'mk ' + cls); setzePos(e, sq); e.style.transform = 'translate3d(var(--x),var(--y),0)'; marken.appendChild(e); }
function markieren() {
  marken.innerHTML = '';
  const last = G.hist[G.hist.length - 1];
  const fr = G.frisch ? ' frisch' : ''; G.frisch = false;
  if (last) { mk(last.m.from, 'last' + fr); mk(last.m.to, 'last' + fr); }
  if (!G.over && S.inCheck(G.s)) mk(S.kingSq(G.s.b, G.s.turn), 'schach');
  if (G.tipp) { mk(G.tipp.from, 'tipp'); mk(G.tipp.to, 'tipp'); }
  if (G.sel >= 0) {
    mk(G.sel, 'sel');
    const seen = new Set();
    for (const m of G.ziele) { if (seen.has(m.to)) continue; seen.add(m.to); mk(m.to, 'ziel' + (G.s.b[m.to] || m.flag === 'e' ? ' cap' : '')); }
  }
  FIG.forEach((e, sq) => e.classList.toggle('sel', sq === G.sel));
}
function pfeil(m) {
  pfeile.setAttribute('viewBox', '0 0 8 8');
  if (!m) { pfeile.innerHTML = ''; return; }
  const [x1, y1] = xy(m.from), [x2, y2] = xy(m.to);
  const ax = x1 + .5, ay = y1 + .5, bx = x2 + .5, by = y2 + .5, len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
  const ex = bx - ux * .32, ey = by - uy * .32, px = -uy, py = ux;
  pfeile.innerHTML = `<path class="pfeil" pathLength="1" d="M${ax} ${ay}L${ex} ${ey}" stroke-width=".15"/>` +
    `<polygon class="pfeilk" points="${bx - ux * .05},${by - uy * .05} ${ex - ux * .05 + px * .22},${ey - uy * .05 + py * .22} ${ex - ux * .05 - px * .22},${ey - uy * .05 - py * .22}"/>`;
}

// ---------- Spielerfelder ----------
const ICON = {
  tipp: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>',
  remis: '<svg viewBox="0 0 24 24"><path d="M4 12h16M7 8h10M7 16h10"/></svg>',
  zurueck: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  menue: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>'
};
const panelVon = c => c === G.unten ? pU : pO;
function panelBauen(sec, c) {
  const sp = G.pl[c], mensch = sp.cpu == null;
  sec.dataset.c = c;
  sec.innerHTML = `<div class="wer"><div class="ava" style="--f:${sp.farbe}">${F.svg(c === 'w' ? 'K' : 'k')}</div>` +
    `<div class="nm"><b>${esc(sp.name)}</b><small>${esc(sp.info)}</small></div><span class="amzug">am Zug</span></div>` +
    `<div class="uhr" ${G.uhr.b ? '' : 'hidden'}></div><div class="beute"></div><div class="status"></div>` +
    (mensch ? `<div class="angebot"><span>Remis angeboten</span><div><button class="nein">Ablehnen</button><button class="ja">Annehmen</button></div></div>` +
      `<div class="menue"><button data-a="neu">Neue Partie</button><button data-a="sammlung">Zur Spielesammlung</button>` +
      `<button data-a="ton">${T.tonAn() ? 'Ton aus' : 'Ton an'}</button><button data-a="aufgeben" class="rot">Aufgeben</button></div>` +
      `<div class="knoepfe"><button data-a="tipp">${ICON.tipp}Tipp</button>` +
      (G.modus === 'cpu' ? `<button data-a="zurueck">${ICON.zurueck}Zurück</button>` : `<button data-a="remis">${ICON.remis}Remis</button>`) +
      `<button data-a="menue" aria-label="Menü">${ICON.menue}</button></div>` : '');
}
function panelsAktualisieren() {
  for (const c of ['w', 'b']) {
    const sec = panelVon(c), dran = !G.over && G.s.turn === c;
    sec.classList.toggle('aktiv', dran);
    const st = sec.querySelector('.status');
    if (G.over) st.innerHTML = '';
    else if (G.pl[c].cpu != null && G.denkt && dran) st.innerHTML = '<span class="denkt">denkt nach <span></span><span></span><span></span></span>';
    else if (dran && S.inCheck(G.s)) { if (!st.classList.contains('schach')) { st.textContent = 'Schach!'; st.className = 'status schach'; } }
    else if (G.meldung && G.meldung.c === c) { st.textContent = G.meldung.t; st.className = 'status'; }
    else { st.textContent = ''; st.className = 'status'; }
    const kn = sec.querySelector('.knoepfe');
    if (kn) {
      const mensch = G.pl[c].cpu == null;
      kn.querySelector('[data-a="tipp"]').disabled = G.over || !dran || !mensch || G.denkt;
      const zb = kn.querySelector('[data-a="zurueck"]'); if (zb) zb.disabled = G.over || G.denkt || G.hist.length < 1 || !G.hist.some(h => h.c === c);
      const rb = kn.querySelector('[data-a="remis"]'); if (rb) rb.disabled = G.over || G.hist.length < 2;
    }
  }
  beute(); uhrZeigen(true);
}
function beute() {
  const start = {p: 8, n: 2, b: 2, r: 2, q: 1}, zahl = {};
  for (const p of G.s.b) if (p) zahl[p] = (zahl[p] || 0) + 1;
  let mat = 0;
  for (const p of G.s.b) if (p) mat += WERT[p.toLowerCase()] * (p === p.toUpperCase() ? 1 : -1);
  for (const c of ['w', 'b']) {
    // c hat geschlagen: fehlende Figuren der Gegenfarbe
    let h = '';
    for (const t of 'qrbnp') {
      const pp = c === 'w' ? t : t.toUpperCase(), fehlt = Math.max(0, start[t] - (zahl[pp] || 0));
      for (let i = 0; i < fehlt; i++) h += F.svg(pp);
    }
    const vor = c === 'w' ? mat : -mat;
    const box = panelVon(c).querySelector('.beute'), key = h + vor;
    if (box.dataset.k !== key) { box.dataset.k = key; box.innerHTML = h + (vor > 0 ? `<em>+${vor}</em>` : ''); }
  }
}
function notiz() {
  for (const ol of [nU.querySelector('ol'), nO.querySelector('ol')]) {
    let h = '';
    for (let i = 0; i < G.hist.length; i += 2) {
      const a = G.hist[i], b = G.hist[i + 1], neuA = i === G.hist.length - 1, neuB = i + 1 === G.hist.length - 1;
      h += `<li><span class="n">${i / 2 + 1}.</span><span class="z${neuA ? ' neu' : ''}">${esc(a.san)}</span><span class="z${neuB ? ' neu' : ''}">${b ? esc(b.san) : ''}</span></li>`;
    }
    ol.innerHTML = h; ol.scrollTop = ol.scrollHeight;
  }
}

// ---------- Uhr ----------
const fmt = ms => {
  if (ms < 10000) return (Math.max(0, ms) / 1000).toFixed(1);
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
function uhrZeigen(alle) {
  if (!G || !G.uhr.b) return;
  for (const c of ['w', 'b']) {
    if (!alle && c !== G.s.turn) continue;
    const u = panelVon(c).querySelector('.uhr'), t = fmt(G.uhr.ms[c]);
    if (u.textContent !== t) u.textContent = t;
    u.classList.toggle('knapp', G.uhr.ms[c] < 20000 && !G.over);
  }
}
let letzteSek = -1;
T.tick.push(now => {
  if (!G) return;
  const dt = G.uhr.t0 ? now - G.uhr.t0 : 0; G.uhr.t0 = now;
  if (!G.uhr.b || G.over || !G.hist.length || G.pause) return;
  const c = G.s.turn;
  G.uhr.ms[c] -= dt;
  if (G.uhr.ms[c] < 10000) { const s = Math.ceil(G.uhr.ms[c] / 1000); if (s !== letzteSek && s >= 0) { letzteSek = s; ton.uhr(); } }
  if (G.uhr.ms[c] <= 0) {
    G.uhr.ms[c] = 0; uhrZeigen(true);
    const gegner = anders(c), nurKoenig = !G.s.b.some(p => p && S.colorOf(p) === gegner && p.toLowerCase() !== 'k');
    beenden({end: 'Zeit', winner: nurKoenig ? null : gegner});
    return;
  }
  uhrZeigen(false);
});

// ---------- Partie ----------
function starten() {
  const unten = E.modus === 'cpu' ? anders(E.cpuFarbe) : 'w';
  const uh = UHREN[E.uhr];
  G = {id: Math.random(), modus: E.modus, s: S.fromFEN(Q.get('fen') || S.START), pl: {w: spielerFuer('w'), b: spielerFuer('b')}, unten,
    dreh: istTisch() && E.modus === '2', hist: [], sel: -1, ziele: [], tipp: null, denkt: false, over: null, gewertet: true, meldung: null,
    uhr: {b: uh.b, inc: uh.i * 1000, ms: {w: uh.b * 60000, b: uh.b * 60000}, t0: 0}};
  layout(); zeichneBrett();
  panelBauen(pU, unten); panelBauen(pO, anders(unten)); T.ecken(pU); T.ecken(pO);
  const st = MO.STUFEN[E.stufe], gegner = G.modus === 'cpu' ? `gegen ${st.n} · Stufe ${E.stufe + 1} · ≈${st.elo} Elo` : `${esc(G.pl.w.name)} gegen ${esc(G.pl.b.name)}`;
  wap.innerHTML = `<svg class="emb" viewBox="0 0 100 100" aria-hidden="true">${window.ART ? window.ART.schach : ''}</svg><h3>Schach</h3>` +
    `<p>${gegner}</p><p class="klein">${UHREN[E.uhr].n === 'Ohne Uhr' ? 'ohne Uhr' : 'Bedenkzeit ' + UHREN[E.uhr].n}</p><p class="klein">Figur antippen oder ziehen · «Tipp» zeigt einen guten Zug</p>`;
  T.ecken(wap);
  ende.classList.remove('an'); ende.innerHTML = ''; pfeil(null);
  aufstellen(true); markieren(); notiz(); panelsAktualisieren();
  motor.neuePartie();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  if (G.pl[G.s.turn].cpu != null) setTimeout(() => weiter(), 1300);
}
function kannZiehen() { return G && !G.over && !G.denkt && G.pl[G.s.turn].cpu == null && !G.promo; }
function waehle(sq) {
  G.sel = sq; G.ziele = S.moves(G.s).filter(m => m.from === sq);
  ton.heben(); markieren();
}
function abwaehlen() { G.sel = -1; G.ziele = []; markieren(); }

async function ziehe(from, to) {
  const ms = G.ziele.filter(m => m.from === from && m.to === to);
  if (!ms.length) { ton.fehler(); return false; }
  let m = ms[0];
  if (ms.length > 1) {
    const wahl = await umwandlung(to);
    m = ms.find(x => x.promo === wahl) || ms[0];
  }
  ausfuehren(m);
  return true;
}
function umwandlung(to) {
  return new Promise(res => {
    G.promo = true;
    const c = G.s.turn, [x, y] = xy(to), box = el('div', 'umw');
    const rot = G.dreh && c === 'b';
    box.style.cssText = `position:absolute;z-index:30;left:calc(var(--fr) + var(--q) * ${clamp(x - 1.5, 0, 4)});top:calc(var(--fr) + var(--q) * ${y < 4 ? y + 1 : y - 1});` +
      `display:flex;gap:4px;padding:6px;border-radius:14px;background:rgba(30,16,6,.95);border:1px solid rgba(255,214,130,.7);box-shadow:0 14px 40px rgba(0,0,0,.7);${rot ? 'transform:rotate(180deg);' : ''}`;
    for (const t of 'qrbn') {
      const p = c === 'w' ? t.toUpperCase() : t, b = el('button');
      b.style.cssText = 'width:var(--q);height:var(--q);border:0;border-radius:10px;background:rgba(255,230,180,.08);padding:4px';
      b.innerHTML = F.svg(p); b.onclick = () => { ton.knopf(); box.remove(); G.promo = false; res(t); };
      box.appendChild(b);
    }
    brett.appendChild(box);
  });
}
function ausfuehren(m) {
  const vor = G.s, c = vor.turn, san = S.san(vor, m), nach = S.play(vor, m);
  const cap = m.flag === 'e' || !!vor.b[m.to];
  // Uhr: Zugzeit abgerechnet, Zuschlag gutschreiben
  if (G.uhr.b && G.hist.length) G.uhr.ms[c] += G.uhr.inc;
  G.hist.push({s: vor, m, san, c}); G.s = nach;
  G.sel = -1; G.ziele = []; G.tipp = null; G.meldung = null; G.frisch = true; pfeil(null);
  for (const sec of [pU, pO]) { const a = sec.querySelector('.angebot'); if (a) a.classList.remove('an'); const mn = sec.querySelector('.menue'); if (mn) mn.classList.remove('an'); }
  zugAnimieren(vor, m);
  if (cap) ton.schlagen(); else ton.setzen();
  if (S.inCheck(nach)) setTimeout(ton.schach, 160);
  markieren(); notiz(); panelsAktualisieren();
  const st = S.status(nach);
  if (st) { setTimeout(() => beenden(st), 420); return; }
  weiter();
}
function zugAnimieren(vor, m) {
  const me = vor.turn, capSq = m.flag === 'e' ? m.to + (me === 'w' ? -8 : 8) : (vor.b[m.to] ? m.to : -1);
  if (capSq >= 0) {
    const ce = FIG.get(capSq); FIG.delete(capSq);
    if (ce) { setTimeout(() => { ce.classList.add('weg'); funkeAufFeld(capSq); }, 140); setTimeout(() => ce.remove(), 700); }
  }
  const e = FIG.get(m.from); FIG.delete(m.from);
  if (e) {
    FIG.set(m.to, e); e.classList.remove('sel'); laufen(e, m.from, m.to);
    if (m.promo) setTimeout(() => {
      const p = me === 'w' ? m.promo.toUpperCase() : m.promo;
      e.innerHTML = figInhalt(p); e.dataset.p = p; e.animate([{transform: `translate3d(var(--x),var(--y),0) scale(1.4)`, filter: 'brightness(2)'}, {transform: 'translate3d(var(--x),var(--y),0)', filter: 'none'}], 500);
      funkeAufFeld(m.to);
    }, 330);
  }
  const turm = m.flag === 'k' ? [m.from + 3, m.from + 1] : m.flag === 'q' ? [m.from - 4, m.from - 1] : null;
  if (turm) { const r = FIG.get(turm[0]); FIG.delete(turm[0]); if (r) { FIG.set(turm[1], r); setTimeout(() => laufen(r, turm[0], turm[1]), 120); } }
}
function funkeAufFeld(sq) {
  const r = figs.getBoundingClientRect(), q = r.width / 8, [x, y] = xy(sq);
  T.funken(r.left + (x + .5) * q, r.top + (y + .5) * q, 18);
}
async function weiter() {
  if (!G || G.over) return;
  const c = G.s.turn, sp = G.pl[c];
  if (sp.cpu == null) return;
  const id = G.id, pos = G.hist.length;
  G.denkt = true; panelsAktualisieren();
  const t0 = performance.now();
  let u = null;
  try { u = await MO.computerZug(motor, G.s, sp.cpu); } catch (e) { u = null; }
  const rest = 650 - (performance.now() - t0);
  if (rest > 0) await sleep(rest);
  if (!G || G.id !== id || G.over || G.hist.length !== pos) return;
  G.denkt = false;
  let m = u && S.fromUci(G.s, u);
  if (!m) { const ms = S.moves(G.s); m = ms[Math.floor(Math.random() * ms.length)]; }
  if (m) ausfuehren(m);
}

// ---------- Eingaben auf dem Brett: antippen oder ziehen ----------
let zug = null;
brett.addEventListener('pointerdown', e => {
  if (!kannZiehen()) return;
  const sq = feldBei(e); if (sq < 0) return;
  const p = G.s.b[sq];
  if (G.sel >= 0 && sq !== G.sel && G.ziele.some(m => m.to === sq)) { ziehe(G.sel, sq); return; }
  if (p && S.colorOf(p) === G.s.turn) {
    const warSel = sq === G.sel;
    if (!warSel) waehle(sq);
    zug = {sq, id: e.pointerId, x0: e.clientX, y0: e.clientY, an: false, warSel};
    try { brett.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    return;
  }
  if (G.sel >= 0) { if (p) ton.fehler(); abwaehlen(); }
});
brett.addEventListener('pointermove', e => {
  if (!zug || e.pointerId !== zug.id) return;
  const r = figs.getBoundingClientRect(), q = r.width / 8;
  if (!zug.an && Math.hypot(e.clientX - zug.x0, e.clientY - zug.y0) > q * .18) { zug.an = true; const fe = FIG.get(zug.sq); if (fe) fe.classList.add('zieh'); }
  if (zug.an) {
    const fe = FIG.get(zug.sq); if (fe) fe.style.transform = `translate3d(${e.clientX - r.left - q / 2}px,${e.clientY - r.top - q * .95}px,0)`;
    const to = feldBei(e), ok = to >= 0 && G.ziele.some(m => m.to === to);
    if (!zug.hv) { zug.hv = el('div', 'mk hover'); zug.hv.style.transform = 'translate3d(var(--x),var(--y),0)'; marken.appendChild(zug.hv); }
    zug.hv.style.display = ok ? '' : 'none'; if (ok) setzePos(zug.hv, to);
  }
});
function zugEnde(e) {
  if (!zug || e.pointerId !== zug.id) return;
  const z = zug; zug = null;
  if (z.hv) z.hv.remove();
  const fe = FIG.get(z.sq);
  if (z.an) {
    const to = feldBei(e);
    if (fe) { fe.classList.remove('zieh'); fe.style.transform = ''; }
    if (to >= 0 && to !== z.sq && G.ziele.some(m => m.to === to)) ziehe(z.sq, to);
    else if (to !== z.sq) ton.fehler();
  } else if (z.warSel) abwaehlen();
}
brett.addEventListener('pointerup', zugEnde);
brett.addEventListener('pointercancel', zugEnde);

// ---------- Knöpfe in den Spielerfeldern ----------
async function knopf(sec, a, b) {
  const c = sec.dataset.c, rot = sec.style.transform ? 180 : 0;
  const menue = sec.querySelector('.menue');
  if (a !== 'menue' && menue) menue.classList.remove('an');
  if (a === 'menue') { ton.knopf(); menue.classList.toggle('an'); return; }
  if (a === 'tipp') {
    if (!kannZiehen() || G.s.turn !== c) return;
    ton.knopf(); G.meldung = {c, t: 'Ich überlege …'}; panelsAktualisieren();
    const id = G.id, pos = G.hist.length, r = await MO.vorschlag(motor, G.s);
    if (!G || G.id !== id || G.hist.length !== pos) return;
    const m = r && S.fromUci(G.s, r.uci);
    G.meldung = m ? {c, t: 'Vorschlag: ' + S.san(G.s, m)} : null;
    G.tipp = m; pfeil(m); markieren(); panelsAktualisieren(); if (m) ton.tipp();
    return;
  }
  if (a === 'zurueck') {
    if (G.denkt || !G.hist.length) return;
    ton.wisch();
    // bis der Mensch wieder am Zug ist
    do { G.s = G.hist.pop().s; } while (G.hist.length && G.pl[G.s.turn].cpu != null);
    G.gewertet = false; G.sel = -1; G.ziele = []; G.tipp = null; pfeil(null);
    G.meldung = {c, t: 'Zurückgenommen – Partie zählt nicht für Elo'};
    aufstellen(false); markieren(); notiz(); panelsAktualisieren();
    return;
  }
  if (a === 'remis') {
    ton.knopf();
    const o = panelVon(anders(c)).querySelector('.angebot');
    if (o) { o.classList.add('an'); G.meldung = {c, t: 'Remis angeboten …'}; panelsAktualisieren(); }
    return;
  }
  if (b && b.classList.contains('ja')) { ton.knopf(); beenden({end: 'Remis vereinbart', winner: null}); return; }
  if (b && b.classList.contains('nein')) {
    ton.knopf(); sec.querySelector('.angebot').classList.remove('an'); G.meldung = {c: anders(c), t: 'Remis abgelehnt'}; panelsAktualisieren(); return;
  }
  if (a === 'neu') { ton.knopf(); if (G.over || G.hist.length < 2 || await T.frage({text: 'Partie abbrechen und neu wählen?', ja: 'Ja, neu', rot})) zurAuswahl(); return; }
  if (a === 'sammlung') { ton.knopf(); if (G.over || G.hist.length < 2 || await T.frage({text: 'Partie verlassen?', ja: 'Verlassen', rot})) T.zurSammlung(); return; }
  if (a === 'ton') { T.tonAn(!T.tonAn()); b.textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; ton.knopf(); return; }
  if (a === 'aufgeben') {
    ton.knopf();
    if (await T.frage({text: `${G.pl[c].name}, wirklich aufgeben?`, ja: 'Aufgeben', rot})) beenden({end: 'Aufgabe', winner: anders(c)});
  }
}
for (const sec of [pU, pO]) sec.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !G) return;
  knopf(sec, b.dataset.a, b);
});

// ---------- Spielende ----------
const TITEL = {matt: 'Schachmatt!', patt: 'Patt', '50 Züge': 'Remis', 'zu wenig Material': 'Remis', 'Stellungswiederholung': 'Remis',
  Zeit: 'Zeit abgelaufen', Aufgabe: 'Aufgegeben', 'Remis vereinbart': 'Remis'};
function beenden(res) {
  if (!G || G.over) return;
  G.over = res; G.denkt = false; G.sel = -1; G.ziele = []; G.tipp = null; pfeil(null);
  markieren(); panelsAktualisieren();
  const w = res.winner, sp = w ? G.pl[w] : null, verl = w ? anders(w) : null;
  if (verl) { const k = FIG.get(S.kingSq(G.s.b, verl)); if (k) setTimeout(() => k.classList.add('kippt'), 350); }
  // Elo
  let diff = [null, null];
  const a = G.pl.w, b = G.pl.b, score = w === 'w' ? 1 : w === 'b' ? 0 : .5;
  if (G.gewertet && G.hist.length >= 2) {
    if (G.modus === '2' && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (G.modus === 'cpu') {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p) {
        const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: MO.STUFEN[cpu.cpu].elo}, m === a ? score : 1 - score);
        diff = m === a ? [d[0], null] : [null, d[0]];
      }
    }
  }
  const text = w ? `${esc(sp.name)} gewinnt mit ${NAMEF[w]}` : res.end === 'patt' ? 'Unentschieden – kein Zug mehr möglich' : `Unentschieden – ${esc(res.end)}`;
  const grund = res.end === 'Zeit' && w ? `${esc(G.pl[verl].name)} hat keine Zeit mehr` : res.end === 'Aufgabe' ? `${esc(G.pl[verl].name)} gibt auf` : '';
  const eloHtml = ['w', 'b'].map((c, i) => {
    const d = diff[i]; if (!d) return '';
    return `<div><small>${esc(G.pl[c].name)}</small><b data-a="${d.alt}" data-n="${d.neu}">${d.alt}</b><i class="${d.diff >= 0 ? 'plus' : 'minus'}">${d.diff >= 0 ? '+' : '−'}${Math.abs(d.diff)}</i></div>`;
  }).join('');
  const tt = TITEL[res.end] || 'Partie beendet';
  const haelfte = cls => `<div class="haelfte ${cls}"><h2>${tt}</h2><p>${text}</p>${grund ? `<p>${grund}</p>` : ''}` +
    (eloHtml ? `<div class="elo">${eloHtml}</div>` : (G.gewertet ? '' : '<p style="opacity:.7">Partie ohne Wertung</p>')) +
    `<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  ende.innerHTML = G.dreh ? `<div class="karte zwei">${haelfte('oben')}<div class="trenn"></div>${haelfte('unten')}</div>` : `<div class="karte">${haelfte('')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an');
    if (w && G.pl[w].cpu == null) {
      ton.sieg();
      const r = brett.getBoundingClientRect();
      for (let i = 0; i < 4; i++) setTimeout(() => T.funken(r.left + r.width * (.2 + Math.random() * .6), r.top + r.height * (.25 + Math.random() * .4), 60), i * 260);
    } else ton.remis();
    ende.querySelectorAll('.elo b').forEach(bb => {
      const a0 = +bb.dataset.a, n0 = +bb.dataset.n, t0 = performance.now() + 500;
      const f = now => { const k = clamp((now - t0) / 1200); bb.textContent = Math.round(a0 + (n0 - a0) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }, 900);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') {
    if (E.modus === '2' && hochDuo() && TS.rahmen) { spiel.classList.remove('an'); TS.rahmen.wenden(); setTimeout(starten, 480); return; }
    if (E.modus === 'cpu') E.cpuFarbe = anders(E.cpuFarbe); else [E.w, E.b] = [E.b, E.w];
    merken(); spiel.classList.remove('an'); setTimeout(starten, 350);
  } else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  G = null; spiel.classList.remove('an');
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

// ---------- Start ----------
start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.schach : '';
T.ecken(start.querySelector('.karte:not(.gegen)')); T.ecken(nU); T.ecken(nO);
startZeichnen();
layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (G) { panelsAktualisieren(); } }, 150); });
if (document.fonts) document.fonts.ready.then(() => { if (G) zeichneBrett(); });
T.start();
if (Q.has('los')) starten();
// Prüfhaken für Tests
window.__schach = {get G() { return G; }, E, starten, ausfuehren: u => ausfuehren(S.fromUci(G.s, u)), beenden, motor, zurAuswahl, layout};
window.__ready = true;
})();
