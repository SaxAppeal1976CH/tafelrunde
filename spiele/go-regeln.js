// Go: Schwarz (1) beginnt, Weiss (2) erhält Komi. Schlagen, Selbstmord verboten, einfaches Ko, Passen.
// Zählung nach Fläche: eigene Steine + umschlossene leere Punkte (+ Komi für Weiss), tote Steine werden vorher entfernt.
// Computer: Monte-Carlo-Suche mit AMAF (alle Züge zählen mit), Zufallspartien ohne eigene Augen zu füllen.
(function () {
'use strict';
const KOMI = 6.5;
const STUFEN = [
  {n: 'Lehrling', d: 'spielt locker'},
  {n: 'Tüftler', d: 'überlegt kurz'},
  {n: 'Meister', d: 'überlegt lange'}
];
const GEO = {};
function geo(n) {
  if (GEO[n]) return GEO[n];
  const N = n * n, nb = [], dg = [];
  for (let i = 0; i < N; i++) {
    const x = i % n, y = (i / n) | 0, a = [], d = [];
    if (x > 0) a.push(i - 1); if (x < n - 1) a.push(i + 1); if (y > 0) a.push(i - n); if (y < n - 1) a.push(i + n);
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const u = x + dx, v = y + dy; if (u >= 0 && u < n && v >= 0 && v < n) d.push(v * n + u); }
    nb.push(a); dg.push(d);
  }
  const mark = new Int32Array(N), stack = new Int32Array(N), grp = new Int32Array(N);
  let gen = 0, gLen = 0;
  // Freiheiten der Gruppe bei i (bis lim); bei 0 Freiheiten steht die ganze Gruppe in grp[0..gLen)
  function frei(b, i, lim) {
    gen++; const c = b[i]; let sp = 0, libs = 0; gLen = 0;
    stack[sp++] = i; mark[i] = gen;
    while (sp) {
      const k = stack[--sp]; grp[gLen++] = k;
      for (const m of nb[k]) {
        if (mark[m] === gen) continue;
        const v = b[m];
        if (v === 0) { mark[m] = gen; if (++libs >= lim) return libs; }
        else if (v === c) { mark[m] = gen; stack[sp++] = m; }
      }
    }
    return libs;
  }
  // setzt p auf i; Rückgabe: -1 = verboten, sonst Zahl geschlagener Steine. G.ko = neuer Ko-Punkt
  const G = {n, N, nb, dg, frei, ko: -1, gefangen: [], get gLen() { return gLen; }, grp};
  G.setze = function (b, i, p, ko, liste) {
    if (b[i] || i === ko) return -1;
    b[i] = p; const o = 3 - p; let cap = 0, einzel = -1;
    for (const m of nb[i]) {
      if (b[m] === o && frei(b, m, 1) === 0) {
        if (gLen === 1) einzel = grp[0];
        for (let k = 0; k < gLen; k++) { b[grp[k]] = 0; if (liste) liste.push(grp[k]); }
        cap += gLen;
      }
    }
    if (!cap && frei(b, i, 1) === 0) { b[i] = 0; return -1; }
    G.ko = -1;
    if (cap === 1 && frei(b, i, 2) === 1 && gLen === 1) G.ko = einzel;
    return cap;
  };
  // Auge von p: alle Nachbarn eigene Steine, Diagonalen höchstens eine fremde (am Rand keine)
  G.auge = function (b, i, p) {
    if (b[i]) return false;
    for (const m of nb[i]) if (b[m] !== p) return false;
    let f = 0; for (const m of dg[i]) if (b[m] === 3 - p) f++;
    return dg[i].length < 4 ? f === 0 : f <= 1;
  };
  // einzige Freiheit der Gruppe bei i (Atari), sonst -1
  G.einzige = function (b, i) {
    gen++; const c = b[i]; let sp = 0, lib = -1;
    stack[sp++] = i; mark[i] = gen;
    while (sp) {
      const k = stack[--sp];
      for (const m of nb[k]) {
        if (mark[m] === gen) continue;
        const v = b[m];
        if (v === 0) { mark[m] = gen; if (lib >= 0) return -1; lib = m; }
        else if (v === c) { mark[m] = gen; stack[sp++] = m; }
      }
    }
    return lib;
  };
  // alle Gruppen im Atari: flache Liste [Farbe, Freiheit, Farbe, Freiheit, …]
  const gesehen = new Int32Array(N); let gen2 = 0;
  G.ataris = function (b) {
    gen2++; const out = [];
    for (let i = 0; i < N; i++) {
      if (!b[i] || gesehen[i] === gen2) continue;
      const c = b[i]; let sp = 0, lib = -1, libs = 0; gen++;
      stack[sp++] = i; mark[i] = gen; gesehen[i] = gen2;
      while (sp) {
        const k = stack[--sp];
        for (const m of nb[k]) {
          if (mark[m] === gen) continue;
          const v = b[m];
          if (v === 0) { mark[m] = gen; libs++; lib = m; }
          else if (v === c) { mark[m] = gen; gesehen[m] = gen2; stack[sp++] = m; }
        }
      }
      if (libs === 1) out.push(c, lib);
    }
    return out;
  };
  return (GEO[n] = G);
}

function neu(n) { return {n, b: Array(n * n).fill(0), turn: 1, ko: -1, gef: {1: 0, 2: 0}, zug: 0, passen: 0, last: null}; }
function legal(s, i) {
  if (i < 0) return true;
  const g = geo(s.n), b = Int8Array.from(s.b);
  return g.setze(b, i, s.turn, s.ko) >= 0;
}
function ziehen(s, i) {
  const g = geo(s.n);
  if (i < 0) return {n: s.n, b: s.b, turn: 3 - s.turn, ko: -1, gef: s.gef, zug: s.zug + 1, passen: s.passen + 1, last: -1, weg: []};
  const b = Int8Array.from(s.b), weg = [];
  const cap = g.setze(b, i, s.turn, s.ko, weg);
  if (cap < 0) return null;
  const gef = {1: s.gef[1], 2: s.gef[2]}; gef[s.turn] += cap;
  return {n: s.n, b: Array.from(b), turn: 3 - s.turn, ko: g.ko, gef, zug: s.zug + 1, passen: 0, last: i, weg};
}
// Gruppe (alle Steine) bei i
function gruppe(s, i) {
  const g = geo(s.n), c = s.b[i], out = [], seen = new Set([i]), st = [i];
  if (!c) return out;
  while (st.length) { const k = st.pop(); out.push(k); for (const m of g.nb[k]) if (!seen.has(m) && s.b[m] === c) { seen.add(m); st.push(m); } }
  return out;
}
// Flächenzählung; tot = Set toter Steine
function zaehlen(s, tot) {
  const g = geo(s.n), b = s.b.slice();
  if (tot) tot.forEach(i => { b[i] = 0; });
  const gebiet = Array(g.N).fill(0), seen = new Uint8Array(g.N), pkt = {1: 0, 2: 0};
  for (let i = 0; i < g.N; i++) if (b[i]) pkt[b[i]]++;
  for (let i = 0; i < g.N; i++) {
    if (b[i] || seen[i]) continue;
    const reg = [], st = [i]; let rand = 0; seen[i] = 1;
    while (st.length) {
      const k = st.pop(); reg.push(k);
      for (const m of g.nb[k]) { if (b[m]) rand |= b[m]; else if (!seen[m]) { seen[m] = 1; st.push(m); } }
    }
    if (rand === 1 || rand === 2) { reg.forEach(k => { gebiet[k] = rand; }); pkt[rand] += reg.length; }
  }
  pkt[2] += KOMI;
  return {pkt, gebiet, winner: pkt[1] > pkt[2] ? 1 : 2};
}

// ---------- Computer ----------
// Zufallspartie mit zwei Faustregeln: Steine im Atari schlagen, eigene Steine im Atari retten
function zufallspartie(g, b, p, ko, amaf, maxZ, letzt = -1) {
  const N = g.N, leer = new Int32Array(N), at = g.ataris(b);
  let passen = 0, z = 0;
  while (passen < 2 && z < maxZ) {
    let gesetzt = false, n = 0;
    if (letzt >= 0 && b[letzt] === 3 - p) {
      // letzter gegnerischer Stein im Atari: schlagen
      let f = g.einzige(b, letzt);
      // sonst: eigener Nachbar im Atari? retten (halbe Zeit)
      if (f < 0 && Math.random() < .5) for (const m of g.nb[letzt]) if (b[m] === p) { f = g.einzige(b, m); if (f >= 0) break; }
      if (f >= 0 && !g.auge(b, f, p) && g.setze(b, f, p, ko) >= 0) { ko = g.ko; if (amaf && !amaf[f]) amaf[f] = p; gesetzt = true; letzt = f; }
    }
    // erster Zug jeder Seite: Gruppen, die schon zu Beginn im Atari stehen, schlagen oder retten
    if (!gesetzt && z < 2 && at.length) {
      let f = -1;
      for (let k = 0; k < at.length && f < 0; k += 2) if (at[k] === 3 - p && !b[at[k + 1]]) f = at[k + 1];
      for (let k = 0; k < at.length && f < 0; k += 2) if (at[k] === p && !b[at[k + 1]]) f = at[k + 1];
      if (f >= 0 && !g.auge(b, f, p) && g.setze(b, f, p, ko) >= 0) { ko = g.ko; if (amaf && !amaf[f]) amaf[f] = p; gesetzt = true; letzt = f; }
    }
    if (!gesetzt) for (let i = 0; i < N; i++) if (!b[i]) leer[n++] = i;
    while (n) {
      const k = (Math.random() * n) | 0, i = leer[k];
      leer[k] = leer[--n];
      if (g.auge(b, i, p)) continue;
      if (g.setze(b, i, p, ko) >= 0) { ko = g.ko; if (amaf && !amaf[i]) amaf[i] = p; gesetzt = true; letzt = i; break; }
    }
    if (gesetzt) passen = 0; else { passen++; ko = -1; letzt = -1; }
    p = 3 - p; z++;
  }
  // Ende: Steine + Augen
  let s1 = 0, s2 = 0;
  for (let i = 0; i < N; i++) {
    let v = b[i];
    if (!v) { const a = g.nb[i]; let f = 0; for (const m of a) f |= b[m]; v = f === 1 || f === 2 ? f : 0; }
    if (v === 1) s1++; else if (v === 2) s2++;
    b[i] = v; // für die Besitzkarte
  }
  return s1 - s2 - KOMI;
}
// Monte-Carlo-Sucher: lauf(ms) rechnet weiter, fertig() liefert {zug, rate, besitz, spiele, kand, n}
function sucher(s) {
  const g = geo(s.n), N = g.N, p = s.turn, root = Int8Array.from(s.b);
  // Kandidaten mit Vorwissen: Schlagen und Retten gut, Selbst-Atari schlecht (als gedachte Partien)
  const kand = [], vn = [], vw = [];
  for (let i = 0; i < N; i++) {
    if (root[i] || g.auge(root, i, p)) continue;
    let rettet = false;
    for (const m of g.nb[i]) if (root[m] === p && g.einzige(root, m) === i) rettet = true;
    const t = Int8Array.from(root), cap = g.setze(t, i, p, s.ko);
    if (cap < 0) continue;
    const libs = g.frei(t, i, 3);
    let pn = 0, pw = 0;
    if (cap > 0) { pn += 12 + 4 * Math.min(cap, 5); pw += .9 * (12 + 4 * Math.min(cap, 5)); }
    if (rettet && libs >= 2) { pn += 14; pw += 12; }
    if (!cap && libs === 1) { pn += 14; pw += 1; }
    kand.push(i); vn.push(pn); vw.push(pw);
  }
  const K = kand.length, n = Float64Array.from(vn), w = Float64Array.from(vw), an = new Float64Array(N), aw = new Float64Array(N);
  const b = new Int8Array(N), amaf = new Int8Array(N), besitz = new Float32Array(N), maxZ = N * 3;
  kand.forEach((i, k) => { an[i] = vn[k]; aw[i] = vw[k]; });  // Vorwissen auch für die AMAF-Werte
  let spiele = 0;
  function lauf(ms, maxSpiele) {
    if (!K) return;
    const ende = performance.now() + ms;
    while (spiele < maxSpiele && (spiele & 15 || performance.now() < ende)) {
      const T = spiele + 1;
      let best = 0, bv = -1;
      for (let k = 0; k < K; k++) {
        const i = kand[k], nk = n[k];
        const beta = Math.sqrt(600 / (3 * nk + 600));
        const r = nk ? w[k] / nk : .5, ar = an[i] ? aw[i] / an[i] : .5;
        const v = (1 - beta) * r + beta * ar + .25 * Math.sqrt(Math.log(T + 1) / (nk + 1));
        if (v > bv) { bv = v; best = k; }
      }
      b.set(root); amaf.fill(0);
      const i0 = kand[best];
      g.setze(b, i0, p, s.ko); amaf[i0] = p;
      const d = zufallspartie(g, b, 3 - p, g.ko, amaf, maxZ, i0);
      const ds = p === 1 ? d : -d, sieg = (ds > 0 ? .88 : 0) + .12 * (.5 + .5 * Math.tanh(ds / (N / 10)));
      n[best]++; w[best] += sieg;
      for (let i = 0; i < N; i++) { if (amaf[i] === p) { an[i]++; aw[i] += sieg; } besitz[i] += b[i] === 1 ? 1 : b[i] === 2 ? -1 : 0; }
      spiele++;
    }
  }
  function fertig() {
    const bs = new Float32Array(N);
    for (let i = 0; i < N; i++) bs[i] = besitz[i] / Math.max(1, spiele);
    if (!K) return {zug: -1, rate: .5, besitz: bs, spiele, kand, n};
    let bk = 0; for (let k = 1; k < K; k++) if (n[k] > n[bk]) bk = k;
    return {zug: kand[bk], rate: n[bk] ? w[bk] / n[bk] : .5, besitz: bs, spiele, kand, n};
  }
  return {lauf, fertig, get spiele() { return spiele; }};
}
function suche(s, ms, maxSpiele) { const q = sucher(s); q.lauf(ms, maxSpiele); return q.fertig(); }
// tote Steine schätzen: Gruppen, deren Punkte meist dem Gegner gehören
function totSchaetzen(s, ms = 400) {
  const g = geo(s.n), N = g.N, besitz = new Float32Array(N);
  const b = new Int8Array(N), ende = performance.now() + ms;
  let k = 0;
  while (k < 40 || (performance.now() < ende && k < 1500)) {
    b.set(s.b); zufallspartie(g, b, k & 1 ? 3 - s.turn : s.turn, -1, null, N * 3, k & 1 ? -1 : s.last != null ? s.last : -1);
    for (let i = 0; i < N; i++) besitz[i] += b[i] === 1 ? 1 : b[i] === 2 ? -1 : 0;
    k++;
  }
  // leere Gebiete: welche Farben grenzen an, wie gross
  const reg = new Int32Array(N).fill(-1), regRand = [], regGr = [];
  for (let i = 0; i < N; i++) {
    if (s.b[i] || reg[i] >= 0) continue;
    const id = regRand.length, st = [i]; let rand = 0, gr = 0; reg[i] = id;
    while (st.length) { const q = st.pop(); gr++; for (const m of g.nb[q]) { if (s.b[m]) rand |= s.b[m]; else if (reg[m] < 0) { reg[m] = id; st.push(m); } } }
    regRand.push(rand); regGr.push(gr);
  }
  // Gruppe tot: gehört in den Zufallspartien meist dem Gegner und hat keine zwei eigenen Augen / kein grosses eigenes Gebiet
  const tot = new Set(), gesehen = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const v = s.b[i]; if (!v || gesehen[i]) continue;
    const grp = gruppe(s, i); let sum = 0;
    const eigene = new Set();
    grp.forEach(j => { gesehen[j] = 1; sum += besitz[j] / k; for (const m of g.nb[j]) if (!s.b[m] && regRand[reg[m]] === v) eigene.add(reg[m]); });
    const gegner = (v === 1 ? -sum : sum) / grp.length;
    const augen = eigene.size, gross = [...eigene].some(r => regGr[r] >= 7);
    if (augen >= 2 || gross) continue;
    if (gegner > (augen === 1 ? .3 : .05)) grp.forEach(j => tot.add(j));
  }
  return tot;
}
// Bedenkzeit und Rechenmenge je Brettgrösse
const ZEIT = {9: [0, 900, 2200], 13: [0, 1200, 2800], 19: [0, 1500, 3500]};
const LEHRLING = {9: 300, 13: 500, 19: 900};
function plan(s, stufe, ms) {
  const z = ZEIT[s.n] || ZEIT[19];
  return stufe === 0 ? {ms: ms != null ? Math.max(ms, 400) : 2500, max: LEHRLING[s.n] || 900} : {ms: ms != null ? ms : z[stufe], max: 1e9};
}
function entscheiden(s, stufe, r) {
  const g = geo(s.n);
  if (r.zug < 0) return -1;
  // keine umstrittenen Punkte mehr: passen (eigenes Gebiet füllen oder in totem Gebiet spielen bringt nichts)
  const sign = s.turn === 1 ? 1 : -1;
  const offen = r.kand.filter(i => Math.abs(r.besitz[i]) < .7 || (sign * r.besitz[i] < 0 && sign * r.besitz[i] > -.85));
  if (!offen.length && s.zug > g.N * .4) return -1;
  // Gegner hat gepasst und wir liegen vorne: auch passen
  if (s.passen && s.zug > g.N * .4) {
    const tot = totSchaetzen(s, 250), z = zaehlen(s, tot);
    if (z.winner === s.turn) return -1;
  }
  if (stufe === 0) {
    // Lehrling: unter den drei meistbesuchten zufällig
    const order = r.kand.map((i, k) => [i, r.n[k]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return order[(Math.random() * order.length) | 0][0];
  }
  return r.zug;
}
function computer(s, stufe, ms) {
  const pl = plan(s, stufe, ms);
  return entscheiden(s, stufe, suche(s, pl.ms, pl.max));
}
// wie computer, rechnet aber in kleinen Stücken (Bildschirm bleibt flüssig)
async function computerAsync(s, stufe, ms) {
  const pl = plan(s, stufe, ms), q = sucher(s), ende = performance.now() + pl.ms;
  while (q.spiele < pl.max && performance.now() < ende) {
    q.lauf(Math.min(45, ende - performance.now()), pl.max);
    await new Promise(r => setTimeout(r, 0));
  }
  return entscheiden(s, stufe, q.fertig());
}

window.Go = {KOMI, STUFEN, geo, neu, legal, ziehen, gruppe, zaehlen, totSchaetzen, suche, computer, computerAsync};
})();
