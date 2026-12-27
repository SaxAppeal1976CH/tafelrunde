// Jass für den Spieletisch: Schieber (Plätze 1+3 gegen 2+4) und Differenzler (jeder für sich). Immer vier Plätze, Menschen und Computer.
(function () {
'use strict';
const T = window.Tafel, R = window.Jass, {$, el, esc, ton} = T, {sleep} = window.Partie, B = window.Karten, Mh = window.Mehr, KK = R.K;
const ZIEL = {k: 500, m: 1000, l: 2500}, RUNDEN = {k: 4, m: 8, l: 12};
const P = window.Partie({id: 'jass', min: 4, max: 4, stufen: [{n: 'Lehrling', d: 'spielt drauflos'}, {n: 'Stammgast', d: 'spielt ordentlich'}, {n: 'Jasskönig', d: 'rechnet alles durch'}],
  std: () => [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}, {typ: 'c', stufe: 1, sitz: 'o'}, {typ: 'c', stufe: 1, sitz: 'o'}],
  optionen: [{k: 'art', n: 'Spielart', w: [['schieber', 'Schieber'], ['diff', 'Differenzler']], std: 'schieber'}, {k: 'lang', n: 'Ziel', w: [['k', '500'], ['m', '1000'], ['l', '2500']], std: 'm'},
    {k: 'zaehl', n: 'Zählung', w: [[1, 'einfach'], [2, 'mehrfach']], std: 1}, {k: 'weis', n: 'Weisen', w: [[1, 'mit'], [0, 'ohne']], std: 1}, {k: 'blatt', n: 'Karten', w: [['ch', 'Schweizer'], ['fr', 'Französisch']], std: 'ch'}],
  aufbau, layout, los, stand: G => ({Z: G.Z, pkt: G.pkt, runde: G.runde, vor: G.vor}), menue: G => (G.Z.letzter ? [['Letzter Stich', letzterStich]] : []).concat([['Punktestand', punktestand]]), startInfo});
// Kleine Karten (Handy): Farbzeichen auch unter dem Buchstaben, damit es im engen Fächer sichtbar bleibt
const K = window.KartenTisch(P, {gegen: true, reihen: true, zweiEng: .7, zweiPx: 50, karte: antippen, vorne: (c, k) => k ? B.vorne(c, true, ch()).replace('</svg>', `<use href="#${ch() ? 'd' : 's'}${c.s}" x="14" y="108" width="70" height="70"/></svg>`) : B.vorne(c, false, ch())});
const ch = () => P.E.blatt === 'ch', diff = () => P.E.art === 'diff', zielPkt = () => ZIEL[P.E.lang], runden = () => RUNDEN[P.E.lang];
const FARBE = () => ch() ? B.CH.n : ['Schaufel', 'Herz', 'Ecke', 'Kreuz'], artName = a => a === 4 ? 'Obenabe' : a === 5 ? 'Undenufe' : FARBE()[a];
const artBild = a => a < 4 ? B.farbe(a, ch()) : `<svg class="fz" viewBox="-20 -20 40 40" aria-hidden="true"><path d="${a === 4 ? 'M0-16L15 5H6V16H-6V5H-15Z' : 'M0 16L15-5H6V-16H-6V-5H-15Z'}" fill="url(#kGoldL)" stroke="#6a4510" stroke-width="2" stroke-linejoin="round"/></svg>`;
const fak = a => P.E.zaehl === 2 && !diff() ? (a > 3 ? 3 : (ch() ? [2, 2, 1, 1] : [2, 1, 1, 2])[a]) : 1;
const RANG = r => (ch() ? {10: 'Banner', 11: 'Under', 12: 'Ober', 13: 'König', 14: 'Ass'} : {11: 'Bauer', 12: 'Dame', 13: 'König', 14: 'Ass'})[r] || ['Sechser', 'Siebner', 'Achter', 'Neuner', 'Zehner'][r - 6];
const VIER = r => (ch() ? {10: 'Banner', 11: 'Under', 12: 'Ober'} : {10: 'Zehner', 11: 'Bauern', 12: 'Damen'})[r] || {9: 'Neuner', 13: 'Könige', 14: 'Asse'}[r];
const weisName = w => w.typ === 'v' ? `Vier ${VIER(w.r)}` : `${['Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun'][w.n - 3]}blatt vom ${RANG(w.r)}`;
const weisKurz = w => w.typ === 'v' ? 'Vier Gleiche' : `${['Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun'][w.n - 3]}blatt`;

function startInfo(start, E) {
  // Zwei-Personen-Modus liefert nur zwei Menschen: mit Computern auf vier Plätze auffüllen, die zwei Menschen als Partner (Platz 1 und 3)
  if (E.spieler.length < 4) { const c = () => ({typ: 'c', stufe: 1, sitz: 'u'}); if (E.spieler.length === 2 && E.spieler.every(s => s.typ === 'm')) E.spieler.splice(1, 0, c()); while (E.spieler.length < 4) E.spieler.push(c()); P.wahl.merken(); Mh.zeichnen(P.wahl, start); }
  const d = E.art === 'diff', z = start.querySelector('[data-o="lang"]'); z.previousElementSibling.textContent = d ? 'Runden' : 'Ziel'; z.querySelectorAll('button').forEach((b, k) => { b.textContent = d ? Object.values(RUNDEN)[k] : Object.values(ZIEL)[k]; });
  ['zaehl', 'weis'].forEach(k => { start.querySelector(`[data-o="${k}"]`).parentElement.hidden = d; });
  Mh.infos(start, (sm, nr) => { if (sm && !d && !sm.dataset.team) { sm.dataset.team = 1; sm.textContent = `mit Platz ${(nr + 2) % 4 + 1} · ${sm.textContent}`; } });
  start.querySelector('.hinweis').textContent = d ? 'Jeder für sich: Sag an, wie viele Punkte du machst. Wer am nächsten dran ist, gewinnt.' : 'Platz 1 und 3 spielen zusammen gegen Platz 2 und 4. Trumpf ansagen, Farbe angeben, stechen.';
}
function neueRunde(G) { G.Z = R.neu(G.vor, P.E.art); G.Z.rd.ab = G.pkt.slice(); }
function aufbau(G, st) {
  if (G.duo && G.M.length > 2) { G.duo = false; G.seiten = ['u']; G.sp.forEach(s => { s.seite = 'u'; }); }
  K.neu(G, KK, ch()); Object.assign(G, st || {Z: null, pkt: diff() ? [0, 0, 0, 0] : [0, 0], runde: 1, vor: Math.floor(Math.random() * 4)}); if (!st) neueRunde(G);
  G.sicht = Math.max(0, G.sp.findIndex(s => s.cpu == null)); G.auf = G.sp.map(s => s.cpu == null && G.M.length < 2); G.zu = {}; G.zeig = null; G.an = null; G.letzter = null;
  $('#lage').insertAdjacentHTML('beforeend', '<div class="gilt"></div>');
}
// Plätze: unten ich, oben der Partner, rechts kommt als Nächster dran (Jass läuft gegen den Uhrzeiger)
function layout(G, W, H, u) {
  K.layout(G, W, H, u); const Z = K.Z, M = Z.mitte;
  if (G.duo) {
    const u0 = G.sp.findIndex(s => s.cpu == null && s.seite === 'u'), oben = Z.pad + Z.lh + Z.sp[u0].hh + Z.pad * 2.4, sw = Math.min(u * 30, W * .29);
    Object.assign(M, {oben, unten: H - oben, h: H - 2 * oben, y: H / 2}); Object.assign($('#tuch').style, {top: oben + 'px', height: M.h + 'px'}); P.mitte = [M.x, M.y];
    G.sp.map((s, i) => i).filter(i => G.sp[i].cpu != null).sort((a, b) => ((a - u0 + 4) % 4) - ((b - u0 + 4) % 4)).forEach((i, k) => { const z = Z.sp[i], dy = z.y - z.sy, sx = k ? Z.pad * 2.8 : W - Z.pad * 2.8 - sw, sy = M.y - (dy + z.cw * .7) / 2;
      Object.assign(z, {x: sx + sw / 2, y: sy + dy, sx, sy, sw, b: sw * .8, ort: k ? 'l' : 'r'}); Object.assign(K.schild(i).style, {left: sx + 'px', top: sy + 'px', width: sw + 'px'}); });
    G.sp.forEach((s, i) => { if (s.cpu == null) Z.sp[i].ort = s.seite; }); Z.flach = false; Z.cw = Math.min(Z.cg * 1.05, (M.h - 60) * .34, (W - 2 * sw - Z.pad * 9) / 2.5);
  } else {
    G.sp.forEach((s, i) => { Z.sp[i].ort = 'urol'[(i - G.sicht + 4) % 4]; }); Z.flach = M.h < Z.cg * 2.3;
    const hoch = H > W * 1.1; Z.cw = Z.flach ? Math.min(Z.cg * .95, (M.h - 18) / 1.4 * .9, W * .11) : Math.min(Z.cg * (hoch ? 1.45 : 1.05), (M.h - 60) * .34, W * (hoch ? .24 : .17));
  }
  zeichnen();
}
const platz = i => { const Z = K.Z, M = Z.mitte, c = Z.cw, o = Z.sp[i].ort, f = Math.sin(i * 7.3 + P.G.Z.n * 3.1) * 4;
  if (Z.flach) return o === 'l' ? [M.x - c * 1.6, M.y, f] : o === 'o' ? [M.x - c * .53, M.y - c * .05, f] : o === 'u' ? [M.x + c * .53, M.y + c * .05, f] : [M.x + c * 1.6, M.y, f];
  return o === 'u' ? [M.x + c * .08, M.y + c * .5, f] : o === 'o' ? [M.x - c * .08, M.y - c * .5, f + (P.G.duo ? 180 : 0)] : o === 'r' ? [M.x + c * .7, M.y, f] : [M.x - c * .7, M.y, f]; };
const hin = i => { const Z = K.Z, M = Z.mitte, z = i == null ? null : Z.sp[i]; return !z ? [M.x, M.y] : z.gross ? [M.x, z.o ? M.oben : M.unten] : [z.x, z.sy + z.sh]; };
const dran = () => P.G.sp[P.G.Z.dran], sieht = (G, i) => G.sp[i].cpu == null && G.auf[i];
const angesagt = Z => !Z.ansage || Z.ansage.every(a => a != null);
const amZug = () => { const G = P.G; return G && !G.laeuft && !G.fertig && G.Z.art != null && !G.Z.fertig && angesagt(G.Z) && dran().cpu == null; };
const ordnung = h => { const a = P.G.Z.art; return h.slice().sort((x, y) => { const sx = KK[x].s, sy = KK[y].s; return sx !== sy ? (sx === a ? -1 : sy === a ? 1 : sx - sy) : a == null ? KK[y].r - KK[x].r : R.st(y, a) - R.st(x, a); }); };
// Wer muss gerade etwas tun? (für das goldene Schild)
const gefragt = (G, i) => { const Z = G.Z; return !G.fertig && !Z.fertig && (G.an != null ? G.an === i : Z.art == null ? Z.ansager === i : angesagt(Z) && Z.dran === i); };

function zeichnen() {
  const G = P.G, Z = G.Z, ich = amZug(), L = ich ? R.erlaubt(Z, Z.dran) : [], S = G.zeig || Z.stich;
  for (let id = 0; id < 36; id++) if (Z.weg[id] && !S.some(x => x.id === id)) { const p = hin(G.zu[id]); K.setz(id, p[0], p[1], {weg: true, offen: true, cw: K.Z.cw * .7}); }
  S.forEach((x, k) => { const p = platz(x.i); K.setz(x.id, p[0], p[1], {z: 50 + k, offen: true, r: p[2]}); });
  G.sp.forEach((s, i) => { const auf = sieht(G, i), t = ich && Z.dran === i && auf; K.faecher(i, ordnung(Z.hand[i]), {offen: auf, tipp: auf, klasse: id => t ? L.includes(id) ? 'darf' : 'matt' : ''}); schild(G, i); });
  const g = $('.gilt'), M = K.Z.mitte, fl = K.Z.flach, f = fak(Z.art); g.style.display = Z.art == null ? 'none' : '';
  if (Z.art != null) { g.innerHTML = `${artBild(Z.art)}<span>${Z.art < 4 ? 'Trumpf ' : ''}${artName(Z.art)}${f > 1 ? ` ×${f}` : ''}</span>${diff() ? '' : `<small>${esc(G.sp[Z.ansager].name)}</small>`}`;
    g.className = 'gilt' + (fl ? ' links' : G.duo && dran().seite === 'o' ? ' dreh' : ''); g.style.left = (fl ? M.x - M.w / 2 + K.Z.pad * 3.4 : M.x) + 'px'; g.style.top = (fl ? M.y : M.oben + Math.max(30, K.Z.u * 4.6)) + 'px'; }
  fenster();
}
function schild(G, i) {
  const Z = G.Z, s = G.sp[i], z = K.Z.sp[i], t = i % 2; let klein, zahl;
  const schmal = !z.gross && z.sw < 170;
  if (diff()) { const a = Z.ansage[i]; klein = schmal ? `hat ${Z.pkt[i]} · Diff. ${G.pkt[i]}` : `Ansage ${a == null ? '–' : sieht(G, i) || Z.fertig ? a : '?'} · hat ${Z.pkt[i]}`; zahl = schmal ? null : G.pkt[i]; }
  else { const rp = G.pkt[t] - Z.rd.ab[t]; klein = z.gross ? `mit ${esc(G.sp[(i + 2) % 4].name)} · Runde ${rp}` : schmal ? `${G.pkt[t]} · Runde ${rp}` : `Runde ${rp}`; zahl = schmal ? null : G.pkt[t]; }
  const h = P.schild(s, i, gefragt(G, i), klein, zahl), e = z.gross ? K.leiste(i) : K.schild(i); e.classList.toggle('schmal', schmal); e.classList.toggle('t0', !diff() && !t); e.classList.toggle('t1', !diff() && !!t);
  if (!z.gross) { e.innerHTML = h; return; }
  const kn = G.duo && s.cpu == null && !G.fertig ? `<button class="kn ${!G.auf[i] && !G.laeuft && gefragt(G, i) ? 'gold' : ''}" data-a="auf">${G.auf[i] ? 'Verdecken' : 'Karten zeigen'}</button>` : '';
  e.innerHTML = h + kn + `<button class="kn mk" data-menue="${s.seite}" aria-label="Menü">⋯</button>`;
}
// Fenster in der Tischmitte: Trumpf ansagen oder Punkte ansagen
function fenster() {
  document.querySelectorAll('.jwahl').forEach(x => x.remove()); const G = P.G, Z = G.Z, M = K.Z.mitte; if (G.laeuft || G.fertig || Z.fertig) return; let i, h;
  if (G.an != null) { i = G.an; h = `<h3>Wie viele Punkte machst du?</h3><div class="zahl"><button data-d="-10">−10</button><button data-d="-1">−1</button><b>${G.wert}</b><button data-d="1">+1</button><button data-d="10">+10</button><button class="kn gold" data-ok>Ansagen</button></div>`; }
  else if (!diff() && Z.art == null && G.sp[Z.ansager].cpu == null) { i = Z.ansager; h = `<h3>${Z.geschoben ? 'Geschoben – du sagst an' : 'Was ist Trumpf?'}</h3><div class="arten">${[0, 1, 2, 3, 4, 5].map(a => `<button data-t="${a}">${artBild(a)}<span>${artName(a)}</span>${fak(a) > 1 ? `<i>×${fak(a)}</i>` : ''}</button>`).join('')}${Z.geschoben ? '' : '<button class="schieb" data-t="-1">Schieben</button>'}</div>`; }
  else return;
  if (G.M.length > 1 && !G.duo && !G.auf[i]) return;
  const d = el('div', 'jwahl' + (K.Z.sp[i].o ? ' dreh' : '') + (K.Z.flach ? ' flach' : ''), h); d.style.left = M.x + 'px'; d.style.top = M.y + 'px'; if (G.duo) d.style.maxWidth = K.Z.W - 2 * K.Z.sp[G.sp.findIndex(s => s.cpu != null)].sw - K.Z.pad * 8 + 'px'; $('#buehne').appendChild(d);
}
// Tafel mit Knopf (zu zweit am Tisch für beide Seiten); löst sich beim Antippen auf
function tafel(inhalt, knopf) {
  return new Promise(r => { const G = P.G, M = K.Z.mitte, L = (G.duo ? [1, 0] : [0]).map(o => { const d = el('div', 'jtafel' + (o ? ' dreh' : ''), inhalt + `<div><button class="kn gold" data-w>${knopf}</button></div>`);
    d.style.left = M.x + 'px'; d.style.top = (G.duo ? M.y + (o ? -1 : 1) * M.h * .25 : innerHeight / 2) + 'px'; $('#buehne').appendChild(d); return d; });
    L.forEach(d => d.querySelector('[data-w]').addEventListener('click', () => { ton.knopf(); L.forEach(x => x.remove()); r(); })); });
}
const tn = t => `${esc(P.G.sp[t].name)}<br>${esc(P.G.sp[t + 2].name)}`;
function letzterStich() { const G = P.G, l = G.Z.letzter; if (!l) return; document.querySelectorAll('.jtafel').forEach(x => x.remove());
  tafel(`<h3>Letzter Stich</h3><div class="mini">${l.k.map(x => `<div class="${x.i === l.s ? 'gew' : ''}">${B.vorne(KK[x.id], true, ch())}<small>${esc(G.sp[x.i].name)}</small></div>`).join('')}</div><p>${esc(G.sp[l.s].name)} hat gestochen · ${l.p} Punkte</p>`, 'Schliessen'); }
function punktestand() { const G = P.G; document.querySelectorAll('.jtafel').forEach(x => x.remove());
  tafel(diff() ? `<h3>Runde ${G.runde} von ${runden()}</h3><table><tr><th></th><th>Differenz</th></tr>${G.sp.map((s, i) => `<tr><td>${esc(s.name)}</td><td><b>${G.pkt[i]}</b></td></tr>`).join('')}</table><p>Wer am wenigsten hat, gewinnt.</p>`
    : `<h3>Punktestand</h3><table><tr><th></th><th>${tn(0)}</th><th>${tn(1)}</th></tr><tr><td>Diese Runde</td>${[0, 1].map(t => `<td>${G.pkt[t] - G.Z.rd.ab[t]}</td>`).join('')}</tr><tr class="sum"><td>Stand</td>${[0, 1].map(t => `<td><b>${G.pkt[t]}</b></td>`).join('')}</tr></table><p>Ziel: ${zielPkt()} Punkte</p>`, 'Schliessen'); }

// ---------- Ablauf ----------
function los(G, alt) { if (alt) { G.laeuft = true; weiter(); } else rundeStart(); }
async function rundeStart() { const G = P.G, Z = G.Z; G.laeuft = true; zeichnen(); ton.rassel(4); P.melden(diff() ? `Runde ${G.runde} von ${runden()}` : `Runde ${G.runde}`, diff() ? `Trumpf ist ${artName(Z.art)}` : `${G.sp[Z.vor].name} sagt an`, 1300); await sleep(1450); if (P.G === G) weiter(); }
function weiter() { const Z = P.G.Z; if (Z.fertig) rundeFertig(); else if (!angesagt(Z)) ansagen(); else if (Z.art == null) trumpf(); else zug(); }
// Gerät weitergeben, wenn mehrere Menschen auf derselben Seite sitzen
async function uebergabe(i) { const G = P.G; G.auf = G.auf.map(() => false); G.laeuft = true; zeichnen(); await P.decke(G.sp[i], 'Nimm das Gerät – nur du sollst deine Karten sehen.', 'Karten zeigen'); if (P.G !== G) return; G.sicht = i; G.letzter = i; G.auf[i] = true; G.laeuft = false; P.layout(); }
const allein = G => G.M.length < 2 || G.duo;
async function trumpf() {
  const G = P.G, Z = G.Z, i = Z.ansager, s = G.sp[i]; P.sichern();
  if (s.cpu != null) { G.laeuft = true; zeichnen(); await sleep(900); if (P.G !== G) return; const a = R.cpuTrumpf(Z, i, s.cpu, !Z.geschoben, fak);
    if (a < 0) { R.schieben(Z); K.blase(i, 'Ich schiebe', 1400); ton.wisch(); zeichnen(); await sleep(1000); if (P.G === G) trumpf(); return; } ansage(a); return; }
  if (!allein(G) && G.letzter !== i) { await uebergabe(i); return; } G.laeuft = false; zeichnen();
}
async function ansage(a) { const G = P.G, Z = G.Z, s = G.sp[Z.ansager], f = fak(a); R.trumpf(Z, a); G.laeuft = true; ton.eintrag(); zeichnen(); P.melden(a < 4 ? `Trumpf ist ${artName(a)}` : artName(a), `${s.name} sagt an${Z.geschoben ? ' (geschoben)' : ''}${f > 1 ? ` · zählt ${f}-fach` : ''}`, 1600); await sleep(1300); if (P.G === G) zug(); }
// Differenzler: reihum ansagen, Menschen mit dem Zahlenfeld
async function ansagen() {
  const G = P.G, Z = G.Z; P.sichern();
  for (let k = 0; k < 4; k++) { const i = (Z.vor + k) % 4, s = G.sp[i]; if (Z.ansage[i] != null) continue; if (s.cpu != null) { Z.ansage[i] = R.cpuAnsage(Z, i, s.cpu); continue; }
    G.an = i; G.wert = 40; if (!allein(G) && G.letzter !== i) { await uebergabe(i); return; } G.laeuft = false; zeichnen(); return; }
  G.an = null; G.laeuft = true; zeichnen(); P.melden('Alle haben angesagt', `${G.sp[Z.vor].name} spielt aus`, 1300); await sleep(1000); if (P.G === G) zug();
}
async function zug() {
  const G = P.G, Z = G.Z; if (!G || G.fertig) return; P.sichern(); const i = Z.dran, s = G.sp[i];
  if (s.cpu != null) { G.laeuft = true; zeichnen(); await sleep(520 + Math.random() * 280); if (P.G !== G) return; legen(R.cpuKarte(Z, i, s.cpu)); return; }
  if (!allein(G) && G.letzter !== i) { await uebergabe(i); return; } G.laeuft = false; zeichnen();
}
function sieg() { const G = P.G, z = zielPkt(), t = G.pkt[0] >= z ? 0 : G.pkt[1] >= z ? 1 : -1; if (t < 0) return false; G.auf = G.auf.map((a, i) => G.sp[i].cpu == null && G.M.length < 2);
  P.schluss({V: G.sp.map((s, i) => ({s, punkte: G.pkt[i % 2], text: `mit ${esc(G.sp[(i + 2) % 4].name)}`})), sieger: [G.sp[t], G.sp[t + 2]], titel: `${G.sp[t].name} und ${G.sp[t + 2].name} gewinnen!`, unter: `${G.pkt[t]} zu ${G.pkt[1 - t]} nach ${G.runde} ${G.runde === 1 ? 'Runde' : 'Runden'}`, team: true, warte: 1100}); zeichnen(); return true; }
async function legen(id) {
  const G = P.G, Z = G.Z, i = Z.dran, s = G.sp[i], erst = Z.n === 0, f = fak(Z.art), sch = !diff(), e = R.spielen(Z, id); if (!e) { K.wackel(id); G.laeuft = false; return; }
  G.laeuft = true; if (G.duo && s.cpu == null) G.auf[i] = false; if (e.voll) G.zeig = Z.letzter.k; ton.setzen();
  if (sch && P.E.weis && erst && Z.weis[i].length) K.blase(i, Z.weis[i].map(weisKurz).join(' + '), 1700);
  if (sch && e.stoeck) { K.blase(i, `Stöck! +${20 * f}`, 1700); ton.tipp(); G.pkt[i % 2] += 20 * f; Z.rd.stoeck[i % 2] += 20 * f; }
  zeichnen(); if (sch && sieg()) return;
  if (!e.voll) { await sleep(240); if (P.G === G) zug(); return; }
  await sleep(950); if (P.G !== G) return;
  if (sch && P.E.weis && erst) { const w = R.weisSieger(Z); if (w) { const p = w.p * f; G.pkt[w.team] += p; Z.rd.weis[w.team] += p; ton.eintrag(); P.melden(`Weis: +${p}`, w.L.map(x => `${G.sp[x.i].name}: ${weisName(x.w)}`).join(' · '), 2600); zeichnen(); await sleep(2200); if (P.G !== G) return; if (sieg()) return; } }
  if (sch) G.pkt[e.sieger % 2] += e.punkte * f; Z.letzter.k.forEach(x => { G.zu[x.id] = e.sieger; }); G.zeig = null; ton.wisch(); K.blase(e.sieger, `+${e.punkte * f}`, 1000); zeichnen(); await sleep(450); if (P.G !== G) return;
  if (sch && e.match != null) { const p = 100 * f; G.pkt[e.match] += p; Z.rd.match[e.match] += p; ton.eintrag(); P.melden('Match!', `alle neun Stiche · +${p}`, 1900); zeichnen(); await sleep(1600); if (P.G !== G) return; }
  if (sch && sieg()) return; if (Z.fertig) rundeFertig(); else zug();
}
async function rundeFertig() {
  const G = P.G, Z = G.Z, f = fak(Z.art); G.laeuft = true; if (G.M.length > 1) G.auf = G.auf.map(() => false); let h;
  if (diff()) { const d = G.sp.map((_, i) => Math.abs(Z.ansage[i] - Z.pkt[i])); d.forEach((x, i) => { G.pkt[i] += x; });
    h = `<h3>Runde ${G.runde} von ${runden()}</h3><table><tr><th></th><th>Ansage</th><th>gemacht</th><th>Differenz</th><th>Summe</th></tr>${G.sp.map((s, i) => `<tr><td>${esc(s.name)}</td><td>${Z.ansage[i]}</td><td>${Z.pkt[i]}</td><td>${d[i]}</td><td><b>${G.pkt[i]}</b></td></tr>`).join('')}</table>`;
  } else { const z = (n, a) => a[0] || a[1] ? `<tr><td>${n}</td><td>${a[0] || ''}</td><td>${a[1] || ''}</td></tr>` : '';
    h = `<h3>Runde ${G.runde}${f > 1 ? ` · ${artName(Z.art)} zählt ${f}-fach` : ''}</h3><table><tr><th></th><th>${tn(0)}</th><th>${tn(1)}</th></tr>${z('Stiche', [0, 1].map(t => (Z.pkt[t] - (Z.rd.match[t] ? 100 : 0)) * f))}${z('Weis', Z.rd.weis)}${z('Stöck', Z.rd.stoeck)}${z('Match', Z.rd.match)}<tr class="sum"><td>Runde</td>${[0, 1].map(t => `<td>${G.pkt[t] - Z.rd.ab[t]}</td>`).join('')}</tr><tr class="sum"><td>Stand</td>${[0, 1].map(t => `<td><b>${G.pkt[t]}</b></td>`).join('')}</tr></table><p>Ziel: ${zielPkt()} Punkte</p>`; }
  zeichnen(); ton.eintrag(); await sleep(500); if (P.G !== G) return; await tafel(h, 'Weiter'); if (P.G !== G) return;
  if (diff() && G.runde >= runden()) { const m = Math.min(...G.pkt); P.schluss({V: G.sp.map((s, i) => ({s, punkte: G.pkt[i], text: 'Differenz'})), sieger: G.sp.filter((_, i) => G.pkt[i] === m), tief: true, unter: `nach ${runden()} Runden`}); return; }
  G.runde++; G.vor = (G.vor + 1) % 4; neueRunde(G); G.zu = {}; G.letzter = null; G.auf = G.sp.map(s => s.cpu == null && G.M.length < 2); rundeStart();
}
function antippen(id) {
  const G = P.G, Z = G.Z; if (!amZug()) return; const i = Z.dran, h = Z.hand[i]; if (!sieht(G, i) || !h.includes(id)) return;
  if (!R.erlaubt(Z, i).includes(id)) { K.wackel(id); const lead = KK[Z.stich[0].id].s; K.blase(i, KK[id].s === Z.art ? 'Untertrumpfen geht nicht' : `${lead === Z.art ? 'Trumpf' : FARBE()[lead]} angeben`, 1300); return; }
  G.laeuft = true; legen(id);
}
$('#buehne').addEventListener('click', e => {
  const G = P.G, b = e.target.closest('button'); if (!G || !b) return; const Z = G.Z;
  if (b.dataset.a === 'auf') { const i = +b.closest('[data-i]').dataset.i; ton.knopf(); G.auf[i] = !G.auf[i]; zeichnen(); return; }
  const w = b.closest('.jwahl'); if (!w || G.laeuft) return;
  if (b.dataset.t != null) { const a = +b.dataset.t; ton.knopf(); if (a < 0) { const v = Z.ansager; R.schieben(Z); if (G.duo) G.auf[v] = false; G.laeuft = true; zeichnen(); K.blase(v, 'Ich schiebe', 1300); trumpf(); } else ansage(a); }
  else if (b.dataset.d) { G.wert = Math.max(0, Math.min(157, G.wert + +b.dataset.d)); ton.taste(); w.querySelector('b').textContent = G.wert; }
  else if (b.dataset.ok != null) { ton.knopf(); Z.ansage[G.an] = G.wert; if (G.duo) G.auf[G.an] = false; G.an = null; G.laeuft = true; ansagen(); }
});
P.bereit();
})();
