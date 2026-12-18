// Leiterspiel: Regeln ohne Darstellung. Felder 1…n in Schlangenlinien (unten links beginnt, Reihe für Reihe hin und her).
// Leiter-Fuss → hinauf, Rutschen-Kopf → hinunter. «genau»: wer übers Ziel würfelt, prallt zurück.
(function () {
'use strict';
const BRETTER = {
  50: {n: 50, reihen: 5, name: 'Kurz',
    leitern: {3: 18, 9: 28, 20: 39, 27: 46},
    rutschen: {17: 4, 25: 12, 36: 23, 44: 34, 49: 30}},
  100: {n: 100, reihen: 10, name: 'Lang',
    leitern: {2: 23, 8: 29, 15: 46, 21: 42, 36: 57, 50: 71, 62: 83, 74: 93},
    rutschen: {16: 6, 33: 12, 47: 26, 55: 34, 64: 43, 69: 51, 87: 66, 95: 75, 98: 79}}
};
// Reihe (0 = unten) und Spalte (0 = links) eines Felds
function rc(n) { const r = Math.floor((n - 1) / 10), k = (n - 1) % 10; return {r, c: r % 2 === 0 ? k : 9 - k}; }

// Ein Zug: Weg Feld für Feld, Prall am Ziel, danach Leiter oder Rutsche
function zug(b, pos, d, genau) {
  const weg = []; let p = pos, dir = 1, prall = false;
  for (let i = 0; i < d; i++) {
    if (p === b.n) { if (!genau) break; dir = -1; prall = true; }
    p += dir; weg.push(p);
  }
  let sprung = null;
  if (b.leitern[p]) sprung = {art: 'leiter', von: p, nach: b.leitern[p]};
  else if (b.rutschen[p]) sprung = {art: 'rutsche', von: p, nach: b.rutschen[p]};
  const nach = sprung ? sprung.nach : p;
  return {weg, prall, sprung, nach, ziel: nach === b.n};
}

window.Leiter = {BRETTER, rc, zug};
})();
