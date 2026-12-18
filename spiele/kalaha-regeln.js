// Kalaha: 2 × 6 Mulden und zwei Schatzmulden. Feld 0–5 = Mulden Spieler 1 (links → rechts), 6 = Schatz 1,
// 7–12 = Mulden Spieler 2 (aus Sicht von Spieler 1 rechts → links), 13 = Schatz 2. Gesät wird gegen den Uhrzeigersinn.
// Letzter Stein im eigenen Schatz: nochmals. Letzter Stein in eigener leerer Mulde: er und die gegenüberliegenden Steine kommen in den Schatz.
// Ist eine Seite leer, ist Schluss: die übrigen Steine gehören dem, auf dessen Seite sie liegen.
(function () {
'use strict';
const STUFEN = [
  {n: 'Lehrling', d: 'spielt locker'},
  {n: 'Tüftler', d: 'denkt voraus'},
  {n: 'Meister', d: 'rechnet tief'}
];
const SCHATZ = {1: 6, 2: 13};
const MULDEN = {1: [0, 1, 2, 3, 4, 5], 2: [7, 8, 9, 10, 11, 12]};
const seiteVon = i => i < 6 ? 1 : i > 6 && i < 13 ? 2 : 0;
const gegenueber = i => 12 - i;

function neu(n = 4) { const b = Array(14).fill(n); b[6] = 0; b[13] = 0; return {b, turn: 1, zug: 0, n, last: null}; }
function zuege(s) { return MULDEN[s.turn].filter(i => s.b[i] > 0); }

// schneller Kern für die Suche: verändert b, liefert 0 = normal, 1 = nochmals, 2 = Schluss
function saeen(b, p, i) {
  let n = b[i], k = i; b[i] = 0;
  const fremd = p === 1 ? 13 : 6, eigen = SCHATZ[p];
  while (n) { k++; if (k === 14) k = 0; if (k === fremd) continue; b[k]++; n--; }
  let r = k === eigen ? 1 : 0;
  if (!r && b[k] === 1 && seiteVon(k) === p && b[gegenueber(k)] > 0) { b[eigen] += b[gegenueber(k)] + 1; b[k] = 0; b[gegenueber(k)] = 0; }
  const s1 = b[0] + b[1] + b[2] + b[3] + b[4] + b[5], s2 = b[7] + b[8] + b[9] + b[10] + b[11] + b[12];
  if (!s1 || !s2) { b[6] += s1; b[13] += s2; for (let j = 0; j < 6; j++) { b[j] = 0; b[j + 7] = 0; } return 2; }
  return r;
}
// Zug mit allen Angaben für die Anzeige
function ziehen(s, i) {
  const b = s.b.slice(), p = s.turn, pfad = [];
  let n = b[i], k = i; b[i] = 0;
  const fremd = p === 1 ? 13 : 6, eigen = SCHATZ[p];
  while (n) { k = (k + 1) % 14; if (k === fremd) continue; b[k]++; n--; pfad.push(k); }
  const extra = k === eigen;
  let fang = null;
  if (!extra && b[k] === 1 && seiteVon(k) === p && b[gegenueber(k)] > 0) {
    fang = {von: k, gegen: gegenueber(k), n: b[gegenueber(k)] + 1};
    b[eigen] += fang.n; b[k] = 0; b[gegenueber(k)] = 0;
  }
  const s1 = MULDEN[1].reduce((a, j) => a + b[j], 0), s2 = MULDEN[2].reduce((a, j) => a + b[j], 0);
  let rest = null;
  if (!s1 || !s2) {
    rest = {1: MULDEN[1].filter(j => b[j]), 2: MULDEN[2].filter(j => b[j])};
    b[6] += s1; b[13] += s2; MULDEN[1].concat(MULDEN[2]).forEach(j => { b[j] = 0; });
  }
  const fertig = !!rest;
  return {b, turn: extra && !fertig ? p : 3 - p, zug: s.zug + 1, n: s.n, last: i, pfad, fang, extra, rest, fertig};
}
function ende(s) {
  const s1 = MULDEN[1].reduce((a, j) => a + s.b[j], 0), s2 = MULDEN[2].reduce((a, j) => a + s.b[j], 0);
  if (s1 && s2) return null;
  const n1 = s.b[6] + s1, n2 = s.b[13] + s2;
  return {winner: n1 > n2 ? 1 : n2 > n1 ? 2 : 0, n: {1: n1, 2: n2}};
}

// ---------- Computer: Alpha-Beta mit Zusatzzügen ----------
const STOP = {};
function computer(s, stufe, ms) {
  const p0 = s.turn;
  const frist = performance.now() + (stufe < 2 ? 1e9 : ms || 900);
  let knoten = 0;
  function wert(b, p) { const o = 3 - p; return b[SCHATZ[p]] - b[SCHATZ[o]]; }
  function nm(b, p, d, a, be) {
    if ((++knoten & 2047) === 0 && performance.now() > frist) throw STOP;
    if (d <= 0) return wert(b, p);
    const ms = MULDEN[p];
    // Zugreihenfolge: Zusatzzug zuerst
    const order = [];
    for (let j = 5; j >= 0; j--) { const i = ms[j]; if (b[i]) order.push((b[i] % 13) === 6 - j ? -i - 1 : i); }
    order.sort((x, y) => (x < 0 ? 0 : 1) - (y < 0 ? 0 : 1));
    let best = -1e9;
    for (const o of order) {
      const i = o < 0 ? -o - 1 : o, c = b.slice(), r = saeen(c, p, i);
      let v;
      if (r === 2) { const dd = c[SCHATZ[p]] - c[SCHATZ[3 - p]]; v = dd * 10 + (dd > 0 ? 1000 : dd < 0 ? -1000 : 0); }
      else if (r === 1) v = nm(c, p, d - 1, a, be);
      else v = -nm(c, 3 - p, d - 1, -be, -a);
      if (v > best) best = v;
      if (v > a) a = v;
      if (a >= be) break;
    }
    return best;
  }
  function wurzel(d) {
    return zuege(s).map(i => {
      const c = s.b.slice(), r = saeen(c, p0, i);
      let v;
      if (r === 2) { const dd = c[SCHATZ[p0]] - c[SCHATZ[3 - p0]]; v = dd * 10 + (dd > 0 ? 1000 : dd < 0 ? -1000 : 0); }
      else if (r === 1) v = nm(c, p0, d - 1, -1e9, 1e9);
      else v = -nm(c, 3 - p0, d - 1, -1e9, 1e9);
      return {i, v};
    });
  }
  let liste;
  if (stufe === 0) {
    liste = wurzel(1).map(m => ({i: m.i, v: m.v + (Math.random() - .5) * 6}));
    if (Math.random() < .25) { const z = zuege(s); return z[(Math.random() * z.length) | 0]; }
  } else if (stufe === 1) {
    liste = wurzel(5).map(m => ({i: m.i, v: m.v + (Math.random() - .5) * 2}));
  } else {
    liste = wurzel(2);
    try { for (let d = 3; d <= 30; d++) liste = wurzel(d); } catch (e) { if (e !== STOP) throw e; }
  }
  liste.sort((a, b) => b.v - a.v);
  return liste[0].i;
}

window.Kalaha = {STUFEN, SCHATZ, MULDEN, seiteVon, gegenueber, neu, zuege, saeen, ziehen, ende, computer};
})();
