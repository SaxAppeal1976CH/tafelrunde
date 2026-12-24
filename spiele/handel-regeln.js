// Säumerpfade, Regeln: eigenes Handelsspiel über die Alpenpässe. Orte, Wege, Märkte, Aufträge, Ereignisse, Computer-Händler.
(function () {
'use strict';
const WAREN = {kaese: {n: 'Käse', w: 10}, salz: {n: 'Salz', w: 12}, reis: {n: 'Reis', w: 12}, wein: {n: 'Wein', w: 14}, kristall: {n: 'Kristall', w: 24}, seide: {n: 'Seide', w: 30}}, WL = Object.keys(WAREN);
// Ort: Lage auf der Karte (1200 × 1000), a = Angebot, n = Nachfrage mit Faktor zum Grundpreis
const ORTE = {
  bern: {n: 'Bern', x: 150, y: 235, a: ['kaese'], nf: {wein: 1.75, reis: 1.7, seide: 1.7}}, luzern: {n: 'Luzern', x: 440, y: 160, a: ['kaese'], nf: {wein: 1.6, reis: 1.7, kristall: 1.4}}, zuerich: {n: 'Zürich', x: 690, y: 85, a: ['salz'], nf: {seide: 1.65, wein: 1.7, kristall: 1.5}},
  altdorf: {n: 'Altdorf', x: 600, y: 295, a: ['kaese'], nf: {salz: 1.4, reis: 1.55}}, andermatt: {n: 'Andermatt', x: 575, y: 435, a: ['kristall'], nf: {salz: 1.5, wein: 1.5}}, airolo: {n: 'Airolo', x: 625, y: 565, a: ['kaese'], nf: {salz: 1.55, reis: 1.35}},
  bellinzona: {n: 'Bellinzona', x: 760, y: 700, a: ['wein'], nf: {kaese: 1.5, salz: 1.6}}, como: {n: 'Como', x: 890, y: 835, a: ['seide'], nf: {kaese: 1.6, kristall: 1.5}}, mailand: {n: 'Mailand', x: 700, y: 925, a: ['reis', 'seide'], nf: {kaese: 1.75, salz: 1.75, kristall: 1.65}},
  chur: {n: 'Chur', x: 1010, y: 270, a: ['salz'], nf: {wein: 1.6, reis: 1.65, seide: 1.45}}, spluegen: {n: 'Splügen', x: 920, y: 440, a: ['kristall'], nf: {wein: 1.45, reis: 1.5}}, chiavenna: {n: 'Chiavenna', x: 1045, y: 600, a: ['wein'], nf: {kaese: 1.55, salz: 1.45}},
  brig: {n: 'Brig', x: 290, y: 560, a: ['wein'], nf: {salz: 1.65, reis: 1.5, seide: 1.5}}, domo: {n: 'Domodossola', x: 410, y: 730, a: ['reis'], nf: {kaese: 1.55, salz: 1.55, kristall: 1.4}}
}, OL = Object.keys(ORTE);
// Weg: Tage; pass = kann verschneit oder gesperrt sein
const WEGE = [['bern', 'luzern', 2], ['bern', 'brig', 3, 'Lötschenpass'], ['luzern', 'zuerich', 1], ['luzern', 'altdorf', 1], ['zuerich', 'chur', 2], ['altdorf', 'andermatt', 1], ['andermatt', 'airolo', 1, 'Gotthard'], ['andermatt', 'brig', 2, 'Furka'], ['andermatt', 'chur', 2, 'Oberalp'],
  ['airolo', 'bellinzona', 1], ['bellinzona', 'como', 1], ['como', 'mailand', 1], ['chur', 'spluegen', 1], ['spluegen', 'chiavenna', 1, 'Splügenpass'], ['spluegen', 'bellinzona', 2, 'San Bernardino'], ['chiavenna', 'como', 1], ['brig', 'domo', 1, 'Simplon'], ['domo', 'mailand', 2], ['domo', 'bellinzona', 2]].map(([a, b, t, pass], i) => ({i, a, b, t, pass: pass || null}));
const TAGE = 3, LASTEN = 4, MAX_LASTEN = 10, KONTOR = 60, KONTOR_WERT = 40, MAX_KONTOR = 3, START = 60, ESEL = l => 40 + (l - LASTEN) * 10;
const r = a => a[Math.floor(Math.random() * a.length)], summe = o => Object.values(o).reduce((x, y) => x + y, 0), klon = z => JSON.parse(JSON.stringify(z));

function neu(n, runden) {
  const markt = {}; OL.forEach(o => { markt[o] = {}; ORTE[o].a.forEach(g => { markt[o][g] = {s: 0, f: .6 * (.92 + Math.random() * .16)}; }); Object.entries(ORTE[o].nf).forEach(([g, f]) => { markt[o][g] = {s: 0, f: f * (.9 + Math.random() * .2)}; }); });
  const orte = ['andermatt', 'bellinzona', 'chur', 'luzern', 'domo'].sort(() => Math.random() - .5);
  const Z = {runde: 1, runden, erster: 0, dran: 0, markt, weg: WEGE.map(() => 0), auftraege: [], ereignis: null, kontor: {}, S: Array.from({length: n}, (_, i) => ({ort: orte[i], geld: START, ware: {}, platz: LASTEN, tage: TAGE, erledigt: 0, gebuehr: 0}))}; while (Z.auftraege.length < 3) auftragNeu(Z); return Z;
}
const bietet = (o, g) => ORTE[o].a.includes(g), will = (o, g) => ORTE[o].nf[g] != null;
// Preis der nächsten Last; d = wie viele davor schon gekauft oder verkauft gedacht sind
function kaufpreis(Z, o, g, i, d = 0) { const m = Z.markt[o][g]; return Math.max(2, Math.round(WAREN[g].w * m.f * (1 + .1 * (m.s + d)) * (Z.kontor[o] === i ? .85 : 1))); }
function verkaufspreis(Z, o, g, i, d = 0) { const m = Z.markt[o][g]; return Math.max(2, Math.round(WAREN[g].w * m.f * (1 - .09 * Math.min(8, m.s + d)) * (Z.kontor[o] === i ? 1.15 : 1))); }
const geladen = s => summe(s.ware), wegTage = (Z, w) => w.t + Z.weg[w.i];
// Kürzeste Reise von einem Ort zu allen anderen: {ort: {t, p: [orte]}}
function reisen(Z, von) { const D = {[von]: {t: 0, p: []}}, offen = new Set(OL); while (offen.size) { let o = null; offen.forEach(q => { if (D[q] && (o == null || D[q].t < D[o].t)) o = q; }); if (o == null) break; offen.delete(o); WEGE.forEach(w => { const z = w.a === o ? w.b : w.b === o ? w.a : null; if (!z) return; const t = D[o].t + wegTage(Z, w); if (t < 90 && (!D[z] || t < D[z].t)) D[z] = {t, p: [...D[o].p, z]}; }); } return D; }

// ---------- Handlungen (ändern den Zustand, geben null zurück, wenn nicht erlaubt) ----------
const gebuehr = (Z, o, i) => { const k = Z.kontor[o]; if (k != null && k !== i) { Z.S[k].geld++; Z.S[k].gebuehr++; } };
const TUN = {
  reise(Z, i, o) { const s = Z.S[i], d = reisen(Z, s.ort)[o]; if (!d || !d.t || d.t > s.tage) return null; s.tage -= d.t; s.ort = o; return {tage: d.t, weg: d.p}; },
  kauf(Z, i, g) { const s = Z.S[i], o = s.ort; if (!bietet(o, g) || geladen(s) >= s.platz) return null; const p = kaufpreis(Z, o, g, i); if (p > s.geld) return null; s.geld -= p; s.ware[g] = (s.ware[g] || 0) + 1; Z.markt[o][g].s++; gebuehr(Z, o, i); return {preis: p}; },
  verkauf(Z, i, g) { const s = Z.S[i], o = s.ort; if (!will(o, g) || !s.ware[g]) return null; const p = verkaufspreis(Z, o, g, i); s.geld += p; if (!--s.ware[g]) delete s.ware[g]; Z.markt[o][g].s++; gebuehr(Z, o, i); return {preis: p}; },
  liefern(Z, i, nr) { const s = Z.S[i], k = Z.auftraege.findIndex(a => a.nr === nr), a = Z.auftraege[k]; if (!a || a.ort !== s.ort || (s.ware[a.g] || 0) < a.m) return null; s.ware[a.g] -= a.m; if (!s.ware[a.g]) delete s.ware[a.g]; s.geld += a.lohn; s.erledigt++; Z.auftraege.splice(k, 1); return {preis: a.lohn}; },
  esel(Z, i) { const s = Z.S[i], p = ESEL(s.platz); if (s.platz >= MAX_LASTEN || s.geld < p) return null; s.geld -= p; s.platz += 2; return {preis: p}; },
  kontor(Z, i) { const s = Z.S[i]; if (Z.kontor[s.ort] != null || s.geld < KONTOR || Object.values(Z.kontor).filter(k => k === i).length >= MAX_KONTOR) return null; s.geld -= KONTOR; Z.kontor[s.ort] = i; return {preis: KONTOR}; }
};
let NR = 1;
function auftragNeu(Z) { for (let v = 0; v < 60; v++) { const o = r(OL), g = r(Object.keys(ORTE[o].nf)); if (Z.auftraege.some(a => a.ort === o || (a.g === g && v < 40))) continue; const m = WAREN[g].w > 20 ? 2 : 2 + Math.floor(Math.random() * 2); Z.auftraege.push({nr: (Z.nr = (Z.nr || 0) + 1), ort: o, g, m, lohn: Math.round(WAREN[g].w * ORTE[o].nf[g] * m * 1.45 / 5) * 5 + 5, bis: Z.runde + 5}); return; } }
// Ereignis zum Rundenbeginn
function ereignis(Z) {
  Z.weg = Z.weg.map(() => 0); const paesse = WEGE.filter(w => w.pass), wurf = Math.random(); let e;
  if (wurf < .28) { const w = r(paesse); Z.weg[w.i] = 1; e = {t: 'schnee', w: w.i, titel: `Neuschnee: ${w.pass}`, text: 'Dieser Pass kostet in dieser Runde einen Tag mehr.'}; }
  else if (wurf < .4) { const w = r(paesse); Z.weg[w.i] = 99; e = {t: 'lawine', w: w.i, titel: `Lawine: ${w.pass}`, text: 'Dieser Pass ist in dieser Runde gesperrt.'}; }
  else if (wurf < .62) { const o = r(OL); Object.keys(ORTE[o].nf).forEach(g => { Z.markt[o][g].s = -3; }); e = {t: 'markt', o, titel: `Jahrmarkt in ${ORTE[o].n}`, text: 'Der Ort zahlt für alles, was er sucht, deutlich mehr.'}; }
  else if (wurf < .76) { const g = r(WL); OL.forEach(o => { if (bietet(o, g)) Z.markt[o][g].s = Math.min(Z.markt[o][g].s, -2); }); e = {t: 'ernte', g, titel: `Viel ${WAREN[g].n} im Angebot`, text: `${WAREN[g].n} ist überall billiger zu kaufen.`}; }
  else if (wurf < .88) { const g = r(WL); OL.forEach(o => { if (will(o, g)) Z.markt[o][g].s = Math.min(Z.markt[o][g].s, -2); }); e = {t: 'gesucht', g, titel: `${WAREN[g].n} gesucht`, text: `Alle Orte zahlen mehr für ${WAREN[g].n}.`}; }
  else e = {t: 'sonne', titel: 'Schönes Reisewetter', text: 'Alle Pässe sind offen, nichts Besonderes.'};
  Z.ereignis = e;
}
// Nächster Spieler; true = Spiel zu Ende
function weiter(Z) {
  Z.S[Z.dran].tage = 0; Z.dran = (Z.dran + 1) % Z.S.length; if (Z.dran === Z.erster) { Z.runde++; if (Z.runde > Z.runden) return true; Z.erster = Z.dran = (Z.erster + 1) % Z.S.length; // jede Runde beginnt ein anderer
    OL.forEach(o => Object.values(Z.markt[o]).forEach(m => { m.s -= Math.sign(m.s); if (m.s > 3) m.s--; })); Z.auftraege = Z.auftraege.filter(a => a.bis >= Z.runde); while (Z.auftraege.length < 3) { const n = Z.auftraege.length; auftragNeu(Z); if (n === Z.auftraege.length) break; } ereignis(Z); } Z.S[Z.dran].tage = TAGE; return false;
}
function vermoegen(Z, i) { const s = Z.S[i], ware = Math.round(WL.reduce((a, g) => a + (s.ware[g] || 0) * WAREN[g].w * .5, 0)), k = Object.values(Z.kontor).filter(x => x === i).length * KONTOR_WERT; return {geld: s.geld, ware, kontor: k, total: s.geld + ware + k}; }

// ---------- Computer-Händler ----------
// Was bringt eine Ladung von a nach b? Kauf der Reihe nach die Last mit dem grössten Gewinn
function ladung(Z, i, a, b, geld, platz, ware) {
  const n = {}, v = {}, K = []; let gewinn = 0; WL.forEach(g => { v[g] = ware[g] || 0; if (v[g] && will(b, g)) for (let k = 0; k < v[g]; k++) gewinn += verkaufspreis(Z, b, g, i, k); });
  while (platz > 0) { let best = null, bw = 1; for (const g of ORTE[a].a) if (will(b, g)) { const p = kaufpreis(Z, a, g, i, n[g] || 0), q = verkaufspreis(Z, b, g, i, v[g]); if (p <= geld && q - p > bw) { bw = q - p; best = [g, p]; } } if (!best) break; const [g, p] = best; n[g] = (n[g] || 0) + 1; v[g]++; geld -= p; platz--; gewinn += bw; K.push(g); }
  for (const q of Z.auftraege) if (q.ort === b && v[q.g] >= q.m) gewinn += Math.max(0, q.lohn - verkaufspreis(Z, b, q.g, i) * q.m * .8); return {gewinn, K};
}
function cpuPlan(Z, i, stufe) {
  const s = Z.S[i], a = s.ort, D = reisen(Z, a), rest = (Z.runden - Z.runde) * TAGE + s.tage, plaetze = s.platz - geladen(s), L = [];
  for (const b of OL) { if (b === a) continue; const d = D[b]; if (!d || d.t > rest) continue; const l = ladung(Z, i, a, b, s.geld, plaetze, s.ware); let nach = 0; if (stufe) { const E = reisen(Z, b); for (const c of OL) if (c !== b && E[c] && d.t + E[c].t <= rest) nach = Math.max(nach, ladung(Z, i, b, c, s.geld + l.gewinn, s.platz, {}).gewinn / (d.t + E[c].t)); }
    L.push({b, d, K: l.K, wert: stufe ? l.gewinn / d.t * .62 + nach * .55 + l.gewinn / (d.t + 2) * .3 : l.gewinn / d.t}); }
  L.sort((x, y) => y.wert - x.wert); if (!L.length) return null; return stufe === 0 ? L[Math.min(L.length - 1, Math.floor(Math.random() * 6))] : stufe === 1 ? L[Math.random() < .3 ? 0 : Math.min(L.length - 1, 1 + Math.floor(Math.random() * 3))] : L[0];
}
// Ein ganzer Zug als Liste von Handlungen [name, wert]; rechnet auf einer Kopie
function cpuZug(Z0, i, stufe) {
  const Z = klon(Z0), s = Z.S[i], T = [], tu = (n, x) => { const e = TUN[n](Z, i, x); if (e) T.push([n, x]); return e; };
  for (let runde = 0; runde < 7; runde++) {
    for (const a of Z.auftraege.slice()) if (stufe) tu('liefern', a.nr); const letzte = Z.runde >= Z.runden;
    for (const g of Object.keys(s.ware)) while (s.ware[g] && will(s.ort, g)) { const auf = stufe && Z.auftraege.some(a => a.g === g && a.ort !== s.ort && s.ware[g] <= a.m && s.ware[g] >= a.m && !letzte); if (auf || (verkaufspreis(Z, s.ort, g, i) < WAREN[g].w * (letzte ? .5 : stufe ? 1.02 : .9))) break; if (!tu('verkauf', g)) break; }
    const uebrig = Z.runden - Z.runde; if (stufe && uebrig >= 4 && s.platz < (stufe === 2 ? MAX_LASTEN : 8) && s.geld > ESEL(s.platz) * (stufe === 2 ? 1.9 : 2.8)) tu('esel');
    if (stufe === 2 && uebrig >= 5 && s.geld > 230 && ORTE[s.ort].a.length + Object.keys(ORTE[s.ort].nf).length >= 4) tu('kontor');
    const p = cpuPlan(Z, i, stufe); if (!p || p.wert <= 0) break; p.K.forEach(g => tu('kauf', g)); if (!s.tage) break; let ziel = null; const D = reisen(Z, s.ort); for (const o of p.d.p) if (D[o].t <= s.tage) ziel = o; if (!ziel) break; tu('reise', ziel); if (!s.tage && ziel !== p.b) break;
  }
  return T;
}
window.Handel = {WAREN, WL, ORTE, OL, WEGE, TAGE, LASTEN, MAX_LASTEN, KONTOR, KONTOR_WERT, MAX_KONTOR, START, ESEL, neu, bietet, will, kaufpreis, verkaufspreis, geladen, wegTage, reisen, TUN, weiter, vermoegen, cpuZug, klon};
})();
