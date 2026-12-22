// Himmelsmechanik für das Sonnensystem: Orte von Sonne, Mond und Planeten, Finsternisse, Begegnungen, Jahreszeiten.
// Planeten: Bahnelemente des JPL (1800–2050), Mond: Hauptglieder nach Meeus. Zeiten in Tagen seit 1.1.2000 12:00 UT.
(function () {
'use strict';
const R = Math.PI / 180, AE = 149597870.7, RE = 6378.137; // km
const tage = ms => ms / 864e5 - 10957.5, ms = d => (d + 10957.5) * 864e5;
const norm = w => ((w % 360) + 360) % 360, pm = w => { w = norm(w); return w > 180 ? w - 360 : w; };
// Erdrotation gegen Atomzeit (ΔT in Sekunden): Espenak & Meeus, ab 2005 gemessene Werte, danach langsam steigend
function deltaT(d) {
  const y = 2000 + d / 365.25;
  if (y < 1860) { const u = (y - 1820) / 100; return -20 + 32 * u * u; }
  if (y < 1900) { const t = y - 1860; return 7.62 + .5737 * t - .251754 * t * t + .01680668 * t ** 3 - .0004473624 * t ** 4 + t ** 5 / 233174; }
  if (y < 1920) { const t = y - 1900; return -2.79 + 1.494119 * t - .0598939 * t * t + .0061966 * t ** 3 - .000197 * t ** 4; }
  if (y < 1941) { const t = y - 1920; return 21.2 + .84493 * t - .0761 * t * t + .0020936 * t ** 3; }
  if (y < 1961) { const t = y - 1950; return 29.07 + .407 * t - t * t / 233 + t ** 3 / 2547; }
  if (y < 1986) { const t = y - 1975; return 45.45 + 1.067 * t - t * t / 260 - t ** 3 / 718; }
  if (y < 2005) { const t = y - 2000; return 63.86 + .3345 * t - .060374 * t * t + .0017275 * t ** 3 + .000651814 * t ** 4 + .00002373599 * t ** 5; }
  const M = [[2005, 64.69], [2010, 66.07], [2015, 67.64], [2020, 69.36], [2025, 69.2]];
  if (y < 2025) { let i = 0; while (M[i + 1][0] < y) i++; const [a, b] = M[i], [c, e] = M[i + 1]; return b + (e - b) * (y - a) / (c - a); }
  return 69.2 + .25 * (y - 2025);
}
const DT = d => deltaT(d) / 86400;

// a, e, i, L, Perihel, Knoten + Änderung pro Jahrhundert
const EL = {
  merkur: [[.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593], [3.7e-7, 1.906e-5, -.00594749, 149472.67411175, .16047689, -.12534081]],
  venus: [[.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255], [3.9e-6, -4.107e-5, -.0007889, 58517.81538729, .00268329, -.27769418]],
  erde: [[1.00000261, .01671123, -1.531e-5, 100.46457166, 102.93768193, 0], [5.62e-6, -4.392e-5, -.01294668, 35999.37244981, .32327364, 0]],
  mars: [[1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [1.847e-5, 7.882e-5, -.00813131, 19140.30268499, .44441088, -.29257343]],
  jupiter: [[5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-1.1607e-4, -1.3253e-4, -.00183714, 3034.74612775, .21252668, .20469106]],
  saturn: [[9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-.0012506, -5.0991e-4, .00193609, 1222.49362201, -.41897216, -.28867794]],
  uranus: [[19.18916464, .04725744, .77263783, 313.23810451, 170.9542763, 74.01692503], [-.00196176, -4.397e-5, -.00242939, 428.48202785, .40805281, .04240589]],
  neptun: [[30.06992276, .00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574], [2.6291e-4, 5.105e-5, 3.5372e-4, 218.45945325, -.32241464, -.00508664]]
};
const NAMEN = Object.keys(EL);
function elemente(p, d) { const T = (d + DT(d)) / 36525, [a, b] = EL[p]; return a.map((v, i) => v + b[i] * T); }
function ausElementen([a, e, i, L, w, O], E) {
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), o = (w - O) * R; i *= R; O *= R;
  const co = Math.cos(o), so = Math.sin(o), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
  return [(co * cO - so * sO * ci) * x + (-so * cO - co * sO * ci) * y, (co * sO + so * cO * ci) * x + (-so * sO + co * cO * ci) * y, so * si * x + co * si * y];
}
function kepler(M, e) { M = pm(M / R) * R; let E = e > .8 ? Math.PI * Math.sign(M || 1) : M + e * Math.sin(M); for (let n = 0; n < 30; n++) { const f = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= f; if (Math.abs(f) < 1e-9) break; } return E; }
// Ort um die Sonne (Ekliptik J2000, AE)
function planet(p, d, ohneMond) {
  const el = elemente(p, d), q = ausElementen(el, kepler((el[3] - el[4]) * R, el[1]));
  if (p === 'erde' && !ohneMond) { const m = mond(d); return [0, 1, 2].map(i => q[i] - m.v[i] / AE / 82.3); }
  return q;
}
// Anteil des Umlaufs (exzentrische Anomalie 0..1), für die Leuchtspur auf der Bahn
function phase(p, d) { const el = elemente(p, d); return norm(kepler((el[3] - el[4]) * R, el[1]) / R) / 360; }
function bahn(p, d, n) { const el = elemente(p, d), r = []; for (let i = 0; i <= n; i++) r.push(ausElementen(el, i / n * 2 * Math.PI)); return r; }

// ---------- Mond ----------
const LR = [[0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968], [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743], [0, 1, 1, 0, -30383, 104755],
  [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0], [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831], [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403], [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0],
  [2, -1, -2, 0, 2390, 10056], [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884], [0, 1, 2, 0, -2120, 5751], [0, 2, 0, 0, -2069, 0]];
const BB = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822],
  [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794], [0, 0, 0, 3, -1749],
  [0, 1, -1, 1, -1565], [1, 0, 0, 1, -1491], [0, 1, 1, 1, -1475], [0, 1, 1, -1, -1410], [0, 1, 0, -1, -1344], [1, 0, 0, -1, -1335], [0, 0, 3, 1, 1107], [4, 0, 0, -1, 1021]];
// Mond von der Erde aus: Länge (J2000) und Breite in Grad, Abstand in km, Vektor in km
function mond(d) {
  const T = (d + DT(d)) / 36525, E1 = 1 - .002516 * T;
  const L = 218.3164477 + 481267.88123421 * T - .0015786 * T * T, D = (297.8501921 + 445267.1114034 * T - .0018819 * T * T) * R, M = (357.5291092 + 35999.0502909 * T) * R,
    Q = (134.9633964 + 477198.8675055 * T + .0087414 * T * T) * R, F = (93.272095 + 483202.0175233 * T - .0036539 * T * T) * R;
  let l = 0, r = 0, b = 0;
  for (const t of LR) { const w = t[0] * D + t[1] * M + t[2] * Q + t[3] * F, e = t[1] ? (Math.abs(t[1]) === 2 ? E1 * E1 : E1) : 1; l += t[4] * e * Math.sin(w); r += t[5] * e * Math.cos(w); }
  for (const t of BB) { const w = t[0] * D + t[1] * M + t[2] * Q + t[3] * F; b += t[4] * (t[1] ? E1 : 1) * Math.sin(w); }
  const A1 = (119.75 + 131.849 * T) * R, A2 = (53.09 + 479264.29 * T) * R, A3 = (313.45 + 481266.484 * T) * R, Lr = L * R;
  l += 3958 * Math.sin(A1) + 1962 * Math.sin(Lr - F) + 318 * Math.sin(A2);
  b += -2235 * Math.sin(Lr) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) + 127 * Math.sin(Lr - Q) - 115 * Math.sin(Lr + Q);
  const datum = norm(L + l / 1e6), lon = norm(datum - 1.39697 * T), lat = b / 1e6, dist = 385000.56 + r / 1000;
  const cb = Math.cos(lat * R);
  return {lon, datum, lat, dist, v: [dist * cb * Math.cos(lon * R), dist * cb * Math.sin(lon * R), dist * Math.sin(lat * R)]};
}

// ---------- Von der Erde aus ----------
const len = v => Math.hypot(v[0], v[1], v[2]), minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const winkel = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len(a) / len(b)))) / R;
const laenge = v => norm(Math.atan2(v[1], v[0]) / R), breite = v => Math.asin(v[2] / len(v)) / R;
function geo(p, d, erde) { // Richtung von der Erde, mit Lichtlaufzeit
  const e = erde || planet('erde', d);
  if (p === 'sonne') return [-e[0], -e[1], -e[2]];
  if (p === 'mond') return mond(d).v.map(x => x / AE);
  let v = minus(planet(p, d), e); v = minus(planet(p, d - len(v) * .0057755), e); return v;
}
// Abstand von der Sonne am Himmel, + = östlich (abends), − = westlich (morgens)
function elongation(p, d, erde) { const e = erde || planet('erde', d), v = geo(p, d, e), s = [-e[0], -e[1], -e[2]]; return winkel(v, s) * (pm(laenge(v) - laenge(s)) >= 0 ? 1 : -1); }

// Sternbilder entlang der Ekliptik (Länge J2000, ab wo)
const BILDER = [[29, 'Widder'], [53.5, 'Stier'], [90.2, 'Zwillinge'], [118.1, 'Krebs'], [138.2, 'Löwe'], [174.1, 'Jungfrau'], [217.8, 'Waage'], [241.1, 'Skorpion'], [247.7, 'Schlangenträger'], [266.3, 'Schütze'], [299.7, 'Steinbock'], [327.9, 'Wassermann'], [351.6, 'Fische']];
function sternbild(lon) { lon = norm(lon); let n = 'Fische'; for (const [w, s] of BILDER) if (lon >= w) n = s; return n; }

// ---------- Drehachsen (IAU): Pol in Rektaszension/Deklination, Nullmeridian W0 + W1·d ----------
const ACHSE = {sonne: [286.13, 63.87, 84.176, 14.1844], merkur: [281.01, 61.4155, 329.5988, 6.1385108], venus: [272.76, 67.16, 160.2, -1.4813688], erde: [0, 90, 190.147, 360.9856235], mars: [317.68143, 52.8865, 176.63, 350.89198226],
  jupiter: [268.0566, 64.4953, 284.95, 870.536], saturn: [40.589, 83.537, 38.9, 810.7939024], uranus: [257.311, -15.175, 203.81, -501.1600928], neptun: [299.36, 43.46, 249.978, 541.1397757]};
const EPS = 23.4392911 * R, ce = Math.cos(EPS), se = Math.sin(EPS);
const eklip = v => [v[0], v[1] * ce + v[2] * se, -v[1] * se + v[2] * ce], aequat = v => [v[0], v[1] * ce - v[2] * se, v[1] * se + v[2] * ce];
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function pol(p) { const [ra, de] = ACHSE[p]; return eklip([Math.cos(de * R) * Math.cos(ra * R), Math.cos(de * R) * Math.sin(ra * R), Math.sin(de * R)]); }
// drei Achsen des Körpers (x = Nullmeridian, y, z = Pol) in Ekliptik-Koordinaten
function achsen(p, d) {
  if (p === 'mond') { const m = mond(d).v, x = m.map(v => -v / len(m)), z0 = [0, 0, 1], y = kreuz(z0, x), ly = len(y), yy = y.map(v => v / ly); return [x, yy, kreuz(x, yy)]; }
  const [ra, , w0, w1] = ACHSE[p], z = pol(p), q = eklip([-Math.sin(ra * R), Math.cos(ra * R), 0]), k = kreuz(z, q), w = norm(w0 + w1 * d) * R, c = Math.cos(w), s = Math.sin(w);
  const x = q.map((v, i) => v * c + k[i] * s); return [x, kreuz(z, x), z];
}

// ---------- Himmel über der Schweiz ----------
const ORT = {lat: 47, lon: 8};
const sternzeit = d => norm(280.46061837 + 360.98564736629 * d);
function hoehe(v, d, ort = ORT) { // v in Ekliptik → Höhe und Himmelsrichtung (0 = Nord, 90 = Ost)
  const q = aequat(v), ra = Math.atan2(q[1], q[0]) / R, de = Math.asin(q[2] / len(q)), H = (sternzeit(d) + ort.lon - ra) * R, la = ort.lat * R;
  const h = Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H));
  return {h: h / R, az: norm(Math.atan2(-Math.cos(de) * Math.sin(H), Math.sin(de) * Math.cos(la) - Math.cos(de) * Math.cos(H) * Math.sin(la)) / R)};
}
const RICHTUNG = ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'];
const richtung = az => RICHTUNG[Math.round(az / 45) % 8];
// Mittag vor der Nacht, um die es geht: bis Sonnenaufgang läuft noch die alte Nacht, danach zählt die nächste
function mittagVor(d) { const z = new Date(ms(d)), e = planet('erde', d, true), nochNacht = z.getHours() < 12 && hoehe([-e[0], -e[1], -e[2]], d).h < -.8; return tage(new Date(z.getFullYear(), z.getMonth(), z.getDate() - (nochNacht ? 1 : 0), 12).getTime()); }
// Kommende Nacht (von Mittag zu Mittag): wann steht p mindestens 8° hoch am dunklen Himmel? Beim Mond zählen Aufgang und Untergang
function nacht(p, d) {
  const d0 = mittagVor(d), hell = p === 'venus' || p === 'mond' ? -3 : p === 'jupiter' ? -5 : -7;
  let von = null, bis = null, best = null;
  for (let i = 0; i <= 288; i++) {
    const t = d0 + i / 288, e = planet('erde', t, true), s = hoehe([-e[0], -e[1], -e[2]], t).h, q = s < hell ? hoehe(geo(p, t, e), t) : null;
    if (q && q.h > (p === 'mond' ? .13 : p === 'merkur' ? 5 : 8)) { if (von == null) von = t; bis = t; if (!best || q.h > best.h) best = {h: q.h, az: q.az, t}; } else if (von != null) break;
  }
  return von == null || bis - von < 1 / 72 ? null : {von, bis, h: best.h, az: best.az};
}
function mondphase(d) { const m = mond(d), e = planet('erde', d, true), w = norm(m.lon - laenge([-e[0], -e[1], -e[2]])); return {w, hell: (1 - Math.cos(w * R)) / 2, zu: w < 180, dist: m.dist}; }

// ---------- Suche nach Zeitpunkten ----------
function nullstelle(f, a, b) { let fa = f(a); for (let i = 0; i < 42; i++) { const m = (a + b) / 2, fm = f(m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }
function minimum(f, a, b) { const g = .618034; let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d); for (let i = 0; i < 40; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); } } return (a + b) / 2; }

// Sonnenfinsternis nahe Neumond d: Schattenachse gegen Erdmitte (in Erdradien)
const RS = 696000 / RE, RM = .2725;
function schatten(d) {
  const e = planet('erde', d), S = e.map(x => -x * AE / RE), m = mond(d).v.map(x => x / RE), ax = minus(m, S), l = len(ax), n = ax.map(x => x / l), k = -dot(m, n);
  const c = m.map((x, i) => x + n[i] * k); // Punkt der Achse, der der Erdmitte am nächsten liegt
  const g = len(c), zz = g < 1 ? Math.sqrt(1 - g * g) : 0, kern = t => RM - t * (RS - RM) / l;
  return {gamma: g, nord: c[2] >= 0, c, n, kern: kern(k), kernOben: kern(k - zz), halb: RM + k * (RS + RM) / l};
}
// Wie viel der Sonnenscheibe ist an einem Ort bedeckt?
function bedeckung(d, ort = ORT) {
  const w = (sternzeit(d) + ort.lon) * R, la = ort.lat * R, o = eklip([Math.cos(la) * Math.cos(w), Math.cos(la) * Math.sin(w), Math.sin(la)]);
  const e = planet('erde', d), S = minus(e.map(x => -x * AE / RE), o), m = minus(mond(d).v.map(x => x / RE), o), a = winkel(S, m) * R, rs = Math.asin(RS / len(S)), rm = Math.asin(RM / len(m));
  if (dot(S, o) < 0 || a >= rs + rm) return 0;
  if (a <= Math.abs(rs - rm)) return rm >= rs ? 1 : rm * rm / rs / rs;
  const x = (a * a + rs * rs - rm * rm) / 2 / a, y = a - x;
  return (rs * rs * Math.acos(x / rs) - x * Math.sqrt(rs * rs - x * x) + rm * rm * Math.acos(y / rm) - y * Math.sqrt(rm * rm - y * y)) / (Math.PI * rs * rs);
}
function schweiz(d) { let b = 0, t = d; for (let i = -54; i <= 54; i++) { const x = d + i / 432, v = bedeckung(x); if (v > b) { b = v; t = x; } } return {b, t}; }
// Mondfinsternis nahe Vollmond d: Mondmitte gegen Achse des Erdschattens
function erdschatten(d) {
  const e = planet('erde', d), l = len(e) * AE / RE, n = e.map(x => x / len(e)), m = mond(d).v.map(x => x / RE), k = dot(m, n), c = m.map((x, i) => x - n[i] * k);
  return {ab: len(c), c, n, kern: 1.0128 - k * (RS - 1) / l, halb: 1.0128 + k * (RS + 1) / l};
}

// ---------- Kalender ----------
const HELLE = ['merkur', 'venus', 'mars', 'jupiter', 'saturn'];
// Liste besonderer Stellungen zwischen a und b (Tage): {d, art, ...Angaben}
function ereignisse(a, b) {
  const r = [], N = Math.ceil(b - a), X = [];
  for (let i = -1; i <= N + 1; i++) {
    const d = a + i, e = planet('erde', d), o = {d, e, g: {}, el: {}, s: laenge([-e[0], -e[1], -e[2]]), m: mond(d)};
    for (const p of HELLE) { o.g[p] = minus(planet(p, d), e); o.el[p] = winkel(o.g[p], e.map(x => -x)) * (pm(laenge(o.g[p]) - o.s) >= 0 ? 1 : -1); }
    X.push(o);
  }
  const drin = d => d >= a && d < b;
  const sonneDatum = d => { const e = planet('erde', d); return norm(laenge([-e[0], -e[1], -e[2]]) + 1.39697 * d / 36525 - .0057); };
  for (let i = 1; i < X.length - 1; i++) {
    const v = X[i - 1], x = X[i], n = X[i + 1];
    // Jahreszeiten
    for (let q = 0; q < 4; q++) { const f = d => pm(sonneDatum(d) - q * 90); if (f(x.d) < 0 && f(n.d) >= 0 && Math.abs(f(x.d)) < 2) { const d = nullstelle(f, x.d, n.d); if (drin(d)) r.push({d, art: 'jahreszeit', q}); } }
    // Erde am nächsten / am weitesten
    const ab = d => len(planet('erde', d)), lv = len(v.e), lx = len(x.e), ln = len(n.e);
    if (lx < lv && lx <= ln && lx < .99) { const d = minimum(ab, v.d, n.d); if (drin(d)) r.push({d, art: 'sonnennah', ae: ab(d)}); }
    if (lx > lv && lx >= ln && lx > 1.01) { const d = minimum(t => -ab(t), v.d, n.d); if (drin(d)) r.push({d, art: 'sonnenfern', ae: ab(d)}); }
    // Opposition
    for (const p of ['mars', 'jupiter', 'saturn']) { const f = d => pm(laenge(geo(p, d)) - laenge(geo('sonne', d)) - 180), q0 = pm(laenge(x.g[p]) - x.s - 180), q1 = pm(laenge(n.g[p]) - n.s - 180); if (q0 > 0 && q1 <= 0 && q0 < 5) { const d = nullstelle(f, x.d, n.d); if (drin(d)) r.push({d, art: 'opposition', p, ae: len(geo(p, d))}); } }
    // Venus: grösster Abstand zur Sonne
    const ev = Math.abs(v.el.venus), ex = Math.abs(x.el.venus), en = Math.abs(n.el.venus);
    if (ex > ev && ex >= en && ex > 44) { const d = minimum(t => -Math.abs(elongation('venus', t)), v.d, n.d); if (drin(d)) r.push({d, art: 'venus', w: elongation('venus', d)}); }
    // Begegnungen
    for (let j = 0; j < 5; j++) for (let k = j + 1; k < 5; k++) {
      const p = HELLE[j], q = HELLE[k], w = o => winkel(o.g[p], o.g[q]), wx = w(x);
      if (wx < 2 && wx < w(v) && wx <= w(n)) { const f = t => winkel(geo(p, t), geo(q, t)), d = minimum(f, v.d, n.d), g = f(d), el = elongation(q, d); if (g < (p === 'jupiter' ? 1.4 : 1) && Math.abs(el) > 14 && drin(d)) r.push({d, art: 'begegnung', p, q, w: g, el}); }
    }
    // Neumond und Vollmond
    const ph = o => norm(o.m.lon - o.s), a0 = ph(x), a1 = ph(n);
    if (a0 > 300 && a1 < 60) {
      const t = nullstelle(d => pm(mond(d).lon - laenge(geo('sonne', d))), x.d, n.d), d = minimum(u => schatten(u).gamma, t - .12, t + .12), s = schatten(d);
      if (s.gamma < 1 + s.halb && drin(d)) { const typ = s.gamma < .997 ? (s.kern > 0 ? 'total' : s.kernOben > 0 ? 'hybrid' : 'ring') : 'teil', ch = schweiz(d); if (typ !== 'teil' || ch.b > .02) r.push({d, art: 'sonnenfinsternis', typ, gamma: s.gamma, ch: ch.b, chZeit: ch.t}); }
    }
    if (a0 < 180 && a1 >= 180) {
      const t = nullstelle(d => norm(mond(d).lon - laenge(geo('sonne', d))) - 180, x.d, n.d), d = minimum(u => erdschatten(u).ab, t - .12, t + .12), s = erdschatten(d);
      if (drin(t)) r.push({d: t, art: 'vollmond', km: mond(t).dist});
      if (s.ab - RM < s.kern && drin(d)) r.push({d, art: 'mondfinsternis', typ: s.ab + RM < s.kern ? 'total' : 'teil', teil: Math.min(1, (s.kern + RM - s.ab) / 2 / RM), hoch: hoehe(mond(d).v, d).h});
    }
  }
  // grösster Vollmond jedes Jahres
  const jahr = {}; r.filter(x => x.art === 'vollmond').forEach(x => { const j = new Date(ms(x.d)).getFullYear(); if (!jahr[j] || x.km < jahr[j].km) jahr[j] = x; });
  // alle fünf hellen Planeten beisammen bzw. gleichzeitig am Abend- oder Morgenhimmel
  const bogen = o => { const w = HELLE.map(p => laenge(o.g[p])).sort((p, q) => p - q); let l = w[0] + 360 - w[4]; for (let i = 1; i < 5; i++) l = Math.max(l, w[i] - w[i - 1]); return 360 - l; };
  let lauf = null;
  const zu = () => { if (lauf && lauf.n >= 6) r.push({d: lauf.best.d, art: 'parade', abend: lauf.s > 0, von: lauf.von, bis: lauf.bis, bogen: lauf.b}); lauf = null; };
  for (const o of X) {
    const el = HELLE.map(p => o.el[p]), s = el.every(x => x > 13) ? 1 : el.every(x => x < -13) ? -1 : 0, bb = bogen(o);
    if (!s || (lauf && lauf.s !== s)) zu();
    if (s && drin(o.d)) { if (!lauf) lauf = {s, n: 0, von: o.d, b: 999}; lauf.n++; lauf.bis = o.d; if (bb < lauf.b) { lauf.b = bb; lauf.best = o; } }
  }
  zu();
  return r.filter(x => x.art !== 'vollmond').concat(Object.values(jahr).map(x => Object.assign(x, {art: 'supermond'}))).sort((x, y) => x.d - y.d);
}

window.Himmel = {deltaT, tage, ms, NAMEN, HELLE, AE, RE, planet, phase, bahn, elemente, ausElementen, kepler, mond, geo, elongation, laenge, breite, winkel, sternbild, BILDER, achsen, pol, hoehe, richtung, nacht, mittagVor, mondphase, schatten, bedeckung, schweiz, erdschatten, ereignisse, eklip, aequat, norm, pm, len, ACHSE};
})();
