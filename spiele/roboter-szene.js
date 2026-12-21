// Roboter-Labor, Bild: Felder, Roboter, Kristalle und Zieltor in 3D (zeichnet mit motoren-bild.js).
(function () {
'use strict';
const F = window.MotorForm, {M} = F, PI = Math.PI, {sin, cos, abs, min, max} = Math;
const K = 60, HS = 24;                      // Feldbreite, Höhe einer Stufe
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), mal = (c, k) => c.map(x => x * k);
const sanft = k => k * k * (3 - 2 * k), klemm = (x, a, b) => max(a, min(b, x)), mix = (a, b, k) => a + (b - a) * k;
const winkel = r => PI - r * PI / 2;        // Richtung 0 Norden … 3 Westen → Drehung (Roboter schaut im Modell nach +z)

// ---------- Formen ----------
const flach = o => F.setze(o, M.dx(-PI / 2));
const eckig = (s, r, n = 6) => F.rund([[-s, -s], [s, -s], [s, s], [-s, s]], r, n);
function ei(a, b, c, e = 2.6, n = 32, m = 18) {   // rundes Kissen: |x/a|^e + |y/b|^e + |z/c|^e = 1
  const o = [], p = 2 / e, s = t => Math.sign(t) * abs(t) ** p, g = (t, r) => Math.sign(t) * abs(t / r) ** (e - 1) / r;
  const q = (i, j) => { const u = i / n * 2 * PI, v = (j / m - .5) * PI, x = a * s(cos(v)) * s(cos(u)), y = b * s(sin(v)), z = c * s(cos(v)) * s(sin(u)); return [x, y, z, ...F.eins([g(x, a), g(y, b), g(z, c)]), u, v]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = q(i, j), B = q(i + 1, j), C = q(i + 1, j + 1), D = q(i, j + 1); o.push(...A, ...B, ...C, ...A, ...C, ...D); }
  return o;
}
function stein(r, h1, h2, n = 6) {          // Kristall mit flachen Seiten
  const o = [], ring = (i, y, q) => [q * cos(i / n * 2 * PI), y, q * sin(i / n * 2 * PI)], tri = (a, b, c) => { const u = b.map((x, i) => x - a[i]), v = c.map((x, i) => x - a[i]); let w = F.eins(F.kreuz(u, v)); if (w[0] * (a[0] + b[0] + c[0]) + w[1] * (a[1] + b[1] + c[1]) + w[2] * (a[2] + b[2] + c[2]) < 0) w = w.map(x => -x); for (const p of [a, b, c]) o.push(...p, ...w, 0, 0); };
  for (let i = 0; i < n; i++) { const a = ring(i, 2, r), b = ring(i + 1, 2, r), c = ring(i, -3, r * .92), d = ring(i + 1, -3, r * .92); tri([0, h1, 0], a, b); tri(a, b, d); tri(a, d, c); tri([0, -h2, 0], c, d); }
  return o;
}
const scheibe = (r, z0, z1, f = .8, n = 40) => flach(F.walze(r, z0, z1, f, n));

window.RoboterSzene = function (cv) {
  const B = window.MotorBild(cv); if (!B) return null;
  const net = o => B.netz(o);
  // Felder
  const NF = {sockel: [], platte: [], rand: net(flach(F.zug(eckig(K / 2 - 2.6, 8), .2, 1.5, {loch: [eckig(K / 2 - 5.2, 6)], fase: .3})))};
  for (let h = 1; h <= 4; h++) { const l = []; for (let i = 0; i < h; i++) l.push(flach(F.zug(eckig(K / 2 - 1.4, 8), i * HS + (i ? .7 : -6), (i + 1) * HS - (i < h - 1 ? .7 : 0), {fase: 1.8}))); NF.sockel[h] = net(F.samt(...l)); }
  NF.platte = net(flach(F.zug(eckig(K / 2 - 7.5, 6), 0, 1.6, {fase: .7})));
  NF.ring = net(flach(F.zug(F.kreis(12, 40), 1.5, 2.5, {loch: [F.kreis(8, 40)], fase: .3})));
  NF.raute = net(flach(F.zug(F.rund([[0, -15], [15, 0], [0, 15], [-15, 0]], 2), 1.5, 2.5, {loch: [F.rund([[0, -8.5], [8.5, 0], [0, 8.5], [-8.5, 0]], 1)], fase: .3})));
  NF.pfeil = net(flach(F.samt(F.zug([[-9.5, -3], [0, 5], [0, 10.6], [-9.5, 2.6]], 0, 1.1), F.zug([[9.5, -3], [9.5, 2.6], [0, 10.6], [0, 5]], 0, 1.1))));
  // Tor
  const NT = {fuss: net(F.samt(flach(F.zug(F.kreis(23, 56), 0, 4.2, {loch: [F.kreis(17.5, 56)], fase: 1.2})))), licht: net(flach(F.zug(F.kreis(17.4, 48), .4, 2.4, {loch: [F.kreis(15.2, 48)], fase: .3}))), mitte: net(scheibe(15, .2, 1.4, .3, 44)), strahl: net(F.dreh([[16.5, 0], [16.5, 14]], {zu: false, n: 44})), nadel: net(F.setze(ei(2.1, 8, 2.1, 2, 14, 10), M.ort(20.2, 7, 0)))};
  // Kristall
  const NK = {gross: net(stein(8.6, 15, 14)), klein: net(stein(6, 10.5, 10))};
  // Roboter: Ursprung zwischen den Füssen, Blick nach +z
  const arc = (r, a0, a1, z, d, n = 12) => F.rohr(Array.from({length: n + 1}, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [r * cos(a), r * sin(a), z]; }), d, {n: 10, enden: true});
  const N = {
    fuss: net(F.samt(F.setze(ei(6.6, 4.4, 9.6, 3), M.ort(0, -9.6, 2)))), bein: net(F.samt(F.dreh([[0, -8], [3.1, -8], [3.1, 2], [0, 2]], {n: 20}))),
    rumpf: net(ei(14.2, 12.2, 11.4, 3)), kante: net(F.dreh([[13.2, -1], [14.9, -1], [14.9, 1], [13.2, 1]].map(([r, y]) => [r, y]), {n: 48})), hals: net(F.dreh([[0, -3], [6.4, -3], [6.4, 3], [0, 3]], {n: 28})),
    brust: net(ei(8.2, 6.6, 3, 3.4)), herz: net(ei(2.9, 2.9, 1.5, 2, 20, 12)), pack: net(ei(8.6, 8.4, 4.4, 3.4)),
    kopf: net(ei(18.4, 13.6, 14.6, 3.5, 44, 24)), visier: net(ei(14.8, 9.4, 6.2, 3.8, 40, 20)), ohr: net(F.setze(F.samt(F.walze(5.8, -2.4, 2.4, 1.1, 32), F.walze(3.2, -3.2, 3.2, .6, 24)), M.dy(PI / 2))),
    stab: net(F.dreh([[0, 0], [1.1, 0], [.8, 8], [0, 8]], {n: 14})), kugel: net(ei(3.1, 3.1, 3.1, 2, 20, 12)), auge: net(ei(2.7, 4.3, 1.1, 2.2, 22, 12)), bogen: net(arc(3.6, 20, 160, 0, 1.05)), strich: net(F.setze(ei(3.4, 1.05, 1, 2.4, 16, 10), M.ein())),
    mund: net(arc(3.4, 205, 335, 0, .75)), mundO: net(ei(1.8, 2.2, .8, 2, 16, 10)), arm: net(F.samt(ei(3.6, 3.6, 3.6, 2, 18, 12), F.setze(ei(2.7, 7.4, 2.7, 2.6, 18, 12), M.ort(0, -6.4, 0)))), hand: net(F.setze(ei(3.9, 3.9, 3.9, 2.2, 18, 12), M.ort(0, -14.6, 0)))
  };
  const WEISS = {f: lin('#eef1f8'), me: 0, ra: .3}, GRAU = {f: [.30, .32, .38], me: 1, ra: .34}, DUNKEL = {f: [.012, .014, .03], me: 0, ra: .1}, LICHT = {f: [.02, .02, .02], me: 0, ra: .5};
  const SO = ['', '#1c2450', '#1d3a72', '#1c5a86', '#268391'].map(h => h && {f: lin(h), me: .25, ra: .42}), PL = ['', '#3a4899', '#3f6cc0', '#3a9ac6', '#66cdb9'].map(h => h && {f: lin(h), me: .1, ra: .38}), RA = ['', '#6d86ff', '#5fb0ff', '#4fe0ff', '#7dffe0'].map(h => h && mal(lin(h), .55));
  const BLAU = {f: lin('#1846c8'), me: 0, ra: .3}, ROSA = {f: lin('#c81e86'), me: 0, ra: .3};

  let L = null, feld = [], teile = [], bots = [], kris = [], tor = null, zeit = 0, auf = 0, R = {x: 0, y: 0, w: innerWidth, h: innerHeight}, soll = {gier: .46, nick: .8, dist: 1500, ox: 0, oy: 0}, ist = null, oben = false, blitz = 0;
  const motten = Array.from({length: 54}, () => ({x: (Math.random() - .5) * 760, y: Math.random() * 260 - 10, z: (Math.random() - .5) * 760, g: 2 + Math.random() * 4, p: Math.random() * 6.28, v: .3 + Math.random() * .7, f: Math.random() < .5}));
  const ort = (x, y) => [(x - (L.w - 1) / 2) * K, (y - (L.h - 1) / 2) * K], hoch = (x, y) => L.H[y * L.w + x] * HS;

  // ---------- Stufe aufstellen ----------
  function laden(stufe, {farben = ['#3ee6ff'], vonOben = false} = {}) {
    L = stufe; feld = []; kris = []; auf = 0; oben = vonOben; blitz = 0;
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x, h = L.H[i]; if (!h) continue; const [X, Z] = ort(x, y), bl = L.blau.has(i), ro = L.rosa.has(i), ziel = L.ziel.x === x && L.ziel.y === y, T = [];
      T.push({m: NF.sockel[h], stoff: SO[h], hell: .7}); T.push({m: NF.platte, stoff: bl ? BLAU : ro ? ROSA : PL[h], glut: bl ? [.02, .10, .42] : ro ? [.40, .02, .20] : null, y: h * HS, hell: 1}); T.push({m: NF.rand, stoff: LICHT, glut: bl ? [.10, .30, 1.1] : ro ? [1.05, .12, .55] : RA[h], y: h * HS});
      if (bl) T.push({m: NF.ring, stoff: LICHT, glut: [.45, .75, 1.5], y: h * HS}); if (ro) T.push({m: NF.raute, stoff: LICHT, glut: [1.5, .5, 1.0], y: h * HS});
      feld.push({x: X, z: Z, h, i, warte: (abs(x - L.start.x) + abs(y - L.start.y)) * .055, T, ziel});
    }
    const [tx, tz] = ort(L.ziel.x, L.ziel.y); tor = {x: tx, z: tz, y: hoch(L.ziel.x, L.ziel.y), auf: L.kristalle.length ? 0 : 1, soll: L.kristalle.length ? 0 : 1};
    bots = farben.map((f, i) => neuerBot(f, i, farben.length)); L.kristalle.forEach(i => farben.forEach((f, j) => { const x = i % L.w, y = Math.floor(i / L.w), [X, Z] = ort(x, y); kris.push({i, j, x: X + (farben.length > 1 ? (j ? 13 : -13) : 0), z: Z + (farben.length > 1 ? (j ? 9 : -9) : 0), y: hoch(x, y), da: true, k: 1, p: i * 1.7, farbe: farben.length > 1 ? lin(f) : lin('#ffb91f')}); }));
    bots.forEach(b => anfang(b)); soll.gier = oben ? 0 : .46; soll.nick = oben ? 1.12 : .8; einpassen(); ist = null;
  }

  // ---------- Roboter ----------
  function neuerBot(farbe, nr, n) {
    const a = {f: lin(farbe), me: 0, ra: .28}, gl = mal(lin(farbe), 1.5), b = {nr, farbe: gl, off: n > 1 ? (nr ? 13 : -13) : 0, offz: n > 1 ? (nr ? 9 : -9) : 0, gr: n > 1 ? .68 : .92, x: 0, z: 0, y: 0, w: 0, st: 0, gang: 0, arm: 0, armz: .12, kx: 0, ky: 0, nick: 0, skal: 1, laune: 'normal', lid: 2 + Math.random() * 3, an: null, dreh: 0};
    b.teile = {pfeil: {m: NF.pfeil, stoff: LICHT, glut: gl, ohneSchatten: true}, fl: {m: N.fuss, stoff: a}, fr: {m: N.fuss, stoff: a}, bl: {m: N.bein, stoff: GRAU}, br: {m: N.bein, stoff: GRAU}, rumpf: {m: N.rumpf, stoff: WEISS}, kante: {m: N.hals, stoff: GRAU}, brust: {m: N.brust, stoff: DUNKEL}, herz: {m: N.herz, stoff: LICHT, glut: gl}, pack: {m: N.pack, stoff: a},
      kopf: {m: N.kopf, stoff: WEISS}, visier: {m: N.visier, stoff: DUNKEL}, ol: {m: N.ohr, stoff: a}, or: {m: N.ohr, stoff: a}, stab: {m: N.stab, stoff: GRAU}, kugel: {m: N.kugel, stoff: LICHT, glut: gl}, al: {m: N.auge, stoff: LICHT, glut: gl}, ar: {m: N.auge, stoff: LICHT, glut: gl}, mund: {m: N.mund, stoff: LICHT, glut: gl}, arl: {m: N.arm, stoff: WEISS}, arr: {m: N.arm, stoff: WEISS}, hl: {m: N.hand, stoff: a}, hr: {m: N.hand, stoff: a}};
    return b;
  }
  function anfang(b) { const [X, Z] = ort(L.start.x, L.start.y); Object.assign(b, {x: X, z: Z, y: hoch(L.start.x, L.start.y), w: winkel(L.start.r), st: 0, gang: 0, arm: 0, armz: .12, kx: 0, ky: 0, nick: 0, skal: 1, laune: 'normal', an: null, dreh: 0}); kris.forEach(k => { if (k.j === b.nr) k.da = true; }); torPruefen(); }
  const torPruefen = () => { tor.soll = bots.length > 1 || !kris.some(k => k.da) ? 1 : 0; };
  // o: Schritt aus den Regeln ({typ, von, nach, ok, grund, weit, stelle}) oder {typ: 'pause' | 'sieg' | 'weg'}
  function tue(b, o, dauer, fertig) { b.an = {o, t: 0, dauer: max(.02, dauer), fertig, w0: b.w, umgesetzt: false}; if (o.typ === 'sieg') b.laune = 'froh'; else if (o.ok === false) b.laune = 'ups'; else if (o.typ && o.typ !== 'pause' && o.typ !== 'weg') b.laune = 'normal'; }
  function bewegen(b, dt) {
    b.lid -= dt; if (b.lid < -.13) b.lid = 1.6 + Math.random() * 3.6; const A = b.an; if (!A) { b.gang *= .8; b.st *= .8; b.arm *= .85; b.kx *= .9; b.nick *= .85; return; }
    A.t += dt / A.dauer; const k = min(1, A.t), o = A.o, p = (q, r) => { const [x0, z0] = ort(o.von.x, o.von.y), [x1, z1] = ort(o.nach.x, o.nach.y); b.x = mix(x0, x1, q); b.z = mix(z0, z1, q); b.y = r; }, vor = (d, y) => { const [x0, z0] = ort(o.von.x, o.von.y); b.x = x0 + sin(b.w) * d; b.z = z0 + cos(b.w) * d; b.y = y; };
    if (o.typ === 'v' && o.ok) { p(k < .08 ? 0 : k > .94 ? 1 : (k - .08) / .86, hoch(o.von.x, o.von.y) + abs(sin(k * 2 * PI)) * 1.8); b.gang = sin(k * 2 * PI) * .62; b.arm = -b.gang * .8; }
    else if (o.typ === 'v') { const q = k < .4 ? sanft(k / .4) : k < .7 ? 1 : 1 - sanft((k - .7) / .3), rand = o.grund === 'loch' || o.grund === 'tief'; vor(q * (rand ? 21 : 13), hoch(o.von.x, o.von.y)); b.nick = q * (rand ? .3 : -.12); b.armz = .12 + q * (rand ? 1.5 + .4 * sin(k * 40) : .3); b.gang = k < .4 ? sin(k * 5 * PI) * .5 : 0; b.ky = k > .4 ? sin(k * 34) * .22 * (1 - k) * 2 : 0; if (k === 1) { b.armz = .12; b.ky = 0; } }
    else if (o.typ === 'l' || o.typ === 'r') { const e = sanft(k); b.w = A.w0 + (o.typ === 'l' ? 1 : -1) * PI / 2 * e; b.gang = sin(k * 2 * PI) * .3; b.ky = (o.typ === 'l' ? 1 : -1) * sin(k * PI) * .25; }
    else if (o.typ === 'h') { const h0 = hoch(o.von.x, o.von.y), h1 = hoch(o.nach.x, o.nach.y); b.st = k < .2 ? sanft(k / .2) : k < .3 ? 1 - (k - .2) / .1 * 1.5 : k < .82 ? -.35 * (1 - (k - .3) / .52) : sin((k - .82) / .18 * PI) * .75; const q = klemm((k - .2) / .62, 0, 1), a = 25 + (o.weit ? 13 : 0) + max(0, h1 - h0) * .35;
      if (o.ok) p(q, mix(h0, h1, q * q * (3 - 2 * q)) + sin(q * PI) * a); else { const d = sin(q * PI); vor(d * 15, h0 + sin(q * PI) * 22); b.ky = q > .4 ? sin(k * 34) * .2 * (1 - k) : 0; } b.armz = .12 + sin(q * PI) * 1.5; }
    else if (o.typ === 'sieg') { const u = k * 2, q = u % 1; b.y = tor.y + (k < 1 ? sin(q * PI) * 20 : 0); b.w = A.w0 + sanft(k) * 2 * PI; b.armz = .12 + min(1, k * 6, (1 - k) * 8 + .85) * 2.35; b.st = q < .12 ? .5 * (1 - q / .12) : q > .9 ? (q - .9) * 5 : -.15; }
    else if (o.typ === 'weg') { b.skal = k < .5 ? 1 - sanft(k * 2) : sanft(k * 2 - 1); b.dreh = k * 4 * PI; if (k >= .5 && !A.umgesetzt) { A.umgesetzt = true; const f = A; anfang(b); b.an = f; } if (k === 1) b.dreh = 0; }
    if (k >= 1) { const f = A.fertig; b.an = null; if (o.typ === 'h') { b.st = 0; b.armz = .12; } if (f) f(); }
  }
  function kristall(b, i) { const k = kris.find(q => q.i === i && q.j === b.nr); if (k) k.da = false; const vorher = tor.soll; torPruefen(); return tor.soll && !vorher; }
  function stelle(b, T) {
    const at = sin(zeit * 2.2 + b.nr) * .012, s = b.gr * b.skal, x = b.x + b.off, z = b.z + b.offz, G = M.kette(M.ort(x, b.y + 1.6, z), M.dy(b.w + b.dreh), M.mass(s, s, s), M.dx(b.nick)), Q = M.kette(G, M.ort(0, 10 * (1 - .32 * b.st) - 10, 0), M.mass(1 + .16 * b.st, 1 - .22 * b.st + at, 1 + .16 * b.st)), t = b.teile;
    const bein = (sx, g) => M.kette(G, M.ort(sx, 14 - 3 * max(0, b.st), 0), M.dx(-g)), arm = (sx, g) => M.kette(Q, M.ort(sx * 15.6, 30, 0), M.dz(sx * b.armz), M.dx(-g)), Kf = M.kette(Q, M.ort(0, 47 + sin(zeit * 2.2 + 1) * .25, 0), M.dy(b.ky), M.dx(b.kx + (b.laune === 'ups' ? .1 : 0)));
    t.pfeil.da = !(b.an && (b.an.o.typ === 'h' || b.an.o.typ === 'sieg' || b.an.o.typ === 'weg')); t.pfeil.M = M.kette(M.ort(x, b.y + 1.9, z), M.dy(b.w + PI), M.mass(s, s, s), M.ort(0, 0, -17));
    t.fl.M = t.bl.M = bein(7.4, b.gang); t.fr.M = t.br.M = bein(-7.4, -b.gang); t.rumpf.M = M.kette(Q, M.ort(0, 22.5, 0)); t.kante.M = M.kette(Q, M.ort(0, 34, 0)); t.brust.M = M.kette(Q, M.ort(0, 23, 9.4)); t.herz.M = M.kette(Q, M.ort(0, 23, 12), M.mass(1 + .12 * sin(zeit * 4), 1 + .12 * sin(zeit * 4), 1)); t.pack.M = M.kette(Q, M.ort(0, 23.5, -11));
    t.kopf.M = Kf; t.visier.M = M.kette(Kf, M.ort(0, -.4, 10)); t.ol.M = M.kette(Kf, M.ort(18.4, 0, 0)); t.or.M = M.kette(Kf, M.ort(-18.4, 0, 0)); const wip = sin(zeit * 5 + b.nr * 2) * .03 + b.gang * .18; t.stab.M = M.kette(Kf, M.ort(0, 13, -1), M.dx(wip)); t.kugel.M = M.kette(Kf, M.ort(0, 13, -1), M.dx(wip), M.ort(0, 10, 0));
    const ups = b.laune === 'ups', froh = b.laune === 'froh', lid = ups || froh ? 1 : b.lid < 0 ? .12 : 1, glut = ups ? [1.5, .42, .06] : b.farbe; for (const n of ['al', 'ar', 'mund', 'kugel', 'herz']) t[n].glut = glut; const m = froh ? N.bogen : ups ? N.strich : N.auge, sz = n => M.kette(Kf, M.ort(n * 6.3, froh ? -1.6 : .8, 16.3), M.dz(ups ? n * -.42 : 0), M.mass(1, lid, 1)); t.al.m = t.ar.m = m; t.al.M = sz(1); t.ar.M = sz(-1); t.mund.m = ups ? N.mundO : N.mund; t.mund.M = M.kette(Kf, M.ort(0, ups ? -5.2 : -2.6, 16.2), froh ? M.mass(1.35, 1.35, 1) : M.ein());
    t.arl.M = t.hl.M = arm(1, b.arm); t.arr.M = t.hr.M = arm(-1, -b.arm); if (b.skal > .02) for (const n in t) if (t[n].da !== false) T.push(t[n]);
  }

  // ---------- Kamera: alles ins freie Bildfeld einpassen ----------
  function einpassen(r) {
    if (r) R = r; if (!L) return; const P = []; for (const f of feld) for (const a of [-1, 1]) for (const c of [-1, 1]) { P.push([f.x + a * K / 2, -4, f.z + c * K / 2]); P.push([f.x + a * K / 2, f.h * HS + 2, f.z + c * K / 2]); } const rob = (x, y) => { const [X, Z] = ort(x, y); for (const a of [-1, 1]) P.push([X + a * 20, hoch(x, y) + 72, Z]); }; rob(L.start.x, L.start.y); rob(L.ziel.x, L.ziel.y); L.kristalle.forEach(i => rob(i % L.w, Math.floor(i / L.w)));
    let d = 1500, b; const ziel = mitte(), kasten = () => { B.kamera(ziel, soll.gier, soll.nick, d, .5); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { const q = B.aufBild(p); x0 = min(x0, q.x); x1 = max(x1, q.x); y0 = min(y0, q.y); y1 = max(y1, q.y); } return {x0, x1, y0, y1}; };
    for (let i = 0; i < 6; i++) { b = kasten(); d = klemm(d * max((b.x1 - b.x0) / (R.w * .92), (b.y1 - b.y0) / (R.h * .92)), 640, 9000); } b = kasten(); soll.dist = d; soll.ox = ((R.x + R.w / 2) - (b.x0 + b.x1) / 2) / innerWidth * 2; soll.oy = -((R.y + R.h / 2) - (b.y0 + b.y1) / 2) / innerHeight * 2;
  }
  const mitte = () => [0, max(...L.H) * HS * .35, 0];
  function drehen(dx, dy) { soll.gier -= dx * .006; soll.nick = klemm(soll.nick + dy * .004, .38, 1.42); einpassen(); }
  function gerade() { soll.gier = oben ? 0 : .46; soll.nick = oben ? 1.12 : .8; einpassen(); }

  // ---------- Bild ----------
  function bild(dt) {
    B.groesse(); if (!L) { B.kamera([0, 0, 0], 0, .8, 1500, .5); B.zeichne({teile: [], funken: [], mitte: [0, 0, 0], radius: 300, boden: -8, bodenGlut: [.004, .010, .052], raster: K, ton: [.03, .04, .20]}, {}); return; }
    zeit += dt; auf += dt; bots.forEach(b => bewegen(b, dt)); const k = 1 - Math.exp(-dt * 7); if (!ist) ist = {...soll}; else for (const n in soll) ist[n] += (soll[n] - ist[n]) * k;
    tor.auf += (tor.soll - tor.auf) * (1 - Math.exp(-dt * 5)); const T = [], FU = [];
    for (const f of feld) { const q = klemm((auf - f.warte) / .5, 0, 1), c = q - 1, e = 1 + 2.4 * c * c * c + 1.4 * c * c, y = (e - 1) * 90; if (q <= 0) continue; for (const t of f.T) { t.M = M.ort(f.x, y + (t.y || 0), f.z); t.fade = q < 1 ? q : null; T.push(t); } f.y = y; }
    const da = auf > .55 + feld.reduce((m, f) => max(m, f.warte), 0) * .4;
    // Tor
    const g = tor.auf, gr = [.10 + .02 * g, .22 + 1.0 * g, .16 + .42 * g], ty = tor.y + 1.6 + ((feld.find(f => f.ziel) || {}).y || 0); T.push({m: NT.fuss, M: M.ort(tor.x, ty, tor.z), stoff: GRAU, hell: 1}); T.push({m: NT.licht, M: M.ort(tor.x, ty, tor.z), stoff: LICHT, glut: g > .5 ? gr : [.55, .16, .05]}); T.push({m: NT.mitte, M: M.ort(tor.x, ty, tor.z), stoff: {f: [.01, .03, .03], me: 0, ra: .2}, glut: mal([.03, .34, .17], g)});
    for (let i = 0; i < 4; i++) T.push({m: NT.nadel, M: M.kette(M.ort(tor.x, ty + (1 - g) * 6, tor.z), M.dy(PI / 4 + i * PI / 2 + zeit * .5 * g), M.dz(-.5 * g)), stoff: GRAU, glut: mal([.05, .5, .25], g)});
    if (g > .03) for (let i = 0; i < 7; i++) T.push({m: NT.strahl, M: M.kette(M.ort(tor.x, ty + 2 + i * 14, tor.z), M.mass(1 + i * .012, 1, 1 + i * .012)), stoff: LICHT, glut: [.0, .62, .20], al: .34 * g * (1 - i / 7) * (.85 + .15 * sin(zeit * 3 - i)), glas: true, ohneSchatten: true});
    if (g > .3) for (let i = 0; i < 16; i++) { const p = (zeit * .32 + i * .381) % 1, a = i * 2.4 + zeit * .5; FU.push(tor.x + cos(a) * 13, ty + p * 92, tor.z + sin(a) * 13, 3.4, .25 * g, 1.0 * g, .55 * g, (1 - p) * .8); }
    // Kristalle
    for (const q of kris) { q.k += ((q.da ? 1 : 0) - q.k) * (1 - Math.exp(-dt * 9)); if (q.k < .03 || !da) continue; const s = q.k, y = q.y + 25 + sin(zeit * 2 + q.p) * 2.4 + (1 - q.k) * 40; T.push({m: kris.length > L.kristalle.length ? NK.klein : NK.gross, M: M.kette(M.ort(q.x, y, q.z), M.dy(zeit * 1.3 + q.p), M.mass(s, s, s)), stoff: {f: q.farbe, me: .3, ra: .1}, glut: mal(q.farbe, .30)}); FU.push(q.x, y, q.z, 46 * s, q.farbe[0] * .5, q.farbe[1] * .5, q.farbe[2] * .5, .16); for (let i = 0; i < 3; i++) { const a = zeit * 1.6 + i * 2.09 + q.p; FU.push(q.x + cos(a) * 13, y + sin(zeit * 2.3 + i * 2) * 9, q.z + sin(a) * 13, 3.6, q.farbe[0] + .2, q.farbe[1] + .2, q.farbe[2] + .2, .8 * s * (.5 + .5 * sin(zeit * 5 + i * 2))); } }
    if (da) bots.forEach(b => { stelle(b, T); const p = M.punkt(b.teile.kugel.M, [0, 0, 0]), f = b.laune === 'ups' ? [1.2, .35, .05] : mal(b.farbe, .6); if (b.skal > .1) FU.push(...p, 26 * b.gr, ...f, .32); });
    for (const m of motten) { const p = zeit * m.v * .25 + m.p; FU.push(m.x + sin(p) * 40, m.y + sin(p * 1.7) * 18, m.z + cos(p * .8) * 40, m.g, m.f ? .25 : .5, m.f ? .7 : .35, 1, .22 + .18 * sin(p * 5)); }
    const wiege = oben ? 0 : sin(zeit * .22) * .035, r = max(L.w, L.h) * K * .62 + 70; B.kamera(mitte(), ist.gier + wiege, ist.nick, ist.dist, .5, ist.ox, ist.oy);
    teile = T; B.zeichne({teile: T, funken: FU, mitte: [0, 20, 0], radius: r, boden: -7, bodenGlut: [.004, .010, .052], raster: K, ton: [.03, .04, .20], hell: true, zeit, blitz: {p: [tor.x, tor.y + 34, tor.z], f: mal([.10, .95, .45], g * .9)}}, {ox: ist.ox, oy: ist.oy});
  }
  const kopf = b => B.aufBild([b.x + b.off, b.y + 50 * b.gr, b.z + b.offz]);
  return {laden, bild, tue, anfang, kristall, einpassen, drehen, gerade, kopf, get bots() { return bots; }, get L() { return L; }, get tor() { return tor; }, get teile() { return teile; }, fertigAufgebaut: () => auf > 1.2, _soll: soll};
};
})();
