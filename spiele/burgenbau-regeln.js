// Burgenbau: sechseckige Insel mit 37 Feldern. Plättchen anlegen, Fahnen setzen, geschlossene Burgen und Wälder zählen.
// Kante i: 0 NO, 1 O, 2 SO, 3 SW, 4 W, 5 NW. Plättchen {e: 'BBWWFF', k: Krone 0/1}. B Burg, W Wald, F Feld.
(function (W) {
'use strict';
const RAD = 3, FAHNEN = 4, DIR = [[1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1]], FELDER = [];
for (let r = -RAD; r <= RAD; r++) for (let q = -RAD; q <= RAD; q++) if (Math.abs(q + r) <= RAD) FELDER.push([q, r]);
const IDX = new Map(FELDER.map((f, i) => [f.join(), i])), NB = FELDER.map(([q, r]) => DIR.map(([a, b]) => { const i = IDX.get((q + a) + ',' + (r + b)); return i == null ? -1 : i; })), MITTE = IDX.get('0,0');
const SATZ = [['BBFFFF', 4, 0], ['BBBFFF', 4, 2], ['BBWWFF', 4, 1], ['BBBWWF', 3, 1], ['BBBBFF', 2, 1], ['BBBBBF', 1, 1], ['BBBBBB', 1, 1], ['BFFBFF', 2, 0], ['BBFBBF', 2, 1], ['WWFFFF', 3, 0], ['WWWFFF', 3, 0], ['WWWWFF', 2, 0], ['BFFWWF', 3, 0], ['BFWWWF', 2, 0], ['WWFWWF', 1, 0], ['BBWWWF', 2, 0], ['BFWFBF', 1, 0], ['WWWWWW', 1, 0], ['BFFFFF', 2, 0]];
const mische = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dreh = (e, r) => { r = ((r % 6) + 6) % 6; return e.slice(6 - r) + e.slice(0, 6 - r); };
// Gebiete eines Plättchens: Listen zusammenhängender gleicher Kanten
const GM = new Map();
function gebiete(e) { let G = GM.get(e); if (G) return G; G = []; let s = 0; while (s < 6 && e[s] === e[(s + 5) % 6]) s++; if (s === 6) G.push({a: e[0], k: [0, 1, 2, 3, 4, 5]}); else for (let i = 0; i < 6; i++) { const j = (s + i) % 6; if (i && e[j] === e[(j + 5) % 6]) G[G.length - 1].k.push(j); else G.push({a: e[j], k: [j]}); } GM.set(e, G); return G; }
function neu(n) { const S = []; SATZ.forEach(([e, z, k]) => { for (let i = 0; i < z; i++) S.push({e, k: i < k ? 1 : 0}); }); mische(S); const s = S.findIndex(p => p.e === 'BBWWFF' && !p.k), start = S.splice(s, 1)[0], F = Array(FELDER.length).fill(null); F[MITTE] = {e: start.e, k: 0}; return {n, F, fa: [], stapel: S.slice(3), markt: S.slice(0, 3), p: Array(n).fill(0), rest: Array(n).fill(FAHNEN), dran: 0, z: 0}; }
// Ganzes Gebiet ab Feld f, Kante k: Felder, offene Kanten, Kronen, Fahnen
function gebiet(Z, f, k) {
  const a = Z.F[f].e[k], G0 = gebiete(Z.F[f].e).find(g => g.k.includes(k)), da = new Set([f + ':' + G0.k[0]]), S = [[f, G0]], O = {a, felder: new Set(), offen: 0, kronen: 0, fahnen: [], id: null, teile: da}; while (S.length) { const [x, g] = S.pop(); if (!O.felder.has(x)) { O.felder.add(x); if (a === 'B' && Z.F[x].k) O.kronen++; } Z.fa.forEach((q, i) => { if (q.f === x && g.k.includes(q.k)) O.fahnen.push(i); }); for (const e of g.k) { const n = NB[x][e]; if (n < 0) continue; if (!Z.F[n]) { O.offen++; continue; } const w = (e + 3) % 6; if (Z.F[n].e[w] !== a) continue; const h = gebiete(Z.F[n].e).find(q => q.k.includes(w)), s = n + ':' + h.k[0]; if (!da.has(s)) { da.add(s); S.push([n, h]); } } } O.id = [...da].sort()[0]; return O;
}
const wert = O => { const n = O.felder.size; return O.a === 'W' ? n : O.a === 'B' ? (n === 1 ? 1 : n * 2) + O.kronen * 2 + (n >= 5 ? 5 : 0) : 0; };
const frei = Z => FELDER.map((_, i) => i).filter(i => !Z.F[i] && NB[i].some(n => n >= 0 && Z.F[n]));
const kanten = (Z, f, e) => NB[f].reduce((s, n, i) => s + (n >= 0 && Z.F[n] && Z.F[n].e[(i + 3) % 6] === e[i] ? 1 : 0), 0);
// Wo darf auf dem (schon gelegten) Plättchen f eine Fahne stehen? Liste von Kanten
const stellen = (Z, f, s) => Z.rest[s] < 1 ? [] : gebiete(Z.F[f].e).filter(g => g.a !== 'F' && !gebiet(Z, f, g.k[0]).fahnen.length).map(g => g.k[0]);
function um(Z, f) { const M = new Map(); [f, ...NB[f]].forEach(x => { if (x < 0 || !Z.F[x]) return; gebiete(Z.F[x].e).forEach(g => { if (g.a === 'F') return; const O = gebiet(Z, x, g.k[0]); M.set(O.id, O); }); }); return [...M.values()]; }
const besitzer = (Z, O) => { const c = Array(Z.n).fill(0); O.fahnen.forEach(i => c[Z.fa[i].s]++); const m = Math.max(...c); return m ? c.map((x, i) => x === m ? i : -1).filter(i => i >= 0) : []; };
// Zug: Markt m, Feld f, Drehung r, Fahne k (Kante oder null)
function zieh(Z, m, f, r, k) {
  const t = Z.markt[m], s = Z.dran; if (!t || Z.F[f] || !frei(Z).includes(f)) return null; const e = dreh(t.e, r), kn = kanten(Z, f, e); Z.F[f] = {e, k: t.k}; if (k != null) { if (!stellen(Z, f, s).some(x => gebiete(e).find(g => g.k.includes(x)).k.includes(k))) { Z.F[f] = null; return null; } Z.fa.push({s, f, k}); Z.rest[s]--; }
  Z.markt.splice(m, 1); if (Z.stapel.length) Z.markt.splice(m, 0, Z.stapel.pop()); Z.p[s] += kn; const fertig = [], weg = new Set(); um(Z, f).forEach(O => { if (O.offen || !O.fahnen.length) return; const w = wert(O), B = besitzer(Z, O); B.forEach(i => { Z.p[i] += w; }); O.fahnen.forEach(i => weg.add(i)); fertig.push({a: O.a, w, wer: B, felder: [...O.felder]}); }); weg.forEach(i => Z.rest[Z.fa[i].s]++); Z.fa = Z.fa.filter((_, i) => !weg.has(i)); Z.z++; Z.dran = (s + 1) % Z.n; return {kn, fertig, f};
}
const fertig = Z => Z.F.every(Boolean);
// ---------- Computer ----------
const PAR = {d: .9, ex: .9, fx: 1.2, ko: .6};
function schaetz(Z, s, L, zu) { let v = 0; for (const O of L) { if (!O.fahnen.length) continue; const B = besitzer(Z, O), w = wert(O), x = O.offen ? (w + Math.min(4, O.offen) * PAR.ex) * Math.pow(PAR.d, O.offen) : w; for (const b of B) v += b === s ? x : -x * zu; } return v; }
function cpu(Z, st) {
  const s = Z.dran, FR = frei(Z), rest = FELDER.length - Z.F.filter(Boolean).length, zu = st === 2 ? .8 / Math.max(1, Z.n - 1) + .15 : st === 1 ? .3 : 0, kost = Z.rest[s] > 3 ? .5 : Z.rest[s] === 3 ? 1 : Z.rest[s] === 2 ? 1.9 : 3.4, bald = Math.min(1, rest / (Z.n * 4)); let best = null;
  for (const f of FR) { const vor = schaetz(Z, s, um(Z, f), zu); Z.markt.forEach((t, m) => { const da = new Set(); for (let r = 0; r < 6; r++) { const e = dreh(t.e, r); if (da.has(e)) continue; da.add(e); Z.F[f] = {e, k: t.k}; const kn = kanten(Z, f, e), L = um(Z, f), grund = kn + schaetz(Z, s, L, zu) - vor, nimm = (v, k) => { v += Math.random() * [11, 3.6, .1][st]; if (!best || v > best.v) best = {v, m, f, r, k}; }; nimm(grund, null); for (const k of stellen(Z, f, s)) { const O = L.find(o => o.felder.has(f) && [...o.teile].some(x => x === f + ':' + gebiete(e).find(g => g.k.includes(k)).k[0])); const w = wert(O), x = O.offen ? (w + Math.min(4, O.offen) * PAR.fx) * Math.pow(PAR.d, O.offen) : w; nimm(grund + x - (O.offen ? kost * PAR.ko * bald + (rest < Z.n * 2 ? O.offen * .6 : 0) : 0), k); } Z.F[f] = null; } }); }
  return best;
}
W.Burgenbau = {RAD, FAHNEN, FELDER, NB, SATZ, neu, dreh, gebiete, gebiet, wert, frei, kanten, stellen, zieh, fertig, cpu, um, besitzer, PAR};
})(window);
