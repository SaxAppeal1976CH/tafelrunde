// Jass: Regeln und Computer für Schieber (Plätze 0+2 gegen 1+3) und Differenzler (jeder für sich). 36 Karten, 9 pro Platz.
// Karte id = Farbe * 9 + (Rang - 6); Rang 6–9, 10 = Banner/Zehn, 11 = Under/Bauer, 12 = Ober/Dame, 13 = König, 14 = Ass.
// Spielart (art): 0–3 = Trumpffarbe, 4 = Obenabe, 5 = Undenufe.
(function (W) {
'use strict';
const mische = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const K = Array.from({length: 36}, (_, id) => ({id, s: Math.floor(id / 9), r: 6 + id % 9})), OBEN = 4, UNTEN = 5;
// Stärke im Stich: Trumpf 12–20 (Under, Neun, Ass, König, Ober, Zehn, 8, 7, 6), sonst 1–9
const st = (id, a) => { const c = K[id], r = c.r; if (c.s === a) return r === 11 ? 20 : r === 9 ? 19 : r > 11 ? r + 4 : r === 10 ? 15 : r + 6; return a === UNTEN ? 15 - r : r - 5; };
const wert = (id, a) => { const c = K[id], r = c.r; if (c.s === a && r === 11) return 20; if (c.s === a && r === 9) return 14; if (r === 14) return a === UNTEN ? 0 : 11; if (r === 6) return a === UNTEN ? 11 : 0; if (r === 8) return a > 3 ? 8 : 0; return r === 10 ? 10 : r === 13 ? 4 : r === 12 ? 3 : r === 11 ? 2 : 0; };
const gr = (Z, i) => Z.sa === 'diff' ? i : i % 2;

function neu(vor, sa) {
  const d = mische(K.map(c => c.id)), diff = sa === 'diff', n = diff ? 4 : 2;
  const Z = {sa: diff ? 'diff' : 'schieber', hand: [0, 1, 2, 3].map(i => d.slice(i * 9, i * 9 + 9)), vor, ansager: vor, geschoben: false, art: null, dran: vor, stich: [], pkt: Array(n).fill(0), st: Array(n).fill(0), n: 0,
    weg: Array(36).fill(0), frei: [0, 1, 2, 3].map(() => [0, 0, 0, 0]), letzter: null, weis: null, stk: -1, stkN: 0, ansage: diff ? [null, null, null, null] : null, rd: {weis: [0, 0], stoeck: [0, 0], match: [0, 0]}, fertig: false};
  if (diff) trumpf(Z, Math.floor(Math.random() * 4)); return Z;
}
function schieben(Z) { if (Z.geschoben || Z.art != null) return false; Z.geschoben = true; Z.ansager = (Z.vor + 2) % 4; return true; }
function trumpf(Z, a) { Z.art = a; Z.dran = Z.vor; Z.stk = a < 4 ? Z.hand.findIndex(h => h.includes(a * 9 + 6) && h.includes(a * 9 + 7)) : -1; Z.stkN = 0; Z.weis = Z.hand.map(h => weise(h, a)); }

// Erlaubte Karten: Farbe angeben oder trumpfen, nie untertrumpfen (ausser es bleibt nichts anderes), der Trumpf-Under muss nie gespielt werden
function erlaubt(Z, i) {
  const h = Z.hand[i], a = Z.art; if (!Z.stich.length) return h.slice(); const lead = K[Z.stich[0].id].s, folg = h.filter(id => K[id].s === lead);
  if (a > 3) return folg.length ? folg : h.slice();
  const tr = h.filter(id => K[id].s === a); if (lead === a) return !tr.length || (tr.length === 1 && K[tr[0]].r === 11) ? h.slice() : tr;
  let hT = 0; Z.stich.forEach(x => { if (K[x.id].s === a) hT = Math.max(hT, st(x.id, a)); });
  const L = (folg.length ? folg.concat(tr) : h).filter(id => !(K[id].s === a && st(id, a) < hT)); return L.length ? L : h.slice();
}
// Welche Karte des Stichs liegt vorn?
function vorn(stich, a) { let b = 0; for (let k = 1; k < stich.length; k++) { const x = stich[k].id, y = stich[b].id; if (K[x].s === K[y].s ? st(x, a) > st(y, a) : K[x].s === a) b = k; } return b; }
function spielen(Z, id, sicher) {
  const i = Z.dran, h = Z.hand[i], k = h.indexOf(id); if (Z.fertig || Z.art == null || k < 0 || (!sicher && !erlaubt(Z, i).includes(id))) return null;
  h.splice(k, 1); const e = {i, id, stoeck: false, voll: false}; if (Z.stich.length && K[id].s !== K[Z.stich[0].id].s) Z.frei[i][K[Z.stich[0].id].s] = 1;
  Z.stich.push({i, id}); Z.weg[id] = 1; if (i === Z.stk && K[id].s === Z.art && (K[id].r === 12 || K[id].r === 13) && ++Z.stkN === 2) e.stoeck = true;
  if (Z.stich.length < 4) { Z.dran = (i + 1) % 4; return e; }
  const w = Z.stich[vorn(Z.stich, Z.art)].i, g = gr(Z, w); let p = Z.n === 8 ? 5 : 0; for (const x of Z.stich) p += wert(x.id, Z.art);
  Z.pkt[g] += p; Z.st[g]++; Z.letzter = {k: Z.stich, s: w, p}; Z.stich = []; Z.n++; Z.dran = w; e.voll = true; e.sieger = w; e.punkte = p; e.match = null;
  if (Z.n === 9) { Z.fertig = true; if (Z.sa !== 'diff' && Z.st[g] === 9) { e.match = g; Z.pkt[g] += 100; } } return e;
}

// Weis: Folgen ab drei Karten und vier Gleiche. o = Rang der höchsten Karte in der Reihenfolge der Spielart
function weise(h, a) {
  const hat = (s, r) => r >= 6 && r <= 14 && h.includes(s * 9 + r - 6), L = [];
  for (let s = 0; s < 4; s++) for (let r = 6; r <= 14; r++) { if (!hat(s, r)) continue; let e = r; while (hat(s, e + 1)) e++; const n = e - r + 1; if (n >= 3) L.push({typ: 'f', n, p: n === 3 ? 20 : n === 4 ? 50 : (n - 3) * 50, s, r: a === UNTEN ? r : e, o: a === UNTEN ? 15 - r : e - 5}); r = e; }
  for (const r of [14, 13, 12, 11, 10, 9]) if ([0, 1, 2, 3].every(s => hat(s, r))) L.push({typ: 'v', n: 4, p: r === 11 ? 200 : r === 9 ? 150 : 100, s: -1, r, o: r === 11 ? 30 : r === 9 ? 29 : a === UNTEN ? 15 - r : r - 5});
  return L;
}
const besser = (x, y, a) => x.p !== y.p ? x.p > y.p : x.n !== y.n ? x.n > y.n : x.o !== y.o ? x.o > y.o : x.s === a && y.s !== a;
// Das Team mit dem besten Weis schreibt alle seine Weise; bei Gleichstand gewinnt, wer früher spielt
function weisSieger(Z) {
  let b = null; for (let k = 0; k < 4; k++) { const i = (Z.vor + k) % 4; for (const w of Z.weis[i]) if (!b || besser(w, b.w, Z.art)) b = {i, w}; } if (!b) return null;
  const team = b.i % 2, L = []; let p = 0; for (let k = 0; k < 4; k++) { const i = (Z.vor + k) % 4; if (i % 2 === team) for (const w of Z.weis[i]) { L.push({i, w}); p += w.p; } } return {team, p, L, bester: b};
}

// ---------- Computer ----------
// Faustregeln; will = false heisst: lieber keine Punkte machen (Differenzler)
function heur(Z, i, will) {
  const L = erlaubt(Z, i); if (L.length === 1) return L[0];
  const a = Z.art, h = Z.hand[i], S = id => st(id, a), V = id => wert(id, a), T = id => K[id].s === a, aus = id => !Z.weg[id] && !h.includes(id);
  const bock = id => { const s = K[id].s, x = S(id); for (let q = s * 9; q < s * 9 + 9; q++) if (q !== id && aus(q) && st(q, a) > x) return false; return true; };
  const min = (A, f) => { let b = A[0], w = f(b); for (let k = 1; k < A.length; k++) { const v = f(A[k]); if (v < w) { b = A[k]; w = v; } } return b; }, max = (A, f) => min(A, x => -f(x));
  if (!Z.stich.length) {
    if (!will) return min(L, id => S(id) + (T(id) ? 30 : 0) + V(id) * .1);
    let tAus = 0; if (a < 4) for (let q = a * 9; q < a * 9 + 9; q++) if (aus(q)) tAus++;
    const tr = L.filter(T), nt = L.filter(id => !T(id));
    if (tr.length && tAus) { const b = max(tr, S); if (bock(b) && (Z.sa !== 'diff' && Z.ansager % 2 === i % 2 || tr.length > tAus)) return b; }
    const bk = nt.filter(bock); if (bk.length) { const b = max(bk, V); if (!tAus || a > 3 || h.filter(id => K[id].s === K[b].s).length < 5) return b; }
    return nt.length ? min(nt, id => V(id) * 3 + S(id)) : min(L, S);
  }
  const b = vorn(Z.stich, a), wid = Z.stich[b].id, lead = K[Z.stich[0].id].s, letzter = Z.stich.length === 3, mein = Z.sa !== 'diff' && Z.stich[b].i % 2 === i % 2;
  const schlaegt = id => K[id].s === K[wid].s ? S(id) > S(wid) : T(id), Gw = L.filter(schlaegt), N = L.filter(id => !schlaegt(id)); let val = 0; for (const x of Z.stich) val += V(x.id);
  if (!will) return N.length ? max(N, id => S(id) + V(id) * .2) : letzter ? max(L, S) : min(L, S);
  if (mein && (letzter || bock(wid) || (T(wid) && S(wid) >= 19))) return max(L, id => V(id) - (T(id) ? 9 : 0) - (!T(id) && V(id) > 10 && bock(id) ? 4 : 0) - S(id) * .01);
  if (Gw.length) {
    const gn = Gw.filter(id => !T(id) || lead === a), gt = Gw.filter(id => T(id) && lead !== a);
    if (letzter) { if (gn.length) return max(gn, id => V(id) - (bock(id) ? 3 : 0)); if (gt.length && (val >= 4 || !N.length)) return min(gt, S); }
    else { if (gn.length) { const x = max(gn, S); if (bock(x) || (Z.stich.length === 2 && val >= 10 && lead !== a)) return x; } if (gt.length && (val >= 10 || !N.length)) return min(gt, S); }
  }
  return min(N.length ? N : L, id => V(id) * 3 + S(id) + (T(id) ? 25 : 0));
}
const kopie = Z => Object.assign({}, Z, {hand: Z.hand.map(h => h.slice()), stich: Z.stich.slice(), pkt: Z.pkt.slice(), st: Z.st.slice(), weg: Z.weg.slice(), frei: Z.frei.map(f => f.slice())});
// Die unbekannten Karten zufällig auf die anderen verteilen; wer eine Farbe nicht angeben konnte, bekommt sie nicht
function verteile(Z, i, ohneFrei) {
  const un = [], andere = [0, 1, 2, 3].filter(j => j !== i); for (let id = 0; id < 36; id++) if (!Z.weg[id] && !Z.hand[i].includes(id)) un.push(id);
  for (let v = 0; v < 30; v++) {
    const H = [[], [], [], []]; let ok = true; mische(un); const lage = un.map(id => [id, ohneFrei ? andere : andere.filter(j => !Z.frei[j][K[id].s])]).sort((x, y) => x[1].length - y[1].length);
    for (const [id, m] of lage) { let sum = 0; for (const j of m) sum += Z.hand[j].length - H[j].length; if (!sum) { ok = false; break; } let z = Math.random() * sum; for (const j of m) { z -= Z.hand[j].length - H[j].length; if (z < 0) { H[j].push(id); break; } } }
    if (ok) { const C = kopie(Z); andere.forEach(j => { C.hand[j] = H[j]; }); return C; }
  }
  return ohneFrei ? kopie(Z) : verteile(Z, i, true);
}
const wille = (Z, j, ich) => Z.sa !== 'diff' || (j === ich ? Z.pkt[j] + 2 < Z.ansage[j] : Z.pkt[j] < 30);
const fertigSpielen = (C, ich) => { while (!C.fertig) spielen(C, heur(C, C.dran, wille(C, C.dran, ich)), true); return C; };
// Stufe 2: viele mögliche Verteilungen durchspielen und die Karte mit dem besten Schnitt nehmen
function rechnen(Z, i, n) {
  const L = erlaubt(Z, i), sum = L.map(() => 0); let b = Math.max(0, L.indexOf(heur(Z, i, wille(Z, i, i))));
  for (let q = 0; q < n; q++) { const V = verteile(Z, i); L.forEach((id, k) => { const C = kopie(V); spielen(C, id, true); fertigSpielen(C, i); sum[k] += Z.sa === 'diff' ? -Math.abs(Z.ansage[i] - C.pkt[i]) : C.pkt[i % 2] - C.pkt[1 - i % 2]; }); }
  sum.forEach((s, k) => { if (s > sum[b] + 1e-9) b = k; }); return L[b];
}
function cpuKarte(Z, i, stufe) {
  const L = erlaubt(Z, i); if (L.length === 1) return L[0];
  if (stufe === 0 && Math.random() < .35) return L[Math.floor(Math.random() * L.length)];
  return stufe < 2 ? heur(Z, i, wille(Z, i, i)) : rechnen(Z, i, 60);
}
// Trumpf wählen: −1 = schieben. fak(art) = Zählfaktor der Spielart
const SCHWELLE = [0, 84, 88];
function cpuTrumpf(Z, i, stufe, darfSchieben, fak) {
  const h = Z.hand[i];
  if (stufe === 0) { const n = [0, 1, 2, 3].map(s => h.reduce((x, id) => x + (K[id].s === s ? 1 + (K[id].r === 11 ? 1.5 : K[id].r === 9 ? .8 : 0) : 0), 0)), b = n.indexOf(Math.max(...n)); return darfSchieben && n[b] < 3.6 ? -1 : b; }
  const N = stufe === 1 ? 10 : 26, sum = [0, 0, 0, 0, 0, 0], roh = [0, 0, 0, 0, 0, 0];
  for (let q = 0; q < N; q++) { const V = verteile(Z, i, true); for (let a = 0; a < 6; a++) { const C = kopie(V); trumpf(C, a); fertigSpielen(C, i); sum[a] += (C.pkt[i % 2] - C.pkt[1 - i % 2]) * (fak ? fak(a) : 1); roh[a] += C.pkt[i % 2]; } }
  let b = 0; for (let a = 1; a < 6; a++) if (sum[a] > sum[b]) b = a; return darfSchieben && roh[b] / N < SCHWELLE[stufe] ? -1 : b;
}
// Differenzler: Wie viele Punkte traue ich mir zu?
function cpuAnsage(Z, i, stufe) {
  const N = 24; let s = 0; for (let q = 0; q < N; q++) s += fertigSpielen(verteile(Z, i, true), -1).pkt[i];
  return Math.max(0, Math.min(157, Math.round(s / N * .9 + (Math.random() - .5) * [34, 12, 0][stufe])));
}
W.Jass = {K, OBEN, UNTEN, neu, schieben, trumpf, erlaubt, spielen, vorn, st, wert, gr, weise, weisSieger, heur, cpuKarte, cpuTrumpf, cpuAnsage, verteile, kopie, SCHWELLE};
})(window);
