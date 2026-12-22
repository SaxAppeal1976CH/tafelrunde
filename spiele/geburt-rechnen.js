// Geburtstag: genaue Weltzeit, Sternzeichen, Aszendent, Häuser, Aspekte, Zahlen, chinesisches Jahr, Maya-Tag.
// Baut auf himmel-rechnen.js auf. d = Tage seit 1.1.2000 12:00 Weltzeit.
(function () {
'use strict';
const H = window.Himmel, R = Math.PI / 180, {norm, pm} = H;
const FOLGE = ['sonne', 'mond', 'merkur', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptun', 'pluto'];

// ---------- Uhrzeit am Ort → Weltzeit (mit Sommerzeit von damals) ----------
const FMT = {};
function versatz(zone, ms) { // Minuten vor Weltzeit
  const f = FMT[zone] || (FMT[zone] = new Intl.DateTimeFormat('en-US', {timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'}));
  const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = +x.value;
  return (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
function utVon(j, m, t, h, mi, zone) { const g = Date.UTC(j, m, t, h, mi); let u = g - versatz(zone, g) * 6e4; u = g - versatz(zone, u) * 6e4; return u; }
// Sommerzeit: weiter vor als zur anderen Jahreszeit
function sommerzeit(zone, ms) { const j = new Date(ms).getUTCFullYear(), a = versatz(zone, Date.UTC(j, 0, 5)), b = versatz(zone, Date.UTC(j, 6, 5)), v = versatz(zone, ms); return v > Math.min(a, b) && v - Math.min(a, b) >= 30; }

// ---------- Längen im Tierkreis (Frühlingspunkt des Datums) ----------
const PLUTO = [[39.48211675, .2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684], [-3.1596e-4, 5.17e-5, 4.818e-5, 145.20780515, -.04062942, -.01183482]];
function pluto(d) { const T = d / 36525, el = PLUTO[0].map((v, i) => v + PLUTO[1][i] * T); return H.ausElementen(el, H.kepler((el[3] - el[4]) * R, el[1])); }
// Genaue Bahnen aus JPL Horizons (bahnen-daten.js): Jupiter bis Pluto, Chiron, Asteroiden, Kuipergürtel.
// Elemente vom nächsten Zeitpunkt der Tabelle, dann Kepler-Bewegung bis zum gesuchten Moment.
const BD = {};
function bd(n) {
  if (n in BD) return BD[n]; const x = window.BahnDaten && window.BahnDaten[n];
  return BD[n] = x ? {t0: x[0], s: x[1], z: x[2].split('|').map(r => r.split(',').map(Number))} : null;
}
function bahnVek(n, d) {
  const b = bd(n); if (!b) return null; const t = d + H.deltaT(d) / 86400, k = Math.max(0, Math.min(b.z.length - 1, Math.round((t - b.t0) / b.s)));
  const [a, e, i, O, w, M0, nn] = b.z[k], E = H.kepler((M0 + nn * (t - b.t0 - k * b.s)) * R, e);
  const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), r = a * (1 - e * Math.cos(E)), u = w * R + nu, o = O * R, ii = i * R;
  return [r * (Math.cos(o) * Math.cos(u) - Math.sin(o) * Math.sin(u) * Math.cos(ii)), r * (Math.sin(o) * Math.cos(u) + Math.cos(o) * Math.sin(u) * Math.cos(ii)), r * Math.sin(u) * Math.sin(ii)];
}
function geoP(p, d) {
  if (bd(p)) { const e = H.planet('erde', d), f = t => bahnVek(p, t).map((x, i) => x - e[i]), v = f(d); return f(d - H.len(v) * .0057755); }
  if (p !== 'pluto') return H.geo(p, d);
  const e = H.planet('erde', d), f = t => pluto(t).map((x, i) => x - e[i]), v = f(d); return f(d - H.len(v) * .0057755);
}
// Mondknoten (wahrer, Meeus Kap. 47) und Lilith (mittlerer Mondapogäum), bezogen auf den Frühlingspunkt des Datums
function mondGrund(d) {
  const T = (d + H.deltaT(d) / 86400) / 36525;
  return {T, om: 125.04452 - 1934.136261 * T + .0020708 * T * T + T * T * T / 450000, D: 297.8501921 + 445267.1114034 * T - .0018819 * T * T, M: 357.5291092 + 35999.0502909 * T, Mm: 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F: 93.272095 + 483202.0175233 * T - .0036539 * T * T};
}
// Knoten-Tabelle (NASA JPL): Abweichung des wahren (oskulierenden) Knotens von der Meeus-Formel, 1 Tag Schritt
let KT = null;
function knotenTab(t) {
  if (KT === null) { KT = false; const k = window.KnotenDaten; if (k) { const s = atob(k[1]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); KT = {t0: k[0], v: new Int16Array(b.buffer)}; } }
  if (!KT) return 0; const x = t - KT.t0, i = Math.floor(x), f = x - i, v = KT.v; if (i < 1 || i + 2 >= v.length) return 0;
  return (-f * (f - 1) * (f - 2) / 6 * v[i - 1] + (f + 1) * (f - 1) * (f - 2) / 2 * v[i] - (f + 1) * f * (f - 2) / 2 * v[i + 1] + (f + 1) * f * (f - 1) / 6 * v[i + 2]) / 3600;
}
function knoten(d) { const {T, om, D, M, Mm, F} = mondGrund(d); return norm(om - 1.4979 * Math.sin(2 * (D - F) * R) - .15 * Math.sin(M * R) - .1226 * Math.sin(2 * D * R) + .1176 * Math.sin(2 * F * R) - .0801 * Math.sin(2 * (Mm - F) * R) + knotenTab(T * 36525) + nutation(d).psi); }
// Lilith: mittleres Mondapogäum, liegt in der Mondbahn (5,145° geneigt) und wird auf die Ekliptik gelegt
function lilith(d) { const {T, om} = mondGrund(d), a = 83.3532465 + 4069.0137287 * T - .01032 * T * T - T * T * T / 80053 + T ** 4 / 18999000 + 180, u = (a - om) * R, i = 5.1453964 * R;
  return norm(om + Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u)) / R + nutation(d).psi); }
// Fixsterne und galaktische Punkte: Ort J2000 (Rektaszension in Stunden, Deklination in Grad) → Länge im Tierkreis des Datums
const EPS0 = 23.4392911 * R;
function eklLaenge(ra, de) { const a = ra * 15 * R, b = de * R; return norm(Math.atan2(Math.sin(a) * Math.cos(EPS0) + Math.tan(b) * Math.sin(EPS0), Math.cos(a)) / R); }
// Ekliptik J2000 → Ekliptik des Datums (strenge Präzession, Meeus 21.5), Grad
function eklPraez(l0, b0, T) {
  const eta = (47.0029 * T - .03302 * T * T + .00006 * T ** 3) / 3600 * R, Pi = (174.876384 - (869.8089 * T + .03536 * T * T) / 3600) * R, p = (5029.0966 * T + 1.11113 * T * T - .000006 * T ** 3) / 3600 * R, l = l0 * R, b = b0 * R;
  const A = Math.cos(eta) * Math.cos(b) * Math.sin(Pi - l) - Math.sin(eta) * Math.sin(b), B = Math.cos(b) * Math.cos(Pi - l), C = Math.cos(eta) * Math.sin(b) + Math.sin(eta) * Math.cos(b) * Math.sin(Pi - l);
  return [norm((p + Pi - Math.atan2(A, B)) / R), Math.asin(C) / R];
}
// Fixstern am Datum: Eigenbewegung, Präzession, Nutation und Aberration → scheinbare Länge und Breite
function sternOrt(s, d) {
  const T = (d + H.deltaT(d) / 86400) / 36525, y = T * 100, de = s.de + (s.pd || 0) * y / 3.6e6, ra = s.ra * 15 + (s.pr || 0) * y / 3.6e6 / Math.cos(s.de * R), a = ra * R, b = de * R;
  const l0 = Math.atan2(Math.sin(a) * Math.cos(EPS0) + Math.tan(b) * Math.sin(EPS0), Math.cos(a)) / R, b0 = Math.asin(Math.sin(b) * Math.cos(EPS0) - Math.cos(b) * Math.sin(EPS0) * Math.sin(a)) / R;
  const [l, bb] = eklPraez(l0, b0, T), ls = laenge('sonne', d), k = 20.49552 / 3600, pi = (102.93735 + 1.71946 * T) * R, cb = Math.cos(bb * R);
  return [norm(l + nutation(d).psi + (-k * Math.cos((ls - l) * R) + .016708634 * k * Math.cos(pi - l * R)) / cb), bb];
}
const sternLaenge = (s, d) => sternOrt(s, d)[0];
const prae = d => 1.39697 * d / 36525;
// Nutation (Schwanken der Erdachse, Meeus Kap. 22, kurze Form) in Grad
function nutation(d) {
  const T = d / 36525, O = (125.04452 - 1934.136261 * T) * R, S2 = 2 * (280.4665 + 36000.7698 * T) * R, M2 = 2 * (218.3165 + 481267.8813 * T) * R;
  return {psi: (-17.2 * Math.sin(O) - 1.32 * Math.sin(S2) - .23 * Math.sin(M2) + .21 * Math.sin(2 * O)) / 3600, eps: (9.2 * Math.cos(O) + .57 * Math.cos(S2) + .1 * Math.cos(M2) - .09 * Math.cos(2 * O)) / 3600};
}
// Scheinbare Länge: Frühlingspunkt des Datums, Nutation, Lichtlaufzeit und Aberration (Bewegung der Erde)
function laenge(p, d) {
  const n = nutation(d).psi;
  if (p === 'mond') return norm(H.mond(d).datum + n);
  const v = geoP(p, d), l = H.laenge(v) + prae(d);
  if (p === 'sonne') return norm(l - .0057 + n);
  const e = H.planet('erde', d), ls = H.laenge([-e[0], -e[1], -e[2]]) + prae(d), b = Math.asin(v[2] / H.len(v));
  return norm(l + n - .0056932 * Math.cos((ls - l) * R) / Math.cos(b));
}
const schiefe = d => (23.4392911 - .0130042 * d / 36525) * R;
const sternzeit = (d, lon) => norm(280.46061837 + 360.98564736629 * d + lon);

// ---------- Aszendent, Himmelsmitte, Häuser ----------
function achsen(d, ort) {
  const n = nutation(d), e = schiefe(d) + n.eps * R, q = norm(sternzeit(d, ort.lon) + n.psi * Math.cos(e)), th = q * R, la = ort.lat * R;
  const mc = norm(Math.atan2(Math.sin(th), Math.cos(th) * Math.cos(e)) / R);
  let asc = norm(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(la) * Math.sin(e))) / R);
  // Der Aszendent liegt immer auf der Ostseite, also in den 180 Grad nach der Himmelsmitte
  if (norm(asc - mc) > 180) asc = norm(asc + 180);
  return {asc, mc, q, e};
}
// Aufgehender Punkt der Ekliptik für eine beliebige Sternzeit (Grad) am gleichen Ort
function ascBei(q, e, la) {
  const th = q * R, mc = norm(Math.atan2(Math.sin(th), Math.cos(th) * Math.cos(e)) / R);
  let a = norm(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(la) * Math.sin(e))) / R);
  return norm(a - mc) > 180 ? norm(a + 180) : a;
}
// Häuser nach Koch (Geburtsorthäuser): Der Tagbogen des MC-Grads wird in drei gleiche Zeiten geteilt.
// Spitze 11 und 12 = was 2/3 bzw. 1/3 dieses Bogens vor der Geburt aufging, Spitze 2 und 3 = was 1/3 bzw. 2/3 danach aufgeht.
function koch(d, ort) {
  const {asc, mc, q, e} = achsen(d, ort), la = ort.lat * R, c = new Array(12);
  const x = Math.tan(la) * Math.tan(Math.asin(Math.sin(mc * R) * Math.sin(e)));
  if (Math.abs(x) >= 1) { for (let i = 0; i < 12; i++) c[i] = norm(asc + i * 30); return {spitzen: c, gleich: true, asc, mc, system: 'koch'}; }
  const tag = 90 + Math.asin(x) / R; // halber Tagbogen des MC-Grads
  [c[0], c[1], c[2], c[9], c[10], c[11]] = [asc, ascBei(q + tag / 3, e, la), ascBei(q + 2 * tag / 3, e, la), mc, ascBei(q - 2 * tag / 3, e, la), ascBei(q - tag / 3, e, la)];
  for (const i of [0, 1, 2]) { c[i + 6] = norm(c[i] + 180); c[i + 3] = norm(c[(i + 9) % 12] + 180); }
  return {spitzen: c, gleich: false, asc, mc, system: 'koch', tag};
}
function haeuser(d, ort, art) { // Koch (Standard) oder Placidus; nahe den Polen gleich grosse Häuser
  if (art !== 'placidus') return koch(d, ort);
  const {asc, mc, q, e} = achsen(d, ort), tl = Math.tan(ort.lat * R), c = new Array(12); let gleich = false;
  const spitze = (unten, anteil) => { // anteil des Tag- bzw. Nachtbogens ab Himmelsmitte bzw. ab der Tiefe
    let ra = unten ? q + 180 - anteil * 90 : q + anteil * 90;
    for (let i = 0; i < 60; i++) { const x = tl * Math.sin(ra * R) * Math.tan(e); if (Math.abs(x) >= 1) { gleich = true; return 0; } const ad = Math.asin(x) / R, n = unten ? q + 180 - anteil * (90 - ad) : q + anteil * (90 + ad); if (Math.abs(n - ra) < 1e-7) { ra = n; break; } ra = n; }
    return norm(Math.atan2(Math.sin(ra * R), Math.cos(ra * R) * Math.cos(e)) / R);
  };
  const c11 = spitze(false, 1 / 3), c12 = spitze(false, 2 / 3), c2 = spitze(true, 2 / 3), c3 = spitze(true, 1 / 3);
  if (gleich) for (let i = 0; i < 12; i++) c[i] = norm(asc + i * 30);
  else { [c[0], c[1], c[2], c[9], c[10], c[11]] = [asc, c2, c3, mc, c11, c12]; for (const i of [0, 1, 2]) { c[i + 6] = norm(c[i] + 180); c[i + 3] = norm(c[(i + 9) % 12] + 180); } }
  return {spitzen: c, gleich, asc, mc, system: 'placidus'};
}
const hausVon = (l, c) => { for (let i = 0; i < 12; i++) if (norm(l - c[i]) < norm(c[(i + 1) % 12] - c[i])) return i + 1; return 1; };

const zeichen = l => Math.floor(norm(l) / 30) % 12, grad = l => norm(l) % 30;
const gradText = l => { let m = Math.floor(grad(l) * 60 + 1e-6); return `${Math.floor(m / 60)}°\u202F${String(m % 60).padStart(2, '0')}′`; };

// ---------- weitere Punkte: Mondknoten, Lilith, Chiron, Asteroiden, Zwergplaneten ----------
const PUNKTE = ['knoten', 'lilith', 'chiron', 'ceres', 'pallas', 'juno', 'vesta', 'eris', 'sedna', 'haumea', 'makemake', 'gonggong', 'quaoar', 'orcus', 'varuna', 'ixion', 'huya', 'salacia', 'chaos'];
const punktLaenge = (p, d) => p === 'knoten' ? knoten(d) : p === 'lilith' ? lilith(d) : laenge(p, d);

// ---------- Aspekte ----------
const ASPEKTE = [['konjunktion', 0, 8], ['sextil', 60, 5], ['quadrat', 90, 7], ['trigon', 120, 7], ['opposition', 180, 8]];
function aspekte(P) {
  const r = []; for (let i = 0; i < P.length; i++) for (let k = i + 1; k < P.length; k++) { const w = Math.abs(pm(P[i].l - P[k].l)); for (const [art, g, o] of ASPEKTE) { const ab = Math.abs(w - g), licht = i < 2 || k < 2 ? 1 : 0; if (ab <= o + licht) { r.push({a: P[i].p, b: P[k].p, art, ab}); break; } } }
  return r.sort((x, y) => x.ab - y.ab);
}

// ---------- Zeichenwechsel am Geburtstag (wenn die Uhrzeit fehlt) ----------
function wechsel(p, a, b) { const za = zeichen(laenge(p, a)), zb = zeichen(laenge(p, b)); if (za === zb) return null; let x = a, y = b; for (let i = 0; i < 30; i++) { const m = (x + y) / 2; if (zeichen(laenge(p, m)) === za) x = m; else y = m; } return {d: y, von: za, nach: zb}; }

// ---------- Sonne: Aufgang und Untergang am Tag (d0 = Mitternacht am Ort) ----------
function sonnenlauf(d0, ort, std = 24) {
  const h = t => { const e = H.planet('erde', t, true); return H.hoehe([-e[0], -e[1], -e[2]], t, ort).h + .833; }; let auf = null, unter = null, v = h(d0);
  for (let i = 1; i <= std * 12; i++) { const t = d0 + i / 288, n = h(t); if ((v < 0) !== (n < 0)) { let x = t - 1 / 288, y = t; for (let k = 0; k < 20; k++) { const m = (x + y) / 2; if ((h(m) < 0) === (v < 0)) x = m; else y = m; } if (n >= 0) auf = auf || y; else unter = unter || y; } v = n; }
  return {auf, unter, hell: h(d0 + .5) > 0};
}

// ---------- Zahlen ----------
const quer = n => String(n).split('').reduce((a, x) => a + +x, 0);
function verdichte(n, meister = true) { while (n > 9 && !(meister && [11, 22, 33].includes(n))) n = quer(n); return n; }
const lebenszahl = (t, m, j) => verdichte(quer(t) + quer(m + 1) + quer(j));
const lebensweg = (t, m, j) => { const z = (String(t) + String(m + 1) + String(j)).split(''), s = z.reduce((a, x) => a + +x, 0); let n = s, w = `${z.join(' + ')} = ${s}`; while (n > 9 && ![11, 22, 33].includes(n)) { const q = String(n).split(''); n = quer(n); w += `, ${q.join(' + ')} = ${n}`; } return w; };
const jahreszahl = (t, m, j) => verdichte(quer(t) + quer(m + 1) + quer(j), false);
function namenszahl(name) { const s = name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[^a-z]/g, ''); if (!s) return null; let n = 0; for (const c of s) n += (c.charCodeAt(0) - 97) % 9 + 1; return verdichte(n); }

// ---------- Chinesisches Jahr (Mondkalender, Zeit von Peking) ----------
const tagP = d => Math.floor(d + 10957.5 + 8 / 24), sonne = d => laenge('sonne', d);
const null0 = (f, a, b) => { let fa = f(a); for (let i = 0; i < 40; i++) { const m = (a + b) / 2, fm = f(m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
const wende = j => { const g = (Date.UTC(j, 11, 21, 18) / 864e5) - 10957.5; return null0(d => pm(sonne(d) - 270), g - 4, g + 4); };
const neumond = nah => { const el = d => pm(H.mond(d).datum - sonne(d)); let d = nah - el(nah) / 12.1907; for (let i = 0; i < 6; i++) d -= el(d) / 12.1907; return d; };
function vorigerNeumond(d) { let n = neumond(d); if (tagP(n) > tagP(d)) n = neumond(n - 29.53); else { const x = neumond(n + 29.53); if (tagP(x) <= tagP(d)) n = x; } return n; }
const NJ = {};
function neujahr(j) { // Tag des chinesischen Neujahrs im Jahr j als [Monat 0–11, Tag]
  if (NJ[j]) return NJ[j]; const w0 = wende(j - 1), w1 = wende(j), a = vorigerNeumond(w0), b = vorigerNeumond(w1), M = [a]; while (tagP(M[M.length - 1]) < tagP(b) - 5) M.push(neumond(M[M.length - 1] + 29.53));
  const schalt = M.length - 1 === 13, glied = i => { const x = Math.floor(sonne(tagP(M[i]) - 10957.5 - 8 / 24) / 30), y = Math.floor(sonne(tagP(M[i + 1]) - 10957.5 - 8 / 24) / 30); return x !== y; };
  let nr = 11, i = 0, weg = !schalt; while (true) { i++; if (!weg && !glied(i)) { weg = true; continue; } nr++; if (nr === 13) break; }
  const t = new Date(tagP(M[i]) * 864e5); return NJ[j] = [t.getUTCMonth(), t.getUTCDate()];
}
function china(j, m, t) { const [nm, nt] = neujahr(j), y = m < nm || (m === nm && t < nt) ? j - 1 : j, s = ((y - 4) % 10 + 10) % 10; return {jahr: y, tier: ((y - 4) % 12 + 12) % 12, element: Math.floor(s / 2), yang: s % 2 === 0, neujahr: neujahr(j)}; }

// ---------- Maya ----------
function maya(j, m, t) { const n = Math.round(Date.UTC(j, m, t) / 864e5) + 2440588 - 584283; let r = n; const lang = [144000, 7200, 360, 20, 1].map(x => { const q = Math.floor(r / x); r -= q * x; return q; }); return {zahl: (n + 3) % 13 + 1, tag: (n + 19) % 20, lang}; }

// ---------- alles zusammen ----------
// e: {t, m (0–11), j, h, mi, zeit: Uhrzeit bekannt?, ort: {lat, lon, zone, name}}
function rechne(e) {
  const std = e.zeit ? e.h : 12, mi = e.zeit ? e.mi : 0, ms = utVon(e.j, e.m, e.t, std, mi, e.ort.zone), d = H.tage(ms), a = H.tage(utVon(e.j, e.m, e.t, 0, 0, e.ort.zone)), b = H.tage(utVon(e.j, e.m, e.t + 1, 0, 0, e.ort.zone));
  const P = FOLGE.map(p => { const l = laenge(p, d), v = geoP(p, d), o = H.hoehe(v, d, e.ort); return {p, l, z: zeichen(l), rueck: p !== 'sonne' && p !== 'mond' && pm(laenge(p, d + .25) - laenge(p, d - .25)) < 0, hoch: o.h, az: o.az, bild: H.sternbild(H.laenge(v)), ae: H.len(v)}; });
  const r = {e, ms, d, P, sommer: sommerzeit(e.ort.zone, ms), aspekte: aspekte(P), mond: H.mondphase(d), sonne: sonnenlauf(a, e.ort, Math.round((b - a) * 24)), leben: lebenszahl(e.t, e.m, e.j), weg: lebensweg(e.t, e.m, e.j), tagzahl: verdichte(e.t), name: e.name ? namenszahl(e.name) : null, china: china(e.j, e.m, e.t), maya: maya(e.j, e.m, e.t)};
  if (e.zeit) { Object.assign(r, haeuser(d, e.ort)); P.forEach(x => { x.haus = hausVon(x.l, r.spitzen); }); r.az = zeichen(r.asc); r.mz = zeichen(r.mc); }
  else { r.wechsel = {}; for (const p of ['sonne', 'mond']) r.wechsel[p] = wechsel(p, a, b - 1e-6); r.aspekte = r.aspekte.filter(x => x.a !== 'mond' && x.b !== 'mond'); }
  r.X = PUNKTE.filter(p => p === 'knoten' || p === 'lilith' || bd(p)).map(p => { const l = punktLaenge(p, d), x = {p, l, z: zeichen(l), rueck: p !== 'lilith' && pm(punktLaenge(p, d + .25) - punktLaenge(p, d - .25)) < 0}; if (r.spitzen) x.haus = hausVon(l, r.spitzen); return x; });
  const FX = window.GeburtWissen && window.GeburtWissen.FIXSTERN;
  if (FX) { r.sterne = FX.map(([n, ra, de, pr, pd, , gal], i) => { const l = sternLaenge({ra, de, pr, pd}, d); return {i, n, l, z: zeichen(l), gal: !!gal}; });
    const mit = P.filter(x => e.zeit || x.p !== 'mond').map(x => [x.p, x.l]); if (e.zeit) mit.push(['AC', r.asc], ['MC', r.mc]);
    r.fix = []; for (const s of r.sterne) for (const [p, l] of mit) { const ab = Math.abs(pm(s.l - l)); if (ab <= 1.5) r.fix.push({s: s.i, p, ab}); } r.fix.sort((a, b) => a.ab - b.ab); }
  r.element = [0, 0, 0, 0]; P.forEach(x => { r.element[x.z % 4]++; }); if (e.zeit) r.element[r.az % 4]++;
  return r;
}
const uhr = (ms, zone) => new Intl.DateTimeFormat('de-CH', {timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date(ms));

window.Geburt = {sternOrt, eklPraez, FOLGE, PUNKTE, punktLaenge, knotenTab, rechne, utVon, versatz, sommerzeit, laenge, nutation, geoP, bahnVek, knoten, lilith, eklLaenge, sternLaenge, prae, achsen, haeuser, ascBei, zeichen, grad, gradText, lebenszahl, jahreszahl, namenszahl, verdichte, neujahr, china, maya, uhr, sonnenlauf};
})();
