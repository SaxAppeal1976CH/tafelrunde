// Lichtstrahl: Spiegel antippen und drehen, bis der Strahl alle Kristalle zum Leuchten bringt.
// Jede Stufe ist fest (gleich für alle), wird grösser und kniffliger. Rekord = höchste gelöste Stufe.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton} = T;
const KEY = 'tafelrunde.lichtstrahl.stand';
const cv = document.getElementById('brett'), ctx = cv.getContext('2d');
const KRIST = ['#ff5fd2', '#ffd25f', '#5fff9e', '#a27bff', '#ff8a5f', '#5f9dff'];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
let L = null, SPL = null, karte = null, H = null, M = {c: 40, ox: 0, oy: 0}, spur = {pts: [], an: new Set()};
let laeuft = false, geloestT = 0, zeitS = 0, zeitAnz = -1, blitz = null;

// ---------- Stufe erzeugen: zuerst ein Lichtweg mit Spiegeln, dann Kristalle darauf, dann Ablenkung ----------
const spiegeln = (s, d) => s === 1 ? [-d[1], -d[0]] : [d[1], d[0]];   // 1 = «/», 2 = «\»
function groesse(stufe) {
  let w = Math.min(11, 5 + Math.floor((stufe - 1) / 2)), h = Math.min(7, 4 + Math.floor((stufe - 1) / 3));
  if (innerHeight > innerWidth * 1.1) [w, h] = [h, w];
  return [w, h];
}
function erzeugen(stufe) {
  const [w, h] = groesse(stufe), rnd = T.rng(stufe * 7919 + 17), ri = n => Math.floor(rnd() * n);
  const nZiel = Math.min(2 + Math.floor((stufe - 1) / 3), 6);
  for (let minSp = Math.min(2 + Math.floor(stufe / 2), 9); minSp >= 1; minSp--) for (let v = 0; v < 300; v++) {
    const seite = ri(4); let x, y, d;
    if (seite === 0) { x = 0; y = ri(h); d = [1, 0]; } else if (seite === 1) { x = ri(w); y = 0; d = [0, 1]; }
    else if (seite === 2) { x = w - 1; y = ri(h); d = [-1, 0]; } else { x = ri(w); y = h - 1; d = [0, -1]; }
    const q = {x: x - d[0], y: y - d[1], d};
    const weg = [], belegt = new Set(); let gerade = 0, sp = 0, ok = true;
    while (x >= 0 && y >= 0 && x < w && y < h) {
      const k = y * w + x; if (belegt.has(k)) { ok = false; break; }
      belegt.add(k);
      let n = null;
      if (gerade >= 1 && sp < minSp + 2 && rnd() < .4) {
        const opt = [[-d[1], d[0]], [d[1], -d[0]]].filter(m => { const a = x + m[0], b = y + m[1]; return a >= 0 && b >= 0 && a < w && b < h && !belegt.has(b * w + a); });
        if (opt.length) n = opt[ri(opt.length)];
      }
      if (n) { const g = spiegeln(1, d); weg.push({x, y, s: g[0] === n[0] && g[1] === n[1] ? 1 : 2}); d = n; sp++; gerade = 0; }
      else { weg.push({x, y, s: 0}); gerade++; }
      x += d[0]; y += d[1];
    }
    if (!ok || sp < minSp || weg[weg.length - 1].s) continue;
    const erste = weg.findIndex(c => c.s);
    const kand = weg.map((c, i) => ({c, i})).filter(o => !o.c.s && o.i > erste);
    if (kand.length < nZiel) continue;
    const ziele = [kand.pop()];
    while (ziele.length < nZiel && kand.length) ziele.push(kand.splice(ri(kand.length), 1)[0]);
    const z = Array.from({length: w * h}, () => ({a: 'leer'}));
    weg.forEach(c => { if (c.s) z[c.y * w + c.x] = {a: 'sp', l: c.s, s: c.s, weg: true}; });
    ziele.forEach((o, j) => { z[o.c.y * w + o.c.x] = {a: 'ziel', f: KRIST[j % KRIST.length], an: 0}; });
    // Ablenkung: weitere Spiegel und Mauern ausserhalb des Lichtwegs
    const frei = []; for (let k = 0; k < w * h; k++) if (!belegt.has(k)) frei.push(k);
    const nSp = Math.round(frei.length * Math.min(.32, .12 + stufe * .014)), nWand = stufe >= 3 ? Math.round(frei.length * .07) : 0;
    for (let j = 0; j < nSp && frei.length; j++) { const k = frei.splice(ri(frei.length), 1)[0], s = 1 + ri(2); z[k] = {a: 'sp', s, l: 0}; }
    for (let j = 0; j < nWand && frei.length; j++) z[frei.splice(ri(frei.length), 1)[0]] = {a: 'wand'};
    // Spiegel des Lichtwegs verdrehen
    const wegSp = z.filter(c => c.a === 'sp' && c.weg);
    wegSp.forEach(c => { if (rnd() < .62) c.s = 3 - c.l; });
    const lv = {stufe, w, h, q, z, nZiel};
    if (verfolgen(lv).an.size === nZiel) wegSp[0].s = 3 - wegSp[0].l;
    z.forEach(c => { if (c.a === 'sp') { c.start = c.s; c.ziel = c.s === 1 ? -Math.PI / 4 : Math.PI / 4; c.ang = c.ziel; } });
    return lv;
  }
  return null;
}
function verfolgen(lv = L) {
  const {w, h, q, z} = lv;
  let x = q.x + q.d[0], y = q.y + q.d[1], d = q.d;
  const pts = [[q.x, q.y]], an = new Set(), seen = new Set();
  for (let i = 0; i < 800; i++) {
    if (x < 0 || y < 0 || x >= w || y >= h) { pts.push([x - d[0] * .15, y - d[1] * .15]); break; }
    const k = y * w + x, c = z[k], key = k * 4 + (d[0] === 1 ? 0 : d[0] === -1 ? 1 : d[1] === 1 ? 2 : 3);
    if (seen.has(key)) { pts.push([x, y]); break; }
    seen.add(key);
    if (c.a === 'wand') { pts.push([x - d[0] * .5, y - d[1] * .5]); break; }
    if (c.a === 'ziel') an.add(k);
    if (c.a === 'sp') { pts.push([x, y]); d = spiegeln(c.s, d); }
    x += d[0]; y += d[1];
  }
  return {pts, an};
}

// ---------- Spielablauf ----------
const stand = sp => T.store.get(KEY, {})[sp && sp.p ? sp.p.id : 'gast'] || 1;
function standSetzen(sp, n) { const s = T.store.get(KEY, {}); s[sp && sp.p ? sp.p.id : 'gast'] = n; T.store.set(KEY, s); }
function stufeLaden(n) {
  document.querySelectorAll('.nende').forEach(o => o.remove());
  L = erzeugen(n); L.zuege = 0; L.tipps = 0;
  zeitS = 0; zeitAnz = -1; laeuft = true; geloestT = 0; blitz = null;
  mass(); neuVerfolgen(true);
  H.set('stufe', n); H.set('zuege', 0); H.set('zeit', '0:00');
  banner('Stufe ' + n);
}
function zuruecksetzen() {
  if (!L) return;
  L.z.forEach(c => { if (c.a === 'sp' && c.s !== c.start) { c.s = c.start; c.ziel += Math.PI / 2; } });
  L.zuege = 0; H.set('zuege', 0); laeuft = true; geloestT = 0; neuVerfolgen(true);
}
function neuVerfolgen(still) {
  const alt = spur.an;
  spur = verfolgen();
  L.z.forEach((c, k) => { if (c.a === 'ziel') c.an = spur.an.has(k) ? 1 : 0; });
  if (!still) for (const k of spur.an) if (!alt.has(k)) { ton.tipp(); break; }
  if (laeuft && spur.an.size === L.nZiel) geloest();
}
function drehen(k) {
  const c = L.z[k]; if (!c || c.a !== 'sp' || !laeuft) return false;
  c.s = 3 - c.s; c.ziel += Math.PI / 2;
  L.zuege++; H.set('zuege', L.zuege); ton.heben();
  neuVerfolgen(false);
  return true;
}
function tipp() {
  if (!laeuft) return;
  const k = L.z.findIndex(c => c.a === 'sp' && c.weg && c.s !== c.l);
  if (k < 0) { ton.fehler(); return; }
  L.tipps++; blitz = {k, t: 0};
  drehen(k);
}
function geloest() {
  laeuft = false; geloestT = performance.now();
  const n = L.stufe, neu = N.rekord('lichtstrahl', SPL, n, true);
  N.geloest('lichtstrahl', SPL);
  standSetzen(SPL, n + 1);
  ton.sieg(); banner('Gelöst!');
  L.z.forEach((c, k) => { if (c.a === 'ziel') T.funken(px(k % L.w), py(Math.floor(k / L.w)), 26, rgb(c.f)); });
  setTimeout(() => N.ende({titel: `Stufe ${n} gelöst!`, text: `${L.zuege} Züge · ${N.zeit(zeitS)}${L.tipps ? ` · ${L.tipps} Tipp${L.tipps > 1 ? 's' : ''}` : ''}`,
    zeilen: SPL.p ? [{name: SPL.name, wert: 'Rekord: Stufe ' + Math.max(n, (SPL.p.rekord || {}).lichtstrahl || 0), neu: neu && n > 1, farbe: SPL.farbe}] : [],
    nochmal: () => stufeLaden(n + 1), nochmalText: 'Nächste Stufe', neu: neueWahl, doppelt: N.gegenueber()}), 1300);
}
function neueWahl() { laeuft = false; L = null; ctx.clearRect(0, 0, cv.width, cv.height); document.querySelectorAll('.nhud').forEach(h => h.classList.remove('an')); karte.zeigen(); }
function banner(t) {
  let b = document.querySelector('.nbanner'); if (!b) { b = document.createElement('div'); b.className = 'nbanner'; document.body.appendChild(b); }
  b.textContent = t; b.classList.remove('an'); void b.offsetWidth; b.classList.add('an');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('an'), 1100);
}
const pausiert = () => document.hidden || !!document.querySelector('.pmenue, .rg, .ovl.on, .nende');

// ---------- Darstellung ----------
let dpr = 1;
function mass() {
  dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, Hh = innerHeight, m = Math.min(W, Hh);
  cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
  if (!L) return;
  const hud = Math.max(78, m * .13), oben = document.body.classList.contains('zweiseitig') ? hud : m * .03;
  const ah = Hh - hud - oben - m * .02, aw = W * .96;
  const c = Math.min(aw / (L.w + 1.6), ah / (L.h + 1.6));
  M = {c, ox: (W - L.w * c) / 2, oy: oben + (ah - L.h * c) / 2 + m * .01};
}
const px = x => M.ox + (x + .5) * M.c, py = y => M.oy + (y + .5) * M.c;
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function malen(now, dt) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cv.width / dpr, cv.height / dpr);
  if (!L) return;
  const {w, h, z, q} = L, c = M.c, t = now / 1000, fertig = !laeuft && geloestT;
  // Brett
  rr(M.ox - c * .5, M.oy - c * .5, (w + 1) * c, (h + 1) * c, c * .4);
  ctx.fillStyle = 'rgba(8,14,38,.74)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(110,210,255,.32)'; ctx.stroke();
  ctx.fillStyle = 'rgba(120,200,255,.16)';
  for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) { ctx.beginPath(); ctx.arc(M.ox + x * c, M.oy + y * c, Math.max(1, c * .025), 0, 6.283); ctx.fill(); }
  // Mauern und Kristalle
  z.forEach((e, k) => {
    const x = k % w, y = Math.floor(k / w), cx = px(x), cy = py(y);
    if (e.a === 'wand') {
      rr(cx - c * .42, cy - c * .42, c * .84, c * .84, c * .12);
      ctx.fillStyle = 'rgba(40,52,90,.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(140,160,210,.35)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(160,180,230,.14)'; ctx.lineWidth = c * .05;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx - c * .5 + i * c * .25, cy + c * .5); ctx.lineTo(cx + i * c * .25, cy - c * .5); ctx.stroke(); }
      ctx.restore();
    } else if (e.a === 'ziel') {
      const r = c * .3 * (e.an ? 1 + .06 * Math.sin(t * 5 + k) : 1);
      ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * .75, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * .75, cy); ctx.closePath();
      if (e.an) {
        ctx.save(); ctx.shadowColor = e.f; ctx.shadowBlur = c * .5; ctx.fillStyle = e.f; ctx.fill(); ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(cx, cy - r * .7); ctx.lineTo(cx + r * .3, cy - r * .1); ctx.lineTo(cx - r * .2, cy - r * .1); ctx.fill();
      } else { ctx.fillStyle = `rgba(${rgb(e.f)},.2)`; ctx.fill(); ctx.strokeStyle = `rgba(${rgb(e.f)},.85)`; ctx.lineWidth = Math.max(1.5, c * .04); ctx.stroke(); }
    }
  });
  // Lichtstrahl
  if (spur.pts.length > 1) {
    const farbe = fertig ? '255,226,140' : '62,230,255';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const linie = () => { ctx.beginPath(); spur.pts.forEach(([x, y], i) => i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))); };
    linie(); ctx.strokeStyle = `rgba(${farbe},.13)`; ctx.lineWidth = c * .36; ctx.stroke();
    linie(); ctx.strokeStyle = `rgba(${farbe},.4)`; ctx.lineWidth = c * .15; ctx.stroke();
    linie(); ctx.strokeStyle = 'rgba(235,252,255,.95)'; ctx.lineWidth = Math.max(1.5, c * .05); ctx.stroke();
    linie(); ctx.setLineDash([c * .14, c * .6]); ctx.lineDashOffset = -t * c * 3.2; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(2, c * .09); ctx.stroke(); ctx.setLineDash([]);
  }
  // Spiegel (drehen sich weich in ihre neue Lage)
  z.forEach((e, k) => {
    if (e.a !== 'sp') return;
    e.ang += (e.ziel - e.ang) * Math.min(1, dt * 16);
    const cx = px(k % w), cy = py(Math.floor(k / w));
    ctx.beginPath(); ctx.arc(cx, cy, c * .17, 0, 6.283); ctx.fillStyle = 'rgba(30,46,96,.85)'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,200,255,.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(e.ang);
    const lg = c * .5, br = c * .085;
    const g = ctx.createLinearGradient(0, -br, 0, br); g.addColorStop(0, '#e8fbff'); g.addColorStop(.5, '#7fdcff'); g.addColorStop(1, '#5a6cff');
    ctx.shadowColor = 'rgba(120,220,255,.8)'; ctx.shadowBlur = c * .18;
    rr(-lg, -br, lg * 2, br * 2, br); ctx.fillStyle = g; ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    if (blitz && blitz.k === k) {
      blitz.t += dt; const a = 1 - blitz.t / 1.2;
      if (a <= 0) blitz = null;
      else { ctx.beginPath(); ctx.arc(cx, cy, c * (.45 + .25 * (1 - a)), 0, 6.283); ctx.strokeStyle = `rgba(255,210,95,${a.toFixed(3)})`; ctx.lineWidth = c * .06; ctx.stroke(); }
    }
  });
  // Lichtquelle am Rand
  const sx = px(q.x), sy = py(q.y), s = c * .62;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.atan2(q.d[1], q.d[0]));
  ctx.shadowColor = '#3ee6ff'; ctx.shadowBlur = c * .5;
  rr(-s / 2, -s / 2, s, s, s * .25); ctx.fillStyle = '#10204a'; ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#7ee8ff'; ctx.lineWidth = Math.max(1.5, c * .05); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * .12, 0, s * .2, 0, 6.283); ctx.fillStyle = '#dffbff'; ctx.fill();
  ctx.restore();
}
T.tick.push((now, dt) => {
  if (laeuft && L && !pausiert()) {
    zeitS += dt;
    const sek = Math.floor(zeitS);
    if (sek !== zeitAnz) { zeitAnz = sek; H.set('zeit', N.zeit(sek)); }
  }
  malen(now, dt);
});
addEventListener('resize', () => { mass(); });

// ---------- Bedienung ----------
cv.addEventListener('pointerdown', e => {
  if (!L || !laeuft || pausiert()) return;
  const x = Math.floor((e.clientX - M.ox) / M.c), y = Math.floor((e.clientY - M.oy) / M.c);
  if (x < 0 || y < 0 || x >= L.w || y >= L.h) return;
  drehen(y * L.w + x);
});
function hudBauen() {
  H = N.hud({links: [{a: 'menue', icon: 'menue', n: 'Menü'}], werte: [{k: 'stufe', n: 'Stufe'}, {k: 'zuege', n: 'Züge'}, {k: 'zeit', n: 'Zeit'}],
    rechts: [{a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Stufe neu beginnen'}]}, (a, rot, b) => {
    if (a === 'menue') N.menue(b, [{n: 'Von vorn: Stufe 1', f: () => { standSetzen(SPL, 1); stufeLaden(1); }}, {n: 'Neue Wahl', f: neueWahl}], rot);
    else if (a === 'tipp') tipp();
    else if (a === 'neu') zuruecksetzen();
  });
}

karte = N.startkarte({
  id: 'lichtstrahl', titel: 'Lichtstrahl', sub: 'Spiegel drehen, Kristalle zünden', icon: (window.NEONART || {}).lichtstrahl,
  modi: [{v: '1', n: 'Allein', sitze: 1}],
  wert: p => { const r = (p.rekord || {}).lichtstrahl; return r != null ? 'Rekord: Stufe ' + r : 'noch keine Stufe gelöst'; },
  info: E => {
    const id = (E.sitze[0] || {}).id, n = T.store.get(KEY, {})[id && id !== 'gast' ? id : 'gast'] || 1;
    return `Tippe einen Spiegel an – er dreht sich. Lenke den Strahl durch alle Kristalle.<br>Du beginnst bei <b>Stufe ${n}</b>.`;
  },
  los: (E, spieler) => { SPL = spieler[0]; hudBauen(); stufeLaden(stand(SPL)); }
});
T.start();
mass();
window.__ready = true;
window.__licht = {get L() { return L; }, get spur() { return spur; }, get laeuft() { return laeuft; }, erzeugen, verfolgen, drehen, stufeLaden, px, py,
  loesen() { L.z.forEach((c, k) => { if (c.a === 'sp' && c.weg && c.s !== c.l) drehen(k); }); }};
})();
