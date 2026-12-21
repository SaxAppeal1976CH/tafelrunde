// Roboter-Labor, Regeln: Felder, Befehle ausführen, Stufen. Reine Logik ohne Bild.
// Befehle: v geradeaus · l links drehen · r rechts drehen · h hüpfen (eine Stufe hinauf/hinab oder über ein Loch)
//          w wiederholen (n Mal) · z bis zum Ziel wiederholen · a wenn blaues Feld · c wenn rosa Feld · p Paket (eigener Befehl)
(function (G) {
'use strict';
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];   // Richtung 0 Norden, 1 Osten, 2 Süden, 3 Westen
const HUELLE = {w: 1, z: 1, a: 1, c: 1};
const GRENZE = 700;

// Lösung als Text: "w3(vrvl)vv" ↔ Bausteine
function lesen(s) {
  let i = 0;
  const liste = () => { const L = []; while (i < s.length && s[i] !== ')') { const t = s[i++], b = {t}; if (t === 'w') b.n = +s[i++]; if (HUELLE[t]) { i++; b.b = liste(); i++; } L.push(b); } return L; };
  return liste();
}
const schreiben = L => L.map(b => b.t + (b.t === 'w' ? b.n : '') + (HUELLE[b.t] ? '(' + schreiben(b.b) + ')' : '')).join('');
const zahl = L => L.reduce((s, b) => s + 1 + (b.b ? zahl(b.b) : 0), 0);

// ---------- Stufen ----------
// f Feld (Höhe 1–4, Punkt = Loch), s Start [x, y, Richtung], z Ziel, d Kristalle, a blaue / c rosa Felder, b erlaubte Bausteine, l Lösung (| trennt das Paket), m Platz
const E = 1, N = 0, S = 2;
const STUFEN = [
  {k: 'Erste Schritte', t: 'Los geht’s', h: 'Tippe dreimal auf «Geradeaus» und dann auf Start.', f: ['1111'], s: [0, 0, E], z: [3, 0], b: 'v', l: 'vvv'},
  {t: 'Um die Ecke', h: 'Drehen heisst: Der Roboter dreht sich auf der Stelle.', f: ['111', '..1', '..1'], s: [0, 0, E], z: [2, 2], b: 'vr', l: 'vvrvv'},
  {t: 'Links oder rechts?', h: 'Links und rechts gilt aus der Sicht des Roboters.', f: ['..1', '..1', '111'], s: [0, 2, E], z: [2, 0], b: 'vlr', l: 'vvlvv'},
  {t: 'Treppenweg', f: ['11..', '.11.', '..11'], s: [0, 0, E], z: [3, 2], b: 'vlr', l: 'vrvlvrvlv'},
  {t: 'Aussen herum', f: ['111', '1.1', '1.1'], s: [0, 2, N], z: [2, 2], b: 'vlr', l: 'vvrvvrvv'},
  {t: 'Verkehrt herum', h: 'Der Roboter schaut in die falsche Richtung. Zweimal drehen heisst umkehren.', f: ['1.1', '111', '1..'], s: [0, 2, S], z: [2, 0], b: 'vlr', l: 'rrvrvvlv'},

  {k: 'Hüpfen', t: 'Eine Stufe', h: 'Neu: Hüpfen. Damit kommt er eine Stufe hinauf oder hinab.', f: ['1122'], s: [0, 0, E], z: [3, 0], b: 'vh', l: 'vhv'},
  {t: 'Über den Berg', f: ['12321'], s: [0, 0, E], z: [4, 0], b: 'vh', l: 'hhhh'},
  {t: 'Das Loch', h: 'Hüpfen geht auch über ein Loch.', f: ['11.11'], s: [0, 0, E], z: [4, 0], b: 'vh', l: 'vhv'},
  {t: 'Auf der Mauer', f: ['12.', '.2.', '.21'], s: [0, 0, E], z: [2, 2], b: 'vlrh', l: 'hrvvlh'},
  {t: 'Hinüber und hinauf', f: ['1.1', '..2', '..3'], s: [0, 0, E], z: [2, 2], b: 'vlrh', l: 'hrhh'},
  {t: 'Gipfeltour', f: ['111..', '..2..', '..3..', '..2.1'], s: [0, 0, E], z: [4, 3], b: 'vlrh', l: 'vvrhhhlh'},

  {k: 'Kristalle', t: 'Erst zurück', h: 'Neu: Kristalle. Das Ziel öffnet sich erst, wenn alle eingesammelt sind.', f: ['11111'], s: [2, 0, E], z: [4, 0], d: [[0, 0]], b: 'vlr', l: 'rrvvrrvvvv'},
  {t: 'Links und rechts', f: ['.1.', '111', '.1.', '.1.'], s: [1, 3, N], z: [1, 0], d: [[0, 1], [2, 1]], b: 'vlr', l: 'vvlvrrvvrrvrv'},
  {t: 'Rundweg', f: ['1121', '1..1', '1211'], s: [0, 0, E], z: [0, 1], d: [[2, 0], [3, 2], [1, 2]], b: 'vlrh', l: 'vhhrvvrvhhrv'},
  {t: 'Schatz auf dem Turm', f: ['3.1', '2.1', '111'], s: [2, 0, S], z: [1, 2], d: [[0, 0]], b: 'vlrh', l: 'vrhrhllhhlv'},

  {k: 'Wiederholen', t: 'Immer weiter', h: 'Neu: Wiederholen. Lege «Geradeaus» hinein und stelle die Zahl ein.', f: ['11111111'], s: [0, 0, E], z: [7, 0], b: 'vw', l: 'w7(v)', m: 3},
  {t: 'Lange Treppe', h: 'Suche das Muster, das sich wiederholt.', f: ['11...', '.11..', '..11.', '...11', '....1'], s: [0, 0, E], z: [4, 4], b: 'vlrw', l: 'w4(vrvl)', m: 7},
  {t: 'Im Viereck', h: 'Eine Wiederholung passt auch in eine Wiederholung.', f: ['1111', '1..1', '1..1', '1111'], s: [0, 0, E], z: [0, 1], d: [[3, 0], [3, 3], [0, 3]], b: 'vlrw', l: 'w4(w3(v)r)', m: 6},
  {t: 'Bergsteiger', f: ['11223344'], s: [0, 0, E], z: [7, 0], b: 'vhw', l: 'w4(vh)', m: 5},
  {t: 'Trittsteine', f: ['1.1.1.1', '......1', '......1', '......1'], s: [0, 0, E], z: [6, 3], b: 'vlrhw', l: 'w3(h)rw3(v)', m: 6},
  {t: 'Schlangenweg', f: ['11111', '....1', '11111', '1....', '11111'], s: [0, 0, E], z: [4, 4], b: 'vlrw', l: 'w4(v)rvvrw4(v)lvvlw4(v)', m: 16},
  {t: 'Wendeltreppe', f: ['11..', '.22.', '..33', '...4'], s: [0, 0, E], z: [3, 3], b: 'vlrhw', l: 'w3(vrhl)', m: 7},
  {t: 'Der Kamm', f: ['1.1.1', '11111'], s: [0, 1, N], z: [4, 1], d: [[0, 0], [2, 0], [4, 0]], b: 'vlrw', l: 'w3(vrrvlvvl)', m: 11},

  {k: 'Eigener Befehl', t: 'Zwei Treppen', h: 'Neu: das Paket. Baue darin einen eigenen Befehl und benutze ihn mehrmals.', f: ['11.....', '.11....', '..1111.', '.....11', '......1'], s: [0, 0, E], z: [6, 4], b: 'vlrp', l: 'ppvvpp|vrvl', m: 7, mp: 5},
  {t: 'Inselrunde', f: ['1.11', '1...', '...1', '11.1'], s: [0, 0, E], z: [0, 1], d: [[3, 0], [3, 3], [0, 3]], b: 'vlrhp', l: 'pppp|hvr', m: 5, mp: 4},
  {t: 'Seitenarme', h: 'Hin und zurück ist immer gleich: ein guter Fall für das Paket.', f: ['.1.1.', '11111', '.1.1.'], s: [0, 1, E], z: [4, 1], d: [[1, 0], [1, 2], [3, 0], [3, 2]], b: 'vlrwp', l: 'w2(vlpprv)|vrrv', m: 9, mp: 5},
  {t: 'Zwei Türme', f: ['3.3', '2.2', '111'], s: [0, 2, N], z: [1, 2], d: [[0, 0], [2, 0]], b: 'vlrhwp', l: 'plvvlprv|hhrrhh', m: 10, mp: 7},
  {t: 'Die Blume', f: ['..1..', '..1..', '11111', '..1..', '..1..'], s: [2, 2, E], z: [2, 2], d: [[4, 2], [2, 4], [0, 2], [2, 0]], b: 'vlrwp', l: 'w4(pl)|vvrrvv', m: 5, mp: 7},
  {t: 'Über die Kuppe', f: ['11.....', '.22....', '..3.33.', '.....22', '......1'], s: [0, 0, E], z: [6, 4], d: [[4, 2]], b: 'vlrhp', l: 'pphpp|vrhl', m: 6, mp: 5},

  {k: 'Mitdenken', t: 'Bis zum Ziel', h: 'Neu: «Bis zum Ziel» wiederholt so lange, bis er dort ist.', f: ['111111111'], s: [0, 0, E], z: [8, 0], b: 'vz', l: 'z(v)', m: 3},
  {t: 'Blau heisst rechts', h: 'Neu: «Wenn blau» wird nur auf blauen Feldern ausgeführt.', f: ['11111', '....1', '.1..1', '.1111'], s: [0, 0, E], z: [1, 2], a: [[4, 0], [4, 3], [1, 3]], b: 'vlrza', l: 'z(va(r))', m: 6},
  {t: 'Zwei Farben', f: ['111....', '..1..11', '..1111.'], s: [0, 0, E], z: [6, 1], a: [[2, 0], [5, 1]], c: [[2, 2], [5, 2]], b: 'vlrzac', l: 'z(va(r)c(l))', m: 8},
  {t: 'Sprungfelder', f: ['1122', '...2', '....', '...2', '1122'], s: [0, 0, E], z: [0, 4], a: [[1, 0], [3, 1], [2, 4]], c: [[3, 0], [3, 4]], b: 'vlrhzac', l: 'z(va(h)c(r))', m: 8},
  {t: 'Nur bei Blau pflücken', f: ['.1.11.', '111111'], s: [0, 1, E], z: [5, 1], d: [[1, 0], [3, 0], [4, 0]], a: [[1, 1], [3, 1], [4, 1]], b: 'vlrzap', l: 'z(va(p))|lvrrvl', m: 6, mp: 7},
  {t: 'Turmweg', f: ['....33', '..223.', '..2...', '112...'], s: [0, 3, E], z: [5, 0], a: [[2, 1], [4, 0]], c: [[1, 3], [3, 1]], b: 'vlrhzac', l: 'z(va(r)c(hl))', m: 9},
  {t: 'Irrgarten', f: ['1111...', '...1.11', '.111.1.', '.1...1.', '.11111.'], s: [0, 0, E], z: [6, 1], d: [[2, 0], [2, 2], [3, 4], [5, 2]], a: [[3, 0], [3, 2], [5, 1]], c: [[1, 2], [1, 4], [5, 4]], b: 'vlrzac', l: 'z(va(r)c(l))', m: 8},
  {t: 'Turmpflücker', f: ['.3.3..', '.2.2..', '111111'], s: [0, 2, E], z: [5, 2], d: [[1, 0], [3, 0]], a: [[1, 2], [3, 2]], b: 'vlrhwzap', l: 'z(va(lpl))|hhrrhh', m: 8, mp: 7},
  {t: 'Putzroboter', h: 'Jedes Feld muss sauber werden.', f: ['1111', '1111', '1111', '1111'], s: [0, 0, E], z: [0, 3], d: [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3]], b: 'vlrwp', l: 'w2(w3(v)rvrw3(v)lvl)', m: 13, mp: 6},
  {t: 'Meisterstück', f: ['...1..1.', '11.11.11', '.......1', '.......1'], s: [0, 1, E], z: [7, 3], d: [[3, 0], [6, 0]], a: [[7, 1]], c: [[1, 1], [4, 1]], b: 'vlrhwzacp', l: 'z(va(r)c(p))|hlvrrvl', m: 8, mp: 8}
];

function welt(q, nr) {
  const h = q.f.length, w = Math.max(...q.f.map(r => r.length)), H = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H.push(+(q.f[y][x] || 0) || 0);
  const i = p => p[1] * w + p[0], [haupt, paket] = q.l.split('|').map(lesen), ziel = zahl(haupt) + zahl(paket || []);
  return {nr, w, h, H, start: {x: q.s[0], y: q.s[1], r: q.s[2]}, ziel: {x: q.z[0], y: q.z[1]}, kristalle: (q.d || []).map(i), blau: new Set((q.a || []).map(i)), rosa: new Set((q.c || []).map(i)), erlaubt: q.b, titel: q.t, hilfe: q.h || '',
    loesung: {haupt, paket: paket || []}, best: ziel, platz: q.m || zahl(haupt) + 4, platzP: q.b.includes('p') ? q.mp || 6 : 0};
}

// ---------- Freie Stufen ab 41: Weg würfeln, Lösung daraus ----------
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function wuerfeln(nr) {
  const W = 7, HH = 6, n = 9 + Math.min(8, Math.floor((nr - 41) / 4));
  for (let v = 0; v < 400; v++) {
    const z = rng(nr * 7919 + v * 104729), F = new Map(), d = [], key = (x, y) => y * W + x, frei = (x, y) => x >= 0 && y >= 0 && x < W && y < HH && !F.has(key(x, y));
    let x = 0, y = 1 + Math.floor(z() * (HH - 2)), r = 1, h = 1 + Math.floor(z() * 2), i = 0; const y0s = y; F.set(key(x, y), h);
    for (; i < n; i++) {
      // Richtung: geradeaus bevorzugt, sonst eine freie Seite
      const R = [r, (r + 1) % 4, (r + 3) % 4].filter(q => frei(x + DX[q], y + DY[q])); if (!R.length) break;
      if (!R.includes(r) || (i && z() < .36)) { const S = R.filter(q => q !== r); if (S.length) r = S[Math.floor(z() * S.length)]; }
      const p = x + DX[r], q = y + DY[r], w = z();
      if (w < .16 && frei(p + DX[r], q + DY[r])) { F.set(key(p, q), 0); x = p + DX[r]; y = q + DY[r]; }
      else { if (w < .42) h += h === 1 ? 1 : h === 4 ? -1 : z() < .5 ? 1 : -1; x = p; y = q; }
      F.set(key(x, y), h); if (z() < .24 && i < n - 1 && d.length < 6) d.push([x, y]);
    }
    if (i < n || !d.length) continue;
    const Z = [...F.keys()].map(k => [k % W, Math.floor(k / W)]), x0 = Math.min(...Z.map(p => p[0])), x1 = Math.max(...Z.map(p => p[0])), y0 = Math.min(...Z.map(p => p[1])), y1 = Math.max(...Z.map(p => p[1])), f = [], um = p => [p[0] - x0, p[1] - y0];
    for (let b = y0; b <= y1; b++) { let t = ''; for (let a = x0; a <= x1; a++) t += F.get(key(a, b)) || '.'; f.push(t); }
    const q = {t: 'Freie Stufe', f, s: [...um([0, y0s]), 1], z: um([x, y]), d: d.map(um), b: 'vlrhwp', l: 'v', m: 24, mp: 8}, kurz = kuerzester(welt(q, nr));
    if (!kurz || kurz.length < n) continue;
    q.l = kurz; q.m = Math.max(16, kurz.length + 2); return welt(q, nr);
  }
  return welt(STUFEN[(nr - 1) % STUFEN.length], nr);
}
// links-rechts gespiegelt (für das Duell, damit bekannte Aufgaben neu aussehen)
function spiegel(nr, ja = true) {
  const q = STUFEN[nr - 1]; if (!ja) return welt(q, nr); const w = Math.max(...q.f.map(r => r.length)), x = p => [w - 1 - p[0], p[1]];
  return welt({...q, h: '', f: q.f.map(r => [...r.padEnd(w, '.')].reverse().join('')), s: [w - 1 - q.s[0], q.s[1], (4 - q.s[2]) % 4], z: x(q.z), d: (q.d || []).map(x), a: (q.a || []).map(x), c: (q.c || []).map(x), l: q.l.replace(/[lr]/g, t => (t === 'l' ? 'r' : 'l'))}, nr);
}
const stufe = nr => nr <= STUFEN.length ? welt(STUFEN[nr - 1], nr) : wuerfeln(nr);
const kapitel = nr => { for (let i = Math.min(nr, STUFEN.length) - 1; i >= 0; i--) if (STUFEN[i].k) return nr > STUFEN.length ? 'Freie Stufen' : STUFEN[i].k; return ''; };

// ---------- Ausführen ----------
const hoehe = (L, x, y) => x < 0 || y < 0 || x >= L.w || y >= L.h ? 0 : L.H[y * L.w + x];
function schritt(L, Z, t) {   // ein Befehl; Z = {x, y, r, rest (Set)}; gibt {typ, von, nach, ok, grund, weit}
  const von = {x: Z.x, y: Z.y, r: Z.r}, o = {typ: t, von, ok: true}; if (t === 'l') Z.r = (Z.r + 3) % 4; else if (t === 'r') Z.r = (Z.r + 1) % 4;
  else { const x = Z.x + DX[Z.r], y = Z.y + DY[Z.r], h0 = hoehe(L, Z.x, Z.y), h1 = hoehe(L, x, y), h2 = hoehe(L, x + DX[Z.r], y + DY[Z.r]);
    if (t === 'v') { if (!h1) { o.ok = false; o.grund = 'loch'; } else if (h1 !== h0) { o.ok = false; o.grund = h1 > h0 ? 'hoch' : 'tief'; } else { Z.x = x; Z.y = y; } }
    else if (h1 && Math.abs(h1 - h0) === 1) { Z.x = x; Z.y = y; } else if (h1 && h1 === h0) o.stelle = true; else if (h1) { o.ok = false; o.grund = h1 > h0 ? 'zuhoch' : 'zutief'; } else if (h2 && Math.abs(h2 - h0) <= 1) { Z.x = x + DX[Z.r]; Z.y = y + DY[Z.r]; o.weit = true; } else { o.ok = false; o.grund = 'weit'; } }
  o.nach = {x: Z.x, y: Z.y, r: Z.r}; const i = Z.y * L.w + Z.x; if (o.ok && Z.rest.has(i)) { Z.rest.delete(i); o.kristall = i; } o.ziel = o.ok && !Z.rest.size && Z.x === L.ziel.x && Z.y === L.ziel.y; return o;
}
const anfang = L => ({x: L.start.x, y: L.start.y, r: L.start.r, rest: new Set(L.kristalle)});
// Programm Schritt für Schritt: liefert {b: Baustein, ...Schritt}, {b, frage, ja}, {ende: 'fertig' | 'endlos' | 'tief'}
function* lauf(L, haupt, paket) {
  const Z = anfang(L); let n = 0, leer = 0;
  function* liste(P, tiefe) {
    if (tiefe > 12) return 'tief';
    for (const b of P) {
      if (b.t === 'p') { yield {b, paket: true}; const q = yield* liste(paket, tiefe + 1); if (q) return q; }
      else if (b.t === 'w' || b.t === 'z') { for (let i = 0; b.t === 'z' || i < b.n; i++) { yield {b, runde: i + 1}; const m = n; const q = yield* liste(b.b, tiefe); if (q) return q; if (m === n && ++leer > 40) return 'endlos'; if (n > GRENZE) return 'endlos'; } }
      else if (b.t === 'a' || b.t === 'c') { const ja = (b.t === 'a' ? L.blau : L.rosa).has(Z.y * L.w + Z.x); yield {b, frage: true, ja}; if (ja) { const q = yield* liste(b.b, tiefe); if (q) return q; } }
      else { if (++n > GRENZE) return 'endlos'; const o = schritt(L, Z, b.t); o.b = b; yield o; if (!o.ok) return 'halt'; if (o.ziel) return 'ziel'; }
    }
    return null;
  }
  const q = yield* liste(haupt, 0); yield {ende: q || 'fertig', rest: Z.rest.size, da: Z.x === L.ziel.x && Z.y === L.ziel.y};
}
function pruefen(L, haupt, paket) { let s = 0, e = null, letzter = null; for (const o of lauf(L, haupt, paket)) { if (o.ende) e = o; else if (o.typ) { s++; letzter = o; } } return {ziel: e.ende === 'ziel', ende: e.ende, schritte: s, grund: letzter && letzter.grund, rest: e.rest}; }
// kürzeste Befehlsfolge ohne Wiederholungen (Breitensuche), für Tipps und Prüfung
function kuerzester(L) {
  const K = L.kristalle, key = (x, y, r, m) => ((m * L.h + y) * L.w + x) * 4 + r, a = anfang(L); let m0 = 0; K.forEach((k, i) => { if (k === a.y * L.w + a.x) m0 |= 1 << i; }); const voll = (1 << K.length) - 1, von = new Map([[key(a.x, a.y, a.r, m0), null]]); let R = [[a.x, a.y, a.r, m0]]; if (K.length > 12) return null;
  while (R.length) { const Q = []; for (const [x, y, r, m] of R) for (const t of 'vlrh') { if (!L.erlaubt.includes(t)) continue; const Z = {x, y, r, rest: new Set()}, o = schritt(L, Z, t); if (!o.ok || o.stelle) continue; let q = m; K.forEach((k, i) => { if (k === Z.y * L.w + Z.x) q |= 1 << i; }); const s = key(Z.x, Z.y, Z.r, q); if (von.has(s)) continue; von.set(s, [key(x, y, r, m), t]); if (q === voll && Z.x === L.ziel.x && Z.y === L.ziel.y) { let p = '', k = s; while (von.get(k)) { p = von.get(k)[1] + p; k = von.get(k)[0]; } return p; } Q.push([Z.x, Z.y, Z.r, q]); } R = Q; }
  return null;
}
G.RoboterRegeln = {STUFEN, stufe, spiegel, kapitel, lesen, schreiben, zahl, lauf, pruefen, kuerzester, schritt, anfang, hoehe, HUELLE, DX, DY};
})(typeof window === 'undefined' ? globalThis : window);
