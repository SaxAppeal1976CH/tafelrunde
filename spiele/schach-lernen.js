// Schachlehrer: zeigt die Lektionen aus schach-lektionen.js Schritt für Schritt auf dem Brett, liest vor und prüft die Aufgaben.
(function () {
'use strict';
const T = window.Tafel, S = window.Schach, F = window.Figuren, MO = window.Motor, ST = window.Stimme, LEK = window.SchachLektionen;
const {$, el, esc, clamp, ton, store} = T;
const KEY = 'tafelrunde.schach.lehrer';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const wahl = $('#wahl'), sicht = $('#lektion'), brett = $('#brett'), figs = $('#figs'), marken = $('#marken'), pfeile = $('#pfeile'), lehrer = $('#lehrer'), textE = $('#text'), tasten = $('.tasten', lehrer), merkE = $('.merk ul', lehrer);
const LOB = ['Richtig!', 'Sehr gut!', 'Genau so!', 'Bravo!', 'Prima!'];
const fertig = () => store.get(KEY, {});
const FIG = new Map();
let Z = null, M = null, motor = null, lobNr = 0; // Z: laufende Lektion, M: Masse

// ---------- Übersicht ----------
const STIMMBILD = an => `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${an ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
function stimmknopf() { document.querySelectorAll('.stimmk').forEach(b => { b.innerHTML = STIMMBILD(ST.an()); b.classList.toggle('aus', !ST.an()); }); }
const naechste = () => { const f = fertig(); return LEK.findIndex(l => !f[l.id]); };
function uebersicht() {
  const f = fertig(), n = LEK.filter(l => f[l.id]).length, k = [...new Set(LEK.map(l => l.kap))], w = naechste();
  $('#stand').textContent = n === 0 ? `${LEK.length} kurze Lektionen, vom Brett bis zum Matt` : n === LEK.length ? 'Alle Lektionen geschafft!' : `${n} von ${LEK.length} Lektionen geschafft`;
  $('.kapitel', wahl).innerHTML = k.map(q => `<section><h3>${esc(q)}</h3><div>${LEK.map((l, i) => l.kap !== q ? '' : `<button data-i="${i}" class="${f[l.id] ? 'ok' : ''}${i === w ? ' jetzt' : ''}"><i>${f[l.id] ? '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>' : i + 1}</i><span><b>${esc(l.titel)}</b><small>${esc(l.text)}</small></span></button>`).join('')}</div></section>`).join('');
  $('[data-w=weiter]', wahl).textContent = n === 0 ? 'Lektion 1 beginnen' : w < 0 ? 'Eine Partie spielen' : `Weiter mit Lektion ${w + 1}`;
  stimmknopf();
}
function zeigUebersicht() { ST.stopp(); if (Z) Z.lauf++; Z = null; sicht.hidden = true; wahl.hidden = false; uebersicht(); const j = $('.jetzt', wahl); if (j && naechste() > 0) j.scrollIntoView({block: 'center'}); }
function zumSchach() { ton.wisch(); ST.stopp(); document.body.classList.add('weg'); setTimeout(() => location.replace('schach.html' + location.search), 350); }
function stimmeUm() { ST.an(!ST.an()); stimmknopf(); if (ST.an()) { ST.wecken(); if (Z) ST.sag(textE.textContent); } }
wahl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; ST.wecken();
  if (b.dataset.w === 'weg') return zumSchach();
  ton.knopf();
  if (b.dataset.w === 'stimme') return stimmeUm();
  if (b.dataset.w === 'weiter') { const w = naechste(); return w < 0 ? zumSchach() : beginne(w); }
  if (b.dataset.i) beginne(+b.dataset.i);
});

// ---------- Masse und Brett ----------
function layout() {
  const W = innerWidth, H = innerHeight, quer = W / H >= 1.15, pad = quer ? Math.max(8, Math.min(W, H) * .025) : 8;
  document.documentElement.style.setProperty('--u', Math.max(quer ? Math.min(W / 192, H / 108) : Math.min(W / 82, H / 150), 3.4) + 'px');
  // oben Luft: der König auf Reihe 8 ragt über das Brett hinaus
  const B = Math.floor(quer ? Math.min((H - pad * 2) / 1.03, W * .56) : Math.min(W - pad * 2, H * .51)), luft = quer ? B * .03 : Math.max(B * .03, B * .06 - 12), bx = quer ? pad : (W - B) / 2, by = quer ? (H - B + luft) / 2 : pad + luft, fr = Math.round(B * .045), q = (B - fr * 2) / 8;
  Object.assign(brett.style, {left: bx + 'px', top: by + 'px', width: B + 'px', height: B + 'px'}); brett.style.setProperty('--q', q + 'px'); brett.style.setProperty('--fr', fr + 'px');
  Object.assign(lehrer.style, quer ? {left: bx + B + pad * 1.5 + 'px', top: pad + 'px', width: W - bx - B - pad * 2.5 + 'px', height: H - pad * 2 + 'px'} : {left: pad + 'px', top: by + B + pad + 'px', width: W - pad * 2 + 'px', height: H - by - B - pad * 2 + 'px'});
  document.body.classList.toggle('niedrig', H < 520 || (!quer && H < 720)); document.body.classList.toggle('hoch', !quer);
  const neu = !M || M.B !== B; M = {B, fr, q}; if (neu) brettMalen();
}
const TEX = {};
function brettMalen() {
  const c = $('#holzbrett'), d = Math.min(devicePixelRatio || 1, 2), {B, fr, q} = M, n = Math.round(q * 8), S8 = q * 8; c.width = c.height = Math.round(B * d);
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  if (TEX.n !== n) {
    TEX.n = n;
    TEX.rahmen = T.holz(Math.round(B), Math.round(B), {seed: 31, base: '#43230f', dark: '14,6,2', light: '150,92,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014});
    TEX.hell = T.holz(n, n, {seed: 7, base: '#dcbc8c', dark: '150,100,50', light: '255,238,205', fx: 1.1, fy: 5, amp: .03, amp2: .008, wv: 1, bands: 36, fib: 1.4, pores: .0007});
    TEX.dunkel = T.holz(n, n, {seed: 13, base: '#6e4024', dark: '34,14,5', light: '175,110,62', fx: 1.1, fy: 5, amp: .035, amp2: .01, wv: 1.1, bands: 38, fib: 1.4, pores: .0012});
  }
  g.drawImage(TEX.rahmen, 0, 0, B, B);
  for (let i = 0; i < 64; i++) { const f = i & 7, r = i >> 3; g.drawImage((f + r) % 2 ? TEX.dunkel : TEX.hell, f * q, r * q, q, q, fr + f * q, fr + r * q, q + .5, q + .5); }
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.strokeRect(fr - 1.5, fr - 1.5, S8 + 3, S8 + 3); g.strokeStyle = '#c99a40'; g.lineWidth = Math.max(1.5, fr * .07); g.strokeRect(fr * .86, fr * .86, B - fr * 1.72, B - fr * 1.72);
  g.fillStyle = '#f0d28c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${Math.max(10, Math.round(fr * .5))}px Jost, sans-serif`;
  for (let k = 0; k < 8; k++) { const x = fr + (k + .5) * q; g.save(); g.shadowColor = '#1a0b03'; g.shadowBlur = 4; g.lineWidth = 5; g.strokeStyle = '#33190a'; for (const [t, a, b] of [['abcdefgh'[k], x, B - fr * .45], [String(8 - k), fr * .45, x]]) { g.strokeText(t, a, b); g.fillText(t, a, b); } g.restore(); }
}
const xy = sq => [sq & 7, 7 - (sq >> 3)];
function setzePos(e, sq) { const [x, y] = xy(sq); e.style.setProperty('--x', `calc(var(--q) * ${x})`); e.style.setProperty('--y', `calc(var(--q) * ${y})`); e.style.setProperty('--zi', 10 + y); }
function feldBei(e) { const r = figs.getBoundingClientRect(), q = r.width / 8, x = Math.floor((e.clientX - r.left) / q), y = Math.floor((e.clientY - r.top) / q); return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : (7 - y) * 8 + x; }
function figur(p, sq) { const e = el('div', 'fig', F.bild(p)); setzePos(e, sq); figs.appendChild(e); FIG.set(sq, e); return e; }
function aufstellen(ein) { figs.innerHTML = ''; FIG.clear(); Z.s.b.forEach((p, sq) => { if (p) { const e = figur(p, sq); if (ein) { e.classList.add('ein'); setTimeout(() => e.classList.remove('ein'), 700); } } }); }
function mk(sq, cls, html) { const e = el('div', 'mk ' + cls, html); setzePos(e, sq); e.style.transform = 'translate3d(var(--x),var(--y),0)'; marken.appendChild(e); return e; }
// «e*» = ganze Linie, «*4» = ganze Reihe
const felder = q => q[0] === '*' ? [...'abcdefgh'].map(f => S.sqIndex(f + q[1])) : q[1] === '*' ? [1, 2, 3, 4, 5, 6, 7, 8].map(r => S.sqIndex(q[0] + r)) : [S.sqIndex(q)];
function pfeilHtml(u, rot) {
  const [x1, y1] = xy(S.sqIndex(u.slice(0, 2))), [x2, y2] = xy(S.sqIndex(u.slice(2, 4))), ax = x1 + .5, ay = y1 + .5, bx = x2 + .5, by = y2 + .5, n = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / n, uy = (by - ay) / n, ex = bx - ux * .34, ey = by - uy * .34;
  return `<g class="${rot ? 'rotp' : ''}"><path class="pfeil" pathLength="1" d="M${ax} ${ay}L${ex} ${ey}" stroke-width=".14"/><polygon class="pfeilk" points="${bx - ux * .05},${by - uy * .05} ${ex - uy * .22},${ey + ux * .22} ${ex + uy * .22},${ey - ux * .22}"/></g>`;
}
function markieren() {
  const st = Z.st; marken.innerHTML = '';
  if (Z.letzter) { mk(Z.letzter.from, 'last'); mk(Z.letzter.to, 'last'); }
  (st.zeig || []).forEach(q => felder(q).forEach(f => mk(f, 'zeig'))); (st.rot || []).forEach(q => felder(q).forEach(f => mk(f, 'rotf')));
  if (st.namen) for (let i = 0; i < 64; i++) mk(i, 'nam ' + (((i & 7) + (i >> 3)) % 2 ? 'h' : 'd'), S.sqName(i));
  Z.sterne.forEach(f => mk(f, 'stern', '<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.200 6.800.800-5 4.600 1.300 6.700L12 17.500l-6 3.300 1.300-6.700-5-4.600 6.800-.800z"/></svg>'));
  if (Z.tippFeld != null) mk(Z.tippFeld, 'tipp');
  for (const c of ['w', 'b']) { const k = S.kingSq(Z.s.b, c); if (k >= 0 && S.inCheck(Z.s, c)) mk(k, 'schach'); }
  if (Z.sel >= 0) mk(Z.sel, 'sel');
  const zz = Z.sel >= 0 ? Z.ziele : st.ziele && !Z.gezogen ? zuegeVon(S.sqIndex(st.ziele)) : [], da = new Set();
  for (const m of zz) if (!da.has(m.to)) { da.add(m.to); mk(m.to, 'ziel' + (Z.s.b[m.to] || m.flag === 'e' ? ' cap' : '')); }
  FIG.forEach((e, sq) => e.classList.toggle('sel', sq === Z.sel));
}
function pfeileZeigen(tipp) { pfeile.innerHTML = (Z.st.pfeile || []).map(u => pfeilHtml(u)).join('') + (Z.st.rotpfeile || []).map(u => pfeilHtml(u, true)).join('') + (tipp ? pfeilHtml(tipp) : ''); }

// ---------- Züge ----------
const mitZug = (s, c) => s.turn === c ? s : Object.assign({}, s, {turn: c, ep: -1});
const zuegeVon = sq => { const p = Z.s.b[sq]; return p ? S.moves(mitZug(Z.s, S.colorOf(p))).filter(m => m.from === sq) : []; };
const holZug = u => { const L = zuegeVon(S.sqIndex(u.slice(0, 2))); return L.find(m => S.uci(m) === u); };
// Zug ausführen und zeigen; liefert den neuen Stand
function ziehe(m, still) {
  const vor = mitZug(Z.s, S.colorOf(Z.s.b[m.from])), me = vor.turn; Z.s = S.play(vor, m); Z.letzter = m; Z.sel = -1; Z.gezogen = true; if (still) return;
  const cap = m.flag === 'e' ? m.to + (me === 'w' ? -8 : 8) : vor.b[m.to] ? m.to : -1;
  if (cap >= 0) { const c = FIG.get(cap); FIG.delete(cap); if (c) { setTimeout(() => c.classList.add('weg'), 140); setTimeout(() => c.remove(), 650); } }
  const lauf = (a, b) => { const e = FIG.get(a); FIG.delete(a); if (!e) return; FIG.set(b, e); const dur = .34 + Math.hypot((a & 7) - (b & 7), (a >> 3) - (b >> 3)) * .07; e.classList.remove('sel'); e.style.transition = `transform ${dur}s cubic-bezier(.45,.08,.35,1)`; setzePos(e, b); setTimeout(() => { e.style.transition = ''; }, dur * 1000 + 50); return e; };
  const e = lauf(m.from, m.to); if (m.flag === 'k') lauf(m.from + 3, m.from + 1); if (m.flag === 'q') lauf(m.from - 4, m.from - 1);
  if (m.promo && e) setTimeout(() => { e.innerHTML = F.bild(me === 'w' ? m.promo.toUpperCase() : m.promo); funken(m.to); }, 340);
  if (cap >= 0) ton.schlagen(); else ton.setzen(); if (S.kingSq(Z.s.b, Z.s.turn) >= 0 && S.inCheck(Z.s)) setTimeout(ton.schach, 180);
  markieren();
}
function funken(sq, n = 18) { const r = figs.getBoundingClientRect(), q = r.width / 8, [x, y] = xy(sq); T.funken(r.left + (x + .5) * q, r.top + (y + .5) * q, n); }

// ---------- Lösungen: für «Tipp» und für die Prüfung ----------
const frei = s => mitZug(s, 'w'); // beim Sammeln zieht nur Weiss
const gegner = s => s.b.some(p => p && S.colorOf(p) === 'b');
function sammelweg(s0, sterne) { // kürzester Weg (Breitensuche)
  const key = (s, R) => s.b.map(p => p || '.').join('') + R.join(), Q = [{s: frei(s0), R: sterne, w: []}], da = new Set([key(s0, sterne)]);
  for (let i = 0; i < Q.length && i < 60000; i++) { const {s, R, w} = Q[i]; if (sterne.length ? !R.length : !gegner(s)) return w; for (const m of S.moves(s)) { const n = frei(S.play(s, m)), R2 = R.filter(f => f !== m.to), k = key(n, R2); if (!da.has(k)) { da.add(k); Q.push({s: n, R: R2, w: [...w, S.uci(m)]}); } } } return null;
}
function erfuellt(a, m, vor, n) {
  if (a.zuege) return a.zuege.includes(S.uci(m)); const st = S.status(n);
  switch (a.art) {
    case 'schach': return S.inCheck(n);
    case 'matt': return !!st && st.end === 'matt';
    case 'figur': return a.figur.includes(vor.b[m.from].toUpperCase());
    case 'keinPatt': return !(st && st.end === 'patt') && S.moves(n).length > 0 && !S.moves(n).some(q => n.b[q.to]);
    default: return true;
  }
}
async function loesung() {
  const a = Z.st.mach, s = Z.s; if (a.tippe) return a.tippe; if (a.zuege) return a.zuege[0];
  if (a.sterne || a.art === 'sammeln') { const w = sammelweg(s, Z.sterne); return w && w[0]; }
  if (a.art === 'mattSetzen') { if (!motor) motor = new MO.Motor('../engine/stockfish.js'); const r = await MO.vorschlag(motor, s); return r && r.uci; }
  const m = S.moves(s).find(q => erfuellt(a, q, s, S.play(s, q))); return m && S.uci(m);
}
// Schwarz wehrt sich beim Mattsetzen: schlägt, was frei ist, sonst strebt der König in die Mitte
function gegenzug(s) { const mitte = q => Math.abs((q & 7) - 3.5) + Math.abs((q >> 3) - 3.5); return S.moves(s).map(m => ({m, w: (s.b[m.to] ? 100 : 0) - mitte(m.to) + S.moves(S.play(S.play(s, m), S.moves(S.play(s, m))[0] || m)).length * .01})).sort((a, b) => b.w - a.w)[0].m; }

// ---------- Ablauf ----------
function beginne(i) {
  const l = LEK[i]; Z = {i, l, si: -1, st: {}, s: S.fromFEN(l.fen), schnapp: [], lauf: 0, sel: -1, ziele: [], sterne: [], merk: [], letzter: null, offen: false};
  wahl.hidden = true; sicht.hidden = false; layout(); $('#kap').textContent = l.kap; $('#titel').textContent = l.titel; stimmknopf(); aufstellen(true); schritt(0);
}
function sagen(t, art) { textE.textContent = t; const b = $('.blase', lehrer); b.className = 'blase ' + (art || ''); b.scrollTop = 0; if (b.animate) b.animate([{opacity: .3, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], 260); return ST.sag(t); }
function merkzettel() { merkE.innerHTML = Z.merk.length ? Z.merk.map(t => `<li>${esc(t)}</li>`).join('') : '<li class="leer">Hier sammelt sich das Wichtigste.</li>'; const li = merkE.lastElementChild; if (li && Z.merk.length) merkE.scrollTop = merkE.scrollHeight; }
function knoepfe(art) {
  const a = Z.st.mach, zur = `<button class="ghost" data-a="zurueck" ${Z.si === 0 ? 'disabled' : ''}>Zurück</button>`;
  tasten.innerHTML = art === 'ende' ? `<button class="ghost" data-a="nochmal">Nochmals</button><button class="brass" data-a="naechste">${Z.i + 1 < LEK.length ? 'Nächste Lektion' : 'Zur Übersicht'}</button>` :
    a && Z.offen ? `${zur}${a.sterne || a.art === 'sammeln' || a.art === 'mattSetzen' ? '<button class="ghost" data-a="neu">Von vorn</button>' : ''}<button class="ghost" data-a="tipp">Tipp</button>` : `${zur}<button class="brass" data-a="weiter">Weiter</button>`;
}
async function schritt(i, zurueck) {
  const l = Z.l; if (i >= l.schritte.length) return ende(); const lauf = ++Z.lauf, da = () => Z && Z.lauf === lauf; const st = l.schritte[i];
  if (i <= Z.si || zurueck) Z.s = Z.schnapp[i]; else Z.schnapp[i] = Z.s;
  const alt = figs.dataset.stand, brettNeu = !!st.fen; Z.si = i; Z.st = st; if (st.fen) Z.s = S.fromFEN(st.fen);
  Object.assign(Z, {sel: -1, ziele: [], letzter: null, tippFeld: null, gezogen: false, zuege: 0, rest: [], sterne: st.mach && st.mach.sterne ? st.mach.sterne.map(S.sqIndex) : [], offen: !!st.mach, sperre: false, falsch: 0});
  if (brettNeu || zurueck || alt !== S.toFEN(Z.s)) aufstellen(brettNeu && !zurueck); $('.umw', brett) && $('.umw', brett).remove();
  Z.merk = l.schritte.slice(0, i + 1).map(q => q.merke).filter(Boolean); merkzettel(); markieren(); pfeileZeigen(); knoepfe(); $('.fort i', lehrer).style.width = (i + (st.mach ? 0 : 1)) / l.schritte.length * 100 + '%';
  sagen(st.sag, st.mach ? 'frage' : '');
  if (st.zug) { Z.rest = [].concat(st.zug); await sleep(1000); while (da() && Z.rest.length) { ziehe(holZug(Z.rest.shift())); figs.dataset.stand = S.toFEN(Z.s); await sleep(1050); } }
  if (da()) figs.dataset.stand = S.toFEN(Z.s);
}
// «Weiter» vor dem Ende der Vorführung: die restlichen Züge gelten trotzdem
function weiter() { while (Z.rest && Z.rest.length) ziehe(holZug(Z.rest.shift()), true); schritt(Z.si + 1); }
async function geschafft(t) {
  const lauf = Z.lauf; Z.offen = false; Z.sperre = true; Z.tippFeld = null; pfeileZeigen(); markieren(); tasten.innerHTML = '<button class="brass" data-a="weiter">Weiter</button>'; ton.tipp(); $('.fort i', lehrer).style.width = (Z.si + 1) / Z.l.schritte.length * 100 + '%';
  await Promise.all([sagen(t || Z.st.mach.richtig || LOB[lobNr++ % LOB.length], 'gut'), sleep(1300)]); if (Z && Z.lauf === lauf) schritt(Z.si + 1);
}
function daneben(t) { ton.fehler(); Z.falsch++; sagen(t || Z.st.mach.falsch || 'Das ist es noch nicht. Versuch es nochmals, oder tippe auf «Tipp».', 'schlecht'); }
async function spielerzug(m) {
  const a = Z.st.mach, vor = Z.s, lauf = Z.lauf, da = () => Z && Z.lauf === lauf; Z.sperre = true; Z.tippFeld = null; pfeileZeigen(); ziehe(m); const n = Z.s; Z.zuege++;
  const zurueck = async t => { daneben(t); await sleep(950); if (!da()) return; Z.s = vor; Z.letzter = null; Z.gezogen = false; aufstellen(); markieren(); Z.sperre = false; };
  if (a.sterne || a.art === 'sammeln') {
    if (Z.sterne.includes(m.to)) { Z.sterne = Z.sterne.filter(f => f !== m.to); setTimeout(() => funken(m.to, 26), 300); ton.tipp(); } Z.s = frei(n); await sleep(420); if (!da()) return; markieren();
    if (a.sterne ? Z.sterne.length : gegner(Z.s)) { Z.sperre = false; return; }
    const min = sammelweg(a.sterne ? S.fromFEN(Z.st.fen || Z.l.fen) : S.fromFEN(Z.st.fen), a.sterne ? a.sterne.map(S.sqIndex) : []).length; return geschafft(Z.zuege <= min ? `Perfekt! ${min} Züge, weniger geht nicht.` : `Geschafft in ${Z.zuege} Zügen! Es geht sogar mit ${min}.`);
  }
  if (a.art === 'mattSetzen') {
    const st = S.status(n); if (st && st.end === 'matt') { funken(S.kingSq(n.b, 'b'), 50); return geschafft('Schachmatt! Du hast gewonnen.'); }
    if (st && st.end === 'patt') return zurueck('Oh, das ist Patt! Schwarz hat keinen Zug mehr und steht nicht im Schach. Nimm einen anderen Zug.');
    await sleep(650); if (!da()) return; const g = gegenzug(n); if (n.b[g.to]) return zurueck('Achtung, dort kann der König deine Figur schlagen. Nimm einen anderen Zug.');
    ziehe(g); Z.sperre = false; return;
  }
  if (!erfuellt(a, m, vor, n)) return zurueck();
  const antwort = a.antwort && a.antwort[S.uci(m)]; if (antwort) { await sleep(750); if (!da()) return; ziehe(holZug(antwort)); }
  figs.dataset.stand = S.toFEN(Z.s); geschafft();
}
function ende() {
  Z.lauf++; const f = fertig(); f[Z.l.id] = 1; store.set(KEY, f); Z.offen = false; Z.st = {}; Z.si = Z.l.schritte.length; Z.sterne = []; Z.sel = -1; pfeile.innerHTML = ''; markieren(); $('.fort i', lehrer).style.width = '100%'; ton.sieg();
  const r = brett.getBoundingClientRect(); for (let i = 0; i < 3; i++) setTimeout(() => T.funken(r.left + r.width * (.25 + i * .25), r.top + r.height * .4, 45), i * 220);
  sagen(naechste() < 0 ? 'Du hast alle Lektionen geschafft. Jetzt bist du bereit für eine richtige Partie!' : `Lektion ${Z.i + 1} geschafft! Auf dem Merkzettel steht das Wichtigste.`, 'gut'); knoepfe('ende');
}
async function tipp() {
  const lauf = Z.lauf, u = await loesung(); if (!Z || Z.lauf !== lauf || !Z.offen || Z.sperre) return; ton.tipp(); if (!u) return sagen('Tippe auf «Von vorn» und versuch es nochmals.');
  if (u.length === 2) { Z.tippFeld = S.sqIndex(u); markieren(); } else pfeileZeigen(u);
}
lehrer.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !Z) return; ST.wecken(); const a = b.dataset.a; ton.knopf();
  if (a === 'liste') zeigUebersicht(); else if (a === 'stimme') stimmeUm(); else if (a === 'weiter') weiter(); else if (a === 'zurueck') { if (Z.si > 0) schritt(Math.min(Z.si, Z.l.schritte.length) - 1, true); } else if (a === 'neu') schritt(Z.si, true); else if (a === 'tipp') tipp();
  else if (a === 'nochmal') beginne(Z.i); else if (a === 'naechste') { if (Z.i + 1 < LEK.length) beginne(Z.i + 1); else zeigUebersicht(); }
});

// ---------- Eingaben auf dem Brett: antippen oder ziehen ----------
let zug = null;
const darf = () => Z && Z.offen && !Z.sperre;
function umwandlung(m, L) {
  Z.sperre = true; const [x, y] = xy(m.to), box = el('div', 'umw'), w = S.colorOf(Z.s.b[m.from]) === 'w'; box.style.left = `calc(var(--fr) + var(--q) * ${clamp(x - 1.5, 0, 4)})`; box.style.top = `calc(var(--fr) + var(--q) * ${y < 4 ? y + 1 : y - 1})`;
  for (const t of 'qrbn') { const b = el('button', '', F.svg(w ? t.toUpperCase() : t)); b.setAttribute('aria-label', F.NAME[t]); b.dataset.t = t; b.onclick = () => { ton.knopf(); box.remove(); Z.sperre = false; spielerzug(L.find(q => q.promo === t)); }; box.appendChild(b); } brett.appendChild(box);
}
function versuche(to) { const L = Z.ziele.filter(m => m.to === to); if (!L.length) return false; Z.sel = -1; if (L.length > 1) { markieren(); umwandlung(L[0], L); } else spielerzug(L[0]); return true; }
brett.addEventListener('pointerdown', e => {
  if (!darf() || e.target.closest('.umw')) return; ST.wecken(); const sq = feldBei(e); if (sq < 0) return;
  if (Z.st.mach.tippe) { if (S.sqName(sq) === Z.st.mach.tippe) { funken(sq, 26); geschafft(); } else daneben(Z.st.mach.falsch || (Z.s.b[sq] || Z.s.b[S.sqIndex(Z.st.mach.tippe)] ? 'Das ist eine andere Stelle. Schau nochmals genau hin.' : `Das ist ${S.sqName(sq)}. Suche ${Z.st.mach.tippe}: zuerst die Linie, dann die Reihe.`)); return; }
  if (Z.sel >= 0 && sq !== Z.sel && versuche(sq)) return;
  const p = Z.s.b[sq]; if (p && S.colorOf(p) === Z.s.turn) { const war = sq === Z.sel; if (!war) { Z.sel = sq; Z.ziele = zuegeVon(sq); ton.heben(); markieren(); } zug = {sq, id: e.pointerId, x: e.clientX, y: e.clientY, an: false, war}; try { brett.setPointerCapture(e.pointerId); } catch (err) { /* egal */ } }
  else if (Z.sel >= 0) { ton.fehler(); Z.sel = -1; markieren(); }
});
brett.addEventListener('pointermove', e => {
  if (!zug || e.pointerId !== zug.id) return; const f = FIG.get(zug.sq); if (!f) return; const r = figs.getBoundingClientRect(), q = r.width / 8;
  if (!zug.an && Math.hypot(e.clientX - zug.x, e.clientY - zug.y) > q * .18) { zug.an = true; f.classList.add('zieh'); } if (zug.an) f.style.transform = `translate3d(${e.clientX - r.left - q / 2}px,${e.clientY - r.top - q * .95}px,0)`;
});
function loslassen(e) { if (!zug || e.pointerId !== zug.id) return; const z = zug; zug = null; const f = FIG.get(z.sq); if (z.an) { if (f) { f.classList.remove('zieh'); f.style.transform = ''; } const to = feldBei(e); if (darf() && to >= 0 && to !== z.sq && !versuche(to)) ton.fehler(); } else if (z.war && darf()) { Z.sel = -1; markieren(); } }
brett.addEventListener('pointerup', loslassen); brett.addEventListener('pointercancel', loslassen);

// ---------- Start ----------
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
if (document.fonts) document.fonts.ready.then(() => { if (M) brettMalen(); });
addEventListener('pagehide', () => ST.stopp());
layout(); uebersicht(); T.start();
window.__lehrer = {get Z() { return Z; }, beginne, schritt, weiter, loesung, zeigUebersicht, spielerzug, holZug, zuegeVon};
window.__ready = true;
})();
