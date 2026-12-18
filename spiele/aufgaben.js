// Schach-Aufgaben: Weiss zieht und setzt matt – erst in 1 Zug, dann in 2 Zügen. Jede Stufe ist eine feste Aufgabe mit genau einem Lösungszug.
// Rekord = höchste gelöste Stufe. Die Aufgaben stammen aus tools/aufgaben_erzeugen.py (aufgaben-daten.js).
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, C = window.Schach, A = window.AUFGABEN, {ton} = T;
const SPIEL = 'aufgaben', KEY = 'tafelrunde.aufgaben.stand';
const cv = document.getElementById('brett'), ctx = cv.getContext('2d');
const N1 = A.m1.length, NA = N1 + A.m2.length;

// ---------- Figuren (eigene Neon-Formen, 100 × 100) ----------
const BASIS = 'M24 90H76Q80 90 80 86V82Q80 78 76 78H24Q20 78 20 82V86Q20 90 24 90Z';
const kreis = (x, y, r) => `M${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}Z`;
const FORM = {
  p: BASIS + 'M35 78Q38 62 44 55H56Q62 62 65 78Z' + 'M39 55H61Q64 55 64 52Q64 49 61 49H39Q36 49 36 52Q36 55 39 55Z' + kreis(50, 36, 12),
  r: BASIS + 'M31 78L34 46H66L69 78Z' + 'M29 46V24H38V31H45.5V24H54.5V31H62V24H71V46Z',
  b: BASIS + 'M36 78Q40 68 44 62H56Q60 68 64 78Z' + 'M37 62H63V56H37Z' + 'M50 18Q67 32 64 46Q61 56 50 56Q39 56 36 46Q33 32 50 18Z' + kreis(50, 13, 4.5),
  n: BASIS + 'M30 78Q29 62 39 54Q46 48 43 43L31 50Q23 52 21 45L23 38Q35 26 41 20L41 10L48 17Q63 15 71 31Q79 49 72 78Z',
  q: BASIS + 'M32 78L36 58H64L68 78Z' + 'M30 58L23 29L38 44L50 23L62 44L77 29L70 58Z' + kreis(23, 25, 5) + kreis(50, 18, 5) + kreis(77, 25, 5),
  k: BASIS + 'M32 78L36 56H64L68 78Z' + 'M30 56Q24 36 39 33Q46 32 50 39Q54 32 61 33Q76 36 70 56Z' + 'M47 8H53V15H60V21H53V32H47V21H40V15H47Z'
};
const DETAIL = {b: 'M55 28L47 42', n: kreis(47, 30, 2.6), q: 'M36 58H64', k: 'M36 56H64', p: '', r: 'M34 46H66'};
const PFAD = {}, PFADD = {};
for (const k in FORM) { PFAD[k] = new Path2D(FORM[k]); PFADD[k] = new Path2D(DETAIL[k]); }

let karte = null, SPL = null, H = null, P = null, M = {c: 60, ox: 0, oy: 0};
let laeuft = false, zeitS = 0, zeitAnz = -1, wahl = -1, ziele = [], zug = null, anim = null, rot = null, tippStufe = 0, geloestT = 0;

// ---------- Aufgaben ----------
const aufgabe = st => st <= N1 ? {n: 1, a: A.m1[st - 1]} : {n: 2, a: A.m2[(st - N1 - 1) % A.m2.length]};
const istMatt = s => C.inCheck(s) && !C.moves(s).length;
const mattZuege = s => C.moves(s).filter(m => istMatt(C.play(s, m)));
const stand = sp => T.store.get(KEY, {})[sp && sp.p ? sp.p.id : 'gast'] || 1;
function standSetzen(sp, n) { const s = T.store.get(KEY, {}); s[sp && sp.p ? sp.p.id : 'gast'] = n; T.store.set(KEY, s); }

function stufeLaden(st) {
  document.querySelectorAll('.nende').forEach(o => o.remove());
  const {n, a} = aufgabe(st);
  P = {stufe: st, n, fen: a[0], key: a[1], s: C.fromFEN(a[0]), phase: 1, fehler: 0, tipps: 0, letzter: null};
  laeuft = true; zeitS = 0; zeitAnz = -1; wahl = -1; ziele = []; anim = null; rot = null; tippStufe = 0; geloestT = 0; zug = null;
  mass();
  H.set('stufe', st); H.set('art', 'Matt in ' + n); H.set('fehler', 0); H.set('zeit', '0:00');
  N.banner(n === 1 ? 'Matt in 1' : 'Matt in 2', document.body, 1.1);
}
function neuBeginnen() { if (!P) return; const f = P.fehler, t = P.tipps; stufeLaden(P.stufe); P.fehler = f; P.tipps = t; H.set('fehler', f); }
function ziehen(m) {
  const s0 = P.s, s1 = C.play(s0, m), cap = !!s0.b[m.to];
  anim = {von: m.from, nach: m.to, fig: s0.b[m.from], t: performance.now()};
  P.vorher = s0; P.s = s1; P.letzter = m; P.tipp = null; wahl = -1; ziele = []; tippStufe = 0;
  cap ? ton.schlagen() : ton.setzen();
  return s1;
}
function versuch(m) {
  if (!laeuft || P.s.turn !== 'w') return;
  const s1 = ziehen(m);
  if (istMatt(s1)) { if (P.n === 1 || P.phase === 2) return geloest(); }
  if (P.n === 2 && P.phase === 1 && C.uci(m) === P.key) {
    P.phase = 2; N.banner('Gut! Jetzt matt setzen', document.body, 1.1); ton.tipp();
    setTimeout(schwarzZieht, 750);
    return;
  }
  // falsch: kurz zeigen, dann zurück
  P.fehler++; H.set('fehler', P.fehler); laeuft = false;
  rot = {k: m.to, t: performance.now()};
  setTimeout(() => { ton.fehler(); N.banner(P.n === 2 && P.phase === 1 ? 'Nicht der Lösungszug' : 'Nicht matt', document.body, .9); }, 250);
  setTimeout(() => { P.s = P.vorher; P.letzter = P.phase === 2 ? P.schwarz : null; anim = null; rot = null; laeuft = true; }, 1100);
}
function schwarzZieht() {
  if (!P || P.s.turn !== 'b') return;
  // zähester Zug: nach dem Weiss am wenigsten Matts hat
  let best = [], bw = Infinity;
  for (const r of C.moves(P.s)) { const w = mattZuege(C.play(P.s, r)).length; if (w < bw) { bw = w; best = [r]; } else if (w === bw) best.push(r); }
  const r = best[Math.floor(Math.random() * best.length)];
  ziehen(r); P.schwarz = r;
}
function tipp() {
  if (!laeuft || P.s.turn !== 'w') return;
  const m = P.phase === 1 && P.n === 2 ? C.fromUci(P.s, P.key) : mattZuege(P.s)[0];
  if (!m) return;
  if (tippStufe === 0) { P.tipps++; tippStufe = 1; waehlen(m.from); P.tipp = {von: m.from, nach: -1, t: performance.now()}; }
  else { tippStufe = 2; P.tipp = {von: m.from, nach: m.to, t: performance.now()}; waehlen(m.from); }
  ton.tipp();
}
const sterne = () => { const x = P.fehler + P.tipps; return x === 0 ? 3 : x <= 2 ? 2 : 1; };
function geloest() {
  laeuft = false; geloestT = performance.now();
  const st = P.stufe, s = sterne(), neu = N.rekord(SPIEL, SPL, st, true);
  N.geloest(SPIEL, SPL); standSetzen(SPL, st + 1);
  ton.sieg(); N.banner('Matt!', document.body, 1.1);
  const k = C.kingSq(P.s.b, 'b'); T.funken(feldX(k), feldY(k), 30, '255,95,210');
  const stern = '★'.repeat(s) + '☆'.repeat(3 - s);
  const rek = SPL.p ? Math.max(st, (T.profile.hol(SPL.p.id).rekord || {})[SPIEL] || 0) : 0;
  setTimeout(() => N.ende({titel: `Stufe ${st} gelöst!`,
    text: `<span style="font-size:1.6em;letter-spacing:.15em;color:#ffd25f">${stern}</span><br>Matt in ${P.n} · ${N.zeit(zeitS)}${P.fehler ? ` · ${P.fehler} Fehler` : ''}${P.tipps ? ` · ${P.tipps} Tipp${P.tipps > 1 ? 's' : ''}` : ''}`,
    zeilen: SPL.p ? [{name: SPL.name, wert: 'Rekord: Stufe ' + rek, neu: neu && st > 1, farbe: SPL.farbe}] : [],
    nochmal: () => stufeLaden(st + 1), nochmalText: 'Nächste Aufgabe', neu: neueWahl, doppelt: N.gegenueber()}), 1500);
}
function neueWahl() { laeuft = false; P = null; ctx.clearRect(0, 0, cv.width, cv.height); document.querySelectorAll('.nhud').forEach(h => h.classList.remove('an')); karte.zeigen(); }
function waehlen(k) { wahl = k; ziele = C.moves(P.s).filter(m => m.from === k); }

// ---------- Darstellung ----------
let dpr = 1;
function mass() {
  dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, Hh = innerHeight, m = Math.min(W, Hh);
  cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
  const hud = Math.max(78, m * .13), oben = document.body.classList.contains('zweiseitig') ? hud : m * .03;
  const ah = Hh - hud - oben - m * .03, aw = W * .96;
  const c = Math.min(aw, ah) / 8.5;
  M = {c, ox: (W - 8 * c) / 2, oy: oben + (ah - 8 * c) / 2 + m * .015};
}
const feldX = k => M.ox + ((k & 7) + .5) * M.c, feldY = k => M.oy + (7 - (k >> 3) + .5) * M.c;
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function figur(f, x, y, gr, a = 1) {
  const weiss = f === f.toUpperCase(), t = f.toLowerCase(), s = gr / 100;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x - gr / 2, y - gr / 2); ctx.scale(s, s);
  ctx.shadowColor = weiss ? 'rgba(62,230,255,.9)' : 'rgba(255,95,210,.9)'; ctx.shadowBlur = 14 * s * 4;
  ctx.fillStyle = weiss ? '#eaf6ff' : '#2a1544'; ctx.fill(PFAD[t]);
  ctx.shadowBlur = 0; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = weiss ? '#3ee6ff' : '#ff5fd2'; ctx.lineWidth = 3.2; ctx.stroke(PFAD[t]);
  ctx.strokeStyle = weiss ? 'rgba(40,70,130,.8)' : '#ff5fd2'; ctx.lineWidth = 3; ctx.stroke(PFADD[t]);
  ctx.restore();
}
function malen(now) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cv.width / dpr, cv.height / dpr);
  if (!P) return;
  const {c, ox, oy} = M, s = P.s;
  rr(ox - c * .22, oy - c * .22, 8 * c + c * .44, 8 * c + c * .44, c * .25);
  ctx.fillStyle = 'rgba(8,12,34,.85)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(110,210,255,.35)'; ctx.stroke();
  for (let k = 0; k < 64; k++) {
    const x = ox + (k & 7) * c, y = oy + (7 - (k >> 3)) * c, hell = ((k & 7) + (k >> 3)) % 2 === 1;
    ctx.fillStyle = hell ? '#22336a' : '#131c42'; ctx.fillRect(x, y, c, c);
    if (P.letzter && (k === P.letzter.from || k === P.letzter.to)) { ctx.fillStyle = 'rgba(255,210,95,.2)'; ctx.fillRect(x, y, c, c); }
    if (k === wahl) { ctx.fillStyle = 'rgba(62,230,255,.3)'; ctx.fillRect(x, y, c, c); }
  }
  // Koordinaten
  ctx.font = `600 ${c * .16}px Jost, sans-serif`; ctx.fillStyle = 'rgba(160,190,240,.55)';
  for (let i = 0; i < 8; i++) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(8 - i, ox + c * .05, oy + i * c + c * .04);
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('abcdefgh'[i], ox + (i + 1) * c - c * .05, oy + 8 * c - c * .03);
  }
  // Schach
  for (const farbe of ['w', 'b']) {
    if (!C.inCheck(s, farbe)) continue;
    const k = C.kingSq(s.b, farbe), g = ctx.createRadialGradient(feldX(k), feldY(k), 0, feldX(k), feldY(k), c * .6);
    g.addColorStop(0, 'rgba(255,60,90,.75)'); g.addColorStop(1, 'rgba(255,60,90,0)'); ctx.fillStyle = g; ctx.fillRect(feldX(k) - c / 2, feldY(k) - c / 2, c, c);
  }
  if (rot) { const a = Math.max(0, 1 - (now - rot.t) / 1100); ctx.fillStyle = `rgba(255,60,90,${(.45 * a).toFixed(3)})`; ctx.fillRect(feldX(rot.k) - c / 2, feldY(rot.k) - c / 2, c, c); }
  if (P.tipp) {
    const a = .55 + .45 * Math.sin(now / 180);
    for (const k of [P.tipp.von, P.tipp.nach]) if (k >= 0) { rr(feldX(k) - c * .46, feldY(k) - c * .46, c * .92, c * .92, c * .14); ctx.strokeStyle = `rgba(255,210,95,${a.toFixed(3)})`; ctx.lineWidth = c * .06; ctx.stroke(); }
  }
  // Figuren
  const an = anim && now - anim.t < 260 ? anim : null;
  for (let k = 0; k < 64; k++) {
    const f = s.b[k]; if (!f) continue;
    if (an && k === an.nach) continue;
    if (zug && zug.drag && k === zug.von) continue;
    figur(f, feldX(k), feldY(k), c * .86);
  }
  if (an) {
    const t = Math.min(1, (now - an.t) / 260), e = 1 - (1 - t) ** 3;
    figur(s.b[an.nach] || an.fig, feldX(an.von) + (feldX(an.nach) - feldX(an.von)) * e, feldY(an.von) + (feldY(an.nach) - feldY(an.von)) * e, c * .86);
  }
  // Ziele
  for (const m of ziele) {
    const x = feldX(m.to), y = feldY(m.to);
    ctx.beginPath();
    if (s.b[m.to]) { ctx.arc(x, y, c * .44, 0, 6.283); ctx.strokeStyle = 'rgba(62,230,255,.7)'; ctx.lineWidth = c * .06; ctx.stroke(); }
    else { ctx.arc(x, y, c * .13, 0, 6.283); ctx.fillStyle = 'rgba(62,230,255,.65)'; ctx.fill(); }
  }
  if (zug && zug.drag) figur(s.b[zug.von], zug.x, zug.y - c * .25, c * 1.0);
  if (geloestT) { const a = Math.min(1, (now - geloestT) / 500); rr(ox - c * .22, oy - c * .22, 8 * c + c * .44, 8 * c + c * .44, c * .25); ctx.strokeStyle = `rgba(255,95,210,${a})`; ctx.lineWidth = 3; ctx.stroke(); }
}
T.tick.push((now, dt) => {
  if (laeuft && P && !N.pausiert()) { zeitS += dt; const s = Math.floor(zeitS); if (s !== zeitAnz) { zeitAnz = s; H.set('zeit', N.zeit(s)); } }
  malen(now);
});
addEventListener('resize', mass);

// ---------- Bedienung: antippen oder ziehen ----------
const feldBei = (x, y) => { const f = Math.floor((x - M.ox) / M.c), r = 7 - Math.floor((y - M.oy) / M.c); return f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f; };
function zielZug(k) { const ms = ziele.filter(m => m.to === k); return ms.find(m => !m.promo || m.promo === 'q') || null; }
cv.addEventListener('pointerdown', e => {
  if (!P || !laeuft || N.pausiert() || P.s.turn !== 'w' || anim && performance.now() - anim.t < 260) return;
  const k = feldBei(e.clientX, e.clientY); if (k < 0) return;
  if (wahl >= 0) { const m = zielZug(k); if (m) { versuch(m); return; } }
  const f = P.s.b[k];
  if (f && f === f.toUpperCase()) {
    waehlen(k); ton.heben();
    zug = {id: e.pointerId, von: k, x: e.clientX, y: e.clientY, drag: false, x0: e.clientX, y0: e.clientY};
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
  } else { wahl = -1; ziele = []; }
});
cv.addEventListener('pointermove', e => {
  if (!zug || zug.id !== e.pointerId) return;
  zug.x = e.clientX; zug.y = e.clientY;
  if (!zug.drag && Math.hypot(zug.x - zug.x0, zug.y - zug.y0) > M.c * .25) zug.drag = true;
});
const loslassen = e => {
  if (!zug || zug.id !== e.pointerId) return;
  const z = zug; zug = null;
  if (!z.drag) return;
  const k = feldBei(e.clientX, e.clientY - M.c * .25), m = k >= 0 && k !== z.von ? zielZug(k) : null;
  if (m && laeuft) versuch(m);
};
cv.addEventListener('pointerup', loslassen);
cv.addEventListener('pointercancel', e => { if (zug && zug.id === e.pointerId) zug = null; });

function hudBauen() {
  H = N.hud({links: [{a: 'menue', icon: 'menue', n: 'Menü'}], werte: [{k: 'stufe', n: 'Stufe'}, {k: 'art', n: 'Weiss zieht'}, {k: 'fehler', n: 'Fehler'}, {k: 'zeit', n: 'Zeit'}],
    rechts: [{a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Aufgabe neu beginnen'}]}, (a, r, b) => {
    if (a === 'menue') N.menue(b, [{n: 'Aufgabe überspringen', f: () => { const st = P.stufe + 1; standSetzen(SPL, st); stufeLaden(st); }}, {n: 'Von vorn: Stufe 1', f: () => { standSetzen(SPL, 1); stufeLaden(1); }}, {n: 'Neue Wahl', f: neueWahl}], r);
    else if (a === 'tipp') tipp();
    else if (a === 'neu') neuBeginnen();
  });
}

karte = N.startkarte({
  id: SPIEL, titel: 'Schach-Aufgaben', sub: 'Weiss zieht und setzt matt', icon: (window.NEONART || {}).aufgaben,
  modi: [{v: '1', n: 'Allein', sitze: 1}],
  wert: p => { const r = (p.rekord || {})[SPIEL]; return r != null ? 'Rekord: Stufe ' + r : 'noch keine Aufgabe gelöst'; },
  info: E => {
    const id = (E.sitze[0] || {}).id, n = T.store.get(KEY, {})[id && id !== 'gast' ? id : 'gast'] || 1;
    return `Stufe 1–${N1}: <b>Matt in 1</b>. Danach ${A.m2.length} Aufgaben <b>Matt in 2</b> – jede hat genau einen Lösungszug.<br>Du beginnst bei <b>Stufe ${n}</b>.`;
  },
  los: (E, spieler) => { SPL = spieler[0]; hudBauen(); stufeLaden(stand(SPL)); }
});
T.start();
mass();
window.__ready = true;
window.__auf = {get P() { return P; }, get laeuft() { return laeuft; }, get M() { return M; }, N1, NA, aufgabe, mattZuege, feldX, feldY, stufeLaden, versuch};
})();
