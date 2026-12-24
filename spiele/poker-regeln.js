// Texas Hold’em mit Spielgeld: Blätter bewerten, Einsatzrunden mit Nebentöpfen, Computergegner. Karte 0–51: Farbe = id / 13, Rang 2–14.
(function (W) {
'use strict';
const zuf = n => { const a = new Uint32Array(1); (W.crypto || W.msCrypto).getRandomValues(a); return a[0] % n; };
const mische = a => { for (let i = a.length - 1; i > 0; i--) { const j = zuf(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const K = Array.from({length: 52}, (_, id) => ({id, s: Math.floor(id / 13), r: 2 + id % 13}));
const NAMEN = ['Höchste Karte', 'Paar', 'Zwei Paare', 'Drilling', 'Strasse', 'Flush', 'Full House', 'Vierling', 'Straight Flush'];
const strasse = m => { for (let h = 14; h >= 6; h--) { let ok = true; for (let k = 0; k < 5 && ok; k++) ok = !!(m & (1 << (h - k))); if (ok) return h; } return (m & 0x403c) === 0x403c ? 5 : (m & (1 << 14)) && [2, 3, 4, 5].every(x => m & (1 << x)) ? 5 : 0; };
// Wert von 5–7 Karten; grösser = besser
function wert(ids) {
  const z = new Uint8Array(15), f = [0, 0, 0, 0], fn = [0, 0, 0, 0]; let m = 0; for (const id of ids) { const r = 2 + id % 13, s = (id / 13) | 0; z[r]++; m |= 1 << r; f[s] |= 1 << r; fn[s]++; }
  const w = (c, ...k) => { let x = c; for (let i = 0; i < 5; i++) x = x * 15 + (k[i] || 0); return x; }, fl = fn.findIndex(n => n >= 5); if (fl >= 0) { const h = strasse(f[fl]); if (h) return w(8, h); }
  const v = [], d = [], p = [], e = []; for (let r = 14; r > 1; r--) (z[r] === 4 ? v : z[r] === 3 ? d : z[r] === 2 ? p : z[r] ? e : []).push(r);
  const hoch = (aus, n) => { const o = []; for (let r = 14; r > 1 && o.length < n; r--) if (z[r] && !aus.includes(r)) o.push(r); return o; };
  if (v.length) return w(7, v[0], ...hoch([v[0]], 1)); if (d.length && (d.length > 1 || p.length)) return w(6, d[0], Math.max(d[1] || 0, p[0] || 0)); if (fl >= 0) { const o = []; for (let r = 14; r > 1 && o.length < 5; r--) if (f[fl] & (1 << r)) o.push(r); return w(5, ...o); }
  const st = strasse(m); if (st) return w(4, st); if (d.length) return w(3, d[0], ...hoch(d, 2)); if (p.length > 1) return w(2, p[0], p[1], ...hoch([p[0], p[1]], 1)); if (p.length) return w(1, p[0], ...hoch(p, 3)); return w(0, ...hoch([], 5));
}
const art = w => Math.floor(w / 759375), name = w => { const a = art(w); return a === 8 && Math.floor(w / 50625) % 15 === 14 ? 'Royal Flush' : NAMEN[a]; };
// Die fünf Karten, die zählen
function beste(ids) { let b = -1, k = null; const n = ids.length; if (n <= 5) return ids.slice(); for (let i = 0; i < n; i++) for (let j = n === 7 ? i + 1 : n; j < (n === 7 ? n : n + 1); j++) { const h = ids.filter((_, q) => q !== i && q !== j), w = wert(h); if (w > b) { b = w; k = h; } } return k; }
function neu(n, chips) { return {n, chips: Array(n).fill(chips), dealer: zuf(n), nr: 0, hand: [], brett: [], st: [], einsatz: [], total: [], raus: [], zug: [], dran: -1, phase: 0, hoch: 0, minR: 0, bb: 0}; }
const lebt = Z => Z.chips.map((_, i) => i).filter(i => !Z.raus[i]);
const naechster = (Z, i, ok) => { for (let k = 1; k <= Z.n; k++) { const j = (i + k) % Z.n; if (ok(j)) return j; } return -1; };
const setze = (Z, i, b) => { b = Math.min(b, Z.chips[i]); Z.chips[i] -= b; Z.einsatz[i] += b; Z.total[i] += b; return b; };
function geben(Z, bb) {
  const st = mische(K.map(c => c.id)); Z.nr++; Z.bb = bb; Z.raus = Z.chips.map(c => c <= 0); const drin = i => !Z.raus[i]; Z.dealer = naechster(Z, Z.dealer, drin); Z.brett = []; Z.phase = 0; Z.einsatz = Z.chips.map(() => 0); Z.total = Z.chips.map(() => 0); Z.zug = Z.chips.map(() => ''); Z.hand = Z.chips.map((_, i) => drin(i) ? [st.pop(), st.pop()] : []); Z.st = st;
  const zwei = lebt(Z).length === 2, sb = zwei ? Z.dealer : naechster(Z, Z.dealer, drin), b = naechster(Z, sb, drin); setze(Z, sb, bb / 2); setze(Z, b, bb); Z.zug[sb] = 'klein ' + Z.einsatz[sb]; Z.zug[b] = 'gross ' + Z.einsatz[b]; Z.hoch = bb; Z.minR = bb; Z.offen = lebt(Z).filter(i => Z.chips[i] > 0); Z.dran = naechster(Z, b, i => Z.offen.includes(i)); return pruefen(Z);
}
const kann = (Z, i = Z.dran) => { const call = Math.min(Z.chips[i], Math.max(0, Z.hoch - Z.einsatz[i])), max = Z.chips[i] + Z.einsatz[i], andere = lebt(Z).some(j => j !== i && Z.chips[j] > 0); return {call, max, min: Math.min(max, Z.hoch + Z.minR), heben: max > Z.hoch && andere}; };
const topf = Z => Z.total.reduce((a, b) => a + b, 0);
// Zug: 'pass' | 'mit' | 'heben' (betrag = neuer Gesamteinsatz dieser Runde). Rückgabe: 'dran' | 'karten' | 'zeigen' | 'allein'
function tun(Z, a, betrag) {
  const i = Z.dran, k = kann(Z, i); Z.offen = Z.offen.filter(x => x !== i);
  if (a === 'pass') { Z.raus[i] = true; Z.zug[i] = 'passt'; } else if (a === 'heben' && k.heben) { const alt = Z.hoch, b = Math.max(k.min, Math.min(k.max, Math.round(betrag))); setze(Z, i, b - Z.einsatz[i]); if (Z.einsatz[i] > alt) { if (Z.einsatz[i] - alt >= Z.minR) Z.minR = Z.einsatz[i] - alt; Z.hoch = Z.einsatz[i]; Z.offen = lebt(Z).filter(j => j !== i && Z.chips[j] > 0); } Z.zug[i] = Z.chips[i] ? (alt ? 'erhöht auf ' : 'setzt ') + Z.einsatz[i] : 'alles! ' + Z.einsatz[i]; }
  else { setze(Z, i, k.call); Z.zug[i] = k.call ? (Z.chips[i] ? 'geht mit' : 'alles! ' + Z.einsatz[i]) : 'schiebt'; } return pruefen(Z, i);
}
function pruefen(Z, i) {
  const L = lebt(Z); if (L.length === 1) { Z.dran = -1; return 'allein'; } Z.offen = Z.offen.filter(j => !Z.raus[j]); if (Z.offen.length === 1 && L.filter(j => Z.chips[j] > 0).length === 1 && Z.einsatz[Z.offen[0]] >= Z.hoch) Z.offen = [];
  if (Z.offen.length) { if (i != null) Z.dran = naechster(Z, i, j => Z.offen.includes(j)); return 'dran'; } Z.dran = -1; return Z.phase === 3 ? 'zeigen' : 'karten';
}
// nächste Karten aufdecken und neue Einsatzrunde
function auf(Z) {
  Z.phase++; for (let q = Z.phase === 1 ? 3 : 1; q > 0; q--) Z.brett.push(Z.st.pop()); Z.einsatz = Z.chips.map(() => 0); Z.hoch = 0; Z.minR = Z.bb; Z.zug = Z.zug.map((z, i) => Z.raus[i] ? z : Z.chips[i] ? '' : 'alles!'); const M = lebt(Z).filter(i => Z.chips[i] > 0); Z.offen = M.length > 1 ? M : []; if (!Z.offen.length) return Z.phase === 3 ? 'zeigen' : 'karten'; Z.dran = naechster(Z, Z.dealer, i => Z.offen.includes(i)); return 'dran';
}
// Abrechnung mit Nebentöpfen: [{i, betrag}], Überschuss geht zurück
function zahlen(Z) {
  const L = lebt(Z), w = Z.hand.map((h, i) => L.includes(i) ? (L.length > 1 ? wert(h.concat(Z.brett)) : 1) : -1), T = Z.total.slice(), g = Z.chips.map(() => 0); let haupt = null;
  while (T.some(x => x > 0)) { const st = Math.min(...T.filter(x => x > 0)); let p = 0; const mit = []; T.forEach((x, i) => { if (x > 0) { p += st; T[i] -= st; if (L.includes(i)) mit.push(i); } }); const kand = mit.length ? mit : L, m = Math.max(...kand.map(i => w[i])), S = kand.filter(i => w[i] === m); if (!haupt) haupt = S; let rest = p; S.forEach(i => { const a = Math.floor(p / S.length); g[i] += a; rest -= a; }); for (let i = Z.dealer; rest > 0; rest--) { i = naechster(Z, i, j => S.includes(j)); g[i]++; } }
  g.forEach((x, i) => { Z.chips[i] += x; }); return {gewinn: g, sieger: haupt, wert: w, name: L.length > 1 ? name(Math.max(...w)) : null};
}
// Gewinnchance durch Ausprobieren
function chance(hand, brett, gegner, n = 160) { const weg = new Set([...hand, ...brett]), R = K.map(c => c.id).filter(id => !weg.has(id)); let g = 0; for (let q = 0; q < n; q++) { const a = R.slice(), zieh = () => { const j = Math.floor(Math.random() * a.length), x = a[j]; a[j] = a[a.length - 1]; a.pop(); return x; }, b = brett.slice(); while (b.length < 5) b.push(zieh()); const ich = wert(hand.concat(b)); let gut = 1; for (let k = 0; k < gegner; k++) { const w = wert([zieh(), zieh(), ...b]); if (w > ich) { gut = 0; break; } if (w === ich) gut = .5; } g += gut; } return g / n; }
function cpu(Z, stufe) {
  const i = Z.dran, k = kann(Z, i), G = lebt(Z).length - 1, c = chance(Z.hand[i], Z.brett, Math.min(G, stufe === 0 ? 1 : 3), stufe === 0 ? 40 : 180), p = topf(Z), fair = 1 / (Math.min(G, 3) + 1), q = k.call / (p + k.call || 1), z = Math.random(), rund = x => Math.max(k.min, Math.round(x / 10) * 10);
  if (stufe === 0) { if (k.call && c < .34 && z < .6 && k.call > Z.bb) return ['pass']; if (k.heben && c > .74 && z < .35) return ['heben', rund(Z.hoch + Z.bb * 2)]; return k.call > Z.chips[i] * .5 && c < .55 ? ['pass'] : ['mit']; }
  const druck = k.call > Z.chips[i] * .35 ? (stufe === 2 ? .13 : .1) : stufe === 2 && k.call > Z.bb ? .04 : 0, bluff = stufe === 2 && z < (Z.phase ? .07 : .02) && k.call <= Z.bb && G < 3;
  if (k.heben && (c > fair * 1.55 + .06 && z < .78 || bluff)) { const g = bluff ? .55 : c > .8 ? .85 : .6; let b = Z.hoch + Math.max(Z.minR, p * g); if (b > k.max * .7 && (c > .7 || Z.chips[i] < Z.bb * 5)) b = k.max; if (b <= k.max * .7 || c > .7 || Z.chips[i] < Z.bb * 5) return ['heben', rund(b)]; }
  if (!k.call) return ['mit']; return c > q + druck + .05 ? ['mit'] : ['pass'];
}
W.PokerR = {K, wert, name, art, beste, neu, geben, kann, topf, tun, auf, zahlen, lebt, cpu, chance};
})(window);
