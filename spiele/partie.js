// Gemeinsamer Ablauf der neueren Spiele: Startkarte, Meldungen, Menü, gespeicherter Stand, Sichtschutz, Spielende.
// cfg: {id, min, max, stufen, optionen: [{k, n, w: [[wert, text], …], std}], std(), info(p), aufbau(G, stand), layout(G, W, H, u), los(G), stand(G), rekord: 'hoch'|'tief'}
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, {$, el, esc, ton} = T;
const Q = new URLSearchParams(location.search), TEMPO = Q.has('schnell') ? .05 : 1;
const sleep = ms => new Promise(r => setTimeout(r, ms * TEMPO));
const mische = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

if (TEMPO < 1) document.head.appendChild(el('style', '', '*{transition-duration:0s!important}')); // nur für Tests

window.Partie = function (cfg) {
  const KEY = `tafelrunde.${cfg.id}.`, solo = cfg.max === 1;
  const std = () => cfg.std ? cfg.std() : [{typ: 'm', id: null, sitz: 'u'}].concat(solo ? [] : [cfg.stufen ? {typ: 'c', stufe: 1, sitz: 'o'} : {typ: 'm', id: null, sitz: 'o'}]);
  const E = Object.assign({spieler: std()}, T.store.get(KEY + 'wahl', {})), OPT = cfg.optionen || [];
  E.spieler = (E.spieler || []).slice(0, cfg.max).map(s => Object.assign({id: null, sitz: 'u'}, s));
  if (E.spieler.length < cfg.min || !E.spieler.some(s => s.typ === 'm') || (!cfg.stufen && E.spieler.some(s => s.typ === 'c'))) E.spieler = std();
  E.spieler.forEach(s => { if (s.typ === 'c') s.stufe = Math.max(0, Math.min(cfg.stufen.length - 1, s.stufe | 0)); });
  OPT.forEach(o => { if (!o.w.some(w => w[0] === E[o.k])) E[o.k] = o.std; });
  const merken = () => T.store.set(KEY + 'wahl', E);
  const wahl = {spiel: cfg.id, E, merken, min: cfg.min, max: cfg.max, stufen: cfg.stufen || null, info: cfg.info || (p => { const n = T.profile.partien(p, cfg.id), s = (p.siege || {})[cfg.id] || 0; return n ? `${n} ${n === 1 ? 'Partie' : 'Partien'} · ${s} gewonnen` : 'noch keine Partie'; })};
  const spiel = $('#spiel'), meldung = $('#meldung'), ende = $('#ende'), start = $('#start'), P = {G: null, E, TEMPO, wahl};

  // ---------- Startkarte ----------
  const box = start.querySelector('.auswahl'); box.innerHTML = OPT.map(o => `<div class="optionen"><span>${o.n}</span><div class="chips" data-o="${o.k}">${o.w.map((w, i) => `<button data-v="${i}">${w[1]}</button>`).join('')}</div></div>`).join('');
  function startZeichnen() {
    Mh.zeichnen(wahl, start); if (solo) start.querySelector('.dazu').hidden = true;
    OPT.forEach(o => box.querySelectorAll(`[data-o="${o.k}"] button`).forEach(b => b.classList.toggle('an', o.w[b.dataset.v][0] === E[o.k])));
    $('#btnWeiter').hidden = !(cfg.stand && T.store.get(KEY + 'stand', null)); if (cfg.startInfo) cfg.startInfo(start, E);
  }
  start.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v != null) { ton.knopf(); const k = b.parentElement.dataset.o, o = OPT.find(x => x.k === k); E[k] = o.w[b.dataset.v][0]; merken(); startZeichnen(); return; }
    if (await Mh.klick(wahl, b, startZeichnen)) return;
    if (b.id === 'btnSammlung') T.zurSammlung(); else if (b.id === 'btnLos') { ton.knopf(); P.starten(); } else if (b.id === 'btnWeiter') { ton.knopf(); P.starten(T.store.get(KEY + 'stand', null)); }
  });

  // ---------- Partie ----------
  P.starten = alt => {
    if (alt) { E.spieler = alt.spieler; Object.assign(E, alt.wahl); merken(); }
    zu(); const tisch = Mh.istTisch(), L = Mh.spielerListe(wahl), F = new Set();
    L.forEach(s => { if (F.has(s.farbe)) s.farbe = T.FARBEN.find(f => !F.has(f)) || s.farbe; F.add(s.farbe); s.seite = tisch && s.sitz === 'o' ? 'o' : 'u'; });
    const M = L.filter(s => s.cpu == null), beide = innerHeight > innerWidth && ['u', 'o'].every(x => M.some(s => s.seite === x));
    if (!beide) L.forEach(s => { s.seite = 'u'; });
    const G = P.G = {sp: L, M, duo: beide, seiten: beide ? ['u', 'o'] : ['u'], fertig: false, laeuft: false};
    cfg.aufbau(G, alt ? alt.stand : null); P.layout(); start.classList.add('weg'); setTimeout(() => { if (P.G === G) start.hidden = true; }, 450); spiel.classList.add('an'); cfg.los(G, !!alt);
  };
  P.layout = () => {
    const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 118, (W + H) / 250)); document.documentElement.style.setProperty('--u', u + 'px');
    if (P.G) cfg.layout(P.G, W, H, u);
  };
  P.sichern = () => { const G = P.G; if (cfg.stand && G && !G.fertig) T.store.set(KEY + 'stand', {stand: cfg.stand(G), spieler: E.spieler, wahl: Object.fromEntries(OPT.map(o => [o.k, E[o.k]]))}); };
  P.vergessen = () => T.store.set(KEY + 'stand', null);
  P.melden = (t, klein = '', ms = 1800, ort) => {
    meldung.innerHTML = esc(t) + (klein ? `<small>${esc(klein)}</small>` : ''); const [x, y] = ort || P.mitte || [innerWidth / 2, innerHeight / 2]; meldung.style.left = x + 'px'; meldung.style.top = y + 'px'; meldung.style.maxWidth = Math.min(innerWidth * .88, 720) + 'px';
    meldung.classList.add('an'); clearTimeout(P.mt); P.mt = setTimeout(() => meldung.classList.remove('an'), ms);
  };
  const zu = () => { clearTimeout(P.mt); meldung.classList.remove('an'); ende.classList.remove('an'); ende.innerHTML = ''; document.querySelectorAll('.pmenue,.decke').forEach(m => m.remove()); };
  // Menü: jeder Knopf mit data-menue="u|o"
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-menue]'); if (!b || !P.G) return; ton.knopf(); document.querySelectorAll('.pmenue').forEach(m => m.remove());
    const m = el('div', 'pmenue'), r = b.getBoundingClientRect(), extra = (cfg.menue ? cfg.menue(P.G) : []); m.innerHTML = extra.map((x, i) => `<button data-x="${i}">${x[0]}</button>`).join('') + '<button data-m="neu">Neue Partie</button><button data-m="sammlung">Zur Spielesammlung</button><button data-m="zu">Weiter spielen</button>';
    m.style.visibility = 'hidden'; document.body.appendChild(m); const o = b.dataset.menue === 'o';
    setTimeout(() => { const mr = m.getBoundingClientRect(), oben = r.top + r.height / 2 < innerHeight / 2, x = Math.max(6, Math.min(innerWidth - mr.width - 6, r.right - mr.width)); Object.assign(m.style, {left: x + 'px', top: (oben ? r.bottom + 8 : r.top - mr.height - 8) + 'px', transform: o ? 'rotate(180deg)' : '', visibility: ''}); }, 30);
    m.addEventListener('click', ev => { const x = ev.target.closest('button'); if (!x) return; ton.knopf(); m.remove(); if (x.dataset.x != null) extra[x.dataset.x][1](); else if (x.dataset.m === 'neu') P.zurAuswahl(); else if (x.dataset.m === 'sammlung') T.zurSammlung(); });
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-menue]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);
  // Sichtschutz: Gerät weitergeben, erst nach dem Antippen geht es weiter
  P.decke = (s, text, knopf = 'Ich bin bereit') => new Promise(r => {
    const d = el('div', 'decke' + (s.seite === 'o' ? ' oben' : ''), `<div>${Mh.pa(s)}<h2>${esc(s.name)}</h2><p>${esc(text)}</p><button class="brass">${esc(knopf)}</button></div>`); spiel.appendChild(d); requestAnimationFrame(() => d.classList.add('an'));
    d.querySelector('button').addEventListener('click', () => { ton.knopf(); d.classList.remove('an'); setTimeout(() => d.remove(), 260); r(); });
  });
  // Spielerleiste: aktive Person heller, text(s, i) = kleine Zeile, zahl(s, i) = grosse Zahl
  P.schild = (s, i, dran, klein, zahl) => `<div class="sp ${dran ? 'dran' : ''}" data-i="${i}">${Mh.pa(s)}<div class="nm"><b>${esc(s.name)}</b><small>${klein || ''}</small></div>${zahl != null ? `<div class="pkt">${zahl}</div>` : ''}</div>`;

  // ---------- Schluss ----------
  // V: [{s, punkte, text}] in Spielerreihenfolge; sieger: Liste der Spieler (leer = niemand); titel/unter Text oder Funktion je Seite
  P.schluss = ({V, sieger, titel, unter = '', wert, tief = false, verbergen = false, warte = 700, keineWertung = false, team = false}) => {
    const g = P.G; g.fertig = true; P.vergessen(); const L = V.slice().sort((a, b) => (sieger.includes(b.s) - sieger.includes(a.s)) || (tief ? a.punkte - b.punkte : b.punkte - a.punkte)), MP = V.filter(v => v.s.p && v.s.cpu == null); let diff = null, neu = false;
    if (!keineWertung) {
      if (V.length === 2 && V.every(v => v.s.p)) diff = T.verbuchen(cfg.id, {p: V[0].s.p}, {p: V[1].s.p}, sieger.length !== 1 ? .5 : sieger[0] === V[0].s ? 1 : 0);
      MP.forEach(v => { const p = T.profile.hol(v.s.p.id); if (!p) return; p.partien = p.partien || {}; p.siege = p.siege || {}; p.rekord = p.rekord || {};
        if (!diff) { p.partien[cfg.id] = (p.partien[cfg.id] || 0) + 1; if ((team || sieger.length === 1) && sieger.includes(v.s)) p.siege[cfg.id] = (p.siege[cfg.id] || 0) + 1; }
        const w = wert ? wert(v) : null; if (w != null) { const r = p.rekord[cfg.id]; if (r == null || (cfg.rekord === 'tief' ? w < r : w > r)) { p.rekord[cfg.id] = w; neu = true; } } p.zuletzt = Date.now(); T.profile.aendern(p); });
    }
    const T1 = titel || (sieger.length === 1 ? sieger[0].name + ' gewinnt!' : 'Unentschieden!');
    const haelfte = oben => `<div class="haelfte ${oben ? 'oben' : ''}"><h2>${esc(T1)}</h2>${unter || neu ? `<p>${esc(unter)}${neu ? (unter ? ' · ' : '') + 'neuer Rekord!' : ''}</p>` : ''}${verbergen ? '' : `<ol class="rang">${L.map(v => { const d = diff && diff[V.indexOf(v)]; return `<li>${Mh.pa(v.s)}<span>${esc(v.s.name)}<small>${v.text || ''}${d ? `${v.text ? ' · ' : ''}Elo ${d.neu} (${d.diff >= 0 ? '+' : ''}${d.diff})` : ''}</small></span><b>${v.zeigen != null ? v.zeigen : v.punkte}</b></li>`; }).join('')}</ol>`}<div class="acts"><button class="brass" data-e="neu">Nochmal</button><button class="ghost" data-e="wahl">Andere Partie</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
    ende.innerHTML = `<div class="karte">${g.duo ? haelfte(true) + '<div class="trenn"></div>' : ''}${haelfte(false)}</div>`; T.ecken(ende.querySelector('.karte'));
    setTimeout(() => { if (P.G !== g) return; clearTimeout(P.mt); meldung.classList.remove('an'); ende.classList.add('an'); if (sieger.some(s => s.cpu == null)) { ton.sieg(); T.funken(innerWidth / 2, innerHeight / 2, 60); } else ton.remis(); }, warte * TEMPO);
  };
  ende.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ton.knopf(); if (b.dataset.e === 'neu') P.starten(); else if (b.dataset.e === 'wahl') P.zurAuswahl(); else T.zurSammlung(); });
  P.zurAuswahl = () => { if (P.G && cfg.abbau) cfg.abbau(P.G); P.G = null; zu(); spiel.classList.remove('an'); start.hidden = false; startZeichnen(); requestAnimationFrame(() => start.classList.remove('weg')); };

  P.bereit = () => {
    start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART[cfg.id] || '' : ''; T.ecken(start.querySelector('.karte')); window.__partie = P; startZeichnen(); P.layout();
    let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { P.layout(); if (!P.G) startZeichnen(); }, 150); }); T.start(); window.__ready = true;
  };
  return P;
};
Object.assign(window.Partie, {sleep, mische, TEMPO, Q});
})();
