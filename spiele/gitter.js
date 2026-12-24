// Buchstabengitter für den Spieletisch: versteckte Wörter mit dem Finger markieren. Allein auf Zeit, reihum mit Uhr, oder zu zweit am Tisch gleichzeitig um die Wette.
(function () {
'use strict';
const T = window.Tafel, {$, el, esc, ton} = T, {sleep, mische, TEMPO} = window.Partie, GR = {klein: [8, 6], mittel: [10, 9], gross: [12, 12]}, ZEIT = 30;
const P = window.Partie({id: 'gitter', min: 1, max: 4, std: () => [{typ: 'm', id: null, sitz: 'u'}], stufen: [{n: 'Anfänger', d: 'sucht lange'}, {n: 'Kennerin', d: 'findet zügig'}, {n: 'Adlerauge', d: 'sieht fast alles sofort'}],
  optionen: [{k: 'thema', n: 'Thema', w: window.Woerter.themen.map(t => [t, t]).concat([['alle', 'gemischt']]), std: 'Tiere'}, {k: 'gr', n: 'Grösse', w: [['klein', 'klein'], ['mittel', 'mittel, auch schräg'], ['gross', 'gross, auch rückwärts']], std: 'mittel'}],
  aufbau, layout, los, abbau: G => clearInterval(G.iv), rekord: 'hoch', stand: G => ({W: G.W, F: G.F, da: G.da, p: G.p, dran: G.dran, t: G.t, hilf: G.hilf}), menue: () => [], info: p => { const n = T.profile.partien(p, 'gitter'), r = (p.rekord || {}).gitter; return n ? `${n} ${n === 1 ? 'Partie' : 'Partien'}${r != null ? ' · bestens ' + r + ' Punkte' : ''}` : 'noch keine Partie'; }});
const box = $('#buehne'), RI = {klein: [[1, 0], [0, 1]], mittel: [[1, 0], [0, 1], [1, 1], [1, -1]], gross: [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]]};
const HART = ['FICK', 'NAZI', 'HURE', 'ARSCH', 'SEX', 'KOT', 'HASS', 'JUDE', 'FOTZE', 'TOD', 'MORD', 'SS', 'SA'];

// ---------- Gitter bauen ----------
function waehle() { const [n, z] = GR[P.E.gr], L = mische(window.Woerter.von(P.E.thema).map(x => x.w.toUpperCase()).filter(w => w.length <= n && w.length > 3)), R = []; for (const w of L) if (R.length < z && !R.some(x => x.includes(w) || w.includes(x))) R.push(w); return R; }
function gitter(W) {
  const [n] = GR[P.E.gr], D = RI[P.E.gr]; for (let v = 0; v < 400; v++) {
    const g = Array(n * n).fill(''), O = []; let gut = true;
    for (const w of W.slice().sort((a, b) => b.length - a.length)) { let best = null; for (let k = 0; k < 90; k++) { const [dx, dy] = D[Math.floor(Math.random() * D.length)], x = Math.floor(Math.random() * n), y = Math.floor(Math.random() * n), ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1); if (ex < 0 || ey < 0 || ex >= n || ey >= n) continue; let tr = 0, ok = true; for (let i = 0; i < w.length && ok; i++) { const q = g[(y + dy * i) * n + x + dx * i]; if (q && q !== w[i]) ok = false; else if (q) tr++; } if (ok && tr < w.length && (!best || tr > best.tr)) best = {x, y, dx, dy, tr}; } if (!best) { gut = false; break; } for (let i = 0; i < w.length; i++) g[(best.y + best.dy * i) * n + best.x + best.dx * i] = w[i]; O.push({w, a: best.y * n + best.x, b: (best.y + best.dy * (w.length - 1)) * n + best.x + best.dx * (w.length - 1)}); }
    if (!gut) continue; const V = W.join('') + 'ENISRATDHULCGMOBWFKZ', leer = g.map(x => !x); for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = V[Math.floor(Math.random() * V.length)];
    // keine unschönen Zufallswörter: betroffene Füllbuchstaben neu ziehen
    for (let r = 0; r < 60; r++) { const f = zufall(g, n); if (!f) break; f.filter(i => leer[i]).forEach(i => { g[i] = 'ENIRULMOBW'[Math.floor(Math.random() * 10)]; }); if (!f.some(i => leer[i])) break; } return {n, g, O};
  } return null;
}
function zufall(g, n) { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dx, dy] of RI.gross) for (const w of HART) { if (w.length < 3) continue; const I = []; for (let i = 0; i < w.length; i++) { const a = x + dx * i, b = y + dy * i; if (a < 0 || b < 0 || a >= n || b >= n || g[b * n + a] !== w[i]) break; I.push(b * n + a); } if (I.length === w.length) return I; } return null; }

function aufbau(G, st) { if (st) Object.assign(G, st); else { const W = waehle(); Object.assign(G, {W, F: (G.duo ? [0, 1] : [0]).map(() => gitter(W)), da: W.map(() => null), p: G.sp.map(() => 0), dran: 0, t: 0, hilf: 0}); } if (!G.duo && G.F.length > 1) G.F.length = 1; if (G.duo && G.F.length < 2) G.F.push(gitter(G.W)); G.zg = [null, null]; G.rest = ZEIT; box.innerHTML = '<div id="feld"></div>'; }
const rennen = G => G.duo && G.sp.length === 2 && G.M.length === 2, allein = G => G.sp.length === 1, zeitT = t => `${Math.floor(t / 60)}:${String(Math.floor(t) % 60).padStart(2, '0')}`;

// ---------- Zeichnen ----------
const stil = (x, y, w, h, mehr = '') => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${mehr}`, mitte = (n, i) => [i % n * 100 + 50, ((i / n) | 0) * 100 + 50];
function gitterSVG(G, f) {
  const {n, g, O} = G.F[f], S = n * 100; let h = `<svg viewBox="-26 -26 ${S + 52} ${S + 52}"><rect x="-26" y="-26" width="${S + 52}" height="${S + 52}" rx="34" fill="#4a2a14" stroke="#d1a654" stroke-width="5"/><rect x="-6" y="-6" width="${S + 12}" height="${S + 12}" rx="20" fill="#f6e9cb"/>`;
  for (let i = 0; i < n * n; i++) if ((i % n + ((i / n) | 0)) % 2) { const [x, y] = mitte(n, i); h += `<rect x="${x - 50}" y="${y - 50}" width="100" height="100" fill="#eedcb4" rx="8"/>`; }
  const strich = (a, b, k, farbe) => { const [x, y] = mitte(n, a), [q, w] = mitte(n, b); return `<path class="${k}" stroke="${farbe}" d="M${x} ${y}L${q + .01} ${w}"/>`; };
  G.W.forEach((w, k) => { const d = G.da[k]; if (!d) return; const o = d.f === f ? d : O.find(q => q.w === w); h += strich(o.a, o.b, 'mk', G.sp[d.s].farbe); }); const z = G.zg[f]; if (z) h += strich(z.a, z.b, 'zug', z.farbe); if (G.tip && G.tip.f === f) { const [x, y] = mitte(n, G.tip.i); h += `<circle class="tip" cx="${x}" cy="${y}" r="44"/>`; }
  g.forEach((b, i) => { const [x, y] = mitte(n, i); h += `<text x="${x}" y="${y + 20}">${b}</text>`; }); return h + '</svg>';
}
function layout(G, W, H, u) { G.m = [W, H, u]; zeichnen(); }
const amZug = () => { const G = P.G; return G && !G.laeuft && !G.fertig && (rennen(G) || G.sp[G.dran].cpu == null); };
function zeichnen() {
  const G = P.G, [W, H, u] = G.m, pad = Math.max(6, u * 1.4), mk = s => `<button class="kn mk" data-menue="${s}">⋯</button>`, R = rennen(G);
  const seite = (w, h, s, f) => {
    const viele = G.sp.length > 2 && w < 560, lh = Math.max(48, u * 6.6) * (viele ? 2.05 : 1), hh = h - lh - 3 * pad, quer = w > hh * 1.15; let a, x, y, L; if (quer) { a = Math.min(hh, w * .62); const lw = Math.min(w - a - 3 * pad, a * .85); x = (w - a - lw - pad) / 2; y = pad + (hh - a) / 2; L = [x + a + pad, y, lw, a]; } else { const mh = Math.max(76, hh * .19); a = Math.min(w - 2 * pad, hh - mh - pad); x = (w - a) / 2; const v = Math.max(0, hh - a - mh - pad) * .4; y = pad + v; L = [pad, y + a + pad, w - 2 * pad, hh - a - v - pad]; }
    const zt = G.W.reduce((q, t) => q + t.length + 3, 0), fs = quer ? Math.min(u * 3.4, L[2] / 11, L[3] / (G.W.length * (L[2] > 330 ? 1.1 : 1.85))) : Math.min(u * 3.4, 30, Math.sqrt(L[2] * L[3] / (zt * 1.55))); if (f === 0) P.mitte = G.duo ? [W / 2, H / 2] : [x + a / 2, y + a / 2];
    const T1 = i => R ? (G.da.filter(d => d && d.s === i).length + ' Wörter') : allein(G) ? `noch ${G.da.filter(d => !d).length} Wörter` : G.dran === i && !G.fertig ? 'sucht ein Wort' : '&nbsp;'; let S = G.sp.map((q, i) => P.schild(q, i, !G.fertig && (R ? q.seite === s : G.dran === i), T1(i), G.p[i])); if (viele) S = S.map(q => q.replace('class="sp', 'style="flex-basis:36%;height:47%" class="sp'));
    return `<div class="gi${amZug() || G.fertig ? '' : ' wart'}" data-f="${f}" style="${stil(x, y, a, a)}">${gitterSVG(G, f)}</div><div class="liste2" style="${stil(...L, `font-size:${Math.max(13, fs)}px`)}">${G.W.map((q, k) => G.da[k] ? `<span class="da" style="background:${G.sp[G.da[k].s].farbe}">${q}</span>` : `<span>${q}</span>`).join('')}</div><div class="zeil" style="${stil(pad, h - pad - lh, w - 2 * pad, lh, viele ? 'flex-wrap:wrap' : '')}">${S.join('')}<span class="uhr">${uhrT(G)}</span>${R ? '' : '<button class="kn" data-a="tipp">Tipp</button>'}${mk(s)}</div>`;
  };
  $('#feld').innerHTML = G.duo ? `<div class="haelf dreh o">${seite(W, H / 2, 'o', 1)}</div><div class="haelf u">${seite(W, H / 2, 'u', 0)}</div>` : seite(W, H, 'u', 0);
}
const uhrT = G => rennen(G) || allein(G) ? zeitT(G.t) : Math.ceil(G.rest);

// ---------- Finger ----------
const LAUF = new Map();
function zelle(svg, e, n, um) { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; let x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (um) { x = 1 - x; y = 1 - y; } return [(v.x + x * v.width) / 100 - .5, (v.y + y * v.height) / 100 - .5]; }
box.addEventListener('pointerdown', e => { const d = e.target.closest('.gi'); if (!d || !amZug()) return; const G = P.G, f = +d.dataset.f; if (G.zg[f]) return; if (G.duo && !rennen(G) && G.sp[G.dran].seite !== (f ? 'o' : 'u')) return; const n = G.F[f].n, [x, y] = zelle(d.querySelector('svg'), e, n, f), X = Math.round(x), Y = Math.round(y); if (X < 0 || Y < 0 || X >= n || Y >= n) return; const s = rennen(G) ? G.sp.findIndex(q => q.seite === (f ? 'o' : 'u')) : G.dran; G.tip = null; LAUF.set(e.pointerId, {f, X, Y, s}); G.zg[f] = {a: Y * n + X, b: Y * n + X, farbe: G.sp[s].farbe}; ton.taste(); nur(f); });
const nur = f => { const d = box.querySelector(`.gi[data-f="${f}"]`); if (d) d.innerHTML = gitterSVG(P.G, f); };
addEventListener('pointermove', e => { const l = LAUF.get(e.pointerId), G = P.G; if (!l || !G || !G.zg[l.f]) return; const n = G.F[l.f].n, d = box.querySelector(`.gi[data-f="${l.f}"] svg`), [x, y] = zelle(d, e, n, l.f), dx = x - l.X, dy = y - l.Y, w = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), ux = Math.round(Math.cos(w * Math.PI / 4)), uy = Math.round(Math.sin(w * Math.PI / 4)); let k = Math.round((dx * ux + dy * uy) / (ux * ux + uy * uy)); while (k > 0 && (l.X + ux * k < 0 || l.Y + uy * k < 0 || l.X + ux * k >= n || l.Y + uy * k >= n)) k--; const b = (l.Y + uy * Math.max(0, k)) * n + l.X + ux * Math.max(0, k); if (b !== G.zg[l.f].b) { G.zg[l.f].b = b; nur(l.f); } });
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => { const l = LAUF.get(e.pointerId), G = P.G; LAUF.delete(e.pointerId); if (!l || !G || !G.zg[l.f]) return; const z = G.zg[l.f]; G.zg[l.f] = null; if (t === 'pointerup' && amZug()) pruefen(l.f, z.a, z.b, l.s); else nur(l.f); }));
function lesen(F, a, b) { const n = F.n, ax = a % n, ay = (a / n) | 0, bx = b % n, by = (b / n) | 0, l = Math.max(Math.abs(bx - ax), Math.abs(by - ay)), dx = Math.sign(bx - ax), dy = Math.sign(by - ay); let w = ''; for (let i = 0; i <= l; i++) w += F.g[(ay + dy * i) * n + ax + dx * i]; return w; }
function pruefen(f, a, b, s) { const G = P.G, w = lesen(G.F[f], a, b), r = [...w].reverse().join(''), k = G.W.findIndex((x, i) => !G.da[i] && (x === w || x === r)); if (k < 0) { if (a !== b) ton.fehler(); zeichnen(); return; } gefunden(k, f, a, b, s); }
async function gefunden(k, f, a, b, s) {
  const G = P.G; G.da[k] = {s, f, a, b}; G.tip = null; G.p[s] += G.W[k].length * (P.E.gr === 'klein' ? 1 : P.E.gr === 'mittel' ? 2 : 3); ton.setzen(); ton.note(784 + G.da.filter(Boolean).length * 40, .3, .05); if (G.da.every(Boolean)) { ende(); return; }
  if (rennen(G) || allein(G)) { zeichnen(); P.sichern(); return; } G.laeuft = true; zeichnen(); P.melden(G.W[k], G.sp[s].name, 900); await sleep(900); if (P.G === G) weiter();
}
function ende() { const G = P.G; clearInterval(G.iv); G.fertig = true; if (allein(G)) { G.p[0] = Math.max(0, G.p[0] * 10 + Math.max(0, Math.round((G.W.length * 25 - G.t) * 2)) - G.hilf * 30); } zeichnen(); const m = Math.max(...G.p); P.schluss({V: G.sp.map((s, i) => ({s, punkte: G.p[i], text: allein(G) ? `Zeit ${zeitT(G.t)}` : `${G.da.filter(d => d && d.s === i).length} Wörter`})), sieger: G.sp.filter((_, i) => G.p[i] === m), titel: allein(G) ? 'Alle Wörter gefunden!' : undefined, wert: v => allein(G) ? v.punkte : null}); }

// ---------- Ablauf ----------
function los(G) { ton.eintrag(); G.iv = setInterval(() => { if (P.G !== G || G.fertig) { clearInterval(G.iv); return; } if (document.hidden) return; G.t += .25; if (!rennen(G) && !allein(G) && !G.laeuft) { G.rest -= .25; if (G.rest <= 0) { G.laeuft = true; G.zg = [null, null]; ton.fehler(); P.melden('Zeit um', '', 800); sleep(800).then(() => { if (P.G === G) weiter(); }); } } box.querySelectorAll('.uhr').forEach(x => { x.textContent = uhrT(G); }); }, 250); if (rennen(G) || allein(G)) { zeichnen(); return; } G.dran = (G.dran + G.sp.length - 1) % G.sp.length; weiter(); }
async function weiter() { const G = P.G; G.dran = (G.dran + 1) % G.sp.length; G.rest = ZEIT; G.tip = null; const s = G.sp[G.dran]; P.sichern(); if (s.cpu == null) { G.laeuft = false; if (G.M.length > 1) P.melden(`${s.name} sucht`, '', 700); zeichnen(); return; }
  G.laeuft = true; zeichnen(); await sleep([5200, 3400, 1900][s.cpu] * (.7 + Math.random() * .8)); if (P.G !== G) return; if (Math.random() < [.4, .18, .04][s.cpu]) { P.melden('Nichts gefunden', s.name, 800); await sleep(800); if (P.G === G) weiter(); return; } const L = G.W.map((_, i) => i).filter(i => !G.da[i]), k = L[Math.floor(Math.random() * L.length)], o = G.F[0].O.find(x => x.w === G.W[k]); gefunden(k, 0, o.a, o.b, G.dran); }
box.addEventListener('click', e => { if (!e.target.closest('[data-a="tipp"]') || !amZug()) return; const G = P.G, f = G.duo && G.sp[G.dran].seite === 'o' ? 1 : 0, L = G.F[f].O.filter(o => !G.da[G.W.indexOf(o.w)]), o = L[Math.floor(Math.random() * L.length)]; G.tip = {f, i: o.a}; G.hilf++; if (!allein(G)) G.p[G.dran] = Math.max(0, G.p[G.dran] - 2); ton.knopf(); zeichnen(); P.melden(o.w, 'beginnt im roten Kreis', 1100); });
P.bereit();
})();
