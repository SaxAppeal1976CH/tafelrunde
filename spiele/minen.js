// Minensuche: allein alle sicheren Felder aufdecken. Zu zweit «Minenjagd»: abwechselnd tippen, wer eine Mine trifft, bekommt sie
// und darf nochmal. Wer mehr als die Hälfte der Minen hat, gewinnt.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, {ton, el} = T;
const SPIEL = 'minen';
const GR = {k: [10, 8, 12], m: [18, 11, 36], g: [24, 13, 62]};      // Breite, Höhe, Minen (quer)
const GRD = {k: [11, 9, 21], m: [17, 11, 41], g: [21, 13, 61]};     // Minenjagd: ungerade Minenzahl
const ZF = [null, '#3ee6ff', '#5fff9e', '#ff5fd2', '#a27bff', '#ffd25f', '#ff8a5f', '#eaf6ff', '#8fa3c8'];
const wurzel = document.getElementById('spiel'), cv = document.getElementById('brett'), ctx = cv.getContext('2d');
let karte = null, E = null, SPIELER = [], SP = [], B = null, laeuft = false, dran = 1, beginner = 1, cpuModus = false, gg = false, fahne = false;
let M = {c: 20, pad: 6, dpr: 1}, cpuUhr = null, zeit = 0, zeitAnz = -1, gestartet = false, blink = null, griffe = new Map();
// auf: 0 verdeckt, 1 offen, 2 Fahne, 3/4 Mine von Spieler 1/2, 5 Mine explodiert, 6 Mine gezeigt

// ---------- Feld ----------
function feld(w, h, minen) {
  const n = w * h, nb = Array.from({length: n}, (_, k) => {
    const x = k % w, y = (k - x) / w, r = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < w && b < h) r.push(b * w + a); }
    return r;
  });
  return {w, h, n, minen, nb, mine: new Uint8Array(n), zahl: new Uint8Array(n), auf: new Uint8Array(n), wann: new Float64Array(n), gelegt: false, punkte: [0, 0, 0]};
}
function legen(frei) {
  const sperre = new Set(frei >= 0 ? [frei, ...B.nb[frei]] : []), kand = [];
  for (let k = 0; k < B.n; k++) if (!sperre.has(k)) kand.push(k);
  for (let i = 0; i < B.minen; i++) { const j = i + Math.floor(Math.random() * (kand.length - i)); [kand[i], kand[j]] = [kand[j], kand[i]]; B.mine[kand[i]] = 1; }
  for (let k = 0; k < B.n; k++) B.zahl[k] = B.nb[k].reduce((s, q) => s + B.mine[q], 0);
  B.gelegt = true;
}
function aufdecken(k0) {
  const now = performance.now(), q = [k0], d = new Map([[k0, 0]]);
  B.auf[k0] = 1; B.wann[k0] = now;
  for (let i = 0; i < q.length; i++) {
    const k = q[i]; if (B.zahl[k]) continue;
    for (const j of B.nb[k]) if (B.auf[j] === 0 || (B.auf[j] === 2 && SP.length === 1 && !B.mine[j])) {
      if (B.mine[j]) continue;
      B.auf[j] = 1; d.set(j, d.get(k) + 1); B.wann[j] = now + d.get(j) * 14; q.push(j);
    }
  }
  return q.length;
}
const offen = () => { let a = 0; for (let k = 0; k < B.n; k++) if (B.auf[k] === 1) a++; return a; };
const fahnen = () => { let a = 0; for (let k = 0; k < B.n; k++) if (B.auf[k] === 2) a++; return a; };

// Was ist aus den offenen Zahlen sicher? (für Tipp und Computer)
function wissen(teilmengen) {
  const mine = new Set(), sicher = new Set(), C = [];
  for (let k = 0; k < B.n; k++) {
    if (B.auf[k] !== 1 || !B.zahl[k]) continue;
    const U = [], K = B.nb[k].filter(j => B.auf[j] >= 3).length;
    for (const j of B.nb[k]) if (B.auf[j] === 0 || B.auf[j] === 2) U.push(j);
    if (U.length) C.push({U, r: B.zahl[k] - K});
  }
  let neu = true;
  while (neu) {
    neu = false;
    for (const c of C) {
      const U = c.U.filter(j => !mine.has(j) && !sicher.has(j)), r = c.r - c.U.filter(j => mine.has(j)).length;
      if (!U.length) continue;
      if (r === 0) U.forEach(j => { sicher.add(j); neu = true; });
      else if (r === U.length) U.forEach(j => { mine.add(j); neu = true; });
    }
    if (!neu && teilmengen) {
      const offenC = C.map(c => ({U: c.U.filter(j => !mine.has(j) && !sicher.has(j)), r: c.r - c.U.filter(j => mine.has(j)).length})).filter(c => c.U.length);
      for (const a of offenC) for (const b of offenC) {
        if (a === b || a.U.length >= b.U.length || !a.U.every(j => b.U.includes(j))) continue;
        const rest = b.U.filter(j => !a.U.includes(j)), r = b.r - a.r;
        if (r === 0) rest.forEach(j => { if (!sicher.has(j)) { sicher.add(j); neu = true; } });
        else if (r === rest.length) rest.forEach(j => { if (!mine.has(j)) { mine.add(j); neu = true; } });
      }
    }
  }
  return {mine, sicher, C};
}

// ---------- Spielablauf ----------
function los(e, spieler) { E = e; SPIELER = spieler; beginner = 1; runde(); }
function runde() {
  document.querySelectorAll('.nende, .pmenue').forEach(o => o.remove());
  clearTimeout(cpuUhr);
  const zwei = SPIELER.length === 2;
  cpuModus = SPIELER.some(s => s.cpu != null); gg = zwei && !cpuModus && N.gegenueber();
  SP = SPIELER.map((sp, i) => ({sp, p: i + 1, tipps: 0}));
  B = null; aufbauen();
  const fl = flaeche();
  let [w, h, m] = (zwei ? GRD : GR)[E.opt.gr] || (zwei ? GRD.m : GR.m);
  if (fl.ah > fl.aw * 1.1) [w, h] = [h, w];
  B = feld(w, h, m);
  if (zwei) legen(-1);
  zeit = 0; zeitAnz = -1; gestartet = false; fahne = false; blink = null;
  dran = zwei ? beginner : 1;
  laeuft = true;
  platzieren(); aktualisieren();
  if (zwei) { N.banner(SP[dran - 1].sp.name + ' beginnt', document.body, 1.2); cpuPruefen(); }
}
function tippen(k, lang) {
  if (!laeuft || N.pausiert()) return;
  if (SP.length === 2) return jagen(dran, k);
  const a = B.auf[k];
  if (lang || (fahne && a !== 1)) {
    if (a === 0 || a === 2) { B.auf[k] = a ? 0 : 2; ton.setzen(); aktualisieren(); }
    return;
  }
  if (a === 2) { ton.fehler(); return; }
  if (!B.gelegt) { legen(k); gestartet = true; }
  if (a === 1) {                                      // offene Zahl: Nachbarn aufdecken, wenn genug Fahnen stehen
    const nf = B.nb[k].filter(j => B.auf[j] === 2).length, zu = B.nb[k].filter(j => B.auf[j] === 0);
    if (!B.zahl[k] || nf !== B.zahl[k] || !zu.length) return;
    const boom = zu.find(j => B.mine[j]);
    if (boom != null) return explodiert(boom);
    zu.forEach(j => { if (B.auf[j] === 0) aufdecken(j); });
    ton.wisch(); aktualisieren(); return pruefeSieg();
  }
  if (B.mine[k]) return explodiert(k);
  const z = aufdecken(k);
  z > 6 ? ton.wisch() : ton.klack();
  aktualisieren(); pruefeSieg();
}
function pruefeSieg() {
  if (offen() === B.n - B.minen) {
    laeuft = false;
    for (let k = 0; k < B.n; k++) if (B.mine[k]) B.auf[k] = 2;
    soloEnde(true);
  }
}
function explodiert(k) {
  laeuft = false; const now = performance.now();
  B.auf[k] = 5; B.wann[k] = now;
  const [x, y] = bildschirm(k); T.funken(x, y, 40, '255,95,122'); ton.schlagen();
  let i = 0;
  for (let j = 0; j < B.n; j++) if (B.mine[j] && j !== k && B.auf[j] !== 2) { B.auf[j] = 6; B.wann[j] = now + 200 + (i++) * 35; }
  for (let j = 0; j < B.n; j++) if (B.auf[j] === 2 && !B.mine[j]) B.auf[j] = 7;   // falsche Fahne
  aktualisieren();
  soloEnde(false);
}
function jagen(p, k) {
  if (!laeuft || dran !== p || B.auf[k] !== 0) return false;
  if (B.mine[k]) {
    B.auf[k] = 2 + p; B.wann[k] = performance.now(); B.punkte[p]++;
    const [x, y] = bildschirm(k); T.funken(x, y, 22, SP[p - 1].sp.farbe.slice(1).match(/../g).map(h => parseInt(h, 16)).join(','));
    ton.tipp(); setTimeout(() => ton.setzen(), 90);
    aktualisieren();
    if (B.punkte[p] * 2 > B.minen) return duellEnde(p);
    cpuPruefen();                                     // wer trifft, darf nochmal
    return true;
  }
  const z = aufdecken(k); z > 6 ? ton.wisch() : ton.klack();
  dran = 3 - p; aktualisieren(); cpuPruefen();
  return true;
}
function cpuPruefen() {
  const P = SP[dran - 1];
  clearTimeout(cpuUhr);
  if (!laeuft || !P || P.sp.cpu == null) return;
  cpuUhr = setTimeout(() => { if (laeuft && !N.pausiert()) jagen(dran, cpuWahl(dran)); else cpuPruefen(); }, 700 + Math.random() * 600);
}
function cpuWahl(p) {
  const st = SP[p - 1].sp.cpu, W = wissen(st === 2), zu = [];
  for (let k = 0; k < B.n; k++) if (B.auf[k] === 0) zu.push(k);
  const sichereMinen = [...W.mine].filter(k => B.auf[k] === 0);
  if (sichereMinen.length && (st > 0 || Math.random() < .65)) return sichereMinen[Math.floor(Math.random() * sichereMinen.length)];
  if (st === 0 && Math.random() < .35) return zu[Math.floor(Math.random() * zu.length)];
  // Wahrscheinlichkeit grob schätzen: am Rand der Zahlen höchster Anteil, sonst Durchschnitt
  const rest = B.minen - B.punkte[1] - B.punkte[2], wk = new Map();
  for (const c of W.C) { const U = c.U.filter(j => B.auf[j] === 0); if (!U.length) continue; const w = Math.max(0, c.r) / U.length; U.forEach(j => wk.set(j, Math.max(wk.get(j) || 0, w))); }
  const dicht = rest / Math.max(1, zu.length);
  let best = zu[0], bw = -1;
  for (const k of zu) { const w = W.sicher.has(k) ? -1 : wk.has(k) ? wk.get(k) : dicht; const v = w + Math.random() * .02; if (v > bw) { bw = v; best = k; } }
  return best;
}
function tipp() {
  if (!laeuft || SP.length !== 1) return;
  SP[0].tipps++; ton.tipp();
  if (!B.gelegt) { const k = Math.floor(B.h / 2) * B.w + Math.floor(B.w / 2); blink = {k, t: performance.now()}; tippen(k); return; }
  const W = wissen(true);
  let k = [...W.sicher].find(j => B.auf[j] === 0);
  if (k == null) {                                    // nichts sicher: ein sicheres Feld am Rand der offenen Fläche verraten
    const rand = []; for (let j = 0; j < B.n; j++) if (B.auf[j] === 0 && !B.mine[j] && B.nb[j].some(q => B.auf[q] === 1)) rand.push(j);
    k = rand.length ? rand[Math.floor(Math.random() * rand.length)] : null;
  }
  if (k == null) return;
  blink = {k, t: performance.now()};
  aufdecken(k); aktualisieren(); pruefeSieg();
}
function partie(sp) {
  if (!sp || !sp.p) return;
  const p = T.profile.hol(sp.p.id); if (!p) return;
  p.partien = p.partien || {}; p.partien[SPIEL] = (p.partien[SPIEL] || 0) + 1; p.zuletzt = Date.now(); T.profile.aendern(p);
}
function soloEnde(gut) {
  const P = SP[0], sp = P.sp, t = Math.max(1, Math.round(zeit)), wertung = gut && E.opt.gr === 'm' && !P.tipps;
  const neu = wertung ? N.rekord(SPIEL, sp, t, false) : (partie(sp), false);
  if (gut) { N.geloest(SPIEL, sp); ton.sieg(); N.banner('Geräumt!', document.body, 1.3); }
  else N.banner('Bumm!', document.body, 1.2);
  const p = sp.p ? T.profile.hol(sp.p.id) : null, rek = p && p.rekord ? p.rekord[SPIEL] : null;
  const hinweis = gut ? (E.opt.gr !== 'm' ? 'Rekorde zählen auf Grösse «Mittel».' : P.tipps ? 'Mit Tipp gelöst: zählt nicht als Rekord.' : '') : '';
  const pct = Math.round(100 * offen() / (B.n - B.minen));
  setTimeout(() => N.ende({titel: gut ? (neu && sp.p ? 'Neuer Rekord!' : 'Alles geräumt!') : 'Mine erwischt',
    text: gut ? `${N.zeit(t)}${hinweis ? '<br><small>' + hinweis + '</small>' : ''}` : `${pct} % aufgedeckt nach ${N.zeit(t)}.`,
    zeilen: sp.p ? [{name: sp.name, wert: rek != null ? 'Rekord ' + N.zeit(rek) : '–', neu: neu && rek === t, farbe: sp.farbe}] : [],
    nochmal: () => runde(), nochmalText: 'Neues Feld', neu: neueWahl}), gut ? 1400 : 1700);
}
function duellEnde(p, aufgabe) {
  laeuft = false; clearTimeout(cpuUhr);
  const s = p === 1 ? 1 : p === 2 ? 0 : .5, W = SP[p - 1];
  const res = N.duell(SPIEL, SP[0].sp, SP[1].sp, s);
  ton.sieg(); N.banner(W.sp.name + ' gewinnt!', document.body, 1.4);
  const now = performance.now(); let i = 0;
  for (let k = 0; k < B.n; k++) if (B.mine[k] && B.auf[k] === 0) { B.auf[k] = 6; B.wann[k] = now + 300 + (i++) * 30; }
  const zeilen = SP.map((P, j) => ({name: P.sp.name + (P === W ? ' ★' : ''), farbe: P.sp.farbe,
    wert: B.punkte[j + 1] + ' Minen' + (res[j] ? `  (${res[j].diff >= 0 ? '+' : ''}${res[j].diff} Elo)` : '')}));
  beginner = 3 - beginner;
  setTimeout(() => N.ende({titel: `${W.sp.name} gewinnt!`, text: aufgabe ? `${SP[aufgabe - 1].sp.name} hat aufgegeben.` : `Mehr als die Hälfte der ${B.minen} Minen gefunden.`, zeilen,
    doppelt: gg, nochmal: () => runde(), nochmalText: 'Revanche', neu: neueWahl}), 1600);
}
function aufgeben(p) { if (laeuft) duellEnde(3 - p, p); }
function neueWahl() {
  laeuft = false; clearTimeout(cpuUhr); B = null; SP = [];
  wurzel.querySelectorAll('.fbar').forEach(b => b.remove());
  ctx.clearRect(0, 0, cv.width, cv.height);
  karte.zeigen();
}

// ---------- Leisten ----------
function aufbauen() {
  wurzel.querySelectorAll('.fbar').forEach(b => b.remove());
  const zwei = SP.length === 2;
  SP.forEach(P => {
    const b = el('div', 'fbar' + (P.sp.cpu != null ? ' cpu' : ''));
    b.innerHTML = N.kopf(P.sp, zwei ? [{k: 'treffer', n: 'Minen'}] : [{k: 'zeit', n: 'Zeit'}, {k: 'rest', n: 'Minen'}],
      zwei ? [] : [{a: 'fahne', icon: 'fahne', n: 'Fahnen setzen'}, {a: 'tipp', icon: 'tipp', n: 'Tipp'}, {a: 'neu', icon: 'neu', n: 'Neues Feld'}]);
    b.addEventListener('click', ev => {
      const k = ev.target.closest('button[data-a]'); if (!k) return;
      ton.knopf();
      if (k.dataset.a === 'fahne') { fahne = !fahne; aktualisieren(); }
      else if (k.dataset.a === 'tipp') tipp();
      else if (k.dataset.a === 'neu') runde();
      else if (k.dataset.a === 'menue') N.menue(k, zwei
        ? [{n: 'Aufgeben', f: () => aufgeben(P.p)}, {n: 'Neue Wahl', f: neueWahl}]
        : [{n: 'Neues Feld', f: () => runde()}, {n: 'Neue Wahl', f: neueWahl}], P.rot);
    });
    wurzel.appendChild(b); P.bar = b;
  });
}
function wert(P, k, v) { P.bar.querySelectorAll(`.hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }
function aktualisieren() {
  if (!B) return;
  const zwei = SP.length === 2;
  SP.forEach(P => {
    if (zwei) wert(P, 'treffer', B.punkte[P.p] + ' / ' + B.minen);
    else { wert(P, 'rest', B.minen - fahnen()); const f = P.bar.querySelector('[data-a="fahne"]'); f && f.classList.toggle('an', fahne); }
    P.bar.classList.toggle('dran', zwei && laeuft && dran === P.p);
    P.bar.classList.toggle('ruht', zwei && (!laeuft || dran !== P.p));
  });
}
// Leisten setzen, freie Fläche fürs Brett zurückgeben
function flaeche() {
  const W = innerWidth, H = innerHeight, m = Math.min(W, H), zwei = SP.length === 2, neben = zwei && !gg && W >= H * 1.2;
  let oben = 0, unten = 0;
  SP.forEach((P, i) => {
    const b = P.bar, w = neben ? W / 2 : W;
    b.style.width = w + 'px';
    const h = b.offsetHeight, top = i === 0 || neben ? H - h : 0;
    P.rot = i === 1 && gg ? 180 : 0;
    Object.assign(b.style, {left: (neben && i ? W / 2 : 0) + 'px', top: top + 'px', transform: P.rot ? 'rotate(180deg)' : ''});
    if (top === 0) oben = Math.max(oben, h); else unten = Math.max(unten, h);
  });
  return {oben, aw: W * .96, ah: H - oben - unten - m * .03, m};
}
function platzieren() {
  if (!SP.length) return;
  const f = flaeche(); if (!B) return;
  const c = Math.max(8, Math.min(f.aw / (B.w + .5), f.ah / (B.h + .5))), pad = c * .25, gw = B.w * c + pad * 2, gh = B.h * c + pad * 2;
  M = {c, pad, dpr: Math.min(2, devicePixelRatio || 1)};
  Object.assign(cv.style, {left: (innerWidth - gw) / 2 + 'px', top: f.oben + f.m * .015 + (f.ah - gh) / 2 + 'px', width: gw + 'px', height: gh + 'px'});
  cv.width = Math.round(gw * M.dpr); cv.height = Math.round(gh * M.dpr);
}
addEventListener('resize', platzieren);
function bildschirm(k) {
  const r = cv.getBoundingClientRect();
  return [r.left + M.pad + (k % B.w + .5) * M.c, r.top + M.pad + (Math.floor(k / B.w) + .5) * M.c];
}

// ---------- Darstellung ----------
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function mineMalen(cx, cy, r, farbe) {
  ctx.strokeStyle = farbe; ctx.lineWidth = r * .22; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.moveTo(cx + Math.cos(a) * r * .6, cy + Math.sin(a) * r * .6); ctx.lineTo(cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * 1.25); } ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * .82, 0, 6.283); ctx.fillStyle = '#0b1230'; ctx.fill(); ctx.lineWidth = r * .2; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - r * .25, cy - r * .25, r * .2, 0, 6.283); ctx.fillStyle = farbe; ctx.fill();
}
function fahneMalen(cx, cy, c, farbe) {
  ctx.strokeStyle = '#dfe9ff'; ctx.lineWidth = Math.max(1.5, c * .055); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - c * .13, cy + c * .27); ctx.lineTo(cx - c * .13, cy - c * .27); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - c * .11, cy - c * .27); ctx.lineTo(cx + c * .22, cy - c * .14); ctx.lineTo(cx - c * .11, cy - c * .01); ctx.closePath();
  ctx.fillStyle = farbe; ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - c * .26, cy + c * .28); ctx.lineTo(cx + c * .02, cy + c * .28); ctx.stroke();
}
function malen(now) {
  if (!B) return;
  const {c, pad, dpr} = M, gw = B.w * c + pad * 2, gh = B.h * c + pad * 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, gw, gh);
  rr(0, 0, gw, gh, c * .45); ctx.fillStyle = 'rgba(6,10,30,.82)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(110,210,255,.28)'; ctx.stroke();
  const g = Math.max(1, c * .06);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 ${c * .56}px Jost, sans-serif`;
  for (let k = 0; k < B.n; k++) {
    const x = k % B.w, y = (k - x) / B.w, X = pad + x * c, Y = pad + y * c, cx = X + c / 2, cy = Y + c / 2;
    let a = B.auf[k];
    const spaet = now < B.wann[k];
    if ((a === 1 || a === 6) && spaet) a = 0;
    if (a === 0 || a === 2 || a === 7) {
      rr(X + g, Y + g, c - 2 * g, c - 2 * g, c * .16);
      ctx.fillStyle = a === 7 ? '#5a2238' : '#25397a'; ctx.fill();
      rr(X + g, Y + g, c - 2 * g, (c - 2 * g) * .5, c * .16); ctx.fillStyle = 'rgba(150,200,255,.12)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(126,200,255,.32)'; rr(X + g, Y + g, c - 2 * g, c - 2 * g, c * .16); ctx.stroke();
      if (a === 2 || a === 7) fahneMalen(cx, cy, c, '#ff5f7a');
      if (a === 7) { ctx.strokeStyle = '#fff'; ctx.lineWidth = c * .06; ctx.beginPath(); ctx.moveTo(cx - c * .25, cy - c * .25); ctx.lineTo(cx + c * .25, cy + c * .25); ctx.stroke(); }
    } else {
      const auf = Math.min(1, (now - B.wann[k]) / 160);
      rr(X + g, Y + g, c - 2 * g, c - 2 * g, c * .14);
      ctx.fillStyle = a === 5 ? `rgba(255,70,100,${.55 + .25 * Math.sin(now / 120)})` : a >= 3 && a <= 4 ? 'rgba(20,28,64,.95)' : 'rgba(14,22,52,.9)'; ctx.fill();
      ctx.globalAlpha = auf;
      if (a === 1 && B.zahl[k]) { ctx.fillStyle = ZF[B.zahl[k]]; ctx.fillText(B.zahl[k], cx, cy + c * .03); }
      else if (a === 3 || a === 4) mineMalen(cx, cy, c * .26, SP[a - 3] ? SP[a - 3].sp.farbe : '#ff5f7a');
      else if (a === 5 || a === 6) mineMalen(cx, cy, c * .26, a === 5 ? '#fff' : '#ff5f7a');
      ctx.globalAlpha = 1;
    }
  }
  if (blink) {
    const a = 1 - (now - blink.t) / 1100;
    if (a <= 0) blink = null;
    else { const X = pad + (blink.k % B.w) * c, Y = pad + Math.floor(blink.k / B.w) * c; rr(X, Y, c, c, c * .2); ctx.strokeStyle = `rgba(255,210,95,${a.toFixed(3)})`; ctx.lineWidth = c * .08; ctx.stroke(); }
  }
}
T.tick.push((now, dt) => {
  if (!B) return;
  if (SP.length === 1 && laeuft && gestartet && !N.pausiert()) {
    zeit += dt; const s = Math.floor(zeit);
    if (s !== zeitAnz) { zeitAnz = s; wert(SP[0], 'zeit', N.zeit(s)); }
  }
  malen(now);
});

// ---------- Bedienung: tippen deckt auf, lange drücken setzt eine Fahne ----------
const zelle = e => {
  const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left - M.pad) / M.c), y = Math.floor((e.clientY - r.top - M.pad) / M.c);
  return x < 0 || y < 0 || x >= B.w || y >= B.h ? -1 : y * B.w + x;
};
cv.addEventListener('pointerdown', e => {
  if (!B || !laeuft || N.pausiert()) return;
  if (SP.length === 2 && SP[dran - 1].sp.cpu != null) return;
  const k = zelle(e); if (k < 0) return;
  const g = {k, lang: false};
  if (SP.length === 1) g.t = setTimeout(() => { g.lang = true; tippen(k, true); if (navigator.vibrate) navigator.vibrate(25); }, 430);
  griffe.set(e.pointerId, g);
});
const loslassen = e => { const g = griffe.get(e.pointerId); if (!g) return null; griffe.delete(e.pointerId); clearTimeout(g.t); return g; };
cv.addEventListener('pointerup', e => { const g = loslassen(e); if (g && !g.lang) tippen(g.k); });
cv.addEventListener('pointercancel', loslassen);
cv.addEventListener('contextmenu', e => e.preventDefault());

karte = N.startkarte({
  id: SPIEL, titel: 'Minensuche', sub: 'Zahlen lesen, Minen meiden', icon: (window.NEONART || {}).minen,
  modi: [{v: '1', n: 'Allein', sitze: 1}, {v: '2', n: 'Minenjagd', d: 'zu zweit', sitze: 2}, {v: 'cpu', n: 'Gegen Computer', d: 'Minenjagd', sitze: 2, cpu: true}],
  optionen: [
    {k: 'gr', n: 'Grösse', w: [{v: 'k', n: 'Klein'}, {v: 'm', n: 'Mittel'}, {v: 'g', n: 'Gross'}], std: 1},
    {k: 'stufe', n: 'Computer', w: [{v: 0, n: 'Leicht'}, {v: 1, n: 'Mittel'}, {v: 2, n: 'Stark'}], std: 1, wenn: E => E.modus === 'cpu'}
  ],
  wert: p => {
    const r = (p.rekord || {})[SPIEL], e = (p.elo || {})[SPIEL];
    return (r != null ? 'Rekord ' + N.zeit(r) : 'noch kein Rekord') + (e != null ? ' · ' + e + ' Elo' : '');
  },
  info: E => E.modus === '1' ? 'Tippen deckt auf, lange drücken setzt eine Fahne. Jede Zahl sagt, wie viele Minen rundherum liegen. Der erste Tipp ist immer sicher.'
    : 'Abwechselnd ein Feld antippen. Wer eine Mine erwischt, bekommt sie und darf nochmal. Mehr als die Hälfte der Minen gewinnt.',
  los
});
T.start();
window.__ready = true;
window.__minen = {get B() { return B; }, get SP() { return SP; }, get dran() { return dran; }, get laeuft() { return laeuft; }, get fahne() { return fahne; }, tippen, jagen, wissen, bildschirm, legen,
  raeumen() { for (let k = 0; k < B.n && laeuft; k++) if (!B.mine[k] && B.auf[k] !== 1) { if (B.auf[k] === 2) B.auf[k] = 0; tippen(k); } }};
})();
