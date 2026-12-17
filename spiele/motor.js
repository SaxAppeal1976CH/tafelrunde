// Schachcomputer: Stockfish 19 (offline, WebAssembly im Hintergrund-Thread) mit 8 Stufen.
// Fehlt Stockfish (z. B. Seite direkt als Datei geöffnet), rechnet ein kleiner eigener Notmotor.
(function () {
'use strict';
const STUFEN = [
  {n: 'Page', elo: 500, zufall: .45, skill: 0, tiefe: 1, ms: 120},
  {n: 'Knappe', elo: 800, zufall: .2, skill: 0, tiefe: 2, ms: 200},
  {n: 'Junker', elo: 1100, zufall: .06, skill: 3, tiefe: 5, ms: 350},
  {n: 'Ritter', elo: 1400, uelo: 1400, ms: 500},
  {n: 'Burgvogt', elo: 1700, uelo: 1700, ms: 700},
  {n: 'Graf', elo: 2000, uelo: 2000, ms: 900},
  {n: 'Herzog', elo: 2400, uelo: 2400, ms: 1200},
  {n: 'Kaiser', elo: 2800, uelo: 2800, ms: 1500}
];

class Motor {
  constructor(pfad = '../engine/stockfish.js') {
    this.hoerer = []; this.kette = Promise.resolve(); this.ok = false; this.kaputt = false;
    try {
      if (location.protocol === 'file:') throw new Error('Datei-Modus');
      this.w = new Worker(pfad);
      this.w.onmessage = e => String(e.data).split('\n').forEach(l => l && this.hoerer.slice().forEach(h => h(l)));
      this.w.onerror = () => { this.kaputt = true; this.ok = false; this.hoerer.slice().forEach(h => h(null)); };
    } catch (e) { this.kaputt = true; }
    this.bereit = this.kaputt ? Promise.resolve(false) : this.init();
  }
  senden(c) { if (this.w && !this.kaputt) this.w.postMessage(c); }
  warte(test, ms) {
    return new Promise(res => {
      const h = l => { if (l === null || test(l)) { fertig(l); } };
      const fertig = l => { clearTimeout(t); this.hoerer = this.hoerer.filter(x => x !== h); res(l); };
      const t = setTimeout(() => fertig(null), ms);
      this.hoerer.push(h);
    });
  }
  async init() {
    this.senden('uci');
    if (!(await this.warte(l => l === 'uciok', 15000))) { this.kaputt = true; return false; }
    this.senden('setoption name Hash value 16');
    this.senden('isready');
    if (!(await this.warte(l => l === 'readyok', 15000))) { this.kaputt = true; return false; }
    this.ok = true; return true;
  }
  neuePartie() { if (this.ok) { this.senden('ucinewgame'); } }
  // eine Suche nach der anderen
  suche(fen, opt) {
    const job = this.kette.then(() => this._suche(fen, opt));
    this.kette = job.catch(() => {});
    return job;
  }
  async _suche(fen, {skill = 20, uelo = 0, tiefe = 0, ms = 800}) {
    if (!(await this.bereit)) return null;
    this.senden(`setoption name UCI_LimitStrength value ${uelo ? 'true' : 'false'}`);
    if (uelo) this.senden(`setoption name UCI_Elo value ${uelo}`);
    this.senden(`setoption name Skill Level value ${uelo ? 20 : skill}`);
    this.senden('position fen ' + fen);
    let score = null;
    const info = l => { const m = l.match(/score (cp|mate) (-?\d+)/); if (m) score = m[1] === 'cp' ? +m[2] / 100 : (+m[2] > 0 ? 99 : -99); };
    this.hoerer.push(info);
    this.senden('go ' + (tiefe ? `depth ${tiefe} ` : '') + `movetime ${ms}`);
    const l = await this.warte(x => x.startsWith('bestmove'), ms + 20000);
    this.hoerer = this.hoerer.filter(x => x !== info);
    if (!l) return null;
    const u = l.split(/\s+/)[1];
    return u && u !== '(none)' ? {uci: u, score} : null;
  }
}

// ---------- Notmotor: Alpha-Beta mit Material und Feldtabellen ----------
const WERT = {p: 100, n: 320, b: 330, r: 500, q: 900, k: 0};
// Feldtabellen aus Sicht von Weiss, Index a8 = 0 (Zeile oben)
const PST = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]
};
function bewerten(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const t = p.toLowerCase(), w = p !== t, r = i >> 3, f = i & 7;
    const idx = w ? (7 - r) * 8 + f : r * 8 + f;
    s += (WERT[t] + PST[t][idx]) * (w ? 1 : -1);
  }
  return s;
}
function notzug(s0, tiefe) {
  const S = window.Schach;
  const s = Object.assign({}, s0, {hist: []});
  const ordnen = (st, ms) => ms.sort((a, b) => (st.b[b.to] ? WERT[st.b[b.to].toLowerCase()] : 0) - (st.b[a.to] ? WERT[st.b[a.to].toLowerCase()] : 0));
  const ab = (st, d, a, bta) => {
    const ms = S.moves(st);
    if (!ms.length) return S.inCheck(st) ? -100000 - d : 0;
    if (!d) return bewerten(st.b) * (st.turn === 'w' ? 1 : -1);
    for (const m of ordnen(st, ms)) {
      const v = -ab(S.play(st, m), d - 1, -bta, -a);
      if (v >= bta) return v;
      if (v > a) a = v;
    }
    return a;
  };
  let best = null, bv = -Infinity;
  for (const m of ordnen(s, S.moves(s))) {
    const v = -ab(S.play(s, m), tiefe - 1, -Infinity, -bv) + Math.random() * 8;
    if (v > bv) { bv = v; best = m; }
  }
  return best ? {uci: S.uci(best), score: bv / 100 * (s.turn === 'w' ? 1 : -1)} : null;
}

// Zug des Computers für eine Stufe (0..7). Gibt UCI-Zug zurück.
async function computerZug(motor, s, stufe) {
  const S = window.Schach, st = STUFEN[stufe], ms = S.moves(s);
  if (!ms.length) return null;
  if (st.zufall && Math.random() < st.zufall) {
    // zufällig, aber Schlagzüge leicht bevorzugt
    const cap = ms.filter(m => m.flag === 'c');
    const pool = cap.length && Math.random() < .4 ? cap : ms;
    return S.uci(pool[Math.floor(Math.random() * pool.length)]);
  }
  const fen = S.toFEN(s);
  const r = motor && await motor.suche(fen, st.uelo ? {uelo: st.uelo, ms: st.ms} : {skill: st.skill, tiefe: st.tiefe, ms: st.ms});
  if (r) return r.uci;
  const n = notzug(s, Math.min(3, stufe + 1));
  return n && n.uci;
}
// Zugvorschlag (stark)
async function vorschlag(motor, s) {
  const r = motor && await motor.suche(window.Schach.toFEN(s), {skill: 20, ms: 700});
  return r || notzug(s, 3);
}

window.Motor = {Motor, STUFEN, computerZug, vorschlag, notzug};
})();
