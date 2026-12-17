// Backgammon: Regeln und Computer. Punkte 1..24 aus Sicht von Hell (w): Hell zieht 24 → 1 und würfelt bei 0 hinaus,
// Dunkel (b) zieht 1 → 24 und würfelt bei 25 hinaus. p[i] > 0 = Hell, < 0 = Dunkel.
// Pflicht: so viele Würfel wie möglich nutzen; geht nur einer, dann der höhere.
(function () {
'use strict';
const anders = c => c === 'w' ? 'b' : 'w';
const sgn = c => c === 'w' ? 1 : -1;

function neu() {
  const p = Array(26).fill(0);
  p[24] = 2; p[13] = 5; p[8] = 3; p[6] = 5;
  p[1] = -2; p[12] = -5; p[17] = -3; p[19] = -5;
  return {p, bar: {w: 0, b: 0}, off: {w: 0, b: 0}};
}
const kopie = s => ({p: s.p.slice(), bar: {w: s.bar.w, b: s.bar.b}, off: {w: s.off.w, b: s.off.b}});
const eigen = (s, i, c) => s.p[i] * sgn(c) > 0;
const zu = (s, i, c) => s.p[i] * sgn(c) <= -2;
function alleHeim(s, c) {
  if (s.bar[c]) return false;
  if (c === 'w') { for (let i = 7; i <= 24; i++) if (s.p[i] > 0) return false; }
  else { for (let i = 1; i <= 18; i++) if (s.p[i] < 0) return false; }
  return true;
}
// einzelne Züge mit einem Würfel: {from: 'bar' | 1..24, to: 1..24 | 'off', d, hit}
function einzel(s, c, d) {
  const out = [], k = sgn(c);
  if (s.bar[c]) {
    const t = c === 'w' ? 25 - d : d;
    if (!zu(s, t, c)) out.push({from: 'bar', to: t, d, hit: s.p[t] * k === -1});
    return out;
  }
  const heim = alleHeim(s, c);
  for (let i = 1; i <= 24; i++) {
    if (!eigen(s, i, c)) continue;
    const t = c === 'w' ? i - d : i + d;
    if (t >= 1 && t <= 24) { if (!zu(s, t, c)) out.push({from: i, to: t, d, hit: s.p[t] * k === -1}); continue; }
    if (!heim) continue;
    if (t === 0 || t === 25) { out.push({from: i, to: 'off', d, hit: false}); continue; }
    let weiter = false;
    if (c === 'w') { for (let j = i + 1; j <= 6; j++) if (s.p[j] > 0) { weiter = true; break; } }
    else { for (let j = i - 1; j >= 19; j--) if (s.p[j] < 0) { weiter = true; break; } }
    if (!weiter) out.push({from: i, to: 'off', d, hit: false});
  }
  return out;
}
function anwenden(s, c, m) {
  const n = kopie(s), k = sgn(c);
  if (m.from === 'bar') n.bar[c]--; else n.p[m.from] -= k;
  if (m.to === 'off') n.off[c]++;
  else { if (n.p[m.to] * k === -1) { n.p[m.to] = 0; n.bar[anders(c)]++; } n.p[m.to] += k; }
  return n;
}
const schluessel = s => s.p.join(',') + '|' + s.bar.w + ',' + s.bar.b + '|' + s.off.w + ',' + s.off.b;
function ohne(w, d) { const i = w.indexOf(d); return w.slice(0, i).concat(w.slice(i + 1)); }
function maxNutz(s, c, w, memo) {
  if (!w.length) return 0;
  const mk = schluessel(s) + '#' + w.join('');
  if (memo.has(mk)) return memo.get(mk);
  let best = 0;
  for (const d of new Set(w)) {
    const rest = ohne(w, d);
    for (const m of einzel(s, c, d)) { const v = 1 + maxNutz(anwenden(s, c, m), c, rest, memo); if (v > best) best = v; if (best === w.length) break; }
    if (best === w.length) break;
  }
  memo.set(mk, best);
  return best;
}
// erlaubte Einzelzüge jetzt, mit allen Pflichten
function erlaubt(s, c, w, memo) {
  memo = memo || new Map();
  const ziel = maxNutz(s, c, w, memo);
  if (!ziel) return [];
  let out = [];
  for (const d of new Set(w)) {
    const rest = ohne(w, d);
    for (const m of einzel(s, c, d)) if (1 + maxNutz(anwenden(s, c, m), c, rest, memo) === ziel) out.push(m);
  }
  if (ziel === 1 && w.length === 2 && w[0] !== w[1]) {
    const gross = Math.max(w[0], w[1]);
    if (out.some(m => m.d === gross)) out = out.filter(m => m.d === gross);
  }
  return out;
}
// alle vollständigen Züge (verschiedene Endstellungen)
function zuege(s, c, w) {
  const res = new Map(), war = new Set(), memo = new Map();
  const rec = (st, rest, mv) => {
    const k = schluessel(st) + '#' + rest.join('');
    if (war.has(k)) return; war.add(k);
    const er = erlaubt(st, c, rest, memo);
    if (!er.length) { const kk = schluessel(st); if (!res.has(kk)) res.set(kk, {moves: mv, s: st}); return; }
    for (const m of er) rec(anwenden(st, c, m), ohne(rest, m.d), mv.concat([m]));
  };
  rec(s, w, []);
  return [...res.values()];
}
function pips(s, c) {
  let n = s.bar[c] * 25;
  for (let i = 1; i <= 24; i++) { const v = s.p[i] * sgn(c); if (v > 0) n += v * (c === 'w' ? i : 25 - i); }
  return n;
}
function kontakt(s) {
  let wBack = s.bar.w ? 25 : 0, bBack = s.bar.b ? 0 : 25;
  if (!s.bar.w) for (let i = 24; i >= 1; i--) if (s.p[i] > 0) { wBack = i; break; }
  if (!s.bar.b) for (let i = 1; i <= 24; i++) if (s.p[i] < 0) { bBack = i; break; }
  return wBack > bBack;
}
// Gewinner und Art (1 einfach, 2 Gammon, 3 Backgammon)
function ende(s) {
  for (const c of ['w', 'b']) if (s.off[c] === 15) {
    const o = anders(c);
    if (s.off[o]) return {winner: c, art: 1};
    let tief = s.bar[o] > 0;
    for (let i = 1; i <= 24; i++) { const rel = c === 'w' ? i : 25 - i; if (rel <= 6 && s.p[i] * sgn(o) > 0) tief = true; }
    return {winner: c, art: tief ? 3 : 2};
  }
  return null;
}

// ---------- Bewertung ----------
function struktur(s, c) {
  const o = anders(c), k = sgn(c);
  let v = 0, lauf = 0, maxLauf = 0, heimPunkte = 0;
  for (let rel = 1; rel <= 24; rel++) {
    const i = c === 'w' ? rel : 25 - rel, n = s.p[i] * k;
    if (n >= 2) {
      v += rel <= 6 ? 6 + (rel >= 4 ? 2 : 0) : rel <= 9 ? 5 : rel >= 19 ? 3.5 : 2;
      if (rel <= 6) heimPunkte++;
      lauf++; maxLauf = Math.max(maxLauf, lauf);
      if (n > 3) v -= (n - 3) * .8;
    } else lauf = 0;
    if (n === 1) {
      // Schüsse des Gegners auf diesen Blot
      let schuss = 0;
      const ziehe = (j, anz) => { const dist = o === 'w' ? j - i : i - j; if (dist >= 1 && dist <= 6) schuss += .31 * anz; else if (dist > 6 && dist <= 12) schuss += .07 * anz; };
      for (let j = 1; j <= 24; j++) { const m = s.p[j] * sgn(o); if (m > 0) ziehe(j, Math.min(m, 2)); }
      if (s.bar[o]) ziehe(o === 'w' ? 25 : 0, 2);
      const risiko = Math.min(.92, schuss), verlust = 25 - rel;
      v -= risiko * (verlust * .55 + 5);
    }
  }
  if (maxLauf >= 3) v += (maxLauf - 2) * 7;
  if (s.bar[o]) v += s.bar[o] * (3 + heimPunkte * 3);
  return v;
}
function bewertung(s, c) {
  const o = anders(c), pc = pips(s, c), po = pips(s, o);
  if (!kontakt(s)) return (po - pc) * 1.6 + (s.off[c] - s.off[o]) * 4;
  return (po - pc) + (s.off[c] - s.off[o]) * 2 + struktur(s, c) - struktur(s, o) * .85;
}
const STUFEN = [{n: 'Anfänger', d: 'zieht oft unbedacht', rausch: 30, zufall: .25}, {n: 'Kenner', d: 'spielt solide', rausch: 3, zufall: 0}, {n: 'Profi', d: 'rechnet die Antworten durch', rausch: 0, zufall: 0}];
const WUERFE = [];
for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) WUERFE.push({w: a === b ? [a, a, a, a] : [a, b], g: a === b ? 1 : 2});
function computer(s, c, w, stufe) {
  const alle = zuege(s, c, w);
  if (!alle.length) return [];
  if (alle.length === 1) return alle[0].moves;
  const st = STUFEN[stufe];
  if (st.zufall && Math.random() < st.zufall) return alle[(Math.random() * alle.length) | 0].moves;
  const kand = alle.map(z => ({z, v: bewertung(z.s, c) + (st.rausch ? (Math.random() - .5) * st.rausch : 0)})).sort((a, b) => b.v - a.v);
  if (stufe < 2 || !kontakt(kand[0].z.s)) return kand[0].z.moves;
  // Profi: die besten Kandidaten gegen alle 21 Würfe des Gegners und seine beste Antwort prüfen
  const o = anders(c);
  let best = kand[0].z, bw = -Infinity;
  for (const k of kand.slice(0, 6)) {
    let summe = 0;
    for (const {w: ww, g} of WUERFE) {
      const rep = zuege(k.z.s, o, ww);
      let bo = -Infinity;
      for (const r of rep) { const v = bewertung(r.s, o); if (v > bo) bo = v; }
      if (!rep.length) bo = bewertung(k.z.s, o);
      summe -= bo * g;
    }
    const v = summe / 36;
    if (v > bw) { bw = v; best = k.z; }
  }
  return best.moves;
}

window.Backgammon = {neu, einzel, anwenden, erlaubt, zuege, pips, ende, computer, STUFEN, anders, sgn, alleHeim, kontakt, bewertung, schluessel};
})();
