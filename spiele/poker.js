// Poker (Texas Hold’em) für den Spieletisch: 2–6 Spieler, nur Spielgeld. Mehrere Menschen: Karten liegen verdeckt, halten = ansehen.
(function () {
'use strict';
const T = window.Tafel, R = window.PokerR, {$, el, esc, ton} = T, {sleep, TEMPO} = window.Partie;
const P = window.Partie({id: 'poker', min: 2, max: 6, stufen: [{n: 'Neuling', d: 'geht oft mit'}, {n: 'Spieler', d: 'rechnet mit'}, {n: 'Profi', d: 'blufft auch'}], std: () => [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}, {typ: 'c', stufe: 1, sitz: 'o'}, {typ: 'c', stufe: 0, sitz: 'o'}],
  optionen: [{k: 'runden', n: 'Spiele', w: [[10, '10 kurz'], [20, '20'], [0, 'bis einer alles hat']], std: 20}], aufbau, layout, los, stand: G => ({Z: G.vor || G.Z, frisch: true}), menue: () => []});
const zwei = (W, H) => Math.min(W, H) < 640 && H > W, K = window.KartenTisch(P, {zeilen: (W, H) => zwei(W, H) ? 2.05 : 1, km: (W, H, u) => Math.min(u * 8.2, W * .085, 92) + (W < 500 ? 8 : 0), klein: (W, H) => Math.min(W, H) < 700, mitteCw: (Z, G) => Math.min((Z.W - 2 * Z.pad) * .82 / 5.4, Z.mitte.h * .5 / 1.4)});
const JET = '<svg class="jet" viewBox="-20 -20 40 40" aria-hidden="true"><circle r="18" fill="#b3242c" stroke="#3a0a0c" stroke-width="1.5"/><circle r="15" fill="none" stroke="#fff3d6" stroke-width="6" stroke-dasharray="7.85 7.85"/><circle r="10.500" fill="#d9a83c" stroke="#5a3a10" stroke-width="1.200"/><path d="M0-6L1.800-1.800L6 0L1.800 1.800L0 6L-1.800 1.800L-6 0L-1.800-1.800Z" fill="#fff3c4"/></svg>'.replace(/(\.\d)00/g, '$1');
const blind = nr => [20, 20, 20, 20, 40, 40, 40, 40, 60, 60, 60, 80, 80, 80, 100, 100, 150, 150, 200, 200][nr] || 200 + Math.floor((nr - 19) / 3) * 100;
function aufbau(G, st) { K.neu(G, R.K); G.Z = st ? st.Z : R.neu(G.sp.length, 1000); G.sicht = Math.max(0, G.sp.findIndex(s => s.cpu == null)); G.guck = -1; G.zeigen = false; G.zaehlt = []; $('#lage').insertAdjacentHTML('beforeend', '<div id="pk"></div>'); K.el.forEach(e => { e.classList.add('peek'); }); }
function layout(G, W, H, u) { K.layout(G, W, H, u); G.sp.forEach((s, i) => K.leiste(i).classList.toggle('zwei', zwei(W, H))); zeichnen(); }
const amZug = () => { const G = P.G; return G && !G.laeuft && !G.fertig && G.Z.dran >= 0 && G.sp[G.Z.dran].cpu == null; };
function zeichnen() {
  const G = P.G, Z = G.Z, M = K.Z.mitte, cw = K.Z.cw, H = K.Z.H, inHand = new Set([...Z.hand.flat(), ...Z.brett]), ziel = G.duo && Z.dran >= 0 && G.sp[Z.dran].seite === 'o'; let h = '';
  R.K.forEach(c => { if (!inHand.has(c.id)) K.setz(c.id, M.x, M.y, {weg: true, cw: cw * .6}); }); for (let q = 0; q < 5; q++) h += `<div class="platzk" style="left:${M.x + (q - 2) * cw * 1.1}px;top:${M.y}px;width:${cw}px;height:${cw * 1.4}px"></div>`;
  Z.brett.forEach((id, q) => K.setz(id, M.x + (q - 2) * cw * 1.1, M.y, {offen: true, z: 40 + q, k: G.zaehlt.includes(id) ? 'zaehlt' : ''}));
  G.sp.forEach((s, i) => { const gross = K.Z.sp[i].gross, auf = (G.zeigen && !Z.raus[i]) || (s.cpu == null && gross && (G.M.length < 2 || G.guck === i)); if (Z.hand[i] && Z.hand[i].length) { if (Z.raus[i] && !(s.cpu == null && G.M.length < 2)) Z.hand[i].forEach(id => K.setz(id, M.x, M.y, {weg: true, cw: cw * .5})); else K.faecher(i, Z.hand[i], {offen: auf, eng: 1.04, tipp: gross && s.cpu == null, klasse: id => 'peek' + (G.zaehlt.includes(id) ? ' zaehlt' : Z.raus[i] ? ' matt' : '')}); } schild(G, i);
    if (Z.einsatz[i]) { const z = K.Z.sp[i]; let y = gross ? M.unten - Math.max(20, M.h * .07) : M.oben + Math.max(18, M.h * .07); if (z.o) y = H - (M.unten - Math.max(20, M.h * .07)); if (z.o && G.duo) y = Math.max(y, M.oben + 20); h += `<div class="bet${z.o ? ' dreh' : ''}" style="left:${z.x}px;top:${y}px">${JET}${Z.einsatz[i]}</div>`; } });
  const p = R.topf(Z) - Z.einsatz.reduce((a, b) => a + b, 0), flach = M.h / 2 - cw * .7 < 40, ty = flach ? M.y : M.y - cw * .7 - Math.max(18, (M.h / 2 - cw * .7) * .32); if (p > 0) h += `<div class="topf${ziel ? ' dreh' : ''}" style="left:${flach ? M.x - cw * 2.9 - 62 : M.x}px;top:${ty}px">${JET}Topf ${p}</div>`; $('#pk').innerHTML = h;
}
function schild(G, i) {
  const Z = G.Z, s = G.sp[i], aus = !Z.hand[i] || (!Z.hand[i].length && !Z.chips[i]), db = Z.dealer === i ? '<i class="db">D</i>' : '', gross = K.Z.sp[i].gross; let info = aus ? 'ausgeschieden' : Z.zug[i] || '';
  if (gross && s.cpu == null && Z.brett.length && !Z.raus[i] && (G.M.length < 2 || G.guck === i)) info = (Z.zug[i] ? Z.zug[i] + ' · ' : '') + R.name(R.wert(Z.hand[i].concat(Z.brett)));
  const schmal = K.Z.sp[i].sw < 150, h = P.schild(s, i, Z.dran === i && !G.fertig, schmal ? `<b class="chp">${Z.chips[i]}</b>${info}` : info || '&nbsp;', schmal ? null : `${Z.chips[i]}`).replace('class="sp', `class="sp${aus || Z.raus[i] ? ' raus' : ''}`).replace('</b>', (K.Z.sp[i].sw < 110 ? '' : db) + '</b>'); if (!gross) { K.schild(i).innerHTML = h; return; }
  const an = amZug() && Z.dran === i, k = an ? R.kann(Z) : null, tun = an ? `<div class="tun"><button class="kn" data-a="pass">Passen</button><button class="kn gold" data-a="mit">${k.call ? `Mitgehen ${k.call}` : 'Schieben'}</button><button class="kn" data-a="heben" ${k.heben ? '' : 'disabled'}>${Z.hoch ? 'Erhöhen' : 'Setzen'}</button></div>` : '';
  const m = `<button class="kn mk" data-menue="${s.seite}" aria-label="Menü">⋯</button>`; K.leiste(i).innerHTML = K.leiste(i).classList.contains('zwei') ? h + m + tun : h + tun + m;
}
// ---------- Ablauf ----------
async function los(G) { neuesSpiel(); }
async function neuesSpiel() {
  const G = P.G, Z = G.Z; if (!G) return; const lebend = Z.chips.filter(c => c > 0).length, mensch = G.sp.some((s, i) => s.cpu == null && Z.chips[i] > 0); if (lebend < 2 || !mensch || (P.E.runden && Z.nr >= P.E.runden)) { schluss(); return; }
  G.vor = JSON.parse(JSON.stringify(Z)); P.sichern(); const alt = Z.bb, bb = blind(Z.nr); G.zeigen = false; G.zaehlt = []; G.laeuft = true; G.guck = -1; const e = R.geben(Z, bb); ton.rassel(4); zeichnen(); if (alt && bb > alt) P.melden(`Einsatz steigt: ${bb / 2} / ${bb}`, '', 1500); else if (Z.nr === 1) P.melden('Spiel 1', `Pflichteinsatz ${bb / 2} und ${bb} Taler`, 1700); await sleep(900); if (P.G === G) folge(e);
}
async function folge(e) {
  const G = P.G, Z = G.Z; G.laeuft = true; if (e === 'allein' || e === 'zeigen') { abrechnen(e); return; }
  if (e === 'karten') { zeichnen(); const allin = R.lebt(Z).filter(i => Z.chips[i] > 0).length < 2; if (allin && !G.zeigen) { G.zeigen = true; zeichnen(); await sleep(900); } await sleep(allin ? 1000 : 550); if (P.G !== G) return; const n = R.auf(Z); ton.setzen(); zeichnen(); await sleep(500); if (P.G === G) folge(n); return; }
  const s = G.sp[Z.dran]; if (s.cpu != null) { zeichnen(); await sleep(700 + Math.random() * 700); if (P.G !== G) return; const [a, b] = R.cpu(Z, s.cpu); zug(a, b); return; }
  if (!G.duo && G.sicht !== Z.dran) { G.sicht = Z.dran; G.laeuft = false; P.layout(); if (G.M.length > 1) { P.melden(`${s.name} ist am Zug`, 'Karten gedrückt halten = ansehen', 1500); } } G.laeuft = false; ton.taste(); zeichnen();
}
async function zug(a, b) { const G = P.G, Z = G.Z, i = Z.dran; G.laeuft = true; G.guck = -1; document.querySelectorAll('.setzen').forEach(x => x.remove()); const e = R.tun(Z, a, b); if (a === 'pass') ton.wisch(); else if (Z.zug[i] === 'schiebt') ton.taste(); else ton.klack(1); zeichnen(); if (!K.Z.sp[i].gross || G.sp[i].cpu == null) K.blase(i, Z.zug[i], 1100); await sleep(520); if (P.G === G) folge(e); }
async function abrechnen(e) {
  const G = P.G, Z = G.Z; if (e === 'zeigen' && !G.zeigen) { G.zeigen = true; ton.heben(); zeichnen(); await sleep(900); if (P.G !== G) return; }
  const r = R.zahlen(Z), S = r.sieger; if (r.name) G.zaehlt = [...new Set(S.flatMap(i => R.beste(Z.hand[i].concat(Z.brett))))]; Z.total = Z.total.map(() => 0); Z.einsatz = r.gewinn.map((x, i) => S.includes(i) ? x : 0); Z.zug = Z.zug.map((z, i) => S.includes(i) ? `gewinnt ${r.gewinn[i]}` : z); zeichnen(); ton.eintrag();
  if (S.some(i => G.sp[i].cpu == null)) T.funken(K.Z.mitte.x, K.Z.mitte.y, 26); P.melden(S.length > 1 ? 'Geteilter Topf' : `${G.sp[S[0]].name} gewinnt ${r.gewinn[S[0]]}`, r.name || 'alle anderen haben gepasst', r.name ? 2600 : 1500, [K.Z.mitte.x, r.name ? K.Z.mitte.y - K.Z.cw * .7 - (K.Z.mitte.h / 2 - K.Z.cw * .7) * .45 : K.Z.mitte.y]); await sleep(r.name ? 3400 : 1700); if (P.G !== G) return; Z.einsatz = Z.einsatz.map(() => 0);
  const weg = G.sp.map((s, i) => i).filter(i => Z.chips[i] === 0 && Z.hand[i].length && !(Z.aus || []).includes(i)); if (weg.length) { Z.aus = (Z.aus || []).concat(weg); P.melden(`${weg.map(i => G.sp[i].name).join(' und ')} ${weg.length > 1 ? 'sind' : 'ist'} ausgeschieden`, '', 1500); await sleep(1500); if (P.G !== G) return; } neuesSpiel();
}
function heben() {
  const G = P.G, Z = G.Z, k = R.kann(Z), o = G.sp[Z.dran].seite === 'o', z = K.Z.sp[Z.dran], p = R.topf(Z); let b = Math.min(k.max, k.min); const st = Z.bb / 2; document.querySelectorAll('.setzen').forEach(x => x.remove());
  const d = el('div', 'setzen' + (o ? ' dreh' : ''), `<button class="kn pm" data-s="-1">−</button><div class="zahl"></div><button class="kn pm" data-s="1">+</button><button class="kn" data-t=".5">½ Topf</button><button class="kn" data-t="1">Topf</button><button class="kn" data-t="99">Alles</button><button class="kn gold" data-los="1"></button>`), zeig = () => { d.querySelector('.zahl').textContent = b; d.querySelector('[data-los]').textContent = b >= k.max ? `Alles setzen: ${b}` : Z.hoch ? `Erhöhen auf ${b}` : `${b} setzen`; };
  const y = K.Z.H - K.Z.pad - K.Z.lh - 8; d.style.left = K.Z.W / 2 + 'px'; d.style.top = (o ? K.Z.H - y : y) + 'px'; $('#buehne').appendChild(d); zeig(); const weg = e => { if (!d.contains(e.target)) { d.remove(); removeEventListener('pointerdown', weg, true); } }; addEventListener('pointerdown', weg, true);
  d.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.s) { ton.taste(); b += x.dataset.s * st; } else if (x.dataset.t) { ton.taste(); b = x.dataset.t === '99' ? k.max : Math.round((Z.hoch + (p + k.call) * x.dataset.t) / 10) * 10; } else { removeEventListener('pointerdown', weg, true); d.remove(); if (amZug()) zug('heben', b); return; } b = Math.max(k.min, Math.min(k.max, b)); zeig(); });
}
$('#buehne').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || !amZug()) return; const i = +b.closest('[data-i]').dataset.i; if (i !== P.G.Z.dran) return; if (b.dataset.a === 'heben') { ton.knopf(); heben(); } else zug(b.dataset.a); });
// Halten = eigene Karten ansehen
$('#buehne').addEventListener('pointerdown', e => { const k = e.target.closest('.kt'), G = P.G; if (!k || !G || G.M.length < 2) return; const i = G.Z.hand.findIndex(h => h.includes(+k.dataset.id)); if (i < 0 || !K.Z.sp[i].gross || G.sp[i].cpu != null) return; G.guck = i; zeichnen(); });
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { const G = P.G; if (G && G.guck >= 0) { G.guck = -1; zeichnen(); } }));
function schluss() { const G = P.G, Z = G.Z, m = Math.max(...Z.chips), aus = Z.aus || []; Z.dran = -1; P.schluss({V: G.sp.map((s, i) => ({s, punkte: Z.chips[i] || -(aus.length - aus.indexOf(i)), zeigen: Z.chips[i], text: Z.chips[i] ? 'Taler' : 'ausgeschieden'})), sieger: G.sp.filter((_, i) => Z.chips[i] === m), unter: `nach ${Z.nr} Spielen`}); }
P.bereit();
})();
