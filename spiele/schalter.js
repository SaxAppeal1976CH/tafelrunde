// Schalter-Rätsel: Ein Schalter schaltet sich selbst und seine Nachbarn um. Ziel: alle Lichter an.
// Stufen sind fest (gleich für alle) und werden grösser; später gibt es Schräg- und Ring-Schalter. Rekord = höchste gelöste Stufe.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton} = T;
const SPIEL = 'schalter', KEY = 'tafelrunde.schalter.stand';
const cv = document.getElementById('brett'), ctx = cv.getContext('2d');
const FARBEN = ['#3ee6ff', '#ff5fd2', '#ffd25f', '#5fff9e', '#a27bff', '#ff8a5f'];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
// Muster: wen schaltet ein Schalter um (relativ zu sich)
const MUSTER = {
  p: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]],        // Kreuz
  x: [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]],      // Schräg
  o: [[1, 0], [-1, 0], [0, 1], [0, -1]]                  // Ring (nur Nachbarn)
};
const NEU = {19: 'Neu: Schräg-Schalter', 25: 'Neu: gemischte Schalter', 41: 'Neu: Ring-Schalter'};
let L = null, SPL = null, karte = null, H = null, M = {c: 60, ox: 0, oy: 0};
let laeuft = false, geloestT = 0, zeitS = 0, zeitAnz = -1, blitz = null, verlauf = [];

// ---------- Stufen ----------
function plan(st) {
  let w, h, typen, z;
  if (st <= 4) { w = h = 3; typen = 'p'; z = 1 + st; }
  else if (st <= 10) { w = h = 4; typen = 'p'; z = 3 + Math.floor((st - 5) / 2); }
  else if (st <= 18) { w = h = 5; typen = 'p'; z = 4 + Math.floor((st - 11) / 2); }
  else if (st <= 24) { w = h = 5; typen = 'x'; z = 4 + Math.floor((st - 19) / 2); }
  else if (st <= 32) { w = h = 5; typen = 'px'; z = 5 + Math.floor((st - 25) / 2); }
  else if (st <= 40) { w = 6; h = 6; typen = 'px'; z = 6 + Math.floor((st - 33) / 2); }
  else { w = 7; h = 6; typen = 'pxo'; z = Math.min(13, 7 + Math.floor((st - 41) / 3)); }
  if (innerHeight > innerWidth * 1.1) [w, h] = [h, w];
  return {w, h, typen, z};
}
const maske = (lv, k) => {
  const x = k % lv.w, y = Math.floor(k / lv.w), r = [];
  for (const [dx, dy] of MUSTER[lv.typ[k]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < lv.w && b < lv.h) r.push(b * lv.w + a); }
  return r;
};
// Lösung über GF(2): kürzeste Folge von Schaltern, die alle Lichter anmacht
const pop = b => { let n = 0; while (b) { b &= b - 1n; n++; } return n; };
function loese(lv, licht = lv.licht) {
  const n = lv.w * lv.h, M2 = lv.masken, zeilen = [];
  for (let i = 0; i < n; i++) {
    let r = 0n;
    for (let j = 0; j < n; j++) if (M2[j].includes(i)) r |= 1n << BigInt(j);
    if (!licht[i]) r |= 1n << BigInt(n);
    zeilen.push(r);
  }
  const piv = []; let row = 0;
  for (let col = 0; col < n && row < n; col++) {
    const bit = 1n << BigInt(col); let p = -1;
    for (let r = row; r < n; r++) if (zeilen[r] & bit) { p = r; break; }
    if (p < 0) continue;
    [zeilen[row], zeilen[p]] = [zeilen[p], zeilen[row]];
    for (let r = 0; r < n; r++) if (r !== row && zeilen[r] & bit) zeilen[r] ^= zeilen[row];
    piv.push(col); row++;
  }
  for (let r = row; r < n; r++) if (zeilen[r] >> BigInt(n) & 1n) return null;   // unlösbar
  const istPiv = new Set(piv), frei = [...Array(n).keys()].filter(c => !istPiv.has(c));
  const basis = (fx) => {   // Lösung mit gesetzten freien Variablen fx (Bitmaske über frei)
    let x = 0n;
    frei.forEach((c, i) => { if (fx >> i & 1) x |= 1n << BigInt(c); });
    piv.forEach((c, r) => {
      let v = zeilen[r] >> BigInt(n) & 1n;
      frei.forEach((f, i) => { if (fx >> i & 1 && zeilen[r] >> BigInt(f) & 1n) v ^= 1n; });
      if (v) x |= 1n << BigInt(c);
    });
    return x;
  };
  let best = basis(0), bw = pop(best);
  const lim = Math.min(frei.length, 12);
  for (let fx = 1; fx < 1 << lim; fx++) { const x = basis(fx), w = pop(x); if (w < bw) { best = x; bw = w; } }
  const r = []; for (let j = 0; j < n; j++) if (best >> BigInt(j) & 1n) r.push(j);
  return r;
}
function erzeugen(st) {
  const P = plan(st), rnd = T.rng(st * 6007 + 31), ri = k => Math.floor(rnd() * k), n = P.w * P.h;
  let bestLv = null;
  for (let v = 0; v < 40; v++) {
    const typ = Array.from({length: n}, () => P.typen[ri(P.typen.length)]);
    const lv = {stufe: st, w: P.w, h: P.h, typ, misch: P.typen.length > 1, farbe: FARBEN[Math.floor((st - 1) / 3) % FARBEN.length]};
    lv.masken = typ.map((_, k) => maske(lv, k));
    const licht = Array(n).fill(1), wahl = new Set();
    while (wahl.size < Math.min(P.z, n - 1)) wahl.add(ri(n));
    for (const k of wahl) for (const i of lv.masken[k]) licht[i] ^= 1;
    if (licht.every(Boolean)) continue;
    lv.licht = licht; lv.start = licht.slice();
    const sol = loese(lv); if (!sol) continue;
    lv.ziel = sol.length;
    if (!bestLv || lv.ziel > bestLv.ziel) bestLv = lv;
    if (lv.ziel >= Math.max(1, P.z - 1)) break;
  }
  bestLv.anim = bestLv.licht.map(v => v);
  bestLv.flash = Array(n).fill(0);
  return bestLv;
}

// ---------- Spielablauf ----------
const stand = sp => T.store.get(KEY, {})[sp && sp.p ? sp.p.id : 'gast'] || 1;
function standSetzen(sp, n) { const s = T.store.get(KEY, {}); s[sp && sp.p ? sp.p.id : 'gast'] = n; T.store.set(KEY, s); }
function stufeLaden(n) {
  document.querySelectorAll('.nende').forEach(o => o.remove());
  L = erzeugen(n); L.zuege = 0; L.tipps = 0; verlauf = [];
  zeitS = 0; zeitAnz = -1; laeuft = true; geloestT = 0; blitz = null;
  mass();
  H.set('stufe', n); H.set('zuege', '0 / ' + L.ziel); H.set('zeit', '0:00');
  N.banner(NEU[n] || 'Stufe ' + n, document.body, NEU[n] ? 1.8 : 1.1);
}
function zuruecksetzen() {
  if (!L) return;
  L.licht = L.start.slice(); L.zuege = 0; verlauf = []; laeuft = true; geloestT = 0;
  H.set('zuege', '0 / ' + L.ziel); ton.wisch();
}
function druecken(k, still) {
  if (!L || !laeuft) return false;
  for (const i of L.masken[k]) { L.licht[i] ^= 1; L.flash[i] = 1; }
  L.zuege++; verlauf.push(k);
  H.set('zuege', L.zuege + ' / ' + L.ziel);
  if (!still) ton.klack(.5 + .5 * L.licht[k]);
  if (L.licht.every(Boolean)) geloest();
  return true;
}
function zurueck() {
  if (!laeuft || !verlauf.length) { ton.fehler(); return; }
  const k = verlauf.pop();
  for (const i of L.masken[k]) { L.licht[i] ^= 1; L.flash[i] = .6; }
  L.zuege--; H.set('zuege', L.zuege + ' / ' + L.ziel); ton.wisch();
}
function tipp() {
  if (!laeuft) return;
  const sol = loese(L); if (!sol || !sol.length) { ton.fehler(); return; }
  const k = sol[0]; L.tipps++; blitz = {k, t: 0}; ton.tipp();
  druecken(k, true);
}
const sterne = () => L.zuege <= L.ziel ? 3 : L.zuege <= L.ziel + 3 ? 2 : 1;
function geloest() {
  laeuft = false; geloestT = performance.now();
  const n = L.stufe, s = sterne(), neu = N.rekord(SPIEL, SPL, n, true);
  N.geloest(SPIEL, SPL); standSetzen(SPL, n + 1);
  ton.sieg(); N.banner(s === 3 ? 'Perfekt!' : 'Gelöst!', document.body, 1.1);
  for (let k = 0; k < L.w * L.h; k += 2) T.funken(px(k % L.w), py(Math.floor(k / L.w)), 8, rgb(L.farbe));
  const stern = '★'.repeat(s) + '☆'.repeat(3 - s);
  setTimeout(() => N.ende({titel: `Stufe ${n} gelöst!`,
    text: `<span style="font-size:1.6em;letter-spacing:.15em;color:#ffd25f">${stern}</span><br>${L.zuege} Züge (bestens ${L.ziel}) · ${N.zeit(zeitS)}${L.tipps ? ` · ${L.tipps} Tipp${L.tipps > 1 ? 's' : ''}` : ''}`,
    zeilen: SPL.p ? [{name: SPL.name, wert: 'Rekord: Stufe ' + Math.max(n, (T.profile.hol(SPL.p.id).rekord || {})[SPIEL] || 0), neu: neu && n > 1, farbe: SPL.farbe}] : [],
    nochmal: () => stufeLaden(n + 1), nochmalText: 'Nächste Stufe', neu: neueWahl, doppelt: N.gegenueber()}), 1400);
}
function neueWahl() { laeuft = false; L = null; ctx.clearRect(0, 0, cv.width, cv.height); document.querySelectorAll('.nhud').forEach(h => h.classList.remove('an')); karte.zeigen(); }

// ---------- Darstellung ----------
let dpr = 1;
function mass() {
  dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, Hh = innerHeight, m = Math.min(W, Hh);
  cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
  if (!L) return;
  const hud = Math.max(78, m * .13), oben = document.body.classList.contains('zweiseitig') ? hud : m * .03;
  const ah = Hh - hud - oben - m * .02, aw = W * .96;
  const c = Math.min(aw / (L.w + .8), ah / (L.h + .8), 150);
  M = {c, ox: (W - L.w * c) / 2, oy: oben + (ah - L.h * c) / 2 + m * .01};
}
const px = x => M.ox + (x + .5) * M.c, py = y => M.oy + (y + .5) * M.c;
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function zeichen(typ, cx, cy, r, farbe) {   // kleines Muster im Schalter: wen er mitschaltet
  const d = r * .42, p = r * .1;
  ctx.fillStyle = farbe;
  for (const [dx, dy] of MUSTER[typ]) { ctx.beginPath(); ctx.arc(cx + dx * d, cy + dy * d, p, 0, 6.283); ctx.fill(); }
  if (typ === 'o') { ctx.beginPath(); ctx.arc(cx, cy, p * .9, 0, 6.283); ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, p * .4); ctx.stroke(); }
}
function malen(now, dt) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cv.width / dpr, cv.height / dpr);
  if (!L) return;
  const {w, h} = L, c = M.c, t = now / 1000, f = rgb(L.farbe), fertig = geloestT ? Math.min(1, (now - geloestT) / 700) : 0;
  rr(M.ox - c * .3, M.oy - c * .3, (w + .6) * c, (h + .6) * c, c * .35);
  ctx.fillStyle = 'rgba(8,14,38,.78)'; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = fertig ? `rgba(${f},${.35 + .5 * fertig})` : 'rgba(110,210,255,.3)'; ctx.stroke();
  const zeig = L.misch || L.typ[0] !== 'p';
  for (let k = 0; k < w * h; k++) {
    const x = k % w, y = Math.floor(k / w), cx = px(x), cy = py(y), v = L.licht[k];
    L.anim[k] += (v - L.anim[k]) * Math.min(1, dt * 14);
    L.flash[k] = Math.max(0, L.flash[k] - dt * 2.6);
    const a = L.anim[k], r = c * .38 * (1 + .05 * L.flash[k] + (fertig ? .04 * Math.sin(t * 6 + k * .7) : 0));
    // Fassung
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.08, 0, 6.283); ctx.fillStyle = 'rgba(20,30,70,.9)'; ctx.fill();
    ctx.strokeStyle = `rgba(${f},${.25 + .3 * a})`; ctx.lineWidth = Math.max(1.2, c * .025); ctx.stroke();
    // Licht
    if (a > .02) {
      ctx.save(); ctx.globalAlpha = a;
      ctx.shadowColor = L.farbe; ctx.shadowBlur = c * .45;
      const g = ctx.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.35, `rgba(${f},1)`); g.addColorStop(1, `rgba(${f},.55)`);
      ctx.beginPath(); ctx.arc(cx, cy, r * .92, 0, 6.283); ctx.fillStyle = g; ctx.fill();
      ctx.restore();
    }
    if (a < .98) { ctx.beginPath(); ctx.arc(cx, cy, r * .92, 0, 6.283); ctx.fillStyle = `rgba(${f},${.07 * (1 - a)})`; ctx.fill(); }
    if (L.flash[k] > 0) { ctx.beginPath(); ctx.arc(cx, cy, r * (1.1 + .35 * (1 - L.flash[k])), 0, 6.283); ctx.strokeStyle = `rgba(255,255,255,${(.5 * L.flash[k]).toFixed(3)})`; ctx.lineWidth = c * .03; ctx.stroke(); }
    if (zeig && !fertig) zeichen(L.typ[k], cx, cy, r, a > .5 ? 'rgba(10,20,50,.55)' : `rgba(${f},.55)`);
    if (blitz && blitz.k === k) {
      blitz.t += dt; const b = 1 - blitz.t / 1.3;
      if (b <= 0) blitz = null;
      else { ctx.beginPath(); ctx.arc(cx, cy, r * (1.25 + .3 * (1 - b)), 0, 6.283); ctx.strokeStyle = `rgba(255,210,95,${b.toFixed(3)})`; ctx.lineWidth = c * .06; ctx.stroke(); }
    }
  }
}
T.tick.push((now, dt) => {
  if (laeuft && L && !N.pausiert()) {
    zeitS += dt;
    const sek = Math.floor(zeitS);
    if (sek !== zeitAnz) { zeitAnz = sek; H.set('zeit', N.zeit(sek)); }
  }
  malen(now, dt);
});
addEventListener('resize', () => { if (L) { const st = L.stufe, P = plan(st); if (P.w !== L.w) { stufeLaden(st); return; } } mass(); });

// ---------- Bedienung ----------
cv.addEventListener('pointerdown', e => {
  if (!L || !laeuft || N.pausiert()) return;
  const x = Math.floor((e.clientX - M.ox) / M.c), y = Math.floor((e.clientY - M.oy) / M.c);
  if (x < 0 || y < 0 || x >= L.w || y >= L.h) return;
  const dx = e.clientX - px(x), dy = e.clientY - py(y);
  if (dx * dx + dy * dy > (M.c * .5) ** 2) return;
  druecken(y * L.w + x);
});
function hudBauen() {
  H = N.hud({links: [{a: 'menue', icon: 'menue', n: 'Menü'}], werte: [{k: 'stufe', n: 'Stufe'}, {k: 'zuege', n: 'Züge / Ziel'}, {k: 'zeit', n: 'Zeit'}],
    rechts: [{a: 'zurueck', icon: 'zurueck', n: 'Zurück'}, {a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Stufe neu beginnen'}]}, (a, rot, b) => {
    if (a === 'menue') N.menue(b, [{n: 'Von vorn: Stufe 1', f: () => { standSetzen(SPL, 1); stufeLaden(1); }}, {n: 'Neue Wahl', f: neueWahl}], rot);
    else if (a === 'zurueck') zurueck();
    else if (a === 'tipp') tipp();
    else if (a === 'neu') zuruecksetzen();
  });
}

karte = N.startkarte({
  id: SPIEL, titel: 'Schalter-Rätsel', sub: 'Alle Lichter an', icon: (window.NEONART || {}).schalter,
  modi: [{v: '1', n: 'Allein', sitze: 1}],
  wert: p => { const r = (p.rekord || {})[SPIEL]; return r != null ? 'Rekord: Stufe ' + r : 'noch keine Stufe gelöst'; },
  info: E => {
    const id = (E.sitze[0] || {}).id, n = T.store.get(KEY, {})[id && id !== 'gast' ? id : 'gast'] || 1;
    return `Ein Schalter schaltet sich <b>und seine Nachbarn</b> um. Bring alle Lichter zum Leuchten.<br>Du beginnst bei <b>Stufe ${n}</b>.`;
  },
  los: (E, spieler) => { SPL = spieler[0]; hudBauen(); stufeLaden(stand(SPL)); }
});
T.start();
mass();
window.__ready = true;
window.__schalter = {get L() { return L; }, get laeuft() { return laeuft; }, plan, erzeugen, loese, druecken, zurueck, stufeLaden, px, py,
  loesen(rest = 0) { const s = loese(L); s.slice(0, s.length - rest).forEach(k => druecken(k, true)); return s.slice(s.length - rest); }};
})();
