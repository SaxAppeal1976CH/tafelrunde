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

function zeichnen(cfg, box) {
  const tisch = istTisch(), E = cfg.E, viele = E.spieler.length > (cfg.min || 1);
  box.querySelector('.liste').innerHTML = E.spieler.map((e, i) => {
    const sp = spielerAus(cfg, e, i);
    const knopf = sp.leer ? '<span>Spieler wählen</span>' : `${pa(sp)}<b>${esc(sp.name)}</b>`;
    const info = sp.cpu != null ? `Stufe ${sp.cpu + 1} von ${cfg.stufen.length} · ${cfg.stufen[sp.cpu].d} · antippen = wechseln` : sp.info;
    return `<div class="zeile" style="--i:${i}"><span class="nr" style="--f:${sp.farbe}">${i + 1}</span><div class="mitte"><button class="wer2 ${sp.leer ? '' : 'voll'}" data-i="${i}">${knopf}</button><small>${esc(info || '')}</small></div>` +
      (tisch ? `<button class="sitz ${e.sitz}" data-i="${i}" aria-label="Platz am Tisch"><svg viewBox="0 0 24 24"><path d="M12 4v15M6 13l6 6 6-6"/></svg><span>${e.sitz === 'o' ? 'oben' : 'unten'}</span></button>` : '') +
      (viele ? `<button class="weg" data-i="${i}" aria-label="entfernen">×</button>` : '') + '</div>';
  }).join('');
  box.querySelectorAll('.dazu button').forEach(b => { b.disabled = E.spieler.length >= cfg.max || (b.dataset.dazu === 'c' && !cfg.stufen); b.hidden = b.dataset.dazu === 'c' && !cfg.stufen; });
}

// Klick in der Startkarte behandeln; true = erledigt
async function klick(cfg, b, neuZeichnen) {
  const E = cfg.E, i = b.dataset.i != null ? +b.dataset.i : -1;
  if (b.dataset.dazu) {
    if (E.spieler.length >= cfg.max) return true;
    ton.knopf();
    const sitz = E.spieler.length % 2 ? 'o' : 'u';
    E.spieler.push(b.dataset.dazu === 'c' ? {typ: 'c', stufe: 1, sitz} : {typ: 'm', id: null, sitz});
    cfg.merken(); neuZeichnen(); return true;
  }
  if (b.classList.contains('weg')) { ton.wisch(); E.spieler.splice(i, 1); cfg.merken(); neuZeichnen(); return true; }
  if (b.classList.contains('sitz')) { ton.knopf(); E.spieler[i].sitz = E.spieler[i].sitz === 'o' ? 'u' : 'o'; cfg.merken(); neuZeichnen(); return true; }
  if (b.classList.contains('wer2')) {
    const sp = E.spieler[i];
    ton.knopf();
    if (sp.typ === 'c') { sp.stufe = (sp.stufe + 1) % cfg.stufen.length; cfg.merken(); neuZeichnen(); return true; }
    const ausser = E.spieler.filter((x, j) => j !== i && x.typ === 'm' && x.id && x.id !== 'gast').map(x => x.id);
    const r = await T.spielerWahl({titel: 'Wer spielt?', rot: istTisch() && sp.sitz === 'o' ? 180 : 0, spiel: cfg.spiel, ausser, info: cfg.info});
    if (!r) return true;
    sp.id = r.gast ? 'gast' : r.id; cfg.merken(); neuZeichnen(); return true;
  }
  return false;
}
// Spielerliste für die Partie (leere Menschen werden Gäste)
function spielerListe(cfg) { return cfg.E.spieler.map((e, i) => Object.assign(spielerAus(cfg, e.typ === 'm' && !e.id ? Object.assign({}, e, {id: 'gast'}) : e, i), {i})); }

window.Mehr = {spielerAus, zeichnen, klick, spielerListe, pa, istTisch, cap};
})();
