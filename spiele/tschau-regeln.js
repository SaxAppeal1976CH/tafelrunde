// Tschau Sepp: Regeln und Computer. 36 Karten (6 bis Ass). 7 = zwei ziehen (stapelbar), 8 = aussetzen, Bube/Under = Farbe wünschen, Ass = nochmal.
(function (W) {
'use strict';
const mische = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const karten = () => Array.from({length: 36}, (_, id) => ({id, s: Math.floor(id / 9), r: 6 + id % 9})), K = karten();
const PUNKTE = r => r === 11 ? 20 : r === 14 ? 11 : r === 13 ? 4 : r === 12 ? 3 : r;
function neu(n, erster) { const st = mische(K.map(c => c.id)), hand = Array.from({length: n}, () => st.splice(0, 7)); let k = st.findIndex(id => ![7, 8, 11, 14].includes(K[id].r)); const ab = st.splice(k, 1); return {hand, st, ab, dran: erster || 0, farbe: K[ab[0]].s, strafe: 0, gezogen: false, sepp: Array(n).fill(false), fertig: null}; }
const oben = Z => K[Z.ab[Z.ab.length - 1]];
function darf(Z, id) { const c = K[id], o = oben(Z); if (Z.strafe) return c.r === 7; if (c.r === 11) return o.r !== 11 || c.s === Z.farbe; return c.s === Z.farbe || c.r === o.r; }
const spielbar = Z => Z.hand[Z.dran].filter(id => darf(Z, id));
const weiter = (Z, k = 1) => { Z.dran = (Z.dran + k) % Z.hand.length; Z.gezogen = false; };
// Legen: gibt {wirkung, wer} zurück; bei Bube braucht es wunsch
function legen(Z, id, wunsch) {
  const i = Z.dran, c = K[id]; if (Z.fertig != null || !darf(Z, id) || (c.r === 11 && wunsch == null && Z.hand[i].length > 1)) return null;
  Z.hand[i].splice(Z.hand[i].indexOf(id), 1); Z.ab.push(id); Z.farbe = c.r === 11 && wunsch != null ? wunsch : c.s; const e = {i, id, wirkung: null}; Z.gezogen = false;
  if (!Z.hand[i].length) { Z.fertig = i; if (c.r === 7) Z.strafe += 2; return e; } if (Z.hand[i].length > 1) Z.sepp[i] = false;
  if (c.r === 7) { Z.strafe += 2; e.wirkung = 'zwei'; weiter(Z); } else if (c.r === 8) { e.wirkung = 'aus'; e.wer = (i + 1) % Z.hand.length; weiter(Z, 2); } else if (c.r === 14) { e.wirkung = 'nochmal'; } else { if (c.r === 11) e.wirkung = 'wunsch'; weiter(Z); } return e;
}
function nehmen(Z, i, n) { const w = []; while (n-- > 0) { if (!Z.st.length) { if (Z.ab.length < 2) break; const o = Z.ab.pop(); Z.st = mische(Z.ab); Z.ab = [o]; } w.push(Z.st.pop()); } Z.hand[i].push(...w); if (Z.hand[i].length > 1) Z.sepp[i] = false; return w; }
// Ziehen: Strafe abholen (Zug vorbei) oder eine Karte (danach darf man sie noch legen)
function ziehen(Z) { const i = Z.dran; if (Z.strafe) { const w = nehmen(Z, i, Z.strafe); Z.strafe = 0; weiter(Z); return {i, w, strafe: true}; } if (Z.gezogen) return null; const w = nehmen(Z, i, 1); Z.gezogen = true; if (!w.length || !darf(Z, w[0])) { const e = {i, w, vorbei: true}; weiter(Z); return e; } return {i, w}; }
const passen = Z => { if (!Z.gezogen) return false; weiter(Z); return true; };
const punkte = (Z, i) => Z.hand[i].reduce((a, id) => a + PUNKTE(K[id].r), 0);
// Computer: Stufe 0 zufällig, 1 hält Buben zurück, 2 beachtet Gegner und eigene Farben
function cpu(Z, stufe) {
  const L = spielbar(Z), h = Z.hand[Z.dran], n = Z.hand.length; if (!L.length) return null; const zahl = [0, 1, 2, 3].map(s => h.filter(id => K[id].s === s && K[id].r !== 11).length), beste = zahl.indexOf(Math.max(...zahl));
  if (stufe === 0) { const id = L[Math.floor(Math.random() * L.length)]; return {id, wunsch: K[id].r === 11 ? Math.floor(Math.random() * 4) : null}; }
  const naechster = Z.hand[(Z.dran + 1) % n].length, w = id => { const c = K[id]; let p = Math.random() * .5; if (c.r === 11) p -= h.length > 2 ? 9 : 0; else p += zahl[c.s] * .8; if (stufe === 2) { if (c.r === 7) p += naechster < 4 ? 7 : -1; if (c.r === 8) p += naechster < 4 ? 6 : n === 2 ? 3 : 0; if (c.r === 14) p += h.some(x => x !== id && K[x].s === c.s) ? 5 : -5; if (Math.min(...Z.hand.filter((_, j) => j !== Z.dran).map(x => x.length)) < 3) p += PUNKTE(c.r) * .35; } return p; };
  const id = L.map(x => [w(x), x]).sort((a, b) => b[0] - a[0])[0][1]; return {id, wunsch: K[id].r === 11 ? beste : null};
}
W.Tschau = {K, neu, darf, spielbar, legen, ziehen, passen, punkte, cpu, oben, PUNKTE};
})(window);
