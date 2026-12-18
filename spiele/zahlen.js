// Zahlenschieber: wischen schiebt alle Steine; zwei gleiche verschmelzen zur doppelten Zahl. Punkte sammeln, bis nichts mehr geht.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const SPIEL = 'zahlen', ANIM = 120, ZURUECK = 3;
const FARBE = ['#2c3a78', '#2c3a78', '#3d55a8', '#3ee6ff', '#5fff9e', '#ffd25f', '#ff8a5f', '#ff5fd2', '#a27bff', '#5f9dff', '#62f0c8', '#fff1a8', '#ffffff'];
const wurzel = document.getElementById('spiel'), cv = document.getElementById('brett'), ctx = cv.getContext('2d');
let karte = null, E = null, SP = null, n = 4, feld = [], steine = [], weg = [], punkte = 0, laeuft = false, verlauf = null, zurueck = 0, idz = 0;
let M = {c: 80, pad: 10, dpr: 1}, bar = null, popups = [], maxStein = 0, besteMarke = 0;

const lg = v => Math.log2(v) | 0;
const leer = () => { const r = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!feld[y][x]) r.push([x, y]); return r; };
function setzen(x, y, v) {
  const s = {id: ++idz, v, x, y, fx: x, fy: y, t0: 0, neu: performance.now(), pop: 0};
  feld[y][x] = s; steine.push(s); return s;
}
function zufallsStein() {
  const l = leer(); if (!l.length) return null;
  const [x, y] = l[Math.floor(Math.random() * l.length)];
  return setzen(x, y, Math.random() < .9 ? 2 : 4);
}
function moeglich() {
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const s = feld[y][x]; if (!s) return true;
    if (x < n - 1 && feld[y][x + 1] && feld[y][x + 1].v === s.v) return true;
    if (y < n - 1 && feld[y + 1][x] && feld[y + 1][x].v === s.v) return true;
  }
  return false;
}
function schieben(richtung) {
  if (!laeuft || N.pausiert()) return false;
  const [vx, vy] = {l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1]}[richtung];
  const xs = [...Array(n).keys()], ys = [...Array(n).keys()];
  if (vx === 1) xs.reverse(); if (vy === 1) ys.reverse();
  const vorher = {steine: steine.map(s => ({v: s.v, x: s.x, y: s.y})), punkte};
  const now = performance.now(), verschmolzen = new Set();
  let bewegt = false, gewinn = 0;
  for (const s of steine) { s.fx = s.x; s.fy = s.y; s.t0 = now; }
  for (const y of ys) for (const x of xs) {
    const s = feld[y][x]; if (!s) continue;
    let nx = x, ny = y;
    while (true) {
      const ax = nx + vx, ay = ny + vy;
      if (ax < 0 || ay < 0 || ax >= n || ay >= n) break;
      const u = feld[ay][ax];
      if (!u) { nx = ax; ny = ay; continue; }
      if (u.v === s.v && !verschmolzen.has(u.id)) {
        feld[y][x] = null; s.x = ax; s.y = ay; weg.push({s, bis: now + ANIM});
        steine.splice(steine.indexOf(s), 1);
        u.v *= 2; u.pop = now + ANIM; verschmolzen.add(u.id); gewinn += u.v; bewegt = true;
        popups.push({x: ax, y: ay, t: now + ANIM, text: '+' + u.v});
        nx = null;
      }
      break;
    }
    if (nx === null) continue;
    if (nx !== x || ny !== y) { feld[y][x] = null; feld[ny][nx] = s; s.x = nx; s.y = ny; bewegt = true; }
  }
  if (!bewegt) return false;
  verlauf = vorher;
  punkte += gewinn;
  setTimeout(() => { const s = zufallsStein(); if (s) s.neu = performance.now(); pruefen(); }, ANIM * .8);
  if (gewinn) { ton.setzen(); const gross = Math.max(...steine.map(s => s.v)); if (gross > maxStein) { maxStein = gross; if (gross >= 128) marke(gross); } }
  else ton.klack(.6);
  anzeigen();
  return true;
}
function marke(v) {
  if (v <= besteMarke) return;
  besteMarke = v; ton.tipp();
  N.banner(String(v) + '!', document.body, 1.1);
  const r = cv.getBoundingClientRect(); T.funken(r.left + r.width / 2, r.top + r.height / 2, 30, '255,210,95');
}
function pruefen() {
  anzeigen();
  if (!moeglich()) { laeuft = false; setTimeout(ende, 700); }
}
function rueckgaengig() {
  if (!laeuft || !verlauf || zurueck <= 0) { ton.fehler(); return; }
  zurueck--; ton.wisch();
  aufbauenAus(verlauf.steine); punkte = verlauf.punkte; verlauf = null;
  anzeigen();
}
function aufbauenAus(liste) {
  feld = Array.from({length: n}, () => Array(n).fill(null)); steine = []; weg = [];
  liste.forEach(s => { const t = setzen(s.x, s.y, s.v); t.neu = 0; });
}
function bestwert() {
  if (SP && SP.p) { const p = T.profile.hol(SP.p.id); return p && p.rekord && p.rekord[SPIEL] != null ? p.rekord[SPIEL] : 0; }
  return T.store.get('tafelrunde.zahlen.gast', 0);
}
function ende() {
  const neu = SP.p ? N.rekord(SPIEL, SP, punkte, true) : punkte > T.store.get('tafelrunde.zahlen.gast', 0);
  if (!SP.p && neu) T.store.set('tafelrunde.zahlen.gast', punkte);
  neu && punkte > 0 ? ton.sieg() : ton.remis();
  N.banner('Keine Züge mehr', document.body, 1.2);
  setTimeout(() => N.ende({titel: neu && punkte > 0 ? 'Neuer Rekord!' : 'Spiel vorbei', text: `Grösste Zahl: <b>${maxStein}</b>`,
    zeilen: [{name: SP.name, wert: punkte.toLocaleString('de-CH') + ' Punkte', neu: neu && punkte > 0, farbe: SP.farbe}],
    nochmal: neuesSpiel, neu: neueWahl}), 1200);
}
function neuesSpiel() {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  n = E.opt.gr === 5 ? 5 : 4;
  feld = Array.from({length: n}, () => Array(n).fill(null)); steine = []; weg = []; popups = [];
  punkte = 0; verlauf = null; zurueck = ZURUECK; maxStein = 0; besteMarke = 0; laeuft = true;
  zufallsStein(); zufallsStein();
  maxStein = Math.max(...steine.map(s => s.v));
  platzieren(); anzeigen();
}
function neueWahl() {
  laeuft = false; steine = []; feld = [];
  if (bar) { bar.remove(); bar = null; }
  ctx.clearRect(0, 0, cv.width, cv.height);
  karte.zeigen();
}

// ---------- Leiste ----------
function leiste() {
  if (bar) bar.remove();
  bar = el('div', 'fbar');
  bar.innerHTML = N.kopf(SP, [{k: 'punkte', n: 'Punkte'}, {k: 'best', n: 'Rekord'}], [{a: 'zurueck', icon: 'zurueck', n: 'Zug zurück'}, {a: 'neu', icon: 'neu', n: 'Neues Spiel'}]);
  bar.addEventListener('click', ev => {
    const k = ev.target.closest('button[data-a]'); if (!k) return;
    ton.knopf();
    if (k.dataset.a === 'zurueck') rueckgaengig();
    else if (k.dataset.a === 'neu') neuesSpiel();
    else if (k.dataset.a === 'menue') N.menue(k, [{n: 'Neues Spiel', f: neuesSpiel}, {n: 'Neue Wahl', f: neueWahl}]);
  });
  wurzel.appendChild(bar);
}
function wert(k, v) { if (bar) bar.querySelectorAll(`.hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }
function anzeigen() {
  wert('punkte', punkte.toLocaleString('de-CH'));
  wert('best', Math.max(bestwert(), punkte).toLocaleString('de-CH'));
  const z = bar && bar.querySelector('[data-a="zurueck"]');
  if (z) { z.disabled = !verlauf || zurueck <= 0; z.style.opacity = z.disabled ? .35 : 1; z.setAttribute('aria-label', `Zug zurück (noch ${zurueck})`); }
}
function platzieren() {
  if (!bar) return;
  const W = innerWidth, H = innerHeight, m = Math.min(W, H);
  bar.style.width = W + 'px';
  const bh = bar.offsetHeight; Object.assign(bar.style, {left: 0, top: H - bh + 'px'});
  const ah = H - bh - m * .05, gr = Math.min(W * .94, ah, 920);
  const c = gr / (n + .3), pad = c * .15;
  M = {c, pad, dpr: Math.min(2, devicePixelRatio || 1)};
  Object.assign(cv.style, {left: (W - gr) / 2 + 'px', top: m * .025 + (ah - gr) / 2 + 'px', width: gr + 'px', height: gr + 'px'});
  cv.width = Math.round(gr * M.dpr); cv.height = Math.round(gr * M.dpr);
}
addEventListener('resize', platzieren);

// ---------- Darstellung ----------
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
const ease = t => 1 - Math.pow(1 - t, 3);
function stein(s, now, alpha) {
  const {c, pad} = M, t = Math.min(1, Math.max(0, (now - s.t0) / ANIM)), e = ease(t);
  const x = s.fx + (s.x - s.fx) * e, y = s.fy + (s.y - s.fy) * e;
  let sk = 1;
  if (s.neu && now - s.neu < 160) sk = .3 + .7 * ease((now - s.neu) / 160);
  if (s.pop && now >= s.pop && now - s.pop < 180) sk = 1 + .12 * Math.sin(Math.PI * (now - s.pop) / 180);
  const v = s.pop && now < s.pop ? s.v / 2 : s.v, i = Math.min(FARBE.length - 1, lg(v)), farbe = FARBE[i];
  const g = c * .07, w = (c - 2 * g) * sk, cx = pad + (x + .5) * c, cy = pad + (y + .5) * c;
  ctx.globalAlpha = alpha;
  if (i >= 3) { ctx.shadowColor = farbe; ctx.shadowBlur = c * .28; }
  rr(cx - w / 2, cy - w / 2, w, w, c * .17); ctx.fillStyle = farbe; ctx.fill(); ctx.shadowBlur = 0;
  rr(cx - w / 2 + w * .08, cy - w / 2 + w * .06, w * .84, w * .3, c * .12); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
  const ziffern = String(v).length, gr = c * (ziffern <= 2 ? .44 : ziffern === 3 ? .36 : ziffern === 4 ? .29 : .24) * sk;
  ctx.font = `700 ${gr}px Jost, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = i >= 3 ? '#0a1030' : '#dfe9ff'; ctx.fillText(v, cx, cy + c * .02);
  ctx.globalAlpha = 1;
}
function malen(now) {
  if (!feld.length) return;
  const {c, pad, dpr} = M, gr = n * c + pad * 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, gr, gr);
  rr(0, 0, gr, gr, c * .28); ctx.fillStyle = 'rgba(8,12,34,.82)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(110,210,255,.3)'; ctx.stroke();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { rr(pad + x * c + c * .07, pad + y * c + c * .07, c * .86, c * .86, c * .17); ctx.fillStyle = 'rgba(40,56,110,.35)'; ctx.fill(); }
  weg = weg.filter(w => now < w.bis + 30);
  weg.forEach(w => stein(w.s, now, 1));
  steine.forEach(s => stein(s, now, 1));
  popups = popups.filter(p => now < p.t + 700);
  popups.forEach(p => {
    if (now < p.t) return;
    const a = 1 - (now - p.t) / 700;
    ctx.globalAlpha = a; ctx.font = `700 ${c * .26}px Jost, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText(p.text, pad + (p.x + .5) * c, pad + (p.y + .45) * c - (1 - a) * c * .35); ctx.globalAlpha = 1;
  });
}
T.tick.push(now => malen(now));

// ---------- Bedienung: wischen oder Pfeiltasten ----------
let start = null;
const bereich = () => document.getElementById('spiel');
bereich().addEventListener('pointerdown', e => { if (e.target.closest('.fbar')) return; start = {x: e.clientX, y: e.clientY, id: e.pointerId, fertig: false}; });
bereich().addEventListener('pointermove', e => {
  if (!start || start.id !== e.pointerId || start.fertig) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y, d = Math.max(28, M.c * .3);
  if (Math.abs(dx) < d && Math.abs(dy) < d) return;
  start.fertig = true;
  schieben(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'u' : 'o'));
});
addEventListener('pointerup', () => { start = null; });
addEventListener('pointercancel', () => { start = null; });
addEventListener('keydown', e => {
  const r = {ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'o', ArrowDown: 'u', a: 'l', d: 'r', w: 'o', s: 'u'}[e.key];
  if (r && laeuft) { e.preventDefault(); schieben(r); }
});

karte = N.startkarte({
  id: SPIEL, titel: 'Zahlenschieber', sub: 'Wischen, verschmelzen, punkten', icon: (window.NEONART || {}).zahlen,
  modi: [{v: '1', n: 'Allein', sitze: 1}],
  optionen: [{k: 'gr', n: 'Feld', w: [{v: 4, n: '4 × 4', d: 'knapp'}, {v: 5, n: '5 × 5', d: 'mehr Platz'}]}],
  wert: p => { const r = (p.rekord || {})[SPIEL]; return r != null ? 'Rekord ' + r.toLocaleString('de-CH') + ' Punkte' : 'noch kein Rekord'; },
  info: () => 'Wische in eine Richtung: Alle Steine rutschen mit. Zwei gleiche Zahlen verschmelzen zur doppelten – das gibt Punkte.',
  los: (e, spieler) => { E = e; SP = spieler[0]; leiste(); neuesSpiel(); }
});
T.start();
window.__ready = true;
window.__zahlen = {get feld() { return feld; }, get steine() { return steine; }, get punkte() { return punkte; }, get laeuft() { return laeuft; }, get zurueck() { return zurueck; }, get n() { return n; },
  schieben, pruefen, setzeFeld(werte) { aufbauenAus(werte.flatMap((r, y) => r.map((v, x) => ({v, x, y})).filter(s => s.v))); verlauf = null; anzeigen(); }};
})();
