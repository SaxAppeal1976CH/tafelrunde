// Mahjong-Paare für den Spieletisch: gestapelte Steine paarweise abräumen. Allein auf Zeit oder zu zweit um die Wette auf zwei gleichen Brettern.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Mahjong, B = window.MahjongBild, {$, el, esc, ton} = T, SPIEL = 'mahjong', ZS = 'tafelrunde.mahjong.zeiten';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .05 : 1, sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const E = Object.assign({spieler: [{typ: 'm', id: null, sitz: 'u'}], brett: 'insel', hell: true}, T.store.get('tafelrunde.mahjong.wahl', {}));
E.spieler = (E.spieler || []).slice(0, 2).map(s => Object.assign({id: null, sitz: 'u'}, s, {typ: 'm'})); if (!E.spieler.length) E.spieler = [{typ: 'm', id: null, sitz: 'u'}]; E.brett = R.brett(E.brett).id;
const merken = () => T.store.set('tafelrunde.mahjong.wahl', E), zeitText = s => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');
const zeiten = pid => (T.store.get(ZS, {})[pid || 'gast']) || {};
const CFG = {spiel: SPIEL, E, merken, min: 1, max: 2, stufen: null, info: p => { const z = zeiten(p.id), n = Object.keys(z).length; return n ? `${n} von ${R.BRETTER.length} Brettern geschafft` : 'noch kein Brett geschafft'; }};
const spiel = $('#spiel'), felder = $('#felder'), meldung = $('#meldung'), ende = $('#ende'), start = $('#start');
const TH = 1.32, DI = B.DICKE / 100; let G = null;

// ---------- Startkarte ----------
function mini(b) {
  const w = 10, h = w * TH, P = b.p.slice().sort((p, q) => p[2] - q[2] || p[1] - q[1] || p[0] - q[0]), pos = p => [p[0] / 2 * w - p[2] * 2, p[1] / 2 * h - p[2] * 2]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const s = P.map(p => { const [x, y] = pos(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y); y1 = Math.max(y1, y + h); return `<rect x="${x + 1.6}" y="${y + 1.6}" width="${w}" height="${h}" rx="1.6" fill="#0f5a3c"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6" fill="hsl(43 ${62 - p[2] * 4}% ${70 + p[2] * 6}%)" stroke="#7a5a28" stroke-width=".7"/>`; }).join('');
  return `<svg viewBox="${x0 - 2} ${y0 - 2} ${x1 - x0 + 6} ${y1 - y0 + 6}" aria-hidden="true">${s}</svg>`;
}
function startZeichnen() {
  Mh.zeichnen(CFG, start); const b = R.brett(E.brett), z = E.spieler.map(s => ({s, v: zeiten(s.id)[b.id]})).filter(x => x.v != null), n = R.BRETTER.indexOf(b) + 1;
  start.querySelector('.bild').innerHTML = mini(b) + `<div><b>${esc(b.name)}</b><small>${b.p.length} Steine · ${esc(b.stufe.replace(' · alle 144 Steine', ''))}<br>Brett ${n} von ${R.BRETTER.length}${z.length ? `<br><i>Bestzeit ${zeitText(Math.min(...z.map(x => x.v)))}</i>` : ''}</small></div>`;
  start.querySelectorAll('[data-o="hell"] button').forEach(x => x.classList.toggle('an', !!+x.dataset.v === !!E.hell));
}
function blaettern(d) { const i = R.BRETTER.findIndex(b => b.id === E.brett), n = R.BRETTER.length; E.brett = R.BRETTER[(i + d + n) % n].id; merken(); ton.wisch(); startZeichnen(); }
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.b) { blaettern(+b.dataset.b); return; }
  if (b.dataset.v != null) { ton.knopf(); E.hell = !!+b.dataset.v; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return; if (b.id === 'btnSammlung') T.zurSammlung(); else if (b.id === 'btnLos') { ton.knopf(); starten(); }
});
let wx = null; start.addEventListener('pointerdown', e => { wx = e.target.closest('.bild') ? e.clientX : null; }); start.addEventListener('pointerup', e => { if (wx != null && Math.abs(e.clientX - wx) > 50) blaettern(e.clientX < wx ? 1 : -1); wx = null; });

// ---------- Anordnung: ein Feld für allein, zwei für das Wettspiel ----------
function rechtecke() {
  const W = innerWidth, H = innerHeight; if (G.F.length < 2) return [{x: 0, y: 0, w: W, h: H, rot: Mh.istTisch() && G.F[0].sp.sitz === 'o'}];
  if (H > W) { const g = T.geteilt() || (Mh.istTisch() && G.F[0].sp.sitz !== G.F[1].sp.sitz), oben = G.F[0].sp.sitz === 'o' && G.F[1].sp.sitz !== 'o' ? 0 : 1; return G.F.map((_, i) => ({x: 0, y: i === oben ? 0 : H / 2, w: W, h: H / 2, rot: g && i === oben})); }
  return G.F.map((f, i) => ({x: i * W / 2, y: 0, w: W / 2, h: H, rot: Mh.istTisch() && f.sp.sitz === 'o'}));
}
const spanne = P => { const m = i => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))], [x0, x1] = m(0), [y0, y1] = m(1), z = m(2)[1]; return {x0, y0, b: (x1 - x0) / 2 + 1, h: (y1 - y0) / 2 + 1, z}; };
const mass = (s, w, h) => Math.min(w / (s.b + DI * 1.9 + s.z * DI), h / (s.h * TH + DI * 1.9 + s.z * DI));
function layout() {
  const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 118)); document.documentElement.style.setProperty('--u', u + 'px'); Object.assign(ende.style, {left: 0, top: 0, width: W + 'px', height: H + 'px'}); if (!G) return;
  rechtecke().forEach((r, i) => {
    const f = G.F[i], ub = Math.max(5, Math.min(u * (G.F.length > 1 ? 1.05 : 1), r.w / 62)), pad = Math.max(6, u * 1.2), lh = ub * 8.4, tw = r.w - 2 * pad, th = r.h - 3 * pad - lh; f.r = r;
    Object.assign(f.box.style, {left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px'}); f.box.classList.toggle('dreh', r.rot); Object.assign(f.tuch.style, {left: pad + 'px', top: pad + 'px', width: tw + 'px', height: th + 'px'});
    const lb = Math.min(tw, ub * 118); f.leiste.style.setProperty('--u', ub + 'px'); f.leiste.classList.toggle('eng', r.w < 760); Object.assign(f.leiste.style, {left: (r.w - lb) / 2 + 'px', width: lb + 'px', top: r.h - pad - lh + 'px', height: lh + 'px'});
    if (!f.P) return; const iw = tw - 4 * pad, ih = th - 4 * pad, s = f.s, w = Math.min(mass(s, iw, ih), Math.max(70, u * 11)), h = w * TH, d = w * DI, gb = s.b * w + d + s.z * d, gh = s.h * h + d + s.z * d, bord = Math.max(4, u * .7); f.w = w;
    f.steine.style.setProperty('--fw', w + 'px'); f.steine.style.setProperty('--fh', h + 'px'); f.steine.style.setProperty('--sw', w * 1.3 + 'px'); f.steine.style.setProperty('--sh', w * 1.62 + 'px'); Object.assign(f.steine.style, {left: (tw - 2 * bord - gb) / 2 + 'px', top: (th - 2 * bord - gh) / 2 + 'px'});
    f.P.forEach((p, k) => { const e = f.el[k]; if (!e) return; f.ort[k] = [(p[0] - s.x0) / 2 * w + (s.z - p[2]) * d, (p[1] - s.y0) / 2 * h + (s.z - p[2]) * d]; e.style.left = f.ort[k][0] + 'px'; e.style.top = f.ort[k][1] + 'px'; });
  });
}

// ---------- Ablauf ----------
const IC = {zurueck: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/></svg>', tipp: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0012 3z"/></svg>',
  misch: '<svg viewBox="0 0 24 24"><path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.8 0 3-1.3 4-3M13.5 10c1-1.7 2.2-3 4-3H21M18.5 4.5L21 7l-2.5 2.5M18.5 14.5L21 17l-2.5 2.5"/></svg>'};
function feldBauen(sp) {
  const box = el('div', 'mfeld'); box.innerHTML = '<div class="tuch"><div class="steine"></div></div><section class="leiste"></section><div class="fest"><b>Kein Paar mehr frei</b><p></p><div class="acts"><button class="brass" data-a="mischen">Neu mischen</button><button class="ghost" data-a="zurueck">Zurück</button></div></div>'; felder.appendChild(box);
  const f = {sp, box, tuch: box.querySelector('.tuch'), steine: box.querySelector('.steine'), leiste: box.querySelector('.leiste'), fest: box.querySelector('.fest'), el: [], ort: [], verlauf: [], sel: null, tipps: 0, gemischt: 0, zurueck: 0, fertig: null, sperre: 0};
  f.leiste.innerHTML = `<div class="sp dran">${Mh.pa(sp)}<div class="nm"><b>${esc(sp.name)}</b><small></small></div><span class="pkt"></span></div><button class="wz" data-a="zurueck" aria-label="Zurück">${IC.zurueck}<span>Zurück</span></button><button class="wz" data-a="mischen" aria-label="Mischen">${IC.misch}<span>Mischen</span></button><button class="wz" data-a="tipp" aria-label="Tipp">${IC.tipp}<span>Tipp</span></button><button class="menueK" data-a="menue">⋯</button>`;
  box.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) { aktion(f, b.dataset.a, b); return; } const s = e.target.closest('.mj'); if (s) tippen(f, +s.dataset.i); }); return f;
}
function starten(gleich) {
  const L = Mh.spielerListe(CFG), b = R.brett(E.brett); felder.innerHTML = ''; ende.classList.remove('an'); ende.innerHTML = '';
  G = {b, F: L.map(feldBauen), zeit: 0, laeuft: false, over: false, duell: L.length > 1}; layout();
  // stehend oder liegend: so drehen, dass die Steine am grössten werden
  const f0 = G.F[0], tw = parseFloat(f0.tuch.style.width), th = parseFloat(f0.tuch.style.height), quer = b.p, hoch = b.p.map(p => [p[1], p[0], p[2]]), P = mass(spanne(hoch), tw, th) > mass(spanne(quer), tw, th) * 1.08 ? hoch : quer, deal = gleich && gleich.S.length === P.length && gleich.P === P[0].join() ? gleich : Object.assign(R.austeilen(P), {P: P[0].join()}); G.deal = deal;
  G.F.forEach(f => {
    f.P = P; f.N = R.netz(P); f.S = deal.S.slice(); f.da = P.map(() => true); f.s = spanne(P); f.el = []; const ord = P.map((_, i) => i).sort((i, k) => P[i][2] - P[k][2] || P[i][1] - P[k][1] || P[i][0] - P[k][0]);
    ord.forEach((i, n) => { const e = el('div', 'mj ein'); e.dataset.i = i; e.style.zIndex = n + 1; e.style.setProperty('--v', (P[i][2] * .22 + n % 24 * .012) + 's'); e.innerHTML = B.stein(f.S[i]) + '<i></i>'; e.setAttribute('aria-label', B.NAME(f.S[i])); f.steine.appendChild(e); f.el[i] = e; }); f.box.classList.toggle('hell', E.hell); auffrischen(f);
  });
  layout(); window.__mahjong.G = G; const g = G; setTimeout(() => { if (G === g) g.F.forEach(f => f.el.forEach(e => e.classList.remove('ein'))); }, 1900);
  start.classList.add('weg'); setTimeout(() => { if (G) start.hidden = true; }, 450); spiel.classList.add('an'); [150, 330, 560, 800].forEach(t => setTimeout(() => ton.klack(.5), t * TEMPO));
}
const rest = f => f.da.filter(Boolean).length;
function auffrischen(f) {
  const n = rest(f), m = R.moegliche(f.N, f.da, f.S); f.m = m.length; f.el.forEach((e, i) => e.classList.toggle('frei', R.frei(f.N, f.da, i)));
  f.leiste.querySelector('.pkt').textContent = G.duell ? n : zeitText(G.zeit); f.leiste.querySelector('small').textContent = G.duell ? `noch ${n} Steine · ${zeitText(G.zeit)}` : innerWidth < 480 ? `${n} · ${m.length} frei` : `${n} Steine · ${m.length === 1 ? '1 Paar' : m.length + ' Paare'} frei`;
  const q = a => f.leiste.querySelector(`[data-a="${a}"]`), aus = G.over || f.fertig != null; q('zurueck').disabled = aus || !f.verlauf.length; q('mischen').disabled = aus || n < 4; q('tipp').disabled = aus || !m.length;
  const fest = !aus && n > 0 && !m.length; f.fest.classList.toggle('an', fest); if (fest) f.fest.querySelector('p').textContent = `Noch ${n} Steine. Neu mischen oder ein paar Paare zurücknehmen.`;
}
const ohne = (f, k) => f.el.forEach(e => e.classList.remove(k));
function waehlen(f, i) { ohne(f, 'wahl'); f.sel = i; if (i != null) f.el[i].classList.add('wahl'); }
function wackeln(e) { e.classList.remove('wackel'); void e.offsetWidth; e.classList.add('wackel'); setTimeout(() => e.classList.remove('wackel'), 360); }
const bereit = f => G && !G.over && f.fertig == null && performance.now() >= f.sperre;
function tippen(f, i) {
  if (!bereit(f) || !f.da[i]) return; G.laeuft = true; ohne(f, 'tipp');
  if (!R.frei(f.N, f.da, i)) { ton.fehler(); wackeln(f.el[i]); return; } if (f.sel === i) { waehlen(f, null); ton.heben(); return; }
  if (f.sel != null && R.gruppe(f.S[f.sel]) === R.gruppe(f.S[i])) { nehmen(f, f.sel, i); return; } waehlen(f, i); ton.heben();
}
function nehmen(f, a, b) {
  waehlen(f, null); f.da[a] = f.da[b] = false; f.verlauf.push([a, b]); const w = f.w, [ax, ay] = f.ort[a], [bx, by] = f.ort[b], mx = (ax + bx) / 2, my = (ay + by) / 2, links = ax < bx || (ax === bx && ay < by);
  [[a, ax, ay, links ? -1 : 1], [b, bx, by, links ? 1 : -1]].forEach(([i, x, y, s]) => {
    const e = f.el[i]; e.classList.add('weg'); const an = e.animate([{transform: 'none', opacity: 1}, {transform: `translate(${mx + s * w * .52 - x}px,${my - w * .2 - y}px) scale(1.14)`, opacity: 1, offset: .55, easing: 'ease-in'}, {transform: `translate(${mx + s * w * .5 - x}px,${my - w * .9 - y}px) scale(.7)`, opacity: 0}], {duration: 520 * TEMPO, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards'}); e._an = an; an.onfinish = () => { if (!f.da[i]) e.style.visibility = 'hidden'; };
  });
  setTimeout(() => ton.klack(1), 240 * TEMPO); ton.wisch(); auffrischen(f); if (!rest(f)) gewonnen(f);
}
function zurueck(f) {
  if (!bereit(f) || !f.verlauf.length) return; const v = f.verlauf.pop(); f.zurueck++; ohne(f, 'tipp'); waehlen(f, null); v.forEach(i => { f.da[i] = true; const e = f.el[i]; if (e._an) e._an.cancel(); e.classList.remove('weg'); e.style.visibility = ''; }); ton.setzen(); auffrischen(f);
}
async function mischen(f) {
  if (!bereit(f) || rest(f) < 4) return; const n = R.mischen(f.P, f.N, f.da, f.S); if (!n) { ton.fehler(); melden(f, 'Mischen hilft hier nicht', 'Die letzten Steine liegen übereinander. Nimm ein paar Paare zurück.', 3000); return; }
  f.gemischt++; f.sperre = performance.now() + (G.duell ? 3000 : 700) * TEMPO; ohne(f, 'tipp'); waehlen(f, null); f.fest.classList.remove('an'); const g = G, cx = parseFloat(f.tuch.style.width) / 2 - f.steine.offsetLeft, cy = parseFloat(f.tuch.style.height) / 2 - f.steine.offsetTop; ton.wuerfel ? ton.wuerfel() : ton.wisch();
  // Die Rückgängig-Liste gilt nur für die alte Verteilung
  f.verlauf = []; f.el.forEach((e, i) => { if (f.da[i]) e.animate([{transform: 'none'}, {transform: `translate(${(cx - f.ort[i][0]) * .75}px,${(cy - f.ort[i][1]) * .75}px) rotate(${(Math.random() - .5) * 50}deg)`, offset: .45}, {transform: `translate(${(cx - f.ort[i][0]) * .7}px,${(cy - f.ort[i][1]) * .7}px) rotate(${(Math.random() - .5) * 50}deg)`, offset: .55}, {transform: 'none'}], {duration: 760 * TEMPO, easing: 'ease-in-out'}); });
  await sleep(380); if (G !== g) return; f.S = n; f.el.forEach((e, i) => { if (f.da[i]) { e.innerHTML = B.stein(n[i]) + '<i></i>'; e.setAttribute('aria-label', B.NAME(n[i])); } }); auffrischen(f); await sleep(380); ton.klack(1);
}
async function tipp(f) {
  if (!bereit(f)) return; ohne(f, 'tipp'); waehlen(f, null); const w = R.weg(f.P, f.N, f.da, f.S, 260), m = w ? w[0] : R.moegliche(f.N, f.da, f.S)[0]; if (!m) return; f.tipps++; G.laeuft = true; ton.tipp(); m.forEach(i => f.el[i].classList.add('tipp'));
  if (G.duell) f.sperre = performance.now() + 1500 * TEMPO; if (!w) melden(f, 'Dieses Paar geht noch', 'Danach musst du wohl mischen oder zurück.', 2600);
}
function melden(f, t, klein, ms = 1800) { const r = f.r; meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : ''); meldung.style.left = r.x + r.w / 2 + 'px'; meldung.style.top = r.y + r.h / 2 + 'px'; meldung.classList.toggle('oben', r.rot && !T.geteilt()); meldung.classList.add('an'); clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms); }
function aktion(f, a, b) {
  if (a === 'zurueck') zurueck(f); else if (a === 'mischen') mischen(f); else if (a === 'tipp') tipp(f); else if (a === 'menue') {
    ton.knopf(); document.querySelectorAll('.pmenue').forEach(m => m.remove()); const m = el('div', 'pmenue'), r = b.getBoundingClientRect(); m.innerHTML = '<button data-m="neu">Anderes Brett</button><button data-m="nochmal">Von vorn</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>'; m.style.zIndex = 9800; document.body.appendChild(m); const mr = m.getBoundingClientRect();
    Object.assign(m.style, f.r.rot ? {left: r.left + 'px', top: r.bottom + 8 + 'px', transform: 'rotate(180deg)'} : {left: r.right - mr.width + 'px', top: r.top - mr.height - 8 + 'px'});
    m.addEventListener('click', ev => { const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove(); if (x.dataset.m === 'neu') zurAuswahl(); else if (x.dataset.m === 'nochmal') starten(G.deal); else if (x.dataset.m === 'sammlung') T.zurSammlung(); });
  }
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ende ----------
function gewonnen(f) {
  f.fertig = Math.max(1, Math.round(G.zeit)); G.over = true; const g = G, sauber = !f.tipps && !f.gemischt; let neu = false, best = null, diff = null; G.F.forEach(x => auffrischen(x));
  const pid = f.sp.p ? f.sp.p.id : 'gast', z = T.store.get(ZS, {}); z[pid] = z[pid] || {};
  if (sauber && (z[pid][g.b.id] == null || f.fertig < z[pid][g.b.id])) { z[pid][g.b.id] = f.fertig; neu = true; T.store.set(ZS, z); } best = z[pid][g.b.id];
  if (g.duell) { const v = g.F.find(x => x !== f); if (f.sp.p && v.sp.p) diff = T.verbuchen(SPIEL, {p: f.sp.p}, {p: v.sp.p}, 1); }
  if (f.sp.p) { const pr = T.profile.hol(f.sp.p.id); if (pr) { pr.partien = pr.partien || {}; pr.siege = pr.siege || {}; pr.rekord = pr.rekord || {}; if (!diff) { pr.partien[SPIEL] = (pr.partien[SPIEL] || 0) + 1; pr.siege[SPIEL] = (pr.siege[SPIEL] || 0) + 1; } if (sauber && g.b.p.length === 144 && (pr.rekord[SPIEL] == null || f.fertig < pr.rekord[SPIEL])) pr.rekord[SPIEL] = f.fertig; pr.zuletzt = Date.now(); T.profile.aendern(pr); } }
  const zahl = (w, n) => `<div><b>${w}</b><small>${n}</small></div>`, i = R.BRETTER.indexOf(g.b), karte = (x, oben) => {
    const sieg = x === f, titel = !g.duell ? 'Abgeräumt!' : sieg ? 'Gewonnen!' : `${esc(f.sp.name)} gewinnt`, text = !g.duell ? `${esc(g.b.name)}: alle ${g.b.p.length} Steine sind weg.` : sieg ? 'Dein Brett ist zuerst leer.' : `Bei dir lagen noch ${rest(x)} Steine.`;
    return `<div class="haelfte ${oben ? 'oben' : ''}"><h2>${titel}</h2><p>${text}</p><div class="elo">${zahl(zeitText(f.fertig), 'Zeit')}${x.tipps ? zahl(x.tipps, x.tipps === 1 ? 'Tipp' : 'Tipps') : ''}${x.gemischt ? zahl(x.gemischt, 'gemischt') : ''}${x.zurueck ? zahl(x.zurueck, 'zurück') : ''}${diff ? zahl((diff[sieg ? 0 : 1].diff > 0 ? '+' : '') + diff[sieg ? 0 : 1].diff, 'Elo') : ''}</div>${sieg && best != null ? `<div class="rek">${neu ? 'Neue Bestzeit auf diesem Brett!' : 'Deine Bestzeit: ' + zeitText(best)}</div>` : ''}<div class="acts"><button class="brass" data-e="${g.duell ? 'neu' : 'weiter'}">${g.duell ? 'Revanche' : i < R.BRETTER.length - 1 ? 'Nächstes Brett' : 'Nochmal'}</button>${g.duell ? '' : '<button class="ghost" data-e="neu">Nochmal</button>'}<button class="ghost" data-e="wahl">Anderes Brett</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`; };
  const rot = g.F.find(x => x.r.rot), gerade = g.F.find(x => !x.r.rot); ende.innerHTML = `<div class="karte">${g.duell && rot && gerade ? karte(rot, true) + karte(gerade, false) : karte(f, f.r.rot)}</div>`; T.ecken(ende.querySelector('.karte'));
  setTimeout(() => { if (G !== g) return; ende.classList.add('an'); ton.sieg(); for (let k = 0; k < 4; k++) setTimeout(() => T.funken(f.r.x + f.r.w * (.2 + Math.random() * .6), f.r.y + f.r.h * (.25 + Math.random() * .4), 55), k * 260); }, 900 * TEMPO);
}
ende.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ton.knopf(); const a = b.dataset.e; if (a === 'neu') starten(); else if (a === 'weiter') { E.brett = R.BRETTER[Math.min(R.BRETTER.findIndex(x => x.id === E.brett) + 1, R.BRETTER.length - 1)].id; merken(); starten(); } else if (a === 'wahl') zurAuswahl(); else T.zurSammlung(); });
function zurAuswahl() { G = null; window.__mahjong.G = null; spiel.classList.remove('an'); ende.classList.remove('an'); felder.innerHTML = ''; start.hidden = false; startZeichnen(); requestAnimationFrame(() => start.classList.remove('weg')); }

// ---------- Start ----------
start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.mahjong || '' : ''; T.ecken(start.querySelector('.karte')); window.__mahjong = {G: null, E, starten, tippen, startZeichnen}; let sek = 0;
T.tick.push((now, dt) => { if (!G || G.over || !G.laeuft || document.hidden) return; G.zeit += dt; const s = Math.floor(G.zeit); if (s !== sek) { sek = s; G.F.forEach(f => { if (G.duell) f.leiste.querySelector('small').textContent = `noch ${rest(f)} Steine · ${zeitText(s)}`; else f.leiste.querySelector('.pkt').textContent = zeitText(s); }); } });
startZeichnen(); layout(); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); }); T.start(); window.__ready = true;
})();
