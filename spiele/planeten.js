// Planeten-Duell: zwei Raumstationen beschiessen sich, die Schwerkraft der Planeten lenkt jeden Schuss ab.
// Pfeil mit dem Finger ziehen (Richtung und Kraft), dann «Feuer». Abwechselnd oder beide gleichzeitig.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const SPIEL = 'planeten';
const RAFFER = new URLSearchParams(location.search).has('schnell') ? 12 : 1; // nur für Tests
const wurzel = document.getElementById('spiel'), cv = document.getElementById('brett'), ctx = cv.getContext('2d');
const H = 1 / 120, VMIN = 130, VMAX = 620, FLUGZEIT = 13;
let karte = null, E = null, SPIELER = [], SP = [], S = null, gg = false, M = {W: 0, H: 0, ox: 0, oy: 0, u: 1, aw: 1000, ah: 1000, quer: false, dpr: 1, sr: 28};
let uhren = [];
const spaeter = (f, ms) => { const t = setTimeout(f, ms / RAFFER); uhren.push(t); return t; };
const rgbVon = h => h.slice(1).match(/../g).map(x => parseInt(x, 16)).join(',');
const zuf = (a, b) => a + Math.random() * (b - a);

// ---------- Schwerkraft ----------
// Körper: {x, y, r, gm, art}  gm > 0 zieht an, gm < 0 stösst ab
function schritt(q, K, h) {
  let ax = 0, ay = 0;
  for (const k of K) { const dx = k.x - q.x, dy = k.y - q.y, d2 = dx * dx + dy * dy + 60, f = k.gm / (d2 * Math.sqrt(d2)); ax += dx * f; ay += dy * f; }
  q.vx += ax * h; q.vy += ay * h; q.x += q.vx * h; q.y += q.vy * h; q.t += h;
}
// Was trifft das Geschoss? {art: 'planet'|'station'|'weg', k|i}
function treffer(q, h) {
  for (const k of h.koerper) { const dx = k.x - q.x, dy = k.y - q.y, r = k.r + 3; if (dx * dx + dy * dy < r * r) return {art: 'planet', k}; }
  for (let i = 0; i < 2; i++) {
    const s = h.stationen[i], dx = s.x - q.x, dy = s.y - q.y, r = M.sr + 4;
    if (i === q.von && !q.los) { if (dx * dx + dy * dy > (r + 16) * (r + 16)) q.los = true; continue; }
    if (dx * dx + dy * dy < r * r) return {art: 'station', i};
  }
  const rand = 900;
  if (q.t > FLUGZEIT || q.x < -rand || q.y < -rand || q.x > h.aw + rand || q.y > h.ah + rand) return {art: 'weg'};
  return null;
}
const geschoss = (h, i, w, kraft) => {
  const s = h.stationen[i], v = VMIN + (VMAX - VMIN) * kraft;
  return {von: i, x: s.x + Math.cos(w) * (M.sr + 8), y: s.y + Math.sin(w) * (M.sr + 8), vx: Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, los: false, spur: []};
};
// Schuss zu Ende rechnen: Ergebnis und grösste Annäherung an den Gegner
function rechne(h, i, w, kraft, dt = 1 / 60) {
  const q = geschoss(h, i, w, kraft), z = h.stationen[1 - i]; let nah = 1e9;
  for (;;) {
    schritt(q, h.koerper, dt);
    const d = Math.hypot(z.x - q.x, z.y - q.y); if (d < nah) nah = d;
    const t = treffer(q, h); if (t) return {t, nah, zeit: q.t, hit: t.art === 'station' && t.i === 1 - i, selbst: t.art === 'station' && t.i === i};
  }
}

// ---------- Himmel ----------
const ARTEN = ['gas', 'fels', 'eis', 'ring', 'lava', 'meer'];
function himmelBauen(stil) {
  const {aw, ah, quer} = M, h = {aw, ah, koerper: [], stationen: []};
  const rand = M.sr + 34;
  h.stationen = quer ? [{x: rand, y: zuf(.2, .8) * ah}, {x: aw - rand, y: zuf(.2, .8) * ah}] : [{x: zuf(.2, .8) * aw, y: ah - rand}, {x: zuf(.2, .8) * aw, y: rand}];
  const platz = (r, abstand) => {
    for (let n = 0; n < 60; n++) {
      const x = zuf(r * .7, aw - r * .7), y = zuf(r * .7, ah - r * .7);
      if (h.stationen.some(s => Math.hypot(s.x - x, s.y - y) < r + 135)) continue;
      if (h.koerper.some(k => Math.hypot(k.x - x, k.y - y) < r + k.r + abstand)) continue;
      return [x, y];
    }
    return null;
  };
  const dazu = (r, gm, art) => { const p = platz(r, 46); if (p) h.koerper.push({x: p[0], y: p[1], r, gm, art, saat: Math.random() * 1e9 | 0, dreh: zuf(-.5, .5)}); };
  const flaeche = Math.min(1.5, Math.max(1, aw * ah / 1.5e6));
  if (stil === 'wild') { dazu(26, 9.5e6, 'loch'); dazu(38, -3.4e6, 'stoss'); }
  const n = Math.round((stil === 'wenig' ? 2 + Math.floor(Math.random() * 2) : stil === 'viele' ? 4 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 2)) * flaeche);
  for (let i = 0; i < n; i++) { const r = zuf(34, stil === 'wenig' ? 84 : 70); dazu(r, r * r * 860, ARTEN[Math.floor(Math.random() * ARTEN.length)]); }
  return h;
}
// Anteil der Schüsse, die treffen – damit jeder Himmel lösbar und fair ist
function trefferquote(h, i) { let n = 0; for (let a = 0; a < 90; a++) for (let k = 1; k <= 5; k++) if (rechne(h, i, a / 90 * 6.2832, k / 5, 1 / 45).hit) n++; return n; }
function himmel(stil) {
  let best = null;
  for (let n = 0; n < 14; n++) {
    const h = himmelBauen(stil), a = trefferquote(h, 0), z = trefferquote(h, 1), [p, q] = h.stationen;
    const gerade = [.5, 1].some(k => rechne(h, 0, Math.atan2(q.y - p.y, q.x - p.x), k).hit || rechne(h, 1, Math.atan2(p.y - q.y, p.x - q.x), k).hit);
    const g = (Math.min(a, z) < 2 ? 60 : 0) + Math.abs(a - z) / Math.max(1, Math.max(a, z)) * 20 + (gerade ? 14 : 0) + Math.max(0, Math.max(a, z) - 26);
    if (!best || g < best.g) best = {g, h, a, z};
    if (g < 6) break;
  }
  best.h.quote = [best.a, best.z];
  return best.h;
}

// ---------- Computer ----------
const FEHL = [[.17, .075, .82], [.085, .04, .62], [.032, .015, .45]]; // Winkel, Kraft, Lernen pro Versuch
function cpuZiel(h, i, stufe, versuch) {
  const z = [];
  for (let a = 0; a < 200; a++) for (let k = 2; k <= 10; k++) { const w = a / 200 * 6.2832, r = rechne(h, i, w, k / 10, 1 / 45); z.push({w, k: k / 10, hit: r.hit, n: r.selbst ? 1e9 : r.nah, zeit: r.zeit}); }
  const hits = z.filter(x => x.hit);
  let wahl;
  if (hits.length) {
    // am liebsten Schüsse, deren Nachbarn auch treffen
    const gut = x => hits.reduce((s, y) => s + (Math.abs(y.w - x.w) < .07 && Math.abs(y.k - x.k) < .11 ? 1 : 0), 0) - x.zeit * .15;
    wahl = hits.map(x => [gut(x), x]).sort((a, b) => b[0] - a[0])[Math.floor(Math.random() * Math.min(3, hits.length))][1];
  } else wahl = z.sort((a, b) => a.n - b.n)[0];
  const f = FEHL[stufe], l = Math.pow(f[2], versuch), g = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
  return {w: wahl.w + g() * f[0] * 1.7 * l, k: Math.min(1, Math.max(.05, wahl.k + g() * f[1] * 1.7 * l))};
}

// ---------- Ablauf ----------
// S: {phase: 'zielen'|'flug'|'pause'|'ende', dran, h, ziel:[{w,k}], bereit:[], schuesse:[], spuren:[[],[]], versuche:[0,0], punkte:[0,0], runde}
function los(e, spieler) {
  E = e; SPIELER = spieler; uhren.forEach(clearTimeout); uhren = [];
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  gg = !SPIELER.some(s => s.cpu != null) && N.gegenueber();
  SP = SPIELER.map((sp, i) => ({sp, i}));
  S = {phase: 'pause', dran: Math.random() < .5 ? 0 : 1, h: null, ziel: [], bereit: [false, false], schuesse: [], spuren: [[], []], versuche: [0, 0], punkte: [0, 0], runde: 0, knall: []};
  aufbauen(); platzieren(); neuerHimmel();
}
const gleichzeitig = () => E.opt.zug === 'zugleich';
const ziele = () => +E.opt.bis;
function neuerHimmel() {
  S.h = himmel(E.opt.himmel); S.runde++; S.spuren = [[], []]; S.schuesse = []; S.versuche = [0, 0]; S.ankunft = performance.now(); sprites.clear();
  const [a, b] = S.h.stationen;
  S.ziel = [{w: Math.atan2(b.y - a.y, b.x - a.x), k: .5}, {w: Math.atan2(a.y - b.y, a.x - b.x), k: .5}];
  zielen();
}
function zielen() {
  S.phase = 'zielen'; S.bereit = [false, false];
  if (!gleichzeitig()) N.banner(SP[S.dran].sp.name + ' zielt', document.body, .9); else if (!S.versuche[0]) N.banner('Beide zielen', document.body, .9);
  aktualisieren();
  SP.forEach(P => { if (P.sp.cpu != null && darf(P.i)) cpuDenkt(P); });
}
const darf = i => S && S.phase === 'zielen' && !S.bereit[i] && (gleichzeitig() || S.dran === i);
function cpuDenkt(P) {
  const st = S, runde = S.runde;
  spaeter(() => {
    if (S !== st || runde !== S.runde || !darf(P.i)) return;
    if (N.pausiert()) { cpuDenkt(P); return; }
    P.soll = cpuZiel(S.h, P.i, P.sp.cpu, S.versuche[P.i]); P.von = Object.assign({}, S.ziel[P.i]); P.seit = performance.now();
    let d = P.soll.w - P.von.w; d -= Math.round(d / 6.2832) * 6.2832; P.soll.w = P.von.w + d;
    spaeter(() => { if (S !== st || !darf(P.i)) return; S.ziel[P.i] = P.soll; P.soll = null; feuer(P.i); }, 1150);
  }, 500);
}
function feuer(i) {
  if (!darf(i)) return false;
  S.bereit[i] = true; ton.knopf();
  if (gleichzeitig() && !S.bereit[1 - i]) { aktualisieren(); return true; }
  const wer = gleichzeitig() ? [0, 1] : [i];
  S.schuesse = wer.map(k => Object.assign(geschoss(S.h, k, S.ziel[k].w, S.ziel[k].k), {tot: false}));
  wer.forEach(k => S.versuche[k]++);
  S.phase = 'flug'; S.punktNeu = [0, 0]; S.acc = 0;
  ton.note(180, .5, .12); ton.wisch();
  aktualisieren();
  return true;
}
function knall(x, y, farbe, gross) { S.knall.push({x, y, farbe, gross, t: performance.now()}); if (gross) { const [a, b] = bild(x, y); T.funken(a, b, 46, farbe); } }
function flug(dt) {
  S.acc += Math.min(.05, dt) * 1.05 * RAFFER;
  while (S.acc >= H) {
    S.acc -= H; let lebt = 0;
    for (const q of S.schuesse) {
      if (q.tot) continue;
      schritt(q, S.h.koerper, H);
      if (!q.spur.length || Math.hypot(q.x - q.spur[q.spur.length - 2], q.y - q.spur[q.spur.length - 1]) > 7) q.spur.push(q.x, q.y);
      const t = treffer(q, S.h);
      if (!t) { lebt++; continue; }
      q.tot = true; q.spur.push(q.x, q.y);
      if (t.art === 'planet') { if (t.k.art === 'loch') ton.note(70, .7, .12); else ton.klack(1); knall(q.x, q.y, t.k.art === 'loch' ? '190,120,255' : '255,200,120', false); } else if (t.art === 'station') {
        S.punktNeu[1 - t.i]++; S.getroffen = {i: t.i, t: performance.now()}; q.selbst = t.i === q.von;
        ton.schlagen(); ton.note(95, .8, .16); knall(S.h.stationen[t.i].x, S.h.stationen[t.i].y, rgbVon(SP[t.i].sp.farbe), true);
      }
    }
    if (!lebt) { flugEnde(); return; }
  }
}
function flugEnde() {
  S.phase = 'pause';
  S.schuesse.forEach(q => { const L = S.spuren[q.von]; L.push({p: q.spur, t: performance.now()}); if (L.length > 4) L.shift(); });
  const alle = S.schuesse; S.schuesse = [];
  const [a, b] = S.punktNeu;
  if (a || b) {
    S.punkte[0] += a ? 1 : 0; S.punkte[1] += b ? 1 : 0;
    aktualisieren();
    const selbst = alle.find(q => q.selbst);
    N.banner(a && b ? 'Beide getroffen!' : selbst ? 'Eigentor!' : 'Treffer!', document.body, 1.3);
    const st = S, z = ziele(), [x, y] = S.punkte;
    if ((x >= z || y >= z) && x !== y) { spaeter(() => S === st && ende(), 1500); return; }
    S.dran = a && !b ? 1 : b && !a ? 0 : 1 - S.dran; // wer getroffen wurde, beginnt am neuen Himmel
    spaeter(() => S === st && neuerHimmel(), 1900);
    return;
  }
  const st = S;
  if (S.versuche[0] + S.versuche[1] >= 16 && S.versuche[0] === S.versuche[1]) { N.banner('Neuer Himmel', document.body, 1.2); spaeter(() => S === st && neuerHimmel(), 1200); return; }
  if (!gleichzeitig()) S.dran = 1 - S.dran;
  spaeter(() => S === st && zielen(), 450);
}
function ende(aufgabe) {
  if (!S || S.phase === 'ende') return;
  S.phase = 'ende'; aktualisieren();
  const w = aufgabe != null ? 1 - aufgabe : S.punkte[0] > S.punkte[1] ? 0 : 1, W = SP[w];
  const res = N.duell(SPIEL, SP[0].sp, SP[1].sp, w === 0 ? 1 : 0);
  ton.sieg();
  const zeilen = SP.map((P, i) => ({name: P.sp.name + (P === W ? ' ★' : ''), farbe: P.sp.farbe,
    wert: S.punkte[i] + (S.punkte[i] === 1 ? ' Treffer' : ' Treffer') + (res && res[i] ? `  (${res[i].diff >= 0 ? '+' : ''}${res[i].diff} Elo)` : '')}));
  N.ende({titel: W.sp.name + ' gewinnt!', text: aufgabe != null ? SP[aufgabe].sp.name + ' hat aufgegeben.' : '', zeilen, doppelt: gg, nochmal: () => los(E, SPIELER), nochmalText: 'Revanche', neu: neueWahl});
}
function neueWahl() { uhren.forEach(clearTimeout); uhren = []; S = null; SP = []; wurzel.querySelectorAll('.fbar').forEach(b => b.remove()); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); karte.zeigen(); }

// ---------- Leisten ----------
function aufbauen() {
  wurzel.querySelectorAll('.fbar').forEach(b => b.remove());
  SP.forEach(P => {
    const b = el('div', 'fbar planbar' + (P.sp.cpu != null ? ' cpu' : ''));
    b.innerHTML = N.kopf(P.sp, [{k: 'treffer', n: 'Treffer'}, {k: 'kraft', n: 'Kraft'}]) + (P.sp.cpu != null ? '' : '<button class="pfeuer" data-a="feuer">Feuer</button>');
    b.style.setProperty('--f', P.sp.farbe);
    b.addEventListener('click', ev => {
      const k = ev.target.closest('button[data-a]'); if (!k) return;
      if (k.dataset.a === 'feuer') { feuer(P.i); return; }
      ton.knopf();
      if (k.dataset.a === 'menue') N.menue(k, [{n: 'Neuer Himmel', f: () => { if (S && S.phase === 'zielen') neuerHimmel(); }}, {n: 'Aufgeben', f: () => ende(P.i)}, {n: 'Neue Wahl', f: neueWahl}], P.rot);
    });
    wurzel.appendChild(b); P.bar = b;
  });
}
function aktualisieren() {
  if (!S) return;
  SP.forEach(P => {
    const d = darf(P.i);
    P.bar.querySelector('.hwert[data-k="treffer"] b').textContent = S.punkte[P.i] + ' / ' + ziele();
    P.bar.classList.toggle('dran', d); P.bar.classList.toggle('ruht', !d);
    const f = P.bar.querySelector('.pfeuer'); if (f) { f.disabled = !d; f.textContent = S.phase === 'zielen' && S.bereit[P.i] ? 'Bereit' : 'Feuer'; }
    kraftZeigen(P);
  });
}
function kraftZeigen(P) { const z = S.ziel[P.i]; if (z) P.bar.querySelector('.hwert[data-k="kraft"] b').textContent = P.sp.cpu != null ? '–' : Math.round(z.k * 100) + ' %'; }
function platzieren() {
  if (!SP.length) return;
  const W = innerWidth, Hh = innerHeight, quer = !gg && W >= Hh * 1.2; let oben = 0, unten = 0;
  SP.forEach((P, i) => {
    const b = P.bar, w = quer ? W / 2 : W;
    b.style.width = w + 'px'; b.classList.toggle('reihe', true);
    const h = b.offsetHeight, top = i === 0 || quer ? Hh - h : 0;
    P.rot = i === 1 && gg ? 180 : 0;
    Object.assign(b.style, {left: (quer && i ? W / 2 : 0) + 'px', top: top + 'px', transform: P.rot ? 'rotate(180deg)' : ''});
    if (top === 0) oben = Math.max(oben, h); else unten = Math.max(unten, h);
  });
  const ph = Hh - oben - unten, u = Math.min(W, ph) / 1000;
  M = {W, H: Hh, ox: 0, oy: oben, u, aw: W / u, ah: ph / u, quer, dpr: Math.min(2, devicePixelRatio || 1), sr: u < .5 ? 38 : 28};
  Object.assign(cv.style, {left: 0, top: 0, width: W + 'px', height: Hh + 'px'});
  cv.width = Math.round(W * M.dpr); cv.height = Math.round(Hh * M.dpr); sprites.clear();
}
addEventListener('resize', () => {
  if (!S) return;
  const a = M; platzieren();
  // Lage der Körper ins neue Feld mitnehmen
  if (S.h && (a.aw !== M.aw || a.ah !== M.ah)) {
    if (a.quer !== M.quer) { if (S.phase !== 'ende') { uhren.forEach(clearTimeout); uhren = []; neuerHimmel(); } return; }
    const fx = M.aw / a.aw, fy = M.ah / a.ah; S.h.aw = M.aw; S.h.ah = M.ah;
    S.h.koerper.concat(S.h.stationen).forEach(k => { k.x *= fx; k.y *= fy; }); S.spuren = [[], []];
  }
});
const bild = (x, y) => [M.ox + x * M.u, M.oy + y * M.u];

// ---------- Zielen mit dem Finger ----------
const finger = new Map();
function werZielt(e) {
  if (!gleichzeitig()) return S.dran;
  if (SP[1].sp.cpu != null) return 0;
  return M.quer ? (e.clientX < M.W / 2 ? 0 : 1) : (e.clientY > M.H / 2 ? 0 : 1);
}
cv.addEventListener('pointerdown', e => {
  if (!S || S.phase !== 'zielen' || N.pausiert()) return;
  const i = werZielt(e); if (!darf(i) || SP[i].sp.cpu != null || [...finger.values()].some(f => f.i === i)) return;
  const z = S.ziel[i], s = S.h.stationen[i], L = pfeilLang(z.k);
  finger.set(e.pointerId, {i, x: e.clientX, y: e.clientY, sx: s.x + Math.cos(z.w) * L, sy: s.y + Math.sin(z.w) * L, zog: false});
  try { cv.setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
});
const PF0 = 70, PF1 = 330; // Pfeillänge bei Kraft 0 und 1
const pfeilLang = k => PF0 + (PF1 - PF0) * k;
function setzeZiel(i, x, y) {
  const s = S.h.stationen[i], dx = x - s.x, dy = y - s.y, L = Math.hypot(dx, dy); if (L < 12) return;
  S.ziel[i] = {w: Math.atan2(dy, dx), k: Math.min(1, Math.max(.02, (L - PF0) / (PF1 - PF0)))}; kraftZeigen(SP[i]);
}
cv.addEventListener('pointermove', e => {
  const f = finger.get(e.pointerId); if (!f || !S || !darf(f.i)) return;
  const dx = e.clientX - f.x, dy = e.clientY - f.y;
  if (!f.zog && Math.hypot(dx, dy) < 7) return;
  f.zog = true; setzeZiel(f.i, f.sx + dx / M.u * .8, f.sy + dy / M.u * .8);
});
const hoch = e => {
  const f = finger.get(e.pointerId); if (!f) return; finger.delete(e.pointerId);
  // nur angetippt: Pfeil zeigt dorthin
  if (!f.zog && e.type === 'pointerup' && S && darf(f.i)) { const k = S.ziel[f.i].k; setzeZiel(f.i, (e.clientX - M.ox) / M.u, (e.clientY - M.oy) / M.u); S.ziel[f.i].k = k; kraftZeigen(SP[f.i]); ton.tipp(); }
};
cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch);

// ---------- Darstellung ----------
const sprites = new Map();
const FARBE = {gas: ['#ffd9a0', '#d98a4a', '#7a3a1c'], fels: ['#e6d2c4', '#9a7d70', '#3c2c2a'], eis: ['#f2fdff', '#7fc9ee', '#1e4a86'], ring: ['#fff0c4', '#d8b36a', '#6a4a20'], lava: ['#ffce7a', '#d8431f', '#4a0c10'], meer: ['#c8f4ff', '#2f86d8', '#0c2560'], stoss: ['#ffd6ff', '#d25cff', '#4a1080']};
function sprite(k) {
  let c = sprites.get(k); if (c) return c;
  const f = M.u * M.dpr, R = k.r * f, g = Math.ceil(R * 2.6); c = document.createElement('canvas'); c.width = c.height = g * 2;
  const x = c.getContext('2d'), r = T.rng(k.saat), F = FARBE[k.art]; x.translate(g, g);
  const schein = x.createRadialGradient(0, 0, R * .9, 0, 0, R * 1.55); schein.addColorStop(0, F[1] + '88'); schein.addColorStop(1, F[1] + '00');
  x.fillStyle = schein; x.beginPath(); x.arc(0, 0, R * 1.55, 0, 7); x.fill();
  const neigung = (r() - .5) * .9;
  const ring = vorne => { x.save(); x.rotate(neigung); x.scale(1, .3); x.strokeStyle = F[0]; [[1.55, .1, .75], [1.78, .16, .5], [2.02, .08, .35]].forEach(([q, b, a]) => { x.globalAlpha = a; x.lineWidth = R * b * 1.6; x.beginPath(); x.arc(0, 0, R * q, vorne ? 0 : Math.PI, vorne ? Math.PI : 6.2832); x.stroke(); }); x.restore(); };
  if (k.art === 'ring') ring(false);
  x.save(); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip();
  x.fillStyle = F[1]; x.fillRect(-R, -R, 2 * R, 2 * R);
  x.save(); x.rotate(neigung);
  if (k.art === 'gas' || k.art === 'ring') {
    for (let y = -R; y < R;) { const b = R * (.07 + r() * .2); x.globalAlpha = .2 + r() * .4; x.fillStyle = r() < .5 ? F[0] : F[2]; x.beginPath(); x.ellipse(0, y + b / 2, R * 1.2, b / 2, 0, 0, 7); x.fill(); x.fillRect(-R, y, 2 * R, b * .55); y += b * 1.2; }
    if (k.art === 'gas') { x.globalAlpha = .8; x.fillStyle = F[2]; x.beginPath(); x.ellipse(R * (r() - .5) * .8, R * .3, R * .24, R * .12, 0, 0, 7); x.fill(); }
  } else if (k.art === 'stoss') {
    for (let i = 5; i > 0; i--) { x.globalAlpha = .35; x.strokeStyle = F[0]; x.lineWidth = R * .05; x.beginPath(); x.arc(0, 0, R * i / 5.4, 0, 7); x.stroke(); }
  } else {
    const n = k.art === 'fels' ? 22 : 13;
    for (let i = 0; i < n; i++) {
      const a = r() * 7, d = Math.sqrt(r()) * R, s = R * (k.art === 'fels' ? .05 + r() * .13 : .12 + r() * .3), px = Math.cos(a) * d, py = Math.sin(a) * d;
      x.globalAlpha = .28 + r() * .3; x.fillStyle = k.art === 'meer' ? (r() < .7 ? '#3fae6a' : F[0]) : k.art === 'lava' ? (r() < .5 ? F[0] : F[2]) : k.art === 'eis' ? F[0] : F[2];
      x.beginPath(); x.ellipse(px, py, s, s * (k.art === 'fels' ? 1 : .55), r() * 3, 0, 7); x.fill();
      if (k.art === 'fels') { x.globalAlpha = .35; x.strokeStyle = F[0]; x.lineWidth = R * .02; x.beginPath(); x.arc(px, py, s, .4, 2.4); x.stroke(); }
    }
  }
  x.restore(); x.globalAlpha = 1;
  const licht = x.createRadialGradient(-R * .42, -R * .46, R * .08, -R * .1, -R * .1, R * 1.25);
  licht.addColorStop(0, 'rgba(255,255,255,.55)'); licht.addColorStop(.35, 'rgba(255,255,255,0)'); licht.addColorStop(.62, 'rgba(4,6,24,.2)'); licht.addColorStop(1, 'rgba(4,6,24,.88)');
  x.fillStyle = licht; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore();
  if (k.art === 'ring') ring(true);
  c._g = g / M.dpr; sprites.set(k, c); return c;
}
function loch(k, x, y, now) {
  const R = k.r * M.u; ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, R * .8, 0, 0, R * 3.4); g.addColorStop(0, 'rgba(190,110,255,.55)'); g.addColorStop(.4, 'rgba(90,60,220,.2)'); g.addColorStop(1, 'rgba(60,40,200,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 3.4, 0, 7); ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(now / (900 + i * 500) + i * 2.1); ctx.strokeStyle = ['#ffcf8a', '#ff7ad0', '#9a8bff'][i]; ctx.globalAlpha = .8 - i * .2; ctx.lineWidth = R * .14; ctx.beginPath(); ctx.arc(0, 0, R * (1.3 + i * .34), 0, 3.6 - i * .5); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = '#02020a'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffe2b8'; ctx.stroke(); ctx.restore();
}
function station(i, now) {
  const s = S.h.stationen[i], [x, y] = bild(s.x, s.y), r = M.sr * M.u, f = SP[i].sp.farbe, d = darf(i), g = S.getroffen;
  const weh = g && g.i === i ? Math.max(0, 1 - (now - g.t) / 900) : 0;
  ctx.save(); ctx.translate(x + (weh ? Math.sin(now / 18) * 7 * weh : 0), y);
  if (d) { ctx.strokeStyle = f; ctx.globalAlpha = .35 + .3 * Math.sin(now / 240); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * (1.5 + .12 * Math.sin(now / 240)), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.rotate(now / 4200 * (i ? -1 : 1));
  ctx.shadowColor = f; ctx.shadowBlur = r * .7; ctx.strokeStyle = f; ctx.lineWidth = r * .16;
  ctx.beginPath(); ctx.arc(0, 0, r * .86, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.lineWidth = r * .1; ctx.strokeStyle = '#dfefff'; ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.moveTo(Math.cos(a) * r * .3, Math.sin(a) * r * .3); ctx.lineTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); } ctx.stroke();
  ctx.fillStyle = '#eaf6ff'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.save(); ctx.translate(Math.cos(a) * r * .92, Math.sin(a) * r * .92); ctx.rotate(a); ctx.fillRect(-r * .1, -r * .2, r * .2, r * .4); ctx.restore(); }
  const k = ctx.createRadialGradient(-r * .1, -r * .12, 0, 0, 0, r * .4); k.addColorStop(0, '#fff'); k.addColorStop(.5, f); k.addColorStop(1, '#101a40'); ctx.fillStyle = k; ctx.beginPath(); ctx.arc(0, 0, r * .38, 0, 7); ctx.fill();
  if (weh) { ctx.globalAlpha = weh; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 1.1, 0, 7); ctx.fill(); }
  ctx.restore();
}
function linie(p, farbe, a, w) {
  if (p.length < 4) return;
  ctx.globalAlpha = a; ctx.strokeStyle = farbe; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(M.ox + p[0] * M.u, M.oy + p[1] * M.u);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(M.ox + p[i] * M.u, M.oy + p[i + 1] * M.u);
  ctx.stroke(); ctx.globalAlpha = 1;
}
function pfeil(i, now) {
  const P = SP[i]; let z = S.ziel[i];
  if (P.soll) { const a = Math.min(1, (now - P.seit) * RAFFER / 1050), e = a * a * (3 - 2 * a); z = {w: P.von.w + (P.soll.w - P.von.w) * e, k: P.von.k + (P.soll.k - P.von.k) * e}; }
  const s = S.h.stationen[i], f = P.sp.farbe, L = pfeilLang(z.k), [x, y] = bild(s.x, s.y), bereit = S.bereit[i];
  const r0 = (M.sr + 12) * M.u, r1 = L * M.u, d = Math.max(5, 9 * M.u);
  ctx.save(); ctx.translate(x, y); ctx.rotate(z.w); ctx.globalAlpha = bereit ? .35 : 1;
  const v = ctx.createLinearGradient(r0, 0, r1, 0); v.addColorStop(0, f + '22'); v.addColorStop(1, f); ctx.strokeStyle = v; ctx.lineWidth = d * .8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(r0, 0); ctx.lineTo(r1 - d * 2, 0); ctx.stroke();
  ctx.fillStyle = f; ctx.shadowColor = f; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(r1 + d, 0); ctx.lineTo(r1 - d * 2, -d * 1.5); ctx.lineTo(r1 - d * 2, d * 1.5); ctx.closePath(); ctx.fill(); ctx.restore();
  // Vorschau der Flugbahn
  if (P.sp.cpu == null && !bereit) {
    const q = geschoss(S.h, i, z.w, z.k), T1 = E.opt.hilfe === 'lang' ? 1.7 : .6; let naechster = 0;
    ctx.fillStyle = '#fff';
    while (q.t < T1) { schritt(q, S.h.koerper, 1 / 90); if (treffer(q, S.h)) break; if (q.t > naechster) { naechster += .055; const [a, b] = bild(q.x, q.y); ctx.globalAlpha = .85 * (1 - q.t / T1) + .1; ctx.beginPath(); ctx.arc(a, b, Math.max(1.6, 3.2 * M.u), 0, 7); ctx.fill(); } }
    ctx.globalAlpha = 1;
  }
}
function malen(now, dt) {
  if (!S || !S.h) return;
  if (S.phase === 'flug' && !document.hidden) flug(dt || 1 / 60);
  ctx.setTransform(M.dpr, 0, 0, M.dpr, 0, 0); ctx.clearRect(0, 0, M.W, M.H); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const da = Math.min(1, (now - S.ankunft) / 600);
  // alte Flugbahnen: neuste am hellsten
  S.spuren.forEach((L, i) => L.forEach((b, n) => linie(b.p, SP[i].sp.farbe, .1 + .42 * Math.pow(.55, L.length - 1 - n), Math.max(1.5, 2.6 * M.u))));
  S.h.koerper.forEach(k => {
    const [x, y] = bild(k.x, k.y);
    ctx.globalAlpha = da;
    if (k.art === 'loch') loch(k, x, y, now);
    else { const c = sprite(k), g = c._g * (.6 + .4 * da); ctx.drawImage(c, x - g, y - g, 2 * g, 2 * g); }
    ctx.globalAlpha = 1;
    if (k.art === 'stoss') for (let i = 0; i < 3; i++) { const a = ((now / 1500 + i / 3) % 1); ctx.globalAlpha = (1 - a) * .5; ctx.strokeStyle = '#d98cff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, k.r * M.u * (1.05 + a * 1.2), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  });
  [0, 1].forEach(i => { if (S.phase === 'zielen' && (gleichzeitig() || S.dran === i)) pfeil(i, now); });
  [0, 1].forEach(i => station(i, now));
  for (const q of S.schuesse) {
    const f = SP[q.von].sp.farbe; linie(q.spur, f, .85, Math.max(2, 3.4 * M.u)); if (q.tot) continue;
    const [x, y] = bild(q.x, q.y);
    if (x < -8 || y < -8 || x > M.W + 8 || y > M.H + 8) { // ausserhalb: Pfeilchen am Rand
      const px = Math.max(18, Math.min(M.W - 18, x)), py = Math.max(18, Math.min(M.H - 18, y)), a = Math.atan2(y - py, x - px);
      ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.fill(); ctx.restore(); continue;
    }
    ctx.save(); ctx.shadowColor = f; ctx.shadowBlur = 22; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, Math.max(4, 7 * M.u), 0, 7); ctx.fill(); ctx.restore();
  }
  S.knall = S.knall.filter(k => now - k.t < 700);
  for (const k of S.knall) { const a = (now - k.t) / 700, [x, y] = bild(k.x, k.y); ctx.strokeStyle = `rgba(${k.farbe},${1 - a})`; ctx.lineWidth = (1 - a) * (k.gross ? 10 : 5); ctx.beginPath(); ctx.arc(x, y, (k.gross ? 130 : 42) * M.u * Math.sqrt(a), 0, 7); ctx.stroke(); }
}
T.tick.push(malen);

karte = N.startkarte({
  id: SPIEL, titel: 'Planeten-Duell', sub: 'Schiessen mit Schwerkraft', icon: (window.NEONART || {}).planeten,
  modi: [{v: '2', n: 'Zu zweit', sitze: 2}, {v: 'cpu', n: 'Gegen Computer', sitze: 2, cpu: true}],
  optionen: [{k: 'stufe', n: 'Computer', w: [{v: 0, n: 'Leicht'}, {v: 1, n: 'Mittel'}, {v: 2, n: 'Stark'}], std: 0, wenn: E => E.modus === 'cpu'},
    {k: 'zug', n: 'Ablauf', w: [{v: 'reihe', n: 'Abwechselnd'}, {v: 'zugleich', n: 'Gleichzeitig', d: 'beide feuern zusammen'}]},
    {k: 'himmel', n: 'Himmel', w: [{v: 'wenig', n: 'Wenige Planeten'}, {v: 'viele', n: 'Viele'}, {v: 'wild', n: 'Wild', d: 'mit Schwarzem Loch'}]},
    {k: 'hilfe', n: 'Zielhilfe', w: [{v: 'lang', n: 'Lang'}, {v: 'kurz', n: 'Kurz'}]},
    {k: 'bis', n: 'Gewonnen mit', w: [{v: 3, n: '3 Treffern'}, {v: 5, n: '5 Treffern'}]}],
  wert: p => { const e = (p.elo || {})[SPIEL]; return e != null ? e + ' Elo' : 'noch keine Partie'; },
  info: () => 'Zieh den Pfeil: Richtung und Kraft. Dann «Feuer». Planeten ziehen den Schuss an – schiess um die Kurve.',
  los
});
T.start();
window.__ready = true;
window.__planeten = {get S() { return S; }, get SP() { return SP; }, get M() { return M; }, rechne, himmel, himmelBauen, trefferquote, cpuZiel, feuer, bild, setzeZiel, pfeilLang, darf};
})();
