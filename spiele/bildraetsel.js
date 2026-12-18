// Bilderrätsel: Die Zahlen am Rand sagen, wie lange Blöcke in jeder Reihe und Spalte gefüllt sind. Richtig gefüllt ergibt sich ein Bild.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const SPIEL = 'bildraetsel';
// eigene Motive 10 × 10
const MOTIVE = [
  {n: 'Herz', f: '#ff5fd2', b: ['..........', '.##....##.', '####..####', '##########', '##########', '.########.', '..######..', '...####...', '....##....', '..........']},
  {n: 'Haus', f: '#ffd25f', b: ['....##....', '...####...', '..######..', '.########.', '##########', '.#......#.', '.#.##.#.#.', '.#.##...#.', '.#.##...#.', '.########.']},
  {n: 'Tanne', f: '#5fff9e', b: ['....##....', '...####...', '..######..', '...####...', '..######..', '.########.', '..######..', '....##....', '....##....', '...####...']},
  {n: 'Stern', f: '#ffd25f', b: ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '##......##']},
  {n: 'Katze', f: '#ff8a5f', b: ['.#......#.', '.##....##.', '.########.', '##########', '##.####.##', '##########', '###.##.###', '.###..###.', '..######..', '...####...']},
  {n: 'Fisch', f: '#3ee6ff', b: ['..........', '...###....', '..#####..#', '.#######.#', '##.#######', '#########.', '.#######.#', '..#####..#', '...###....', '..........']},
  {n: 'Krone', f: '#ffd25f', b: ['#...##...#', '##..##..##', '###.##.###', '##########', '##########', '#.#.##.#.#', '##########', '.########.', '..........', '.########.']},
  {n: 'Blitz', f: '#a27bff', b: ['.....###..', '....###...', '...###....', '..########', '.......##.', '......##..', '.....##...', '....##....', '...##.....', '..#.......']},
  {n: 'Glocke', f: '#ffd25f', b: ['....##....', '...####...', '..######..', '..######..', '..######..', '.########.', '.########.', '##########', '..........', '....##....']},
  {n: 'Pilz', f: '#ff5f7a', b: ['...####...', '..######..', '.##.##.##.', '##########', '#.######.#', '##########', '...#..#...', '...#..#...', '...####...', '..........']},
  {n: 'Segelboot', f: '#5f9dff', b: ['....#.....', '....##....', '....###...', '....####..', '....#.....', '##########', '.########.', '..######..', '..........', '.#.#.#.#.#']},
  {n: 'Note', f: '#62f0c8', b: ['....######', '....######', '....#....#', '....#....#', '....#....#', '....#....#', '..###..###', '.####.####', '.####.####', '..##...##.']},
  {n: 'Schlüssel', f: '#ffd25f', b: ['..####....', '.##..##...', '.##..##...', '..####....', '...##.....', '...##.....', '...####...', '...##.....', '...###....', '...##.....']},
  {n: 'Tasse', f: '#ff8a5f', b: ['...#..#...', '....#..#..', '...#..#...', '..........', '########..', '########.#', '#########.', '########..', '.######...', '..####....']}
];

// ---------- Hinweise + Linienlöser ----------
const hinweise = zeile => { const r = []; let n = 0; for (const v of zeile) { if (v) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r; };
function linie(clue, bekannt) {
  const n = bekannt.length, kannV = new Uint8Array(n), kannL = new Uint8Array(n), cur = new Uint8Array(n); let irgend = false;
  const setze = (bi, pos) => {
    if (bi === clue.length) {
      for (let i = pos; i < n; i++) if (bekannt[i] === 1) return;
      irgend = true; for (let i = 0; i < n; i++) cur[i] ? kannV[i] = 1 : kannL[i] = 1; return;
    }
    const len = clue[bi];
    for (let s = pos; s + len <= n; s++) {
      if (s > pos && bekannt[s - 1] === 1) break;
      let ok = true; for (let i = s; i < s + len; i++) if (bekannt[i] === 0) { ok = false; break; }
      if (!ok || (s + len < n && bekannt[s + len] === 1)) continue;
      for (let i = s; i < s + len; i++) cur[i] = 1;
      setze(bi + 1, s + len + 1);
      for (let i = s; i < s + len; i++) cur[i] = 0;
    }
  };
  setze(0, 0);
  if (!irgend) return null;
  return bekannt.map((v, i) => v >= 0 ? v : kannV[i] && !kannL[i] ? 1 : kannL[i] && !kannV[i] ? 0 : -1);
}
function loesbar(w, h, zh, sh) {
  const g = Array.from({length: h}, () => Array(w).fill(-1));
  let neu = true;
  while (neu) {
    neu = false;
    for (let y = 0; y < h; y++) { const r = linie(zh[y], g[y]); if (!r) return false; r.forEach((v, x) => { if (v !== g[y][x]) { g[y][x] = v; neu = true; } }); }
    for (let x = 0; x < w; x++) { const sp = g.map(z => z[x]), r = linie(sh[x], sp); if (!r) return false; r.forEach((v, y) => { if (v !== g[y][x]) { g[y][x] = v; neu = true; } }); }
  }
  return g.every(z => z.every(v => v >= 0));
}
function zufall(n) {
  for (let t = 0; t < 400; t++) {
    let g = Array.from({length: n}, () => Array.from({length: n}, () => Math.random() < .56 ? 1 : 0));
    const glatt = g.map((z, y) => z.map((v, x) => { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = g[y + dy]; s += a && a[x + dx] ? 1 : 0; } return s >= 5 ? 1 : s <= 3 ? 0 : v; }));
    g = glatt;
    const zh = g.map(hinweise), sh = g[0].map((_, x) => hinweise(g.map(z => z[x])));
    if (g.flat().filter(v => v).length < n * n * .35) continue;
    if (loesbar(n, n, zh, sh)) return {n: 'Muster', f: ['#3ee6ff', '#ff5fd2', '#5fff9e', '#a27bff', '#ffd25f'][t % 5], g};
  }
  return null;
}
function raetsel(gr) {
  if (gr === 'm') {
    const zuletzt = T.store.get('tafelrunde.bildraetsel.zuletzt', -1);
    let i = Math.floor(Math.random() * MOTIVE.length); if (i === zuletzt) i = (i + 1) % MOTIVE.length;
    T.store.set('tafelrunde.bildraetsel.zuletzt', i);
    const m = MOTIVE[i]; return {n: m.n, f: m.f, g: m.b.map(z => [...z].map(ch => ch === '#' ? 1 : 0))};
  }
  return zufall(gr === 'k' ? 5 : 15);
}

// ---------- Spielablauf ----------
const wurzel = document.getElementById('spiel'), cv = document.getElementById('brett'), ctx = cv.getContext('2d');
let karte = null, E = null, SP = null, B = null, laeuft = false, kreuz = false, zeit = 0, zeitAnz = -1, tipps = 0, verlauf = [], bar = null;
let M = {c: 30, x0: 0, y0: 0, dpr: 1}, zug = null, blink = null, geloestT = 0, fokus = -1;

function neuesRaetsel() {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  const r = raetsel(E.opt.gr || 'm');
  const h = r.g.length, w = r.g[0].length;
  B = {name: r.n, farbe: r.f, w, h, loesung: r.g, feld: Array.from({length: h}, () => Array(w).fill(0)),
    zh: r.g.map(hinweise), sh: r.g[0].map((_, x) => hinweise(r.g.map(z => z[x])))};
  laeuft = true; kreuz = false; zeit = 0; zeitAnz = -1; tipps = 0; verlauf = []; blink = null; geloestT = 0;
  platzieren(); anzeigen();
}
const zeileFertig = y => hinweise(B.feld[y].map(v => v === 1 ? 1 : 0)).join() === B.zh[y].join();
const spalteFertig = x => hinweise(B.feld.map(z => z[x] === 1 ? 1 : 0)).join() === B.sh[x].join();
function pruefen() {
  for (let y = 0; y < B.h; y++) if (!zeileFertig(y)) return;
  for (let x = 0; x < B.w; x++) if (!spalteFertig(x)) return;
  geloest();
}
function geloest() {
  laeuft = false; geloestT = performance.now();
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (B.feld[y][x] === 2) B.feld[y][x] = 0;
  const t = Math.max(1, Math.round(zeit)), wertung = E.opt.gr === 'm' && !tipps;
  const neu = wertung ? N.rekord(SPIEL, SP, t, false) : (partie(SP), false);
  N.geloest(SPIEL, SP); ton.sieg();
  const r = cv.getBoundingClientRect(), fr = B.farbe.slice(1).match(/../g).map(h => parseInt(h, 16)).join(',');
  for (let i = 0; i < 5; i++) T.funken(r.left + M.x0 + Math.random() * B.w * M.c, r.top + M.y0 + Math.random() * B.h * M.c, 14, fr);
  N.banner(B.name === 'Muster' ? 'Gelöst!' : B.name + '!', document.body, 1.5);
  const p = SP.p ? T.profile.hol(SP.p.id) : null, rek = p && p.rekord ? p.rekord[SPIEL] : null;
  const hinweis = E.opt.gr !== 'm' ? 'Rekorde zählen auf Grösse «Mittel».' : tipps ? 'Mit Tipp gelöst: zählt nicht als Rekord.' : '';
  setTimeout(() => N.ende({titel: neu && SP.p ? 'Neuer Rekord!' : B.name === 'Muster' ? 'Gelöst!' : 'Es ist: ' + B.name,
    text: `${N.zeit(t)}${tipps ? ` · ${tipps} Tipp${tipps > 1 ? 's' : ''}` : ''}${hinweis ? '<br><small>' + hinweis + '</small>' : ''}`,
    zeilen: SP.p ? [{name: SP.name, wert: rek != null ? 'Rekord ' + N.zeit(rek) : '–', neu: neu && rek === t, farbe: SP.farbe}] : [],
    nochmal: neuesRaetsel, nochmalText: 'Neues Bild', neu: neueWahl}), 2200);
}
function partie(sp) {
  if (!sp || !sp.p) return;
  const p = T.profile.hol(sp.p.id); if (!p) return;
  p.partien = p.partien || {}; p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.zuletzt = Date.now(); T.profile.aendern(p);
}
function tipp() {
  if (!laeuft) return;
  const falsch = [];
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) { const v = B.feld[y][x] === 1 ? 1 : 0; if (v !== B.loesung[y][x] && !(B.loesung[y][x] === 0 && B.feld[y][x] === 2)) falsch.push([x, y]); }
  // zuerst falsch gefüllte, dann fehlende
  const fg = falsch.filter(([x, y]) => B.feld[y][x] === 1), wahl = fg.length ? fg : falsch;
  if (!wahl.length) return;
  const [x, y] = wahl[Math.floor(Math.random() * wahl.length)];
  verlauf.push([[x, y, B.feld[y][x]]]);
  B.feld[y][x] = B.loesung[y][x] ? 1 : 2; tipps++; blink = {x, y, t: performance.now()}; ton.tipp();
  anzeigen(); pruefen();
}
function zurueck() {
  if (!laeuft || !verlauf.length) { ton.fehler(); return; }
  verlauf.pop().forEach(([x, y, v]) => { B.feld[y][x] = v; }); ton.wisch(); anzeigen();
}
function neueWahl() { laeuft = false; B = null; if (bar) { bar.remove(); bar = null; } ctx.clearRect(0, 0, cv.width, cv.height); karte.zeigen(); }

// ---------- Leiste ----------
function leiste() {
  if (bar) bar.remove();
  bar = el('div', 'fbar');
  bar.innerHTML = N.kopf(SP, [{k: 'zeit', n: 'Zeit'}], [{a: 'kreuz', icon: 'kreuz', n: 'Kreuze setzen'}, {a: 'zurueck', icon: 'zurueck', n: 'Zurück'}, {a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Neues Bild'}]);
  bar.addEventListener('click', ev => {
    const k = ev.target.closest('button[data-a]'); if (!k) return;
    ton.knopf();
    if (k.dataset.a === 'kreuz') { kreuz = !kreuz; anzeigen(); }
    else if (k.dataset.a === 'zurueck') zurueck();
    else if (k.dataset.a === 'tipp') tipp();
    else if (k.dataset.a === 'neu') neuesRaetsel();
    else if (k.dataset.a === 'menue') N.menue(k, [{n: 'Neues Bild', f: neuesRaetsel}, {n: 'Alles leeren', f: () => { if (!laeuft) return; verlauf.push(B.feld.flatMap((z, y) => z.map((v, x) => [x, y, v]))); B.feld.forEach(z => z.fill(0)); anzeigen(); }}, {n: 'Neue Wahl', f: neueWahl}]);
  });
  wurzel.appendChild(bar);
}
function wert(k, v) { if (bar) bar.querySelectorAll(`.hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }
function anzeigen() { const k = bar && bar.querySelector('[data-a="kreuz"]'); if (k) k.classList.toggle('an', kreuz); }
function platzieren() {
  if (!bar || !B) return;
  const W = innerWidth, H = innerHeight, m = Math.min(W, H);
  bar.style.width = W + 'px';
  const bh = bar.offsetHeight; Object.assign(bar.style, {left: 0, top: H - bh + 'px'});
  const cw = Math.max(1, ...B.zh.map(z => z.length)) * .62 + .5, ch = Math.max(1, ...B.sh.map(z => z.length)) * .62 + .5;
  const aw = W * .96, ah = H - bh - m * .04;
  const c = Math.min(aw / (B.w + cw + .2), ah / (B.h + ch + .2), 90);
  const gw = (B.w + cw + .2) * c, gh = (B.h + ch + .2) * c;   // Rand für den Rahmen
  M = {c, x0: cw * c, y0: ch * c, dpr: Math.min(2, devicePixelRatio || 1), gw, gh};
  Object.assign(cv.style, {left: (W - gw) / 2 - cw * c * 0 + 'px', top: m * .02 + (ah - gh) / 2 + 'px', width: gw + 'px', height: gh + 'px'});
  cv.width = Math.round(gw * M.dpr); cv.height = Math.round(gh * M.dpr);
}
addEventListener('resize', platzieren);

// ---------- Darstellung ----------
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function malen(now) {
  if (!B) return;
  const {c, x0, y0, dpr, gw, gh} = M, fertigA = geloestT ? Math.min(1, (now - geloestT) / 900) : 0;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, gw, gh);
  rr(x0 - c * .12, y0 - c * .12, B.w * c + c * .24, B.h * c + c * .24, c * .25); ctx.fillStyle = 'rgba(8,12,34,.86)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = fertigA ? B.farbe : 'rgba(110,210,255,.35)'; ctx.stroke();
  const fy = fokus >= 0 ? Math.floor(fokus / B.w) : -1, fx = fokus >= 0 ? fokus % B.w : -1;
  // Hinweise
  ctx.textBaseline = 'middle';
  const fs = c * .5;
  for (let y = 0; y < B.h; y++) {
    const ok = zeileFertig(y), z = B.zh[y].length ? B.zh[y] : [0];
    if (y === fy && !fertigA) { rr(c * .05, y0 + y * c + c * .06, x0 - c * .18, c * .88, c * .2); ctx.fillStyle = 'rgba(62,230,255,.12)'; ctx.fill(); }
    ctx.font = `600 ${fs}px Jost, sans-serif`; ctx.textAlign = 'center';
    ctx.fillStyle = fertigA ? `rgba(160,180,220,${1 - fertigA})` : ok ? 'rgba(140,160,200,.4)' : '#dfeaff';
    z.forEach((v, i) => ctx.fillText(v, x0 - c * .3 - (z.length - 1 - i) * c * .62, y0 + (y + .54) * c));
  }
  for (let x = 0; x < B.w; x++) {
    const ok = spalteFertig(x), z = B.sh[x].length ? B.sh[x] : [0];
    if (x === fx && !fertigA) { rr(x0 + x * c + c * .06, c * .05, c * .88, y0 - c * .18, c * .2); ctx.fillStyle = 'rgba(62,230,255,.12)'; ctx.fill(); }
    ctx.font = `600 ${fs}px Jost, sans-serif`; ctx.textAlign = 'center';
    ctx.fillStyle = fertigA ? `rgba(160,180,220,${1 - fertigA})` : ok ? 'rgba(140,160,200,.4)' : '#dfeaff';
    z.forEach((v, i) => ctx.fillText(v, x0 + (x + .5) * c, y0 - c * .36 - (z.length - 1 - i) * c * .62));
  }
  // Felder
  const g = Math.max(1, c * .06);
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
    const v = B.feld[y][x], X = x0 + x * c, Y = y0 + y * c;
    if ((y === fy || x === fx) && !fertigA) { ctx.fillStyle = 'rgba(62,230,255,.06)'; ctx.fillRect(X, Y, c, c); }
    if (v === 1) {
      rr(X + g, Y + g, c - 2 * g, c - 2 * g, c * .16);
      ctx.fillStyle = fertigA ? B.farbe : '#3ee6ff'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(X + g * 2, Y + g * 2, c - 4 * g, (c - 4 * g) * .35, c * .1); ctx.fill();
    } else if (v === 2 && !fertigA) {
      ctx.strokeStyle = 'rgba(160,180,230,.55)'; ctx.lineWidth = Math.max(1.5, c * .07); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(X + c * .32, Y + c * .32); ctx.lineTo(X + c * .68, Y + c * .68); ctx.moveTo(X + c * .68, Y + c * .32); ctx.lineTo(X + c * .32, Y + c * .68); ctx.stroke();
    }
  }
  if (!fertigA) {
    ctx.strokeStyle = 'rgba(120,170,255,.18)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < B.w; i++) if (i % 5) { ctx.moveTo(x0 + i * c, y0); ctx.lineTo(x0 + i * c, y0 + B.h * c); }
    for (let i = 1; i < B.h; i++) if (i % 5) { ctx.moveTo(x0, y0 + i * c); ctx.lineTo(x0 + B.w * c, y0 + i * c); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(126,232,255,.6)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 5; i < B.w; i += 5) { ctx.moveTo(x0 + i * c, y0); ctx.lineTo(x0 + i * c, y0 + B.h * c); }
    for (let i = 5; i < B.h; i += 5) { ctx.moveTo(x0, y0 + i * c); ctx.lineTo(x0 + B.w * c, y0 + i * c); }
    ctx.stroke();
  }
  if (blink) {
    const a = 1 - (now - blink.t) / 1100;
    if (a <= 0) blink = null;
    else { rr(x0 + blink.x * c, y0 + blink.y * c, c, c, c * .2); ctx.strokeStyle = `rgba(255,210,95,${a.toFixed(3)})`; ctx.lineWidth = c * .1; ctx.stroke(); }
  }
}
T.tick.push((now, dt) => {
  if (!B) return;
  if (laeuft && !N.pausiert()) { zeit += dt; const s = Math.floor(zeit); if (s !== zeitAnz) { zeitAnz = s; wert('zeit', N.zeit(s)); } }
  malen(now);
});

// ---------- Bedienung: tippen füllt, ziehen malt eine ganze Strecke ----------
const zelle = e => {
  const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left - M.x0) / M.c), y = Math.floor((e.clientY - r.top - M.y0) / M.c);
  return x < 0 || y < 0 || x >= B.w || y >= B.h ? null : [x, y];
};
function anwenden(x, y) {
  const alt = B.feld[y][x];
  if (alt === zug.ziel || alt !== zug.von) return;   // nur Felder ändern, die gleich waren wie das erste
  zug.aend.push([x, y, alt]); B.feld[y][x] = zug.ziel;
}
cv.addEventListener('pointerdown', e => {
  if (!B || !laeuft || N.pausiert() || zug) return;
  const z = zelle(e); if (!z) return;
  const [x, y] = z, v = B.feld[y][x], art = kreuz ? 2 : 1;
  zug = {id: e.pointerId, x, y, achse: null, von: v, ziel: v === art ? 0 : v === 0 ? art : art, aend: []};
  if (v !== 0 && v !== art) zug.ziel = art;
  anwenden(x, y); fokus = y * B.w + x;
  zug.ziel === 1 ? ton.setzen() : ton.klack(.6);
  try { cv.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
});
cv.addEventListener('pointermove', e => {
  if (!zug || zug.id !== e.pointerId) return;
  const z = zelle(e); if (!z) return;
  let [x, y] = z;
  if (!zug.achse && (x !== zug.x || y !== zug.y)) zug.achse = Math.abs(x - zug.x) >= Math.abs(y - zug.y) ? 'x' : 'y';
  if (zug.achse === 'x') y = zug.y; else if (zug.achse === 'y') x = zug.x;
  const a = zug.achse === 'x' ? Math.min(x, zug.x) : Math.min(y, zug.y), b = zug.achse === 'x' ? Math.max(x, zug.x) : Math.max(y, zug.y);
  for (let i = a; i <= b; i++) zug.achse === 'x' ? anwenden(i, zug.y) : anwenden(zug.x, i);
  fokus = y * B.w + x;
});
const ende = e => {
  if (!zug || zug.id !== e.pointerId) return;
  if (zug.aend.length) verlauf.push(zug.aend);
  zug = null; pruefen();
};
cv.addEventListener('pointerup', ende);
cv.addEventListener('pointercancel', ende);

karte = N.startkarte({
  id: SPIEL, titel: 'Bilderrätsel', sub: 'Zahlen lesen, Bild aufdecken', icon: (window.NEONART || {}).bildraetsel,
  modi: [{v: '1', n: 'Allein', sitze: 1}],
  optionen: [{k: 'gr', n: 'Grösse', w: [{v: 'k', n: 'Klein', d: '5 × 5'}, {v: 'm', n: 'Mittel', d: '10 × 10 Bilder'}, {v: 'g', n: 'Gross', d: '15 × 15'}], std: 1}],
  wert: p => { const r = (p.rekord || {})[SPIEL]; return r != null ? 'Rekord ' + N.zeit(r) : 'noch kein Rekord'; },
  info: () => 'Die Zahlen am Rand sagen, wie viele Felder in einer Reihe am Stück gefüllt sind. Tippen füllt, ziehen füllt eine Strecke, das Kreuz markiert sichere Lücken.',
  los: (e, spieler) => { E = e; SP = spieler[0]; leiste(); neuesRaetsel(); }
});
T.start();
window.__ready = true;
window.__bild = {get B() { return B; }, get laeuft() { return laeuft; }, get verlauf() { return verlauf; }, MOTIVE, hinweise, loesbar, zufall, pruefen,
  fuellen(bis = 0) { let rest = []; for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (B.loesung[y][x]) rest.push([x, y]); rest.slice(bis).forEach(([x, y]) => { B.feld[y][x] = 1; }); return rest.slice(0, bis); }};
})();
