// Sudoku: jede Zeile, Spalte und jedes 3×3-Kästchen enthält 1–9 genau einmal.
// Allein auf Zeit, zu zweit oder gegen den Computer als Wettlauf mit dem gleichen Rätsel.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const SPIEL = 'sudoku', GIVENS = {l: 40, m: 32, s: 26}, CPU_T = [13, 8, 4.5];
const STIFT = '<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/></svg>';
const RADIER = '<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';
const wurzel = document.getElementById('spiel');
let karte = null, E = null, SPIELER = [], PL = [], R = null, laeuft = false, zweit = false, cpuModus = false, countdown = 0, cdZahl = 0;

// ---------- Rätsel erzeugen (eindeutig lösbar) ----------
const bits = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
const box = k => Math.floor(Math.floor(k / 9) / 3) * 3 + Math.floor(k % 9 / 3);
function loese(g, max, zufall) {
  const R9 = new Uint16Array(9), C9 = new Uint16Array(9), B9 = new Uint16Array(9), leer = [];
  for (let k = 0; k < 81; k++) { if (g[k]) { const b = 1 << g[k]; R9[(k / 9) | 0] |= b; C9[k % 9] |= b; B9[box(k)] |= b; } else leer.push(k); }
  let anz = 0;
  const rek = () => {
    let best = -1, bm = 0, bc = 10;
    for (const k of leer) {
      if (g[k]) continue;
      const m = ~(R9[(k / 9) | 0] | C9[k % 9] | B9[box(k)]) & 0x3FE, c = bits(m);
      if (c < bc) { bc = c; best = k; bm = m; if (c <= 1) break; }
    }
    if (best < 0) { anz++; return anz >= max; }
    if (!bc) return false;
    const ds = []; for (let d = 1; d <= 9; d++) if (bm & (1 << d)) ds.push(d);
    if (zufall) for (let i = ds.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]]; }
    const r = (best / 9) | 0, c = best % 9, b = box(best);
    for (const d of ds) {
      const bit = 1 << d; g[best] = d; R9[r] |= bit; C9[c] |= bit; B9[b] |= bit;
      if (rek()) return true;
      g[best] = 0; R9[r] &= ~bit; C9[c] &= ~bit; B9[b] &= ~bit;
    }
    return false;
  };
  rek();
  return anz;
}
function erzeugen(stufe) {
  const voll = new Uint8Array(81); loese(voll, 1, true);
  const g = voll.slice(), ziel = GIVENS[stufe] || 32, ord = [...Array(41).keys()];
  for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
  let anz = 81;
  for (const k of ord) {
    if (anz <= ziel) break;
    const k2 = 80 - k, a = g[k], b = g[k2];
    g[k] = 0; g[k2] = 0;
    if (loese(g.slice(), 2, false) !== 1) { g[k] = a; g[k2] = b; continue; }
    anz -= k === k2 ? 1 : 2;
  }
  // falls die Paare nicht reichen: einzelne Felder nachlegen
  const einzeln = [...Array(81).keys()].filter(k => g[k]).sort(() => Math.random() - .5);
  for (const k of einzeln) {
    if (anz <= ziel) break;
    const a = g[k]; g[k] = 0;
    if (loese(g.slice(), 2, false) !== 1) g[k] = a; else anz--;
  }
  return {loesung: voll, start: g, stufe};
}
const nachbarn = Array.from({length: 81}, (_, k) => {
  const r = (k / 9) | 0, c = k % 9, s = new Set();
  for (let i = 0; i < 9; i++) { s.add(r * 9 + i); s.add(i * 9 + c); }
  const br = r - r % 3, bc = c - c % 3; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.add((br + i) * 9 + bc + j);
  s.delete(k); return [...s];
});

// ---------- Spielablauf ----------
function los(e, spieler) { E = e; SPIELER = spieler; runde(); }
function runde() {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  zweit = SPIELER.length === 2; cpuModus = SPIELER.some(s => s.cpu != null);
  R = erzeugen(E.opt.stufe2 || 'm');
  PL = SPIELER.map((sp, i) => ({sp, i, wert: R.start.slice(), notiz: new Uint16Array(81), sel: -1, notizModus: false, zeit: 0, zeitAnz: -1,
    fehler: 0, tipps: 0, fertig: false, cpuT: 0, cpuNaechst: CPU_T[sp.cpu || 0] || 8, blink: null, aufgegeben: false}));
  aufbauen();
  laeuft = !zweit; countdown = zweit ? 3 : 0; cdZahl = 4;
  if (!zweit) N.banner('Los!', PL[0].el, .8);
}
const felder = () => N.felder(SPIELER.length, SPIELER.length === 2 && !cpuModus && N.gegenueber());
function waehlen(P, k) { if (!laeuft || P.fertig) return; P.sel = k; ton.taste ? ton.taste() : ton.knopf(); }
function setzen(P, d, still) {
  if (!laeuft || P.fertig) return false;
  const k = P.sel;
  if (k < 0 || R.start[k]) { if (!still) ton.fehler(); return false; }
  if (P.notizModus && !still) {
    if (P.wert[k]) return false;
    P.notiz[k] ^= 1 << d; ton.knopf(); zifferAnzeige(P); return true;
  }
  if (P.wert[k] === d && !still) { P.wert[k] = 0; ton.klack(.6); zifferAnzeige(P); return true; }
  P.wert[k] = d; P.notiz[k] = 0;
  if (d === R.loesung[k]) { nachbarn[k].forEach(j => { P.notiz[j] &= ~(1 << d); }); if (!still) ton.setzen(); }
  else { P.fehler++; if (!still) ton.fehler(); }
  zifferAnzeige(P);
  if (P.wert.every((v, i) => v === R.loesung[i])) fertig(P);
  return true;
}
function loeschen(P) {
  if (!laeuft || P.fertig || P.sel < 0 || R.start[P.sel]) return;
  P.wert[P.sel] = 0; P.notiz[P.sel] = 0; ton.klack(.6); zifferAnzeige(P);
}
function tipp(P) {
  if (!laeuft || P.fertig) return;
  let k = P.sel >= 0 && P.wert[P.sel] !== R.loesung[P.sel] ? P.sel : -1;
  if (k < 0) { const offen = []; for (let i = 0; i < 81; i++) if (P.wert[i] !== R.loesung[i]) offen.push(i); if (!offen.length) return; k = offen[Math.floor(Math.random() * offen.length)]; }
  P.tipps++; P.sel = k; P.blink = {k, t: performance.now()}; ton.tipp();
  const alt = P.notizModus; P.notizModus = false; setzen(P, R.loesung[k], true); P.notizModus = alt;
}
function cpuZug(P) {
  const offen = []; for (let i = 0; i < 81; i++) if (P.wert[i] !== R.loesung[i]) offen.push(i);
  if (!offen.length) return;
  // am liebsten dort, wo am wenigsten fehlt (wie ein Mensch)
  offen.sort((a, b) => nachbarn[b].filter(j => P.wert[j]).length - nachbarn[a].filter(j => P.wert[j]).length);
  const k = offen[Math.floor(Math.random() * Math.min(4, offen.length))];
  P.sel = k; setzen(P, R.loesung[k], true);
}
function fertig(P) {
  P.fertig = true; laeuft = false; P.el.classList.add('sieg');
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const r = P.cv.getBoundingClientRect();
  for (let i = 0; i < 5; i++) T.funken(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 14, '255,210,95');
  ton.sieg();
  if (!zweit) soloEnde(P); else duellEnde(P);
}
function partie(sp) {
  if (!sp || !sp.p) return;
  const p = T.profile.hol(sp.p.id); if (!p) return;
  p.partien = p.partien || {}; p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.zuletzt = Date.now(); T.profile.aendern(p);
}
function soloEnde(P) {
  const sp = P.sp, t = Math.max(1, Math.round(P.zeit)), wertung = (E.opt.stufe2 || 'm') === 'm' && !P.tipps;
  const neu = wertung ? N.rekord(SPIEL, sp, t, false) : (partie(sp), false);
  N.geloest(SPIEL, sp);
  N.banner('Gelöst!', P.el, 1.3);
  const p = sp.p ? T.profile.hol(sp.p.id) : null, rek = p && p.rekord ? p.rekord[SPIEL] : null;
  const hinweis = (E.opt.stufe2 || 'm') !== 'm' ? 'Rekorde zählen auf Stufe «Mittel».' : P.tipps ? 'Mit Tipp gelöst: zählt nicht als Rekord.' : '';
  setTimeout(() => N.ende({titel: neu && sp.p ? 'Neuer Rekord!' : 'Sudoku gelöst!',
    text: `${N.zeit(t)} · ${P.fehler} Fehler${P.tipps ? ` · ${P.tipps} Tipp${P.tipps > 1 ? 's' : ''}` : ''}${hinweis ? '<br><small>' + hinweis + '</small>' : ''}`,
    zeilen: sp.p ? [{name: sp.name, wert: rek != null ? 'Rekord ' + N.zeit(rek) : '–', neu: neu && rek === t, farbe: sp.farbe}] : [],
    nochmal: runde, nochmalText: 'Neues Sudoku', neu: neueWahl}), 1400);
}
function duellEnde(W) {
  const L = PL.find(P => P !== W);
  N.banner(W.aufgegeben ? 'Aufgegeben' : 'Gewonnen!', W.el, 1.6); N.banner(L.aufgegeben ? 'Aufgegeben' : 'Zu langsam', L.el, 1.6);
  const res = N.duell(SPIEL, PL[0].sp, PL[1].sp, W === PL[0] ? 1 : 0);
  const rest = P => P.wert.filter((v, i) => v !== R.loesung[i]).length;
  const zeilen = PL.map((P, i) => ({name: P.sp.name + (P === W ? ' ★' : ''), farbe: P.sp.farbe,
    wert: (P === W && !L.aufgegeben ? N.zeit(P.zeit) : rest(P) + ' Felder offen') + (res[i] ? `  (${res[i].diff >= 0 ? '+' : ''}${res[i].diff} Elo)` : '')}));
  setTimeout(() => N.ende({titel: `${W.sp.name} gewinnt!`, text: L.aufgegeben ? `${L.sp.name} hat aufgegeben.` : 'Wer das Sudoku zuerst fertig hat, gewinnt.', zeilen,
    doppelt: PL.some(P => P.rot), nochmal: runde, nochmalText: 'Revanche', neu: neueWahl}), 1500);
}
function aufgeben(P) {
  if (!laeuft) return;
  const W = PL.find(x => x !== P);
  P.aufgegeben = true; laeuft = false; W.fertig = true; ton.remis();
  duellEnde(W);
}
function neueWahl() { laeuft = false; PL = []; R = null; wurzel.innerHTML = ''; karte.zeigen(); }
function wert(P, k, v) { P.el.querySelectorAll(`.hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }
function zifferAnzeige(P) {
  for (let d = 1; d <= 9; d++) {
    let n = 0; for (let k = 0; k < 81; k++) if (P.wert[k] === d && R.loesung[k] === d) n++;
    const b = P.el.querySelector(`.zf[data-d="${d}"]`); if (b) b.classList.toggle('voll', n >= 9);
  }
  const nb = P.el.querySelector('.zf[data-z="notiz"]'); if (nb) nb.classList.toggle('an', P.notizModus);
  wert(P, 'fehler', P.fehler);
  wert(P, 'offen', P.wert.filter((v, i) => v !== R.loesung[i]).length);
}

// ---------- Aufbau ----------
function aufbauen() {
  wurzel.innerHTML = '';
  PL.forEach(P => {
    const d = el('div', 'pfeld' + (P.sp.cpu != null ? ' cpu' : ''));
    const tasten = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(z => `<button class="zf" data-d="${z}">${z}</button>`).join('') +
      `<button class="zf" data-z="notiz" aria-label="Notizen">${STIFT}</button><button class="zf" data-z="weg" aria-label="Löschen">${RADIER}</button>`;
    d.innerHTML = `<div class="sinnen"><canvas></canvas><div class="ziffern">${tasten}</div></div>` +
      N.kopf(P.sp, [{k: 'zeit', n: 'Zeit'}, {k: 'offen', n: 'Offen'}, {k: 'fehler', n: 'Fehler'}], zweit ? [] : [{a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Neues Sudoku'}]);
    wurzel.appendChild(d);
    P.el = d; P.cv = d.querySelector('canvas'); P.ctx = P.cv.getContext('2d');
    d.querySelector('.ziffern').addEventListener('click', ev => {
      const b = ev.target.closest('.zf'); if (!b || P.sp.cpu != null) return;
      if (b.dataset.d) setzen(P, +b.dataset.d);
      else if (b.dataset.z === 'notiz') { P.notizModus = !P.notizModus; ton.knopf(); zifferAnzeige(P); }
      else loeschen(P);
    });
    d.querySelector('.pkopf').addEventListener('click', ev => {
      const b = ev.target.closest('button[data-a]'); if (!b) return;
      ton.knopf();
      if (b.dataset.a === 'tipp') tipp(P);
      else if (b.dataset.a === 'neu') runde();
      else if (b.dataset.a === 'menue') N.menue(b, zweit
        ? [{n: 'Aufgeben', f: () => aufgeben(P)}, {n: 'Neue Wahl', f: neueWahl}]
        : [{n: 'Neues Sudoku', f: runde}, {n: 'Alle Notizen löschen', f: () => P.notiz.fill(0)}, {n: 'Neue Wahl', f: neueWahl}], P.rot);
    });
    if (P.sp.cpu == null) P.cv.addEventListener('pointerdown', e => {
      if (!laeuft || P.fertig || N.pausiert()) return;
      const [x, y] = N.lokal(e, P.cv, P.rot), c = P.s / 9, gx = Math.floor(x / c), gy = Math.floor(y / c);
      if (gx >= 0 && gy >= 0 && gx < 9 && gy < 9) waehlen(P, gy * 9 + gx);
    });
    wert(P, 'zeit', '0:00'); zifferAnzeige(P);
  });
  platzieren();
  requestAnimationFrame(() => PL.forEach(P => P.el.classList.add('an')));
}
function platzieren() {
  if (!R) return;
  const fl = felder(), dpr = Math.min(2, devicePixelRatio || 1);
  PL.forEach((P, i) => {
    const f = fl[i], d = P.el; P.rot = f.rot;
    Object.assign(d.style, {left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px', transform: f.rot ? 'rotate(180deg)' : ''});
    const kh = d.querySelector('.pkopf').offsetHeight || 60, m = Math.min(innerWidth, innerHeight), ah = f.h - kh - m * .06, aw = f.w * .95;
    const quer = aw / ah > 1.15, inn = d.querySelector('.sinnen');
    inn.classList.toggle('hoch', !quer);
    let s, z;
    if (quer) { s = Math.min(ah, aw / 1.55); z = Math.min(s / 4.6, (aw - s) / 3.9); }
    else { s = Math.min(aw, ah / 1.42); z = Math.min(s / 6.9, (ah - s) / 2.6); }
    s = Math.floor(s); z = Math.max(34, Math.floor(z));
    P.s = s; P.dpr = dpr;
    inn.style.setProperty('--z', z + 'px');
    P.cv.style.width = s + 'px'; P.cv.style.height = s + 'px';
    P.cv.width = Math.round(s * dpr); P.cv.height = Math.round(s * dpr);
  });
}
addEventListener('resize', platzieren);

// ---------- Darstellung ----------
function malen(P, now) {
  const {ctx, s} = P, c = s / 9, sel = P.sel, sv = sel >= 0 ? P.wert[sel] : 0;
  ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, 0); ctx.clearRect(0, 0, s, s);
  ctx.fillStyle = P.fertig ? 'rgba(40,36,20,.9)' : 'rgba(8,12,34,.86)'; ctx.fillRect(0, 0, s, s);
  const sr = sel >= 0 ? (sel / 9) | 0 : -1, sc = sel % 9, sb = sel >= 0 ? box(sel) : -1;
  for (let k = 0; k < 81; k++) {
    const r = (k / 9) | 0, cl = k % 9, x = cl * c, y = r * c, v = P.wert[k];
    let bg = null;
    if (k === sel) bg = 'rgba(62,230,255,.34)';
    else if (sv && v === sv) bg = 'rgba(255,210,95,.2)';
    else if (sel >= 0 && (r === sr || cl === sc || box(k) === sb)) bg = 'rgba(62,230,255,.08)';
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(x, y, c, c); }
    if (v) {
      const fest = R.start[k], richtig = v === R.loesung[k];
      ctx.font = `${fest ? 700 : 500} ${c * .62}px Jost, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = fest ? '#eaf6ff' : richtig ? '#5fe8ff' : '#ff5f7a';
      ctx.fillText(v, x + c / 2, y + c * .53);
    } else if (P.notiz[k]) {
      ctx.font = `500 ${c * .25}px Jost, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#9fb6e8';
      for (let d = 1; d <= 9; d++) if (P.notiz[k] & (1 << d)) ctx.fillText(d, x + ((d - 1) % 3 + .5) * c / 3, y + (Math.floor((d - 1) / 3) + .55) * c / 3);
    }
  }
  if (P.blink) {
    const a = 1 - (now - P.blink.t) / 1100;
    if (a <= 0) P.blink = null;
    else { ctx.strokeStyle = `rgba(255,210,95,${a.toFixed(3)})`; ctx.lineWidth = c * .1; ctx.strokeRect((P.blink.k % 9) * c + c * .05, ((P.blink.k / 9) | 0) * c + c * .05, c * .9, c * .9); }
  }
  ctx.strokeStyle = 'rgba(120,170,255,.22)'; ctx.lineWidth = 1;
  ctx.beginPath(); for (let i = 1; i < 9; i++) { if (i % 3 === 0) continue; ctx.moveTo(i * c, 0); ctx.lineTo(i * c, s); ctx.moveTo(0, i * c); ctx.lineTo(s, i * c); } ctx.stroke();
  ctx.strokeStyle = P.fertig ? '#ffd25f' : 'rgba(126,232,255,.8)'; ctx.lineWidth = Math.max(2, c * .05);
  ctx.beginPath(); for (let i = 0; i <= 9; i += 3) { ctx.moveTo(i * c, 0); ctx.lineTo(i * c, s); ctx.moveTo(0, i * c); ctx.lineTo(s, i * c); } ctx.stroke();
}
T.tick.push((now, dt) => {
  if (!R || !PL.length || !PL[0].el) return;
  const halt = N.pausiert();
  if (countdown > 0 && !halt) {
    countdown -= dt;
    const z = Math.ceil(countdown);
    if (z !== cdZahl) { cdZahl = z; PL.forEach(P => N.banner(z > 0 ? String(z) : 'Los!', P.el, .7)); z > 0 ? ton.uhr() : ton.knopf(); }
    if (countdown <= 0) laeuft = true;
  }
  PL.forEach(P => {
    if (laeuft && !halt && !P.fertig) {
      P.zeit += dt;
      const s = Math.floor(P.zeit); if (s !== P.zeitAnz) { P.zeitAnz = s; wert(P, 'zeit', N.zeit(s)); }
      if (P.sp.cpu != null) { P.cpuT += dt; if (P.cpuT >= P.cpuNaechst) { P.cpuT = 0; P.cpuNaechst = CPU_T[P.sp.cpu] * (.55 + Math.random() * .9); cpuZug(P); } }
    }
    malen(P, now);
  });
});
addEventListener('keydown', e => {
  const P = PL.find(x => x.sp.cpu == null); if (!P || !laeuft) return;
  if (/^[1-9]$/.test(e.key)) setzen(P, +e.key);
  else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') loeschen(P);
  else if (e.key.startsWith('Arrow') && P.sel >= 0) {
    const r = (P.sel / 9) | 0, c = P.sel % 9, d = {ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0]}[e.key];
    P.sel = ((r + d[0] + 9) % 9) * 9 + (c + d[1] + 9) % 9; e.preventDefault();
  }
});

karte = N.startkarte({
  id: SPIEL, titel: 'Sudoku', sub: 'Jede Ziffer einmal pro Reihe, Spalte, Kästchen', icon: (window.NEONART || {}).sudoku,
  modi: [{v: '1', n: 'Allein', sitze: 1}, {v: '2', n: 'Zu zweit', d: 'Wettlauf', sitze: 2}, {v: 'cpu', n: 'Gegen Computer', sitze: 2, cpu: true}],
  optionen: [
    {k: 'stufe2', n: 'Schwierigkeit', w: [{v: 'l', n: 'Leicht'}, {v: 'm', n: 'Mittel'}, {v: 's', n: 'Schwer'}], std: 1},
    {k: 'stufe', n: 'Computer', w: [{v: 0, n: 'Gemütlich'}, {v: 1, n: 'Flott'}, {v: 2, n: 'Blitz'}], std: 1, wenn: E => E.modus === 'cpu'}
  ],
  wert: p => {
    const r = (p.rekord || {})[SPIEL], e = (p.elo || {})[SPIEL];
    return (r != null ? 'Rekord ' + N.zeit(r) : 'noch kein Rekord') + (e != null ? ' · ' + e + ' Elo' : '');
  },
  info: E => E.modus === '1' ? 'Feld antippen, dann Ziffer wählen. Mit dem Stift machst du kleine Notizen. Falsche Ziffern werden rot.'
    : 'Beide lösen das gleiche Sudoku. Wer zuerst fertig ist, gewinnt.',
  los
});
T.start();
window.__ready = true;
window.__sudoku = {get PL() { return PL; }, get R() { return R; }, get laeuft() { return laeuft; }, erzeugen, loese, setzen, waehlen, tipp,
  fastLoesen(i = 0) { const P = PL[i]; let offen = []; for (let k = 0; k < 81; k++) if (P.wert[k] !== R.loesung[k]) offen.push(k); offen.slice(1).forEach(k => { P.sel = k; setzen(P, R.loesung[k], true); }); P.sel = offen[0]; return offen[0]; }};
})();
