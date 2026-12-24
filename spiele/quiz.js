// Schweiz-Quiz für den Spieletisch: 1–6 Spieler. Je Tischseite höchstens ein Mensch → alle antworten gleichzeitig; sonst reihum.
(function () {
'use strict';
const T = window.Tafel, Mh = window.Mehr, {$, el, esc, ton} = T, {sleep, mische, TEMPO} = window.Partie, Qz = window.Quiz, ZEIT = 20;
const P = window.Partie({id: 'quiz', min: 1, max: 6, std: () => [{typ: 'm', id: null, sitz: 'u'}, {typ: 'c', stufe: 1, sitz: 'o'}], stufen: [{n: 'Touristin', d: 'zum ersten Mal hier'}, {n: 'Wanderer', d: 'kennt sich aus'}, {n: 'Lehrerin', d: 'weiss fast alles'}],
  optionen: [{k: 'thema', n: 'Thema', w: [['alle', 'alles']].concat(Qz.themen.map(t => [t, t])), std: 'alle'}, {k: 'anz', n: 'Fragen', w: [[8, '8'], [12, '12'], [20, '20']], std: 12}],
  aufbau, layout, los, abbau: G => clearInterval(G.iv), rekord: 'hoch', stand: G => ({L: G.L.map(f => f.id), r: G.r, p: G.p, ri: G.ri}), menue: () => [], info: p => { const n = T.profile.partien(p, 'quiz'), r = (p.rekord || {}).quiz; return n ? `${n} ${n === 1 ? 'Partie' : 'Partien'}${r != null ? ' · bestens ' + r + ' %' : ''}` : 'noch keine Partie'; }});
const box = $('#buehne');
const BILD = {Land: 'M3 19L10 6L14 13L16.5 9L21 19Z', Geschichte: 'M5 4H17Q20 4 20 7V8H17V18Q17 20 15 20H7Q5 20 5 18ZM8 9H14M8 12.5H14', Essen: 'M4 17L20 10V17ZM4 17Q8 8 20 10M9 14.5V14.6M14 14V14.1', Natur: 'M12 21V12M12 13Q4 13 5 5Q12 5 12 13ZM12 16Q12 10 19 9Q20 16 12 16', Sport: 'M8 4H16V10Q16 14 12 14Q8 14 8 10ZM8 6H4Q4 10 8 10M16 6H20Q20 10 16 10M12 14V18M8 20H16', Kultur: 'M9 17V6L18 4V15M9 17A2.5 2 0 1 1 6.5 15A2.5 2 0 0 1 9 17ZM18 15A2.5 2 0 1 1 15.5 13A2.5 2 0 0 1 18 15Z', Mundart: 'M4 5H20V15H12L7 20V15H4ZM8 9H16M8 12H13'};
function aufbau(G, st) {
  if (st) { G.L = st.L.map(i => Qz.alle.find(f => f.id === i)).filter(Boolean); G.r = st.r; G.p = st.p; G.ri = st.ri; }
  else { const V = T.store.get('tafelrunde.quiz.gehabt', []), A = (P.E.thema === 'alle' ? Qz.alle : Qz.D[P.E.thema]), n = P.E.anz * (gemeinsam(G) ? 1 : G.sp.length), neu = mische(A.filter(f => !V.includes(f.id))), alt = mische(A.filter(f => V.includes(f.id))); G.L = neu.concat(alt).slice(0, n); while (G.L.length < n) G.L = G.L.concat(mische(A.slice())).slice(0, n); T.store.set('tafelrunde.quiz.gehabt', V.concat(G.L.map(f => f.id)).slice(-Math.floor(Qz.alle.length * .7))); G.r = 0; G.p = G.sp.map(() => 0); G.ri = G.sp.map(() => 0); }
  G.w = G.sp.map(() => null); G.auf = false; box.innerHTML = '<div id="feld"></div>';
}
const gemeinsam = G => ['u', 'o'].every(s => G.M.filter(m => m.seite === s).length < 2);
const stil = (x, y, w, h, mehr = '') => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${mehr}`;
const spielt = (G, i) => gemeinsam(G) || i === G.dran;
function layout(G, W, H, u) { G.m = [W, H, u]; zeichnen(); }
function zeichnen() {
  const G = P.G; if (!G || !G.f) return; const [W, H, u] = G.m, pad = Math.max(8, u * 1.6), F = G.f, zusammen = gemeinsam(G), ich = s => zusammen ? G.sp.findIndex(q => q.cpu == null && q.seite === s) : G.dran; P.mitte = [W / 2, H / 2];
  const seite = (w0, h, s) => {
    const w = Math.min(w0, h * 1.75), x0 = (w0 - w) / 2, viele = w0 < 560 && G.sp.length > 2, zl = viele ? Math.ceil(G.sp.length / 3 + .1) : 1, lh = Math.max(48, u * 6.6) * (zl > 1 ? zl * 1.03 : 1), hh = h - lh - pad * 4, zwei = w > hh * .9, ah = zwei ? Math.min(hh * .5, w * .3) : hh * .56, kh = Math.min(hh - ah, w * .62), oben = pad + Math.max(0, (hh - ah - kh) / 2), fs = Math.min(w * .052, kh * .15) * (F.f.length > 60 ? .84 : 1), mein = ich(s), wahl = G.w[mein];
    const af = zwei ? Math.min(ah / 2 * .27, w * .032) : Math.min(ah / 4 * .36, w * .058), aktiv = !G.auf && wahl == null && G.sp[mein].cpu == null;
    return `<div class="fkarte" style="${stil(x0 + pad, oben, w - 2 * pad, kh, `font-size:${fs}px`)}"><div class="kopfz"><span style="display:flex;gap:.5em;align-items:center"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${BILD[F.k].replace(/00(?=\D|$)/g, '')}"/></svg>${F.k}</span><span>Frage ${zusammen ? G.r + 1 : Math.floor(G.r / G.sp.length) + 1} von ${P.E.anz}</span></div><div class="fr">${esc(F.f)}</div>${G.auf && F.e ? `<div class="er">${esc(F.e)}</div>` : ''}<div class="balk" style="transform:scaleX(${G.auf ? 0 : G.rest / ZEIT})"></div></div>
    <div class="antw" data-s="${s}" style="${stil(x0 + pad, oben + kh + pad, w - 2 * pad, ah, `font-size:${af}px;grid-template-columns:${zwei ? '1fr 1fr' : '1fr'};grid-template-rows:repeat(${zwei ? 2 : 4},1fr)`)}">${G.A.map((a, i) => { const K = [wahl === i ? 'wahl' : '', G.auf ? a === F.r ? 'ja' : wahl === i ? 'nein' : 'blass' : ''], wer = G.auf ? G.sp.filter((_, k) => G.w[k] === i) : []; return `<button data-a="${i}" class="${K.join(' ')}" ${aktiv ? '' : 'tabindex="-1"'}><i>${'ABCD'[i]}</i>${esc(a)}${wer.length && G.sp.length > 1 ? `<span class="wer">${wer.map(q => Mh.pa(q)).join('')}</span>` : ''}</button>`; }).join('')}</div>
    <div class="zeil" style="${stil(pad, h - pad - lh, w0 - 2 * pad, lh, viele ? 'flex-wrap:wrap' : '')}">${G.sp.map((q, i) => { const t = P.schild(q, i, !G.fertig && !G.auf && spielt(G, i) && G.w[i] == null, G.auf ? G.plus[i] ? `+${G.plus[i]}` : G.w[i] != null ? 'falsch' : '&nbsp;' : G.w[i] != null ? 'hat gewählt' : `${G.ri[i]} richtig`, G.p[i]); return viele ? t.replace('class="sp', `style="flex-basis:${G.sp.length > 4 ? 28 : 36}%;height:${94 / zl}%" class="sp`) : t; }).join('')}<button class="kn mk" data-menue="${s}">⋯</button></div>`;
  };
  $('#feld').innerHTML = G.duo ? `<div class="haelf dreh o">${seite(W, H / 2, 'o')}</div><div class="haelf u">${seite(W, H / 2, 'u')}</div>` : seite(W, H, 'u');
}
async function los(G) {
  G.iv = setInterval(() => { if (P.G !== G || G.fertig) { clearInterval(G.iv); return; } if (!G.f || G.auf || document.hidden || G.warte) return; G.rest -= .1; box.querySelectorAll('.balk').forEach(b => { b.style.transform = `scaleX(${Math.max(0, G.rest / ZEIT)})`; }); if (G.rest <= 0) aufloesen(); }, 100); frage();
}
async function frage() {
  const G = P.G; if (G.r >= G.L.length) { schluss(); return; } P.sichern(); G.dran = G.r % G.sp.length; G.f = G.L[G.r]; G.A = mische(G.f.a.slice()); G.w = G.sp.map(() => null); G.plus = G.sp.map(() => 0); G.zeit = G.sp.map(() => 0); G.auf = false; G.rest = ZEIT; G.warte = true; const r = G.r; zeichnen();
  if (!gemeinsam(G) || G.r === 0) { if (!gemeinsam(G)) P.melden(`Frage für ${G.sp[G.dran].name}`, '', 900); await sleep(700); } if (P.G !== G) return; G.warte = false; ton.taste();
  G.sp.forEach((s, i) => { if (s.cpu == null || !spielt(G, i)) return; sleep((2500 + Math.random() * 7000) * [1.2, 1, .7][s.cpu]).then(() => { if (P.G !== G || G.r !== r || G.auf) return; const ok = Math.random() < [.42, .64, .86][s.cpu], j = G.A.indexOf(G.f.r); let k = j; if (!ok) while (k === j) k = Math.floor(Math.random() * 4); waehlen(i, k); }); });
}
function waehlen(i, k) { const G = P.G; if (G.auf || G.w[i] != null || G.warte) return; G.w[i] = k; G.zeit[i] = G.rest; ton.knopf(); zeichnen(); if (G.sp.every((s, j) => !spielt(G, j) || G.w[j] != null)) sleep(350).then(() => { if (P.G === G) aufloesen(); }); }
async function aufloesen() {
  const G = P.G; if (G.auf || G.fertig) return; G.auf = true; let gut = false; G.sp.forEach((s, i) => { if (G.w[i] != null && G.A[G.w[i]] === G.f.r) { G.plus[i] = 50 + Math.round(Math.max(0, G.zeit[i]) / ZEIT * 50); G.p[i] += G.plus[i]; G.ri[i]++; if (s.cpu == null) gut = true; } }); zeichnen(); if (gut) { ton.setzen(); ton.note(988, .35, .06); } else ton.klack(1);
  const r = G.r; await Promise.race([sleep(G.f.e ? 4200 : 2600), new Promise(f => { G.weiter = f; })]); if (P.G !== G || G.r !== r) return; G.r++; frage();
}
box.addEventListener('click', e => { const G = P.G; if (!G || G.fertig) return; if (G.auf) { if (!e.target.closest('.kn') && G.weiter) G.weiter(); return; } const b = e.target.closest('.antw button'); if (!b) return; const s = b.closest('.antw').dataset.s, i = gemeinsam(G) ? G.sp.findIndex(q => q.cpu == null && q.seite === s) : G.dran; if (i < 0 || G.sp[i].cpu != null || (G.duo && G.sp[i].seite !== s)) return; waehlen(i, +b.dataset.a); });
function schluss() { const G = P.G, m = Math.max(...G.p), n = gemeinsam(G) ? G.L.length : G.L.length / G.sp.length, a = G.sp.length === 1, q = G.ri[0] / n; clearInterval(G.iv); G.fertig = true; P.schluss({V: G.sp.map((s, i) => ({s, punkte: G.p[i], text: `${G.ri[i]} von ${n} richtig`, i})), sieger: a ? (q >= .5 ? [G.sp[0]] : []) : G.sp.filter((_, i) => G.p[i] === m), titel: a ? q >= .9 ? 'Fast ein Bundesrat!' : q >= .7 ? 'Stark!' : q >= .5 ? 'Gut gemacht!' : 'Weiter üben!' : undefined, wert: v => Math.round(G.ri[v.i] / n * 100), warte: 200}); }
P.bereit();
})();
