// Schiffe versenken für den Spieletisch: 2 Spieler, Mensch oder Computer. Aufstellen mit dem Finger, dann abwechselnd schiessen.
(function () {
'use strict';
const T = window.Tafel, R = window.Schiffe, {$, el, esc, ton} = T, {sleep} = window.Partie, N = 10;
const P = window.Partie({id: 'schiffe', min: 2, max: 2, stufen: [{n: 'Matrose', d: 'schiesst drauflos'}, {n: 'Steuerfrau', d: 'sucht mit Plan'}, {n: 'Admiral', d: 'rechnet alles aus'}],
  optionen: [{k: 'nochmal', n: 'Nach einem Treffer', w: [[true, 'nochmal schiessen'], [false, 'abwechselnd']], std: true}], aufbau, layout, los, stand: G => ({B: G.B, dran: G.dran, n: G.n, bereit: G.bereit}), menue: () => []});
const box = $('#buehne');

// ---------- Zeichnen ----------
const RUMPF = {5: ['#f4efe2', '#8e2f28'], 4: ['#e9ecef', '#2f5f8a'], 3: ['#8a5a30', '#5a3716'], 2: ['#c98f4e', '#7a4a1e']};
function schiff(s, k, cls = '') { // im Koordinatensystem 100 × 100 (ein Feld = 10)
  const L = s.n * 10, [f, g] = RUMPF[s.n]; let d = `<path d="M1 5Q2 1.6 7 1.5H${L - 9}Q${L - 3} 2 ${L - .7} 5Q${L - 3} 8 ${L - 9} 8.5H7Q2 8.4 1 5Z" fill="${g}" stroke="#1a1008" stroke-width=".4"/><path d="M2.2 5Q3 2.6 7.4 2.5H${L - 9.5}Q${L - 4.5} 3 ${L - 2.6} 5Q${L - 4.5} 7 ${L - 9.5} 7.5H7.4Q3 7.4 2.2 5Z" fill="${f}"/>`;
  if (k === 0) d += `<rect x="9" y="3.3" width="26" height="3.4" rx="1.2" fill="#d9c9a0" stroke="#6a5a3a" stroke-width=".3"/><circle cx="24" cy="5" r="1.9" fill="#c23a2a" stroke="#3a1008" stroke-width=".4"/><circle cx="24" cy="5" r=".9" fill="#1a1008"/><rect x="21" y=".6" width="7" height="1.7" rx=".6" fill="#6a4a2a"/><rect x="21" y="7.7" width="7" height="1.7" rx=".6" fill="#6a4a2a"/><path d="M12 5H19M29 5H33" stroke="#8a7a55" stroke-width=".5" stroke-dasharray="1 .7"/>`;
  else if (k === 1) d += `<rect x="6" y="3" width="24" height="4" rx=".6" fill="#7d8791"/><g stroke="#16202a" stroke-width=".25"><rect x="8" y="3.5" width="5" height="3" rx=".8" fill="#d9534f"/><rect x="15" y="3.5" width="5" height="3" rx=".8" fill="#f0b92e"/><rect x="22" y="3.5" width="5" height="3" rx=".8" fill="#4c8fe0"/></g><rect x="30.5" y="2.6" width="2.8" height="4.8" rx=".7" fill="#fff" stroke="#51606e" stroke-width=".3"/>`;
  else if (k === 2) d += `<rect x="6" y="3" width="13" height="4" rx=".5" fill="#4a2f16"/><g fill="#b9a68a" stroke="#4a3a24" stroke-width=".2"><circle cx="8.5" cy="4.5" r="1.2"/><circle cx="11.5" cy="5.6" r="1.3"/><circle cx="14.5" cy="4.5" r="1.3"/><circle cx="17" cy="5.7" r="1"/></g><rect x="3.2" y="3.7" width="2.2" height="2.6" rx=".5" fill="#fff6de" stroke="#4a2f16" stroke-width=".3"/>`;
  else if (k === 3) d += `<path d="M9 5Q15-1.5 25 3.6L25 5Z" fill="#fffaf0" stroke="#8a7a5a" stroke-width=".35"/><path d="M8 5Q5 2 3.5 4.6Z" fill="#d93a31" stroke="#5a1410" stroke-width=".3"/><path d="M4 5H26" stroke="#5a3716" stroke-width=".7"/><circle cx="9" cy="5" r=".9" fill="#5a3716"/>`;
  else d += `<path d="M7 2.7V7.3M12 2.7V7.3" stroke="#7a4a1e" stroke-width="1.1"/><path d="M8.5 5L6.5-.6M8.5 5L6.5 10.6" stroke="#f0dcb0" stroke-width=".6" stroke-linecap="round"/><circle cx="10" cy="5" r="1.5" fill="#d9534f" stroke="#3a1008" stroke-width=".3"/>`;
  return `<g class="sfl ${cls}" data-k="${k}" transform="translate(${s.x * 10} ${s.y * 10})${s.q ? '' : ' translate(10 0) rotate(90)'}"><rect width="${L}" height="10" fill="transparent"/>${d.replace(/(\.\d)00/g, '$1')}</g>`;
}
const WASSER = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="srW" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#3a8fb8"/><stop offset=".5" stop-color="#1f6a93"/><stop offset="1" stop-color="#0f4468"/></linearGradient><pattern id="srM" width="22" height="13" patternUnits="userSpaceOnUse"><path d="M1 4Q3.5 2 6 4T11 4M12 10Q14.5 8 17 10T22 10" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width=".5" stroke-linecap="round"/></pattern><radialGradient id="srF"><stop offset="0" stop-color="#fff4b0"/><stop offset=".4" stop-color="#ff9a2e"/><stop offset="1" stop-color="#c1241a"/></radialGradient></defs></svg>`;
// zeig: 'alles' = eigene Flotte sichtbar, 'ziel' = nur Versenktes
function seeSVG(B, zeig, {beschriftet = true, letzter = -1, aus = null, extra = ''} = {}) {
  const o = beschriftet ? 6 : 1.5; let h = `<svg viewBox="${-o} ${-o} ${100 + o + 1.5} ${100 + o + 1.5}"><rect x="${-o}" y="${-o}" width="${100 + o + 1.5}" height="${100 + o + 1.5}" rx="3" fill="#3a2010" stroke="#d1a654" stroke-width=".5"/><rect width="100" height="100" fill="url(#srW)"/><rect width="100" height="100" fill="url(#srM)"/>`;
  for (let i = 1; i < 10; i++) h += `<path class="li" d="M${i * 10} 0V100M0 ${i * 10}H100"/>`; if (beschriftet) for (let i = 0; i < 10; i++) h += `<text x="${i * 10 + 5}" y="-2.8">${'ABCDEFGHIJ'[i]}</text><text x="-2.9" y="${i * 10 + 5.2}">${i + 1}</text>`;
  if (aus != null) h += `<rect class="zeig" x="${aus % N * 10}" y="${((aus / N) | 0) * 10}" width="10" height="10"/>`;
  if (B) { B.F.forEach((s, k) => { const tot = R.weg(B, k); if (zeig === 'alles' || tot) h += schiff(s, k, 'sch' + (tot ? ' tot' : '')); }); B.z.forEach((z, i) => { const x = i % N * 10 + 5, y = ((i / N) | 0) * 10 + 5, n = i === letzter ? ' class="neu"' : ''; if (z === 1) h += `<g${n}><circle cx="${x}" cy="${y}" r="1.5" fill="#e8f6ff" fill-opacity=".8"/><circle cx="${x}" cy="${y}" r="2.7" fill="none" stroke="#e8f6ff" stroke-opacity=".45" stroke-width=".5"/></g>`; else if (z === 2) h += `<g${n}><path d="M${x} ${y - 4.2}L${x + 1.3} ${y - 1.6}L${x + 4} ${y - 1.8}L${x + 2} ${y + .4}L${x + 3} ${y + 3.3}L${x} ${y + 1.9}L${x - 3} ${y + 3.3}L${x - 2} ${y + .4}L${x - 4} ${y - 1.8}L${x - 1.3} ${y - 1.6}Z" fill="url(#srF)" stroke="#5a0f08" stroke-width=".5" stroke-linejoin="round"/></g>`; if (i === letzter) h += `<circle class="welle" cx="${x}" cy="${y}" r="4"/>`; }); }
  return h.replace(/(\.\d)00/g, '$1') + extra + '</svg>';
}
const rest = B => `<span class="rest">${B.F.map((s, k) => `<i class="${R.weg(B, k) ? 'tot' : ''}" style="width:${s.n * .75}em"></i>`).join('')}</span>`;

// ---------- Aufbau ----------
function aufbau(G, st) { Object.assign(G, st || {B: [0, 1].map(() => R.neu(R.zufall())), dran: Math.floor(Math.random() * 2), n: [0, 0], bereit: false}); G.sicht = G.sp[0].cpu == null ? 0 : 1; G.letzt = [-1, -1]; G.guck = [false, false]; box.innerHTML = WASSER + '<div id="feld"></div>'; }
const stil = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
function layout(G, W, H, u) { G.m = [W, H, u]; zeichnen(); }
const amZug = () => { const G = P.G; return G && !G.laeuft && !G.fertig && !G.setzt && G.sp[G.dran].cpu == null; };
function zeichnen() {
  const G = P.G, [W, H, u] = G.m, pad = Math.max(6, u * 1.3), lh = Math.max(48, u * 7), F = $('#feld'); if (G.setzt) { setzenZeichnen(); return; }
  if (G.duo) { P.mitte = [W / 2, H / 2]; F.innerHTML = G.sp.map((s, i) => { const h = H / 2, g = Math.min(W * .66, h - lh - pad * 4.5), k = W - g - pad * 5, an = G.dran === i && !G.fertig, th = Math.max(24, u * 3), y = pad * 1.5 + th; return `<div class="haelf ${s.seite}${s.seite === 'o' ? ' dreh' : ''}" data-i="${i}"><div class="titel" style="${stil(pad * 2, pad, g, th)}">See von ${esc(G.sp[1 - i].name)} ${rest(G.B[1 - i])}</div><div class="see ziel${an ? '' : ' matt'}" data-b="${1 - i}" style="${stil(pad * 2, y, g, g)}">${seeSVG(G.B[1 - i], 'ziel', {letzter: G.letzt[1 - i]})}</div>
    <div class="titel" style="${stil(pad * 3 + g, y + g - k - th, k, th)}">Deine Flotte</div><div class="see eigen" data-b="${i}" style="${stil(pad * 3 + g, y + g - k, k, k)}">${seeSVG(G.B[i], G.guck[i] || G.fertig ? 'alles' : 'ziel', {beschriftet: false, letzter: G.letzt[i]})}</div><button class="kn guck" style="position:absolute;${stil(pad * 3 + g, y + g - k - th * 1.3 - lh, k, lh * .9)}">Halten = ansehen</button>
    <div class="zeil" style="${stil(pad, h - pad - lh, W - 2 * pad, lh)}">${P.schild(s, i, an, an ? 'schiess auf ein Feld' : `${G.n[i]} Schüsse`)}<button class="kn mk" data-menue="${s.seite}">⋯</button></div></div>`; }).join(''); return; }
  const v = G.sicht, g = 1 - v, an = amZug() && G.dran === v, th = Math.max(22, u * 3), quer = W > H; let A, E;
  if (quer) { const a = Math.min(H - lh - th - pad * 3.5, W * .56), e = Math.min(W - a - pad * 5, a * .72), x = (W - a - e - pad * 3) / 2; E = [x, pad * 1.5 + th + a - e, e]; A = [x + e + pad * 3, pad * 1.5 + th, a]; } else { const pl = H - lh - th * 2 - pad * 5, a = Math.min(W - 2 * pad, pl * .62), e = Math.min(pl - a, W * .7); A = [(W - a) / 2, pad + th, a]; E = [(W - e) / 2, pad * 2.5 + th * 2 + a, e]; }
  P.mitte = [A[0] + A[2] / 2, A[1] + A[2] / 2]; const s = G.sp[v], sehen = G.M.length < 2 || G.guck[v] || G.fertig;
  F.innerHTML = `<div class="titel" style="${stil(A[0], A[1] - th, A[2], th)}">See von ${esc(G.sp[g].name)} ${rest(G.B[g])}</div><div class="see ziel${an || G.fertig ? '' : ' matt'}" data-b="${g}" style="${stil(A[0], A[1], A[2], A[2])}">${seeSVG(G.B[g], G.fertig ? 'alles' : 'ziel', {letzter: G.letzt[g]})}</div>
  <div class="titel" style="${stil(E[0], E[1] - th, E[2], th)}">Deine Flotte</div><div class="see eigen" data-b="${v}" style="${stil(E[0], E[1], E[2], E[2])}">${seeSVG(G.B[v], sehen ? 'alles' : 'ziel', {beschriftet: E[2] > 260, letzter: G.letzt[v]})}</div>
  <div class="zeil" style="${stil(pad, H - pad - lh, W - 2 * pad, lh)}">${G.sp.map((x, i) => P.schild(x, i, G.dran === i && !G.fertig, `${G.n[i]} ${G.n[i] === 1 ? 'Schuss' : 'Schüsse'}`)).join('')}<button class="kn mk" data-menue="u">⋯</button></div>`;
}

// ---------- Aufstellen ----------
async function los(G) {
  if (!G.bereit) for (const s of G.M) { const i = G.sp.indexOf(s); if (G.M.length > 1) { await P.decke(s, `Stell deine Flotte auf. ${G.sp[1 - i].name} schaut weg.`, 'Aufstellen'); if (P.G !== G) return; } await new Promise(r => { G.setzt = {i, r}; zeichnen(); }); if (P.G !== G) return; G.setzt = null; }
  G.bereit = true; if (G.M.length > 1 && !G.duo) G.sicht = -1; ton.eintrag(); zug(true);
}
function setzenZeichnen() {
  const G = P.G, [W, H, u] = G.m, i = G.setzt.i, s = G.sp[i], pad = Math.max(8, u * 1.6), lh = Math.max(50, u * 7), th = Math.max(26, u * 3.6), a = Math.min(W - 2 * pad, H - lh - th - pad * 4), yy = Math.max(0, (H - lh - th - pad * 4 - a) / 2), F = $('#feld');
  F.innerHTML = `<div class="${s.seite === 'o' ? 'dreh' : ''}" style="position:absolute;inset:0"><div class="titel" style="${stil(0, pad + yy, W, th)}">Ziehen = verschieben · antippen = drehen</div><div class="see setzt" style="${stil((W - a) / 2, pad * 1.5 + th + yy, a, a)}">${seeSVG({F: [], z: []}, 'alles', {extra: `<g id="fl">${G.B[i].F.map((x, k) => schiff(x, k)).join('')}</g>`})}</div><div class="zeil" style="${stil(pad, H - pad - lh, W - 2 * pad, lh)}"><button class="kn" data-a="wuerfeln">Zufällig</button><button class="kn gold" data-a="fertig">Flotte ist bereit</button><button class="kn mk" data-menue="${s.seite}">⋯</button></div></div>`;
}
const punkt = (svg, e, um) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; let x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (um) { x = 1 - x; y = 1 - y; } return [v.x + x * v.width, v.y + y * v.height]; };
box.addEventListener('pointerdown', e => {
  const G = P.G; if (!G) return;
  if (G.setzt) { const g = e.target.closest('.sfl'), see = e.target.closest('.see'); if (!g || !see) return; const k = +g.dataset.k, F = G.B[G.setzt.i].F, s = F[k], um = G.sp[G.setzt.i].seite === 'o', svg = see.querySelector('svg'), [x0, y0] = punkt(svg, e, um), alt = {x: s.x, y: s.y}; let weg = false; ton.heben();
    const mal = t => { g.setAttribute('transform', `translate(${t.x * 10} ${t.y * 10})${t.q ? '' : ' translate(10 0) rotate(90)'}`); }, ziel = ev => { const [x, y] = punkt(svg, ev, um); return {n: s.n, q: s.q, x: alt.x + (x - x0) / 10, y: alt.y + (y - y0) / 10}; };
    const run = t => ({n: t.n, q: t.q, x: Math.max(0, Math.min(N - (t.q ? t.n : 1), Math.round(t.x))), y: Math.max(0, Math.min(N - (t.q ? 1 : t.n), Math.round(t.y)))});
    const mv = ev => { const t = ziel(ev); if (!weg && Math.hypot(t.x - alt.x, t.y - alt.y) < .35) return; weg = true; g.classList.add('zieh'); g.parentNode.lastChild !== g && g.parentNode.appendChild(g); mal(t); g.classList.toggle('schlecht', !R.passt(F, k, run(t))); };
    const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (P.G !== G || !G.setzt) return; let t; if (weg) { const w = run(ziel(ev)); t = s; let m = 7; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = {n: s.n, q: s.q, x, y}, a = (x - w.x) ** 2 + (y - w.y) ** 2; if (a < m && R.passt(F, k, q)) { m = a; t = q; } } } else { t = null; for (let d = 0; d < s.n && !t; d++) for (const v of [0, -d, d]) { const q = {n: s.n, q: !s.q, x: s.x + (s.q ? d : v), y: s.y + (s.q ? v : d)}, w = run(q); if (R.passt(F, k, w)) { t = w; break; } } if (!t) t = s; } if (R.passt(F, k, t) && t !== s) { F[k] = Object.assign(s, t); ton.setzen(); } else ton.fehler(); zeichnen(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); return; }
  const gu = e.target.closest('.guck,.eigen'); if (gu && G.M.length > 1) { const i = G.duo ? +gu.closest('.haelf').dataset.i : G.sicht; if (i < 0) return; G.guck[i] = true; const d = document.querySelector(G.duo ? `.haelf[data-i="${i}"] .eigen` : '.eigen'); d.innerHTML = seeSVG(G.B[i], 'alles', {beschriftet: false}); const up = () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); G.guck[i] = false; if (P.G === G) zeichnen(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); }
});
box.addEventListener('click', e => {
  const G = P.G, b = e.target.closest('button[data-a]'); if (!G) return; if (b && G.setzt) { if (b.dataset.a === 'wuerfeln') { ton.rassel(4); G.B[G.setzt.i] = R.neu(R.zufall()); zeichnen(); } else { ton.knopf(); G.setzt.r(); } return; }
  const s = e.target.closest('.see.ziel'); if (!s || !amZug()) return; const z = +s.dataset.b; if (z === G.dran) return; const [x, y] = punkt(s.querySelector('svg'), e, G.duo && G.sp[G.dran].seite === 'o'), X = Math.floor(x / 10), Y = Math.floor(y / 10); if (X < 0 || Y < 0 || X > 9 || Y > 9) return; schiessen(Y * N + X);
});

// ---------- Schiessen ----------
async function zug(wechsel) {
  const G = P.G; if (!G || G.fertig) return; P.sichern(); const s = G.sp[G.dran];
  if (s.cpu != null) { G.laeuft = true; zeichnen(); await sleep(wechsel ? 850 : 650); if (P.G === G) schiessen(R.cpu(G.B[1 - G.dran], s.cpu)); return; }
  if (G.M.length > 1 && !G.duo && G.sicht !== G.dran) { G.laeuft = true; if (G.sicht >= 0) zeichnen(); await P.decke(s, 'Nimm das Gerät, du bist am Zug.', 'Schiessen'); if (P.G !== G) return; G.sicht = G.dran; } G.laeuft = false; zeichnen();
}
async function schiessen(i) {
  const G = P.G, d = G.dran, z = 1 - d, r = R.schuss(G.B[z], i); if (!r) { ton.fehler(); return; } G.laeuft = true; G.n[d]++; ton.wisch(); await sleep(240); if (P.G !== G) return; G.letzt = [-1, -1]; G.letzt[z] = i; if (r.treffer) ton.schlagen(); else ton.klack(.6); zeichnen();
  if (r.versenkt != null) { ton.eintrag(); P.melden(`${R.NAMEN[r.versenkt]} versenkt!`, r.ende ? '' : `noch ${G.B[z].F.filter((_, k) => !R.weg(G.B[z], k)).length} Schiffe`, 1300); } await sleep(r.versenkt != null ? 1300 : 750); if (P.G !== G) return; G.letzt = [-1, -1];
  if (r.ende) { G.fertig = true; G.sicht = G.M.length > 1 ? Math.max(0, G.sicht) : G.sicht; zeichnen(); P.schluss({V: G.sp.map((s, k) => ({s, punkte: G.B[1 - k].F.filter((_, q) => R.weg(G.B[1 - k], q)).length, text: `${G.n[k]} Schüsse · ${Math.round(G.B[1 - k].z.filter(q => q === 2).length / Math.max(1, G.n[k]) * 100)} % Treffer`})), sieger: [G.sp[d]], unter: 'versenkte Schiffe', warte: 1300}); return; }
  const w = !(r.treffer && P.E.nochmal); if (w) G.dran = z; zug(w);
}
P.bereit();
})();
