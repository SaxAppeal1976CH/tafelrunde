// Leitungen: Kacheln drehen, bis jede Lampe am Strom hängt. Allein, zu zweit (gleiches Rätsel, wer ist schneller?) oder gegen den Computer.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const wurzel = document.getElementById('spiel');
const GR = {k: [6, 5], m: [8, 6], g: [10, 7]};
const CPU_T = [1.45, .85, .5];                         // Sekunden pro Dreh: leicht, mittel, stark
const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];   // dx, dy, Bit, Gegenbit (N=1 O=2 S=4 W=8)
const dreh = (m, r = 1) => { for (let i = 0; i < (r & 3); i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
const bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
let karte = null, E = null, SPIELER = [], PL = [], R = null, laeuft = false, zweit = false, cpuModus = false, countdown = 0, cdZahl = 0;

// ---------- Rätsel: zufälliger Baum ab der Quelle in der Mitte, dann jede Kachel verdreht ----------
function erzeugen(w, h, seed) {
  const rnd = T.rng(seed), ri = n => Math.floor(rnd() * n), n = w * h;
  const sol = new Array(n).fill(0), drin = new Uint8Array(n), q = Math.floor(w / 2) + Math.floor(h / 2) * w;
  let rand = [], anz = 1;
  const nb = (k, i) => { const x = k % w + D[i][0], y = Math.floor(k / w) + D[i][1]; return x >= 0 && y >= 0 && x < w && y < h ? y * w + x : -1; };
  const dazu = k => D.forEach((d, i) => { const k2 = nb(k, i); if (k2 >= 0 && !drin[k2]) rand.push([k, i]); });
  drin[q] = 1; dazu(q);
  while (anz < n) {
    rand = rand.filter(([k, i]) => !drin[nb(k, i)]);
    let j = ri(rand.length);
    for (let t = 0; t < 5 && bits(sol[rand[j][0]]) >= 3; t++) j = ri(rand.length);   // wenige Kreuzungen
    const [k, i] = rand[j], k2 = nb(k, i);
    sol[k] |= D[i][2]; sol[k2] |= D[i][3]; drin[k2] = 1; anz++; dazu(k2);
  }
  const start = sol.map(m => dreh(m, ri(4)));
  const lv = {w, h, q, sol, start, lampen: sol.map((m, k) => bits(m) === 1 && k !== q ? k : -1).filter(k => k >= 0)};
  if (stromZahl(lv, start) === n) { const k = sol.findIndex(m => m !== 5 && m !== 10 && m !== 15); start[k] = dreh(start[k]); }
  return lv;
}
function stromNetz(lv, m) {
  const {w, h, q} = lv, an = new Uint8Array(w * h), st = [q]; an[q] = 1; let anz = 1;
  while (st.length) {
    const k = st.pop(), x = k % w, y = (k - x) / w;
    for (const d of D) {
      if (!(m[k] & d[2])) continue;
      const a = x + d[0], b = y + d[1]; if (a < 0 || b < 0 || a >= w || b >= h) continue;
      const k2 = b * w + a; if (an[k2] || !(m[k2] & d[3])) continue;
      an[k2] = 1; anz++; st.push(k2);
    }
  }
  return {an, anz};
}
const stromZahl = (lv, m) => stromNetz(lv, m).anz;

// ---------- Spielablauf ----------
function los(e, spieler) {
  E = e; SPIELER = spieler; runde();
}
function runde() {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  zweit = SPIELER.length === 2; cpuModus = SPIELER.some(s => s.cpu != null);
  const fl = felder(), f0 = fl[0];
  let [w, h] = GR[E.opt.gr] || GR.m;
  if (f0.h - 90 > f0.w * 1.1) [w, h] = [h, w];
  R = erzeugen(w, h, (Math.random() * 1e9) | 0);
  PL = SPIELER.map((sp, i) => ({sp, i, m: R.start.slice(), r: new Array(w * h).fill(0), ang: new Array(w * h).fill(0), fest: new Uint8Array(w * h),
    an: null, anz: 0, lampenAn: 0, zeit: 0, zeitAnz: -1, zuege: 0, tipps: 0, fertig: false, cpuT: 0, cpuNaechst: 1.2, blink: null, griffe: new Map(), aufgegeben: false}));
  PL.forEach(strom);
  aufbauen();
  laeuft = !zweit; countdown = zweit ? 3 : 0; cdZahl = 4;
  if (!zweit) N.banner('Los!', PL[0].el, .8);
}
function felder() { return N.felder(SPIELER.length, SPIELER.length === 2 && !cpuModus && N.gegenueber()); }
function strom(P) {
  const alt = P.lampenAn, s = stromNetz(R, P.m);
  P.an = s.an; P.anz = s.anz; P.lampenAn = R.lampen.filter(k => s.an[k]).length;
  return P.lampenAn > alt;
}
function drehen(P, k, still) {
  if (!laeuft || P.fertig) return false;
  if (P.fest[k]) { if (!still) { ton.fehler(); P.blink = {k, t: 0, f: '190,150,255'}; } return false; }
  P.m[k] = dreh(P.m[k]); P.r[k]++; P.zuege++;
  if (!still) ton.klack();
  const mehr = strom(P);
  wert(P, 'zuege', P.zuege); wert(P, 'lampen', P.lampenAn + '/' + R.lampen.length);
  if (P.anz === R.w * R.h) fertig(P);
  else if (mehr && !still) ton.tipp();
  return true;
}
function festmachen(P, k) {
  if (!laeuft || P.fertig) return;
  P.fest[k] ^= 1; ton.setzen(); P.blink = {k, t: 0, f: P.fest[k] ? '190,150,255' : '120,200,255'};
}
function tipp(P) {
  if (!laeuft || P.fertig) return;
  const falsch = [];
  P.m.forEach((m, k) => { if (m !== R.sol[k]) falsch.push(k); });
  if (!falsch.length) { ton.fehler(); return; }
  // am liebsten eine Kachel direkt am Stromnetz
  const amNetz = falsch.filter(k => D.some(d => { const x = k % R.w + d[0], y = Math.floor(k / R.w) + d[1]; return x >= 0 && y >= 0 && x < R.w && y < R.h && P.an[y * R.w + x]; }));
  const wahl = amNetz.length ? amNetz : falsch, k = wahl[Math.floor(Math.random() * wahl.length)];
  P.tipps++; P.fest[k] = 0;
  for (let i = 0; i < 3 && P.m[k] !== R.sol[k]; i++) drehen(P, k, true);
  if (!P.fertig) { P.fest[k] = 1; ton.tipp(); }
  P.blink = {k, t: 0, f: '255,210,95'};
}
function cpuZug(P) {
  const st = P.sp.cpu, falsch = [];
  P.m.forEach((m, k) => { if (m !== R.sol[k]) falsch.push(k); });
  if (!falsch.length) return;
  const amNetz = falsch.filter(k => D.some(d => { const x = k % R.w + d[0], y = Math.floor(k / R.w) + d[1]; return x >= 0 && y >= 0 && x < R.w && y < R.h && P.an[y * R.w + x]; }));
  let k;
  if (st === 0 && Math.random() < .18) k = Math.floor(Math.random() * R.w * R.h);      // leichter Computer irrt sich
  else { const wahl = amNetz.length && Math.random() < .8 ? amNetz : falsch; k = wahl[Math.floor(Math.random() * wahl.length)]; }
  drehen(P, k, true);
}
function fertig(P) {
  P.fertig = true; laeuft = false; P.el.classList.add('sieg');
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  R.lampen.forEach(k => { const [x, y] = bildschirm(P, k); T.funken(x, y, 10, '255,210,95'); });
  ton.sieg();
  if (!zweit) return soloEnde(P);
  duellEnde(P);
}
function partie(sp) {
  if (!sp || !sp.p) return;
  const p = T.profile.hol(sp.p.id); if (!p) return;
  p.partien = p.partien || {}; p.partien.leitungen = (p.partien.leitungen || 0) + 1; p.zuletzt = Date.now(); T.profile.aendern(p);
}
function soloEnde(P) {
  const sp = P.sp, t = Math.max(1, Math.round(P.zeit)), wertung = E.opt.gr === 'm' && !P.tipps;
  const neu = wertung ? N.rekord('leitungen', sp, t, false) : (partie(sp), false);
  N.geloest('leitungen', sp);
  N.banner('Strom fliesst!', P.el, 1.3);
  const p = sp.p ? T.profile.hol(sp.p.id) : null, rek = p && p.rekord ? p.rekord.leitungen : null;
  const hinweis = E.opt.gr !== 'm' ? 'Rekorde zählen auf Grösse «Mittel».' : P.tipps ? 'Mit Tipp gelöst: zählt nicht als Rekord.' : '';
  setTimeout(() => N.ende({titel: neu && sp.p ? 'Neuer Rekord!' : 'Alles verbunden!',
    text: `${N.zeit(t)} · ${P.zuege} Züge${P.tipps ? ` · ${P.tipps} Tipp${P.tipps > 1 ? 's' : ''}` : ''}${hinweis ? '<br><small>' + hinweis + '</small>' : ''}`,
    zeilen: sp.p ? [{name: sp.name, wert: rek != null ? 'Rekord ' + N.zeit(rek) : '–', neu: neu && rek === t, farbe: sp.farbe}] : [],
    nochmal: runde, nochmalText: 'Neues Rätsel', neu: neueWahl}), 1400);
}
function duellEnde(W) {
  const L = PL.find(P => P !== W);
  W.el.classList.add('sieg');
  N.banner(W.aufgegeben ? 'Aufgegeben' : 'Gewonnen!', W.el, 1.6); N.banner(L.aufgegeben ? 'Aufgegeben' : 'Zu langsam', L.el, 1.6);
  const res = N.duell('leitungen', PL[0].sp, PL[1].sp, W === PL[0] ? 1 : 0);
  const zeilen = PL.map((P, i) => ({name: P.sp.name + (P === W ? ' ★' : ''), farbe: P.sp.farbe,
    wert: (P === W && !L.aufgegeben ? N.zeit(P.zeit) : P.lampenAn + '/' + R.lampen.length + ' Lampen') + (res[i] ? `  (${res[i].diff >= 0 ? '+' : ''}${res[i].diff} Elo)` : '')}));
  setTimeout(() => N.ende({titel: `${W.sp.name} gewinnt!`, text: L.aufgegeben ? `${L.sp.name} hat aufgegeben.` : 'Wer zuerst alle Lampen zum Leuchten bringt, gewinnt.', zeilen,
    doppelt: PL.some(P => P.rot), nochmal: runde, nochmalText: 'Revanche', neu: neueWahl}), 1500);
}
function aufgeben(P) {
  if (!laeuft) return;
  const W = PL.find(x => x !== P);
  P.aufgegeben = true; laeuft = false; W.fertig = true; ton.remis();
  duellEnde(W);
}
function neueWahl() {
  laeuft = false; PL = []; R = null; wurzel.innerHTML = '';
  karte.zeigen();
}
function wert(P, k, v) { P.el.querySelectorAll(`.hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }

// ---------- Aufbau der Spielerfelder ----------
function aufbauen() {
  wurzel.innerHTML = '';
  PL.forEach(P => {
    const d = el('div', 'pfeld' + (P.sp.cpu != null ? ' cpu' : ''));
    d.innerHTML = '<canvas></canvas>' + N.kopf(P.sp, [{k: 'zeit', n: 'Zeit'}, {k: 'zuege', n: 'Züge'}, {k: 'lampen', n: 'Lampen'}],
      zweit ? [] : [{a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Neues Rätsel'}]);
    wurzel.appendChild(d);
    P.el = d; P.cv = d.querySelector('canvas'); P.ctx = P.cv.getContext('2d');
    d.querySelector('.pkopf').addEventListener('click', ev => {
      const b = ev.target.closest('button[data-a]'); if (!b) return;
      ton.knopf();
      if (b.dataset.a === 'tipp') tipp(P);
      else if (b.dataset.a === 'neu') runde();
      else if (b.dataset.a === 'menue') N.menue(b, zweit
        ? [{n: 'Aufgeben', f: () => aufgeben(P)}, {n: 'Neue Wahl', f: neueWahl}]
        : [{n: 'Neues Rätsel', f: runde}, {n: 'Alle Sperren lösen', f: () => { P.fest.fill(0); }}, {n: 'Neue Wahl', f: neueWahl}], P.rot);
    });
    if (P.sp.cpu == null) bedienung(P);
    wert(P, 'zeit', '0:00'); wert(P, 'zuege', 0); wert(P, 'lampen', P.lampenAn + '/' + R.lampen.length);
  });
  platzieren();
  requestAnimationFrame(() => PL.forEach(P => P.el.classList.add('an')));
}
function platzieren() {
  if (!R) return;
  const fl = felder(), dpr = Math.min(2, devicePixelRatio || 1);
  PL.forEach((P, i) => {
    const f = fl[i], d = P.el; P.rot = f.rot;
    Object.assign(d.style, {left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px', transform: f.rot ? 'rotate(180deg)' : ''});
    const kh = d.querySelector('.pkopf').offsetHeight || 60, m = Math.min(innerWidth, innerHeight);
    const aw = f.w * .95, ah = f.h - kh - m * .06;
    const c = Math.max(12, Math.min(aw / (R.w + .4), ah / (R.h + .4)));
    P.c = c; P.pad = c * .2; P.dpr = dpr;
    const cw = (R.w + .4) * c, ch = (R.h + .4) * c;
    P.cv.style.width = cw + 'px'; P.cv.style.height = ch + 'px';
    P.cv.width = Math.round(cw * dpr); P.cv.height = Math.round(ch * dpr);
  });
}
addEventListener('resize', platzieren);
function bildschirm(P, k) {
  const r = P.cv.getBoundingClientRect(), lx = P.pad + (k % R.w + .5) * P.c, ly = P.pad + (Math.floor(k / R.w) + .5) * P.c;
  return P.rot ? [r.right - lx, r.bottom - ly] : [r.left + lx, r.top + ly];
}
function bedienung(P) {
  const cv = P.cv;
  cv.addEventListener('pointerdown', e => {
    if (!laeuft || P.fertig || N.pausiert()) return;
    const [x, y] = N.lokal(e, cv, P.rot), gx = Math.floor((x - P.pad) / P.c), gy = Math.floor((y - P.pad) / P.c);
    if (gx < 0 || gy < 0 || gx >= R.w || gy >= R.h) return;
    const k = gy * R.w + gx, g = {k, lang: false};
    g.t = setTimeout(() => { g.lang = true; festmachen(P, k); }, 480);
    P.griffe.set(e.pointerId, g);
  });
  const weg = e => { const g = P.griffe.get(e.pointerId); if (!g) return; P.griffe.delete(e.pointerId); clearTimeout(g.t); return g; };
  cv.addEventListener('pointerup', e => { const g = weg(e); if (g && !g.lang) drehen(P, g.k); });
  cv.addEventListener('pointercancel', weg);
}

// ---------- Darstellung ----------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
const ARM = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function malen(P, now, dt) {
  const {ctx, c, pad} = P, {w, h, q} = R, t = now / 1000, gold = P.fertig;
  ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
  ctx.clearRect(0, 0, P.cv.width, P.cv.height);
  ctx.lineCap = 'round';
  const farbe = gold ? '255,226,140' : '62,230,255';
  for (let k = 0; k < w * h; k++) {
    const cx = pad + (k % w + .5) * c, cy = pad + (Math.floor(k / w) + .5) * c, an = P.an[k];
    rr(ctx, cx - c * .46, cy - c * .46, c * .92, c * .92, c * .16);
    ctx.fillStyle = P.fest[k] ? 'rgba(48,40,104,.92)' : an ? 'rgba(14,40,74,.88)' : 'rgba(14,22,54,.82)'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = P.fest[k] ? 'rgba(190,150,255,.75)' : 'rgba(110,210,255,.16)'; ctx.stroke();
    P.ang[k] += (P.r[k] * Math.PI / 2 - P.ang[k]) * Math.min(1, dt * 18);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(P.ang[k]);
    const b0 = R.start[k], arme = () => { ctx.beginPath(); for (let i = 0; i < 4; i++) if (b0 & (1 << i)) { ctx.moveTo(0, 0); ctx.lineTo(ARM[i][0] * c * .5, ARM[i][1] * c * .5); } };
    arme(); ctx.strokeStyle = 'rgba(34,52,100,1)'; ctx.lineWidth = c * .27; ctx.stroke();
    if (an) {
      arme(); ctx.strokeStyle = `rgba(${farbe},.28)`; ctx.lineWidth = c * .24; ctx.stroke();
      arme(); ctx.strokeStyle = `rgb(${farbe})`; ctx.lineWidth = c * .1; ctx.shadowColor = `rgb(${farbe})`; ctx.shadowBlur = c * .25; ctx.stroke(); ctx.shadowBlur = 0;
      arme(); ctx.strokeStyle = 'rgba(240,253,255,.9)'; ctx.lineWidth = c * .035; ctx.stroke();
    } else { arme(); ctx.strokeStyle = 'rgba(96,124,186,.75)'; ctx.lineWidth = c * .09; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, c * .1, 0, 6.283); ctx.fillStyle = an ? `rgb(${farbe})` : 'rgba(96,124,186,.9)'; ctx.fill();
    ctx.restore();
    if (P.blink && P.blink.k === k) {
      P.blink.t += dt; const a = 1 - P.blink.t / .9;
      if (a <= 0) P.blink = null;
      else { rr(ctx, cx - c * .5, cy - c * .5, c, c, c * .2); ctx.strokeStyle = `rgba(${P.blink.f},${a.toFixed(3)})`; ctx.lineWidth = c * .07; ctx.stroke(); }
    }
  }
  // Lampen
  R.lampen.forEach(k => {
    const cx = pad + (k % w + .5) * c, cy = pad + (Math.floor(k / w) + .5) * c, an = P.an[k];
    ctx.beginPath(); ctx.arc(cx, cy, c * .19, 0, 6.283);
    if (an) {
      ctx.save(); ctx.shadowColor = '#ffd25f'; ctx.shadowBlur = c * .55 * (1 + .1 * Math.sin(t * 4 + k)); ctx.fillStyle = '#ffd25f'; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.arc(cx - c * .05, cy - c * .05, c * .07, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
    } else { ctx.fillStyle = '#1a2244'; ctx.fill(); ctx.lineWidth = Math.max(1.5, c * .045); ctx.strokeStyle = 'rgba(255,210,95,.6)'; ctx.stroke(); }
  });
  // Quelle
  const sx = pad + (q % w + .5) * c, sy = pad + (Math.floor(q / w) + .5) * c, s = c * .27;
  ctx.save(); ctx.shadowColor = `rgb(${farbe})`; ctx.shadowBlur = c * .6;
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(sx + Math.cos(a) * s, sy + Math.sin(a) * s); } ctx.closePath();
  ctx.fillStyle = '#0d2148'; ctx.fill(); ctx.lineWidth = Math.max(2, c * .06); ctx.strokeStyle = `rgb(${farbe})`; ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(sx + s * .12, sy - s * .62); ctx.lineTo(sx - s * .3, sy + s * .08); ctx.lineTo(sx + s * .02, sy + s * .08); ctx.lineTo(sx - s * .12, sy + s * .62);
  ctx.lineTo(sx + s * .3, sy - s * .08); ctx.lineTo(sx - s * .02, sy - s * .08); ctx.closePath(); ctx.fillStyle = '#eaffff'; ctx.fill();
}
T.tick.push((now, dt) => {
  if (!R || !PL.length || !PL[0].el) return;
  const halt = N.pausiert();
  if (countdown > 0 && !halt) {
    countdown -= dt;
    const z = Math.ceil(countdown);
    if (z !== cdZahl) { cdZahl = z; PL.forEach(P => N.banner(z > 0 ? String(z) : 'Los!', P.el, .7)); z > 0 ? ton.uhr() : ton.knopf(); }
    if (countdown <= 0) laeuft = true;
  }
  PL.forEach(P => {
    if (laeuft && !halt && !P.fertig) {
      P.zeit += dt;
      const s = Math.floor(P.zeit); if (s !== P.zeitAnz) { P.zeitAnz = s; wert(P, 'zeit', N.zeit(s)); }
      if (P.sp.cpu != null) { P.cpuT += dt; if (P.cpuT >= P.cpuNaechst) { P.cpuT = 0; P.cpuNaechst = CPU_T[P.sp.cpu] * (.6 + Math.random() * .8); cpuZug(P); } }
    }
    malen(P, now, dt);
  });
});

karte = N.startkarte({
  id: 'leitungen', titel: 'Leitungen', sub: 'Kacheln drehen, alle Lampen anschliessen', icon: (window.NEONART || {}).leitungen,
  modi: [{v: '1', n: 'Allein', sitze: 1}, {v: '2', n: 'Zu zweit', d: 'gleiches Rätsel', sitze: 2}, {v: 'cpu', n: 'Gegen Computer', sitze: 2, cpu: true}],
  optionen: [
    {k: 'gr', n: 'Grösse', w: [{v: 'k', n: 'Klein'}, {v: 'm', n: 'Mittel'}, {v: 'g', n: 'Gross'}], std: 1},
    {k: 'stufe', n: 'Computer', w: [{v: 0, n: 'Leicht'}, {v: 1, n: 'Mittel'}, {v: 2, n: 'Stark'}], std: 1, wenn: E => E.modus === 'cpu'}
  ],
  wert: p => {
    const r = (p.rekord || {}).leitungen, e = (p.elo || {}).leitungen;
    return (r != null ? 'Rekord ' + N.zeit(r) : 'noch kein Rekord') + (e != null ? ' · ' + e + ' Elo' : '');
  },
  info: E => E.modus === '1' ? 'Tippen dreht eine Kachel. Lange drücken sperrt sie. Rekorde zählen auf «Mittel».'
    : 'Beide bekommen das gleiche Rätsel. Wer zuerst alle Lampen anschliesst, gewinnt.',
  los
});
T.start();
window.__ready = true;
window.__leit = {get PL() { return PL; }, get R() { return R; }, get laeuft() { return laeuft; }, erzeugen, stromZahl, drehen, festmachen, bildschirm,
  loesen(i = 0) { const P = PL[i]; P.fest.fill(0); for (let k = 0; k < R.w * R.h && !P.fertig; k++) for (let j = 0; j < 3 && P.m[k] !== R.sol[k] && !P.fertig; j++) drehen(P, k, true); },
  fastLoesen(i = 0) { const P = PL[i]; let rest = 0; P.m.forEach((m, k) => { if (m !== R.sol[k]) rest++; }); for (let k = 0; k < R.w * R.h && rest > 1; k++) if (P.m[k] !== R.sol[k]) { for (let j = 0; j < 3 && P.m[k] !== R.sol[k]; j++) drehen(P, k, true); rest--; } }};
})();
