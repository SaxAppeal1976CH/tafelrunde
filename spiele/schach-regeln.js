// Schachregeln: legale Züge, Schach/Matt/Patt, Remis-Regeln, Notation.
// Feld-Index 0..63: a1 = 0, h1 = 7, a8 = 56. Figuren: PNBRQK (Weiss), pnbrqk (Schwarz).
(function () {
'use strict';
const FILES = 'abcdefgh';
const sqName = i => FILES[i & 7] + ((i >> 3) + 1);
const sqIndex = s => FILES.indexOf(s[0]) + (s.charCodeAt(1) - 49) * 8;
const colorOf = p => p ? (p === p.toUpperCase() ? 'w' : 'b') : null;
const N_OFF = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const K_OFF = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function fromFEN(fen) {
  const [pos, turn, cas, ep, half, full] = fen.trim().split(/\s+/);
  const b = new Array(64).fill(null);
  pos.split('/').forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += +ch; else { b[(7 - r) * 8 + f] = ch; f++; }
    }
  });
  return {b, turn: turn || 'w', castle: cas && cas !== '-' ? cas : '', ep: ep && ep !== '-' ? sqIndex(ep) : -1,
    half: +half || 0, full: +full || 1, hist: []};
}
function toFEN(s, short) {
  let out = '';
  for (let r = 7; r >= 0; r--) {
    let e = 0;
    for (let f = 0; f < 8; f++) {
      const p = s.b[r * 8 + f];
      if (!p) e++; else { if (e) out += e; e = 0; out += p; }
    }
    if (e) out += e;
    if (r) out += '/';
  }
  out += ' ' + s.turn + ' ' + (s.castle || '-') + ' ' + (s.ep >= 0 ? sqName(s.ep) : '-');
  return short ? out : out + ' ' + s.half + ' ' + s.full;
}

// Wird Feld sq von Farbe «by» angegriffen?
function attacked(b, sq, by) {
  const f0 = sq & 7, r0 = sq >> 3, up = by === 'w';
  const at = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8 ? b[r * 8 + f] : undefined;
  const P = up ? 'P' : 'p', N = up ? 'N' : 'n', B = up ? 'B' : 'b', R = up ? 'R' : 'r', Q = up ? 'Q' : 'q', K = up ? 'K' : 'k';
  const pr = up ? r0 - 1 : r0 + 1;
  if (at(f0 - 1, pr) === P || at(f0 + 1, pr) === P) return true;
  for (const [df, dr] of N_OFF) if (at(f0 + df, r0 + dr) === N) return true;
  for (const [df, dr] of K_OFF) if (at(f0 + df, r0 + dr) === K) return true;
  for (const [dirs, a, c] of [[DIAG, B, Q], [ORTHO, R, Q]]) {
    for (const [df, dr] of dirs) {
      let f = f0 + df, r = r0 + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        const p = b[r * 8 + f];
        if (p) { if (p === a || p === c) return true; break; }
        f += df; r += dr;
      }
    }
  }
  return false;
}
const kingSq = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
// Ohne König (Übungen des Schachlehrers) gibt es kein Schach
const inCheck = (s, c = s.turn) => { const k = kingSq(s.b, c); return k >= 0 && attacked(s.b, k, c === 'w' ? 'b' : 'w'); };

function pseudo(s) {
  const b = s.b, me = s.turn, op = me === 'w' ? 'b' : 'w', mv = [];
  const add = (from, to, flag = '') => {
    const p = b[from];
    if ((p === 'P' && to >= 56) || (p === 'p' && to < 8)) for (const q of 'qrbn') mv.push({from, to, promo: q, flag});
    else mv.push({from, to, flag});
  };
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p || colorOf(p) !== me) continue;
    const t = p.toLowerCase(), f0 = i & 7, r0 = i >> 3;
    if (t === 'p') {
      const d = me === 'w' ? 1 : -1, r1 = r0 + d, startR = me === 'w' ? 1 : 6;
      if (r1 >= 0 && r1 < 8 && !b[r1 * 8 + f0]) {
        add(i, r1 * 8 + f0);
        if (r0 === startR && !b[(r0 + 2 * d) * 8 + f0]) mv.push({from: i, to: (r0 + 2 * d) * 8 + f0, flag: 'd'});
      }
      for (const df of [-1, 1]) {
        const f = f0 + df; if (f < 0 || f > 7 || r1 < 0 || r1 > 7) continue;
        const to = r1 * 8 + f;
        if (b[to] && colorOf(b[to]) === op) add(i, to, 'c');
        else if (to === s.ep) mv.push({from: i, to, flag: 'e'});
      }
    } else if (t === 'n' || t === 'k') {
      for (const [df, dr] of t === 'n' ? N_OFF : K_OFF) {
        const f = f0 + df, r = r0 + dr; if (f < 0 || f > 7 || r < 0 || r > 7) continue;
        const to = r * 8 + f;
        if (!b[to]) add(i, to); else if (colorOf(b[to]) === op) add(i, to, 'c');
      }
      if (t === 'k') {
        const home = me === 'w' ? 4 : 60, [cK, cQ] = me === 'w' ? ['K', 'Q'] : ['k', 'q'], R = me === 'w' ? 'R' : 'r';
        if (i === home && !attacked(b, home, op)) {
          if (s.castle.includes(cK) && b[home + 3] === R && !b[home + 1] && !b[home + 2] && !attacked(b, home + 1, op) && !attacked(b, home + 2, op))
            mv.push({from: i, to: home + 2, flag: 'k'});
          if (s.castle.includes(cQ) && b[home - 4] === R && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(b, home - 1, op) && !attacked(b, home - 2, op))
            mv.push({from: i, to: home - 2, flag: 'q'});
        }
      }
    } else {
      const dirs = t === 'b' ? DIAG : t === 'r' ? ORTHO : DIAG.concat(ORTHO);
      for (const [df, dr] of dirs) {
        let f = f0 + df, r = r0 + dr;
        while (f >= 0 && f < 8 && r >= 0 && r < 8) {
          const to = r * 8 + f;
          if (!b[to]) add(i, to); else { if (colorOf(b[to]) === op) add(i, to, 'c'); break; }
          f += df; r += dr;
        }
      }
    }
  }
  return mv;
}

function play(s, m) {
  const b = s.b.slice(), p = b[m.from], me = s.turn, cap = m.flag === 'e' ? b[m.to + (me === 'w' ? -8 : 8)] : b[m.to];
  b[m.to] = m.promo ? (me === 'w' ? m.promo.toUpperCase() : m.promo) : p; b[m.from] = null;
  if (m.flag === 'e') b[m.to + (me === 'w' ? -8 : 8)] = null;
  if (m.flag === 'k') { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = null; }
  if (m.flag === 'q') { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = null; }
  let c = s.castle;
  const strip = chars => { for (const ch of chars) c = c.replace(ch, ''); };
  if (p === 'K') strip('KQ'); if (p === 'k') strip('kq');
  for (const sq of [m.from, m.to]) {
    if (sq === 0) strip('Q'); if (sq === 7) strip('K'); if (sq === 56) strip('q'); if (sq === 63) strip('k');
  }
  const n = {b, turn: me === 'w' ? 'b' : 'w', castle: c, ep: m.flag === 'd' ? (m.from + m.to) >> 1 : -1,
    half: p.toLowerCase() === 'p' || cap ? 0 : s.half + 1, full: s.full + (me === 'b' ? 1 : 0), hist: s.hist};
  n.hist = s.hist.concat([toFEN(s, true)]);
  return n;
}

function moves(s) {
  const out = [];
  for (const m of pseudo(s)) {
    const n = play(s, m);
    if (!inCheck(n, s.turn)) out.push(m);
  }
  return out;
}

function insufficient(b) {
  const pcs = b.map((p, i) => [p, i]).filter(([p]) => p && p.toLowerCase() !== 'k');
  if (!pcs.length) return true;
  if (pcs.length === 1 && 'nNbB'.includes(pcs[0][0])) return true;
  if (pcs.every(([p]) => 'bB'.includes(p))) {
    const col = pcs.map(([, i]) => ((i & 7) + (i >> 3)) % 2);
    return col.every(x => x === col[0]);
  }
  return false;
}

// Spielstand: null = läuft, sonst {end, winner}
function status(s) {
  const ms = moves(s);
  if (!ms.length) return inCheck(s) ? {end: 'matt', winner: s.turn === 'w' ? 'b' : 'w'} : {end: 'patt', winner: null};
  if (s.half >= 100) return {end: '50 Züge', winner: null};
  if (insufficient(s.b)) return {end: 'zu wenig Material', winner: null};
  const key = toFEN(s, true);
  if (s.hist.filter(h => h === key).length >= 2) return {end: 'Stellungswiederholung', winner: null};
  return null;
}

// Kurznotation mit deutschen Figurenbuchstaben (K D T L S)
const DE = {k: 'K', q: 'D', r: 'T', b: 'L', n: 'S'};
function san(s, m, de = true) {
  const p = s.b[m.from], t = p.toLowerCase();
  let out;
  if (m.flag === 'k') out = 'O-O';
  else if (m.flag === 'q') out = 'O-O-O';
  else {
    const cap = m.flag === 'c' || m.flag === 'e';
    if (t === 'p') out = (cap ? FILES[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + (de ? DE[m.promo] : m.promo.toUpperCase()) : '');
    else {
      const others = moves(s).filter(o => o.to === m.to && o.from !== m.from && s.b[o.from] === p);
      let dis = '';
      if (others.length) {
        const sameF = others.some(o => (o.from & 7) === (m.from & 7)), sameR = others.some(o => (o.from >> 3) === (m.from >> 3));
        dis = !sameF ? FILES[m.from & 7] : !sameR ? String((m.from >> 3) + 1) : sqName(m.from);
      }
      out = (de ? DE[t] : t.toUpperCase()) + dis + (cap ? 'x' : '') + sqName(m.to);
    }
  }
  const n = play(s, m);
  if (inCheck(n)) out += moves(n).length ? '+' : '#';
  return out;
}

const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
const fromUci = (s, u) => moves(s).find(m => uci(m) === u) || null;

function perft(s, d) {
  if (!d) return 1;
  let n = 0;
  for (const m of moves(s)) n += perft(play(s, m), d - 1);
  return n;
}

window.Schach = {START, fromFEN, toFEN, moves, play, status, inCheck, san, uci, fromUci, sqName, sqIndex, colorOf, perft, kingSq};
})();
