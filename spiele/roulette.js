// Roulette mit Spielgeld für den Spieletisch: 1–6 Spieler setzen gleichzeitig, am Zweiertisch hat jedes Ende sein eigenes Tuch.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Roulette, {$, el, esc, ton} = T, SPIEL = 'roulette', WERTE = [10, 50, 100, 500], GELD = 1000;
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .08 : 1, sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}], runden: 10}, T.store.get('tafelrunde.roulette.wahl', {}));
E.spieler = (E.spieler || []).slice(0, 6).map(s => Object.assign({id: null, sitz: 'u'}, s, {typ: 'm'})); if (!E.spieler.length) E.spieler = [{typ: 'm', id: null, sitz: 'u'}]; if (![0, 10, 20].includes(E.runden)) E.runden = 10;
const merken = () => T.store.set('tafelrunde.roulette.wahl', E), taler = n => String(n).replace(/\B(?=(\d{3})+$)/g, '’');
const CFG = {spiel: SPIEL, E, merken, min: 1, max: 6, stufen: null, info: p => { const r = (p.rekord || {})[SPIEL]; return r ? `Rekord ${taler(r)} Taler` : 'noch kein Rekord'; }};
const spiel = $('#spiel'), meldung = $('#meldung'), ende = $('#ende'), start = $('#start'), radBox = $('#radBox'), zahl = $('#zahl'), kessel = new window.RouletteKessel($('#rad')); let G = null;

// ---------- Startkarte ----------
function startZeichnen() { Mh.zeichnen(CFG, start); start.querySelectorAll('[data-o="runden"] button').forEach(x => x.classList.toggle('an', +x.dataset.v === E.runden)); }
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.v != null) { ton.knopf(); E.runden = +b.dataset.v; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return; if (b.id === 'btnSammlung') T.zurSammlung(); else if (b.id === 'btnLos') { ton.knopf(); starten(); }
});

// ---------- Tuch: quer oder hochkant ----------
const LA = {quer: {a: 100, q: 118, o: 92}, hoch: {a: 72, q: 150, o: 108}};
function planBauen(t, hoch) {
  const L = hoch ? LA.hoch : LA.quer, ca = c => Math.min(c, 3) * L.q + Math.max(0, c - 3) * L.o, C = ca(5), A = 14 * L.a, P = (a, c) => hoch ? [C - ca(c), a * L.a] : [a * L.a, ca(c)]; Object.assign(t, {hoch, L, P, B: hoch ? C : A, H: hoch ? A : C});
  const kasten = ([a0, a1, c0, c1]) => { const [x0, y0] = P(a0, c0), [x1, y1] = P(a1, c1); return `x="${Math.min(x0, x1)}" y="${Math.min(y0, y1)}" width="${Math.abs(x1 - x0)}" height="${Math.abs(y1 - y0)}"`; }; let f = '', h = '';
  for (const p of R.PLAETZE) if (p.kasten) {
    const [x, y] = P((p.kasten[0] + p.kasten[1]) / 2, (p.kasten[2] + p.kasten[3]) / 2), n = p.z.length === 1 ? p.z[0] : null, fuell = n != null ? {r: '#b5202a', s: '#17171c', g: '#167a48'}[R.farbe(n)] : p.id === 'rot' ? '#b5202a' : p.id === 'schwarz' ? '#17171c' : 'rgba(0,0,0,.14)'; f += `<rect class="f" ${kasten(p.kasten)} fill="${fuell}"/>`; if (n != null) h += `<rect class="hell" data-n="${n}" ${kasten(p.kasten)}/>`; else h += `<rect class="hell" data-p="${p.id}" ${kasten(p.kasten)}/>`;
    const dreh = hoch && p.art === 'aussen' && p.id[0] !== 'k'; f += `<text x="${x}" y="${y}" font-size="${n != null ? 46 : p.id[0] === 'k' ? 30 : 33}" ${dreh ? `transform="rotate(-90 ${x} ${y})"` : ''}>${n != null ? n : p.id[0] === 'k' ? '2 zu 1' : esc(p.name)}</text>`;
  }
  t.plan.innerHTML = `<svg viewBox="0 0 ${t.B} ${t.H}">${f}${h}<g class="jets"></g></svg><b style="left:0;top:0"></b><b style="left:100%;top:0"></b><b style="left:0;top:100%"></b>`; t.jets = t.plan.querySelector('.jets'); t.marken = [...t.plan.querySelectorAll('b')];
}
// Fingerpunkt → Lage auf dem Tuch, egal wie der Tisch gerade gedreht ist
function lage(t, x, y) { const [o, r, u] = t.marken.map(m => { const b = m.getBoundingClientRect(); return [b.left, b.top]; }), ax = r[0] - o[0], ay = r[1] - o[1], bx = u[0] - o[0], by = u[1] - o[1], det = ax * by - ay * bx, dx = x - o[0], dy = y - o[1], X = (dx * by - dy * bx) / det * t.B, Y = (ax * dy - ay * dx) / det * t.H, [a, c] = t.hoch ? [Y, t.B - X] : [X, Y], L = t.L; return [a / L.a, c <= 3 * L.q ? c / L.q : 3 + (c - 3 * L.q) / L.o]; }
const treffer = (t, x, y) => { const [a, c] = lage(t, x, y); return R.treffer(a, c, parseFloat(t.plan.style.width) / t.B * t.L.a < 40 ? .19 : .24); };
function jetonBild(f, w, r = 50) { const kurz = w >= 10000 ? Math.floor(w / 1000) + 'k' : w; return `<circle r="${r}" cy="${r * .07}" fill="rgba(0,0,0,.45)"/><circle r="${r}" fill="${f}"/><circle r="${r * .87}" fill="none" stroke="#fff8e6" stroke-width="${r * .24}" stroke-dasharray="${r * .87 * Math.PI / 8} ${r * .87 * Math.PI / 8}"/><circle r="${r}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="${r * .05}"/><circle r="${r * .7}" fill="#fff8e6"/><circle r="${r * .62}" fill="none" stroke="${f}" stroke-width="${r * .05}"/><text y="${r * .03}" style="fill:#2a1a0c;font-weight:700;font-size:${r * (String(kurz).length > 3 ? .46 : String(kurz).length > 2 ? .6 : .72)}px;font-family:Jost,Arial,sans-serif;text-anchor:middle;dominant-baseline:central">${kurz}</text>`; }
function jetonsZeichnen() {
  for (const t of G.tische) { let h = ''; const r = Math.min(t.L.a, t.L.q) * .33; G.S.forEach((s, i) => { if (t.seite && t.seite !== s.seite) return; for (const [id, b] of Object.entries(s.einsatz)) { const p = R.NACH[id], [x, y] = t.P(p.a, p.c), n = G.S.filter((q, k) => k < i && q.einsatz[id] && (!t.seite || q.seite === t.seite)).length; h += `<g class="jet" data-id="${id}" data-s="${i}" transform="translate(${x + n * r * .5} ${y - n * r * .4})">${jetonBild(s.farbe, b, r)}</g>`; } }); t.jets.innerHTML = h; }
}
const leuchten = (t, p) => t.plan.querySelectorAll('.hell').forEach(h => h.classList.toggle('an', !!p && (h.dataset.p ? h.dataset.p === p.id : p.z.includes(+h.dataset.n))));

// ---------- Aufbau und Anordnung ----------
const IC = {zurueck: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/></svg>', nochmal: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 10-2.300 6.300"/><path d="M20 4v7h-7"/></svg>'.replace('2.300 6.300', '2.3 6.3')};
function starten() {
  const L = Mh.spielerListe(CFG), tisch = Mh.istTisch(); $('#tische').innerHTML = $('#pulte').innerHTML = ''; ende.classList.remove('an'); ende.innerHTML = ''; zahl.classList.remove('an'); kessel.liegt = null;
  G = {S: L.map((sp, i) => ({sp, i, farbe: sp.farbe, name: sp.name, geld: GELD, einsatz: {}, folge: [], letzte: null, bereit: false, wert: 50, seite: tisch && sp.sitz === 'o' ? 'o' : 'u', best: GELD})), runde: 1, phase: 'setzen', verlauf: [], tische: [], pulte: []};
  const seiten = ['u', 'o'].filter(s => G.S.some(x => x.seite === s)); G.seiten = seiten; G.akt = seiten[0];
  seiten.forEach(s => { const p = el('div', 'pult'); p.dataset.seite = s; $('#pulte').appendChild(p); G.pulte.push({s, box: p, dran: G.S.find(x => x.seite === s)}); }); layout(); pulteZeichnen(); window.__roulette.G = G;
  start.classList.add('weg'); const g = G; setTimeout(() => { if (G === g) start.hidden = true; }, 450); spiel.classList.add('an'); melden('Setzt eure Jetons'.replace('Setzt eure', G.S.length > 1 ? 'Setzt eure' : 'Setze deine'), 'Jeton wählen, dann aufs Tuch tippen');
}
function tischeBauen(teilen) {
  const box = $('#tische'), art = teilen ? 'zwei' : 'eins'; if (G.art === art) return; G.art = art; box.innerHTML = ''; G.tische = (teilen ? ['u', 'o'] : [null]).map(s => { const d = el('div', 'tisch'); d.innerHTML = '<div class="tuch"></div><div class="plan"></div><div class="verlauf"></div>'; box.appendChild(d); const t = {seite: s, box: d, plan: d.querySelector('.plan'), verlauf: d.querySelector('.verlauf')}; planHoeren(t); return t; });
}
const setz = (e, x, y, w, h) => Object.assign(e.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'});
function tischSetzen(t, x, y, w, h, hoch, dreh, streifen) {
  if (t.hoch !== hoch) planBauen(t, hoch); setz(t.box, x, y, w, h); t.box.classList.toggle('dreh', dreh); const r = Math.max(9, G.u * 2), s = streifen, iw = w - 2 * r, ih = h - 2 * r - s, k = Math.min(iw / t.B, ih / t.H); setz(t.plan, (w - t.B * k) / 2, r + s + (ih - t.H * k) / 2, t.B * k, t.H * k); setz(t.verlauf, r, r * .7, iw, s); t.verlauf.style.display = s ? '' : 'none';
}
function layout() {
  const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 118, (W + H) / 250)); document.documentElement.style.setProperty('--u', u + 'px'); Object.assign(ende.style, {left: 0, top: 0, width: W + 'px', height: H + 'px'}); if (!G) return; G.u = u;
  const pad = Math.max(6, u * 1.3), ph = Math.max(44, u * 8), hochkant = H > W, teilen = G.seiten.length > 1 && hochkant; tischeBauen(teilen); let hu = 0, ho = 0;
  G.pulte.forEach(p => { const n = G.S.filter(s => s.seite === p.s).length, eng = W < 760, zeile = !eng && ph * (11.6 + 4 * n) <= Math.min(W - 2 * pad, Math.max(u * 150, 800)), h = zeile ? ph : ph * 2 + u, w = Math.min(W - 2 * pad, Math.max(800, u * (n > 2 ? 160 : 140))); p.box.className = `pult${p.s === 'o' ? ' dreh' : ''}${eng ? ' eng' : ''}${zeile ? ' zeile' : ''}${n > (eng ? 1 : 3) ? ' voll' : ''}`; p.box.style.setProperty('--ph', ph + 'px'); p.box.style.setProperty('--jg', Math.min(ph * .92, eng ? (W - 2 * pad - 92 - 88 - 7 * u) / 4 : 99) + 'px'); setz(p.box, (W - w) / 2, p.s === 'o' ? pad : H - pad - h, w, h); if (p.s === 'o') ho = h + pad; else hu = h + pad; });
  const y0 = ho + pad, hh = H - ho - hu - 2 * pad; let rad, rx, ry; const st = Math.max(30, u * 5);
  if (teilen) { const th = Math.min((W - 2 * pad - 4 * u) * 552 / 1400 + 4 * u + st, hh * .32); tischSetzen(G.tische[0], pad, y0 + hh - th, W - 2 * pad, th, false, false, st); tischSetzen(G.tische[1], pad, y0, W - 2 * pad, th, false, true, st); rad = Math.min(W * .9, hh - 2 * th - 2 * pad); rx = (W - rad) / 2; ry = y0 + (hh - rad) / 2; }
  else if (hochkant) { const hoch = W < 700, th = hoch ? hh * .64 : Math.min((W - 2 * pad - 4 * u) * 552 / 1400 + 4 * u + st, hh * .5); rad = Math.min(W * .92, hh - th - pad); rx = (W - rad) / 2; const rest = hh - th - rad; ry = y0 + rest * .4; tischSetzen(G.tische[0], pad, y0 + hh - th - (hoch ? 0 : rest * .25), W - 2 * pad, th, hoch, false, st); }
  else { rad = Math.min(hh, W * .36); const tw = W - rad - 3 * pad, th = Math.min(hh, (tw - 4 * u) * 552 / 1400 + 4 * u + st); rx = pad; ry = y0 + (hh - rad) / 2; tischSetzen(G.tische[0], rad + 2 * pad, y0 + (hh - th) / 2, tw, th, false, false, st); }
  setz(radBox, rx, ry, rad, rad); radBox.style.setProperty('--rad', rad + 'px'); kessel.groesse(rad); jetonsZeichnen(); verlaufZeichnen();
}
function verlaufZeichnen() { G.tische.forEach(t => { t.verlauf.innerHTML = `<span>${E.runden ? `Drehung ${Math.min(G.runde, E.runden)} von ${E.runden}` : `Drehung ${G.runde}`}</span>` + G.verlauf.slice(0, 14).map(n => `<i class="${R.farbe(n)}">${n}</i>`).join(''); }); }
const gesetzt = s => Object.values(s.einsatz).reduce((a, b) => a + b, 0), lebt = s => s.geld + gesetzt(s) >= WERTE[0];
function pulteZeichnen() {
  for (const p of G.pulte) {
    const S = G.S.filter(s => s.seite === p.s), d = p.dran, allein = G.S.length === 1, frei = G.phase === 'setzen' && lebt(d);
    p.box.innerHTML = `<section class="leiste">${S.map(s => `<button class="sp ${s === d ? 'dran' : ''} ${s.bereit ? 'bereit' : ''} ${lebt(s) ? '' : 'pleite'}" data-s="${s.i}">${Mh.pa(s.sp)}<div class="nm"><b>${esc(s.name)}</b><small class="${s.plus && G.phase !== 'setzen' ? 'plus' : ''}">${s.plus && G.phase !== 'setzen' ? '+ ' + taler(s.plus) : !lebt(s) ? 'keine Taler mehr' : gesetzt(s) ? taler(gesetzt(s)) + ' gesetzt' : 'Taler'}</small></div><span class="pkt">${taler(s.geld)}</span></button>`).join('')}<button class="menueK" data-a="menue">⋯</button></section>
    <section class="griff">${WERTE.map(w => `<button class="jeton ${d.wert === w ? 'an' : ''}" data-w="${w}" aria-label="Jeton ${w}" ${frei && !d.bereit && d.geld >= w ? '' : 'disabled'}><svg viewBox="-54 -54 108 112">${jetonBild(d.farbe, w)}</svg></button>`).join('')}
    <button class="wz" data-a="zurueck" aria-label="Zurück" ${frei && !d.bereit && d.folge.length ? '' : 'disabled'}>${IC.zurueck}<span>Zurück</span></button><button class="wz" data-a="nochmal" aria-label="Wie vorher" ${frei && !d.bereit && d.letzte && !d.folge.length && d.geld >= Object.values(d.letzte).reduce((a, b) => a + b, 0) ? '' : 'disabled'}>${IC.nochmal}<span>Wie vorher</span></button>
    <button class="brass los ${d.bereit ? 'wartet' : ''}" data-a="los" ${frei && (!allein || d.folge.length) ? '' : 'disabled'}>${allein ? 'Drehen' : d.bereit ? 'Bereit ✓' : d.folge.length ? 'Fertig' : 'Aussetzen'}</button></section>`;
  }
}

// ---------- Setzen ----------
function setzen(s, p, wert) {
  if (!G || G.phase !== 'setzen' || s.bereit || !p) return false; const w = Math.min(wert, s.geld); if (w < WERTE[0]) { ton.fehler(); melden('Keine Taler mehr übrig', '', 1200, s.seite); return false; }
  s.geld -= w; s.einsatz[p.id] = (s.einsatz[p.id] || 0) + w; s.folge.push([p.id, w]); if (s.geld < s.wert) s.wert = WERTE.filter(x => x <= s.geld).pop() || WERTE[0]; ton.klack(.8); jetonsZeichnen(); pulteZeichnen(); return true;
}
const zeiger = new Map(); let schild = null;
const tischBei = (x, y) => { for (const t of G.tische) { const b = t.plan.getBoundingClientRect(); if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) return t; } return null; };
function planHoeren(t) { t.plan.addEventListener('pointerdown', e => { if (!G || G.phase !== 'setzen') return; const s = G.pulte.find(p => p.s === (t.seite || G.akt)).dran; if (s.bereit) return; e.preventDefault(); const z = {s, t, wert: s.wert}; zeiger.set(e.pointerId, z); zeigen(z, e); }); }
function zeigen(z, e) { const t = z.frei ? tischBei(e.clientX, e.clientY) : z.t, p = t && treffer(t, e.clientX, e.clientY); if (z.t && z.t !== t) leuchten(z.t, null); if (t) leuchten(t, p); z.t = t || z.t; z.p = p; if (z.bild) { z.bild.style.left = e.clientX + 'px'; z.bild.style.top = e.clientY + 'px'; } if (p && p.art !== 'voll' && p !== z.alt) { z.alt = p; } }
addEventListener('pointermove', e => { const z = zeiger.get(e.pointerId); if (!z || !G) return; if (z.griff && !z.frei) { if (Math.hypot(e.clientX - z.x, e.clientY - z.y) < 14) return; z.frei = true; z.bild = el('div'); z.bild.id = 'zieh'; const g = parseFloat(getComputedStyle(z.griff).width); z.bild.innerHTML = `<svg viewBox="-54 -54 108 112" width="${g}" height="${g}">${jetonBild(z.s.farbe, z.wert)}</svg>`; document.body.appendChild(z.bild); } zeigen(z, e); });
const los = (e, gilt) => { const z = zeiger.get(e.pointerId); if (!z) return; zeiger.delete(e.pointerId); if (z.bild) z.bild.remove(); if (z.t) leuchten(z.t, null); if (gilt && G && z.p) { if (setzen(z.s, z.p, z.wert) && z.p.art === 'rand') melden(z.p.name, `zahlt ${z.p.quote} zu 1`, 1000, z.s.seite); } };
addEventListener('pointerup', e => los(e, true)); addEventListener('pointercancel', e => los(e, false));
$('#pulte').addEventListener('pointerdown', e => { const b = e.target.closest('.jeton'), k = e.target.closest('.pult'); if (!G || !k) return; G.akt = k.dataset.seite; if (!b || b.disabled) return; const s = G.pulte.find(p => p.s === G.akt).dran; s.wert = +b.dataset.w; k.querySelectorAll('.jeton').forEach(x => x.classList.toggle('an', x === b)); ton.heben(); zeiger.set(e.pointerId, {s, griff: b, wert: s.wert, x: e.clientX, y: e.clientY}); });
$('#pulte').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !G) return; const p = G.pulte.find(x => x.s === b.closest('.pult').dataset.seite), d = p.dran, a = b.dataset.a; if (b.dataset.s != null) { const s = G.S[+b.dataset.s]; if (lebt(s) && s !== d) { p.dran = s; ton.knopf(); pulteZeichnen(); } return; }
  if (a === 'menue') { menue(p, b); return; } if (G.phase !== 'setzen') return;
  if (a === 'zurueck' && d.folge.length) { const [id, w] = d.folge.pop(); d.einsatz[id] -= w; if (!d.einsatz[id]) delete d.einsatz[id]; d.geld += w; ton.heben(); jetonsZeichnen(); pulteZeichnen(); }
  else if (a === 'nochmal' && d.letzte) { for (const [id, w] of Object.entries(d.letzte)) { d.geld -= w; d.einsatz[id] = w; d.folge.push([id, w]); } ton.klack(1); jetonsZeichnen(); pulteZeichnen(); }
  else if (a === 'los') { ton.knopf(); d.bereit = !d.bereit; if (d.bereit) { const n = G.S.find(s => s.seite === p.s && !s.bereit && lebt(s)); if (n) p.dran = n; } if (G.S.every(s => s.bereit || !lebt(s))) { if (G.S.some(s => s.folge.length)) drehen(); else { G.S.forEach(s => { s.bereit = false; }); ton.fehler(); melden('Niemand hat gesetzt', 'Mindestens ein Jeton muss aufs Tuch.'); pulteZeichnen(); } } else pulteZeichnen(); }
});
function menue(p, b) {
  ton.knopf(); document.querySelectorAll('.pmenue').forEach(m => m.remove()); const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), s = G.phase === 'setzen'; m.innerHTML = `${s && p.dran.folge.length && !p.dran.bereit ? '<button data-m="leer">Alles zurücknehmen</button>' : ''}${s && G.verlauf.length ? '<button data-m="ende">Jetzt abrechnen</button>' : ''}<button data-m="neu">Neue Runde</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>`; m.style.zIndex = 9800; document.body.appendChild(m); const mr = m.getBoundingClientRect();
  Object.assign(m.style, p.s === 'o' ? {left: r.left + 'px', top: r.bottom + 8 + 'px', transform: 'rotate(180deg)'} : {left: r.right - mr.width + 'px', top: r.top - mr.height - 8 + 'px'});
  m.addEventListener('click', ev => { const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove(); const a = x.dataset.m; if (a === 'leer') { zurueckgeben(p.dran); jetonsZeichnen(); pulteZeichnen(); } else if (a === 'ende' && G.phase === 'setzen') { G.S.forEach(zurueckgeben); abrechnen(); } else if (a === 'neu') zurAuswahl(); else if (a === 'sammlung') T.zurSammlung(); });
}
function zurueckgeben(s) { s.geld += gesetzt(s); s.einsatz = {}; s.folge = []; }
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Drehen und auszahlen ----------
async function drehen(fest) {
  const g = G; g.phase = 'dreht'; zeiger.forEach(z => z.bild && z.bild.remove()); zeiger.clear(); zahl.classList.remove('an'); meldung.classList.remove('an'); g.S.forEach(s => { s.plus = 0; }); pulteZeichnen(); const n = window.__roulette.fest != null ? window.__roulette.fest : R.ziehen(); ton.wisch();
  await kessel.drehen(n, 7.2 * TEMPO, (a, v) => { if (a === 'bahn') ton.uhr(); else ton.klack(.35 + v * .5); }); if (G !== g) return; g.phase = 'zahlt'; g.verlauf.unshift(n);
  const f = {r: 'Rot', s: 'Schwarz', g: ''}[R.farbe(n)]; zahl.className = R.farbe(n); zahl.innerHTML = `<span>${n}</span>`; void zahl.offsetWidth; zahl.classList.add('an'); g.tische.forEach(t => { t.plan.querySelectorAll(`.hell[data-n="${n}"]`).forEach(h => h.classList.add('sieg')); t.jets.querySelectorAll('.jet').forEach(j => { if (!R.NACH[j.dataset.id].z.includes(n)) j.classList.add('aus'); }); }); ton.eintrag(); verlaufZeichnen();
  g.S.forEach(s => { s.plus = R.auszahlung(s.einsatz, n); s.geld += s.plus; s.netto = s.plus - gesetzt(s); if (s.folge.length) s.letzte = s.einsatz; }); await sleep(700); if (G !== g) return;
  const satz = s => s.plus ? `+ ${taler(s.plus)} Taler` : s.folge.length ? 'Diesmal nichts' : 'Ausgesetzt', gewinn = g.S.filter(s => s.plus), titel = `${n}${f ? ' ' + f : ''}`;
  if (g.S.length === 1) melden(titel, satz(g.S[0]), 2200); else melden(titel, gewinn.length ? gewinn.map(s => `${s.name} + ${taler(s.plus)}`).join(' · ') : 'Niemand hat getroffen', 2600); if (gewinn.length) { [784, 988, 1319].forEach((q, i) => setTimeout(() => ton.note(q, .5, .07), i * 90)); }
  g.S.forEach(s => { s.einsatz = {}; s.best = Math.max(s.best, s.geld); }); pulteZeichnen(); await sleep(gewinn.length ? 2600 : 2000); if (G !== g) return;
  g.S.forEach(s => { s.folge = []; s.bereit = false; s.plus = 0; if (s.geld < s.wert) s.wert = WERTE.filter(x => x <= s.geld).pop() || WERTE[0]; }); g.tische.forEach(t => t.plan.querySelectorAll('.sieg').forEach(h => h.classList.remove('sieg')));
  if (!g.S.some(lebt) || (E.runden && g.runde >= E.runden) || (g.S.length > 1 && g.S.filter(lebt).length < 2)) { abrechnen(); return; } g.runde++; g.phase = 'setzen'; g.pulte.forEach(p => { p.dran = g.S.find(s => s.seite === p.s && lebt(s)) || p.dran; }); jetonsZeichnen(); pulteZeichnen(); verlaufZeichnen(); setTimeout(() => { if (G === g && g.phase === 'setzen') zahl.classList.remove('an'); }, 1600 * TEMPO);
}
function melden(t, klein, ms = 2000, seite) { const p = G && G.pulte.find(x => x.s === seite); meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : ''); const r = radBox.getBoundingClientRect(), oben = innerHeight > innerWidth; meldung.style.left = r.left + r.width / 2 + 'px'; meldung.style.top = r.top + r.height * (oben ? .5 : .86) + 'px'; if (oben && !(G && G.seiten.length > 1)) meldung.style.top = r.top + r.height * .86 + 'px'; meldung.classList.toggle('oben', !!p && p.s === 'o' && !T.geteilt()); meldung.classList.add('an'); clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms); }

// ---------- Schluss ----------
function abrechnen() {
  const g = G; g.phase = 'ende'; pulteZeichnen(); jetonsZeichnen(); const L = g.S.slice().sort((a, b) => b.geld - a.geld), voll = E.runden === 10 && g.verlauf.length === 10, neu = new Set();
  g.S.forEach(s => { if (!s.sp.p) return; const pr = T.profile.hol(s.sp.p.id); if (!pr) return; pr.partien = pr.partien || {}; pr.siege = pr.siege || {}; pr.rekord = pr.rekord || {}; pr.partien[SPIEL] = (pr.partien[SPIEL] || 0) + 1; if (g.S.length > 1 ? s === L[0] && L[0].geld > L[1].geld : s.geld > GELD) pr.siege[SPIEL] = (pr.siege[SPIEL] || 0) + 1; if (voll && s.geld > (pr.rekord[SPIEL] || 0)) { pr.rekord[SPIEL] = s.geld; neu.add(s); } pr.zuletzt = Date.now(); T.profile.aendern(pr); });
  const gleich = L.length > 1 && L[0].geld === L[1].geld, karte = (s, oben) => { const plus = s.geld - GELD, titel = g.S.length === 1 ? (plus > 0 ? 'Schön gespielt!' : plus === 0 ? 'Genau null auf null' : 'Die Bank gewinnt') : gleich ? 'Unentschieden!' : `${esc(L[0].name)} gewinnt!`;
    return `<div class="haelfte ${oben ? 'oben' : ''}"><h2>${titel}</h2><p>${g.verlauf.length === 1 ? 'Eine Drehung' : g.verlauf.length + ' Drehungen'}${neu.has(s) ? ' · neuer Rekord!' : ''}</p>${g.S.length === 1 ? `<div class="elo"><div><b>${taler(s.geld)}</b><small>Taler</small></div><div><b>${plus > 0 ? '+' : ''}${taler(plus)}</b><small>${plus < 0 ? 'Verlust' : 'Gewinn'}</small></div><div><b>${taler(s.best)}</b><small>Höchststand</small></div></div>` : `<ol class="rang">${L.map(x => `<li>${Mh.pa(x.sp)}<span>${esc(x.name)}</span><b>${taler(x.geld)}</b></li>`).join('')}</ol>`}<div class="acts"><button class="brass" data-e="neu">Nochmal</button><button class="ghost" data-e="wahl">Andere Runde</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`; };
  const o = g.S.find(s => s.seite === 'o'), un = g.S.find(s => s.seite === 'u'); ende.innerHTML = `<div class="karte">${o ? karte(o, true) : ''}${un ? karte(un, false) : ''}</div>`; T.ecken(ende.querySelector('.karte')); ende.classList.add('an'); if (L[0].geld > GELD) { ton.sieg(); T.funken(innerWidth / 2, innerHeight / 2, 60); } else ton.remis();
}
ende.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ton.knopf(); if (b.dataset.e === 'neu') starten(); else if (b.dataset.e === 'wahl') zurAuswahl(); else T.zurSammlung(); });
function zurAuswahl() { G = null; window.__roulette.G = null; kessel.lauf = null; meldung.classList.remove('an'); spiel.classList.remove('an'); ende.classList.remove('an'); start.hidden = false; startZeichnen(); requestAnimationFrame(() => start.classList.remove('weg')); }

// ---------- Start ----------
start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.roulette || '' : ''; T.ecken(start.querySelector('.karte')); window.__roulette = {G: null, E, fest: null, kessel, starten, startZeichnen};
T.tick.push((now, dt) => { if (!G || document.hidden) return; kessel.schritt(Math.min(dt, .05)); kessel.malen(); });
startZeichnen(); layout(); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (G) pulteZeichnen(); else startZeichnen(); }, 150); }); if (document.fonts) document.fonts.ready.then(() => { kessel.d = 0; if (G) layout(); }); T.start(); window.__ready = true;
})();
