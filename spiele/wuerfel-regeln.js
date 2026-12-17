// Fünf Würfel: Regeln, Punkte und Computerspieler. Ohne Oberfläche, damit es sich auch allein prüfen lässt.
(function () {
'use strict';
const KAT = [
  {id: 'k1', n: 'Einer', f: 1, o: true, h: 'nur Einer'},
  {id: 'k2', n: 'Zweier', f: 2, o: true, h: 'nur Zweier'},
  {id: 'k3', n: 'Dreier', f: 3, o: true, h: 'nur Dreier'},
  {id: 'k4', n: 'Vierer', f: 4, o: true, h: 'nur Vierer'},
  {id: 'k5', n: 'Fünfer', f: 5, o: true, h: 'nur Fünfer'},
  {id: 'k6', n: 'Sechser', f: 6, o: true, h: 'nur Sechser'},
  {id: 'dp', n: 'Dreierpasch', h: '3 gleiche · Summe'},
  {id: 'vp', n: 'Viererpasch', h: '4 gleiche · Summe'},
  {id: 'fh', n: 'Full House', h: '3 + 2 · 25'},
  {id: 'ks', n: 'Kleine Strasse', h: '4 in Folge · 30'},
  {id: 'gs', n: 'Grosse Strasse', h: '5 in Folge · 40'},
  {id: 'fg', n: 'Fünf Gleiche', h: '50'},
  {id: 'ch', n: 'Chance', h: 'Summe'}
];
const KI = {};
for (const k of KAT) KI[k.id] = k;

function zaehl(d) { const c = [0, 0, 0, 0, 0, 0, 0]; for (const x of d) c[x]++; return c; }
function augen(c) { let s = 0; for (let f = 1; f <= 6; f++) s += f * c[f]; return s; }
function maxC(c) { let m = 0; for (let f = 1; f <= 6; f++) if (c[f] > m) m = c[f]; return m; }
const hat = (c, a, b) => { for (let f = a; f <= b; f++) if (!c[f]) return false; return true; };

// Punkte einer Zeile. Joker: Fünf Gleiche zählen als Full House und Strassen, sobald «Fünf Gleiche» schon eingetragen ist.
function punkteC(id, c, karte) {
  const m = maxC(c), joker = m === 5 && !!karte && karte.fg != null;
  switch (id) {
    case 'k1': case 'k2': case 'k3': case 'k4': case 'k5': case 'k6': { const f = +id[1]; return f * c[f]; }
    case 'dp': return m >= 3 ? augen(c) : 0;
    case 'vp': return m >= 4 ? augen(c) : 0;
    case 'fh': return joker || (c.indexOf(3) > 0 && c.indexOf(2) > 0) ? 25 : 0;
    case 'ks': return joker || hat(c, 1, 4) || hat(c, 2, 5) || hat(c, 3, 6) ? 30 : 0;
    case 'gs': return joker || hat(c, 1, 5) || hat(c, 2, 6) ? 40 : 0;
    case 'fg': return m === 5 ? 50 : 0;
    case 'ch': return augen(c);
  }
  return 0;
}
const punkte = (id, d, karte) => punkteC(id, zaehl(d), karte);

function neueKarte() { const k = {extra: 0}; for (const x of KAT) k[x.id] = null; return k; }
// Neue Karte nach dem Eintrag; weitere Fünf Gleiche geben +50, wenn dort schon 50 stehen
function eintragen(k, id, d) {
  const n = Object.assign({}, k), c = zaehl(d);
  if (maxC(c) === 5 && k.fg === 50) n.extra = (k.extra || 0) + 1;
  n[id] = punkteC(id, c, k);
  return n;
}
function summen(k) {
  let oben = 0, unten = 0;
  for (const x of KAT) if (k[x.id] != null) { if (x.o) oben += k[x.id]; else unten += k[x.id]; }
  const bonus = oben >= 63 ? 35 : 0, extra = (k.extra || 0) * 50;
  return {oben, bonus, unten, extra, total: oben + bonus + unten + extra};
}
const offen = k => KAT.filter(x => k[x.id] == null);
const voll = k => KAT.every(x => k[x.id] != null);

// ---------- Rechner: alle Würfel-Mengen vorab (Zählung pro Augenzahl als Schlüssel) ----------
const keyC = c => c[1] + c[2] * 6 + c[3] * 36 + c[4] * 216 + c[5] * 1296 + c[6] * 7776;
const FAK = [1, 1, 2, 6, 24, 120];
const MS = [];
for (let n = 0; n <= 5; n++) {
  const out = [], c = [0, 0, 0, 0, 0, 0, 0];
  const rec = (f, left) => {
    if (f === 6) {
      c[6] = left; let m = FAK[n];
      for (let i = 1; i <= 6; i++) m /= FAK[c[i]];
      out.push({c: c.slice(), k: keyC(c), n, p: m / Math.pow(6, n)}); return;
    }
    for (let x = 0; x <= left; x++) { c[f] = x; rec(f + 1, left - x); }
  };
  rec(1, n); MS.push(out);
}
const ALLE = [].concat(...MS);
const SUBS = new Map();
for (const d of MS[5]) {
  const subs = [], s = [0, 0, 0, 0, 0, 0, 0];
  const rec = f => { if (f === 7) { subs.push(keyC(s)); return; } for (let x = 0; x <= d.c[f]; x++) { s[f] = x; rec(f + 1); } };
  rec(1); SUBS.set(d.k, subs);
}
// Erwarteter Wert einer Zeile bei gutem Spiel: was man aufgibt, wenn man sie jetzt füllt
const BASE = {k1: 2.1, k2: 5.3, k3: 8.6, k4: 12.2, k5: 15.7, k6: 19.2, dp: 21.7, vp: 13.1, fh: 22.6, ks: 29.5, gs: 32.7, fg: 16.9, ch: 22};

function tabelle(k) {
  const s = summen(k), frei = offen(k), bonusOffen = s.oben < 63 && frei.some(x => x.o);
  const F = new Float64Array(46656), BEST = new Array(46656);
  for (const d of MS[5]) {
    let bv = -1e9, bid = null;
    for (const x of frei) {
      const p = punkteC(x.id, d.c, k);
      let v = p - BASE[x.id];
      if (x.o && bonusOffen) { v += .6 * (p - 3 * x.f); if (s.oben + p >= 63) v += 20; }
      if (v > bv) { bv = v; bid = x.id; }
    }
    F[d.k] = bv + (maxC(d.c) === 5 && k.fg === 50 ? 50 : 0); BEST[d.k] = bid;
  }
  const V1 = new Float64Array(46656);
  for (const K of ALLE) { let v = 0; for (const o of MS[5 - K.n]) v += o.p * F[K.k + o.k]; V1[K.k] = v; }
  const W = new Float64Array(46656);
  for (const d of MS[5]) { let m = -1e9; for (const sk of SUBS.get(d.k)) if (V1[sk] > m) m = V1[sk]; W[d.k] = m; }
  const V2 = new Float64Array(46656);
  for (const K of ALLE) { let v = 0; for (const o of MS[5 - K.n]) v += o.p * W[K.k + o.k]; V2[K.k] = v; }
  return {F, BEST, V1, V2};
}
function besteHaltung(d, V) {
  const c = zaehl(d), s = [0, 0, 0, 0, 0, 0, 0];
  let best = null, bv = -1e9, bn = -1;
  const rec = (f, n) => {
    if (f === 7) {
      const v = V[keyC(s)];
      if (v > bv + 1e-9 || (Math.abs(v - bv) <= 1e-9 && n > bn)) { bv = v; best = s.slice(); bn = n; }
      return;
    }
    for (let x = 0; x <= c[f]; x++) { s[f] = x; rec(f + 1, n + x); }
  };
  rec(1, 0);
  return {c: best, n: bn, v: bv};
}
function indizesFuer(d, c) { const need = c.slice(), out = []; d.forEach((x, i) => { if (need[x] > 0) { need[x]--; out.push(i); } }); return out; }

// Computerzug: {halten: [Indizes]} = diese behalten und weiterwürfeln, oder {kat: id} = eintragen
// Stufe 0 Glückspilz (aus dem Bauch), 1 Würfler (ein Wurf voraus), 2 Würfelkönig (rechnet alles durch)
function zug(d, wurf, k, stufe, rnd) {
  rnd = rnd || Math.random;
  const c = zaehl(d);
  if (stufe === 0) {
    const roh = () => {
      let b = null, bv = -1e9;
      for (const x of offen(k)) { const p = punkteC(x.id, c, k), v = p + rnd() * 6 - (p ? 0 : BASE[x.id] * .4) + (x.o && p >= 3 * x.f ? 6 : 0); if (v > bv) { bv = v; b = x.id; } }
      return b;
    };
    if (wurf >= 3 || maxC(c) === 5) return {kat: roh()};
    const st = (k.gs == null && (hat(c, 1, 5) || hat(c, 2, 6))) || (k.fh == null && c.indexOf(3) > 0 && c.indexOf(2) > 0);
    if (st) return {kat: roh()};
    let bf = 6; for (let f = 6; f >= 1; f--) if (c[f] > c[bf]) bf = f;
    return {halten: d.map((x, i) => x === bf ? i : -1).filter(i => i >= 0)};
  }
  const tab = tabelle(k);
  if (wurf >= 3) return {kat: tab.BEST[keyC(c)]};
  const V = stufe >= 2 && wurf === 1 ? tab.V2 : tab.V1;
  const h = besteHaltung(d, V);
  if (h.n === 5) return {kat: tab.BEST[keyC(c)]};
  return {halten: indizesFuer(d, h.c)};
}

// Ganze Solopartie für Tests: Durchschnitt pro Stufe
function sim(stufe, seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, w = () => 1 + Math.floor(rnd() * 6);
  let k = neueKarte();
  for (let r = 0; r < 13; r++) {
    let d = [w(), w(), w(), w(), w()], wurf = 1;
    for (;;) {
      const z = zug(d, wurf, k, stufe, rnd);
      if (z.kat) { k = eintragen(k, z.kat, d); break; }
      const h = new Set(z.halten); d = d.map((x, i) => h.has(i) ? x : w()); wurf++;
    }
  }
  return summen(k).total;
}

(typeof window !== 'undefined' ? window : self).Wuerfel = {KAT, KI, zaehl, punkte, neueKarte, eintragen, summen, offen, voll, zug, sim};
})();
