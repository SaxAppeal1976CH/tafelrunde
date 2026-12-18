// Super-Tic-Tac-Toe: neun kleine Felder in einem grossen. Wohin du setzt, bestimmt, in welchem kleinen Feld der andere spielen muss.
// Drei gewonnene kleine Felder in einer Linie gewinnen. Ohne Linie entscheidet die Zahl der gewonnenen Felder.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const SPIEL = 'tictac';
const LINIEN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const wurzel = document.getElementById('spiel'), cv = document.getElementById('brett'), ctx = cv.getContext('2d');
let karte = null, E = null, SPIELER = [], SP = [], S = null, laeuft = false, beginner = 1, gg = false, cpuUhr = null, M = {S: 300, pad: 10, g: 8, cs: 30, dpr: 1};
let gesetzt = new Float64Array(81), gewonnenT = new Float64Array(9), letzter = -1, endeLinie = null, endeT = 0;

// ---------- Regeln ----------
const neu = dran => ({c: new Int8Array(81), b: new Int8Array(9), next: -1, dran, sieger: 0});
const kopie = s => ({c: s.c.slice(), b: s.b.slice(), next: s.next, dran: s.dran, sieger: s.sieger});
function linieVon(feld, p) { for (const l of LINIEN) if (feld[l[0]] === p && feld[l[1]] === p && feld[l[2]] === p) return l; return null; }
function legal(s) {
  const r = [];
  if (s.sieger) return r;
  if (s.next >= 0 && !s.b[s.next]) { for (let i = 0; i < 9; i++) if (!s.c[s.next * 9 + i]) r.push(s.next * 9 + i); return r; }
  for (let b = 0; b < 9; b++) if (!s.b[b]) for (let i = 0; i < 9; i++) if (!s.c[b * 9 + i]) r.push(b * 9 + i);
  return r;
}
function setze(s, m) {
  const p = s.dran, b = (m / 9) | 0, i = m % 9;
  s.c[m] = p;
  const klein = s.c.subarray(b * 9, b * 9 + 9);
  if (linieVon(klein, p)) s.b[b] = p;
  else if (klein.every(v => v)) s.b[b] = 3;
  if (s.b[b] === p && linieVon(s.b, p)) s.sieger = p;
  else if (s.b.every(v => v)) {
    let a = 0, z = 0; for (const v of s.b) { if (v === 1) a++; else if (v === 2) z++; }
    s.sieger = a > z ? 1 : z > a ? 2 : 3;
  }
  s.next = s.b[i] ? -1 : i;
  s.dran = 3 - p;
}
const zahl = (s, p) => { let n = 0; for (const v of s.b) if (v === p) n++; return n; };
// kann p im kleinen Feld b sofort gewinnen?
function droht(s, b, p) {
  if (s.b[b]) return false;
  for (const l of LINIEN) { let n = 0, leer = 0; for (const i of l) { const v = s.c[b * 9 + i]; if (v === p) n++; else if (!v) leer++; } if (n === 2 && leer === 1) return true; }
  return false;
}

// ---------- Computer ----------
function bewerte(s, m, ich) {
  const du = 3 - ich, b = (m / 9) | 0, i = m % 9, s2 = kopie(s); setze(s2, m);
  if (s2.sieger === ich) return 1e6;
  let w = 0;
  if (s2.b[b] === ich) { w += 30; for (const l of LINIEN) if (l.includes(b)) { const mein = l.filter(x => s2.b[x] === ich).length, fremd = l.filter(x => s2.b[x] === du || s2.b[x] === 3).length; if (!fremd) w += mein * 14; } }
  // blocken: hätte der Gegner hier gewonnen?
  const s3 = kopie(s); s3.dran = du; s3.c[m] = du; if (linieVon(s3.c.subarray(b * 9, b * 9 + 9), du)) w += 22;
  // wohin schicke ich den Gegner?
  if (s2.next < 0) w -= 20;
  else if (droht(s2, s2.next, du)) w -= 26;
  else if (droht(s2, s2.next, ich)) w += 4;
  if (i === 4) w += 3; else if (i % 2 === 0) w += 1.5;
  if (b === 4) w += 1;
  return w;
}
function mittel(s, rausch) {
  const ms = legal(s), ich = s.dran;
  let best = ms[0], bw = -Infinity;
  for (const m of ms) { const w = bewerte(s, m, ich) + Math.random() * rausch; if (w > bw) { bw = w; best = m; } }
  return best;
}
function mcts(s, ms) {
  const wurzelK = {zug: -1, wer: 3 - s.dran, n: 0, w: 0, kinder: [], offen: legal(s)};
  const bis = performance.now() + ms; let runden = 0;
  while (performance.now() < bis) for (let r = 0; r < 40; r++) {
    const st = kopie(s); let k = wurzelK; const pfad = [k];
    while (!k.offen.length && k.kinder.length) {
      let best = null, bw = -1; const ln = Math.log(k.n);
      for (const c of k.kinder) { const u = c.w / c.n + 1.25 * Math.sqrt(ln / c.n); if (u > bw) { bw = u; best = c; } }
      k = best; setze(st, k.zug); pfad.push(k);
    }
    if (k.offen.length && !st.sieger) {
      const m = k.offen.splice((Math.random() * k.offen.length) | 0, 1)[0], wer = st.dran;
      setze(st, m);
      const c = {zug: m, wer, n: 0, w: 0, kinder: [], offen: st.sieger ? [] : legal(st)}; k.kinder.push(c); k = c; pfad.push(c);
    }
    while (!st.sieger) { const L = legal(st); setze(st, L[(Math.random() * L.length) | 0]); }
    for (const x of pfad) { x.n++; x.w += st.sieger === x.wer ? 1 : st.sieger === 3 ? .5 : 0; }
    runden++;
  }
  let best = wurzelK.kinder[0];
  for (const c of wurzelK.kinder) if (c.n > best.n) best = c;
  return {zug: best.zug, runden};
}
function cpuWahl(s, stufe) {
  const ms = legal(s);
  for (const m of ms) { const s2 = kopie(s); setze(s2, m); if (s2.sieger === s.dran) return m; }
  if (stufe === 0) return Math.random() < .45 ? ms[(Math.random() * ms.length) | 0] : mittel(s, 30);
  if (stufe === 1) return mittel(s, 4);
  return mcts(s, 650).zug;
}

// ---------- Spielablauf ----------
function los(e, spieler) { E = e; SPIELER = spieler; beginner = 1; runde(); }
function runde() {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  clearTimeout(cpuUhr);
  gg = !SPIELER.some(s => s.cpu != null) && N.gegenueber();
  S = neu(beginner); laeuft = true; letzter = -1; endeLinie = null; endeT = 0;
  gesetzt = new Float64Array(81); gewonnenT = new Float64Array(9);
  SP = SPIELER.map((sp, i) => ({sp, p: i + 1}));
  aufbauen(); aktualisieren();
  N.banner(SP[S.dran - 1].sp.name + ' beginnt', document.body, 1.2);
  cpuPruefen();
}
function zug(m, still) {
  if (!laeuft || !legal(S).includes(m)) { if (!still) ton.fehler(); return false; }
  const b = (m / 9) | 0, vorher = S.b[b], p = S.dran, now = performance.now();
  setze(S, m); gesetzt[m] = now; letzter = m;
  if (!vorher && S.b[b]) {
    gewonnenT[b] = now;
    if (S.b[b] !== 3) { ton.schlagen(); const r = cv.getBoundingClientRect(), z = zentrum(b); T.funken(r.left + z[0], r.top + z[1], 18, rgbVon(SP[p - 1].sp.farbe)); }
  } else ton.setzen();
  aktualisieren();
  if (S.sieger) { ende(); return true; }
  cpuPruefen();
  return true;
}
function cpuPruefen() {
  const P = SP[S.dran - 1];
  if (!laeuft || !P || P.sp.cpu == null) return;
  cpuUhr = setTimeout(() => {
    if (!laeuft) return;
    if (N.pausiert()) { cpuPruefen(); return; }
    zug(cpuWahl(S, P.sp.cpu), true);
  }, P.sp.cpu === 2 ? 250 : 600 + Math.random() * 500);
}
function ende(aufgabe) {
  laeuft = false; clearTimeout(cpuUhr); endeT = performance.now();
  const w = aufgabe ? 3 - aufgabe : S.sieger, a = zahl(S, 1), z = zahl(S, 2);
  endeLinie = !aufgabe && w < 3 ? linieVon(S.b, w) : null;
  const s = w === 1 ? 1 : w === 2 ? 0 : .5, W = w === 1 || w === 2 ? SP[w - 1] : null;
  const res = N.duell(SPIEL, SP[0].sp, SP[1].sp, s);
  W ? ton.sieg() : ton.remis();
  N.banner(W ? W.sp.name + ' gewinnt!' : 'Unentschieden', document.body, 1.4);
  const zeilen = SP.map((P, i) => ({name: P.sp.name + (P === W ? ' ★' : ''), farbe: P.sp.farbe,
    wert: (i ? z : a) + ' Felder' + (res && res[i] ? `  (${res[i].diff >= 0 ? '+' : ''}${res[i].diff} Elo)` : '')}));
  const text = aufgabe ? `${SP[aufgabe - 1].sp.name} hat aufgegeben.` : endeLinie ? 'Drei Felder in einer Linie.' : W ? 'Keine Linie – mehr gewonnene Felder entscheiden.' : 'Keine Linie und gleich viele Felder.';
  beginner = 3 - beginner;
  setTimeout(() => N.ende({titel: W ? `${W.sp.name} gewinnt!` : 'Unentschieden', text, zeilen, doppelt: gg, nochmal: runde, nochmalText: 'Revanche', neu: neueWahl}), endeLinie ? 1900 : 1300);
}
function neueWahl() { laeuft = false; clearTimeout(cpuUhr); S = null; SP = []; wurzel.querySelectorAll('.fbar').forEach(b => b.remove()); ctx.clearRect(0, 0, cv.width, cv.height); karte.zeigen(); }
const rgbVon = h => h.slice(1).match(/../g).map(x => parseInt(x, 16)).join(',');

// ---------- Leisten ----------
function aufbauen() {
  wurzel.querySelectorAll('.fbar').forEach(b => b.remove());
  SP.forEach(P => {
    const b = el('div', 'fbar' + (P.sp.cpu != null ? ' cpu' : ''));
    b.innerHTML = N.kopf(P.sp, [{k: 'zeichen', n: 'Zeichen'}, {k: 'felder', n: 'Felder'}]);
    b.querySelector('.hwert[data-k="zeichen"] b').innerHTML = `<svg viewBox="0 0 24 24" style="width:1.2em;height:1.2em;vertical-align:-.2em;fill:none;stroke:${P.sp.farbe};stroke-width:3.2;stroke-linecap:round">${P.p === 1 ? '<path d="M6 6l12 12M18 6 6 18"/>' : '<circle cx="12" cy="12" r="7"/>'}</svg>`;
    b.addEventListener('click', ev => {
      const k = ev.target.closest('button[data-a]'); if (!k) return;
      ton.knopf();
      if (k.dataset.a === 'menue') N.menue(k, [{n: 'Aufgeben', f: () => { if (laeuft) ende(P.p); }}, {n: 'Neue Wahl', f: neueWahl}], P.rot);
    });
    wurzel.appendChild(b); P.bar = b;
  });
  platzieren();
}
function aktualisieren() {
  if (!S) return;
  SP.forEach(P => {
    P.bar.querySelectorAll('.hwert[data-k="felder"] b').forEach(b => { b.textContent = zahl(S, P.p); });
    P.bar.classList.toggle('dran', laeuft && S.dran === P.p);
    P.bar.classList.toggle('ruht', !laeuft || S.dran !== P.p);
  });
}
function platzieren() {
  if (!S || !SP.length) return;
  const W = innerWidth, H = innerHeight, m = Math.min(W, H), neben = !gg && !SP.some(P => P.sp.cpu != null) && W >= H * 1.2;
  let oben = 0, unten = 0;
  SP.forEach((P, i) => {
    const b = P.bar, w = neben ? W / 2 : W;
    b.style.width = w + 'px'; b.classList.toggle('reihe', w >= 760);
    const h = b.offsetHeight, top = i === 0 || neben ? H - h : 0;
    P.rot = i === 1 && gg ? 180 : 0;
    Object.assign(b.style, {left: (neben && i ? W / 2 : 0) + 'px', top: top + 'px', transform: P.rot ? 'rotate(180deg)' : ''});
    if (top === 0) oben = Math.max(oben, h); else unten = Math.max(unten, h);
  });
  const ah = H - oben - unten - m * .03, aw = W * .96, gr = Math.min(aw, ah);
  const pad = gr * .03, g = gr * .03, cs = (gr - 2 * pad - 2 * g) / 9;
  M = {S: gr, pad, g, cs, dpr: Math.min(2, devicePixelRatio || 1)};
  Object.assign(cv.style, {left: (W - gr) / 2 + 'px', top: oben + m * .015 + (ah - gr) / 2 + 'px', width: gr + 'px', height: gr + 'px'});
  cv.width = Math.round(gr * M.dpr); cv.height = Math.round(gr * M.dpr);
}
addEventListener('resize', platzieren);

// ---------- Darstellung ----------
const ecke = b => [M.pad + (b % 3) * (3 * M.cs + M.g), M.pad + ((b / 3) | 0) * (3 * M.cs + M.g)];
const zentrum = b => { const [x, y] = ecke(b); return [x + 1.5 * M.cs, y + 1.5 * M.cs]; };
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function zeichen(p, x, y, r, farbe, lw, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = farbe; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.shadowColor = farbe; ctx.shadowBlur = lw * 2.2;
  ctx.beginPath();
  if (p === 1) { ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); }
  else ctx.arc(x, y, r * 1.05, 0, 6.283);
  ctx.stroke(); ctx.restore();
}
function malen(now) {
  if (!S || !SP.length) return;
  const {S: gr, cs, dpr} = M, B3 = 3 * cs, erlaubt = new Set(laeuft ? legal(S).map(m => (m / 9) | 0) : []);
  const farbe = p => SP[p - 1].sp.farbe, dranF = laeuft ? rgbVon(farbe(S.dran)) : '120,200,255', puls = .5 + .5 * Math.sin(now / 260);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, gr, gr);
  rr(0, 0, gr, gr, gr * .04); ctx.fillStyle = 'rgba(8,12,34,.8)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(110,210,255,.28)'; ctx.stroke();
  for (let b = 0; b < 9; b++) {
    const [x0, y0] = ecke(b), frei = erlaubt.has(b);
    rr(x0 - cs * .08, y0 - cs * .08, B3 + cs * .16, B3 + cs * .16, cs * .3);
    ctx.fillStyle = frei ? `rgba(${dranF},${.1 + .05 * puls})` : 'rgba(20,30,70,.55)'; ctx.fill();
    if (frei) { ctx.save(); ctx.shadowColor = `rgba(${dranF},.8)`; ctx.shadowBlur = cs * .4; ctx.strokeStyle = `rgba(${dranF},${.55 + .3 * puls})`; ctx.lineWidth = Math.max(2, cs * .06); ctx.stroke(); ctx.restore(); }
    // Gitter im kleinen Feld
    ctx.strokeStyle = 'rgba(150,200,255,.28)'; ctx.lineWidth = Math.max(1, cs * .035); ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 1; i < 3; i++) { ctx.moveTo(x0 + i * cs, y0 + cs * .15); ctx.lineTo(x0 + i * cs, y0 + B3 - cs * .15); ctx.moveTo(x0 + cs * .15, y0 + i * cs); ctx.lineTo(x0 + B3 - cs * .15, y0 + i * cs); }
    ctx.stroke();
    const zu = S.b[b], zuA = zu ? Math.min(1, (now - gewonnenT[b]) / 400) : 0;
    for (let i = 0; i < 9; i++) {
      const v = S.c[b * 9 + i]; if (!v) continue;
      const k = Math.min(1, (now - gesetzt[b * 9 + i]) / 180), cx = x0 + (i % 3 + .5) * cs, cy = y0 + (((i / 3) | 0) + .5) * cs;
      zeichen(v, cx, cy, cs * .26 * (.6 + .4 * k), farbe(v), Math.max(2, cs * .09), (zu ? 1 - .7 * zuA : 1) * k);
    }
    if (b * 9 <= letzter && letzter < b * 9 + 9 && laeuft) {
      const i = letzter % 9; rr(x0 + (i % 3) * cs + cs * .08, y0 + ((i / 3) | 0) * cs + cs * .08, cs * .84, cs * .84, cs * .2);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, cs * .04); ctx.stroke();
    }
    if (zu === 1 || zu === 2) zeichen(zu, x0 + B3 / 2, y0 + B3 / 2, B3 * .32 * (.7 + .3 * zuA), farbe(zu), Math.max(4, cs * .26), zuA);
    else if (zu === 3) { rr(x0, y0, B3, B3, cs * .25); ctx.fillStyle = `rgba(8,12,34,${.45 * zuA})`; ctx.fill(); }
  }
  if (endeLinie) {
    const a = Math.min(1, (now - endeT) / 600), p0 = zentrum(endeLinie[0]), p2 = zentrum(endeLinie[2]), f = farbe(S.sieger);
    ctx.save(); ctx.strokeStyle = f; ctx.shadowColor = f; ctx.shadowBlur = cs * .8; ctx.lineWidth = cs * .32; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p0[0] + (p2[0] - p0[0]) * a, p0[1] + (p2[1] - p0[1]) * a); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 0; ctx.lineWidth = cs * .09; ctx.stroke(); ctx.restore();
  }
}
T.tick.push(now => malen(now));
cv.addEventListener('pointerdown', e => {
  if (!S || !laeuft || N.pausiert()) return;
  if (SP[S.dran - 1].sp.cpu != null) return;
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left - M.pad, y = e.clientY - r.top - M.pad, st = 3 * M.cs + M.g;
  const bx = Math.floor(x / st), by = Math.floor(y / st); if (bx < 0 || by < 0 || bx > 2 || by > 2) return;
  const lx = x - bx * st, ly = y - by * st; if (lx > 3 * M.cs || ly > 3 * M.cs) return;
  zug((by * 3 + bx) * 9 + Math.floor(ly / M.cs) * 3 + Math.floor(lx / M.cs));
});

karte = N.startkarte({
  id: SPIEL, titel: 'Super-Tic-Tac-Toe', sub: 'Neun Felder, ein Sieger', icon: (window.NEONART || {}).tictac,
  modi: [{v: 'cpu', n: 'Gegen Computer', sitze: 2, cpu: true}, {v: '2', n: 'Zu zweit', d: 'abwechselnd', sitze: 2}],
  optionen: [{k: 'stufe', n: 'Computer', w: [{v: 0, n: 'Leicht'}, {v: 1, n: 'Mittel'}, {v: 2, n: 'Stark'}], std: 1, wenn: E => E.modus === 'cpu'}],
  wert: p => { const e = (p.elo || {})[SPIEL]; return e != null ? e + ' Elo' : 'noch keine Partie'; },
  info: () => 'Wo du im kleinen Feld setzt, schickt den anderen ins passende kleine Feld. Gewinne drei kleine Felder in einer Linie.',
  los
});
T.start();
window.__ready = true;
window.__ttt = {get S() { return S; }, get SP() { return SP; }, get laeuft() { return laeuft; }, legal, setze, kopie, neu, mcts, cpuWahl, zug, ecke, get M() { return M; },
  setzeStand(c, b, next, dran) { S.c.set(c); S.b.set(b); S.next = next; S.dran = dran; aktualisieren(); }};
})();
