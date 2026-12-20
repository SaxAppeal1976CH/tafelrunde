// Mühle für den Spieletisch: zwei Menschen am Tisch oder gegen den Computer (5 Stufen), Elo pro Spieler.
(function () {
'use strict';
const T = window.Tafel, M = window.Muehle;
const {$, el, esc, clamp, ton} = T;
const SPIEL = 'muehle';
const NAMEF = {w: 'Hell', b: 'Dunkel'};
const ELO = [700, 1000, 1300, 1600, 1900];
const anders = c => c === 'w' ? 'b' : 'w';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
const XY = M.XY;

const E = Object.assign({modus: '2', w: null, b: null, mensch: null, cpuFarbe: 'b', stufe: 1, springen: true}, T.store.get('tafelrunde.muehle.wahl', {}));
const merken = () => T.store.set('tafelrunde.muehle.wahl', E);

const brett = $('#brett'), steine = $('#steine'), marken = $('#marken'), mSvg = $('#muehlen'), pfeile = $('#pfeile'), spiel = $('#spiel'), ende = $('#ende');
const pU = $('#pU'), pO = $('#pO'), nU = $('#nU'), nO = $('#nO'), wap = $('#wappen'), start = $('#start');
let G = null, L = null;
const STEIN = new Map();
const stHtml = (c, cls = '') => `<div class="st ${c} ${cls}" style="--pd:${(-Math.random() * 22).toFixed(1)}s"><b></b></div>`;

// ---------- Computer im Hintergrund ----------
let KI = null, kiN = 0;
const kiWarte = new Map();
try {
  KI = new Worker('muehle-ki.js');
  KI.onmessage = e => { const f = kiWarte.get(e.data.id); if (f) { kiWarte.delete(e.data.id); f(e.data.z); } };
  KI.onerror = () => { KI = null; };
} catch (err) { KI = null; }
function denken(s, stufe, tipp) {
  const direkt = () => tipp ? M.tipp(s) : M.computer(s, stufe);
  if (!KI) return Promise.resolve(direkt());
  return new Promise(res => {
    const id = ++kiN; kiWarte.set(id, res);
    KI.postMessage({id, s, stufe, tipp: !!tipp});
    setTimeout(() => { if (kiWarte.has(id)) { kiWarte.delete(id); res(direkt()); } }, 6000);
  });
}

// ---------- Spieler ----------
function spielerFuer(c) {
  if (E.modus === 'cpu' && E.cpuFarbe === c) {
    const st = M.STUFEN[E.stufe];
    return {c, cpu: E.stufe, p: null, name: st.n, info: `Computer · Stufe ${E.stufe + 1} · ≈${ELO[E.stufe]} Elo`, farbe: '#5d6f86'};
  }
  const id = E.modus === 'cpu' ? E.mensch : E[c], p = id && id !== 'gast' ? T.profile.hol(id) : null;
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
    sd.innerHTML = stHtml(c) + `<div class="farbe">${NAMEF[c]}${c === 'w' ? ' · beginnt' : ''}</div>` +
      `<button class="wer2 ${sp.leer ? '' : 'voll'}" data-c="${c}">${name}</button><small>${sp.leer ? '' : esc(sp.info)}</small>`;
  });
  const sf = start.querySelector('.stufen');
  sf.hidden = E.modus !== 'cpu';
  sf.innerHTML = M.STUFEN.map((s, i) => `<button data-i="${i}" class="${i === E.stufe ? 'an' : ''}"><b>${i + 1}</b><span>${s.n}</span><small>≈${ELO[i]}</small></button>`).join('');
  start.querySelector('.chips').innerHTML = [['Ja', true], ['Nein', false]].map(([n, v]) => `<button data-v="${v}" class="${E.springen === v ? 'an' : ''}">${n}</button>`).join('');
  start.querySelector('.motorinfo').textContent = 'Drei Steine in einer Reihe sind eine Mühle – dann darfst du einen gegnerischen Stein wegnehmen.';
  // Zwei Spieler am Tisch (hoch): jeder wählt auf seiner Hälfte, gleichzeitig
  T.startTeilen(() => istTisch() && innerHeight > innerWidth * 1.05 && E.modus === '2', start.querySelector('.seite[data-c="b"]'));
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.m) { ton.knopf(); E.modus = b.dataset.m; merken(); startZeichnen(); return; }
  if (b.closest('.stufen')) { ton.knopf(); E.stufe = +b.dataset.i; merken(); startZeichnen(); return; }
  if (b.closest('.chips')) { ton.knopf(); E.springen = b.dataset.v === 'true'; merken(); startZeichnen(); return; }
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
    const ausser = E.modus === '2' ? [E[anders(c)]].filter(Boolean) : [];
    const r = await T.spielerWahl({titel: E.modus === 'cpu' ? 'Wer spielt?' : `Wer spielt ${NAMEF[c]}?`, rot: istTisch() && E.modus === '2' && c === 'b' ? 180 : 0, spiel: SPIEL, ausser, haelfte: start.classList.contains('geteilt') ? (c === 'b' ? 'o' : 'u') : null});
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
  let B, bx, by, breite;
  const setz = (e, x, y, w, h, rot) => Object.assign(e.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', transform: rot ? 'rotate(180deg)' : ''});
  const dreh = G ? G.dreh : false;
  if (quer) {
    B = Math.min(H * .94, W * .5); bx = (W - B) / 2; by = (H - B) / 2;
    const sw = bx - pad * 2, ph = Math.min(H * .6, Math.max(u * 40, 260)), nh = H - ph - pad * 3;
    breite = sw;
    setz(pU, pad, H - pad - ph, sw, ph, false);
    setz(pO, bx + B + pad, pad, sw, ph, dreh);
    setz(nU, bx + B + pad, pad * 2 + ph, sw, nh, false);
    setz(nO, pad, pad, sw, nh, dreh); setz(wap, pad, pad, sw, nh, false);
    nU.hidden = false; nO.hidden = !dreh; wap.hidden = dreh || !G || nh < 150;
    wap.classList.toggle('kompakt', nh < 330);
    pU.classList.remove('flach'); pO.classList.remove('flach');
  } else {
    B = Math.min(W - pad, H * .58); bx = (W - B) / 2; by = (H - B) / 2;
    const ph = by - pad * 1.5;
    breite = W - pad * 2;
    setz(pO, pad, pad * .5, W - pad * 2, ph, dreh);
    setz(pU, pad, by + B + pad, W - pad * 2, ph, false);
    nU.hidden = nO.hidden = wap.hidden = true;
    pU.classList.add('flach'); pO.classList.add('flach');
  }
  const m = B * .058, e = (B - 2 * m) / 7.25, g0 = m + e * .625, sd = e * .74;
  Object.assign(brett.style, {left: bx + 'px', top: by + 'px', width: B + 'px', height: B + 'px'});
  brett.style.setProperty('--e', e + 'px'); brett.style.setProperty('--sd', sd + 'px');
  document.documentElement.style.setProperty('--md', Math.min(u * 3.9, (breite - u * 4) / 9.7) + 'px');
  mSvg.setAttribute('viewBox', `0 0 ${B} ${B}`); pfeile.setAttribute('viewBox', `0 0 ${B} ${B}`);
  ende.style.cssText = `left:${bx}px;top:${by}px;width:${B}px;height:${B}px`;
  const neu = !L || L.B !== B;
  L = {W, H, B, bx, by, m, e, g0, sd, u, quer};
  if (neu && G) { zeichneBrett(); STEIN.forEach((s, i) => setzePos(s, i)); muehlenZeichnen(null, true); markieren(); }
}
const pxy = i => [L.g0 + XY[i][0] * L.e, L.g0 + XY[i][1] * L.e];
function setzePos(e, i) { const [x, y] = pxy(i); e.style.setProperty('--x', (x - L.sd / 2) + 'px'); e.style.setProperty('--y', (y - L.sd / 2) + 'px'); }
function punktBei(ev) {
  const r = brett.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
  let best = -1, bd = L.e * .5;
  for (let i = 0; i < 24; i++) { const [px, py] = pxy(i), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } }
  return best;
}

// ---------- Brett zeichnen: Nussbaumrahmen, Leder, Messinglinien, Mulden ----------
const TEX = {};
function lederTextur(n) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  g.fillStyle = '#4a101a'; g.fillRect(0, 0, n, n);
  const img = g.getImageData(0, 0, n, n), D = img.data, nz = T.vnoise(77), nz2 = T.vnoise(91), nz3 = T.vnoise(23), r = T.rng(5);
  const f = 1 / 5.5, f2 = 1 / 2.6;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4;
    const gross = nz(x / n * 3.2, y / n * 3.2) - .5;
    // Narbung: Höckerchen, von oben links beleuchtet (Prägung)
    const b1 = nz2(x * f, y * f), b2 = nz2((x + 1.3) * f, (y + 1.3) * f);
    const c1 = nz3(x * f2, y * f2), c2 = nz3((x + 1) * f2, (y + 1) * f2);
    const v = gross * 24 + (b1 - b2) * 70 + (c1 - c2) * 22 - Math.pow(1 - b1, 4) * 12 + (r() - .5) * 5 + 4;
    D[k] += v; D[k + 1] += v * .32; D[k + 2] += v * .42;
  }
  g.putImageData(img, 0, 0);
  return c;
}
function zeichneBrett() {
  const c = $('#lederbrett'), d = Math.min(devicePixelRatio || 1, 2), B = L.B, m = L.m, e = L.e;
  c.width = Math.round(B * d); c.height = Math.round(B * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const nB = Math.round(B);
  if (TEX.B !== nB) {
    TEX.B = nB;
    TEX.rahmen = T.holz(nB, nB, {seed: 31, base: '#43230f', dark: '14,6,2', light: '150,92,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.leder = lederTextur(Math.min(1100, Math.round((B - 2 * m) * d)));
  }
  g.drawImage(TEX.rahmen, 0, 0, B, B);
  const kante = g.createLinearGradient(0, 0, B, B);
  kante.addColorStop(0, 'rgba(255,220,170,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, B, B);
  // Messingeinlage im Rahmen
  const gold = g.createLinearGradient(0, 0, B, B);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, m * .06); g.strokeRect(m * .14, m * .14, B - m * .28, B - m * .28);
  // Leder, leicht eingelassen
  const lw = B - 2 * m, rr = e * .12;
  g.save();
  g.beginPath(); g.roundRect ? g.roundRect(m, m, lw, lw, rr) : g.rect(m, m, lw, lw); g.clip();
  g.drawImage(TEX.leder, m, m, lw, lw);
  const lampe = g.createRadialGradient(B * .4, B * .36, 0, B * .4, B * .36, B * .75);
  lampe.addColorStop(0, 'rgba(255,190,160,.12)'); lampe.addColorStop(.55, 'rgba(0,0,0,0)'); lampe.addColorStop(1, 'rgba(0,0,0,.45)');
  g.fillStyle = lampe; g.fillRect(m, m, lw, lw);
  // Innenschatten an der Lederkante
  g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = e * .35; g.lineWidth = e * .3; g.strokeStyle = 'rgba(0,0,0,.6)';
  g.strokeRect(m - e * .15, m - e * .15, lw + e * .3, lw + e * .3);
  g.restore();
  g.strokeStyle = gold; g.lineWidth = Math.max(1.2, m * .05); g.strokeRect(m - 1, m - 1, lw + 2, lw + 2);
  // Messinglinien
  const lwid = Math.max(2, e * .065);
  const linie = (a, b) => {
    const [x1, y1] = pxy(a), [x2, y2] = pxy(b);
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(18,2,5,.7)'; g.lineWidth = lwid + 3; g.beginPath(); g.moveTo(x1, y1 + 1); g.lineTo(x2, y2 + 1); g.stroke();
    g.strokeStyle = gold; g.lineWidth = lwid; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = 'rgba(255,246,210,.55)'; g.lineWidth = lwid * .28;
    const ox = y1 === y2 ? 0 : -lwid * .22, oy = y1 === y2 ? -lwid * .22 : 0;
    g.beginPath(); g.moveTo(x1 + ox, y1 + oy); g.lineTo(x2 + ox, y2 + oy); g.stroke();
  };
  for (const mm of M.MILLS) linie(mm[0], mm[2]);
  // Mulden mit Messingring
  for (let i = 0; i < 24; i++) {
    const [x, y] = pxy(i), R = e * .21;
    g.fillStyle = 'rgba(15,2,4,.65)'; g.beginPath(); g.arc(x, y + 1.5, R + 2, 0, 7); g.fill();
    g.fillStyle = gold; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    const mul = g.createRadialGradient(x, y - R * .25, 0, x, y, R * .78);
    mul.addColorStop(0, '#100205'); mul.addColorStop(.7, '#2a070d'); mul.addColorStop(1, '#4a121b');
    g.fillStyle = mul; g.beginPath(); g.arc(x, y, R * .74, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = R * .12; g.beginPath(); g.arc(x, y, R * .7, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = R * .08; g.beginPath(); g.arc(x, y, R * .93, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  }
  // Nieten in den Lederecken
  for (const [x, y] of [[m + e * .25, m + e * .25], [B - m - e * .25, m + e * .25], [m + e * .25, B - m - e * .25], [B - m - e * .25, B - m - e * .25]]) {
    const n = g.createRadialGradient(x - 1, y - 1.5, 0, x, y, e * .08);
    n.addColorStop(0, '#fff6d0'); n.addColorStop(.5, '#d6a648'); n.addColorStop(1, '#6a4612');
    g.fillStyle = n; g.beginPath(); g.arc(x, y, e * .075, 0, 7); g.fill();
  }
  // Koordinaten auf dem Rahmen
  g.fillStyle = 'rgba(240,210,140,.9)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `500 ${Math.round(m * .4)}px Jost, "Segoe UI", sans-serif`;
  const schreib = (t, x, y, rot) => { g.save(); g.translate(x, y); if (rot) g.rotate(Math.PI); g.fillText(t, 0, 0); g.restore(); };
  for (let k = 0; k < 7; k++) {
    const p = L.g0 + k * e;
    schreib('abcdefg'[k], p, B - m * .56, false); schreib(String(7 - k), m * .56, p, false);
    if (G && G.dreh) { schreib('abcdefg'[k], p, m * .56, true); schreib(String(7 - k), B - m * .56, p, true); }
  }
}
const punktName = i => 'abcdefg'[XY[i][0]] + (7 - XY[i][1]);

// ---------- Steine ----------
function stein(c, i) { const e = el('div', 'stein'); e.innerHTML = stHtml(c); e.dataset.c = c; setzePos(e, i); return e; }
function aufstellen() {
  steine.innerHTML = ''; STEIN.clear();
  for (let i = 0; i < 24; i++) if (G.s.b[i]) { const e = stein(G.s.b[i], i); steine.appendChild(e); STEIN.set(i, e); }
}
function welle(i) { const w = el('div', 'welle'); setzePos(w, i); brett.appendChild(w); setTimeout(() => w.remove(), 750); }
function boardXY(elm) {
  const br = brett.getBoundingClientRect(), r = elm.getBoundingClientRect();
  return [r.left + r.width / 2 - br.left, r.top + r.height / 2 - br.top, r.width];
}
const tr = (x, y, s = 1) => `translate3d(${(x - L.sd / 2).toFixed(1)}px,${(y - L.sd / 2).toFixed(1)}px,0) scale(${s.toFixed(3)})`;
function bogen(e, sx, sy, ss, tx, ty, dauer, hoch) {
  const mx = (sx + tx) / 2, my = Math.min(sy, ty) - L.e * hoch;
  e.classList.add('notr');
  const a = e.animate([{transform: tr(sx, sy, ss)}, {transform: tr(mx, my, 1.32), offset: .55}, {transform: tr(tx, ty, .95), offset: .88}, {transform: tr(tx, ty, 1)}],
    {duration: dauer, easing: 'cubic-bezier(.35,.1,.3,1)'});
  a.onfinish = () => e.classList.remove('notr');
}
// Aktion sichtbar machen; gibt die Dauer zurück, bis der Stein liegt
function animieren(vor, z, nach) {
  const c = vor.turn;
  if (z.typ === 'setzen') {
    const e = stein(c, z.to); steine.appendChild(e); STEIN.set(z.to, e);
    const [tx, ty] = pxy(z.to), minis = panelVon(c).querySelectorAll('.vorrat .mini'), mini = minis[minis.length - 1];
    let sx = tx, sy = ty - L.e * 2.5, ss = 1.3;
    if (mini) { const [x, y, w] = boardXY(mini); sx = x; sy = y; ss = w / L.sd; mini.style.visibility = 'hidden'; }
    bogen(e, sx, sy, ss, tx, ty, 640, 1.3);
    setTimeout(() => { ton.setzen(); welle(z.to); }, 560);
    return 620;
  }
  if (z.typ === 'ziehen') {
    const e = STEIN.get(z.from); STEIN.delete(z.from); STEIN.set(z.to, e);
    e.classList.remove('sel', 'kann', 'zieh');
    const sprung = M.phase(vor, c) === 'springen' && !M.NB[z.from].includes(z.to);
    if (sprung && !e.style.transform) {
      const [sx, sy] = pxy(z.from), [tx, ty] = pxy(z.to);
      setzePos(e, z.to); bogen(e, sx, sy, 1, tx, ty, 620, 1.1);
      setTimeout(() => { ton.setzen(); welle(z.to); }, 540);
      return 600;
    }
    e.style.transform = ''; setzePos(e, z.to);
    setTimeout(ton.setzen, 330);
    return 400;
  }
  // nehmen: Stein hebt ab und fliegt in die Beute des Nehmenden
  const e = STEIN.get(z.at); STEIN.delete(z.at);
  if (e) {
    e.classList.remove('nehmbar', 'kann', 'sel');
    const [x, y] = pxy(z.at), tray = panelVon(c).querySelector('.beute'), zahl = tray.querySelectorAll('.mini').length;
    const md = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--md')) || 30, gedreht = !!panelVon(c).style.transform;
    const [cx, ty, tw] = boardXY(tray), ab = -tw / 2 + L.u * .8 + md * (.5 + zahl * .72), tx = cx + (gedreht ? -ab : ab), ts = md / L.sd;
    e.classList.add('notr');
    const a = e.animate([{transform: tr(x, y, 1)}, {transform: tr(x, y - L.e * .35, 1.28), offset: .22}, {transform: tr(tx, ty, ts), opacity: 1, offset: .92}, {transform: tr(tx, ty, ts), opacity: 0}],
      {duration: 900, easing: 'cubic-bezier(.45,.05,.3,1)'});
    a.onfinish = () => e.remove();
    const r = brett.getBoundingClientRect();
    ton.heben(); setTimeout(ton.schlagen, 120);
    T.funken(r.left + x, r.top + y, 26);
  }
  return 0;
}

// Grosses «Mühle!» auf dem Brett, zur Seite des Spielers gedreht
function banner(c) {
  const b = el('div', 'banner'), mensch = G.pl[c].cpu == null;
  b.innerHTML = T.doppelt(`<b>Mühle!</b>${mensch && !T.geteilt() ? '<small>Nimm einen Stein</small>' : `<small>${esc(G.pl[c].name)} nimmt einen Stein</small>`}`);
  if (G.dreh && c !== G.unten) b.classList.add('gedreht');
  brett.appendChild(b); setTimeout(() => b.remove(), 2000);
}

// ---------- Markierungen, Mühlen, Pfeil ----------
function mk(i, cls, d) { const e = el('div', 'pk ' + cls); setzePos(e, i); if (d != null) e.style.setProperty('--d', d + 's'); marken.appendChild(e); return e; }
const kannSpielen = () => G && !G.over && !G.denkt && G.pl[G.s.turn].cpu == null && performance.now() >= G.sperreBis;
function letzteAktion() { for (let k = G.hist.length - 1; k >= 0; k--) if (G.hist[k].z.typ !== 'nehmen') return G.hist[k]; return null; }
function markieren() {
  marken.innerHTML = '';
  const s = G.s, mensch = kannSpielen(), ph = M.phase(s), zs = mensch ? M.zuege(s) : [];
  const la = letzteAktion();
  if (la && !G.over) { if (la.z.from != null) mk(la.z.from, 'vonher'); if (STEIN.has(la.z.to)) mk(la.z.to, 'last'); }
  if (G.tipp) { const t = G.tipp; mk(t.typ === 'nehmen' ? t.at : t.to, 'tipp'); if (t.from != null) mk(t.from, 'tipp'); }
  if (mensch && !s.nehmen) {
    if (ph === 'setzen') { for (let i = 0; i < 24; i++) if (!s.b[i]) mk(i, 'frei', (Math.hypot(XY[i][0] - 3, XY[i][1] - 3) * .22).toFixed(2)); }
    else if (G.sel >= 0) for (const to of G.ziele) mk(to, 'ziel');
  }
  const kann = new Set(), nehm = new Set();
  for (const z of zs) { if (z.typ === 'ziehen') kann.add(z.from); if (z.typ === 'nehmen') nehm.add(z.at); }
  STEIN.forEach((e, i) => {
    e.classList.toggle('kann', mensch && kann.has(i) && G.sel !== i);
    e.classList.toggle('sel', i === G.sel);
    e.classList.toggle('nehmbar', mensch && s.nehmen && nehm.has(i));
    e.classList.toggle('geschuetzt', mensch && s.nehmen && !nehm.has(i) && e.dataset.c !== s.turn);
  });
}
let mKey = '';
function muehlenZeichnen(neu, immer) {
  const s = G.s, liste = M.MILLS.filter(mm => s.b[mm[0]] && mm.every(k => s.b[k] === s.b[mm[0]]));
  const key = liste.map(mm => mm.join('-')).join('|');
  if (key === mKey && !immer && !neu) return;
  mKey = key;
  mSvg.innerHTML = liste.map(mm => {
    const [x1, y1] = pxy(mm[0]), [x2, y2] = pxy(mm[2]), istNeu = neu && neu.some(n => n.join() === mm.join());
    return `<path class="ml${istNeu ? ' neu' : ''}" pathLength="1" d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${(L.e * .12).toFixed(1)}"/>`;
  }).join('');
}
function pfeil(z) {
  if (!z || z.from == null) { pfeile.innerHTML = ''; return; }
  const [ax, ay] = pxy(z.from), [bx, by] = pxy(z.to), len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
  const k = L.e * .32, ex = bx - ux * k, ey = by - uy * k, px = -uy, py = ux, w = L.e * .2;
  pfeile.innerHTML = `<path class="pfeil" pathLength="1" d="M${ax + ux * k} ${ay + uy * k}L${ex} ${ey}" stroke-width="${(L.e * .1).toFixed(1)}"/>` +
    `<polygon class="pfeilk" points="${bx - ux * L.e * .12},${by - uy * L.e * .12} ${ex + px * w},${ey + py * w} ${ex - px * w},${ey - py * w}"/>`;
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
  sec.innerHTML = `<div class="wer"><div class="ava" style="--f:${sp.farbe}">${stHtml(c)}</div>` +
    `<div class="nm"><b>${esc(sp.name)}</b><small>${esc(sp.info)}</small></div><span class="amzug">am Zug</span></div>` +
    `<div class="vorrat-k"><span>Vorrat</span><i></i></div><div class="vorrat"></div><div class="beute"></div><div class="status"></div>` +
    (mensch ? `<div class="angebot"><span>Remis angeboten</span><div><button class="nein">Ablehnen</button><button class="ja">Annehmen</button></div></div>` +
      `<div class="menue"><button data-a="neu">Neue Partie</button><button data-a="sammlung">Zur Spielesammlung</button>` +
      `<button data-a="ton">${T.tonAn() ? 'Ton aus' : 'Ton an'}</button><button data-a="aufgeben" class="rot">Aufgeben</button></div>` +
      `<div class="knoepfe"><button data-a="tipp">${ICON.tipp}Tipp</button>` +
      (G.modus === 'cpu' ? `<button data-a="zurueck">${ICON.zurueck}Zurück</button>` : `<button data-a="remis">${ICON.remis}Remis</button>`) +
      `<button data-a="menue" aria-label="Menü">${ICON.menue}</button></div>` : '');
}
function vorratZeigen(c, einflug) {
  const box = panelVon(c).querySelector('.vorrat'), n = G.s.hand[c];
  box.querySelectorAll('.mini[style*="hidden"]').forEach(m => m.remove());
  while (box.children.length > n) box.lastElementChild.remove();
  let k = 0;
  while (box.children.length < n) { const m = el('div'); m.innerHTML = stHtml(c, 'mini'); const st = m.firstElementChild; st.style.setProperty('--d', (einflug ? .35 + k++ * .07 : 0) + 's'); box.appendChild(st); }
  panelVon(c).querySelector('.vorrat-k i').textContent = n ? String(n) : `${G.s.auf[c]} auf dem Brett`;
}
function beuteZeigen(c, verz) {
  const box = panelVon(c).querySelector('.beute'), g = anders(c), n = 9 - G.s.auf[g] - G.s.hand[g];
  while (box.children.length > n) box.lastElementChild.remove();
  while (box.children.length < n) { const m = el('div'); m.innerHTML = stHtml(g, 'mini'); const st = m.firstElementChild; st.style.animationDelay = (verz || 0) + 's'; box.appendChild(st); }
}
function panelsAktualisieren(opt = {}) {
  const s = G.s;
  for (const c of ['w', 'b']) {
    const sec = panelVon(c), dran = !G.over && s.turn === c, mensch = G.pl[c].cpu == null;
    sec.classList.toggle('aktiv', dran);
    const st = sec.querySelector('.status');
    let txt = '', cls = 'status';
    if (G.over) txt = '';
    else if (!mensch && G.denkt && dran) { if (!st.querySelector('.denkt')) st.innerHTML = '<span class="denkt">denkt nach <span></span><span></span><span></span></span>'; st.className = 'status'; txt = null; }
    else if (G.meldung && G.meldung.c === c) txt = G.meldung.t;
    else if (dran && s.nehmen) { txt = mensch ? 'Mühle! Nimm einen Stein' : 'Mühle!'; cls = 'status muehle'; }
    else if (dran && mensch) { const ph = M.phase(s); txt = ph === 'setzen' ? 'Setze einen Stein' : ph === 'springen' ? 'Nur noch 3 Steine – du darfst springen' : 'Ziehe einen Stein'; }
    if (txt !== null && (st.textContent !== txt || st.className !== cls)) { st.textContent = txt; st.className = cls; }
    const kn = sec.querySelector('.knoepfe');
    if (kn) {
      kn.querySelector('[data-a="tipp"]').disabled = G.over || !dran || !mensch || G.denkt;
      const zb = kn.querySelector('[data-a="zurueck"]'); if (zb) zb.disabled = G.over || G.denkt || !G.hist.some(h => h.c === c);
      const rb = kn.querySelector('[data-a="remis"]'); if (rb) rb.disabled = G.over || G.hist.length < 6;
    }
    vorratZeigen(c, opt.einflug);
    beuteZeigen(c, opt.verz);
  }
}
function notiz() {
  const zuege = [];
  for (const h of G.hist) {
    if (h.z.typ === 'nehmen') { if (zuege.length) zuege[zuege.length - 1].t += ' ×' + punktName(h.z.at); continue; }
    zuege.push({c: h.c, t: h.z.typ === 'setzen' ? punktName(h.z.to) : punktName(h.z.from) + '–' + punktName(h.z.to)});
  }
  for (const ol of [nU.querySelector('ol'), nO.querySelector('ol')]) {
    let h = '';
    for (let i = 0; i < zuege.length; i += 2) {
      const a = zuege[i], b = zuege[i + 1], neuA = i === zuege.length - 1, neuB = i + 1 === zuege.length - 1;
      h += `<li><span class="n">${i / 2 + 1}.</span><span class="z${neuA ? ' neu' : ''}">${esc(a.t)}</span><span class="z${neuB ? ' neu' : ''}">${b ? esc(b.t) : ''}</span></li>`;
    }
    ol.innerHTML = h; ol.scrollTop = ol.scrollHeight;
  }
}

// ---------- Partie ----------
function starten() {
  const unten = E.modus === 'cpu' ? anders(E.cpuFarbe) : 'w';
  G = {id: Math.random(), modus: E.modus, s: M.neu(E.springen), pl: {w: spielerFuer('w'), b: spielerFuer('b')}, unten,
    dreh: istTisch() && E.modus === '2', hist: [], sel: -1, ziele: [], tipp: null, denkt: false, over: null, gewertet: true, meldung: null, sperreBis: 0};
  mKey = '';
  layout(); zeichneBrett();
  panelBauen(pU, unten); panelBauen(pO, anders(unten)); T.ecken(pU); T.ecken(pO);
  const gegner = G.modus === 'cpu' ? `gegen ${M.STUFEN[E.stufe].n} · Stufe ${E.stufe + 1} · ≈${ELO[E.stufe]} Elo` : `${esc(G.pl.w.name)} gegen ${esc(G.pl.b.name)}`;
  wap.innerHTML = `<svg class="emb" viewBox="0 0 100 100" aria-hidden="true">${window.ART ? window.ART.muehle : ''}</svg><h3>Mühle</h3><p>${gegner}</p>` +
    `<p class="klein">Je 9 Steine setzen, dann ziehen${E.springen ? ' · mit 3 Steinen springen' : ''}</p>` +
    `<p class="klein">Drei in einer Reihe = Mühle → einen Stein wegnehmen.<br>Wer nur noch 2 Steine hat oder nicht mehr ziehen kann, verliert.</p>`;
  T.ecken(wap);
  ende.classList.remove('an'); ende.innerHTML = ''; pfeil(null);
  aufstellen(); muehlenZeichnen(null, true); markieren(); notiz(); panelsAktualisieren({einflug: true});
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  [350, 520, 690].forEach(t => setTimeout(ton.setzen, t));
  if (G.pl[G.s.turn].cpu != null) setTimeout(() => weiter(), 1400);
}
function aktion(z) {
  const vor = G.s, c = vor.turn, nach = M.spiele(vor, z);
  G.hist.push({s: vor, z, c}); G.s = nach;
  G.sel = -1; G.ziele = []; G.tipp = null; G.meldung = null; pfeil(null);
  for (const sec of [pU, pO]) { const a = sec.querySelector('.angebot'); if (a) a.classList.remove('an'); const mn = sec.querySelector('.menue'); if (mn) mn.classList.remove('an'); }
  const dauer = animieren(vor, z, nach);
  G.sperreBis = performance.now() + dauer;
  const neueMuehle = nach.nehmen && !vor.nehmen ? nach.muehle : null;
  if (z.typ === 'nehmen') muehlenZeichnen();
  else setTimeout(() => {
    if (!G) return;
    muehlenZeichnen(neueMuehle);
    if (neueMuehle) {
      ton.schach(); banner(c);
      const r = brett.getBoundingClientRect();
      for (const mm of neueMuehle) {
        mm.forEach(k => { const e = STEIN.get(k); if (e) { e.classList.remove('glanz'); void e.offsetWidth; e.classList.add('glanz'); } });
        const [x, y] = pxy(mm[1]); T.funken(r.left + x, r.top + y, 40);
      }
    }
  }, dauer);
  markieren(); notiz(); panelsAktualisieren({verz: z.typ === 'nehmen' ? .8 : 0});
  setTimeout(() => { if (G && G.s === nach) { markieren(); panelsAktualisieren(); } }, dauer + 30);
  const st = M.stand(nach);
  if (st) { setTimeout(() => beenden(st), Math.max(dauer, z.typ === 'nehmen' ? 900 : 0) + 300); return; }
  weiter();
}
async function weiter() {
  if (!G || G.over) return;
  const c = G.s.turn, sp = G.pl[c];
  if (sp.cpu == null) return;
  const id = G.id, pos = G.hist.length;
  G.denkt = true; panelsAktualisieren();
  const t0 = performance.now();
  let z = null;
  try { z = await denken(G.s, sp.cpu); } catch (err) { z = null; }
  const mind = G.s.nehmen ? 1100 : 700, rest = Math.max(mind - (performance.now() - t0), G.sperreBis - performance.now() + 150);
  if (rest > 0) await sleep(rest);
  if (!G || G.id !== id || G.over || G.hist.length !== pos) return;
  G.denkt = false;
  const alle = M.zuege(G.s);
  if (!z || !alle.some(a => a.typ === z.typ && a.to === z.to && a.from === z.from && a.at === z.at)) z = alle[Math.floor(Math.random() * alle.length)];
  if (z) aktion(z);
}

// ---------- Eingaben: antippen oder ziehen ----------
let zug = null;
function abwaehlen() { G.sel = -1; G.ziele = []; markieren(); }
brett.addEventListener('pointerdown', e => {
  if (!kannSpielen()) return;
  const i = punktBei(e), s = G.s, c = s.turn;
  if (i < 0) { if (G.sel >= 0) abwaehlen(); return; }
  if (s.nehmen) {
    const z = M.zuege(s).find(a => a.at === i);
    if (z) aktion(z); else { ton.fehler(); const se = STEIN.get(i); if (se && s.b[i] !== c) se.animate([{transform: 'translate3d(var(--x),var(--y),0) translateX(-4px)'}, {transform: 'translate3d(var(--x),var(--y),0) translateX(4px)'}, {transform: 'translate3d(var(--x),var(--y),0)'}], 260); }
    return;
  }
  if (M.phase(s) === 'setzen') { if (!s.b[i]) aktion({typ: 'setzen', to: i}); else ton.fehler(); return; }
  if (G.sel >= 0 && G.ziele.includes(i)) { aktion({typ: 'ziehen', from: G.sel, to: i}); return; }
  if (s.b[i] === c) {
    const ziele = M.zuege(s).filter(z => z.from === i).map(z => z.to);
    if (!ziele.length) { ton.fehler(); if (G.sel >= 0) abwaehlen(); return; }
    const war = G.sel === i;
    if (!war) { G.sel = i; G.ziele = ziele; ton.heben(); markieren(); }
    zug = {i, id: e.pointerId, x0: e.clientX, y0: e.clientY, an: false, war};
    try { brett.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
    return;
  }
  if (G.sel >= 0) { if (s.b[i]) ton.fehler(); abwaehlen(); }
});
brett.addEventListener('pointermove', e => {
  if (!zug || e.pointerId !== zug.id) return;
  const r = brett.getBoundingClientRect();
  if (!zug.an && Math.hypot(e.clientX - zug.x0, e.clientY - zug.y0) > L.e * .2) { zug.an = true; const se = STEIN.get(zug.i); if (se) se.classList.add('zieh'); }
  if (zug.an) {
    const se = STEIN.get(zug.i);
    if (se) se.style.transform = `translate3d(${e.clientX - r.left - L.sd / 2}px,${e.clientY - r.top - L.sd / 2 - L.e * .55}px,0)`;
    const to = punktBei({clientX: e.clientX, clientY: e.clientY - L.e * .55}), ok = to >= 0 && G.ziele.includes(to);
    if (!zug.hv) { zug.hv = el('div', 'pk hover'); marken.appendChild(zug.hv); }
    zug.hv.style.display = ok ? '' : 'none'; if (ok) setzePos(zug.hv, to);
  }
});
function zugEnde(e) {
  if (!zug || e.pointerId !== zug.id) return;
  const z = zug; zug = null;
  if (z.hv) z.hv.remove();
  const se = STEIN.get(z.i);
  if (z.an) {
    const to = punktBei({clientX: e.clientX, clientY: e.clientY - L.e * .55});
    if (se) se.classList.remove('zieh');
    if (to >= 0 && G.ziele.includes(to)) { aktion({typ: 'ziehen', from: z.i, to}); return; }
    if (se) se.style.transform = '';
    if (to !== z.i) ton.fehler();
  } else if (z.war) abwaehlen();
}
brett.addEventListener('pointerup', zugEnde);
brett.addEventListener('pointercancel', zugEnde);

// ---------- Knöpfe ----------
async function knopf(sec, a, b) {
  const c = sec.dataset.c, rot = sec.style.transform ? 180 : 0;
  const menue = sec.querySelector('.menue');
  if (a !== 'menue' && menue) menue.classList.remove('an');
  if (a === 'menue') { ton.knopf(); menue.classList.toggle('an'); return; }
  if (a === 'tipp') {
    if (!kannSpielen() || G.s.turn !== c) return;
    ton.knopf(); G.meldung = {c, t: 'Ich überlege …'}; panelsAktualisieren();
    const id = G.id, pos = G.hist.length, z = await denken(G.s, 3, true);
    if (!G || G.id !== id || G.hist.length !== pos || !z) return;
    G.tipp = z;
    G.meldung = {c, t: 'Vorschlag: ' + (z.typ === 'setzen' ? 'auf ' + punktName(z.to) : z.typ === 'nehmen' ? 'nimm ' + punktName(z.at) : punktName(z.from) + ' nach ' + punktName(z.to))};
    pfeil(z); markieren(); panelsAktualisieren(); ton.tipp();
    return;
  }
  if (a === 'zurueck') {
    if (G.denkt || !G.hist.length) return;
    ton.wisch();
    do { G.s = G.hist.pop().s; } while (G.hist.length && (G.pl[G.s.turn].cpu != null || G.s.nehmen));
    G.gewertet = false; G.sel = -1; G.ziele = []; G.tipp = null; pfeil(null); G.sperreBis = 0;
    G.meldung = {c, t: 'Zurückgenommen – Partie zählt nicht für Elo'};
    aufstellen(); muehlenZeichnen(null, true); markieren(); notiz(); panelsAktualisieren();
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
const TITEL = {'nur noch zwei Steine': 'Gewonnen!', 'kein Zug mehr möglich': 'Eingesperrt!', '50 Züge ohne Mühle': 'Remis',
  'Stellungswiederholung': 'Remis', Aufgabe: 'Aufgegeben', 'Remis vereinbart': 'Remis'};
function beenden(res) {
  if (!G || G.over) return;
  G.over = res; G.denkt = false; G.sel = -1; G.ziele = []; G.tipp = null; pfeil(null);
  markieren(); panelsAktualisieren();
  const w = res.winner, sp = w ? G.pl[w] : null, verl = w ? anders(w) : null;
  if (verl) STEIN.forEach(e => { if (e.dataset.c === verl) e.classList.add('matt'); else { e.classList.remove('glanz'); void e.offsetWidth; e.classList.add('glanz'); } });
  let diff = [null, null];
  const a = G.pl.w, b = G.pl.b, score = w === 'w' ? 1 : w === 'b' ? 0 : .5;
  if (G.gewertet && G.hist.length >= 6) {
    if (G.modus === '2' && a.p && b.p) diff = T.verbuchen(SPIEL, {p: a.p}, {p: b.p}, score);
    else if (G.modus === 'cpu') {
      const m = a.cpu == null ? a : b, cpu = a.cpu == null ? b : a;
      if (m.p) {
        const d = T.verbuchen(SPIEL, {p: m.p}, {cpuElo: ELO[cpu.cpu]}, m === a ? score : 1 - score);
        diff = m === a ? [d[0], null] : [null, d[0]];
      }
    }
  }
  const text = w ? `${esc(sp.name)} gewinnt mit ${NAMEF[w]}` : `Unentschieden – ${esc(res.end)}`;
  const grund = !verl ? '' : res.end === 'Aufgabe' ? `${esc(G.pl[verl].name)} gibt auf` :
    res.end === 'nur noch zwei Steine' ? `${esc(G.pl[verl].name)} hat nur noch zwei Steine` : res.end === 'kein Zug mehr möglich' ? `${esc(G.pl[verl].name)} kann nicht mehr ziehen` : '';
  const eloHtml = ['w', 'b'].map((c, i) => {
    const d = diff[i]; if (!d) return '';
    return `<div><small>${esc(G.pl[c].name)}</small><b data-a="${d.alt}" data-n="${d.neu}">${d.alt}</b><i class="${d.diff >= 0 ? 'plus' : 'minus'}">${d.diff >= 0 ? '+' : '−'}${Math.abs(d.diff)}</i></div>`;
  }).join('');
  const tt = TITEL[res.end] || 'Partie beendet';
  // Jede Seite sieht ihr eigenes Ergebnis: Sieger «Gewonnen!», Verlierer «Verloren»
  const titelFuer = c => !w || !c ? tt : c === w ? 'Gewonnen!' : res.end === 'Aufgabe' ? 'Aufgegeben' : 'Verloren';
  const ich = G.modus === 'cpu' ? (G.pl.w.cpu == null ? 'w' : 'b') : G.dreh ? G.unten : (w || null);
  const haelfte = (cls, c) => `<div class="haelfte ${cls}${w && c && c !== w ? ' verl' : ''}"><h2>${titelFuer(c)}</h2><p>${text}</p>${grund ? `<p>${grund}</p>` : ''}` +
    (eloHtml ? `<div class="elo">${eloHtml}</div>` : (G.gewertet ? '' : '<p style="opacity:.7">Partie ohne Wertung</p>')) +
    `<div class="acts"><button class="brass" data-e="revanche">Revanche</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  ende.innerHTML = G.dreh ? `<div class="karte zwei">${haelfte('oben', anders(G.unten))}<div class="trenn"></div>${haelfte('unten', G.unten)}</div>` : `<div class="karte">${haelfte('', ich)}</div>`;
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
  }, 1000);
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
start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.muehle : '';
T.ecken(start.querySelector('.karte:not(.gegen)')); T.ecken(nU); T.ecken(nO);
startZeichnen();
layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (G) panelsAktualisieren(); }, 150); });
if (document.fonts) document.fonts.ready.then(() => { if (G) zeichneBrett(); });
T.start();
if (Q.has('los')) starten();
// Prüfhaken für Tests
window.__muehle = {get G() { return G; }, E, starten, aktion, beenden, zurAuswahl, layout, M,
  punkt: i => { const r = brett.getBoundingClientRect(), [x, y] = pxy(i); return [r.left + x, r.top + y]; }};
window.__ready = true;
})();
