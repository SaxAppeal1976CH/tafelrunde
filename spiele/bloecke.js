// Fallblöcke: Blöcke aus vier Quadraten fallen in den Schacht, volle Reihen verschwinden.
// Allein, Duell zu zweit (gegenüber am Tisch oder nebeneinander) oder gegen den Computer. Steuerung mit Wischen und Tippen oder mit Knöpfen.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {el, esc, ton} = T;
const B = 10, VERST = 2;            // Breite, versteckte Reihen oben
// eigene Leuchtfarben je Form, 8 = graue Reihe aus dem Duell
const FARBE = [null, '#ff5fd2', '#5fff9e', '#3ee6ff', '#ffd25f', '#a27bff', '#ff8a5f', '#5f9dff', '#62708f'];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
// Formen im Kasten [Kastengrösse, Zellen]
const FORM = [null,
  [4, [[0, 1], [1, 1], [2, 1], [3, 1]]],
  [2, [[0, 0], [1, 0], [0, 1], [1, 1]]],
  [3, [[1, 0], [0, 1], [1, 1], [2, 1]]],
  [3, [[1, 0], [2, 0], [0, 1], [1, 1]]],
  [3, [[0, 0], [1, 0], [1, 1], [2, 1]]],
  [3, [[0, 0], [0, 1], [1, 1], [2, 1]]],
  [3, [[2, 0], [0, 1], [1, 1], [2, 1]]]
];
const ROT = FORM.map(f => {
  if (!f) return null;
  const [n, z] = f, out = [z];
  for (let r = 1; r < 4; r++) out.push(out[r - 1].map(([x, y]) => [n - 1 - y, x]));
  return out;
});
const KICK = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0]];
const PUNKTE = [0, 100, 300, 500, 800], ANGRIFF = [0, 0, 1, 2, 4];
const tempo = s => Math.max(.035, .85 * Math.pow(.83, s - 1));
const zahl = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
const IC = {
  l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  cw: '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.05-4.95"/><path d="M19 4.5V9h-4.5"/></svg>',
  ccw: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.05-4.95"/><path d="M5 4.5V9h4.5"/></svg>',
  d: '<svg viewBox="0 0 24 24"><path d="M12 5v13M6 12l6 6 6-6"/></svg>',
  drop: '<svg viewBox="0 0 24 24"><path d="M12 3v12M6.5 9.5 12 15l5.5-5.5"/><path d="M5 20h14"/></svg>'
};

let SP = [], laeuft = false, countdown = 0, WAHL = null, karte = null, endeGeplant = false;
const spiel = document.getElementById('spiel');

// ---------- Spielstand eines Spielers ----------
function neuerSpieler(i, sp, R, seed, stufe) {
  return {i, sp, R, H: R + VERST, g: new Uint8Array((R + VERST) * B), cur: null, next: 0, rnd: T.rng(seed), bag: [],
    punkte: 0, reihen: 0, stufe, start: stufe, fall: 0, lock: 0, resets: 0, aus: false, drohung: 0, anim: null, dirty: true,
    vierer: 0, cpu: sp.cpu, rot: !!sp.oben, plan: null, cpuT: 0, halten: new Map()};
}
function zieh(P) {
  if (!P.bag.length) {
    P.bag = [1, 2, 3, 4, 5, 6, 7];
    for (let i = 6; i > 0; i--) { const j = Math.floor(P.rnd() * (i + 1)); [P.bag[i], P.bag[j]] = [P.bag[j], P.bag[i]]; }
  }
  return P.bag.pop();
}
function frei(P, t, r, x, y, g = P.g) {
  for (const [a, b] of ROT[t][r]) {
    const X = x + a, Y = y + b;
    if (X < 0 || X >= B || Y >= P.H) return false;
    if (Y >= 0 && g[Y * B + X]) return false;
  }
  return true;
}
function spawn(P) {
  const t = P.next || zieh(P); P.next = zieh(P);
  P.cur = {t, r: 0, x: FORM[t][0] === 2 ? 4 : 3, y: 1};
  P.fall = 0; P.lock = 0; P.resets = 0; P.dirty = true; P.plan = null;
  if (!frei(P, t, 0, P.cur.x, P.cur.y)) { P.cur.y = 0; if (!frei(P, t, 0, P.cur.x, 0)) { aus(P); return; } }
  naechsten(P);
  if (P.cpu != null) cpuPlanen(P);
}
const amBoden = P => !frei(P, P.cur.t, P.cur.r, P.cur.x, P.cur.y + 1);
function nachBewegung(P) { P.dirty = true; if (amBoden(P) && P.resets < 15) { P.lock = 0; P.resets++; } }
function schieb(P, dx) {
  const c = P.cur; if (!c || P.anim || P.aus) return false;
  if (!frei(P, c.t, c.r, c.x + dx, c.y)) return false;
  c.x += dx; nachBewegung(P); return true;
}
function dreh(P, d) {
  const c = P.cur; if (!c || P.anim || P.aus || c.t === 2) return false;
  const r = (c.r + d + 4) % 4;
  for (const [kx, ky] of KICK) if (frei(P, c.t, r, c.x + kx, c.y + ky)) { c.r = r; c.x += kx; c.y += ky; nachBewegung(P); return true; }
  return false;
}
function weich(P) {
  const c = P.cur; if (!c || P.anim || P.aus) return false;
  if (!frei(P, c.t, c.r, c.x, c.y + 1)) return false;
  c.y++; P.fall = 0; P.punkte += 1; P.dirty = true; info(P); return true;
}
function ganzRunter(P) {
  const c = P.cur; if (!c || P.anim || P.aus) return;
  let n = 0; while (frei(P, c.t, c.r, c.x, c.y + 1)) { c.y++; n++; }
  P.punkte += 2 * n; festsetzen(P);
}
function geistY(P) { const c = P.cur; let y = c.y; while (frei(P, c.t, c.r, c.x, y + 1)) y++; return y; }
function aktion(P, a) {
  if (!laeuft || countdown > 0 || !P || P.cpu != null) return false;
  let ok = false;
  if (a === 'l' || a === 'r') { ok = schieb(P, a === 'l' ? -1 : 1); if (ok) ton.taste(); }
  else if (a === 'cw' || a === 'ccw') { ok = dreh(P, a === 'cw' ? 1 : -1); if (ok) ton.heben(); }
  else if (a === 'd') ok = weich(P);
  else if (a === 'drop') { ganzRunter(P); ok = true; }
  return ok;
}

function festsetzen(P) {
  const c = P.cur; if (!c) return;
  for (const [a, b] of ROT[c.t][c.r]) { const y = c.y + b; if (y >= 0) P.g[y * B + c.x + a] = c.t; }
  P.cur = null; ton.setzen();
  const volle = [];
  for (let y = 0; y < P.H; y++) { let v = true; for (let x = 0; x < B; x++) if (!P.g[y * B + x]) { v = false; break; } if (v) volle.push(y); }
  if (volle.length) { P.anim = {reihen: volle, t: 0}; wertung(P, volle.length); funkenReihen(P, volle); }
  else { muell(P); spawn(P); }
  P.dirty = true; info(P);
}
function wertung(P, n) {
  P.punkte += PUNKTE[n] * P.stufe; P.reihen += n;
  const st = P.start + Math.floor(P.reihen / 10);
  if (n === 4) { P.vierer++; banner(P, 'Vierer!'); ton.sieg(); }
  else ton.schlagen();
  if (st > P.stufe) { P.stufe = st; setTimeout(() => banner(P, 'Stufe ' + st), n === 4 ? 900 : 0); ton.tipp(); }
  const G = SP.find(q => q !== P);
  if (G && !G.aus) {
    let a = ANGRIFF[n];
    const ab = Math.min(a, P.drohung); P.drohung -= ab; a -= ab;
    if (a) { G.drohung += a; drohAnzeige(G); }
    drohAnzeige(P);
  }
}
// graue Reihen von unten, mit einer Lücke
function muell(P) {
  if (!P.drohung) return;
  const n = Math.min(P.drohung, 8); P.drohung -= n;
  const luecke = Math.floor(Math.random() * B);
  for (let k = 0; k < n; k++) {
    P.g.copyWithin(0, B);
    const y = P.H - 1; for (let x = 0; x < B; x++) P.g[y * B + x] = x === luecke ? 0 : 8;
  }
  ton.klack(1); drohAnzeige(P); P.dirty = true;
}
function reihenWeg(P) {
  const weg = new Set(P.anim.reihen), neu = new Uint8Array(P.g.length);
  let z = P.H - 1;
  for (let y = P.H - 1; y >= 0; y--) { if (weg.has(y)) continue; neu.set(P.g.subarray(y * B, (y + 1) * B), z * B); z--; }
  P.g = neu; P.anim = null; spawn(P);
}
function aus(P) {
  P.aus = true; P.cur = null; P.dirty = true;
  if (P.feld) P.feld.classList.add('ko');
  ton.fehler();
  const weiter = SP.filter(q => !q.aus);
  if (!endeGeplant && (SP.length === 1 || weiter.length <= 1)) { endeGeplant = true; setTimeout(() => ende(weiter[0] || null), 1100); }
}

// ---------- Computer ----------
function bewerten(P, t, r, x, y) {
  const g = P.g.slice();
  for (const [a, b] of ROT[t][r]) g[(y + b) * B + x + a] = t;
  const rows = []; let linien = 0;
  for (let yy = 0; yy < P.H; yy++) { let v = true; for (let xx = 0; xx < B; xx++) if (!g[yy * B + xx]) { v = false; break; } if (v) linien++; else rows.push(yy); }
  let agg = 0, loecher = 0, buckel = 0, hoch = 0, vor = -1;
  for (let xx = 0; xx < B; xx++) {
    let h = 0, ober = false;
    for (let k = 0; k < rows.length; k++) {
      const v = g[rows[k] * B + xx];
      if (v && !ober) { ober = true; h = rows.length - k; }
      else if (!v && ober) loecher++;
    }
    agg += h; hoch = Math.max(hoch, h);
    if (vor >= 0) buckel += Math.abs(h - vor); vor = h;
  }
  return -.51 * agg + .76 * linien * (linien >= 2 ? 1.3 : 1) - .36 * loecher * 2 - .18 * buckel - (hoch > P.R - 4 ? 6 : 0);
}
function cpuPlanen(P) {
  const c = P.cur; let best = null;
  const rauschen = [3.2, 1.1, 0][P.cpu] || 0;
  for (let r = 0; r < (c.t === 2 ? 1 : 4); r++) for (let x = -2; x < B; x++) {
    if (!frei(P, c.t, r, x, c.y)) continue;
    let y = c.y; while (frei(P, c.t, r, x, y + 1)) y++;
    const w = bewerten(P, c.t, r, x, y) + (Math.random() - .5) * 2 * rauschen;
    if (!best || w > best.w) best = {r, x, w, fertig: false};
  }
  P.plan = best; P.cpuT = -[.55, .32, .14][P.cpu];
}
function cpuSchritt(P, dt) {
  const pl = P.plan; if (!pl || !P.cur) return;
  P.cpuT += dt;
  const tk = [.24, .12, .05][P.cpu];
  while (P.cpuT >= tk && P.cur && P.plan === pl) {
    P.cpuT -= tk;
    const c = P.cur;
    if (c.r !== pl.r) { if (!dreh(P, 1)) pl.r = c.r; }
    else if (c.x !== pl.x) { if (!schieb(P, Math.sign(pl.x - c.x))) pl.x = c.x; }
    else if (P.cpu === 2) { ganzRunter(P); return; }
    else if (!weich(P)) return;
  }
}

// ---------- Ablauf ----------
const pausiert = () => document.hidden || !!document.querySelector('.pmenue, .rg, .ovl.on, .nende');
function schritt(P, dt) {
  if (P.aus) return;
  if (P.anim) { P.anim.t += dt; P.dirty = true; if (P.anim.t >= .34) reihenWeg(P); return; }
  if (!P.cur) return;
  if (P.cpu != null) cpuSchritt(P, dt);
  else for (const [a, h] of P.halten) {
    h.t += dt;
    while (h.t >= h.n && P.cur) { h.n += a === 'd' ? .045 : .06; aktion(P, a); }
  }
  if (!P.cur) return;
  if (amBoden(P)) { P.lock += dt; if (P.lock >= .5) festsetzen(P); }
  else {
    P.lock = 0; P.fall += dt;
    const g = tempo(P.stufe);
    while (P.fall >= g && P.cur) { P.fall -= g; const c = P.cur; if (frei(P, c.t, c.r, c.x, c.y + 1)) { c.y++; P.dirty = true; } else break; }
  }
}
let letzteZahl = 0;
T.tick.push((now, dt) => {
  if (!SP.length) return;
  if (laeuft && countdown > 0 && !pausiert()) {
    countdown -= dt;
    const z = Math.ceil(countdown / .7);
    if (z !== letzteZahl) { letzteZahl = z; SP.forEach(P => banner(P, z > 0 ? String(z) : 'Los!', .6)); z > 0 ? ton.uhr() : ton.tipp(); }
  } else if (laeuft && !pausiert()) for (const P of SP) schritt(P, dt);
  for (const P of SP) if (P.dirty) malen(P);
});

// ---------- Aufbau der Felder ----------
function mass(w, h, R) {
  const cq = Math.min(w * .97 / (10.36 + 2 * 5.4 + 1.4), h * .93 / (R + .36));
  const ch = Math.min(w * .95 / 10.36, h * .95 / (R + .36 + 3.6 + 2.6 + 1.2));
  if (cq >= ch) {
    const c = cq, sw = Math.max(5.4 * c, Math.min(8.5 * c, (w * .97 - c * 11.76) / 2));
    return {art: 'quer', c, sw, k: Math.min((sw - .35 * c) / 2, 2.6 * c, ((R + .36) * c - .7 * c) / 3)};
  }
  const c = ch;
  return {art: 'hoch', c, sw: 10.36 * c, k: Math.min((10.36 * c - 4 * .3 * c) / 5, 2.4 * c)};
}
function feldHtml(P) {
  const sp = P.sp, cpu = P.cpu != null;
  const tasten = (P.art === 'quer' ? ['l', 'r', 'ccw', 'cw', 'd', 'drop'] : ['l', 'r', 'cw', 'd', 'drop'])
    .map(a => `<button class="taste" data-t="${a}" aria-label="${{l: 'links', r: 'rechts', cw: 'drehen', ccw: 'zurückdrehen', d: 'schneller', drop: 'ganz hinunter'}[a]}">${IC[a]}</button>`).join('');
  return `<div class="innen">
    <div class="seite info">
      <div class="kasten kopf"><div class="name"><i style="--f:${sp.farbe}"></i><span>${esc(sp.name)}</span></div>${N.knopf('menue', 'menue', 'Menü')}</div>
      <div class="kasten nx-k"><small>Nächster</small><canvas class="nx"></canvas></div>
      <div class="kasten"><small>Punkte</small><b class="gross pk">0</b></div>
      <div class="kasten st-k"><small>Stufe</small><b class="st">${P.stufe}</b></div>
      <div class="kasten rh-k"><small>Reihen</small><b class="rh">0</b></div>
    </div>
    <div class="schacht"><canvas class="sc"></canvas><div class="drohung"></div><div class="banner"></div><div class="aus-text">Aus</div></div>
    <div class="seite ts${cpu ? ' cpu' : ''}">${cpu ? `<div class="cpu-txt">Computer<br><small>${['leicht', 'mittel', 'stark'][P.cpu]}</small></div>` : `<div class="tasten">${tasten}</div>`}</div>
  </div>`;
}
function aufbauen() {
  spiel.innerHTML = '';
  const W = innerWidth, H = innerHeight, zwei = SP.length === 2, gg = zwei && SP.some(P => P.rot);
  SP.forEach((P, i) => {
    const r = !zwei ? {x: 0, y: 0, w: W, h: H} : gg ? {x: 0, y: P.rot ? 0 : H / 2, w: W, h: H / 2} : {x: i * W / 2, y: 0, w: W / 2, h: H};
    const m = mass(r.w, r.h, P.R);
    P.art = m.art; P.c = m.c;
    const f = el('div', 'feld ' + m.art + (P.aus ? ' ko' : '') + (zwei && !gg && i === 0 ? ' spiegel' : ''));
    Object.assign(f.style, {left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', transform: P.rot ? 'rotate(180deg)' : ''});
    f.style.setProperty('--c', m.c.toFixed(2) + 'px'); f.style.setProperty('--sw', m.sw.toFixed(1) + 'px'); f.style.setProperty('--k', m.k.toFixed(1) + 'px');
    f.style.setProperty('--u', (m.art === 'quer' ? Math.min(m.c, m.sw / 6) : m.c * .8).toFixed(2) + 'px');
    f.innerHTML = feldHtml(P);
    spiel.appendChild(f);
    P.feld = f; P.cv = f.querySelector('.sc'); P.nx = f.querySelector('.nx');
    P.dpr = Math.min(2, devicePixelRatio || 1);
    P.cpx = Math.max(4, Math.round(m.c * P.dpr));
    P.cv.width = P.cpx * B; P.cv.height = P.cpx * P.R;
    P.cv.style.width = (P.cpx * B / P.dpr) + 'px'; P.cv.style.height = (P.cpx * P.R / P.dpr) + 'px';
    P.ctx = P.cv.getContext('2d');
    P.spr = sprites(P.cpx);
    gesten(P, f.querySelector('.schacht'));
    tastenAn(P, f);
    f.querySelector('[data-a="menue"]').addEventListener('click', e => { ton.knopf(); menue(e.currentTarget, P); });
    P.dirty = true; info(P); naechsten(P); drohAnzeige(P);
    requestAnimationFrame(() => f.classList.add('an'));
  });
}
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (SP.length) aufbauen(); }, 150); });

// ---------- Bedienung ----------
function gesten(P, elm) {
  const g = new Map();
  const sg = () => P.rot ? -1 : 1;
  elm.addEventListener('pointerdown', e => {
    if (!laeuft || P.cpu != null || P.aus) return;
    e.preventDefault();
    try { elm.setPointerCapture(e.pointerId); } catch (x) { /* ohne Capture */ }
    const t = performance.now();
    g.set(e.pointerId, {x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, t0: t, ax: 0, ay: 0, achse: null, hist: [[t, e.clientX, e.clientY]]});
  });
  elm.addEventListener('pointermove', e => {
    const s = g.get(e.pointerId); if (!s) return;
    const k = sg(), c = P.c, t = performance.now();
    const dx = (e.clientX - s.lx) * k, dy = (e.clientY - s.ly) * k;
    s.lx = e.clientX; s.ly = e.clientY;
    s.hist.push([t, e.clientX, e.clientY]); while (s.hist.length > 2 && t - s.hist[0][0] > 110) s.hist.shift();
    const tx = (e.clientX - s.x0) * k, ty = (e.clientY - s.y0) * k;
    if (!s.achse && Math.hypot(tx, ty) > Math.max(10, c * .35)) { s.achse = Math.abs(tx) >= Math.abs(ty) ? 'h' : ty > 0 ? 'v' : 'o'; s.ax = tx; s.ay = ty; }
    else if (s.achse === 'h') s.ax += dx;
    else if (s.achse === 'v') s.ay += dy;
    if (s.achse === 'h') { const st = c * .85; while (Math.abs(s.ax) >= st) { const d = Math.sign(s.ax); s.ax -= d * st; aktion(P, d < 0 ? 'l' : 'r'); } }
    if (s.achse === 'v') while (s.ay >= c) { s.ay -= c; aktion(P, 'd'); }
  });
  elm.addEventListener('pointerup', e => {
    const s = g.get(e.pointerId); if (!s) return; g.delete(e.pointerId);
    const t = performance.now();
    if (!s.achse && t - s.t0 < 330) { aktion(P, 'cw'); return; }
    const h0 = s.hist[0], vy = (e.clientY - h0[2]) * sg() / Math.max(16, t - h0[0]);
    if (s.achse === 'v' && vy > .85) aktion(P, 'drop');
  });
  elm.addEventListener('pointercancel', e => g.delete(e.pointerId));
}
function tastenAn(P, f) {
  f.querySelectorAll('.taste').forEach(b => {
    const a = b.dataset.t;
    const los = e => {
      if (!P.halten.has(a)) return;
      P.halten.delete(a); b.classList.remove('an');
    };
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch (x) { /* ohne */ }
      b.classList.add('an');
      aktion(P, a);
      if (a === 'l' || a === 'r' || a === 'd') P.halten.set(a, {t: 0, n: .17});
      else setTimeout(() => b.classList.remove('an'), 120);
    });
    b.addEventListener('pointerup', los); b.addEventListener('pointercancel', los); b.addEventListener('lostpointercapture', los);
  });
}
// Tastatur (zum Üben am Computer): Pfeile + Leertaste, zweiter Spieler A/D/W/S/Q
addEventListener('keydown', e => {
  if (e.repeat && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'q')) return;
  const P0 = SP.find(P => P.i === 0 && P.cpu == null), P1 = SP.find(P => P.i === 1 && P.cpu == null);
  const k = {ArrowLeft: [P0, 'l'], ArrowRight: [P0, 'r'], ArrowUp: [P0, 'cw'], ArrowDown: [P0, 'd'], ' ': [P0, 'drop'], z: [P0, 'ccw'],
    a: [P1, 'l'], d: [P1, 'r'], w: [P1, 'cw'], s: [P1, 'd'], q: [P1, 'drop']}[e.key];
  if (k && k[0]) { e.preventDefault(); if (!pausiert()) aktion(k[0], k[1]); }
});
function menue(anker, P) {
  N.menue(anker, [{n: 'Neu starten', f: nochmal}, {n: 'Neue Wahl', f: neueWahl}], P.rot ? 180 : 0);
}

// ---------- Zeichnen ----------
function sprites(s) {
  const pad = Math.ceil(s * .3), S = s + 2 * pad;
  const mk = (farbe, art) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    const x = cv.getContext('2d'), p = s * .07, r = s * .2, w = s - 2 * p;
    const rr = () => { x.beginPath(); x.roundRect ? x.roundRect(pad + p, pad + p, w, w, r) : x.rect(pad + p, pad + p, w, w); };
    if (art === 'geist') {
      rr(); x.fillStyle = `rgba(${rgb(farbe)},.08)`; x.fill();
      x.setLineDash([s * .12, s * .08]); x.lineWidth = Math.max(1, s * .05); x.strokeStyle = `rgba(${rgb(farbe)},.55)`; rr(); x.stroke();
      return cv;
    }
    const hell = art === 'aktiv';
    x.shadowColor = farbe; x.shadowBlur = s * (hell ? .42 : .28);
    rr();
    const gr = x.createLinearGradient(0, pad, 0, pad + s);
    gr.addColorStop(0, `rgba(${rgb(farbe)},${hell ? .78 : .64})`); gr.addColorStop(1, `rgba(${rgb(farbe)},${hell ? .4 : .3})`);
    x.fillStyle = gr; x.fill();
    x.shadowBlur = 0;
    x.lineWidth = Math.max(1, s * .07); x.strokeStyle = farbe; rr(); x.stroke();
    // Lichtkante oben
    x.beginPath(); x.moveTo(pad + p + r, pad + p + s * .14); x.lineTo(pad + s - p - r, pad + p + s * .14);
    x.lineWidth = Math.max(1, s * .06); x.strokeStyle = `rgba(255,255,255,${hell ? .75 : .45})`; x.lineCap = 'round'; x.stroke();
    // Kern
    x.fillStyle = `rgba(255,255,255,${hell ? .35 : .18})`; x.beginPath(); x.arc(pad + s / 2, pad + s / 2, s * .09, 0, 6.283); x.fill();
    return cv;
  };
  return {pad, fest: FARBE.map(f => f && mk(f, 'fest')), aktiv: FARBE.map(f => f && mk(f, 'aktiv')), geist: FARBE.map(f => f && mk(f, 'geist'))};
}
function malen(P) {
  P.dirty = false;
  const x = P.ctx, c = P.cpx, W = B * c, H = P.R * c, sp = P.spr, pd = sp.pad;
  x.clearRect(0, 0, W, H);
  x.strokeStyle = 'rgba(120,200,255,.07)'; x.lineWidth = 1; x.beginPath();
  for (let i = 1; i < B; i++) { x.moveTo(i * c + .5, 0); x.lineTo(i * c + .5, H); }
  for (let j = 1; j < P.R; j++) { x.moveTo(0, j * c + .5); x.lineTo(W, j * c + .5); }
  x.stroke();
  const weg = P.anim ? new Set(P.anim.reihen) : null;
  for (let y = VERST; y < P.H; y++) for (let i = 0; i < B; i++) {
    const v = P.g[y * B + i]; if (!v) continue;
    if (weg && weg.has(y)) continue;
    x.drawImage(sp.fest[v], i * c - pd, (y - VERST) * c - pd);
  }
  if (P.anim) {
    const a = P.anim.t / .34;
    for (const y of P.anim.reihen) {
      if (y < VERST) continue;
      const yy = (y - VERST) * c;
      for (let i = 0; i < B; i++) { const v = P.g[y * B + i]; if (v) x.drawImage(sp.aktiv[v], i * c - pd, yy - pd); }
      x.fillStyle = `rgba(255,255,255,${(.9 * (1 - a)).toFixed(3)})`;
      const br = W * (1 - a * .15);
      x.fillRect((W - br) / 2, yy + c * (.5 - .5 * (1 - a)), br, c * (1 - a));
    }
  }
  if (P.cur) {
    const cu = P.cur, gy = geistY(P);
    if (gy !== cu.y) for (const [a, b] of ROT[cu.t][cu.r]) { const y = gy + b; if (y >= VERST) x.drawImage(sp.geist[cu.t], (cu.x + a) * c - pd, (y - VERST) * c - pd); }
    for (const [a, b] of ROT[cu.t][cu.r]) { const y = cu.y + b; if (y >= VERST) x.drawImage(sp.aktiv[cu.t], (cu.x + a) * c - pd, (y - VERST) * c - pd); }
  }
  if (P.aus) { x.fillStyle = 'rgba(4,6,20,.55)'; x.fillRect(0, 0, W, H); }
}
function naechsten(P) {
  if (!P.nx || !P.next) return;
  const cv = P.nx, r = cv.getBoundingClientRect(), d = P.dpr || 1;
  const w = Math.max(1, Math.round((r.width || 80) * d)), h = Math.max(1, Math.round((r.height || 50) * d));
  if (cv.width !== w) cv.width = w;
  if (cv.height !== h) cv.height = h;
  const x = cv.getContext('2d'); x.clearRect(0, 0, w, h);
  const z = ROT[P.next][0], xs = z.map(q => q[0]), ys = z.map(q => q[1]);
  const bw = Math.max(...xs) - Math.min(...xs) + 1, bh = Math.max(...ys) - Math.min(...ys) + 1;
  const s = Math.floor(Math.min(w / 4.4, h / 2.4)), sp = sprites(s);
  const ox = (w - bw * s) / 2 - Math.min(...xs) * s, oy = (h - bh * s) / 2 - Math.min(...ys) * s;
  for (const [a, b] of z) x.drawImage(sp.aktiv[P.next], ox + a * s - sp.pad, oy + b * s - sp.pad);
}
function info(P) {
  if (!P.feld) return;
  const q = s => P.feld.querySelector(s);
  q('.pk').textContent = zahl(P.punkte); q('.st').textContent = P.stufe; q('.rh').textContent = P.reihen;
}
function drohAnzeige(P) {
  if (!P.feld) return;
  const d = P.feld.querySelector('.drohung');
  d.style.height = `calc(var(--c) * ${Math.min(P.drohung, P.R)})`;
  d.classList.toggle('an', P.drohung > 0);
}
function banner(P, txt, dauer = 1.1) {
  if (!P.feld) return;
  const b = P.feld.querySelector('.banner');
  b.textContent = txt; b.classList.remove('an'); void b.offsetWidth; b.classList.add('an');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('an'), dauer * 1000);
}
function funkenReihen(P, reihen) {
  const r = P.cv.getBoundingClientRect();
  for (const y of reihen) {
    if (y < VERST) continue;
    const f = (y - VERST + .5) / P.R, sy = P.rot ? r.bottom - f * r.height : r.top + f * r.height;
    for (let i = 0; i < 3; i++) T.funken(r.left + r.width * (.2 + .3 * i), sy, 10, rgb(FARBE[1 + Math.floor(Math.random() * 7)]));
  }
}

// ---------- Start und Ende ----------
function neuesSpiel(E, spieler) {
  WAHL = {E, spieler};
  const zwei = spieler.length === 2, gg = zwei && spieler.some(s => s.oben);
  const R = gg ? 16 : 20, seed = Math.floor(Math.random() * 1e9), st = +E.opt.tempo || 1;
  SP = spieler.map((sp, i) => neuerSpieler(i, sp, R, seed, st));
  endeGeplant = false;
  aufbauen();
  SP.forEach(spawn);
  laeuft = true; countdown = zwei ? 2.1 : 1.4; letzteZahl = 99;
}
function nochmal() { document.querySelectorAll('.nende').forEach(o => o.remove()); if (WAHL) neuesSpiel(WAHL.E, WAHL.spieler); }
function neueWahl() {
  laeuft = false; SP = []; spiel.innerHTML = '';
  karte.zeigen();
}
function ende(sieger) {
  laeuft = false;
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  if (SP.length === 1) {
    const P = SP[0], neu = N.rekord('bloecke', P.sp, P.punkte, true);
    neu && P.sp.p ? ton.sieg() : ton.remis();
    N.ende({titel: neu && P.sp.p ? 'Neuer Rekord!' : 'Spiel vorbei', text: `${P.reihen} Reihen · Stufe ${P.stufe}${P.vierer ? ` · ${P.vierer} Vierer` : ''}`,
      zeilen: [{name: P.sp.name, wert: zahl(P.punkte), neu: neu && !!P.sp.p, farbe: P.sp.farbe}], nochmal, neu: neueWahl});
    return;
  }
  const [a, b] = SP;
  const s = sieger === a ? 1 : sieger === b ? 0 : .5;
  const res = N.duell('bloecke', a.sp, b.sp, s);
  ton.sieg();
  const zeilen = SP.map((P, i) => ({name: P.sp.name + (P === sieger ? ' ★' : ''), farbe: P.sp.farbe,
    wert: zahl(P.punkte) + (res[i] ? `  (${res[i].diff >= 0 ? '+' : ''}${res[i].diff} Elo)` : '')}));
  N.ende({titel: sieger ? `${sieger.sp.name} gewinnt!` : 'Unentschieden', text: 'Wer zuerst oben anstösst, verliert.', zeilen,
    doppelt: SP.some(P => P.rot), nochmal, neu: neueWahl});
}

karte = N.startkarte({
  id: 'bloecke', titel: 'Fallblöcke', sub: 'Reihen füllen, Reihen räumen', icon: (window.NEONART || {}).bloecke,
  modi: [{v: '1', n: 'Allein', sitze: 1}, {v: '2', n: 'Duell', d: 'zu zweit', sitze: 2}, {v: 'cpu', n: 'Gegen Computer', sitze: 2, cpu: true}],
  optionen: [
    {k: 'tempo', n: 'Tempo', w: [{v: 1, n: 'Gemütlich'}, {v: 4, n: 'Flott'}, {v: 8, n: 'Rasant'}]},
    {k: 'stufe', n: 'Computer', w: [{v: 0, n: 'Leicht'}, {v: 1, n: 'Mittel'}, {v: 2, n: 'Stark'}], std: 1, wenn: E => E.modus === 'cpu'}
  ],
  wert: p => {
    const r = (p.rekord || {}).bloecke, e = (p.elo || {}).bloecke;
    return (r != null ? 'Rekord ' + zahl(r) : 'noch kein Rekord') + (e != null ? ' · ' + e + ' Elo' : '');
  },
  info: E => E.modus === '1' ? 'Seitlich wischen schiebt, tippen dreht, schnell nach unten wischen lässt fallen.'
    : 'Wer 2 oder mehr Reihen auf einmal räumt, schickt dem anderen graue Reihen.',
  los: neuesSpiel
});
T.start();
window.__ready = true;
window.__bloecke = {get SP() { return SP; }, aktion, festsetzen, ende, ganzRunter, get laeuft() { return laeuft; }, get countdown() { return countdown; }};
})();
