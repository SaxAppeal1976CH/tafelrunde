// Farbflut: Farbe wählen, das eigene Gebiet schluckt alle angrenzenden Felder dieser Farbe.
// Allein: ganzes Feld mit möglichst wenigen Zügen füllen. Zu zweit / gegen Computer: wer mehr als die Hälfte erobert, gewinnt.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el, esc} = T;
const SPIEL = 'farbflut';
const FARB = ['#ff5fd2', '#ffd25f', '#5fff9e', '#3ee6ff', '#a27bff', '#ff8a5f'];
const SYM = ['<circle cx="12" cy="12" r="6.5"/>', '<path d="M12 4.5l7.5 13.5h-15z"/>', '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/>', '<path d="M12 3.5l7.5 8.5-7.5 8.5-7.5-8.5z"/>',
  '<path d="M12 3.5l2.5 5.3 5.7.6-4.3 3.9 1.2 5.7L12 16.2l-5.1 2.8 1.2-5.7-4.3-3.9 5.7-.6z"/>', '<path d="M9.8 4.5h4.4v5.3h5.3v4.4h-5.3v5.3H9.8v-5.3H4.5V9.8h5.3z"/>'];
const GR = {k: 12, m: 16, g: 20}, LUFT = {k: 2, m: 3, g: 4};
const wurzel = document.getElementById('spiel'), cv = document.getElementById('brett'), ctx = cv.getContext('2d');
let karte = null, E = null, SPIELER = [], SP = [], B = null, laeuft = false, dran = 1, beginner = 1, cpuModus = false, gg = false, M = {c: 20, pad: 6, dpr: 1}, cpuUhr = null;

// ---------- Feld ----------
function feld(n, seed, zwei) {
  const rnd = T.rng(seed), c = new Uint8Array(n * n);
  for (let k = 0; k < n * n; k++) c[k] = Math.floor(rnd() * 6);
  const nb = Array.from({length: n * n}, (_, k) => { const x = k % n, y = (k - x) / n, r = []; if (x) r.push(k - 1); if (x < n - 1) r.push(k + 1); if (y) r.push(k - n); if (y < n - 1) r.push(k + n); return r; });
  const start = zwei ? [(n - 1) * n, n - 1] : [0];                 // Spieler 1 unten links, Spieler 2 oben rechts
  if (zwei && c[start[0]] === c[start[1]]) c[start[1]] = (c[start[1]] + 1 + Math.floor(rnd() * 5)) % 6;
  const own = new Uint8Array(n * n), col = [0, 0, 0];
  start.forEach((s, i) => {
    const p = i + 1; col[p] = c[s]; own[s] = p;
    const st = [s]; while (st.length) { const k = st.pop(); for (const q of nb[k]) if (!own[q] && c[q] === col[p]) { own[q] = p; st.push(q); } }
  });
  return {n, seed, c, nb, start, own, col, wann: new Float64Array(n * n), alt: new Uint8Array(n * n), limit: 0};
}
// Felder, die Spieler p mit Farbe f dazugewinnt (ohne etwas zu ändern)
function gewinn(p, f, own = B.own) {
  const {c, nb} = B, mark = new Uint8Array(c.length), st = []; let g = 0;
  for (let k = 0; k < c.length; k++) if (own[k] === p) st.push(k);
  while (st.length) { const k = st.pop(); for (const q of nb[k]) if (!own[q] && !mark[q] && c[q] === f) { mark[q] = 1; g++; st.push(q); } }
  return {g, mark};
}
const mitMark = (own, mark, p) => { const o = own.slice(); for (let k = 0; k < o.length; k++) if (mark[k]) o[k] = p; return o; };
// beste Farbe für das Alleinspiel: zwei Züge vorausschauen
function besteFarbe(own, cur) {
  let best = -1, bw = -1;
  for (let f = 0; f < 6; f++) {
    if (f === cur) continue;
    const a = gewinn(1, f, own); if (!a.g) continue;
    const o2 = mitMark(own, a.mark, 1); let b2 = 0;
    for (let f2 = 0; f2 < 6; f2++) if (f2 !== f) b2 = Math.max(b2, gewinn(1, f2, o2).g);
    const w = (a.g + b2) * 1000 + a.g;
    if (w > bw) { bw = w; best = f; }
  }
  return best;
}
function loeserZuege() {
  let own = B.own.slice(), cur = B.col[1], z = 0, anz = own.filter(x => x === 1).length;
  while (anz < own.length && z < 200) { const f = besteFarbe(own, cur), a = gewinn(1, f, own); own = mitMark(own, a.mark, 1); anz += a.g; cur = f; z++; }
  return z;
}
const flaeche = p => { let a = 0; for (const o of B.own) if (o === p) a++; return a; };

// ---------- Spielablauf ----------
function los(e, spieler) { E = e; SPIELER = spieler; beginner = 1; runde(); }
function runde(seed) {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  clearTimeout(cpuUhr);
  const zwei = SPIELER.length === 2;
  cpuModus = SPIELER.some(s => s.cpu != null); gg = zwei && !cpuModus && N.gegenueber();
  B = feld(GR[E.opt.gr] || 16, seed != null ? seed : (Math.random() * 1e9) | 0, zwei);
  if (!zwei) B.limit = loeserZuege() + LUFT[E.opt.gr || 'm'];
  SP = SPIELER.map((sp, i) => ({sp, p: i + 1, zuege: 0, tipps: 0}));
  dran = zwei ? beginner : 1;
  aufbauen();
  laeuft = true;
  aktualisieren();
  if (zwei) { N.banner(SP[dran - 1].sp.name + ' beginnt', document.body, 1.2); cpuPruefen(); }
  zielHinweis(zwei);
}
// Kurzer Hinweis zum Ziel beim Start jeder Runde; verschwindet beim ersten Zug, beim Antippen oder nach ein paar Sekunden
function zielHinweis(zwei) {
  document.querySelectorAll('.ffziel').forEach(o => o.remove());
  if (zwei && gg) return;
  const h = el('div', 'ffziel');
  h.innerHTML = zwei
    ? `<small>Ziel</small><b>Mehr als die Hälfte erobern</b><span>${esc(SP[0].sp.name)} startet unten links, ${esc(SP[1].sp.name)} oben rechts.<br>Abwechselnd eine Farbe wählen – wer zuerst mehr als die Hälfte hat, gewinnt.</span>`
    : `<small>Ziel</small><b>Das ganze Feld in einer Farbe</b><span>in höchstens <em>${B.limit} Zügen</em> · du startest oben links (mit Ring)<br>Jede gewählte Farbe schluckt die angrenzenden Felder dieser Farbe.</span>`;
  document.body.appendChild(h);
  const weg = () => { h.classList.remove('an'); setTimeout(() => h.remove(), 400); };
  h.addEventListener('pointerdown', e => { e.stopPropagation(); weg(); });
  setTimeout(() => h.classList.add('an'), zwei ? 1300 : 250);
  setTimeout(weg, zwei ? 7500 : 6500);
}
function zug(p, f, still) {
  if (!laeuft || (SP.length === 2 && dran !== p)) return false;
  if (f === B.col[p] || (SP.length === 2 && f === B.col[3 - p])) { if (!still) ton.fehler(); return false; }
  const P = SP[p - 1], now = performance.now(), {g, mark} = gewinn(p, f);
  // Welle: vom Startfeld aus nach aussen umfärben
  const vorher = B.own.slice();
  for (let k = 0; k < mark.length; k++) if (mark[k]) B.own[k] = p;
  const dist = new Int16Array(B.own.length).fill(-1), q = [B.start[p - 1]]; dist[q[0]] = 0;
  for (let i = 0; i < q.length; i++) for (const k of B.nb[q[i]]) if (B.own[k] === p && dist[k] < 0) { dist[k] = dist[q[i]] + 1; q.push(k); }
  for (const k of q) { B.alt[k] = vorher[k] === p ? B.col[p] : B.c[k]; B.wann[k] = now + dist[k] * 16; }
  B.col[p] = f; P.zuege++;
  document.querySelectorAll('.ffziel').forEach(o => { o.classList.remove('an'); setTimeout(() => o.remove(), 400); });
  ton.setzen(); if (g >= 8) setTimeout(() => ton.tipp(), 120);
  document.querySelectorAll('.pad.tipp').forEach(b => b.classList.remove('tipp'));
  pruefeEnde(p);
  aktualisieren();
  return true;
}
function pruefeEnde(p) {
  const n = B.own.length;
  if (SP.length === 1) {
    const a = flaeche(1);
    if (a === n) return soloEnde(true);
    if (SP[0].zuege >= B.limit) return soloEnde(false);
    return;
  }
  const a = flaeche(1), b = flaeche(2);
  if (a * 2 > n || b * 2 > n || a + b === n) return duellEnde(a, b);
  dran = 3 - p;
  cpuPruefen();
}
function cpuPruefen() {
  const P = SP[dran - 1];
  if (!laeuft || !P || P.sp.cpu == null) return;
  cpuUhr = setTimeout(() => { if (laeuft && !N.pausiert()) zug(dran, cpuWahl(dran), true); else cpuPruefen(); }, 650 + Math.random() * 500);
}
function cpuWahl(p) {
  const st = SP[p - 1].sp.cpu, q = 3 - p, opts = [];
  for (let f = 0; f < 6; f++) {
    if (f === B.col[p] || f === B.col[q]) continue;
    const a = gewinn(p, f); let w = a.g;
    if (st === 2) {
      const o2 = mitMark(B.own, a.mark, p); let gegner = 0, weiter = 0;
      for (let f2 = 0; f2 < 6; f2++) {
        if (f2 !== B.col[q] && f2 !== f) gegner = Math.max(gegner, gewinn(q, f2, o2).g);
        if (f2 !== f) weiter = Math.max(weiter, gewinn(p, f2, o2).g);
      }
      w = a.g * 1.2 + weiter * .5 - gegner * .7;
    }
    opts.push({f, w: w + Math.random() * .01});
  }
  opts.sort((x, y) => y.w - x.w);
  if (st === 0) return opts[Math.floor(Math.random() * Math.min(3, opts.length))].f;
  return opts[0].f;
}
function tipp() {
  if (!laeuft || SP.length !== 1) return;
  const f = besteFarbe(B.own, B.col[1]); if (f < 0) return;
  SP[0].tipps++; ton.tipp();
  const b = SP[0].bar.querySelector(`.pad[data-f="${f}"]`); b.classList.remove('tipp'); void b.offsetWidth; b.classList.add('tipp');
}
function partie(sp) {
  if (!sp || !sp.p) return;
  const p = T.profile.hol(sp.p.id); if (!p) return;
  p.partien = p.partien || {}; p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.zuletzt = Date.now(); T.profile.aendern(p);
}
function soloEnde(gut) {
  laeuft = false;
  const P = SP[0], sp = P.sp, z = P.zuege, wertung = gut && E.opt.gr === 'm' && !P.tipps;
  const neu = wertung ? N.rekord(SPIEL, sp, z, false) : (partie(sp), false);
  if (gut) { N.geloest(SPIEL, sp); ton.sieg(); N.banner('Geflutet!', document.body, 1.3); funken(); }
  else { ton.remis(); N.banner('Keine Züge mehr', document.body, 1.3); }
  const p = sp.p ? T.profile.hol(sp.p.id) : null, rek = p && p.rekord ? p.rekord[SPIEL] : null, seed = B.seed;
  const hinweis = gut ? (E.opt.gr !== 'm' ? 'Rekorde zählen auf Grösse «Mittel».' : P.tipps ? 'Mit Tipp gelöst: zählt nicht als Rekord.' : '') : '';
  setTimeout(() => N.ende({titel: gut ? (neu && sp.p ? 'Neuer Rekord!' : 'Geschafft!') : 'Leider knapp',
    text: gut ? `${z} von ${B.limit} Zügen${hinweis ? '<br><small>' + hinweis + '</small>' : ''}` : `${Math.round(100 * flaeche(1) / B.own.length)} % gefüllt – mehr als ${B.limit} Züge gehen nicht.`,
    zeilen: sp.p ? [{name: sp.name, wert: rek != null ? 'Rekord ' + rek + ' Züge' : '–', neu: neu && rek === z, farbe: sp.farbe}] : [],
    nochmal: gut ? () => runde() : () => runde(seed), nochmalText: gut ? 'Neues Feld' : 'Gleiches Feld nochmal',
    neu: gut ? neueWahl : () => runde(), neuText: gut ? 'Neue Wahl' : 'Neues Feld'}), 1400);
}
function duellEnde(a, b, aufgabe) {
  laeuft = false; clearTimeout(cpuUhr);
  const n = B.own.length, s = aufgabe ? (aufgabe === 1 ? 0 : 1) : a > b ? 1 : a < b ? 0 : .5;
  const W = s === 1 ? SP[0] : s === 0 ? SP[1] : null;
  const res = N.duell(SPIEL, SP[0].sp, SP[1].sp, s);
  W ? ton.sieg() : ton.remis(); funken();
  N.banner(W ? W.sp.name + ' gewinnt!' : 'Unentschieden', document.body, 1.4);
  const zeilen = SP.map((P, i) => ({name: P.sp.name + (P === W ? ' ★' : ''), farbe: P.sp.farbe,
    wert: Math.round(100 * (i ? b : a) / n) + ' %' + (res[i] ? `  (${res[i].diff >= 0 ? '+' : ''}${res[i].diff} Elo)` : '')}));
  beginner = 3 - beginner;
  setTimeout(() => N.ende({titel: W ? `${W.sp.name} gewinnt!` : 'Unentschieden', text: aufgabe ? `${SP[aufgabe - 1].sp.name} hat aufgegeben.` : 'Wer mehr als die Hälfte erobert, gewinnt.', zeilen,
    doppelt: gg, nochmal: () => runde(), nochmalText: 'Revanche', neu: neueWahl}), 1500);
}
function aufgeben(p) { if (laeuft) duellEnde(flaeche(1), flaeche(2), p); }
function neueWahl() {
  laeuft = false; clearTimeout(cpuUhr); B = null; SP = [];
  wurzel.querySelectorAll('.fbar').forEach(b => b.remove());
  ctx.clearRect(0, 0, cv.width, cv.height);
  karte.zeigen();
}
function funken() {
  const r = cv.getBoundingClientRect();
  for (let i = 0; i < 6; i++) T.funken(r.left + Math.random() * r.width, r.top + Math.random() * r.height, 14, FARB[i].slice(1).match(/../g).map(h => parseInt(h, 16)).join(','));
}

// ---------- Leisten und Anzeige ----------
function aufbauen() {
  wurzel.querySelectorAll('.fbar').forEach(b => b.remove());
  const zwei = SP.length === 2;
  SP.forEach(P => {
    const b = el('div', 'fbar' + (P.sp.cpu != null ? ' cpu' : ''));
    b.innerHTML = '<div class="pads">' + FARB.map((f, i) => `<button class="pad" data-f="${i}" style="--f:${f}" aria-label="Farbe ${i + 1}"><svg viewBox="0 0 24 24">${SYM[i]}</svg></button>`).join('') + '</div>' +
      N.kopf(P.sp, zwei ? [{k: 'flaeche', n: 'Fläche'}] : [{k: 'zuege', n: 'Züge'}, {k: 'flaeche', n: 'Fläche'}], zwei ? [] : [{a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Neues Feld'}]);
    b.addEventListener('click', ev => {
      const pad = ev.target.closest('.pad');
      if (pad) { if (P.sp.cpu == null) zug(P.p, +pad.dataset.f); return; }
      const k = ev.target.closest('button[data-a]'); if (!k) return;
      ton.knopf();
      if (k.dataset.a === 'tipp') tipp();
      else if (k.dataset.a === 'neu') runde();
      else if (k.dataset.a === 'menue') N.menue(k, zwei
        ? [{n: 'Aufgeben', f: () => aufgeben(P.p)}, {n: 'Neue Wahl', f: neueWahl}]
        : [{n: 'Gleiches Feld nochmal', f: () => runde(B.seed)}, {n: 'Neues Feld', f: () => runde()}, {n: 'Neue Wahl', f: neueWahl}], P.rot);
    });
    wurzel.appendChild(b); P.bar = b;
  });
  platzieren();
}
function wert(P, k, v) { P.bar.querySelectorAll(`.hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }
function aktualisieren() {
  if (!B) return;
  const n = B.own.length, zwei = SP.length === 2;
  SP.forEach(P => {
    P.bar.querySelectorAll('.pad').forEach(b => { const f = +b.dataset.f; b.disabled = f === B.col[P.p] || (zwei && f === B.col[3 - P.p]); });
    wert(P, 'flaeche', Math.round(100 * flaeche(P.p) / n) + ' %');
    if (!zwei) wert(P, 'zuege', P.zuege + ' / ' + B.limit);
    P.bar.classList.toggle('dran', zwei && laeuft && dran === P.p);
    P.bar.classList.toggle('ruht', zwei && (!laeuft || dran !== P.p));
  });
}
function platzieren() {
  if (!B || !SP.length) return;
  const W = innerWidth, H = innerHeight, m = Math.min(W, H), zwei = SP.length === 2, neben = zwei && !gg && W >= H * 1.2;
  let oben = 0, unten = 0;
  SP.forEach((P, i) => {
    const b = P.bar, w = neben ? W / 2 : W;
    b.style.width = w + 'px'; b.classList.toggle('reihe', w >= 760);
    const h = b.offsetHeight, top = i === 0 || neben ? H - h : 0;
    P.rot = i === 1 && gg ? 180 : 0;
    Object.assign(b.style, {left: (neben && i ? W / 2 : 0) + 'px', top: top + 'px', transform: P.rot ? 'rotate(180deg)' : ''});
    if (top === 0) oben = Math.max(oben, h); else unten = Math.max(unten, h);
  });
  const ah = H - oben - unten - m * .03, aw = W * .96;
  const c = Math.max(8, Math.min(aw, ah) / (B.n + .5)), pad = c * .25, gr = B.n * c + pad * 2;
  M = {c, pad, dpr: Math.min(2, devicePixelRatio || 1)};
  Object.assign(cv.style, {left: (W - gr) / 2 + 'px', top: oben + m * .015 + (ah - gr) / 2 + 'px', width: gr + 'px', height: gr + 'px'});
  cv.width = Math.round(gr * M.dpr); cv.height = Math.round(gr * M.dpr);
}
addEventListener('resize', platzieren);
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function malen(now) {
  if (!B) return;
  const {c, pad, dpr} = M, n = B.n, gr = n * c + pad * 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, gr, gr);
  rr(0, 0, gr, gr, c * .5); ctx.fillStyle = 'rgba(8,12,34,.78)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(110,210,255,.28)'; ctx.stroke();
  const luecke = Math.max(1, c * .07);
  for (let k = 0; k < n * n; k++) {
    const x = k % n, y = (k - x) / n, o = B.own[k];
    let f = o ? B.col[o] : B.c[k], s = 0;
    if (o && now < B.wann[k]) f = B.alt[k];
    else if (o && now < B.wann[k] + 220) s = .1 * (1 - (now - B.wann[k]) / 220);
    const g = luecke - s * c, px = pad + x * c + g, py = pad + y * c + g, w = c - 2 * g;
    rr(px, py, w, w, c * .2);
    ctx.globalAlpha = o ? 1 : .86; ctx.fillStyle = FARB[f]; ctx.fill();
    if (o) { ctx.globalAlpha = .28; rr(px + w * .12, py + w * .1, w * .76, w * .28, c * .12); ctx.fillStyle = '#fff'; ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  // Gebietsgrenzen
  for (let p = 1; p <= SP.length; p++) {
    ctx.beginPath();
    for (let k = 0; k < n * n; k++) {
      if (B.own[k] !== p) continue;
      const x = k % n, y = (k - x) / n, X = pad + x * c, Y = pad + y * c;
      if (y === 0 || B.own[k - n] !== p) { ctx.moveTo(X, Y); ctx.lineTo(X + c, Y); }
      if (y === n - 1 || B.own[k + n] !== p) { ctx.moveTo(X, Y + c); ctx.lineTo(X + c, Y + c); }
      if (x === 0 || B.own[k - 1] !== p) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + c); }
      if (x === n - 1 || B.own[k + 1] !== p) { ctx.moveTo(X + c, Y); ctx.lineTo(X + c, Y + c); }
    }
    const farbe = SP.length === 2 ? SP[p - 1].sp.farbe : '#eafcff';
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(5,8,24,.85)'; ctx.lineWidth = c * .2; ctx.stroke();
    ctx.strokeStyle = farbe; ctx.lineWidth = c * .09; ctx.stroke();
    // Startfeld-Marke
    const s = B.start[p - 1], sx = pad + (s % n + .5) * c, sy = pad + (Math.floor(s / n) + .5) * c;
    ctx.beginPath(); ctx.arc(sx, sy, c * .3, 0, 6.283); ctx.fillStyle = 'rgba(5,8,24,.75)'; ctx.fill(); ctx.lineWidth = c * .07; ctx.strokeStyle = farbe; ctx.stroke();
    if (SP.length === 2) { ctx.fillStyle = '#fff'; ctx.font = `700 ${c * .32}px Jost, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((SP[p - 1].sp.name || '?')[0].toUpperCase(), sx, sy + c * .02); }
  }
}
T.tick.push(now => malen(now));
cv.addEventListener('pointerdown', e => {
  if (!B || !laeuft || N.pausiert()) return;
  const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left - M.pad) / M.c), y = Math.floor((e.clientY - r.top - M.pad) / M.c);
  if (x < 0 || y < 0 || x >= B.n || y >= B.n) return;
  const p = SP.length === 2 ? dran : 1, k = y * B.n + x;
  if (SP[p - 1].sp.cpu != null) return;
  zug(p, B.own[k] ? B.col[B.own[k]] : B.c[k]);
});

karte = N.startkarte({
  id: SPIEL, titel: 'Farbflut', sub: 'Farbe wählen, Feld fluten', icon: (window.NEONART || {}).farbflut,
  modi: [{v: '1', n: 'Allein', sitze: 1}, {v: '2', n: 'Zu zweit', d: 'abwechselnd', sitze: 2}, {v: 'cpu', n: 'Gegen Computer', sitze: 2, cpu: true}],
  optionen: [
    {k: 'gr', n: 'Grösse', w: [{v: 'k', n: 'Klein', d: '12 × 12'}, {v: 'm', n: 'Mittel', d: '16 × 16'}, {v: 'g', n: 'Gross', d: '20 × 20'}], std: 1},
    {k: 'stufe', n: 'Computer', w: [{v: 0, n: 'Leicht'}, {v: 1, n: 'Mittel'}, {v: 2, n: 'Stark'}], std: 1, wenn: E => E.modus === 'cpu'}
  ],
  wert: p => {
    const r = (p.rekord || {})[SPIEL], e = (p.elo || {})[SPIEL];
    return (r != null ? 'Rekord ' + r + ' Züge' : 'noch kein Rekord') + (e != null ? ' · ' + e + ' Elo' : '');
  },
  info: E => E.modus === '1' ? 'Du startest oben links. Wähle eine Farbe: Dein Gebiet schluckt alle angrenzenden Felder dieser Farbe. Fülle das ganze Feld, bevor die Züge ausgehen.'
    : 'Ihr startet in gegenüberliegenden Ecken und wählt abwechselnd eine Farbe. Wer mehr als die Hälfte erobert, gewinnt.',
  los
});
T.start();
window.__ready = true;
window.__flut = {get B() { return B; }, get SP() { return SP; }, get dran() { return dran; }, get laeuft() { return laeuft; }, feld, zug, besteFarbe, gewinn, flaeche,
  loeserZuege: () => loeserZuege(), loesen() { let i = 0; while (laeuft && SP.length === 1 && i++ < 300) zug(1, besteFarbe(B.own, B.col[1]), true); }};
})();
