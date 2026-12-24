// Säumerpfade für den Spieletisch: 2–5 Händler, Menschen oder Computer; am Zweiertisch hat jedes Ende seine eigene Tafel.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, R = window.Handel, B = window.HandelBild, {$, el, esc, ton} = T, SPIEL = 'handel', ST = 'tafelrunde.handel.stand';
const TEMPO = new URLSearchParams(location.search).has('schnell') ? .04 : 1, sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO)), {ORTE, OL, WAREN, WEGE, TUN} = R;
const STUFEN = [{n: 'Lehrling', d: 'handelt nach Gefühl'}, {n: 'Händler', d: 'rechnet ordentlich'}, {n: 'Meister', d: 'plant voraus'}];
const STD = () => [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}], E = Object.assign({spieler: STD(), runden: 12}, T.store.get('tafelrunde.handel.wahl', {}));
E.spieler = (E.spieler || []).slice(0, 5).map(s => Object.assign({id: null, sitz: 'u'}, s)); if (E.spieler.length < 2 || !E.spieler.some(s => s.typ === 'm')) E.spieler = STD(); if (![8, 12, 16].includes(E.runden)) E.runden = 12;
const merken = () => T.store.set('tafelrunde.handel.wahl', E), CFG = {spiel: SPIEL, E, merken, min: 2, max: 5, stufen: STUFEN, info: p => { const r = (p.rekord || {})[SPIEL]; return r ? `Rekord ${r} Gulden` : 'noch kein Rekord'; }};
const spiel = $('#spiel'), karte = $('#karte'), svg = karte.querySelector('svg'), meldung = $('#meldung'), ende = $('#ende'), start = $('#start'); let G = null, gemalt = false;

// ---------- Startkarte ----------
function startZeichnen() { Mh.zeichnen(CFG, start); start.querySelectorAll('[data-o="runden"] button').forEach(x => x.classList.toggle('an', +x.dataset.v === E.runden)); const s = T.store.get(ST, null), w = $('#btnWeiter'); w.hidden = !s; }
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.v != null) { ton.knopf(); E.runden = +b.dataset.v; merken(); startZeichnen(); return; }
  if (await Mh.klick(CFG, b, startZeichnen)) return; if (b.id === 'btnSammlung') T.zurSammlung(); else if (b.id === 'btnLos') { ton.knopf(); starten(); } else if (b.id === 'btnWeiter') { ton.knopf(); starten(T.store.get(ST, null)); }
});
// ---------- Aufbau ----------
function starten(alt) {
  if (!gemalt) { gemalt = true; B.malen(karte.querySelector('canvas')); } if (alt) { E.spieler = alt.spieler; E.runden = alt.Z.runden; merken(); }
  const tisch = Mh.istTisch(), L = Mh.spielerListe(CFG); ende.classList.remove('an'); ende.innerHTML = ''; $('#tafeln').innerHTML = '';
  G = {sp: L.map(s => Object.assign(s, {seite: tisch && s.sitz === 'o' ? 'o' : 'u'})), Z: alt ? alt.Z : R.neu(L.length, E.runden), zurueck: [], tafeln: [], laeuft: false, fertig: false};
  // Gleiche Farben auseinanderhalten (Computer und Gäste)
  const F = new Set(); G.sp.forEach(s => { if (F.has(s.farbe)) s.farbe = ['#4c8fe0', '#4caf6a', '#e0b44c', '#d9534f', '#9b6ae0', '#e08a3c'].find(f => !F.has(f)); F.add(s.farbe); });
  const M = G.sp.filter(s => s.cpu == null), seiten = innerHeight > innerWidth ? ['u', 'o'].filter(s => M.some(x => x.seite === s)) : ['u']; G.allein = seiten.length < 2;
  seiten.forEach(s => { const box = el('div', 'tafel'); $('#tafeln').appendChild(box); const t = {s, box, ort: null}; box.addEventListener('click', e => klick(t, e)); G.tafeln.push(t); });
  layout(); window.__handel.G = G; const g = G; start.classList.add('weg'); setTimeout(() => { if (G === g) start.hidden = true; }, 450); spiel.classList.add('an'); ansage(); if (G.sp[G.Z.dran].cpu != null) computer();
}
const dran = () => G.sp[G.Z.dran], mensch = () => !G.fertig && dran().cpu == null && !G.laeuft;
// Wer schaut auf diese Tafel? Der Spieler am Zug, sonst der erste Mensch dieser Seite
function wer(t) { const d = dran(); if (d.cpu == null && (G.allein || d.seite === t.s)) return G.Z.dran; const i = G.sp.findIndex(s => s.cpu == null && (G.allein || s.seite === t.s)); return i < 0 ? 0 : i; }
function layout() {
  const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 118, (W + H) / 250)); document.documentElement.style.setProperty('--u', u + 'px'); Object.assign(ende.style, {left: 0, top: 0, width: W + 'px', height: H + 'px'}); if (!G) return;
  const pad = Math.max(5, u * 1.1), bo = Math.max(4, u * .7) * 2, n = G.tafeln.length, setz = (e, x, y, w, h) => Object.assign(e.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'}); let kw, kh;
  if (W > H) { kw = Math.min((H - 2 * pad - bo) * 1.2, W * (W / H > 2 ? .56 : .655)); kh = kw / 1.2; setz(karte, pad, (H - kh - bo) / 2, kw, kh); const x = pad * 2 + kw + bo; tafelSetzen(G.tafeln[0], x, pad, W - x - pad, H - 2 * pad, setz); }
  else { kw = Math.min(W - 2 * pad - bo, (H * (n > 1 ? .46 : .5)) * 1.2); if (W < 500) kw = Math.min(kw, H * .39 * 1.2); kh = kw / 1.2; const th = (H - kh - bo - (n + 2) * pad) / n, ky = n > 1 ? pad * 2 + th : pad; setz(karte, (W - kw - bo) / 2, ky, kw, kh); G.tafeln.forEach(t => tafelSetzen(t, pad, t.s === 'o' ? pad : ky + kh + bo + pad, W - 2 * pad, th, setz)); }
  zeichnen();
}
function tafelSetzen(t, x, y, w, h, setz) { const breit = w / h > 1.35, p = breit ? Math.min(w / 82, h / 46) : Math.max(6.4, Math.min(w / 46, h / 63) > h / 76 ? Math.min(w / 46, h / 63) : Math.min(w / 46, h / 88)); t.platz = !breit && h / p > 76; setz(t.box, x, y, w, h); t.box.style.setProperty('--p', p + 'px'); t.box.className = `tafel${breit ? ' breit' : ''}${t.s === 'o' ? ' dreh' : ''}${G.sp.length > 3 && !breit ? ' viele' : ''}`; }

// ---------- Karte ----------
const NAMY = {andermatt: [120, 10], altdorf: [100, 2], bellinzona: [-60, 47], luzern: [-84, -26], como: [98, 8], chiavenna: [0, 46], zuerich: [-88, -24], airolo: [-78, 4]};
function karteZeichnen() {
  const Z = G.Z, i = Z.dran, s = Z.S[i], D = R.reisen(Z, s.ort), akt = G.tafeln.find(t => G.allein || t.s === dran().seite) || G.tafeln[0], dreh = !G.allein && dran().cpu == null && dran().seite === 'o'; let h = '';
  const um = (x, y) => dreh ? `transform="rotate(180 ${x} ${y})"` : ''; // Schrift zum Spieler am oberen Ende drehen
  WEGE.forEach(w => { const k = B.KURVEN[w.i], c = Z.weg[w.i] > 50 ? ' zu' : Z.weg[w.i] ? ' schnee' : ''; h += `<path class="weg0${c}" d="${k.d}"/><path class="weg${c}" d="${k.d}"/>`; });
  WEGE.forEach(w => { const k = B.KURVEN[w.i], c = Z.weg[w.i] > 50 ? ' zu' : Z.weg[w.i] ? ' schnee' : '', [x, y] = k.p(.5); h += `<g class="tagp${c}"><circle cx="${x}" cy="${y}" r="17"/><text ${um(x, y)} x="${x}" y="${y + 1}">${Z.weg[w.i] > 50 ? '×' : R.wegTage(Z, w)}</text></g>`; if (w.pass) { const A = ORTE[w.a], C = ORTE[w.b], steil = Math.abs(A.x - C.x) < Math.abs(A.y - C.y) * 1.1; const px = steil ? x + (w.b === 'bellinzona' ? -1 : 1) * (24 + w.pass.length * 4.9) : x, py = steil ? y : y + 31; h += `<text class="pass" ${um(px, py)} x="${px}" y="${py}">${w.pass}</text>`; } });
  OL.forEach(o => { const q = ORTE[o], nah = mensch() && D[o] && D[o].t > 0 && D[o].t <= s.tage, [nx, ny] = NAMY[o] || [0, 45], A = q.a; h += `<g class="ort${nah ? ' nah' : ''}${akt.ort === o ? ' wahl' : ''}" data-o="${o}"><circle class="treff" cx="${q.x}" cy="${q.y}" r="62"/><circle class="hof" cx="${q.x}" cy="${q.y}" r="35"/><circle class="kr" cx="${q.x}" cy="${q.y}" r="26"/><circle class="in" cx="${q.x}" cy="${q.y}" r="21"/>${A.map((g, k) => { const m = A.length > 1 ? .68 : .92; return `<g ${um(q.x, q.y)}><g transform="translate(${q.x + (A.length > 1 ? (k ? 9 : -9) : 0) - 20 * m} ${q.y - 20 * m}) scale(${m})">${B.Z[g]}</g></g>`; }).join('')}<text class="nam" ${um(q.x + nx, q.y + ny)} x="${q.x + nx}" y="${q.y + ny}">${q.n}</text>${Z.kontor[o] != null ? `<g transform="translate(${q.x - 38} ${q.y + 8}) scale(.95)">${B.HAUS(G.sp[Z.kontor[o]].farbe)}</g>` : ''}</g>`; });
  Z.auftraege.forEach(a => { const q = ORTE[a.ort]; h += `<g class="fahne" transform="translate(${q.x + 38} ${q.y - 16})"><path d="M-9 26V-22" stroke="#3a1e0a" stroke-width="4" stroke-linecap="round"/><path d="M-9 -22H24L16 -8L24 6H-9Z" fill="#fff6dc" stroke="#b0242a" stroke-width="3" stroke-linejoin="round"/><g ${um(6.4, -7.6)}><g transform="translate(-6 -20) scale(.62)">${B.Z[a.g]}</g></g></g>`; });
  Z.S.forEach((x, k) => { const [px, py] = platz(k); h += `<g class="fig" data-k="${k}" transform="translate(${px} ${py}) scale(${k === i ? 1.12 : .9})"><g ${um(0, 0)}>${B.figur(G.sp[k].farbe)}</g></g>`; }); svg.innerHTML = h; svg.classList.toggle('dreht', dreh);
}
function platz(k, o) { const Z = G.Z, ort = o || Z.S[k].ort, mit = Z.S.map((s, j) => j).filter(j => j === k || Z.S[j].ort === ort), n = mit.indexOf(k), q = ORTE[ort]; return [q.x - (mit.length - 1) * 17 + n * 34, q.y - 42]; }
svg.addEventListener('click', e => { const o = e.target.closest('.ort'); if (!o || !G || G.fertig) return; ton.taste(); const d = dran(), t = G.tafeln.filter(x => G.allein || d.cpu != null || x.s === d.seite); t.forEach(x => { x.ort = o.dataset.o === (G.Z.S[wer(x)] || {}).ort ? null : o.dataset.o; }); zeichnen(); });

// ---------- Tafel ----------
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
function tafelZeichnen(t) {
  const Z = G.Z, i = wer(t), s = Z.S[i], o = t.ort || s.ort, hier = o === s.ort, amZug = mensch() && Z.dran === i, D = R.reisen(Z, s.ort)[o], q = ORTE[o], frei = s.platz - R.geladen(s), oben = t.box.scrollTop, k = Z.kontor[o];
  const zeile = (g, art) => { const p = art === 'kauf' ? R.kaufpreis(Z, o, g, i) : R.verkaufspreis(Z, o, g, i), norm = WAREN[g].w * Z.markt[o][g].f, gut = art === 'kauf' ? p < norm * .93 : p > norm * 1.07, mies = art === 'kauf' ? p > norm * 1.07 : p < norm * .93, hat = s.ware[g] || 0, ok = amZug && hier && (art === 'kauf' ? frei > 0 && s.geld >= p : hat > 0);
    return `<button class="kn w ${art}${gut ? ' gut' : mies ? ' mies' : ''}" data-a="${art}" data-g="${g}" ${ok ? '' : 'disabled'}>${B.ware(g)}<span class="t">${WAREN[g].n}<small>${hat ? `du hast ${hat}` : art === 'kauf' ? 'kaufen' : 'gesucht'}</small></span><b>${p}</b></button>`; };
  const reise = hier && Z.dran !== i && !G.fertig ? `<small>${esc(dran().name)} ist am Zug</small>` : hier ? `<span><small>noch</small></span><span class="tage">${[0, 1, 2].map(x => `<i class="${x < s.tage && Z.dran === i ? 'an' : ''}"></i>`).join('')}</span>` : D && D.t <= s.tage && amZug ? `<button class="kn gold" data-a="reise">Hinreisen<br><small style="color:inherit">${plural(D.t, 'Tag', 'Tage')}</small></button>` : `<small>${D ? plural(D.t, 'Tag', 'Tage') + ' weit' : 'nicht erreichbar'}</small>`;
  const esel = R.ESEL(s.platz), meine = Object.values(Z.kontor).filter(x => x === i).length, nein = c => c ? 'disabled' : '';
  t.box.innerHTML = `<section class="leiste">${G.sp.map((p, j) => `<div class="sp ${Z.dran === j && !G.fertig ? 'dran' : ''}">${Mh.pa(p)}<div class="nm"><b>${esc(p.name)}</b><small>${Z.S[j].geld} Gulden</small></div></div>`).join('')}</section>
  <section class="ortk"><div><h2>${q.n}</h2><small>${k != null ? `Kontor von ${esc(G.sp[k].name)} · ` : ''}Runde ${Math.min(Z.runde, Z.runden)} von ${Z.runden}${Z.ereignis && Z.ereignis.t !== 'sonne' ? ' · ' + esc(Z.ereignis.titel) : ''}</small></div><div class="rechts">${reise}</div></section>
  <section class="markt"><div class="sp2"><h3>Zu kaufen</h3>${q.a.map(g => zeile(g, 'kauf')).join('')}</div><div class="sp2"><h3>Gesucht</h3>${Object.keys(q.nf).map(g => zeile(g, 'verk')).join('')}</div></section>
  <section class="last" aria-label="Deine Last">${Object.entries(s.ware).flatMap(([g, n]) => Array(n).fill(`<i class="v">${B.ware(g)}</i>`)).join('')}${'<i></i>'.repeat(Math.max(0, frei))}</section>
  <section class="auftr"><h3>Aufträge</h3><div class="li">${Z.auftraege.map(a => { const geht = amZug && a.ort === s.ort && (s.ware[a.g] || 0) >= a.m; return `<button class="kn a ${geht ? 'geht' : ''}" data-a="auftrag" data-nr="${a.nr}"><span class="z">${a.m} × ${B.ware(a.g)}</span><span class="o">${geht ? 'Jetzt liefern!' : ORTE[a.ort].n}<br>bis Runde ${Math.min(a.bis, Z.runden)}</span><span class="z"><b>${a.lohn}</b></span></button>`; }).join('')}</div></section>
  <section class="tun"><button class="kn" data-a="esel" ${nein(!amZug || s.platz >= R.MAX_LASTEN || s.geld < esel)}>${s.platz >= R.MAX_LASTEN ? 'Genug Maultiere' : `Maultier · ${esel}`}<small>${s.platz >= R.MAX_LASTEN ? 'mehr geht nicht' : '2 Lasten mehr'}</small></button><button class="kn" data-a="kontor" ${nein(!amZug || !hier || k != null || s.geld < R.KONTOR || meine >= R.MAX_KONTOR)}>Kontor · ${R.KONTOR}<small>${k === i && hier ? 'gehört dir' : k != null ? 'schon vergeben' : 'bessere Preise hier'}</small></button>
  <div class="zeile2"><button class="kn" data-a="zurueck" ${nein(!amZug || !G.zurueck.length)}>Zurück</button><button class="kn gold" data-a="ende" ${nein(!amZug)}>Zug beenden</button><button class="kn menueK2" data-a="menue" aria-label="Menü">⋯</button></div></section>`;
  if (t.platz) { const best = (g, f, hoch) => OL.filter(x => (hoch ? R.will : R.bietet)(x, g)).map(x => [f(Z, x, g, i), x]).sort((a, b) => hoch ? b[0] - a[0] : a[0] - b[0])[0]; t.box.insertAdjacentHTML('beforeend', `<section class="kurs"><h3>Beste Preise heute</h3>${R.WL.map(g => { const a = best(g, R.kaufpreis), b = best(g, R.verkaufspreis, true); return `<div>${B.ware(g)}<span>kaufen <b>${a[0]}</b> ${ORTE[a[1]].n}</span><span>verkaufen <b>${b[0]}</b> ${ORTE[b[1]].n}</span></div>`; }).join('')}</section>`); }
  t.box.classList.toggle('zuschau', !amZug); if (!amZug) t.box.querySelector('[data-a=menue]').style.visibility = 'visible'; t.box.scrollTop = oben;
}
function zeichnen() { karteZeichnen(); G.tafeln.forEach(tafelZeichnen); }
const sichern = () => T.store.set(ST, {Z: G.Z, spieler: E.spieler});

// ---------- Zug ----------
function kurs(text, o) { const q = ORTE[o], d = el('div', 'kurse', text); d.style.left = q.x / 12 + '%'; d.style.top = q.y / 10 + '%'; if (svg.classList.contains('dreht')) d.style.rotate = '180deg'; karte.appendChild(d); setTimeout(() => d.remove(), 1150); }
async function ziehen(k, von, weg) { // Figur auf der gezeichneten Linie wandern lassen
  const f = svg.querySelector(`.fig[data-k="${k}"]`); let a = von; for (const b of weg) { const w = WEGE.find(x => (x.a === a && x.b === b) || (x.b === a && x.a === b)), c = B.KURVEN[w.i], vor = w.a === a, dauer = 420 * R.wegTage(G.Z, w) * TEMPO, t0 = performance.now(); let tr = 0;
    await new Promise(r => { const schritt = () => { const t = Math.min(1, (performance.now() - t0) / dauer), [x, y] = c.p(vor ? t : 1 - t); f.setAttribute('transform', `translate(${x} ${y - 42 - Math.abs(Math.sin(t * Math.PI * 3 * w.t)) * 5}) scale(1.12)`); if (Math.floor(t * 4 * w.t) !== tr) { tr = Math.floor(t * 4 * w.t); ton.klack(.35); } if (t < 1) requestAnimationFrame(schritt); else r(); }; schritt(); }); a = b; }
}
async function tun(n, x) { const Z = G.Z, i = Z.dran, von = Z.S[i].ort, g = G, vor = R.klon(Z), e = TUN[n](Z, i, x); if (!e) { ton.fehler(); return null; } if (dran().cpu == null) G.zurueck.push(vor); const o = Z.S[i].ort;
  if (n === 'reise') { G.laeuft = true; await ziehen(i, von, e.weg); if (G !== g) return null; G.laeuft = false; ton.setzen(); } else if (n === 'kauf') { ton.klack(.8); kurs('− ' + e.preis, o); } else if (n === 'verkauf') { ton.note(988, .25, .06); kurs('+ ' + e.preis, o); } else if (n === 'liefern') { ton.eintrag(); kurs('Auftrag + ' + e.preis, o); } else { ton.schlagen(); kurs('− ' + e.preis, o); }
  return e; }
async function klick(t, e) {
  const b = e.target.closest('button'); if (!b || !G) return; const a = b.dataset.a, Z = G.Z, i = wer(t); if (a === 'menue') { menue(t, b); return; } if (G.laeuft || G.fertig) return;
  if (a === 'auftrag') { const q = Z.auftraege.find(x => x.nr === +b.dataset.nr); if (mensch() && Z.dran === i && q.ort === Z.S[i].ort && (Z.S[i].ware[q.g] || 0) >= q.m) { await tun('liefern', q.nr); sichern(); } else { ton.taste(); t.ort = q.ort === Z.S[i].ort ? null : q.ort; } zeichnen(); return; }
  if (!mensch() || Z.dran !== i) return; const g = G;
  if (a === 'reise') { const o = t.ort; t.ort = null; await tun('reise', o); } else if (a === 'kauf') await tun('kauf', b.dataset.g); else if (a === 'verk') await tun('verkauf', b.dataset.g); else if (a === 'esel' || a === 'kontor') await tun(a);
  else if (a === 'zurueck' && G.zurueck.length) { G.Z = G.zurueck.pop(); t.ort = null; ton.heben(); } else if (a === 'ende') { ton.knopf(); naechster(); return; } if (G !== g) return; sichern(); zeichnen();
}
function naechster() {
  G.zurueck = []; G.tafeln.forEach(t => { t.ort = null; }); const r = G.Z.runde; if (R.weiter(G.Z)) { zeichnen(); schluss(); return; } sichern(); zeichnen(); const neu = G.Z.runde !== r, g = G; if (neu) ansage();
  if (dran().cpu != null) setTimeout(() => { if (G === g) computer(); }, (neu ? 1900 : 350) * TEMPO); else if (!neu && G.sp.filter(s => s.cpu == null).length > 1) melden(`${dran().name} ist am Zug`, '', 1100);
}
function ansage() { const Z = G.Z, e = Z.ereignis, d = dran(); melden(e ? e.titel : 'Auf nach Süden und Norden!', (e ? e.text + ' ' : 'Leuchtende Orte erreichst du in diesem Zug. ') + (d.cpu == null ? `${d.name} beginnt.` : ''), e ? 2300 : 2800); if (e) ({schnee: () => ton.wisch(), lawine: () => ton.fehler()}[e.t] || (() => ton.tipp()))(); }
async function computer() {
  const g = G, i = g.Z.dran, plan = R.cpuZug(g.Z, i, g.sp[i].cpu); g.laeuft = true; zeichnen(); await sleep(450);
  for (const [n, x] of plan) { if (G !== g) return; await tun(n, x); if (G !== g) return; g.laeuft = true; zeichnen(); await sleep(n === 'reise' ? 350 : 330); } if (G !== g) return; await sleep(300); if (G !== g) return; g.laeuft = false; naechster();
}
function melden(t, klein, ms = 1800) { meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : ''); const r = karte.getBoundingClientRect(); meldung.style.left = r.left + r.width / 2 + 'px'; meldung.style.top = r.top + r.height / 2 + 'px'; meldung.style.maxWidth = r.width * .86 + 'px'; meldung.classList.add('an'); clearTimeout(melden.t); melden.t = setTimeout(() => meldung.classList.remove('an'), ms); }
function menue(t, b) {
  ton.knopf(); document.querySelectorAll('.pmenue').forEach(m => m.remove()); const m = el('div', 'pmenue'), r = b.getBoundingClientRect(); m.innerHTML = '<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>'; m.style.zIndex = 9800; document.body.appendChild(m); const mr = m.getBoundingClientRect();
  Object.assign(m.style, t.s === 'o' ? {left: r.left + 'px', top: r.bottom + 8 + 'px', transform: 'rotate(180deg)'} : {left: Math.max(6, r.right - mr.width) + 'px', top: r.top - mr.height - 8 + 'px'}); m.addEventListener('click', ev => { const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove(); if (x.dataset.m === 'neu') zurAuswahl(); else if (x.dataset.m === 'sammlung') T.zurSammlung(); });
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Schluss ----------
function schluss() {
  clearTimeout(melden.t); meldung.classList.remove('an');
  const g = G; g.fertig = true; T.store.set(ST, null); const V = g.sp.map((s, i) => Object.assign({s}, R.vermoegen(g.Z, i))), L = V.slice().sort((a, b) => b.total - a.total), gleich = L[0].total === L[1].total, P = V.filter(v => v.s.p); let diff = null; zeichnen();
  if (g.sp.length === 2 && P.length === 2) diff = T.verbuchen(SPIEL, {p: V[0].s.p}, {p: V[1].s.p}, V[0].total === V[1].total ? .5 : V[0].total > V[1].total ? 1 : 0);
  P.forEach(v => { const pr = T.profile.hol(v.s.p.id); if (!pr) return; pr.partien = pr.partien || {}; pr.siege = pr.siege || {}; pr.rekord = pr.rekord || {}; if (!diff) { pr.partien[SPIEL] = (pr.partien[SPIEL] || 0) + 1; if (v === L[0] && !gleich) pr.siege[SPIEL] = (pr.siege[SPIEL] || 0) + 1; } if (g.Z.runden === 12 && v.total > (pr.rekord[SPIEL] || 0)) { pr.rekord[SPIEL] = v.total; v.neu = true; } pr.zuletzt = Date.now(); T.profile.aendern(pr); });
  const haelfte = (seite, oben) => `<div class="haelfte ${oben ? 'oben' : ''}"><h2>${gleich ? 'Unentschieden!' : esc(L[0].s.name) + ' gewinnt!'}</h2><p>${g.Z.runden} Runden sind um${V.some(v => v.neu && (g.allein || v.s.seite === seite)) ? ' · neuer Rekord!' : ''}</p><ol class="rang">${L.map(v => `<li>${Mh.pa(v.s)}<span>${esc(v.s.name)}<small>${[`Geld ${v.geld}`, v.ware ? `Ware ${v.ware}` : '', v.kontor ? `Kontore ${v.kontor}` : ''].filter(Boolean).join(' · ')}</small></span><b>${v.total}</b></li>`).join('')}</ol><div class="acts"><button class="brass" data-e="neu">Nochmal</button><button class="ghost" data-e="wahl">Andere Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
  ende.innerHTML = `<div class="karte">${g.allein ? haelfte('u') : haelfte('o', true) + haelfte('u')}</div>`; T.ecken(ende.querySelector('.karte')); setTimeout(() => { if (G !== g) return; ende.classList.add('an'); if (L[0].s.cpu == null) { ton.sieg(); T.funken(innerWidth / 2, innerHeight / 2, 60); } else ton.remis(); }, 700 * TEMPO);
}
ende.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ton.knopf(); if (b.dataset.e === 'neu') starten(); else if (b.dataset.e === 'wahl') zurAuswahl(); else T.zurSammlung(); });
function zurAuswahl() { G = null; window.__handel.G = null; meldung.classList.remove('an'); spiel.classList.remove('an'); ende.classList.remove('an'); start.hidden = false; startZeichnen(); requestAnimationFrame(() => start.classList.remove('weg')); }

// ---------- Start ----------
start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.handel || '' : ''; T.ecken(start.querySelector('.karte')); window.__handel = {G: null, E, starten};
startZeichnen(); layout(); let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!G) startZeichnen(); }, 150); }); T.start(); window.__ready = true;
})();
