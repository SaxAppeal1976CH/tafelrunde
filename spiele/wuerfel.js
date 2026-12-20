// Fünf Würfel für den Spieletisch: 1–6 Spieler (Menschen und Computer), Spielblock, Bestwert und Bestenliste.
(function () {
'use strict';
const T = window.Tafel, R = window.Wuerfel;
const {$, el, esc, clamp, ton} = T;
const SPIEL = 'wuerfel';
const BKEY = 'tafelrunde.wuerfel.besten';
const STUFEN = [{n: 'Glückspilz', d: 'würfelt aus dem Bauch'}, {n: 'Würfler', d: 'denkt einen Wurf voraus'}, {n: 'Würfelkönig', d: 'rechnet alles durch'}];
const PIPS = {1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]};
const ROT = {1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180]};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pips = v => Array.from({length: 9}, (_, i) => `<i${PIPS[v].includes(i) ? ' class="on"' : ''}></i>`).join('');
const mini = v => `<span class="mw">${pips(v)}</span>`;
function zufall() { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + a[0] % 6; } catch (e) { return 1 + Math.floor(Math.random() * 6); } }

const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}]}, T.store.get('tafelrunde.wuerfel.wahl', {}));
const merken = () => T.store.set('tafelrunde.wuerfel.wahl', E);

const spiel = $('#spiel'), blockE = $('#block'), tab = $('#tab'), band = $('#band'), schale = $('#schale'), leiste = $('#leiste'), bar = $('#bar');
const wl = $('#wl'), ende = $('#ende'), start = $('#start'), hinweise = [...document.querySelectorAll('#schale .hinweis')], block2 = $('#block2'), bar2 = $('#bar2');
let G = null, L = null;
// Zu zweit am Tisch (jeder an einem kurzen Ende): Brett in der Mitte, an beiden Enden eine Liste und eine Bedienleiste
const zwei = () => !!(G && G.zwei), amZug = () => G.pl[G.dran], obenDran = () => zwei() && amZug().sitz === 'o';
const BARS = [bar, bar2], bars = () => zwei() ? BARS : [bar], barVon = sitz => zwei() && sitz === 'o' ? bar2 : bar;
const tabs = () => zwei() ? [...spiel.querySelectorAll('.paar .tab')] : [tab];
const seiteVon = e => { const b = e.closest('#block2,#bar2'); return b ? 'o' : 'u'; };
const WF = [];

// ---------- Spieler und Wertung ----------
const besten = () => T.store.get(BKEY, []);
function stats(p) {
  const n = T.profile.partien(p, SPIEL), best = (p.best && p.best[SPIEL]) || 0, sum = (p.summe && p.summe[SPIEL]) || 0;
  return {n, best, avg: n ? Math.round(sum / n) : 0};
}
const infoText = p => { const s = stats(p); return s.n ? `Bestwert ${s.best} · Schnitt ${s.avg} · ${s.n} Partien` : 'noch keine Partie'; };
function spielerAus(e, i, liste) {
  liste = liste || E.spieler;
  if (e.typ === 'c') {
    const vorher = liste.filter((x, j) => j < i && x.typ === 'c' && x.stufe === e.stufe).length;
    return {cpu: e.stufe, p: null, name: STUFEN[e.stufe].n + (vorher ? ' ' + (vorher + 1) : ''), farbe: '#5d6f86', sitz: e.sitz, info: `Computer · Stufe ${e.stufe + 1}`};
  }
  const p = e.id && e.id !== 'gast' ? T.profile.hol(e.id) : null;
  if (p) return {cpu: null, p, name: cap(p.name), farbe: p.farbe, sitz: e.sitz, info: infoText(p)};
  const gaeste = liste.filter((x, j) => j < i && x.typ === 'm' && x.id === 'gast').length;
  return {cpu: null, p: null, name: e.id === 'gast' ? 'Gast' + (gaeste ? ' ' + (gaeste + 1) : '') : `Spieler ${i + 1}`,
    farbe: T.FARBEN[i % T.FARBEN.length], sitz: e.sitz, info: 'ohne Wertung', leer: !e.id};
}
const avaHtml = sp => sp.cpu != null ? mini(sp.cpu + 4) : esc((sp.name[0] || '?').toUpperCase());
const paHtml = sp => `<i class="pa${sp.cpu != null ? ' cpu' : ''}" style="--f:${sp.farbe}">${avaHtml(sp)}</i>`;

// ---------- Neue Partie (Auswahl) ----------
const istTisch = () => window.TafelSeite ? window.TafelSeite.tisch() : Math.min(innerWidth, innerHeight) >= 600; // Tisch quer oder hoch: Spieler oben + unten
const Mh = window.Mehr, TS = window.TafelSeite || {};
const CFG = {spiel: SPIEL, E, merken, min: 1, max: 6, stufen: STUFEN, info: infoText, pa: paHtml};
function startZeichnen() {
  Mh.zeichnen(CFG, start, startZeichnen);
  const bl = besten().slice(0, 5), ol = start.querySelector('.besten ol');
  ol.innerHTML = bl.map((x, i) => { const d = new Date(x.t); return `<li><i>${i + 1}.</i><b>${x.p}</b><span>${esc(x.n)}</span><small>${d.getDate()}.${d.getMonth() + 1}.${String(d.getFullYear()).slice(2)}</small></li>`; }).join('');
  if (!bl.length) ol.outerHTML = '<ol></ol><p>Noch leer – die erste Partie setzt den Massstab.</p>';
  start.querySelector('.besten').querySelectorAll('p').forEach((p, i, a) => { if (bl.length || i < a.length - 1) p.remove(); });
  start.querySelector('.motorinfo').innerHTML = 'Drei Würfe pro Zug: gute Würfel antippen und behalten. 13 Zeilen füllen – oben gibt es ab 63 Punkten 35 Bonus.' +
    (E.spieler.some(e => e.typ === 'c') ? '<br><b>Computer antippen = Stufe wechseln</b>' : '');
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (await Mh.klick(CFG, b, startZeichnen)) return;
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Aufbau und Masse ----------
function layout() {
  const W = innerWidth, H = innerHeight, quer = W / H >= 1.15;
  if (zwei()) { layoutZwei(W, H); return; }
  let u = quer ? Math.min(W / 192, H / 108) : Math.min(W / 82, H / 150);
  u = Math.max(u, 3.4);
  document.documentElement.style.setProperty('--u', u + 'px');
  const pad = Math.max(10, u * 2.4), gap = Math.max(8, u * 1.5), n = G ? G.pl.length : 2;
  let blk, sch, lst, br, s, fr;
  if (quer) {
    const bw = Math.min(W * .42, u * (38 + 11 * n));
    blk = [pad, pad, bw, H - 2 * pad];
    const rx = pad + bw + gap, rw = W - rx - pad, barH = Math.max(62, u * 9.4);
    s = Math.min(rw * .092, (H - 2 * pad - barH) * .112);
    const lh = s * 1.42, th = H - 2 * pad - barH - lh - 2 * gap, lw = Math.min(rw, s * 7.4);
    sch = [rx, pad, rw, th]; lst = [rx + (rw - lw) / 2, pad + th + gap, lw, lh]; br = [rx, H - pad - barH, rw, barH];
    fr = s * .46;
  } else {
    const tw = W - 2 * pad, th = Math.min(tw * .54, H * .25);
    s = Math.min(tw * .14, th * .24);
    const lh = s * 1.4, lw = Math.min(tw, s * 7.4), g2 = gap * .7;
    sch = [pad, pad, tw, th]; lst = [pad + (tw - lw) / 2, pad + th + g2, lw, lh];
    const barH = Math.max(96, u * 18), by = lst[1] + lh + g2;
    br = [pad, by, tw, barH];
    blk = [pad, by + barH + g2, tw, H - (by + barH + g2) - pad];
    fr = s * .36;
  }
  const setz = (e, r) => Object.assign(e.style, {left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px'});
  setz(blockE, blk); setz(schale, sch); setz(leiste, lst); setz(bar, br);
  bar.classList.toggle('eng', !quer && br[2] < u * 110);
schale.style.setProperty('--fr', fr + 'px');
  spiel.style.setProperty('--s', s + 'px');
  // Spielblock: Zeilenhöhe aus der Höhe, Spaltenbreiten aus der Breite
  const ih = blk[3] - u * 2.2 - 2, rh = quer ? ih / (16 + 1.3 + .15) : Math.max(24, ih / (16 + 1.3 + .15));
  blockE.classList.toggle('roll', !quer && rh * 17.45 > ih + 1);
  blockE.style.setProperty('--rh', rh + 'px');
  blockE.classList.toggle('eng', rh < 30 || blk[2] / (n + 2.6) < rh * 1.6);
  const cw = Math.min(u * 11.5, (blk[2] - u * 2.2) * .62 / n);
  tab.style.setProperty('--cw', cw + 'px');
  tabs().forEach(x => x.style.setProperty('--cw', cw + 'px'));
  // Spielende über Schale und Leiste
  if (quer) Object.assign(ende.style, {left: sch[0] + 'px', top: sch[1] + 'px', width: sch[2] + 'px', height: (br[1] + br[3] - sch[1]) + 'px'});
  else Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  fertigLegen({W, H, u, s, fr, quer, sch, lst,
    slots: [0, 1, 2, 3, 4].map(j => [lst[0] + lst[2] / 2 + (j - 2) * s * 1.3, lst[1] + lst[3] / 2])});
}
// Hochformat zu zweit: quadratisches Brett in der Mitte, die 5 Ablagefelder einmal daneben (von beiden Enden gleich weit weg)
function layoutZwei(W, H) {
  const u = Math.max(3.4, Math.min(W / 108, H / 192)), n = G.pl.length;
  document.documentElement.style.setProperty('--u', u + 'px');
  const pad = Math.max(6, u * 1.6), g = Math.max(6, u * 1.2), barH = Math.max(54, u * 9.2), SK = .124;
  let bs = Math.min(H * .42, (W - 2 * pad - g) / (1 + SK * 1.42));
  const listH = () => (H - bs) / 2 - pad - barH - 2 * g, innen = () => listH() - u * 2.2 - 2;
  // zu niedrig für 8 Zeilen: vier kurze Spalten statt zwei
  if (innen() / 9.45 < 30) { const alt = bs; bs = Math.min(bs, Math.max(H * .35, H - 2 * (pad + barH + 2 * g + u * 2.2 + 2 + 30 * 9.45))); if (innen() / 9.45 < 26) bs = alt; }
  const teile = innen() / 9.45 >= 26 ? 2 : 4, zeilen = teile === 2 ? 9.45 : 5.45;
  if (teile === 4 && innen() / zeilen < 26) bs = Math.max(H * .3, H - 2 * (pad + barH + 2 * g + u * 2.2 + 2 + 26 * zeilen));
  const s = bs * SK, lw = s * 1.42, lh = s * 6.7, x0 = (W - bs - g - lw) / 2, y0 = (H - bs) / 2, rh = innen() / zeilen;
  const sch = [x0, y0, bs, bs], lst = [x0 + bs + g, (H - lh) / 2, lw, lh], w = W - 2 * pad, fr = s * .38;
  const setz = (e, x, y, b, h) => Object.assign(e.style, {left: x + 'px', top: y + 'px', width: b + 'px', height: h + 'px'});
  setz(schale, ...sch); setz(leiste, ...lst);
  setz(blockE, pad, H - pad - listH(), w, listH()); setz(block2, pad, pad, w, listH());
  setz(bar, pad, y0 + bs + g, w, barH); setz(bar2, pad, y0 - g - barH, w, barH);
  BARS.forEach(b => b.classList.remove('eng'));
  schale.style.setProperty('--fr', fr + 'px'); spiel.style.setProperty('--s', s + 'px');
  const tw = (w - u * 2.2 - u - (teile - 1) * u * 1.6) / teile, cw = Math.min(u * 12, tw * .5 / n);
  [blockE, block2].forEach(B => { B.style.setProperty('--rh', rh + 'px'); B.style.setProperty('--teile', teile); B.style.setProperty('--cw', cw + 'px'); B.classList.remove('roll'); B.classList.toggle('vier', teile === 4); B.classList.toggle('eng', tw - n * cw < rh * 6); });
  Object.assign(ende.style, {left: '0px', top: '0px', width: W + 'px', height: H + 'px'});
  const neu = L && L.teile !== teile;
  if (neu) { L.teile = teile; if (spiel.querySelector('.paar')) { blockBauen(); blockAktualisieren(); } }
  fertigLegen({W, H, u, s, fr, quer: false, teile, sch, lst, slots: [0, 1, 2, 3, 4].map(j => [lst[0] + lw / 2, H / 2 + (j - 2) * s * 1.3])});
}
function fertigLegen(neu) {
  const alt = L, {s, fr, sch, lst} = neu;
  L = Object.assign(neu, {TR: {x: sch[0] + fr, y: sch[1] + fr, w: sch[2] - 2 * fr, h: sch[3] - 2 * fr}});
  leiste.querySelectorAll('.slot').forEach(x => x.remove());
  L.slots.forEach(([x, y]) => { const sl = el('i', 'slot'); sl.style.left = (x - lst[0]) + 'px'; sl.style.top = (y - lst[1]) + 'px'; leiste.appendChild(sl); });
  if (!alt || alt.sch[2] !== sch[2] || alt.sch[3] !== sch[3] || TEX.zwei !== zwei()) schaleZeichnen();
  if (G) { colsSetzen(); WF.forEach(w => { w.e.classList.add('still'); if (w.ort === 'schale') platziere(w, w.nx, w.ny, w.r); }); leisteOrdnen(true); requestAnimationFrame(() => WF.forEach(w => w.e.classList.remove('still'))); bandSetzen(); }
}

// ---------- Schale zeichnen: Nussbaumrahmen, Messing, grünes Leder ----------
const TEX = {};
function lederGruen(nw, nh) {
  const c = document.createElement('canvas'); c.width = nw; c.height = nh;
  const g = c.getContext('2d');
  g.fillStyle = '#0f3a2a'; g.fillRect(0, 0, nw, nh);
  const img = g.getImageData(0, 0, nw, nh), D = img.data, nz = T.vnoise(61), nz2 = T.vnoise(83), nz3 = T.vnoise(29), r = T.rng(9);
  const f = 1 / 5.2, f2 = 1 / 2.5;
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const k = (y * nw + x) * 4;
    const gross = nz(x / nw * 3, y / nh * 2) - .5;
    const b1 = nz2(x * f, y * f), b2 = nz2((x + 1.3) * f, (y + 1.3) * f), c1 = nz3(x * f2, y * f2), c2 = nz3((x + 1) * f2, (y + 1) * f2);
    const v = gross * 22 + (b1 - b2) * 60 + (c1 - c2) * 18 - Math.pow(1 - b1, 4) * 10 + (r() - .5) * 5 + 2;
    D[k] += v * .35; D[k + 1] += v * .8; D[k + 2] += v * .6;
  }
  g.putImageData(img, 0, 0);
  return c;
}
function schaleZeichnen() {
  const c = $('#filz'), d = Math.min(devicePixelRatio || 1, 2), [, , w, h] = L.sch, fr = L.fr, s = L.s;
  c.width = Math.round(w * d); c.height = Math.round(h * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  TEX.zwei = zwei();
  const R0 = s * .3, key = Math.round(w) + 'x' + Math.round(h);
  if (TEX.key !== key) {
    TEX.key = key;
    TEX.holz = T.holz(Math.round(w), Math.round(h), {seed: 41, base: '#43230f', dark: '14,6,2', light: '150,92,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.leder = lederGruen(Math.min(1300, Math.round((w - 2 * fr) * Math.min(d, 1.5))), Math.min(900, Math.round((h - 2 * fr) * Math.min(d, 1.5))));
  }
  const rr = (x, y, ww, hh, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, ww, hh, r); else g.rect(x, y, ww, hh); };
  g.save(); rr(0, 0, w, h, R0); g.clip();
  g.drawImage(TEX.holz, 0, 0, w, h);
  const kante = g.createLinearGradient(0, 0, w, h);
  kante.addColorStop(0, 'rgba(255,220,170,.16)'); kante.addColorStop(.5, 'rgba(0,0,0,0)'); kante.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = kante; g.fillRect(0, 0, w, h);
  g.restore();
  const gold = g.createLinearGradient(0, 0, w, h);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, fr * .06); rr(fr * .18, fr * .18, w - fr * .36, h - fr * .36, R0 * .8); g.stroke();
  // Leder, eingelassen
  const lx = fr, ly = fr, lw = w - 2 * fr, lh = h - 2 * fr, lr = s * .16;
  g.save(); rr(lx, ly, lw, lh, lr); g.clip();
  g.drawImage(TEX.leder, lx, ly, lw, lh);
  const lampe = g.createRadialGradient(w * .42, h * .38, 0, w * .42, h * .38, Math.max(w, h) * .7);
  lampe.addColorStop(0, 'rgba(200,255,220,.08)'); lampe.addColorStop(.55, 'rgba(0,0,0,0)'); lampe.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = lampe; g.fillRect(lx, ly, lw, lh);
  // Goldprägung in der Mitte oben
  g.globalAlpha = .32; g.fillStyle = gold; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${Math.round(s * .22)}px Cinzel, Georgia, serif`;
  g.lineWidth = 1; g.strokeStyle = gold;
  if (zwei()) [0, Math.PI].forEach(r => { g.save(); g.translate(w / 2, h / 2); g.rotate(r); g.fillText('T A F E L R U N D E', 0, s * .34); g.beginPath(); g.moveTo(-s * 1.6, 0); g.lineTo(s * 1.6, 0); g.stroke(); g.restore(); });
  else { g.fillText('T A F E L R U N D E', w / 2, ly + s * .5); g.beginPath(); g.moveTo(w / 2 - s * 1.6, ly + s * .78); g.lineTo(w / 2 + s * 1.6, ly + s * .78); g.stroke(); }
  g.globalAlpha = 1;
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = s * .3; g.lineWidth = s * .3; g.strokeStyle = 'rgba(0,0,0,.6)';
  rr(lx - s * .15, ly - s * .15, lw + s * .3, lh + s * .3, lr); g.stroke();
  g.restore();
  g.strokeStyle = gold; g.lineWidth = Math.max(1.2, fr * .05); rr(lx - 1, ly - 1, lw + 2, lh + 2, lr); g.stroke();
  for (const [x, y] of [[lx + s * .22, ly + s * .22], [lx + lw - s * .22, ly + s * .22], [lx + s * .22, ly + lh - s * .22], [lx + lw - s * .22, ly + lh - s * .22]]) {
    const n = g.createRadialGradient(x - 1, y - 1.5, 0, x, y, s * .07);
    n.addColorStop(0, '#fff6d0'); n.addColorStop(.5, '#d6a648'); n.addColorStop(1, '#6a4612');
    g.fillStyle = n; g.beginPath(); g.arc(x, y, s * .065, 0, 7); g.fill();
  }
}
function papierTextur() {
  const n = 384, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), img = g.createImageData(n, n), D = img.data, nz = T.vnoise(12), r = T.rng(4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4, v = (nz(x / 40, y / 40) - .5) * 14 + (nz(x / 6, y / 6) - .5) * 6 + (r() - .5) * 8;
    D[k] = 241 + v; D[k + 1] = 230 + v; D[k + 2] = 203 + v * 1.1; D[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.globalAlpha = .06; g.strokeStyle = '#7a5a30';
  for (let i = 0; i < 140; i++) { const x = r() * n, y = r() * n, a = r() * 6.28, l = 4 + r() * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  return c.toDataURL('image/jpeg', .9);
}

// ---------- Spielblock ----------
const ZWEI_TEILE = {2: [['Zahlen', 'k1 k2 k3 k4 k5 k6 so bo'], ['Figuren', 'dp vp fh ks gs fg ch tot']],
  4: [['Zahlen', 'k1 k2 k3 k4'], ['', 'k5 k6 so bo'], ['Figuren', 'dp vp fh ks'], ['', 'gs fg ch tot']]};
// Liste für ein Tischende: eigene Spalte zuerst, daneben die Punkte der anderen
function listeZwei(sitz) {
  const ord = G.pl.map((_, j) => j).sort((a, b) => (G.pl[a].sitz === sitz ? 0 : 1) - (G.pl[b].sitz === sitz ? 0 : 1) || a - b);
  const fr = j => G.pl[j].sitz === sitz ? '' : ' data-fremd', zellen = k => ord.map(j => `<td data-k="${k}" data-p="${j}"${fr(j)}><span></span></td>`).join('');
  const reihe = k => {
    if (k === 'so') return `<tr class="s so"><th><b>Summe</b><small>Bonus ab 63</small></th>${zellen(k)}</tr>`;
    if (k === 'bo') return `<tr class="s bo"><th><b>Bonus</b><small>+35</small></th>${zellen(k)}</tr>`;
    if (k === 'tot') return `<tr class="s tot"><th><b>Total</b></th>${zellen(k)}</tr>`;
    const x = R.KI[k]; return `<tr class="z" data-k="${k}"><th><span class="ic">${x.o ? mini(x.f) : ''}</span><b>${x.n}</b><small>${x.h}</small></th>${zellen(k)}</tr>`;
  };
  return '<div class="paar">' + ZWEI_TEILE[L.teile || 2].map(([titel, ids]) => `<table class="tab"><colgroup><col>${ord.map(j => `<col class="sp" data-p="${j}">`).join('')}</colgroup><thead><tr><th class="titel"><span>${titel}</span></th>` +
    ord.map(j => `<th class="sp" data-p="${j}"${fr(j)}>${paHtml(G.pl[j])}<span>${esc(G.pl[j].name)}</span></th>`).join('') + `</tr></thead><tbody>${ids.split(' ').map(reihe).join('')}</tbody></table>`).join('') + '</div>';
}
function blockBauen() {
  spiel.querySelectorAll('.paar').forEach(x => x.remove()); tab.hidden = zwei();
  if (zwei()) {
    tab.innerHTML = '';
    blockE.querySelector('.papier').insertAdjacentHTML('beforeend', listeZwei('u')); block2.querySelector('.papier').insertAdjacentHTML('beforeend', listeZwei('o'));
    colsSetzen(); return;
  }
  const zelle = (k, j) => `<td data-k="${k}" data-p="${j}"><span></span></td>`, alle = k => G.pl.map((_, j) => zelle(k, j)).join('');
  const zeile = (x, cls) => `<tr class="z ${cls || ''}" data-k="${x.id}"><th><span class="ic">${x.o ? mini(x.f) : ''}</span><b>${x.n}</b><small>${x.h}</small></th>${alle(x.id)}</tr>`;
  let h = `<colgroup><col>${G.pl.map(() => '<col class="sp">').join('')}</colgroup><thead><tr><th class="titel"><span>Fünf Würfel</span></th>` +
    G.pl.map((sp, j) => `<th class="sp" data-p="${j}">${paHtml(sp)}<span>${esc(sp.name)}</span></th>`).join('') + '</tr></thead><tbody>';
  R.KAT.slice(0, 6).forEach(x => { h += zeile(x); });
  h += `<tr class="s so"><th><b>Summe oben</b><small>Bonus ab 63</small></th>${alle('so')}</tr>`;
  h += `<tr class="s bo"><th><b>Bonus</b><small>+35</small></th>${alle('bo')}</tr>`;
  R.KAT.slice(6).forEach((x, i) => { h += zeile(x, i === 0 ? 'unten1' : ''); });
  h += `<tr class="s tot"><th><b>Total</b></th>${alle('tot')}</tr></tbody>`;
  tab.innerHTML = h;
  colsSetzen();
}
function colsSetzen() { spiel.querySelectorAll('col.sp').forEach(c => { c.style.width = 'var(--cw)'; }); }
const zellen = (k, j) => tabs().map(x => x.querySelector(`td[data-k="${k}"][data-p="${j}"]`)).filter(Boolean);
function setzeZelle(td, html, cls) {
  const key = html + '|' + cls;
  if (td.dataset.v === key) return;
  td.dataset.v = key; td.className = cls; td.firstElementChild.innerHTML = html;
}
// Auffällig gute Vorschau: feste Kombinationen, oben mindestens drei Gleiche
const MAXW = {k1: 5, k2: 10, k3: 15, k4: 20, k5: 25, k6: 30, dp: 30, vp: 30, fh: 25, ks: 30, gs: 40, fg: 50, ch: 30};
function guteZeilen(k) {
  const r = R.KAT.filter(x => k[x.id] == null && x.id !== 'ch').map(x => ({id: x.id, q: R.punkte(x.id, G.d, k) / MAXW[x.id]})).filter(x => x.q >= .6).sort((a, b) => b.q - a.q);
  return new Set(r.slice(0, 2).map(x => x.id));
}
function blockAktualisieren() {
  if (!G) return;
  const vorschau = !G.over && G.wurf > 0 && !G.rollt;
  let max = 0;
  const tot = G.pl.map(sp => R.summen(sp.karte).total);
  tot.forEach(t => { if (t > max) max = t; });
  G.pl.forEach((sp, j) => {
    const k = sp.karte, s = R.summen(k), dran = j === G.dran && !G.over, gute = dran && vorschau ? guteZeilen(k) : null;
    for (const x of R.KAT) {
      let html = '', cls = '', nurEigen = false;
      if (k[x.id] != null) {
        html = k[x.id] ? String(k[x.id]) : '–'; cls = k[x.id] ? 'voll' : 'voll gestr';
        if (x.id === 'fg' && k.extra) html += `<em>+${k.extra * 50}</em>`;
      } else if (dran && vorschau) { const v = R.punkte(x.id, G.d, k); html = String(v); nurEigen = zwei(); cls = 'vor' + (!v ? ' null' : gute.has(x.id) ? ' gut' : ''); }
      if (G.neu && G.neu.k === x.id && G.neu.p === j) cls += ' neu';
      if (dran && G.tipp && G.tipp.kat === x.id) cls += ' tipp';
      if (dran && G.wahl === x.id) cls += ' wahl';
      // Vorschau und Markierung nur in der Liste dessen, der am Zug ist
      zellen(x.id, j).forEach(td => { const fremd = nurEigen && seiteVon(td) !== sp.sitz; setzeZelle(td, fremd ? '' : html, fremd ? '' : cls.trim()); });
    }
    const obenOffen = R.offen(k).some(x => x.o), irgendwas = R.KAT.some(x => k[x.id] != null);
    const oben = R.KAT.some(x => x.o && k[x.id] != null);
    const setzeAlle = (kk, html, cls) => zellen(kk, j).forEach(td => setzeZelle(td, html, cls));
    setzeAlle('so', oben ? s.oben + (s.oben < 63 && obenOffen ? `<small>noch ${63 - s.oben}</small>` : '') : '', '');
    setzeAlle('bo', s.bonus ? '35' : !obenOffen ? '–' : '', s.bonus ? 'voll' : '');
    setzeAlle('tot', irgendwas ? String(s.total) : '', max > 0 && tot[j] === max && G.pl.length > 1 ? 'fuehrt' : '');
  });
  tabs().forEach(x => {
    x.querySelectorAll('th.sp').forEach(th => th.classList.toggle('dran', +th.dataset.p === G.dran && !G.over));
    x.querySelectorAll('col.sp').forEach(co => co.classList.toggle('an', zwei() && +co.dataset.p === G.dran && !G.over));
    x.classList.toggle('waehlbar', menschKann() && G.wurf > 0 && (!zwei() || seiteVon(x) === amZug().sitz));
  });
  [blockE, block2].forEach(B => B.classList.toggle('block-aktiv', zwei() && !G.over && seiteVon(B) === amZug().sitz));
  bandSetzen();
}
function bandSetzen() {
  if (!G || zwei()) return;
  const th = tab.querySelector(`th.sp[data-p="${G.over ? (G.sieger != null ? G.sieger : -1) : G.dran}"]`);
  band.classList.toggle('an', !!th);
  if (th) { band.style.left = th.offsetLeft + 'px'; band.style.width = th.offsetWidth + 'px'; }
}

// ---------- Würfel ----------
function wfBauen() {
  wl.innerHTML = ''; WF.length = 0;
  for (let i = 0; i < 5; i++) {
    const e = el('div', 'wf weg');
    e.dataset.i = i;
    e.innerHTML = `<div class="sch"></div><div class="hb"><div class="cube"><div class="kern"></div>${[1, 2, 3, 4, 5, 6].map(v => `<div class="fl f${v}">${pips(v)}</div>`).join('')}</div><div class="fl top"></div></div>`;
    wl.appendChild(e);
    WF.push({e, i, top: e.querySelector('.top'), hb: e.querySelector('.hb'), cube: e.querySelector('.cube'), sch: e.querySelector('.sch'), ort: 'weg', nx: .5, ny: .5, r: 0, x: 0, y: 0});
  }
}
function setzeXY(w, x, y, r) {
  w.x = x; w.y = y; w.r = r;
  w.e.style.setProperty('--x', x.toFixed(1) + 'px'); w.e.style.setProperty('--y', y.toFixed(1) + 'px'); w.e.style.setProperty('--r', r.toFixed(1) + 'deg');
}
function platziere(w, nx, ny, r) { w.nx = nx; w.ny = ny; setzeXY(w, L.TR.x + nx * L.TR.w, L.TR.y + ny * L.TR.h, r); }
function orient(w, v) {
  const [ax, ay] = ROT[v]; w.cube.style.transform = `rotateX(${ax}deg) rotateY(${ay}deg)`;
  if (w.v !== v) { w.v = v; w.top.innerHTML = pips(v); w.top.classList.toggle('eins', v === 1); }
}
function leisteOrdnen(still) {
  if (!G) return;
  const gh = [0, 1, 2, 3, 4].filter(i => G.halt[i] && WF[i].ort === 'leiste').sort((a, b) => G.d[a] - G.d[b] || a - b);
  gh.forEach((i, j) => { const w = WF[i], [x, y] = L.slots[j]; if (still) w.e.classList.add('still'); setzeXY(w, x, y, 0); });
  leiste.classList.toggle('voll', gh.length > 0);
}
// Freie Plätze in der Schale (normiert), mit Abstand zueinander
function plaetze(k, belegt) {
  belegt = belegt || [];
  const TR = L.TR, s = L.s, mx = s * .85 / TR.w, my = s * .85 / TR.h, out = [];
  const unten = 1 - (s * .22 + Math.max(16, s * .23) + s * .66) / TR.h; // Hinweiszeile frei
  const frei = zwei() ? s * .22 + Math.max(16, s * .23) + s * .66 : 0; // oben steht der Hinweis für das Gegenüber
  let minD = s * 1.55;
  for (let t = 0; out.length < k && t < 900; t++) {
    if (t === 400) minD = s * 1.2;
    const nx = mx + Math.random() * (1 - 2 * mx), o0 = Math.max(my, frei / TR.h), ny = o0 + Math.random() * (Math.max(unten, o0 + .1) - o0);
    if (!zwei() && ny < (s * 1.1) / TR.h && Math.abs(nx - .5) < (s * 1.9) / TR.w) continue; // Prägung frei lassen
    if (out.concat(belegt).every(([ax, ay]) => Math.hypot((ax - nx) * TR.w, (ay - ny) * TR.h) > minD)) out.push([nx, ny]);
  }
  while (out.length < k) out.push([.15 + out.length * .17, .45]);
  return out;
}
const trf = (x, y, r) => `translate3d(${(x - L.s / 2).toFixed(1)}px,${(y - L.s / 2).toFixed(1)}px,0) rotate(${r.toFixed(1)}deg)`;
// Ein Würfel fliegt aus der Hand des Spielers in die Schale, springt zweimal auf und bleibt liegen
function werfen(w, v, ziel, delay) {
  const TR = L.TR, s = L.s, [nx, ny] = ziel, tr = Math.random() * 360 - 180;
  const tx = TR.x + nx * TR.w, ty = TR.y + ny * TR.h;
  const sx = TR.x + TR.w * (.35 + Math.random() * .3), sy = obenDran() ? TR.y - s * 1.1 : TR.y + TR.h + s * 1.1, sr = tr + (Math.random() < .5 ? -1 : 1) * (160 + Math.random() * 200);
  const j = () => (Math.random() - .5) * s * .9;
  const p1 = [sx + (tx - sx) * .5 + j(), sy + (ty - sy) * .55 + j()], p2 = [sx + (tx - sx) * .82 + j() * .6, sy + (ty - sy) * .85 + j() * .6];
  const r1 = sr + (tr - sr) * .55, r2 = sr + (tr - sr) * .85, dur = 1050 + Math.random() * 300;
  w.ort = 'schale'; platziere(w, nx, ny, tr); orient(w, v);
  w.e.classList.add('roll'); w.e.classList.remove('weg', 'fuenf');
  w.e.style.opacity = '';
  w.e.getAnimations().forEach(a => a.cancel());
  const opt = {duration: dur, delay, fill: 'backwards'};
  const a = w.e.animate([
    {transform: trf(sx, sy, sr), opacity: 0, offset: 0, easing: 'cubic-bezier(.3,.3,.6,1)'},
    {opacity: 1, offset: .1},
    {transform: trf(p1[0], p1[1], r1), offset: .4, easing: 'cubic-bezier(.2,.5,.5,1)'},
    {transform: trf(p2[0], p2[1], r2), offset: .68, easing: 'cubic-bezier(.2,.6,.4,1)'},
    {transform: trf(tx, ty, tr), offset: 1}], opt);
  w.hb.animate([
    {transform: 'scale(1.5)', offset: 0, easing: 'ease-in'}, {transform: 'scale(1)', offset: .4, easing: 'ease-out'},
    {transform: 'scale(1.17)', offset: .54, easing: 'ease-in'}, {transform: 'scale(1)', offset: .68, easing: 'ease-out'},
    {transform: 'scale(1.05)', offset: .77, easing: 'ease-in'}, {transform: 'scale(1)', offset: .86}, {transform: 'scale(1)'}], opt);
  const sh = (k, o) => ({transform: `translate(${(s * (.05 + .35 * k)).toFixed(1)}px,${(s * (.09 + .45 * k)).toFixed(1)}px) scale(${1 + k * .25})`, opacity: o});
  w.sch.animate([Object.assign(sh(1, .25), {offset: 0}), Object.assign(sh(0, 1), {offset: .4}), Object.assign(sh(.35, .6), {offset: .54}), Object.assign(sh(0, 1), {offset: .68}),
    Object.assign(sh(.1, .85), {offset: .77}), Object.assign(sh(0, 1), {offset: .86}), sh(0, 1)], opt);
  const [fx, fy] = ROT[v], ax0 = Math.random() * 360, ay0 = Math.random() * 360;
  const ax1 = fx + 360 * (2 + Math.floor(Math.random() * 2)) * (Math.random() < .5 ? -1 : 1), ay1 = fy + 360 * (1 + Math.floor(Math.random() * 2)) * (Math.random() < .5 ? -1 : 1);
  w.cube.animate([{transform: `rotateX(${ax0}deg) rotateY(${ay0}deg)`}, {transform: `rotateX(${ax1}deg) rotateY(${ay1}deg)`, offset: .8}, {transform: `rotateX(${ax1}deg) rotateY(${ay1}deg)`}],
    {duration: dur, delay, easing: 'cubic-bezier(.2,.55,.35,1)', fill: 'backwards'});
  setTimeout(() => ton.klack(1), delay + dur * .4); setTimeout(() => ton.klack(.55), delay + dur * .68); setTimeout(() => ton.klack(.25), delay + dur * .86);
  a.onfinish = () => w.e.classList.remove('roll');
  return delay + dur;
}
// Würfel zurück in die Hand nehmen (vor dem nächsten Wurf)
function sammeln(w) {
  const TR = L.TR, tx = TR.x + TR.w * .5, ty = obenDran() ? TR.y - L.s : TR.y + TR.h + L.s;
  w.e.classList.add('flug');
  const a = w.e.animate([{transform: trf(w.x, w.y, w.r), opacity: 1}, {transform: trf(tx, ty, w.r + 90), opacity: 0}], {duration: 260, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards'});
  w.hb.animate([{transform: 'scale(1)'}, {transform: 'scale(1.35)'}], {duration: 260, fill: 'forwards'});
  a.onfinish = () => { w.e.classList.add('weg'); w.e.classList.remove('flug'); w.e.getAnimations().forEach(x => x.cancel()); w.hb.getAnimations().forEach(x => x.cancel()); };
}
function abraeumen() {
  const TR = L.TR, tx = TR.x + TR.w * .5, ty = obenDran() ? TR.y - L.s * .6 : TR.y + TR.h + L.s * .6;
  WF.forEach((w, k) => {
    if (w.ort === 'weg') return;
    w.ort = 'weg'; w.e.classList.add('flug'); w.e.classList.remove('tipp', 'tippweg', 'gehalten', 'kann', 'fuenf');
    const a = w.e.animate([{transform: trf(w.x, w.y, w.r), opacity: 1}, {transform: trf(tx + (w.x - tx) * .3, ty, w.r - 60), opacity: 0}],
      {duration: 420, delay: k * 40, easing: 'cubic-bezier(.5,0,.75,.5)', fill: 'forwards'});
    a.onfinish = () => { w.e.classList.add('weg'); w.e.getAnimations().forEach(x => x.cancel()); w.e.classList.remove('flug'); };
  });
  leiste.classList.remove('voll');
}
function heben(w) {
  w.hb.animate([{transform: 'scale(1)'}, {transform: 'scale(1.3)', offset: .45}, {transform: 'scale(1)'}], {duration: 520, easing: 'ease-in-out'});
  w.sch.animate([{transform: `translate(${L.s * .05}px,${L.s * .09}px)`, opacity: 1}, {transform: `translate(${L.s * .2}px,${L.s * .3}px) scale(1.15)`, opacity: .45, offset: .45},
    {transform: `translate(${L.s * .05}px,${L.s * .09}px)`, opacity: 1}], {duration: 520, easing: 'ease-in-out'});
}
function markieren() {
  if (!G) return;
  const kann = menschKann() && G.wurf > 0 && G.wurf < 3, th = G.tipp && G.tipp.halten ? new Set(G.tipp.halten) : null;
  const fuenf = G.wurf > 0 && G.d.every(x => x === G.d[0]);
  WF.forEach((w, i) => {
    const da = w.ort !== 'weg';
    w.e.classList.toggle('kann', da && kann);
    w.e.classList.toggle('gehalten', da && G.halt[i]);
    w.e.classList.toggle('tipp', !!th && da && th.has(i));
    w.e.classList.toggle('tippweg', !!th && da && !th.has(i) && G.halt[i]);
    w.e.classList.toggle('fuenf', da && fuenf && !G.rollt);
  });
  hinweise.forEach(h => {
    const t = zwei() ? `${amZug().name}: zum Würfeln tippen` : 'Zum Würfeln tippen'; if (h.textContent !== t) h.textContent = t;
    h.classList.toggle('an', !!G && !G.over && !G.busy && G.wurf === 0 && amZug().cpu == null);
  });
}

// ---------- Ansagen ----------
function ansage(gross, klein, cls) {
  if (zwei()) { // zweimal, zu jedem Tischende gerichtet
    [[.7, 0], [.3, 180]].forEach(([y, rot]) => {
      const w = el('div', 'ansageW'); w.style.cssText = `left:${L.TR.x + L.TR.w / 2}px;top:${L.TR.y + L.TR.h * y}px;transform:rotate(${rot}deg)`;
      w.innerHTML = `<div class="ansage ${cls || ''}"><b>${esc(gross)}</b>${klein ? `<small>${esc(klein)}</small>` : ''}</div>`;
      wl.appendChild(w); setTimeout(() => w.remove(), cls && cls.includes('lang') ? 2500 : 1800);
    });
    return;
  }
  const a = el('div', 'ansage ' + (cls || ''));
  a.innerHTML = `<b>${esc(gross)}</b>${klein ? `<small>${esc(klein)}</small>` : ''}`;
  a.style.left = (L.TR.x + L.TR.w / 2) + 'px'; a.style.top = (L.TR.y + L.TR.h * .46) + 'px';
  wl.appendChild(a); setTimeout(() => a.remove(), cls && cls.includes('lang') ? 2500 : 1800);
}
function funkenSchale(n) {
  const r = schale.getBoundingClientRect();
  for (let i = 0; i < 3; i++) setTimeout(() => T.funken(r.left + r.width * (.3 + Math.random() * .4), r.top + r.height * (.3 + Math.random() * .3), n || 50), i * 220);
}

// ---------- Leiste unten ----------
const menschKann = () => G && !G.over && !G.busy && G.pl[G.dran].cpu == null;
function barAktualisieren() {
  if (!G) return;
  bars().forEach(b => barSetzen(b));
  const sp = amZug(), mensch = sp.cpu == null, wer = zwei() ? sp.name + ': ' : '';
  let txt;
  if (G.over) txt = '';
  else if (!mensch) txt = '<span class="denkt">' + esc(sp.name) + ' überlegt <span></span><span></span><span></span></span>';
  else if (G.meldung) txt = esc(G.meldung);
  else if (G.busy) txt = '';
  else if (G.wurf === 0) txt = '';
  else if (G.wurf < 3) txt = esc(wer) + (L.TR.w < 560 ? (zwei() ? 'Würfel oder Zeile antippen' : 'Antippen = behalten · oder Zeile wählen') : zwei() ? 'Würfel antippen = behalten · oder Zeile wählen' : 'Würfel antippen = behalten · oder eine Zeile im Block wählen');
  else txt = esc(wer) + (L.TR.w < 560 || zwei() ? 'Letzter Wurf – Zeile wählen' : 'Letzter Wurf – wähle eine Zeile im Block');
  schale.querySelectorAll('.zeile2').forEach(st => { if (st.dataset.v !== txt) { st.dataset.v = txt; st.innerHTML = txt; } });
}
function barSetzen(bar) {
  // zu zweit gehört jede Leiste dem, der dort sitzt; sonst zeigt sie, wer am Zug ist
  const sitz = seiteVon(bar), j = !zwei() || amZug().sitz === sitz ? G.dran : G.pl.findIndex(p => p.sitz === sitz);
  const sp = G.pl[j], dran = j === G.dran, mensch = sp.cpu == null, s = R.summen(sp.karte), wurf = dran ? G.wurf : 0;
  const ava = bar.querySelector('.ava');
  ava.className = 'ava' + (mensch ? '' : ' cpu'); ava.style.setProperty('--f', sp.farbe);
  if (ava.dataset.j !== String(j)) { ava.dataset.j = j; ava.innerHTML = avaHtml(sp); bar.querySelector('.nm b').textContent = sp.name; ava.animate([{transform: 'scale(.6)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 450, easing: 'cubic-bezier(.2,1.4,.4,1)'}); }
  bar.querySelector('.nm small').textContent = G.over ? `${s.total} Punkte` : dran ? `${zwei() ? 'Du bist dran' : `Runde ${G.runde} von 13`} · ${s.total} Punkte` : `${amZug().name} ist dran · ${s.total} Punkte`;
  bar.querySelectorAll('.wurf i').forEach((x, k) => x.classList.toggle('an', k < wurf));
  const bw = bar.querySelector('[data-a="wuerfeln"]');
  bw.disabled = !dran || !mensch || G.busy || wurf >= 3 || G.over;
  bw.querySelector('b').textContent = G.over ? 'Fertig' : !dran ? 'Warten' : wurf === 0 ? 'Würfeln' : wurf < 3 ? 'Nochmals' : 'Zeile wählen';
  bw.querySelector('small').textContent = G.over ? '13 Runden gespielt' : !dran ? `Runde ${G.runde} von 13` : wurf < 3 ? `noch ${3 - wurf} ${3 - wurf === 1 ? 'Wurf' : 'Würfe'}` : zwei() ? 'in deiner Liste' : 'im Block';
  bw.classList.toggle('puls', !bw.disabled && (wurf === 0 || !!(G.tipp && G.tipp.halten)));
  bar.querySelector('[data-a="tipp"]').disabled = !dran || !mensch || G.busy || wurf === 0 || G.over;
  bar.classList.toggle('cpu', !mensch && !G.over);
  bar.classList.toggle('aktiv', dran && !G.over);
  bar.classList.toggle('wartet', !dran && !G.over);
}

// ---------- Partie ----------
function starten() {
  const liste = E.spieler.slice();
  const pl = liste.map((e, i) => Object.assign(spielerAus(e, i, liste), {karte: R.neueKarte()}));
  const ersterMensch = pl.find(sp => sp.cpu == null);
  G = {id: Math.random(), pl, dran: 0, runde: 1, wurf: 0, d: [1, 1, 1, 1, 1], halt: [false, false, false, false, false], busy: true, rollt: false,
    over: false, tipp: null, wahl: null, meldung: null, neu: null, sieger: null, sicht: istTisch() && ersterMensch ? ersterMensch.sitz : 'u'};
  const M = pl.filter(sp => sp.cpu == null);
  G.zwei = !!(TS.geteilt && TS.geteilt()) && M.some(sp => sp.sitz === 'o') && M.some(sp => sp.sitz !== 'o');
  if (G.zwei) G.sicht = 'u';
  spiel.classList.toggle('zwei', G.zwei);
  spiel.classList.add('still'); spiel.classList.toggle('oben', G.sicht === 'o');
  layout(); blockBauen(); wfBauen();
  ende.classList.remove('an'); ende.innerHTML = '';
  BARS.forEach(b => { b.querySelector('.menue').classList.remove('an'); b.querySelector('[data-a="ton"]').textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; delete b.querySelector('.ava').dataset.j; });
  blockAktualisieren(); barAktualisieren(); markieren();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  requestAnimationFrame(() => spiel.classList.remove('still'));
  zugStart(true);
}
function sichtFuer(sp) { return zwei() || !istTisch() ? 'u' : sp.cpu != null ? G.sicht : sp.sitz; }
async function zugStart(erst) {
  const id = G.id, sp = G.pl[G.dran];
  G.wurf = 0; G.halt = [false, false, false, false, false]; G.tipp = null; G.meldung = null; G.wahl = null; G.busy = true;
  const sicht = sichtFuer(sp), dreht = sicht !== G.sicht;
  if (dreht) { G.sicht = sicht; spiel.classList.toggle('oben', sicht === 'o'); }
  blockAktualisieren(); barAktualisieren(); markieren();
  await sleep(dreht ? 1150 : erst ? 700 : 150);
  if (!G || G.id !== id) return;
  ansage(sp.name, sp.cpu != null ? 'würfelt' : erst ? 'beginnt' : 'ist dran', 'leise');
  await sleep(sp.cpu != null ? 900 : 500);
  if (!G || G.id !== id) return;
  G.busy = false; barAktualisieren(); markieren(); blockAktualisieren();
  if (sp.cpu != null) computerZug();
}
async function wuerfeln() {
  if (!G || G.over || G.busy || G.wurf >= 3) return;
  const id = G.id;
  G.busy = true; G.rollt = true; G.tipp = null; G.meldung = null;
  ton.rassel(G.wurf ? 7 : 10);
  const bw = barVon(amZug().sitz).querySelector('[data-a="wuerfeln"]');
  bw.animate([{transform: 'rotate(0)'}, {transform: 'rotate(-4deg)'}, {transform: 'rotate(4deg)'}, {transform: 'rotate(-3deg)'}, {transform: 'rotate(0)'}], {duration: 380});
  const roll = [0, 1, 2, 3, 4].filter(i => !G.halt[i]);
  roll.forEach(i => { if (WF[i].ort === 'schale') sammeln(WF[i]); });
  barAktualisieren(); blockAktualisieren(); markieren();
  await sleep(G.wurf ? 330 : 200);
  if (!G || G.id !== id) return;
  roll.forEach(i => { G.d[i] = zufall(); });
  const belegt = [0, 1, 2, 3, 4].filter(i => G.halt[i] && WF[i].mx != null).map(i => [WF[i].mx, WF[i].my]);
  const ziele = plaetze(roll.length, belegt);
  let lang = 0;
  roll.forEach((i, k) => { lang = Math.max(lang, werfen(WF[i], G.d[i], ziele[k], k * 55)); });
  G.wurf++;
  barAktualisieren();
  await sleep(lang + 80);
  if (!G || G.id !== id) return;
  G.rollt = false; G.busy = false;
  if (G.d.every(x => x === G.d[0])) { ansage('Fünf Gleiche!', G.pl[G.dran].karte.fg == null ? '50 Punkte warten' : G.pl[G.dran].karte.fg === 50 ? '+50 Bonus' : 'als Joker', 'lang'); ton.schach(); funkenSchale(45); }
  blockAktualisieren(); barAktualisieren(); markieren();
}
function umschalten(i) {
  const w = WF[i];
  if (!w || w.ort === 'weg') return;
  G.halt[i] = !G.halt[i];
  if (G.halt[i]) { w.mx = w.nx; w.my = w.ny; w.mr = w.r; w.ort = 'leiste'; ton.heben(); }
  else { w.ort = 'schale'; platziere(w, w.mx, w.my, w.mr); setTimeout(() => ton.klack(.4), 380); }
  leisteOrdnen(); heben(w);
  if (G.halt[i]) setTimeout(() => ton.klack(.35), 420);
  G.tipp = null; G.meldung = null;
  markieren(); barAktualisieren(); blockAktualisieren();
}
async function eintragen(k) {
  const id = G.id, j = G.dran, sp = G.pl[j], vor = R.summen(sp.karte), vorExtra = sp.karte.extra || 0, p = R.punkte(k, G.d, sp.karte);
  G.busy = true; G.tipp = null; G.wahl = null; G.meldung = null;
  sp.karte = R.eintragen(sp.karte, k, G.d);
  G.neu = {k, p: j}; G.wurf = 0;
  ton.eintrag();
  blockAktualisieren(); barAktualisieren(); markieren();
  const nach = R.summen(sp.karte);
  let feier = false;
  if ((sp.karte.extra || 0) > vorExtra) { ansage('+50 Bonus', 'nochmals fünf Gleiche', 'lang'); feier = true; }
  else if (k === 'fg' && p === 50) { feier = true; }
  else if (nach.bonus && !vor.bonus) { ansage('Bonus!', '+35 für die obere Hälfte', 'lang'); feier = true; }
  else if (k === 'gs' && p) ansage('Grosse Strasse', '+40', 'leise');
  else if (k === 'fh' && p) ansage('Full House', '+25', 'leise');
  if (feier) { ton.sieg(); funkenSchale(55); }
  await sleep(feier ? 1500 : 700);
  if (!G || G.id !== id) return;
  abraeumen();
  await sleep(520);
  if (!G || G.id !== id) return;
  G.neu = null;
  if (G.pl.every(x => R.voll(x.karte))) { beenden(); return; }
  G.dran = (j + 1) % G.pl.length;
  if (G.dran === 0) G.runde++;
  zugStart(false);
}
async function computerZug() {
  const id = G.id, j = G.dran, sp = G.pl[j];
  const ok = () => G && G.id === id && G.dran === j && !G.over;
  for (let n = 0; n < 3; n++) {
    await wuerfeln();
    if (!ok()) return;
    await sleep(650);
    if (!ok()) return;
    const z = R.zug(G.d, G.wurf, sp.karte, sp.cpu);
    if (z.kat) {
      G.wahl = z.kat; G.busy = true; blockAktualisieren();
      await sleep(1000);
      if (!ok()) return;
      await eintragen(z.kat); return;
    }
    const soll = new Set(z.halten);
    for (let i = 0; i < 5; i++) {
      if (G.halt[i] !== soll.has(i)) { umschalten(i); await sleep(320); if (!ok()) return; }
    }
    await sleep(420);
    if (!ok()) return;
  }
}

// ---------- Eingaben ----------
wl.addEventListener('click', e => {
  const w = e.target.closest('.wf');
  if (!w || !G || !menschKann()) return;
  if (G.wurf === 0 || G.wurf >= 3) { if (G.wurf >= 3) { G.meldung = 'Kein Wurf mehr – wähle eine Zeile'; barAktualisieren(); } return; }
  umschalten(+w.dataset.i);
});
schale.addEventListener('click', () => { if (menschKann() && G.wurf === 0) wuerfeln(); });
[blockE, block2].forEach(B => B.addEventListener('click', async e => {
  const tr = e.target.closest('tr.z');
  if (!tr || !G || !menschKann() || G.wurf === 0) return;
  if (zwei() && seiteVon(B) !== amZug().sitz) { ton.fehler(); return; } // jeder trägt in seiner eigenen Liste ein
  const k = tr.dataset.k, sp = G.pl[G.dran];
  if (sp.karte[k] != null) { ton.fehler(); return; }
  const v = R.punkte(k, G.d, sp.karte);
  if (!v) {
    G.busy = true; barAktualisieren();
    const ja = await T.frage({text: `${R.KI[k].n} streichen? Das gibt 0 Punkte.`, ja: 'Streichen', nein: 'Zurück', rot: G.sicht === 'o' || obenDran() ? 180 : 0});
    if (!G) return;
    G.busy = false;
    if (!ja) { barAktualisieren(); return; }
  }
  eintragen(k);
}));
BARS.forEach(bar => bar.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !G) return;
  const a = b.dataset.a, menue = bar.querySelector('.menue'), rot = G.sicht === 'o' || seiteVon(bar) === 'o' ? 180 : 0;
  if (a !== 'menue') menue.classList.remove('an');
  if (a === 'menue') { ton.knopf(); menue.classList.toggle('an'); return; }
  if ((a === 'wuerfeln' || a === 'tipp') && zwei() && seiteVon(bar) !== amZug().sitz) return;
  if (a === 'wuerfeln') { if (menschKann()) wuerfeln(); return; }
  if (a === 'tipp') {
    if (!menschKann() || !G.wurf) return;
    const sp = G.pl[G.dran], z = R.zug(G.d, G.wurf, sp.karte, 2);
    ton.tipp();
    if (z.kat) { G.tipp = {kat: z.kat}; G.meldung = `Tipp: ${R.KI[z.kat].n} eintragen (${R.punkte(z.kat, G.d, sp.karte)})`; }
    else {
      G.tipp = {halten: z.halten};
      const w = z.halten.map(i => G.d[i]).sort((x, y) => x - y);
      G.meldung = w.length ? `Tipp: ${w.join(' · ')} behalten, Rest würfeln` : 'Tipp: alle fünf nochmals würfeln';
    }
    blockAktualisieren(); barAktualisieren(); markieren(); return;
  }
  if (a === 'neu') { ton.knopf(); if (G.over || await T.frage({text: 'Partie abbrechen und neu wählen?', ja: 'Ja, neu', rot})) zurAuswahl(); return; }
  if (a === 'sammlung') { ton.knopf(); if (G.over || await T.frage({text: 'Partie verlassen?', ja: 'Verlassen', rot})) T.zurSammlung(); return; }
  if (a === 'ton') { T.tonAn(!T.tonAn()); BARS.forEach(x => { x.querySelector('[data-a="ton"]').textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; }); ton.knopf(); }
}));

// ---------- Spielende ----------
function beenden() {
  if (!G || G.over) return;
  G.over = true; G.busy = false; G.tipp = null;
  const n = G.pl.length, tot = G.pl.map(sp => R.summen(sp.karte).total);
  const order = G.pl.map((_, j) => j).sort((a, b) => tot[b] - tot[a] || a - b), rang = [];
  order.forEach((j, r) => { rang[j] = r > 0 && tot[j] === tot[order[r - 1]] ? rang[order[r - 1]] : r + 1; });
  const sieger = order.filter(j => rang[j] === 1);
  G.sieger = sieger.length === 1 ? sieger[0] : null;
  // Wertung: Bestwert, Schnitt, Siege; Bestenliste ohne Computer
  const neuBest = {}, jetzt = Date.now(), liste = besten();
  G.pl.forEach((sp, j) => {
    if (sp.cpu != null) return;
    if (sp.p) {
      const p = T.profile.hol(sp.p.id);
      if (p) {
        p.partien = p.partien || {}; p.best = p.best || {}; p.summe = p.summe || {}; p.siege = p.siege || {};
        const alt = p.best[SPIEL] || 0;
        if (tot[j] > alt) { p.best[SPIEL] = tot[j]; if (p.partien[SPIEL]) neuBest[j] = true; }
        p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.summe[SPIEL] = (p.summe[SPIEL] || 0) + tot[j];
        if (n > 1 && rang[j] === 1) p.siege[SPIEL] = (p.siege[SPIEL] || 0) + 1;
        p.zuletzt = jetzt; T.profile.aendern(p);
      }
    }
    liste.push({n: sp.name, p: tot[j], t: jetzt, j});
  });
  liste.sort((a, b) => b.p - a.p || a.t - b.t);
  const top = liste.slice(0, 10), platz = {};
  top.forEach((x, i) => { if (x.t === jetzt && x.j != null) platz[x.j] = i + 1; });
  T.store.set(BKEY, top.map(x => ({n: x.n, p: x.p, t: x.t})));
  const besterMensch = order.find(j => G.pl[j].cpu == null);
  if (besterMensch != null && istTisch() && !zwei()) { const s = G.pl[besterMensch].sitz; if (s !== G.sicht) { G.sicht = s; spiel.classList.toggle('oben', s === 'o'); } }
  blockAktualisieren(); barAktualisieren(); markieren();
  tabs().forEach(x => x.querySelectorAll('th.sp').forEach(th => th.classList.toggle('sieger', +th.dataset.p === G.sieger)));

  const titel = n === 1 ? 'Endstand' : sieger.length > 1 ? 'Unentschieden!' : `${esc(G.pl[sieger[0]].name)} gewinnt!`;
  const unter = n === 1 ? `${tot[0]} Punkte` : sieger.length > 1 ? `${sieger.map(j => esc(G.pl[j].name)).join(' und ')} mit je ${tot[sieger[0]]} Punkten` : `mit ${tot[sieger[0]]} Punkten`;
  const li = order.map((j, i) => {
    const sp = G.pl[j], badge = neuBest[j] ? 'Neuer Bestwert!' : platz[j] && platz[j] <= 5 ? `Platz ${platz[j]} der Bestenliste` : '';
    return `<li class="r${rang[j]}" style="--i:${i}"><i>${rang[j]}</i>${paHtml(sp)}<b>${esc(sp.name)}</b><em>${badge}</em><span class="pkt" data-n="${tot[j]}">0</span></li>`;
  }).join('');
  const acts = `<div class="acts"><button class="brass" data-e="revanche">Nochmals</button><button class="ghost" data-e="neu">Neue Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div>`;
  const haelfte = cls => `<div class="haelfte ${cls}"><h2>${titel}</h2><p>${unter}</p><ol class="rang">${li}</ol>${acts}</div>`;
  const seiten = new Set(G.pl.filter(sp => sp.cpu == null).map(sp => sp.sitz));
  const beide = istTisch() && seiten.size > 1;
  ende.innerHTML = beide ? `<div class="karte zwei">${haelfte('oben')}<div class="trenn"></div>${haelfte('unten')}</div>` : `<div class="karte">${haelfte('')}</div>`;
  T.ecken(ende.querySelector('.karte'));
  setTimeout(() => {
    ende.classList.add('an');
    const menschSieg = sieger.some(j => G.pl[j].cpu == null);
    if (menschSieg) { ton.sieg(); const r = ende.getBoundingClientRect(); for (let i = 0; i < 4; i++) setTimeout(() => T.funken(r.left + r.width * (.2 + Math.random() * .6), r.top + r.height * (.2 + Math.random() * .4), 60), i * 260); }
    else ton.remis();
    ende.querySelectorAll('.pkt').forEach(b => {
      const i = +b.closest('li').style.getPropertyValue('--i') || 0, z = +b.dataset.n, t0 = performance.now() + 700 + i * 120;
      const f = now => { const k = clamp((now - t0) / 1300); b.textContent = Math.round(z * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }, 900);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'revanche') { spiel.classList.remove('an'); setTimeout(starten, 350); }
  else if (b.dataset.e === 'neu') zurAuswahl();
  else T.zurSammlung();
});
function zurAuswahl() {
  G = null; spiel.classList.remove('an', 'oben', 'zwei'); tab.hidden = false; spiel.querySelectorAll('.paar').forEach(x => x.remove()); layout();
  wl.innerHTML = ''; WF.length = 0;
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}

// ---------- Start ----------
document.documentElement.style.setProperty('--papier', `url(${papierTextur()})`);
start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.wuerfel : '';
T.ecken(start.querySelector('.karte:not(.gegen)')); T.ecken(bar); T.ecken(bar2);
startZeichnen();
layout();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (G) { blockAktualisieren(); barAktualisieren(); } else startZeichnen(); }, 150); });
if (document.fonts) document.fonts.ready.then(() => { if (L) { TEX.key = ''; schaleZeichnen(); } bandSetzen(); });
T.start();
if (Q.has('los')) starten();
// Prüfhaken für Tests
window.__wuerfel = {get G() { return G; }, E, R, starten, wuerfeln, umschalten, eintragen, beenden, zurAuswahl, layout,
  setzeWuerfel(d) { G.d = d.slice(); WF.forEach((w, i) => { if (w.ort !== 'weg') orient(w, d[i]); }); blockAktualisieren(); markieren(); }};
window.__ready = true;
})();
