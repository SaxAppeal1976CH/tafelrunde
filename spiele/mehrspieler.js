// Gemeinsame Spielerliste für Spiele mit 1–6 Spielern: Mensch/Computer, Sitzplatz oben/unten am Tisch.
(function () {
'use strict';
const T = window.Tafel, {esc, ton} = T;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const istTisch = () => window.TafelSeite ? window.TafelSeite.tisch() : Math.min(innerWidth, innerHeight) >= 600;

// cfg: {spiel, E (mit E.spieler), merken, min, max, stufen:[{n,d}], farben?:[...], info(p)}
function spielerAus(cfg, e, i) {
  const liste = cfg.E.spieler, farbe = (cfg.farben || T.FARBEN)[i % (cfg.farben || T.FARBEN).length];
  if (e.typ === 'c') {
    const vorher = liste.filter((x, j) => j < i && x.typ === 'c' && x.stufe === e.stufe).length;
    return {cpu: e.stufe, p: null, name: cfg.stufen[e.stufe].n + (vorher ? ' ' + (vorher + 1) : ''), farbe, sitz: e.sitz, info: `Computer · Stufe ${e.stufe + 1}`};
  }
  const p = e.id && e.id !== 'gast' ? T.profile.hol(e.id) : null;
  if (p) return {cpu: null, p, name: cap(p.name), farbe: cfg.farben ? farbe : p.farbe, sitz: e.sitz, info: cfg.info ? cfg.info(p) : ''};
  const gaeste = liste.filter((x, j) => j < i && x.typ === 'm' && x.id === 'gast').length;
  return {cpu: null, p: null, name: e.id === 'gast' ? 'Gast' + (gaeste ? ' ' + (gaeste + 1) : '') : `Spieler ${i + 1}`,
    farbe, sitz: e.sitz, info: e.id ? 'Gast' : '', leer: !e.id};
}
const pa = (sp, cls = '') => `<i class="pa ${sp.cpu != null ? 'cpu' : ''} ${cls}" style="--f:${sp.farbe}">${sp.cpu != null ? '' : esc((sp.name[0] || '?').toUpperCase())}</i>`;

// Ist die Runde voll, tauscht «+ Spieler» den letzten Computer aus und «+ Computer» den letzten von mehreren Menschen
function tauschPlatz(cfg, art) {
  const S = cfg.E.spieler, i = S.map(x => x.typ).lastIndexOf(art === 'c' ? 'm' : 'c');
  return art === 'c' && (!cfg.stufen || S.filter(x => x.typ === 'm').length < 2) ? -1 : i;
}

// ---------- Zweier-Tisch: jeder wählt seinen Namen auf seiner Seite ----------
const TS = window.TafelSeite || {}, hochDuo = () => !!(TS.geteilt && TS.geteilt());
const menschen = cfg => cfg.E.spieler.filter(e => e.typ === 'm');
const geteilt = cfg => hochDuo() && cfg.max > 1 && menschen(cfg).length > 1;
// Namen der beiden Plätze übernehmen (je der erste Mensch unten und oben)
function plaetzeLesen(cfg) { ['u', 'o'].forEach(s => { const e = menschen(cfg).find(x => x.sitz === s), id = TS.platz(s); if (e) e.id = id && (id === 'gast' || T.profile.hol(id)) ? id : null; }); }
function vorbereiten(cfg) {
  if (cfg._vorbereitet) return; cfg._vorbereitet = true;
  const E = cfg.E, kopie = () => E.spieler.map(e => Object.assign({}, e));
  if (!hochDuo() || cfg.max < 2) { if (E.solo) { E.spieler = E.solo; delete E.solo; cfg.merken(); } return; }
  // zu zweit geöffnet: zwei Menschen, einer unten, einer oben; die Auswahl von «eine Person» bleibt aufgehoben
  if (!E.solo) E.solo = kopie();
  if (menschen(cfg).length < 2) E.spieler = [{typ: 'm', id: null, sitz: 'u'}, {typ: 'm', id: null, sitz: 'o'}];
  const M = menschen(cfg); if (M.every(e => e.sitz === M[0].sitz)) M.forEach((e, i) => { e.sitz = i % 2 ? 'o' : 'u'; });
  if (!TS.platz('u') && !TS.platz('o')) ['u', 'o'].forEach(s => { const e = M.find(x => x.sitz === s); if (e && e.id) TS.platzSetzen(s, e.id); });
  plaetzeLesen(cfg); cfg.merken();
  addEventListener('tischgewendet', () => { plaetzeLesen(cfg); cfg.merken(); if (cfg._neu) cfg._neu(); });
}

function zeichnen(cfg, box, neuZeichnen) {
  vorbereiten(cfg); cfg._neu = neuZeichnen || cfg._neu || (() => zeichnen(cfg, box));
  if (cfg.max > 1 && TS.geteilt) T.startTeilen(() => geteilt(cfg));
  const halb = geteilt(cfg), tisch = istTisch() && !(halb && cfg.E.spieler.length === 2), E = cfg.E, viele = E.spieler.length > (cfg.min || 1);
  const zeilen = E.spieler.map((e, i) => {
    const sp = spielerAus(cfg, e, i);
    const knopf = sp.leer ? '<span>Spieler wählen</span>' : `${(cfg.pa || pa)(sp)}<b>${esc(sp.name)}</b>`;
    const info = sp.cpu != null ? `Stufe ${sp.cpu + 1} von ${cfg.stufen.length} · ${cfg.stufen[sp.cpu].d} · antippen = wechseln` : sp.info;
    return `<div class="zeile" data-nr="${i}" style="--i:${i}"><span class="nr" style="--f:${sp.farbe}">${i + 1}</span><div class="mitte"><button class="wer2 ${sp.leer ? '' : 'voll'}" data-i="${i}">${knopf}</button><small>${esc(info || '')}</small></div>` +
      (tisch ? `<button class="sitz ${e.sitz}" data-i="${i}" aria-label="Platz am Tisch"><svg viewBox="0 0 24 24"><path d="M12 4v15M6 13l6 6 6-6"/></svg><span>${e.sitz === 'o' ? 'oben' : 'unten'}</span></button>` : '') +
      (viele || e.typ === 'c' ? `<button class="weg" data-i="${i}" aria-label="${viele ? 'entfernen' : 'Computer weg, Spieler wählen'}">×</button>` : '') + '</div>';
  });
  box.querySelector('.karte:not(.gegen) .liste').innerHTML = zeilen.filter((z, i) => !halb || E.spieler[i].sitz !== 'o').join('');
  const go = box.querySelector('.karte.gegen .liste'); if (go) go.innerHTML = halb ? zeilen.filter((z, i) => E.spieler[i].sitz === 'o').join('') : '';
  const voll = E.spieler.length >= cfg.max;
  box.querySelectorAll('.dazu button').forEach(b => { b.disabled = (voll && tauschPlatz(cfg, b.dataset.dazu) < 0) || (b.dataset.dazu === 'c' && !cfg.stufen); b.hidden = b.dataset.dazu === 'c' && !cfg.stufen; });
}

// Zusatztext je Spielerzeile: fn(small-Element, Spielernummer) – unabhängig davon, auf welcher Karte die Zeile liegt
function infos(box, fn) { box.querySelectorAll('.liste .zeile[data-nr]').forEach(z => fn(z.querySelector('small'), +z.dataset.nr)); }

// Klick in der Startkarte behandeln; true = erledigt
async function klick(cfg, b, neuZeichnen) {
  const E = cfg.E, i = b.dataset.i != null ? +b.dataset.i : -1;
  if (b.dataset.dazu) {
    ton.knopf();
    if (E.spieler.length >= cfg.max) {
      const t = tauschPlatz(cfg, b.dataset.dazu); if (t < 0) return true;
      if (b.dataset.dazu === 'c') { E.spieler[t] = {typ: 'c', stufe: Math.min(1, cfg.stufen.length - 1), sitz: E.spieler[t].sitz}; cfg.merken(); neuZeichnen(); return true; }
      return menschStattComputer(cfg, t, neuZeichnen);
    }
    const o = E.spieler.filter(x => x.sitz === 'o').length, sitz = o * 2 < E.spieler.length ? 'o' : 'u';
    E.spieler.push(b.dataset.dazu === 'c' ? {typ: 'c', stufe: 1, sitz} : {typ: 'm', id: null, sitz});
    cfg.merken(); neuZeichnen(); return true;
  }
  if (b.classList.contains('weg') && E.spieler.length <= (cfg.min || 1)) { ton.wisch(); return menschStattComputer(cfg, i, neuZeichnen); }
  if (b.classList.contains('weg')) { ton.wisch(); E.spieler.splice(i, 1); cfg.merken(); neuZeichnen(); return true; }
  if (b.classList.contains('sitz')) { ton.knopf(); E.spieler[i].sitz = E.spieler[i].sitz === 'o' ? 'u' : 'o'; cfg.merken(); neuZeichnen(); return true; }
  if (b.classList.contains('wer2')) {
    const sp = E.spieler[i];
    ton.knopf();
    if (sp.typ === 'c') { sp.stufe = (sp.stufe + 1) % cfg.stufen.length; cfg.merken(); neuZeichnen(); return true; }
    return werSpielt(cfg, i, neuZeichnen);
  }
  return false;
}
async function werSpielt(cfg, i, neuZeichnen) {
  const S = cfg.E.spieler, sp = S[i], ausser = S.filter((x, j) => j !== i && x.typ === 'm' && x.id && x.id !== 'gast').map(x => x.id);
  const r = await T.spielerWahl({titel: 'Wer spielt?', rot: istTisch() && sp.sitz === 'o' ? 180 : 0, spiel: cfg.spiel, ausser, info: cfg.info, haelfte: geteilt(cfg) ? sp.sitz : null});
  if (r) {
    sp.id = r.gast ? 'gast' : r.id;
    if (hochDuo() && menschen(cfg).find(x => x.sitz === sp.sitz) === sp) TS.platzSetzen(sp.sitz, sp.id);
    cfg.merken(); neuZeichnen();
  }
  return true;
}
// Computer weg: Der Platz wird frei für einen Menschen, und die Spielerwahl geht gleich auf
function menschStattComputer(cfg, i, neuZeichnen) { cfg.E.spieler[i] = {typ: 'm', id: null, sitz: cfg.E.spieler[i].sitz}; cfg.merken(); neuZeichnen(); return werSpielt(cfg, i, neuZeichnen); }
// Spielerliste für die Partie (leere Menschen werden Gäste)
function spielerListe(cfg) { return cfg.E.spieler.map((e, i) => Object.assign(spielerAus(cfg, e.typ === 'm' && !e.id ? Object.assign({}, e, {id: 'gast'}) : e, i), {i})); }

window.Mehr = {spielerAus, infos, zeichnen, klick, spielerListe, pa, istTisch, cap};
})();
