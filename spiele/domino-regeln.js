// Domino (Doppel-Sechs, 28 Steine) als Ziehspiel für 2–4 Spieler.
// Passt kein Stein, wird aus dem Vorrat gezogen; ist der Vorrat leer, wird gepasst.
// Wer zuerst alle Steine gelegt hat, bekommt die Augen der anderen. Ist alles blockiert, gewinnt die Hand mit den wenigsten Augen.
(function () {
'use strict';
const STUFEN = [
  {n: 'Lehrling', d: 'legt irgendwas'},
  {n: 'Tüftler', d: 'spielt klug'},
  {n: 'Meister', d: 'zählt mit'}
];
const ST = [];
for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) ST.push([a, b]);
const AUGEN = ST.map(([a, b]) => a + b);
const hat = (id, z) => ST[id][0] === z || ST[id][1] === z;
const anderes = (id, z) => ST[id][0] === z ? ST[id][1] : ST[id][0];
const pasch = id => ST[id][0] === ST[id][1];
const summe = h => h.reduce((x, id) => x + AUGEN[id], 0);

function mischen(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- Runde ----------
function neueRunde(n, starter = null, rnd = Math.random) {
  const alle = mischen(ST.map((_, i) => i), rnd), k = n === 2 ? 7 : 5;
  const hand = Array.from({length: n}, (_, p) => alle.slice(p * k, p * k + k));
  const s = {n, hand, vorrat: alle.slice(n * k), mitte: null, l: [], r: [], enden: null, dran: 0, passen: 0, pflicht: null, leer: Array.from({length: n}, () => []), zug: 0, fertig: null};
  if (starter == null) {
    // höchster Pasch beginnt (sonst der höchste Stein) und muss ihn legen
    let best = -1, wer = 0;
    hand.forEach((h, p) => h.forEach(id => { const w = (pasch(id) ? 100 : 0) + AUGEN[id] * 2 + ST[id][1] / 10; if (w > best) { best = w; wer = p; s.pflicht = id; } }));
    s.dran = wer;
  } else s.dran = starter;
  return s;
}
// Wohin passt der Stein? 'm' (erster Stein), 'l', 'r'
function seiten(s, id) {
  if (!s.enden) return s.pflicht == null || s.pflicht === id ? ['m'] : [];
  const o = [];
  if (hat(id, s.enden[0])) o.push('l');
  if (hat(id, s.enden[1]) && !(o.length && s.enden[0] === s.enden[1])) o.push('r');
  return o;
}
function zuege(s, p) { const o = []; s.hand[p].forEach(id => seiten(s, id).forEach(seite => o.push({id, seite}))); return o; }
function legen(s, p, id, seite) {
  const h = s.hand[p], i = h.indexOf(id); if (i < 0) throw new Error('Stein nicht in der Hand');
  h.splice(i, 1);
  if (seite === 'm') { s.mitte = id; s.enden = [ST[id][0], ST[id][1]]; s.pflicht = null; }
  else {
    const k = seite === 'l' ? 0 : 1, innen = s.enden[k], aussen = anderes(id, innen);
    (seite === 'l' ? s.l : s.r).push({id, innen, aussen});
    s.enden[k] = aussen;
  }
  s.passen = 0; s.zug++;
  if (!h.length) s.fertig = {grund: 'domino', sieger: p};
  else s.dran = (p + 1) % s.n;
  return s;
}
function ziehen(s, p) {
  if (!s.vorrat.length) return -1;
  if (s.enden) s.leer[p] = s.enden.slice();
  const id = s.vorrat.pop(); s.hand[p].push(id); return id;
}
function passen(s, p) {
  if (s.enden) s.enden.forEach(z => { if (!s.leer[p].includes(z)) s.leer[p].push(z); });
  s.passen++;
  if (s.passen >= s.n) s.fertig = {grund: 'blockiert', sieger: null};
  else s.dran = (p + 1) % s.n;
  return s;
}
// Punkte der Runde: {sieger (oder null bei Gleichstand), punkte, augen[]}
function wertung(s) {
  const augen = s.hand.map(summe);
  if (s.fertig.grund === 'domino') {
    const w = s.fertig.sieger;
    return {sieger: w, punkte: augen.reduce((x, a, p) => x + (p === w ? 0 : a), 0), augen};
  }
  const min = Math.min(...augen), wer = augen.map((a, p) => a === min ? p : -1).filter(p => p >= 0);
  if (wer.length > 1) return {sieger: null, punkte: 0, augen};
  return {sieger: wer[0], punkte: augen.reduce((x, a, p) => x + (p === wer[0] ? 0 : a), 0), augen};
}

// ---------- Computer ----------
function tueftlerWert(s, p, m) {
  const h = s.hand[p];
  let w = AUGEN[m.id] * 1.2 + (pasch(m.id) ? 5 : 0);
  if (m.seite !== 'm') {
    const k = m.seite === 'l' ? 0 : 1, neu = anderes(m.id, s.enden[k]), andereEnde = s.enden[1 - k];
    // eigene Steine, die danach noch passen
    let folge = 0; h.forEach(id => { if (id !== m.id && (hat(id, neu) || hat(id, andereEnde))) folge++; });
    w += folge * 3;
    // Gegner, die diese Zahl nicht haben, sollen sie bekommen
    for (let q = 0; q < s.n; q++) if (q !== p && s.leer[q].includes(neu)) w += q === (p + 1) % s.n ? 6 : 2;
  } else {
    let folge = 0; h.forEach(id => { if (id !== m.id && (hat(id, ST[m.id][0]) || hat(id, ST[m.id][1]))) folge++; });
    w += folge * 3;
  }
  return w;
}
function tueftler(s, p, rnd = Math.random) {
  const ms = zuege(s, p); if (!ms.length) return null;
  let best = null, bw = -Infinity;
  for (const m of ms) { const w = tueftlerWert(s, p, m) + rnd() * .5; if (w > bw) { bw = w; best = m; } }
  return best;
}
function kopie(s) {
  return {n: s.n, hand: s.hand.map(h => h.slice()), vorrat: s.vorrat.slice(), mitte: s.mitte, l: [], r: [], enden: s.enden ? s.enden.slice() : null,
    dran: s.dran, passen: s.passen, pflicht: s.pflicht, leer: s.leer.map(x => x.slice()), zug: s.zug, fertig: null};
}
// Spielt eine Runde mit dem Tüftler-Verfahren zu Ende (schnell, ohne Liste der gelegten Steine)
function ausspielen(s, rnd) {
  let schutz = 0;
  while (!s.fertig && schutz++ < 400) {
    const p = s.dran;
    let m = tueftler(s, p, rnd);
    while (!m && s.vorrat.length) { ziehen(s, p); m = tueftler(s, p, rnd); }
    if (m) legen(s, p, m.id, m.seite); else passen(s, p);
  }
  return s;
}
// Unbekannte Steine passend zu den bekannten Lücken an die Gegner verteilen
function verteilen(s, p, rnd) {
  const t = kopie(s), mein = new Set(s.hand[p]);
  const unbekannt = [];
  s.hand.forEach((h, q) => { if (q !== p) unbekannt.push(...h); });
  unbekannt.push(...s.vorrat);
  mischen(unbekannt, rnd);
  const frei = unbekannt.slice();
  for (let q = 0; q < s.n; q++) {
    if (q === p) continue;
    const k = s.hand[q].length, h = [];
    for (let i = 0; i < frei.length && h.length < k; i++) {
      const id = frei[i];
      if (s.leer[q].some(z => hat(id, z))) continue;
      h.push(id); frei.splice(i, 1); i--;
    }
    while (h.length < k) h.push(frei.shift());
    t.hand[q] = h;
  }
  t.vorrat = frei;
  void mein;
  return t;
}
function meister(s, p, ms = 400, rnd = Math.random) {
  const kand = zuege(s, p); if (!kand.length) return null;
  if (kand.length === 1) return kand[0];
  const sum = new Float64Array(kand.length), cnt = new Uint32Array(kand.length), t0 = performance.now();
  let runde = 0;
  while (performance.now() - t0 < ms && runde < 4000) {
    for (let i = 0; i < kand.length; i++) {
      const t = verteilen(s, p, rnd);
      legen(t, p, kand[i].id, kand[i].seite);
      ausspielen(t, rnd);
      const w = wertung(t);
      sum[i] += w.sieger === p ? w.punkte : w.sieger == null ? -w.augen[p] * .2 : -w.punkte * (s.n > 2 ? .6 : 1);
      cnt[i]++;
    }
    runde++;
  }
  let best = 0;
  for (let i = 1; i < kand.length; i++) if (sum[i] / cnt[i] > sum[best] / cnt[best]) best = i;
  return kand[best];
}
function computer(s, p, stufe = 1, ms = 400) {
  if (stufe === 0) { const z = zuege(s, p); return z.length ? z[Math.floor(Math.random() * z.length)] : null; }
  if (stufe === 1) return tueftler(s, p);
  return meister(s, p, ms);
}

window.Domino = {STUFEN, ST, AUGEN, hat, anderes, pasch, summe, mischen, neueRunde, seiten, zuege, legen, ziehen, passen, wertung, computer, kopie, ausspielen};
})();
