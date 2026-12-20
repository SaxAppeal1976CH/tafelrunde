// Bausteine der Zukunft-Spiele: Startkarte mit Modus, Plätzen und Optionen, Menü ⋯, Schlusskarte, Rekorde und Duelle.
(function () {
'use strict';
const T = window.Tafel, {$, el, esc, ton} = T;
const TS = window.TafelSeite || {solo: false, seite: 0, tisch: () => Math.min(innerWidth, innerHeight) >= 600};
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const FARBEN = ['#3ee6ff', '#ff5fd2', '#ffd25f', '#5fff9e'];
// zwei Spieler gegenüber (oben/unten) nur am Tisch im Zwei-Personen-Modus, sonst nebeneinander
const gegenueber = () => TS.tisch();

// ---------- Startkarte ----------
// cfg: {id, titel, sub, icon (SVG-Inhalt 0 0 100 100), modi:[{v,n,d,sitze,cpu}], optionen:[{k,n,w:[{v,n,d}], wenn?(E)}], info(E), wert(p) → Text, los(E, spieler)}
function startkarte(cfg) {
  const K = 'tafelrunde.' + cfg.id + '.wahl';
  const E = Object.assign({modus: cfg.modi ? cfg.modi[0].v : '1', sitze: [], opt: {}}, T.store.get(K, {}));
  for (const o of cfg.optionen || []) if (!o.w.some(x => x.v === E.opt[o.k])) E.opt[o.k] = o.w[o.std || 0].v;
  if (cfg.modi && !cfg.modi.some(m => m.v === E.modus)) E.modus = cfg.modi[0].v;
  const merken = () => T.store.set(K, E);
  const modus = () => (cfg.modi || [{v: '1', sitze: 1}]).find(m => m.v === E.modus);
  const karte = $('#start .karte'), hochDuo = () => !!(TS.geteilt && TS.geteilt());
  const gegen = el('div', 'karte gegen'); $('#start').prepend(gegen);
  // Zweier-Tisch: gleich zu zweit, jeder wählt seinen Namen auf seiner Seite
  const halb = () => hochDuo() && modus().sitze === 2 && !modus().cpu;
  const plaetzeLesen = () => ['u', 'o'].forEach((s, i) => { const id = TS.platz(s); E.sitze[i] = {id: id && (id === 'gast' || T.profile.hol(id)) ? id : null}; });
  const zu2 = (cfg.modi || []).find(m => m.sitze === 2 && !m.cpu);
  if (hochDuo() && zu2) {
    if (!E.solo) E.solo = E.modus;
    const jetzt = modus(); if (jetzt.sitze !== 2 || jetzt.cpu) E.modus = zu2.v;
    if (!TS.platz('u') && !TS.platz('o')) ['u', 'o'].forEach((s, i) => { if (E.sitze[i] && E.sitze[i].id) TS.platzSetzen(s, E.sitze[i].id); });
    plaetzeLesen(); merken();
    addEventListener('tischgewendet', () => { plaetzeLesen(); merken(); zeichnen(); });
  } else if (!hochDuo() && E.solo) { if (cfg.modi && cfg.modi.some(m => m.v === E.solo)) E.modus = E.solo; delete E.solo; merken(); }
  const sitzAus = i => {
    const m = modus(), s = E.sitze[i] || {}, farbe = FARBEN[i % FARBEN.length];
    if (m.cpu && i === m.sitze - 1) return {cpu: E.opt.stufe != null ? +E.opt.stufe : 1, p: null, name: 'Computer', farbe, oben: false};
    const p = s.id && s.id !== 'gast' ? T.profile.hol(s.id) : null;
    return {cpu: null, p, name: p ? cap(p.name) : s.id === 'gast' ? 'Gast' + (i ? ' ' + (i + 1) : '') : 'Spieler ' + (i + 1), farbe: p ? p.farbe : farbe, leer: !s.id};
  };
  const zeichnen = () => {
    const m = modus(), n = m.sitze || 1, zweit = halb(), gg = gegenueber() && n === 2 && !zweit;
    const sitze = [];
    let h = `<div class="nkopf"><svg viewBox="0 0 100 100" aria-hidden="true" class="nicon">${cfg.icon || ''}</svg><div><h1>${esc(cfg.titel)}</h1><p>${esc(cfg.sub || 'Neues Spiel')}</p></div></div>`;
    if (cfg.modi && cfg.modi.length > 1) h += `<div class="nblock"><span>Modus</span><div class="chips">${cfg.modi.map(x => `<button class="chip${x.v === E.modus ? ' an' : ''}" data-modus="${x.v}">${esc(x.n)}${x.d ? `<small>${esc(x.d)}</small>` : ''}</button>`).join('')}</div></div>`;
    h += `<div class="nblock"><span>${n > 1 ? 'Spieler' : 'Wer spielt?'}</span><div class="sitze">`;
    for (let i = 0; i < n; i++) {
      const sp = sitzAus(i), info = sp.cpu != null ? 'Computer' : sp.p ? (cfg.wert ? cfg.wert(sp.p) : '') : sp.leer ? 'antippen: Name wählen' : 'ohne Wertung';
      sitze[i] = `<button class="sitz${sp.leer ? ' leer' : ''}" data-sitz="${i}"${sp.cpu != null ? ' disabled' : ''}><i style="--f:${sp.farbe}">${sp.cpu != null ? '⚙' : sp.leer ? '+' : esc(sp.name[0])}</i><span><b>${esc(sp.leer ? 'Spieler wählen' : sp.name)}</b><small>${esc(info)}</small></span>${gg ? `<em>${i ? 'oben' : 'unten'}</em>` : ''}</button>`;
    }
    h += (zweit ? sitze[0] : sitze.join('')) + '</div></div>';
    $('#start').classList.toggle('geteilt', zweit);
    gegen.innerHTML = zweit ? `<div class="nkopf"><div><h1>${esc(cfg.titel)}</h1><p>Dein Platz</p></div></div><div class="nblock"><div class="sitze">${sitze[1]}</div></div><div class="acts"><button class="brass" data-a="los">Los geht’s</button></div>` : '';
    delete gegen.dataset.rg;
    for (const o of cfg.optionen || []) {
      if (o.wenn && !o.wenn(E)) continue;
      h += `<div class="nblock"><span>${esc(o.n)}</span><div class="chips">${o.w.map(x => `<button class="chip${String(x.v) === String(E.opt[o.k]) ? ' an' : ''}" data-k="${o.k}" data-v="${x.v}">${esc(x.n)}${x.d ? `<small>${esc(x.d)}</small>` : ''}</button>`).join('')}</div></div>`;
    }
    const info = cfg.info ? cfg.info(E) : '';
    if (info) h += `<div class="ninfo">${info}</div>`;
    h += '<div class="acts"><button class="ghost" data-a="sammlung">Zur Sammlung</button><button class="brass" data-a="los">Los geht’s</button></div>';
    const dr = karte.querySelector(".drehen");
    karte.innerHTML = h;
    if (dr) karte.appendChild(dr);
    delete karte.dataset.rg; // Spielregeln-Knopf neu einsetzen
  };
  const klick = async e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('rg-start')) return;
    if (b.dataset.modus) { ton.knopf(); E.modus = b.dataset.modus; merken(); zeichnen(); return; }
    if (b.dataset.k) { ton.knopf(); const o = cfg.optionen.find(x => x.k === b.dataset.k), w = o.w.find(x => String(x.v) === b.dataset.v); E.opt[o.k] = w.v; merken(); zeichnen(); return; }
    if (b.dataset.sitz != null) {
      ton.knopf();
      const i = +b.dataset.sitz, ausser = E.sitze.filter((s, j) => j !== i && s && s.id && s.id !== 'gast').map(s => s.id);
      const rot = gegenueber() && modus().sitze === 2 && i === 1 ? 180 : 0;
      const r = await T.spielerWahl({titel: 'Wer spielt?', rot, spiel: cfg.id, ausser, info: cfg.wert ? p => cfg.wert(p) : null, haelfte: halb() ? (i ? 'o' : 'u') : null});
      if (!r) return;
      E.sitze[i] = {id: r.gast ? 'gast' : r.id}; if (halb()) TS.platzSetzen(i ? 'o' : 'u', E.sitze[i].id); merken(); zeichnen(); return;
    }
    if (b.dataset.a === 'sammlung') { ton.knopf(); T.zurSammlung(); return; }
    if (b.dataset.a === 'los') {
      ton.knopf();
      const m = modus(), n = m.sitze || 1, gg = gegenueber() && n === 2;
      const spieler = Array.from({length: n}, (_, i) => Object.assign(sitzAus(i), {i, oben: gg && i === 1}));
      spieler.forEach(sp => { if (sp.leer) sp.name = n > 1 ? 'Spieler ' + (sp.i + 1) : 'Gast'; });
      $('#start').classList.add('weg');
      cfg.los(E, spieler);
    }
  };
  karte.addEventListener('click', klick); gegen.addEventListener('click', klick);
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(zeichnen, 160); });
  zeichnen();
  return {E, zeichnen, zeigen: () => { zeichnen(); $('#start').classList.remove('weg'); }};
}

// ---------- Menü ⋯ (Spielregeln kommt automatisch dazu) ----------
function menue(anker, eintraege, rot = 0) {
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue');
  const alle = eintraege.concat([{n: T.tonAn() ? 'Ton aus' : 'Ton an', ton: true}, {n: 'Zur Sammlung', f: () => T.zurSammlung()}, {n: 'Weiter spielen', f: () => {}}]);
  m.innerHTML = alle.map((x, i) => `<button data-i="${i}">${esc(x.n)}</button>`).join('');
  document.body.appendChild(m);
  const r = anker.getBoundingClientRect(), mr = m.getBoundingClientRect();
  let left = Math.min(innerWidth - mr.width - 8, Math.max(8, r.left + r.width / 2 - mr.width / 2));
  let top = rot ? r.bottom + 10 : r.top - mr.height - 10;
  if (!rot && top < 8) top = r.bottom + 10;
  if (rot && top + mr.height > innerHeight - 8) top = r.top - mr.height - 10;
  Object.assign(m.style, {left: left + 'px', top: Math.max(8, top) + 'px', transform: rot ? 'rotate(180deg)' : ''});
  m.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-i]'); if (!b) return;
    ton.knopf(); const x = alle[+b.dataset.i];
    if (x.ton) { T.tonAn(!T.tonAn()); b.textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; return; }
    m.remove(); x.f();
  });
  setTimeout(() => {
    const zu = ev => { if (!m.contains(ev.target)) { m.remove(); removeEventListener('pointerdown', zu, true); } };
    addEventListener('pointerdown', zu, true);
  }, 0);
  return m;
}

// ---------- Schlusskarte ----------
// {titel, text, zeilen:[{name, wert, neu, farbe}], doppelt: true = je eine Karte für unten und oben}
function ende({titel, text = '', zeilen = [], doppelt = false, nochmal, neu, nochmalText = 'Nochmal', neuText = 'Neue Wahl'}) {
  const o = el('div', 'nende');
  const karte = rot => `<div class="karte2"${rot ? ' style="transform:rotate(180deg)"' : ''}><h2>${esc(titel)}</h2>${text ? `<p>${text}</p>` : ''}` +
    (zeilen.length ? '<table>' + zeilen.map(z => `<tr><td><span style="color:${z.farbe || '#e6f2ff'}">●</span> ${esc(z.name)}${z.neu ? '<span class="neu">REKORD</span>' : ''}</td><td class="w">${esc(z.wert)}</td></tr>`).join('') + '</table>' : '') +
    `<div class="acts"><button class="ghost" data-e="sammlung">Zur Sammlung</button><button class="ghost" data-e="neu">${esc(neuText)}</button><button class="brass" data-e="nochmal">${esc(nochmalText)}</button></div></div>`;
  o.innerHTML = doppelt ? `<div style="display:grid;grid-template-rows:1fr 1fr;height:100%;width:100%;place-items:center">${karte(true)}${karte(false)}</div>` : karte(false);
  document.body.appendChild(o);
  requestAnimationFrame(() => o.classList.add('on'));
  o.addEventListener('click', e => {
    const b = e.target.closest('button[data-e]'); if (!b) return;
    ton.knopf(); o.classList.remove('on'); setTimeout(() => o.remove(), 350);
    if (b.dataset.e === 'sammlung') T.zurSammlung();
    else if (b.dataset.e === 'neu') neu && neu();
    else nochmal && nochmal();
  });
  return o;
}

// ---------- Wertung ----------
// Rekord eines Spielers: hoch = mehr ist besser (Punkte), sonst weniger (Sekunden, Züge). Rückgabe true = neuer Rekord.
function rekord(spiel, sp, wert, hoch = true) {
  if (!sp || !sp.p) return false;
  const p = T.profile.hol(sp.p.id); if (!p) return false;
  p.rekord = p.rekord || {}; p.partien = p.partien || {};
  const alt = p.rekord[spiel], neu = alt == null || (hoch ? wert > alt : wert < alt);
  if (neu) p.rekord[spiel] = wert;
  p.partien[spiel] = (p.partien[spiel] || 0) + 1; p.zuletzt = Date.now();
  T.profile.aendern(p);
  return neu && alt != null ? true : neu;
}
// gelöstes Rätsel zählen (für die Rangliste)
function geloest(spiel, sp) {
  if (!sp || !sp.p) return;
  const p = T.profile.hol(sp.p.id); if (!p) return;
  p.siege = p.siege || {}; p.siege[spiel] = (p.siege[spiel] || 0) + 1; T.profile.aendern(p);
}
// Duell: score aus Sicht von a (1 Sieg, .5 unentschieden, 0 verloren). Computer zählt mit fester Stärke.
function duell(spiel, a, b, score) {
  const cpuElo = s => s.cpu != null ? 900 + s.cpu * 300 : null;
  if (!a.p && !b.p) return [null, null];
  return T.verbuchen(spiel, {p: a.p, cpuElo: cpuElo(a)}, {p: b.p, cpuElo: cpuElo(b)}, score);
}
const zeit = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const ICON = {
  menue: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
  neu: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.7"/><path d="M4 3.5v5.2h5.2"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>',
  zurueck: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  kreuz: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  fahne: '<svg viewBox="0 0 24 24"><path d="M6 21.5V3.5"/><path d="M6 4.5h12l-3.2 4.2L18 13H6"/></svg>',
  tipp: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.7h6c0-.7.3-1.3.8-1.7A6.5 6.5 0 0 0 12 2.5z"/></svg>'
};
const knopf = (a, icon, label) => `<button class="nknopf" data-a="${a}" aria-label="${esc(label)}">${ICON[icon] || icon}</button>`;

// ---------- Bedienleiste der Rätsel: unten, am Tisch zu zweit auch oben (gedreht) ----------
// cfg: {links:[{a, icon, n}], werte:[{k, n}], rechts:[...]}, klick(a, rot, knopfElement)
function hud(cfg, klick) {
  const zwei = gegenueber();
  const html = () => '<div class="hgr">' + (cfg.links || []).map(b => knopf(b.a, b.icon, b.n)).join('') + '</div>' +
    '<div class="hwerte">' + (cfg.werte || []).map(w => `<div class="hwert" data-k="${w.k}"><small>${esc(w.n)}</small><b>–</b></div>`).join('') + '</div>' +
    '<div class="hgr">' + (cfg.rechts || []).map(b => knopf(b.a, b.icon, b.n)).join('') + '</div>';
  const els = [document.getElementById('hud'), document.getElementById('hud2')];
  els.forEach((e, i) => {
    if (!e) return;
    e.innerHTML = i && !zwei ? '' : html();
    e.classList.toggle('an', !i || zwei);
    e.onclick = ev => { const b = ev.target.closest('button[data-a]'); if (b) { ton.knopf(); klick(b.dataset.a, i ? 180 : 0, b); } };
  });
  document.body.classList.toggle('zweiseitig', zwei);
  return {set(k, v) { document.querySelectorAll(`.nhud .hwert[data-k="${k}"] b`).forEach(b => { b.textContent = v; }); }};
}

// Flächen für 1 oder 2 Spieler: gegenüber (Spieler 2 oben, gedreht) oder nebeneinander
function felder(n, gg = gegenueber()) {
  const W = innerWidth, H = innerHeight;
  if (n === 1) return [{x: 0, y: 0, w: W, h: H, rot: 0}];
  if (gg) return [{x: 0, y: H / 2, w: W, h: H / 2, rot: 0}, {x: 0, y: 0, w: W, h: H / 2, rot: 180}];
  if (W >= H) return [{x: 0, y: 0, w: W / 2, h: H, rot: 0}, {x: W / 2, y: 0, w: W / 2, h: H, rot: 0}];
  return [{x: 0, y: H / 2, w: W, h: H / 2, rot: 0}, {x: 0, y: 0, w: W, h: H / 2, rot: 0}];
}
// Fingerpunkt in Koordinaten einer (evtl. gedrehten) Fläche
function lokal(e, elm, rot) {
  const r = elm.getBoundingClientRect();
  return rot ? [r.right - e.clientX, r.bottom - e.clientY] : [e.clientX - r.left, e.clientY - r.top];
}
// Kopfzeile eines Spielerfelds: Name, Werte, Menü
function kopf(sp, werte, extra = []) {
  return `<div class="pkopf"><div class="pname"><i style="--f:${sp.farbe}"></i><b>${esc(sp.name)}</b></div>` +
    werte.map(w => `<div class="hwert" data-k="${w.k}"><small>${esc(w.n)}</small><b>–</b></div>`).join('') + extra.map(b => knopf(b.a, b.icon, b.n)).join('') + knopf('menue', 'menue', 'Menü') + '</div>';
}
function banner(t, ziel = document.body, dauer = 1.1) {
  let b = ziel.querySelector(':scope > .nbanner'); if (!b) { b = el('div', 'nbanner'); ziel.appendChild(b); }
  if (ziel === document.body) b.innerHTML = T.doppelt(esc(t)); else b.textContent = t;
  b.classList.remove('an'); void b.offsetWidth; b.classList.add('an');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('an'), dauer * 1000);
}
const pausiert = () => document.hidden || !!document.querySelector('.pmenue, .rg, .ovl.on, .nende');

window.Neon = {startkarte, menue, ende, rekord, geloest, duell, gegenueber, zeit, ICON, knopf, FARBEN, cap, hud, felder, lokal, kopf, banner, pausiert};
})();
