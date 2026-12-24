// Rätselkiste, Bild: eine Holzkiste mit Messing-Mechanik in 3D (zeichnet mit motoren-bild.js). Masse in Millimetern.
// Jede Kiste entsteht aus einem Bauplan (raetsel.js): Sternenhöhen, Radgrössen, Ringstellung, eingelegte Zeichen, Holzart.
(function () {
'use strict';
const F = window.MotorForm, {M} = F, PI = Math.PI, {sin, cos, abs, min, max} = Math;
const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), mal = (c, k) => c.map(x => x * k);
const klemm = (x, a, b) => max(a, min(b, x)), sanft = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const B2 = 110, HO = 130, T2 = 80, OBEN = 150;          // halbe Breite, Höhe des Korpus, halbe Tiefe, Oberkante Deckel
const SX = [-83, -59, -35, -11, 13], SY = l => 60 + l * 11;   // Schieber: Spalten und Stufen
const RINGE = [[60, 74], [45, 59], [30, 44]], LINIEN = [0, .82, 2.05, 3.25, 4.75]; // Drehringe aussen → innen, ungleiche Abstände
const RADX = 22;                                        // Abstand der Zahlenräder

// ---------- Formen ----------
const quad = (x0, y0, x1, y1, r = 3, n = 5) => F.rund([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r, n);
const auf = (o, x, y, z = 0, s = 1, w = 0) => F.setze(o, M.kette(M.ort(x, y, z), M.dz(w), M.mass(s, s, 1)));
const stern = (n, a, b, w = PI / 2) => Array.from({length: n * 2}, (_, i) => { const r = i % 2 ? b : a, q = w + i * PI / n; return [r * cos(q), r * sin(q)]; });
const ZEICHEN = {
  blatt: (() => { const P = []; for (let i = 0; i <= 14; i++) { const t = i / 14; P.push([.56 * sin(PI * t) ** .85, -.8 + 1.8 * t]); } for (let i = 13; i > 0; i--) { const t = i / 14; P.push([-.56 * sin(PI * t) ** .85, -.8 + 1.8 * t]); } return P; })(),
  tropfen: Array.from({length: 36}, (_, i) => { const a = i / 36 * 2 * PI; return [.78 * sin(a) * sin(a / 2), cos(a)]; }),
  mond: [...F.bogen(0, 0, 1, 52, 308, 26), ...F.bogen(.5, 0, .72, 282, 78, 22)].map(p => [p[0] + .2, p[1]]),
  raute: [[0, 1], [.66, 0], [0, -1], [-.66, 0]]
};
const ZFARBE = {blatt: lin('#3f9a4c'), tropfen: lin('#2f7fd6'), mond: lin('#e9e4d4'), raute: lin('#d8323f')};
// Ziffern als Drahtzüge, Feld 1 × 1.6
const Z6 = [[.85, 1.45], [.55, 1.6], [.2, 1.2], [.04, .6], [.15, .15], [.5, 0], [.88, .18], [.95, .55], [.75, .88], [.4, .92], [.08, .62]];
const ZIFFER = [Array.from({length: 21}, (_, i) => [.5 + .47 * sin(i / 20 * 2 * PI), .8 + .8 * cos(i / 20 * 2 * PI)]), [[.18, 1.2], [.58, 1.6], [.58, 0]], [[.05, 1.15], [.15, 1.46], [.5, 1.6], [.85, 1.45], [.94, 1.1], [.75, .75], [.05, 0], [1, 0]],
  [[.05, 1.38], [.3, 1.58], [.65, 1.58], [.9, 1.3], [.78, .98], [.42, .86], [.82, .74], [.97, .42], [.8, .08], [.4, 0], [.03, .22]], [[.76, 0], [.76, 1.6], [0, .45], [1, .45]], [[.92, 1.6], [.2, 1.6], [.1, .86], [.5, 1.02], [.86, .84], [.96, .46], [.75, .08], [.35, 0], [.03, .2]],
  Z6, [[.03, 1.6], [.97, 1.6], [.38, 0]], [[.5, .85], [.17, 1.05], [.17, 1.42], [.5, 1.6], [.83, 1.42], [.83, 1.05], [.5, .85], [.07, .6], [.07, .18], [.5, 0], [.93, .18], [.93, .6], [.5, .85]], Z6.map(([x, y]) => [1 - x, 1.6 - y])];
// Ecken eines Zuges abschneiden (zweimal), damit das Rohr sauber herumläuft
const weich = z => { for (let n = 0; n < 2; n++) { const o = [z[0]]; for (let i = 1; i < z.length - 1; i++) { const p = z[i], a = z[i - 1], b = z[i + 1], k = .24; o.push([p[0] + (a[0] - p[0]) * k, p[1] + (a[1] - p[1]) * k], [p[0] + (b[0] - p[0]) * k, p[1] + (b[1] - p[1]) * k]); } o.push(z[z.length - 1]); z = o; } return z; };
const invers = m => { const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1], t = [m[12], m[13], m[14]]; for (let i = 0; i < 3; i++) r[12 + i] = -(r[i] * t[0] + r[4 + i] * t[1] + r[8 + i] * t[2]); return r; };

// Zahnräder: Antrieb – drei Stifte – Abtrieb, im Zickzack durch das Fenster. Zähnezahl = Radius (Modul 2)
function radWeg(r) {
  const R = [12, ...r, 12], P = [[0, 0]]; let s = 1;
  for (let i = 1; i < 5; i++) { const d = R[i - 1] + R[i], a = s * .62; P.push([P[i - 1][0] + d * cos(a), P[i - 1][1] + d * sin(a)]); s = -s; }
  const x0 = min(...P.map((p, i) => p[0] - R[i])), x1 = max(...P.map((p, i) => p[0] + R[i])), y0 = min(...P.map((p, i) => p[1] - R[i])), y1 = max(...P.map((p, i) => p[1] + R[i]));
  return P.map((p, i) => ({x: p[0] - (x0 + x1) / 2, y: p[1] - (y0 + y1) / 2 + 68, r: R[i]}));
}
const HOLZ = {
  nuss: {a: lin('#7a5236'), b: lin('#614029'), hell: lin('#d6a164'), dunkel: lin('#3a1d10')},
  kirsche: {a: lin('#94613c'), b: lin('#7c4d2e'), hell: lin('#e0b27a'), dunkel: lin('#4a2012')},
  palisander: {a: lin('#5e4032'), b: lin('#4a3025'), hell: lin('#c98f58'), dunkel: lin('#2a120d')}
};

window.RaetselSzene = function (cv) {
  const B = window.MotorBild(cv); if (!B) return null;
  const net = o => B.netz(o), MESSING = {f: [.86, .60, .24], me: 1, ra: .27}, ALT = {f: [.52, .34, .14], me: 1, ra: .42}, STAHL = {f: [.62, .63, .66], me: 1, ra: .3}, SAMT = {f: lin('#4a0d1a'), me: 0, ra: .95}, NACHT = {f: [.012, .008, .006], me: 0, ra: .8}, ELFEN = {f: lin('#efe2c4'), me: 0, ra: .35};
  let H = HOLZ.nuss, hz = k => ({f: H[k], me: 0, ra: .36, mus: 6});
  // ---------- Seiten: lokale Ebene x rechts, y hoch, z nach aussen ----------
  const SEITE = {vorn: M.ort(0, 0, T2), rechts: M.kette(M.ort(B2, 0, 0), M.dy(PI / 2)), hinten: M.kette(M.ort(0, 0, -T2), M.dy(PI)), links: M.kette(M.ort(-B2, 0, 0), M.dy(-PI / 2))};
  const ZF = 1.1;
  const N = {
    tisch: net(F.dreh([[0, -34], [318, -34], [326, -28], [326, -22], [318, -16], [0, -16]], {n: 96})), tischrand: net(F.dreh([[300, -16], [304, -16], [304, -15.4], [300, -15.4]], {n: 96})),
    sockel: net(F.samt(F.setze(F.zug(quad(-B2 - 9, -T2 - 9, B2 + 9, T2 + 9, 5), -9, 0, {fase: 2.6}), M.dx(-PI / 2)))),
    fuss: net(F.dreh([[0, -16], [6, -16], [9.5, -12.5], [8, -9], [0, -9]], {n: 32})),
    vorn: net(F.zug(quad(-B2, 0, B2, HO, 1.8), -10, 0, {loch: [quad(-97, 50, 27, 114, 5), quad(-96, 11, 96, 39, 2)], fase: .8})),
    rechts: net(F.zug(quad(-T2 + 10.2, 0, T2 - 10.2, HO, 1.8), -10, 0, {loch: [quad(-67, 24, 67, 113, 6)], fase: .8})),
    hinten: net(F.zug(quad(-B2, 0, B2, HO, 1.8), -10, 0, {loch: [quad(-47, 73, 47, 109, 4), quad(-28, 10, 28, 63, 3)], fase: .8})),
    links: net(F.zug(quad(-T2 + 10.2, 0, T2 - 10.2, HO, 1.8), -10, 0, {loch: [quad(-64, 29, 64, 113, 6)], fase: .8})),
    // Messingrahmen der Fenster
    rahmenV: net(F.zug(quad(-100, 47, 30, 117, 7), 0, 1.6, {loch: [quad(-97, 50, 27, 114, 5)], fase: .5})), rahmenR: net(F.zug(quad(-70, 21, 70, 116, 8), 0, 1.6, {loch: [quad(-67, 24, 67, 113, 6)], fase: .5})),
    rahmenL: net(F.zug(quad(-67, 26, 67, 116, 8), 0, 1.6, {loch: [quad(-64, 29, 64, 113, 6)], fase: .5})), rahmenH: net(F.zug(quad(-50, 70, 50, 112, 6), 0, 1.6, {loch: [quad(-47, 73, 47, 109, 4)], fase: .5})),
    grundV: net(F.zug(quad(-99, 48, 29, 116, 2), -9.5, -8)), grundR: net(F.zug(quad(-69, 22, 69, 115, 2), -9.5, -8)), grundL: net(F.zug(quad(-66, 27, 66, 115, 2), -4, -2.6)),
    linV: net(F.samt(...[0, 1, 2, 3, 4].map(l => F.zug(quad(-96, SY(l) - .35, 26, SY(l) + .35, 0), -8, -7.6)))), linL: net(F.samt(...[0, 1, 2, 3, 4].map(l => F.zug(quad(-62, 43 + l * 14 - .35, 62, 43 + l * 14 + .35, 0), -2.6, -2.2)))),
    schiene: net(F.samt(F.setze(F.walze(1.5, -26, 26, .4, 20), M.dx(PI / 2)), F.setze(F.walze(2.6, -28.5, -26, .4, 20), M.dx(PI / 2)), F.setze(F.walze(2.6, 26, 28.5, .4, 20), M.dx(PI / 2)))),
    knauf: net(F.samt(F.walze(8.6, -3, 1.2, .9, 40), F.walze(5, 1.2, 2, .3, 30))), knaufstern: net(F.zug(stern(5, 6.6, 2.9), 2, 3.6, {fase: .5})),
    sternL: net(F.zug(stern(5, 7, 3), -2.6, .6, {fase: .8})),
    ladeV: net(F.zug(quad(-95.4, 11.6, 95.4, 38.4, 1.6), -8, 0, {fase: .8})), knopf: net(F.dreh([[0, 0], [3, 0], [2.6, 4], [6, 8], [6.4, 10.5], [4.6, 13], [0, 14]], {achse: 'z', n: 40})),
    ladeB: net(F.samt(F.setze(F.zug(quad(-92, 8, 92, 104, 1), 12.5, 14.5), M.dx(-PI / 2)), F.zug(quad(-93, 12.5, 93, 34, 1), -106, -104), F.setze(F.zug(quad(8, 12.5, 106, 34, 1), -1, 1), M.kette(M.ort(-92, 0, 0), M.dy(PI / 2))), F.setze(F.zug(quad(8, 12.5, 106, 34, 1), -1, 1), M.kette(M.ort(92, 0, 0), M.dy(PI / 2))))),
    schild: net(F.zug(F.kreis(20, 56), 0, 2.4, {loch: [[...F.bogen(0, 3.4, 4, -52, 232, 20), [-2.6, -9], [2.6, -9]]], fase: .7})), schildN: net(F.samt(...[45, 135, 225, 315].map(a => auf(F.dreh([[0, 0], [1.9, 0], [1.4, 1.1], [0, 1.5]], {achse: 'z', n: 18}), 15.6 * cos(a * PI / 180), 15.6 * sin(a * PI / 180), 2.4)))), dunkelK: net(F.deckel(F.kreis(15, 30), .25)),
    // Rückseite
    tuer: net(F.zug(quad(-27.4, 10.6, 27.4, 62.4, 2.4), -8, 0, {fase: .9})), tuerS: net(F.zug(stern(8, 17, 9), 0, .7, {fase: .25})), tuerR: net(F.zug(F.kreis(5.4, 32), .7, 1.8, {fase: .5})), nische: net(F.zug(quad(-30, 8, 30, 65, 2), -31, -30)), haken: net(F.rohr([[0, 55, -30], [0, 55, -20], [0, 57.5, -18]], 1.1, {enden: true})),
    walzen: null, trenn: net(F.samt(...[-44, -22, 0, 22, 44].map(x => F.zug(quad(x - 1.1, 72, x + 1.1, 110, .8), -12, -.6, {fase: .3})))), marke: net(F.samt(F.zug([[-52.5, 88.5], [-47.6, 91], [-52.5, 93.5]], 0, 2.6, {fase: .3}), F.zug([[52.5, 88.5], [52.5, 93.5], [47.6, 91]], 0, 2.6, {fase: .3}))), grundH: net(F.zug(quad(-49, 71, 49, 111, 2), -38, -36)),
    // Deckel
    deckel: net(F.zug(quad(-B2 - 6, -T2 - 6, B2 + 6, T2 + 6, 5), -20, 0, {loch: [F.kreis(81, 96)], fase: 1.2})), deckelR: net(F.zug(F.kreis(84.6, 96), 0, 1.5, {loch: [F.kreis(81, 96)], fase: .5})),
    scheibe: net(F.zug(F.kreis(80.2, 96), -5, 2.6, {fase: .6})), kompass: net(F.samt(F.zug(stern(8, 58, 20, 0), 0, .7, {fase: .25}))), kompass2: net(F.zug(stern(4, 70, 14), .1, 1.2, {fase: .3})), kompassR: net(F.zug(F.kreis(74, 96), 0, .7, {loch: [F.kreis(71.5, 96)], fase: .2})), mitteK: net(F.dreh([[0, 0], [8, 0], [7, 2], [0, 3.4]], {achse: 'z', n: 40})),
    innen: net((() => { const o = [], p = (P, z, m) => o.push(...F.setze(F.zug(P, z - .6, z), m)); p(quad(-B2 + 11, 1, B2 - 11, HO, 1), -39, SEITE.vorn); p(quad(-T2 + 11, 1, T2 - 11, HO, 1), -11, SEITE.rechts); p(quad(-B2 + 11, 1, B2 - 11, HO, 1), -39, SEITE.hinten); p(quad(-T2 + 11, 1, T2 - 11, HO, 1), -11, SEITE.links); return o; })()),
    boden: net(F.setze(F.zug(quad(-B2 + 10, -T2 + 10, B2 - 10, T2 - 10, 1), 0, 1.5), M.kette(M.ort(0, 66, 0), M.dx(-PI / 2)))), abdeck: net(F.samt(F.setze(F.zug(quad(-B2 + 10, 40.5, B2 - 10, T2 - 9, 1), 0, 2), M.kette(M.ort(0, HO - 4, 0), M.dx(-PI / 2))), F.setze(F.zug(quad(-B2 + 10, -T2 + 9, B2 - 10, -40.5, 1), 0, 2), M.kette(M.ort(0, HO - 4, 0), M.dx(-PI / 2))))),
    ecke: net((() => { const L = F.rund([[0, 0], [22, 0], [22, 6], [6, 22], [0, 22]], 1.6), o = []; o.push(...F.zug(L, 0, 1.5, {fase: .5}), ...auf(F.dreh([[0, 0], [1.7, 0], [1.2, 1], [0, 1.3]], {achse: 'z', n: 16}), 6, 6, 1.5), ...auf(F.dreh([[0, 0], [1.3, 0], [.9, .8], [0, 1]], {achse: 'z', n: 14}), 17, 3.4, 1.5), ...auf(F.dreh([[0, 0], [1.3, 0], [.9, .8], [0, 1]], {achse: 'z', n: 14}), 3.4, 17, 1.5)); return o; })()),
    schar: net(F.samt(F.setze(F.walze(3, -12, 12, .5, 24), M.dy(PI / 2)), F.setze(F.zug(quad(-11, -18, 11, 0, 2), 0, 1.4, {fase: .4}), M.ein()))),
    // Teile zum Mitnehmen
    schluessel: net(F.samt(F.zug(F.kreis(9, 44), -1.4, 1.4, {loch: [F.kreis(5.4, 40)], fase: .6}).map(v => v), F.setze(F.walze(2, 9, 43, .5, 24), M.dx(PI / 2)), F.setze(F.dreh([[0, 0], [3.4, 0], [3.4, 2.4], [0, 2.4]], {n: 28}), M.ort(0, -14, 0)), F.zug([[0, -33], [8.5, -33], [8.5, -36], [5.5, -36], [5.5, -38], [8.5, -38], [8.5, -41.5], [0, -41.5]], -1.1, 1.1, {fase: .3}))),
    kurbel: net(F.samt(F.walze(5.4, 0, 5, .8, 36), F.zug(quad(-3.4, -2, 3.4, 27, 3), 1, 4.4, {fase: .8}), auf(F.walze(1.8, 4, 9, .4, 20), 0, 23))), griff: net(auf(F.dreh([[0, 8], [3.2, 8], [4.4, 13], [4.6, 20], [3.4, 24], [0, 25]], {achse: 'z', n: 32}), 0, 23)),
    stift: net(F.samt(F.walze(3.2, -8, -1, .6, 28), F.walze(5.2, -8, -6.6, .4, 32))), achse: net(F.zug(F.rund([[-2.8, -2.8], [2.8, -2.8], [2.8, 2.8], [-2.8, 2.8]], 1), -8, 4.6, {fase: .4})), rad: {},
    // Schatz: Himmelskugel
    fussH: net(F.dreh([[0, 0], [30, 0], [30, 3], [24, 6], [9, 9], [5, 14], [4, 24], [6, 28], [0, 30]], {n: 56})), kugelH: net(F.dreh(F.bogen(0, 0, 11, -90, 90, 24), {n: 44, zu: false})), sonneH: net(F.dreh(F.bogen(0, 0, 3.6, -90, 90, 12), {n: 24, zu: false})), reifH: net(F.zug(F.kreis(34, 80), -1.4, 1.4, {loch: [F.kreis(31.4, 80)], fase: .5})), reifI: net(F.zug(F.kreis(27, 72), -1.1, 1.1, {loch: [F.kreis(24.8, 72)], fase: .4})), reifK: net(F.zug(F.kreis(20, 60), -.9, .9, {loch: [F.kreis(18.2, 60)], fase: .3}))
  };
  for (const r of [10, 12, 15, 20]) { const L = r > 12 ? Array.from({length: r > 16 ? 6 : 5}, (_, i, a) => { const n = r > 16 ? 6 : 5, q = i / n * 2 * PI; return F.kreis(r * .19, 20, r * .58 * cos(q), r * .58 * sin(q)); }) : []; N.rad[r] = net(F.samt(F.zug(F.zahnrad(r, r, {kopf: 1.7, fuss: 1.9}), -6.4, -2.4, {loch: [F.kreis(3.4, 28), ...L], fase: .35}), F.zug(F.kreis(5.6, 32), -2.4, -1.2, {loch: [F.kreis(3.4, 28)], fase: .3}))); }
  { const o = [], d = []; o.push(...F.setze(F.zug(F.kreis(17, 10, 0, 0, PI / 10), -9.6, 9.6, {fase: .7, grenze: .99}), M.dy(PI / 2))); ZIFFER.forEach((z, k) => { d.push(...F.setze(F.rohr(weich(z).map(([x, y]) => [(x - .5) * 6.6, (y - .8) * 5.4, 16.3]), .72, {n: 8, enden: true}), M.dx(k * PI / 5))); }); N.walze = net(o); N.ziffern = net(d); }
  const NZ = {}; for (const k in ZEICHEN) NZ[k] = {gross: net(F.zug(ZEICHEN[k].map(p => [p[0] * 6.6, p[1] * 6.6]), -.3, .8, {fase: k === 'mond' ? 0 : .28})), klein: net(F.zug(ZEICHEN[k].map(p => [p[0] * 5.4, p[1] * 5.4]), 0, 1, {fase: k === 'mond' ? 0 : .25})), rand: net(F.zug(F.versetzt(F.richtung(ZEICHEN[k].map(p => [p[0] * 6.6, p[1] * 6.6]), 1), .9), -.3, .45))};
  // Ringe: Holz + eingelegte Messingbahnen, die nur in der richtigen Stellung durchlaufen
  const bahn = (i, r0, r1, z0, z1) => { const L = [], R = [], n = 8, w = r => LINIEN[i] + (r - 28) * .0135; for (let k = 0; k <= n; k++) { const r = r0 + (r1 - r0) * k / n, a = w(r), b = 2.1 / r; L.push([r * cos(a + b), r * sin(a + b)]); R.push([r * cos(a - b), r * sin(a - b)]); } return F.zug([...R, ...L.reverse()], z0, z1, {fase: .2}); };
  const bahnen = (r0, r1, z0, z1) => net(F.samt(...LINIEN.map((_, i) => bahn(i, r0, r1, z0, z1))));
  const NR = RINGE.map(([a, b]) => ({holz: net(F.zug(F.kreis(b - .25, 96), 2.6, 5, {loch: [F.kreis(a + .25, 96)], fase: .5})), bahn: bahnen(a + .8, b - .8, 5, 5.5)}));
  const NRR = {holz: net(F.zug(F.kreis(80.2, 96), 2.6, 5, {loch: [F.kreis(74.4, 96)], fase: .4})), bahn: bahnen(75, 79.6, 5, 5.5), kernR: net(F.zug(F.kreis(29.6, 72), 2.6, 5.4, {loch: [F.kreis(27, 72)], fase: .4})), platte: net(F.zug(F.kreis(27.4, 60), 2.6, 3)), fluegel: null};
  { const halb = [...F.bogen(0, 0, 26.6, -89.2, 89.2, 40)], b = LINIEN.map((_, i) => bahn(i, 16, 26, 2, 2.5)); const teile = s => { const o = []; for (let i = 0; i < LINIEN.length; i++) { const a = LINIEN[i] - .1; if ((cos(a) > 0) === (s > 0)) o.push(...b[i]); } return o; }; NRR.fluegel = [net(F.zug(halb, 0, 2, {fase: .35})), net(F.zug(halb.map(p => [-p[0], p[1]]), 0, 2, {fase: .35}))]; NRR.flBahn = [net(F.samt(teile(1), F.zug([[.3, 0], [7, 0], [.3, 10]], 2, 2.5), F.zug([[.3, 0], [.3, -10], [7, 0]], 2, 2.5))), net(F.samt(teile(-1), F.zug([[-.3, 0], [-.3, 10], [-7, 0]], 2, 2.5), F.zug([[-.3, 0], [-7, 0], [-.3, -10]], 2, 2.5)))]; }

  // ---------- Zustand ----------
  let P = null, Z = null, weg = [], teile = [], zeit = 0, kam = {ziel: [0, 70, 0], gier: .6, nick: .4, dist: 900, ox: 0, oy: 0}, soll = null;
  const A = {lade: 0, kipp: 0, kern: 0, tuer: 0, steck: 0, dreh: 0, deckel: 0}, sch = [0, 0, 0, 0, 0], ring = [0, 0, 0], code = [0, 0, 0, 0];
  let kurbel = 0, blink = null; const motten = Array.from({length: 46}, () => ({x: (Math.random() - .5) * 620, y: Math.random() * 300, z: (Math.random() - .5) * 620, g: 2 + Math.random() * 3, p: Math.random() * 6.28, v: .3 + Math.random() * .7}));
  function laden(plan, zustand) {
    P = plan; Z = zustand; H = HOLZ[P.holz] || HOLZ.nuss; weg = radWeg(P.raeder); kurbel = Z.kurbel || 0;
    Object.assign(A, ziele()); for (let i = 0; i < 5; i++) sch[i] = Z.sch[i]; for (let i = 0; i < 3; i++) ring[i] = Z.ring[i]; for (let i = 0; i < 4; i++) code[i] = Z.code[i];
  }
  const ziele = () => ({lade: +Z.lade, kipp: +Z.kipp, kern: +Z.kern, tuer: +Z.tuer, steck: +Z.steck, dreh: +Z.auf, deckel: +Z.auf});
  const DAUER = {lade: 1.3, kipp: 2, kern: 1.2, tuer: 1.3, steck: .6, dreh: .7, deckel: 2.2};
  const topM = () => M.kette(M.ort(0, HO, -T2 - 6), M.dx(-1.75 * sanft(klemm((A.deckel - .28) / .72, 0, 1))), M.ort(0, OBEN - HO, T2 + 6), M.dx(-PI / 2));
  const scheibeM = () => M.kette(topM(), M.ort(0, 0, -5), M.dx(PI * sanft(A.kipp)));
  const ringM = () => M.kette(scheibeM(), M.dx(PI));
  function rahmen(n) { return n === 'oben' ? topM() : SEITE[n]; }
  // Kette der Räder: wie weit kommt die Drehung?
  function kette() { const R = [12, ...Z.stifte.map(x => x || 0), 12]; let i = 0; while (i < 4 && R[i + 1] && abs(weg[i + 1].r - R[i + 1]) < .1) i++; return i; }
  function radWinkel() { const W = [kurbel], k = kette(); for (let i = 1; i < 5; i++) { const a = weg[i - 1], b = weg[i], f = Math.atan2(b.y - a.y, b.x - a.x), z0 = a.r, z1 = b.r; W.push(i <= k ? -(z0 / z1) * (W[i - 1] - f) + f + PI + PI / z1 : .1 * i); } return W; }

  function bild(dt) {
    B.groesse(); zeit += dt; const T = [], FU = []; if (!P) { B.kamera([0, 70, 0], .6, .4, 900, .5); B.zeichne({teile: [], funken: [], mitte: [0, 0, 0], radius: 300, boden: -40, ton: [1.3, .42, -.55]}, {ohneBoden: true}); return; }
    const zi = ziele(); for (const k in A) { const d = dt / DAUER[k]; A[k] = zi[k] > A[k] ? min(zi[k], A[k] + d) : max(zi[k], A[k] - d); }
    const q = 1 - Math.exp(-dt * 16); for (let i = 0; i < 5; i++) sch[i] += (Z.sch[i] - sch[i]) * q; for (let i = 0; i < 3; i++) ring[i] += (Z.ring[i] - ring[i]) * q; for (let i = 0; i < 4; i++) code[i] += (Z.code[i] - code[i]) * q; kurbel += (Z.kurbel - kurbel) * q;
    if (soll) { const k = 1 - Math.exp(-dt * 5.5); for (const n of ['gier', 'nick', 'dist', 'ox', 'oy']) kam[n] += (soll[n] - kam[n]) * k; kam.ziel = kam.ziel.map((x, i) => x + (soll.ziel[i] - x) * k); }
    const pu = blink ? .5 + .5 * sin(zeit * 6) : 0, wahl = n => blink && blink.includes(n) ? pu : 0;
    const t = (m, Mx, stoff, name, extra) => { const o = {m, M: Mx, stoff, name}; if (extra) Object.assign(o, extra); if (stoff === MESSING && !o.glut) o.glut = [.050, .032, .010]; if (name && wahl(name)) o.glut = mal([.6, .42, .14], wahl(name)); T.push(o); };
    const E = M.ein(), {vorn, rechts, hinten, links} = SEITE, a = hz('a'), b = hz('b'), hell = hz('hell'), dun = hz('dunkel');
    // Tisch und Korpus
    t(N.tisch, E, {f: lin('#4c3424'), me: 0, ra: .42, mus: 6}, null, {lauf: 1}); t(N.tischrand, E, ALT); t(N.sockel, E, dun, null, {lauf: 1}); for (const x of [-1, 1]) for (const z of [-1, 1]) t(N.fuss, M.ort(x * (B2 - 4), 0, z * (T2 - 4)), MESSING);
    t(N.vorn, vorn, a, 'vorn', {lauf: 1}); t(N.rechts, rechts, a, 'rechts', {lauf: 1}); t(N.hinten, hinten, a, 'hinten', {lauf: 1}); t(N.links, links, a, 'links', {lauf: 1}); t(N.innen, E, SAMT); t(N.boden, E, SAMT); t(N.abdeck, E, b, null, {lauf: 1});
    for (const [S, w] of [[vorn, B2], [hinten, B2], [rechts, T2], [links, T2]]) { t(N.ecke, M.kette(S, M.ort(-w + .2, .2, 0)), MESSING); t(N.ecke, M.kette(S, M.ort(w - .2, .2, 0), M.dz(PI / 2)), MESSING); t(N.ecke, M.kette(S, M.ort(w - .2, HO - .2, 0), M.dz(PI)), MESSING); t(N.ecke, M.kette(S, M.ort(-w + .2, HO - .2, 0), M.dz(-PI / 2)), MESSING); }
    // Vorne: Schieber, Lade, Schloss
    t(N.rahmenV, vorn, MESSING); t(N.grundV, vorn, dun, 'vorn', {lauf: 1}); t(N.linV, vorn, ALT);
    SX.forEach((x, i) => { t(N.schiene, M.kette(vorn, M.ort(x, 82, -5)), STAHL, 'sch' + i); const m = M.kette(vorn, M.ort(x, SY(sch[i]), 0)); t(N.knauf, m, MESSING, 'sch' + i); t(N.knaufstern, m, ELFEN, 'sch' + i); });
    const lz = 82 * sanft(A.lade), LM = M.kette(vorn, M.ort(0, 0, lz)); t(N.ladeV, LM, b, 'lade', {lauf: 1}); t(N.ladeB, LM, hell, 'lade', {lauf: 1}); for (const x of [-52, 52]) t(N.knopf, M.kette(LM, M.ort(x, 25, 0)), MESSING, 'lade');
    if (A.lade > .02) { [[20, -62], [15, -14], [10, 24]].forEach(([r, x]) => { if (!Z.hat.includes('r' + r) && !Z.stifte.includes(r)) t(N.rad[r], M.kette(LM, M.ort(x, 21.5, -52), M.dx(-PI / 2), M.dz(r)), MESSING, 'nimm:r' + r); }); if (!Z.hat.includes('kurbel') && !Z.kurbelDran) { const m = M.kette(LM, M.ort(62, 15.5, -40), M.dx(-PI / 2), M.dz(.5)); t(N.kurbel, m, STAHL, 'nimm:kurbel'); t(N.griff, m, dun, 'nimm:kurbel', {lauf: 3}); } }
    const LO = M.kette(vorn, M.ort(68, 82, 0)); t(N.schild, LO, MESSING, 'schloss'); t(N.schildN, LO, ALT, 'schloss'); t(N.dunkelK, LO, NACHT, 'schloss');
    if (Z.steck) t(N.schluessel, M.kette(LO, M.ort(0, 3.4, 62 - 44 * sanft(A.steck)), M.dz(-PI / 2 - PI / 2 * sanft(A.dreh)), M.dx(PI / 2)), MESSING, 'schloss');
    // Rechts: Zahnräder
    t(N.rahmenR, rechts, MESSING); t(N.grundR, rechts, dun, 'rechts', {lauf: 1}); const W = radWinkel();
    weg.forEach((p, i) => { const fest = i === 0 || i === 4, r = fest ? 12 : Z.stifte[i - 1], m = M.kette(rechts, M.ort(p.x, p.y, 0)), n = fest ? 'achse' + i : 'stift' + (i - 1); t(i ? N.stift : N.achse, i ? m : M.kette(m, M.dz(W[0])), STAHL, n); if (r) t(N.rad[r], M.kette(m, M.dz(W[i])), i === 4 ? {f: [.80, .36, .22], me: 1, ra: .3} : fest ? STAHL : MESSING, n); });
    if (Z.kurbelDran) { const m = M.kette(rechts, M.ort(weg[0].x, weg[0].y, 0), M.dz(W[0])); t(N.kurbel, m, STAHL, 'achse0'); t(N.griff, m, dun, 'achse0', {lauf: 3}); }
    // Links: Sternbild
    t(N.rahmenL, links, MESSING); t(N.grundL, links, {f: lin('#101d42'), me: 0, ra: .3}, 'links'); t(N.linL, links, ALT); P.sterne.forEach((l, i) => t(N.sternL, M.kette(links, M.ort(-48 + i * 24, 43 + l * 14, 0)), {f: [.95, .74, .34], me: 1, ra: .22}, 'links'));
    // Hinten: Zahlenräder und Geheimfach
    t(N.rahmenH, hinten, MESSING); t(N.grundH, hinten, NACHT); t(N.trenn, hinten, ALT); t(N.marke, hinten, MESSING); for (let i = 0; i < 4; i++) { const m = M.kette(hinten, M.ort((i - 1.5) * RADX, 91, -14.5), M.dx(-code[i] * PI / 5)); t(N.walze, m, dun, 'code' + i, {lauf: 1}); t(N.ziffern, m, MESSING, 'code' + i); }
    const TM = M.kette(hinten, M.ort(-27.4, 0, 0), M.dy(-1.95 * sanft(A.tuer)), M.ort(27.4, 0, 0)); t(N.tuer, TM, b, 'tuer', {lauf: 2}); t(N.tuerS, M.kette(TM, M.ort(0, 36.5, 0)), MESSING, 'tuer'); t(N.tuerR, M.kette(TM, M.ort(0, 36.5, 0)), ALT, 'tuer'); t(N.nische, hinten, SAMT, 'tuer');
    if (A.tuer > .02) { t(N.haken, hinten, MESSING); if (!Z.hat.includes('schluessel') && !Z.steck) t(N.schluessel, M.kette(hinten, M.ort(0, 49.5, -19), M.dz(.05 * sin(zeit * 1.6))), MESSING, 'nimm:schluessel'); }
    // Deckel mit Wendescheibe
    const D = topM(), S = scheibeM(), R = ringM(); t(N.deckel, D, b, 'oben', {lauf: 1}); t(N.deckelR, D, MESSING, 'oben'); for (const [x, y, w] of [[-1, -1, 0], [1, -1, PI / 2], [1, 1, PI], [-1, 1, -PI / 2]]) t(N.ecke, M.kette(D, M.ort(x * (B2 + 5.6), y * (T2 + 5.6), 0), M.dz(w)), MESSING); for (const x of [-60, 60]) t(N.schar, M.kette(hinten, M.ort(x, HO - 1, 4)), ALT);
    t(N.scheibe, M.kette(S, M.mass(1, 1, -1)), a, 'scheibe', {lauf: 1});
    if (A.kipp < .98) { const s = M.kette(S, M.ort(0, 0, 5)); t(N.kompass, s, hell, 'scheibe', {lauf: 2}); t(N.kompass2, s, MESSING, 'scheibe'); t(N.kompassR, s, MESSING, 'scheibe'); t(N.mitteK, M.kette(s, M.ort(0, 0, .7)), ALT, 'scheibe'); }
    if (A.kipp > .02) { t(NRR.holz, R, dun, 'oben', {lauf: 2}); t(NRR.bahn, R, MESSING, 'oben'); NR.forEach((n, i) => { const m = M.kette(R, M.dz(-ring[i] * PI / 6)); t(n.holz, m, hz(i === 1 ? 'dunkel' : 'hell'), 'ring' + i, {lauf: i === 1 ? 2 : 1}); t(n.bahn, m, MESSING, 'ring' + i); });
      t(NRR.kernR, R, MESSING, 'kern'); t(NRR.platte, R, {f: lin('#101d42'), me: 0, ra: .35}, 'kern'); const k = 2.1 * sanft(A.kern); [1, -1].forEach((s, i) => { const m = M.kette(R, M.ort(s * 26.6, 0, 3.1), M.dy(s * k), M.ort(-s * 26.6, 0, 0)); t(NRR.fluegel[i], m, hell, 'kern', {lauf: 2}); t(NRR.flBahn[i], m, MESSING, 'kern'); }); if (A.kern > .03) P.folge.forEach((z, i) => t(NZ[z].klein, M.kette(R, M.ort(-18.6 + i * 12.4, 0, 3), M.mass(.92, .92, 1)), {f: ZFARBE[z], me: 0, ra: .2}, 'kern', {glut: mal(ZFARBE[z], .35)})); }
    // eingelegte Zeichen
    for (const e of P.einlagen) { const m = M.kette(e.seite === 'oben' ? D : SEITE[e.seite], M.ort(e.x, e.y, 0), M.dz(e.w)); t(NZ[e.z].rand, m, MESSING, e.seite); t(NZ[e.z].gross, m, {f: ZFARBE[e.z], me: 0, ra: .16}, e.seite, {glut: mal(ZFARBE[e.z], .12)}); }
    // Schatz
    let blitz = null; if (A.deckel > .3) { const h = sanft(klemm((A.deckel - .4) / .6, 0, 1)), y = 68 + 34 * h, g = klemm((A.deckel - .3) * 1.6, 0, 1), K = [0, y + 58, 0]; t(N.fussH, M.ort(0, y, 0), MESSING, 'schatz'); t(N.kugelH, M.kette(M.ort(...K), M.dy(zeit * .6)), {f: lin('#1d62c4'), me: 0, ra: .2}, 'schatz', {glut: mal([.10, .32, .9], .5 * g)}); t(N.reifH, M.kette(M.ort(...K), M.dy(zeit * .35)), MESSING, 'schatz'); t(N.reifI, M.kette(M.ort(...K), M.dx(1.1), M.dy(-zeit * .5)), MESSING, 'schatz'); t(N.reifK, M.kette(M.ort(...K), M.dz(.5), M.dx(zeit * .8)), MESSING, 'schatz'); const w = zeit * .9; t(N.sonneH, M.kette(M.ort(...K), M.ort(cos(w) * 23, sin(w) * 9, sin(w) * 21)), {f: [1, .8, .3], me: 0, ra: .3}, 'schatz', {glut: [1.6, 1.0, .25]});
      blitz = {p: [0, y + 40, 0], f: mal([1.0, .72, .34], 1.3 * g)}; for (let i = 0; i < 40; i++) { const p = (zeit * .16 + i * .137) % 1, c = i * 2.4 + zeit * .3; FU.push(cos(c) * (20 + 60 * p), y + p * 190, sin(c) * (16 + 46 * p), 4.5 * (1 - p) + 2, 1 * g, .72 * g, .28 * g, (1 - p) * .9 * g); } FU.push(...K, 150, 1, .7, .3, .16 * g); }
    for (const m of motten) { const p = zeit * m.v * .22 + m.p; FU.push(m.x + sin(p) * 30, m.y + sin(p * 1.7) * 14, m.z + cos(p * .8) * 30, m.g, 1, .75, .4, .13 + .1 * sin(p * 4)); }
    T.forEach(o => { if (blitz) o.hell = .8; }); B.kamera(kam.ziel, kam.gier, kam.nick, kam.dist, .5, kam.ox, kam.oy);
    teile = T; B.zeichne({teile: T, funken: FU, mitte: [0, 60, 0], radius: 245, boden: -40, ton: [1.3, .42, -.55], hell: true, zeit, blitz}, {ox: kam.ox, oy: kam.oy, ohneBoden: true});
  }
  // Abstand so, dass w × h Millimeter ins freie Feld passen (unten steht die Leiste)
  function blick(s, frei) {
    const W = innerWidth, Hh = innerHeight, tan = Math.tan(.25), fw = (frei.r - frei.l) / W, fh = (frei.b - frei.t) / Hh, d = max(s.h / 2 / tan / fh, s.w / 2 / (tan * W / Hh) / fw);
    let g = s.gier; const jetzt = soll ? soll.gier : kam.gier; while (g - jetzt > PI) g -= 2 * PI; while (g - jetzt < -PI) g += 2 * PI;
    soll = {ziel: s.ziel.slice(), gier: g, nick: s.nick, dist: d + (s.tief || 0), ox: (frei.l + frei.r) / W - 1, oy: 1 - (frei.t + frei.b) / Hh};
  }
  function drehen(dx, dy) { if (!soll) return; soll.gier -= dx * .0065; soll.nick = klemm(soll.nick + dy * .005, .04, 1.42); }
  const sofort = () => { if (soll) { Object.assign(kam, soll); kam.ziel = soll.ziel.slice(); } };
  // Punkt auf der Ebene einer Seite unter dem Finger
  function lokal(n, x, y, tiefe = 0) {
    const S = B.S, nx = x / S.W * 2 - 1, ny = 1 - y / S.H * 2, a = (nx - kam.ox) * S.tan * S.W / S.H, b = (ny - kam.oy) * S.tan, d = S.f.map((v, i) => v + S.r[i] * a + S.u[i] * b), I = invers(rahmen(n)), o = M.punkt(I, S.auge), e = M.punkt(I, S.auge.map((v, i) => v + d[i])), r = e.map((v, i) => v - o[i]); if (abs(r[2]) < 1e-6) return null; const k = (tiefe - o[2]) / r[2]; return [o[0] + r[0] * k, o[1] + r[1] * k];
  }
  const punkt = (n, x, y, z = 0) => B.aufBild(M.punkt(rahmen(n), [x, y, z]));
  return {laden, bild, blick, drehen, sofort, lokal, punkt, treffer: (x, y) => B.treffer({teile}, x, y), blinken: n => { blink = n; }, ruhig: () => { const z = ziele(); return Object.keys(A).every(k => A[k] === z[k]); }, kette, get weg() { return weg; }, get A() { return A; }, get soll() { return soll; }, SX, SY, ZEICHEN, ZFARBE};
};
window.RaetselSzene.radWeg = radWeg;
})();
