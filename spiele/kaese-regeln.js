// Käsekästchen: w × h Kästchen, waagrechte Linien (h+1)·w, danach senkrechte h·(w+1). Computer 0 = locker, 1 = passt auf, 2 = zählt Ketten.
(function (W) {
'use strict';
function neu(w, h, n) { const nw = (h + 1) * w, m = nw + h * (w + 1), K = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) K.push([y * w + x, (y + 1) * w + x, nw + y * (w + 1) + x, nw + y * (w + 1) + x + 1]); const zu = Array.from({length: m}, () => []); K.forEach((l, k) => l.forEach(i => zu[i].push(k))); return {w, h, n, nw, m, K, zu, l: Array(m).fill(-1), b: Array(w * h).fill(-1), dran: 0, p: Array(n).fill(0)}; }
const grad = (Z, k) => Z.K[k].reduce((a, i) => a + (Z.l[i] >= 0 ? 1 : 0), 0);
// Linie ziehen: liefert die neu gefüllten Kästchen; ohne neues Kästchen kommt der Nächste dran
function zieh(Z, i) { if (Z.l[i] >= 0) return null; Z.l[i] = Z.dran; const v = Z.zu[i].filter(k => grad(Z, k) === 4); v.forEach(k => { Z.b[k] = Z.dran; Z.p[Z.dran]++; }); if (!v.length) Z.dran = (Z.dran + 1) % Z.n; return v; }
const fertig = Z => Z.b.every(b => b >= 0), frei = Z => Z.l.map((x, i) => x < 0 ? i : -1).filter(i => i >= 0);
const zuf = a => a[Math.floor(Math.random() * a.length)];
// Wie viele Kästchen verschenkt diese Linie? (alles, was der Nächste danach am Stück holen kann)
function kosten(Z, i) { const l = Z.l.slice(); l[i] = 9; let n = 0, weiter = true; const g = k => Z.K[k].filter(q => l[q] >= 0).length; while (weiter) { weiter = false; for (let k = 0; k < Z.K.length; k++) if (g(k) === 3) { l[Z.K[k].find(q => l[q] < 0)] = 9; n++; weiter = true; } } return n; }
function cpu(Z, stufe) {
  const F = frei(Z), hol = F.filter(i => Z.zu[i].some(k => grad(Z, k) === 3)), sicher = F.filter(i => !Z.zu[i].some(k => grad(Z, k) === 2 || grad(Z, k) === 3)); if (stufe === 0) return hol.length && Math.random() < .8 ? zuf(hol) : zuf(F);
  if (hol.length) {
    if (stufe === 2 && !sicher.length && Z.n === 2) { // Doppelzug: am Ende einer langen Kette zwei Kästchen opfern, damit der andere die nächste öffnen muss
      const X = JSON.parse(JSON.stringify(Z)); X.zu = Z.zu; X.K = Z.K; let n = 0; const wege = []; for (;;) { const q = frei(X).find(i => X.zu[i].some(k => grad(X, k) === 3)); if (q == null) break; wege.push(q); n += zieh(X, q).length; X.dran = Z.dran; }
      if (n === 2 && frei(X).length) { const o = Z.K.findIndex((_, k) => grad(Z, k) === 3), l0 = Z.K[o].find(i => Z.l[i] < 0), nb = Z.zu[l0].find(k => k !== o); if (nb != null && grad(Z, nb) === 2) { const z = Z.K[nb].find(i => Z.l[i] < 0 && i !== l0), rest = Math.min(...frei(X).map(i => kosten(X, i))); if (z != null && !Z.zu[z].some(k => k !== nb && Z.b[k] < 0) && rest > 2) return z; } }
    }
    return hol.map(i => [Z.zu[i].filter(k => grad(Z, k) === 3).length, i]).sort((a, b) => b[0] - a[0])[0][1];
  }
  if (sicher.length) return zuf(sicher); const w = F.map(i => [kosten(Z, i), i]), m = Math.min(...w.map(x => x[0])); return zuf(w.filter(x => x[0] === m))[1];
}
W.Kaese = {neu, zieh, cpu, fertig, frei, grad, kosten};
})(window);
