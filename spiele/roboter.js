// Roboter-Labor: Mit Bausteinen einen Roboter ans Ziel programmieren. Allein: 40 Stufen + freie Stufen (Rekord = höchste gelöste Stufe).
// Zu zweit: gleiche Aufgabe, zwei Roboter, wer zuerst am Ziel ist, bekommt den Punkt; drei Punkte gewinnen.
(function () {
'use strict';
const T = window.Tafel, N = window.Neon, R = window.RoboterRegeln, {ton, el, esc} = T;
const SPIEL = 'roboter', KEY = 'tafelrunde.roboter.stand', PUNKTE = 3;
const cv = document.getElementById('brett'), kopf = document.getElementById('kopf'), werke = document.getElementById('werke');
const S = window.RoboterSzene(cv);
const BAU = {
  v: {n: 'Geradeaus', d: '<path d="M12 20.5V5M5.5 11 12 4.5l6.5 6.5"/>'},
  l: {n: 'Links', d: '<path d="M4.2 4.5v5.4h5.4"/><path d="M4.8 9.6A8 8 0 1 1 4.4 14.8"/>'},
  r: {n: 'Rechts', d: '<path d="M19.8 4.5v5.4h-5.4"/><path d="M19.2 9.6a8 8 0 1 0 .4 5.2"/>'},
  h: {n: 'Hüpfen', d: '<path d="M4 18C5.5 6.5 16 5 18.6 14.6"/><path d="M13.6 12.2l5.2 3 2.4-5.4"/><path d="M2.5 21h5M16 21h5.5"/>'},
  w: {n: 'Wiederholen', d: '<path d="M16.5 2.5 20 6l-3.5 3.5"/><path d="M20 6H8a4.5 4.5 0 0 0-4.5 4.5v1"/><path d="M7.5 21.5 4 18l3.5-3.5"/><path d="M4 18h12a4.5 4.5 0 0 0 4.5-4.5v-1"/>'},
  z: {n: 'Bis zum Ziel', d: '<path d="M6 21.5V3"/><path d="M6 4h12.5l-3.4 4.2 3.4 4.3H6"/>'},
  a: {n: 'Wenn blau', d: '<circle cx="12" cy="12" r="7"/><circle class="v" cx="12" cy="12" r="2.6"/>'},
  c: {n: 'Wenn rosa', d: '<path d="M12 3.5 20.5 12 12 20.5 3.5 12z"/><path class="v" d="M12 9l3 3-3 3-3-3z"/>'},
  p: {n: 'Paket', d: '<path d="M12 2.8 20 7.2v9.6l-8 4.4-8-4.4V7.2z"/><path d="M4.3 7.4 12 11.8l7.7-4.4M12 11.8V21"/>'}
};
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const MUELL = '<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14M10 10.5v6M14 10.5v6"/>', KREUZ = '<path d="M6 6l12 12M18 6 6 18"/>', KRIST = '<svg viewBox="0 0 24 24"><path d="M12 2.5 18.5 9 12 21.5 5.5 9z"/><path d="M5.5 9h13"/></svg>', GITTER = '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.4" height="6.4" rx="1.4"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1.4"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1.4"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1.4"/></svg>';
const TEMPO = [1, 2, 4], DAUER = {v: .46, l: .34, r: .34, h: .66};
const GRUND = {loch: 'Da ist kein Boden.', hoch: 'Hier geht es hinauf: hüpfen.', tief: 'Hier geht es hinab: hüpfen.', zuhoch: 'Zwei Stufen auf einmal sind zu hoch.', zutief: 'Zwei Stufen auf einmal sind zu tief.', weit: 'Das Loch ist zu breit.'};
let karte = null, E = null, SPIELER = [], W = [], L = null, nr = 1, duell = false, laeuft = false, tempo = Math.min(2, T.store.get('tafelrunde.roboter.tempo', 0) || 0), punkte = [0, 0], runden = [], rundeZu = false, uhr = 0;

// ---------- Stand ----------
const wer = () => (SPIELER[0] && SPIELER[0].p ? SPIELER[0].p.id : 'gast');
const standVon = id => Object.assign({n: 1, s: {}}, (T.store.get(KEY, {}) || {})[id]);
function standSetzen(f) { const s = T.store.get(KEY, {}) || {}, a = Object.assign({n: 1, s: {}}, s[wer()]); f(a); s[wer()] = a; T.store.set(KEY, s); }

// ---------- Bausteine als Liste ----------
const HUELLE = R.HUELLE, neuB = t => Object.assign({t}, t === 'w' ? {n: 3} : null, HUELLE[t] ? {b: []} : null);
const wurzelVon = (P, l) => { const in_ = (q, x) => q === x || q.some(b => b.b && in_(b.b, x)); return in_(P.haupt, l) ? 'haupt' : in_(P.paket, l) ? 'paket' : null; };
const platz = k => (k === 'paket' ? L.platzP : L.platz);
const text = P => R.schreiben(P.haupt) + '|' + R.schreiben(P.paket);
function merken(P) { P.alt.push(text(P)); if (P.alt.length > 60) P.alt.shift(); }
function setzen(P, t) { const [h, p] = t.split('|'); P.haupt = R.lesen(h); P.paket = R.lesen(p || ''); P.cur = {l: P.haupt, i: P.haupt.length}; P.sel = null; }
function einfuegen(P, b, l, i) {
  const k = wurzelVon(P, l); if (!k) return false;
  if (R.zahl(P[k]) + R.zahl([b]) > platz(k)) { sagen(P, 'Hier ist kein Platz mehr. Es geht auch kürzer.', 'rot'); ton.fehler(); return false; }
  if (k === 'paket' && R.schreiben([b]).includes('p')) { sagen(P, 'Das Paket kann sich nicht selbst enthalten.', 'rot'); ton.fehler(); return false; }
  l.splice(i, 0, b); P.cur = b.b && !b.b.length ? {l: b.b, i: 0} : {l, i: i + 1}; return true;
}
function loeschen(P, b, l) { merken(P); l.splice(l.indexOf(b), 1); P.sel = null; if (!wurzelVon(P, P.cur.l)) P.cur = {l, i: l.length}; P.cur.i = Math.min(P.cur.i, P.cur.l.length); ton.wisch(); zeichnen(P); }

// ---------- Werkstatt aufbauen ----------
function werkstatt(sp, i) {
  const P = {sp, i, haupt: [], paket: [], alt: [], sel: null, lauf: null, tipps: 0, fertig: false, zahl: null, rot: 0, t: 0}; P.cur = {l: P.haupt, i: 0};
  const d = P.el = el('section', 'werk'); d.setAttribute('aria-label', 'Werkstatt ' + sp.name); if (duell) d.style.borderColor = N.FARBEN[i] + '99';
  d.innerHTML = `<div class="wtext">${duell ? `<div class="spname" style="--f:${N.FARBEN[i]}"><i></i>${esc(sp.name)}</div><div class="pkt">${'<i></i>'.repeat(PUNKTE)}</div>` : ''}<div class="sag"></div>${duell ? N.knopf('menue', 'menue', 'Menü') : ''}</div>
    <div class="prog"><div class="feldx haupt" data-w="haupt"><span class="lab">Programm</span><span class="anz"></span><div class="liste"></div></div>${L.platzP ? '<div class="feldx paket" data-w="paket"><span class="lab">Paket</span><span class="anz"></span><div class="liste"></div></div>' : ''}</div>
    <div class="pal"></div>
    <div class="akt">${N.knopf('leeren', svg(MUELL), 'Alles löschen')}${N.knopf('zurueck', 'zurueck', 'Zurück')}${duell ? '' : N.knopf('tipp', 'tipp', 'Tipp')}<button class="nknopf tempo" data-a="tempo" aria-label="Tempo"></button><button class="los" data-a="los"></button></div>`;
  werke.appendChild(d); P.sag = d.querySelector('.sag'); P.pal = d.querySelector('.pal'); P.box = {haupt: d.querySelector('.haupt .liste'), paket: d.querySelector('.paket .liste')}; P.anz = {haupt: d.querySelector('.haupt .anz'), paket: d.querySelector('.paket .anz')};
  bedienen(P); return P;
}
function vorrat(P) {
  if (P.zahl) { P.pal.className = 'pal zahlen'; P.pal.style.removeProperty('--n'); P.pal.innerHTML = [2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}"${n === P.zahl.n ? ' class="an"' : ''}>${n}×</button>`).join(''); return; }
  const da = [...L.erlaubt], neu = duell || nr < 2 || nr > R.STUFEN.length ? [] : da.filter(t => !R.STUFEN.slice(0, nr - 1).some(q => q.b.includes(t))), n = da.length, breite = P.el.clientWidth * (P.el.classList.contains('breit') ? .44 : 1), sp = n * Math.max(74, Math.min(innerWidth, innerHeight) * .094) <= breite ? n : Math.ceil(n / 2);
  P.pal.className = 'pal'; P.pal.style.setProperty('--n', Math.max(3, sp)); const puls = pulsen(P); P.pal.innerHTML = da.map(t => `<button class="f-${t}${neu.includes(t) ? ' neu' : ''}${puls === t ? ' puls' : ''}" data-t="${t}" aria-label="${BAU[t].n}"><i>${svg(BAU[t].d)}</i><span>${BAU[t].n}</span></button>`).join('');
  for (const k of [Math.ceil(n / 2), Math.ceil(n / 3)]) { if (k >= sp || ![...P.pal.querySelectorAll('span')].some(e => e.scrollWidth > e.parentElement.clientWidth - 4)) continue; P.pal.style.setProperty('--n', k); }
}
// In der ersten Stufe und bei neuen Bausteinen zeigen, was zu tippen ist
function pulsen(P) { if (duell || P.lauf) return null; if (nr === 1) return P.haupt.length < 3 ? 'v' : 'los'; const t = R.schreiben(P.haupt) + R.schreiben(P.paket), n = {7: 'h', 17: 'w', 25: 'p', 31: 'z', 32: 'a', 33: 'c'}[nr]; return n && !t.includes(n) ? n : null; }
function steinEl(P, b, l) {
  const e = el('div', 'st f-' + b.t + (HUELLE[b.t] ? ' huelle' : '') + (P.sel === b ? ' sel' : '') + (P.fehl === b ? ' fehl' : '')); e._b = b; e._l = l; P.von.set(b, e);
  if (HUELLE[b.t]) { const g = el('div', 'griff'); g.innerHTML = svg(BAU[b.t].d) + (b.t === 'w' ? `<button class="zahl" aria-label="Anzahl">${b.n}×</button>` : ''); e.appendChild(g); const q = el('div', 'liste'); fuellen(P, q, b.b); e.appendChild(q); } else e.innerHTML = svg(BAU[b.t].d);
  if (P.sel === b && !P.lauf) { const w = el('button', 'weg'); w.setAttribute('aria-label', 'Löschen'); w.innerHTML = svg(KREUZ); e.appendChild(w); } return e;
}
function fuellen(P, box, l) { box._l = l; box.innerHTML = ''; l.forEach(b => box.appendChild(steinEl(P, b, l))); }
function marke(P) { P.el.querySelectorAll('.cur').forEach(c => c.remove()); if (P.lauf || P.fertig) return; const box = [...P.el.querySelectorAll('.liste')].find(q => q._l === P.cur.l); if (!box) return; const k = [...box.children].filter(c => c._b); box.insertBefore(el('div', 'cur'), k[P.cur.i] || null); }
function zeichnen(P) {
  P.von = new Map(); for (const k of ['haupt', 'paket']) { if (!P.box[k]) continue; fuellen(P, P.box[k], P[k]); const n = R.zahl(P[k]), v = n >= platz(k); P.anz[k].textContent = n + ' / ' + platz(k); P.anz[k].classList.toggle('voll', v); }
  if (!P.haupt.length && !P.lauf) P.box.haupt.appendChild(Object.assign(el('span', 'leerh'), {textContent: 'Tippe auf die Bausteine'}));
  marke(P); vorrat(P); P.el.classList.toggle('laeuft', !!P.lauf); const los = P.el.querySelector('.los'); los.innerHTML = P.lauf ? '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>Stopp' : '<svg viewBox="0 0 24 24"><path d="M6.5 4v16l13.5-8z"/></svg>Start'; los.classList.toggle('puls', pulsen(P) === 'los');
  P.el.querySelector('.tempo').textContent = TEMPO[tempo] + '×'; for (const [a, z] of [['leeren', !P.haupt.length && !P.paket.length], ['zurueck', !P.alt.length], ['tipp', false]]) { const b = P.el.querySelector(`.akt [data-a="${a}"]`); if (b) b.disabled = !!P.lauf || z; } passen(P);
}
// Bausteine so gross wie möglich, aber alles sichtbar
function passen(P) {
  const pr = P.el.querySelector('.prog'), m = Math.min(innerWidth, innerHeight), gr = Math.round(Math.max(44, Math.min(84, m * .076))); let s = gr;
  const eng = () => pr.scrollHeight > pr.clientHeight + 1 || [...pr.querySelectorAll('.feldx')].some(f => f.scrollHeight > f.clientHeight + 2 || f.scrollWidth > f.clientWidth + 2);
  P.el.style.setProperty('--s', s + 'px'); while (s > 26 && eng()) { s -= 3; P.el.style.setProperty('--s', s + 'px'); }
}
function sagen(P, t, art) { P.sag.innerHTML = t; P.sag.className = 'sag' + (art ? ' ' + art : ''); }
const hinweis = P => sagen(P, L.hilfe || (duell ? 'Bring deinen Roboter ins grüne Tor.' : L.kristalle.length ? 'Sammle alle Kristalle und bring den Roboter ins Tor.' : 'Bring den Roboter ins grüne Tor.'));

// ---------- Tippen und Ziehen ----------
function bedienen(P) {
  const zug = new Map(), d = P.el;
  const ablage = (x, y) => {   // Liste und Stelle unter dem Finger
    const r = d.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null; const pr = d.querySelector('.prog').getBoundingClientRect(); if (x < pr.left - 20 || x > pr.right + 20 || y < pr.top - 30 || y > pr.bottom + 30) return null;
    const f = P.rot ? (q => ({l: -q.right, r: -q.left, o: -q.bottom, u: -q.top})) : (q => ({l: q.left, r: q.right, o: q.top, u: q.bottom})), px = P.rot ? -x : x, py = P.rot ? -y : y;
    let box = null; for (const q of d.querySelectorAll('.feldx,.huelle>.liste')) { const g = f(q.getBoundingClientRect()); if (px >= g.l && px <= g.r && py >= g.o && py <= g.u) box = q.classList.contains('feldx') ? q.querySelector('.liste') : q; } if (!box) box = P.box.haupt;
    const k = [...box.children].filter(c => c._b); let i = k.length; for (let j = 0; j < k.length; j++) { const g = f(k[j].getBoundingClientRect()); if (py < g.o || (py <= g.u && px < (g.l + g.r) / 2)) { i = j; break; } } return {l: box._l, i};
  };
  d.addEventListener('pointerdown', e => {
    if (N.pausiert() || P.lauf || P.fertig || !laeuft) return; const z = e.target, pal = z.closest('.pal button'), st = z.closest('.st'); if (z.closest('.akt, .weg, .wtext')) return;
    if (pal && pal.dataset.n) { merken(P); P.zahl.n = +pal.dataset.n; P.zahl = null; ton.klack(.8); zeichnen(P); return; }
    const o = {x: e.clientX, y: e.clientY, tippZahl: !!z.closest('.zahl')}; if (pal) Object.assign(o, {b: neuB(pal.dataset.t), neu: true, von: pal.querySelector('i')}); else if (st) Object.assign(o, {b: st._b, l: st._l, von: st}); else { const q = z.closest('.huelle>.liste') || (z.closest('.feldx') && z.closest('.feldx').querySelector('.liste')); if (q) { P.cur = {l: q._l, i: q._l.length}; P.sel = null; P.zahl = null; zeichnen(P); } return; }
    e.preventDefault(); try { d.setPointerCapture(e.pointerId); } catch (_) {} zug.set(e.pointerId, o);
  });
  d.addEventListener('pointermove', e => {
    const o = zug.get(e.pointerId); if (!o) return; if (!o.an) {
      if (Math.hypot(e.clientX - o.x, e.clientY - o.y) < 10) return; o.an = true; P.vorher = text(P); P.zahl = null; const s = parseFloat(getComputedStyle(d).getPropertyValue('--s')) || 56, g = o.g = o.neu ? steinEl({von: new Map()}, o.b, []) : o.von.cloneNode(true); g.classList.add('geist'); g.classList.remove('sel', 'fehl'); g.querySelectorAll('.weg').forEach(w => w.remove()); if (P.rot) g.classList.add('dreh'); g.style.setProperty('--s', s + 'px'); document.body.appendChild(g);
      if (!o.neu) { o.l.splice(o.l.indexOf(o.b), 1); P.sel = null; if (!wurzelVon(P, P.cur.l)) P.cur = {l: P.haupt, i: P.haupt.length}; zeichnen(P); } d.classList.add('zieht'); ton.klack(.35);
    }
    const w = o.g.offsetWidth, h = o.g.offsetHeight; o.g.style.left = e.clientX - w / 2 + 'px'; o.g.style.top = e.clientY - h / 2 + 'px'; const a = o.ziel = ablage(e.clientX, e.clientY); if (a) { P.cur = {l: a.l, i: a.i}; marke(P); } else d.querySelectorAll('.cur').forEach(c => c.remove());
  });
  const ende = e => {
    const o = zug.get(e.pointerId); if (!o) return; zug.delete(e.pointerId); d.classList.remove('zieht'); P.fehl = null;
    if (o.an) { o.g.remove(); if (P.lauf || e.type === 'pointercancel') { setzen(P, P.vorher); zeichnen(P); return; } const ok = o.ziel && einfuegen(P, o.b, o.ziel.l, o.ziel.i); if (!ok && !o.neu && o.ziel) setzen(P, P.vorher); else if (!ok && !o.neu) { P.alt.push(P.vorher); ton.wisch(); } if (ok) { P.alt.push(P.vorher); ton.klack(.8); } if (!P.cur.l) P.cur = {l: P.haupt, i: P.haupt.length}; zeichnen(P); return; }
    if (e.type === 'pointercancel') return;
    if (o.neu) { const v = text(P), c = P.cur; if (einfuegen(P, o.b, c.l, Math.min(c.i, c.l.length))) { P.alt.push(v); P.sel = null; ton.klack(.8); if (!duell && P.sag.classList.contains('rot')) hinweis(P); } zeichnen(P); }
    else if (o.tippZahl) { ton.knopf(); P.sel = o.b; P.zahl = P.zahl === o.b ? null : o.b; zeichnen(P); }
    else { ton.knopf(); P.zahl = null; if (P.sel === o.b) P.sel = null; else { P.sel = o.b; P.cur = {l: o.l, i: o.l.indexOf(o.b) + 1}; } zeichnen(P); }
  };
  d.addEventListener('pointerup', ende); d.addEventListener('pointercancel', ende);
  d.addEventListener('click', e => {
    if (e.target.closest('.weg')) { const s = e.target.closest('.st'); if (!P.lauf) loeschen(P, s._b, s._l); return; } const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; ton.knopf();
    if (a === 'los') P.lauf ? stopp(P) : starten(P); else if (a === 'tempo') { tempo = (tempo + 1) % TEMPO.length; T.store.set('tafelrunde.roboter.tempo', tempo); document.querySelectorAll('.tempo').forEach(x => { x.textContent = TEMPO[tempo] + '×'; }); }
    else if (a === 'leeren') { merken(P); P.haupt = []; P.paket = []; P.cur = {l: P.haupt, i: 0}; P.sel = P.zahl = P.fehl = null; zeichnen(P); } else if (a === 'zurueck') { const t = P.alt.pop(); if (t != null) { setzen(P, t); P.zahl = P.fehl = null; zeichnen(P); } } else if (a === 'tipp') tipp(P); else if (a === 'menue') menue(b, P.rot);
  });
}

// ---------- Programm ausführen ----------
function starten(P) {
  if (!laeuft || P.lauf || P.fertig) return; if (!R.zahl(P.haupt)) { sagen(P, 'Lege zuerst Bausteine ins Programm.', 'rot'); ton.fehler(); return; }
  P.sel = P.zahl = P.fehl = null; const b = S.bots[P.i]; S.anfang(b); kristalleZeigen(P, L.kristalle.length); P.lauf = {it: R.lauf(L, P.haupt, P.paket), rest: L.kristalle.length, tiefe: []}; if (!duell) hinweis(P); zeichnen(P); weiter(P, P.lauf);
}
function stopp(P) { if (!P.lauf) return; P.lauf = null; S.tue(S.bots[P.i], {typ: 'weg'}, .45); kristalleZeigen(P, L.kristalle.length); zeichnen(P); }
function leuchten(P, b) { P.el.querySelectorAll('.st.jetzt').forEach(x => x.classList.remove('jetzt')); const e = P.von.get(b); if (!e) return; e.classList.add('jetzt'); for (let p = e.parentElement; p && p !== P.el; p = p.parentElement) if (p.classList.contains('huelle')) p.classList.add('jetzt'); }
function zaehler(P, b, t) { const e = P.von.get(b), z = e && e.querySelector(':scope>.griff>.zahl'); if (z) z.textContent = t; }
function weiter(P, M) {
  if (P.lauf !== M) return; const o = M.it.next().value, bot = S.bots[P.i], g = TEMPO[tempo], los = () => weiter(P, M); if (!o) return;
  if (o.ende) { if (o.ende !== 'halt' && o.ende !== 'ziel') nichts(P, o); return; }
  leuchten(P, o.b);
  if (o.runde) { if (o.b.t === 'w') zaehler(P, o.b, o.runde + '/' + o.b.n); S.tue(bot, {typ: 'pause'}, .12 / g, los); return; }
  if (o.frage) { ton.note(o.ja ? 784 : 392, .12, .05); S.tue(bot, {typ: 'pause'}, .2 / g, los); return; }
  if (o.paket) { ton.note(587, .12, .05); S.tue(bot, {typ: 'pause'}, .16 / g, los); return; }
  const lang = o.ok ? DAUER[o.typ] + (o.weit ? .12 : 0) : .95; if (o.typ === 'v') { ton.klack(.35); if (o.ok) setTimeout(() => P.lauf === M && ton.klack(.25), lang * 500 / g); } else if (o.typ === 'h') setTimeout(() => P.lauf === M && ton.note(o.ok ? 494 : 330, .16, .06), lang * 180 / g); else ton.note(o.typ === 'l' ? 440 : 466, .09, .035);
  if (!o.ok) { P.lauf = null; P.fehl = o.b; ton.fehler(); const huepf = ['hoch', 'tief'].includes(o.grund); sagen(P, huepf && !L.erlaubt.includes('h') ? 'So geht es hier nicht weiter.' : GRUND[o.grund] || 'Das geht nicht.', 'rot'); zeichnen(P); S.tue(bot, o, lang, () => { if (!P.lauf && !P.fertig) zuruecksetzen(P); }); return; }
  S.tue(bot, o, lang / g, () => { if (P.lauf !== M) return; if (o.kristall != null) { M.rest--; const auf = S.kristall(bot, o.kristall), q = S.kopf(bot); T.funken(q.x, q.y, 26, '255,210,95'); ton.note(1319, .35, .07); setTimeout(() => ton.note(1760, .5, .05), 70); kristalleZeigen(P, M.rest); if (auf) setTimeout(() => { ton.note(523, .5, .06); ton.note(784, .7, .06); }, 200); } if (o.ziel) amZiel(P); else weiter(P, M); });
}
function zuruecksetzen(P) { S.tue(S.bots[P.i], {typ: 'weg'}, .5); kristalleZeigen(P, L.kristalle.length); }
function nichts(P, o) {
  P.lauf = null; const bot = S.bots[P.i]; bot.laune = 'ups'; ton.fehler();
  sagen(P, o.ende === 'endlos' ? 'Der Roboter kommt so nie an: Das wiederholt sich endlos.' : o.ende === 'tief' ? 'Das Paket ruft sich selbst auf.' : o.da && o.rest ? `Am Tor, aber es ${o.rest === 1 ? 'fehlt noch 1 Kristall' : `fehlen noch ${o.rest} Kristalle`}.` : 'Das Programm ist zu Ende, aber er ist noch nicht im Tor.', 'rot'); zeichnen(P);
  S.tue(bot, {typ: 'pause'}, 1.1, () => { if (!P.lauf && !P.fertig) zuruecksetzen(P); }); bot.laune = 'ups';
}
function amZiel(P) {
  P.lauf = null; P.fertig = true; const bot = S.bots[P.i], q = S.kopf(bot); T.funken(q.x, q.y, 90, '95,255,158'); ton.sieg(); S.tue(bot, {typ: 'sieg'}, 1.7); P.el.classList.add('sieg');
  if (duell) punkt(P); else geschafft(P); zeichnen(P);
}
const sterne = P => { const n = R.zahl(P.haupt) + R.zahl(P.paket), s = n <= L.best ? 3 : n <= L.best + 2 ? 2 : 1; return P.tipps ? Math.min(2, s) : s; };
function geschafft(P) {
  laeuft = false; const n = R.zahl(P.haupt) + R.zahl(P.paket), s = sterne(P), jetzt = nr, sp = SPIELER[0], neu = N.rekord(SPIEL, sp, jetzt, true); N.geloest(SPIEL, sp); standSetzen(a => { a.s[jetzt] = Math.max(a.s[jetzt] || 0, s); a.n = jetzt + 1; }); sagen(P, 'Geschafft!', 'gut');
  const mehr = n > L.best ? `Es geht auch mit ${L.best} Bausteinen.` : n < L.best ? 'Kürzer als meine Lösung!' : 'Kürzer geht es nicht.', rek = sp.p ? Math.max(jetzt, (T.profile.hol(sp.p.id).rekord || {})[SPIEL] || 0) : 0;
  uhr = setTimeout(() => N.ende({titel: `Stufe ${jetzt} geschafft!`, text: `<span style="font-size:1.6em;letter-spacing:.15em;color:#ffd25f">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span><br>${n} Bausteine. ${mehr}${P.tipps ? `<br><small>Mit Tipp gibt es höchstens 2 Sterne.</small>` : ''}`,
    zeilen: sp.p ? [{name: sp.name, wert: 'Rekord: Stufe ' + rek, neu: neu && jetzt > 1, farbe: sp.farbe}] : [], neuText: s < 3 ? 'Nochmal versuchen' : 'Stufen', neu: () => (s < 3 ? stufeLaden(jetzt, text(P)) : (stufeLaden(jetzt + 1), stufenwahl())), nochmalText: 'Nächste Stufe', nochmal: () => stufeLaden(jetzt + 1), doppelt: N.gegenueber()}), 1750);
}

// Tipp: den nächsten richtigen Baustein der Musterlösung legen
const reihe = (l, t = 0) => l.flatMap(b => [b.t + (b.n || '') + '.' + t, ...(b.b ? reihe(b.b, t + 1) : [])]);
const teil = (l, z) => { const o = []; for (const b of l) { if (z.n <= 0) break; z.n--; const c = {t: b.t}; if (b.n) c.n = b.n; if (b.b) c.b = teil(b.b, z); o.push(c); } return o; };
function tipp(P) {
  for (const k of L.loesung.paket.length ? ['paket', 'haupt'] : ['haupt']) { const sol = L.loesung[k], a = reihe(sol), m = reihe(P[k]); let i = 0; while (i < a.length && i < m.length && a[i] === m[i]) i++; if (i === a.length && m.length === a.length) continue; merken(P); P[k] = teil(sol, {n: Math.min(a.length, i + 1)}); P.tipps++; P.sel = P.zahl = P.fehl = null; let l = P[k]; while (l.length && l[l.length - 1].b && i + 1 < a.length && +a[i + 1].split('.')[1] > 0) { const q = l[l.length - 1].b; l = q; if (!q.length) break; } P.cur = {l, i: l.length}; ton.tipp(); sagen(P, i < m.length ? 'Ab hier anders. «Zurück» holt dein Programm wieder.' : 'So geht es weiter.'); zeichnen(P); return; }
  sagen(P, 'Alles richtig. Tippe auf <b>Start</b>.', 'gut');
}

// ---------- Stufen ----------
function kristalleZeigen(P, rest) { if (duell) return; const k = kopf.querySelector('.krist'); if (k) [...k.children].forEach((s, i) => s.classList.toggle('da', i < L.kristalle.length - rest)); }
function aufraeumen() { clearTimeout(uhr); document.querySelectorAll('.nende, .pmenue, .stufen, .geist').forEach(o => o.remove()); werke.innerHTML = ''; W = []; }
function stufeLaden(n, programm) {
  aufraeumen(); nr = n; duell = false; L = R.stufe(n); laeuft = true; standSetzen(a => { a.n = n; });
  kopf.className = 'an'; kopf.innerHTML = N.knopf('menue', 'menue', 'Menü') + `<div class="tit"><small>${n > R.STUFEN.length ? 'Freie Stufen' : esc(R.kapitel(n))}</small><b>${n} · ${esc(L.titel)}</b></div><div class="krist">${KRIST.repeat(L.kristalle.length > 8 ? 0 : L.kristalle.length)}</div>` + N.knopf('stufen', GITTER, 'Stufen');
  W = [werkstatt(SPIELER[0], 0)]; if (programm) setzen(W[0], programm); S.laden(L, {farben: ['#2fd6ff']}); anordnen(); hinweis(W[0]); W.forEach(zeichnen);
}
function neueWahl() { aufraeumen(); laeuft = false; L = null; kopf.className = ''; karte.zeigen(); }
kopf.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return; ton.knopf(); if (b.dataset.a === 'menue') menue(b, 0); else stufenwahl(); });
function menue(b, rot) { N.menue(b, duell ? [{n: 'Andere Aufgabe', f: () => runde()}, {n: 'Neue Wahl', f: neueWahl}] : [{n: 'Stufen', f: stufenwahl}, {n: 'Stufe neu beginnen', f: () => stufeLaden(nr)}, {n: 'Neue Wahl', f: neueWahl}], rot); }
function stufenwahl() {
  document.querySelectorAll('.stufen').forEach(o => o.remove()); const st = standVon(wer()), K = []; R.STUFEN.forEach((q, i) => { if (q.k) K.push({n: q.k, l: []}); K[K.length - 1].l.push(i + 1); }); const hoch = Math.max(40, ...Object.keys(st.s).map(Number)); K.push({n: 'Freie Stufen', l: Array.from({length: Math.max(6, hoch - 40 + 2)}, (_, i) => 41 + i).slice(-12)});
  const o = el('div', 'stufen'); o.innerHTML = `<div class="kasten"><header><h2>Stufen</h2>${N.knopf('zu', 'kreuz', 'Schliessen')}</header><div class="kaps">${K.map(k => `<div><h3>${esc(k.n)}</h3><div class="reihe">${k.l.map(n => `<button data-stufe="${n}" class="${st.s[n] ? 'fertig' : ''}${n === nr ? ' jetzt' : ''}" aria-label="Stufe ${n}">${n}<small>${'★'.repeat(st.s[n] || 0)}</small></button>`).join('')}</div></div>`).join('')}</div></div>`; document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
  o.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.stufe) { ton.knopf(); stufeLaden(+b.dataset.stufe); } else if (b || e.target === o) { ton.knopf(); o.remove(); } });
}

// ---------- Duell ----------
const BEREICH = {leicht: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], mittel: [10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 23], schwer: [18, 19, 21, 23, 24, 25, 26, 27, 30, 32, 33, 34, 36, 37]};
function runde() {
  aufraeumen(); duell = true; rundeZu = false; if (!runden.length) { const l = BEREICH[E.opt.schwer] || BEREICH.mittel; runden = l.map(n => [n, Math.random()]).sort((a, b) => a[1] - b[1]).map(x => x[0]); }
  nr = runden.pop(); L = R.spiegel(nr, Math.random() < .5); laeuft = true; kopf.className = ''; W = SPIELER.map((sp, i) => werkstatt(sp, i)); S.laden(L, {farben: SPIELER.map((s, i) => N.FARBEN[i]), vonOben: N.gegenueber()}); anordnen(); W.forEach(P => { hinweis(P); punkteZeigen(P); zeichnen(P); }); N.banner('Aufgabe ' + (punkte[0] + punkte[1] + 1));
}
function punkteZeigen(P) { P.el.querySelectorAll('.pkt i').forEach((x, j) => x.classList.toggle('an', j < punkte[P.i])); }
function punkt(P) {
  if (rundeZu) return; rundeZu = true; laeuft = false; punkte[P.i]++; W.forEach(q => { punkteZeigen(q); if (q !== P) { if (q.lauf) stopp(q); sagen(q, `${esc(P.sp.name)} war schneller.`); } }); sagen(P, 'Punkt für dich!', 'gut'); N.banner(P.sp.name + ' ist am Ziel!', document.body, 1.8);
  uhr = setTimeout(() => { if (punkte[P.i] < PUNKTE) { runde(); return; } const r = N.duell(SPIEL, SPIELER[0], SPIELER[1], P.i ? 0 : 1); N.ende({titel: P.sp.name + ' gewinnt!', text: `${punkte[P.i]} zu ${punkte[1 - P.i]} Punkte`, zeilen: SPIELER.map((s, i) => ({name: s.name + (i === P.i ? ' ★' : ''), farbe: s.farbe, wert: punkte[i] + (r[i] ? `  (${r[i].diff >= 0 ? '+' : ''}${r[i].diff} Elo)` : '')})), doppelt: N.gegenueber(), nochmalText: 'Revanche', nochmal: () => { punkte = [0, 0]; runde(); }, neu: neueWahl}); }, 2600);
}

// ---------- Anordnung ----------
function anordnen() {
  if (!L || !W.length) return; const w = innerWidth, h = innerHeight, m = Math.min(w, h), r = Math.max(8, m * .014), hoch = h > w * 1.02, hf = duell ? 0 : kopf.offsetHeight, zu = (P, x, y, b, t, rot) => { Object.assign(P.el.style, {left: x + 'px', top: y + 'px', width: b + 'px', height: t + 'px'}); P.rot = rot; P.el.classList.toggle('dreh', !!rot); P.el.classList.toggle('breit', b > t * 1.75 && b > 560); P.el.classList.toggle('knapp', t < 400 && b < 560 && L.erlaubt.length > 6); }; let f;
  if (!duell) { if (hoch) { const t = Math.min(h * (h < 760 ? .56 : .52), Math.max(470, Math.min(820, w * .86))), b = Math.min(w - 2 * r, 1000); zu(W[0], (w - b) / 2, h - t - r, b, t, 0); f = {x: 0, y: hf, w, h: h - t - r - hf}; } else { const b = Math.min(Math.max(w * .35, Math.min(400, w * .5)), 680); zu(W[0], w - b - r, r, b, h - 2 * r, 0); f = {x: 0, y: hf * .8, w: w - b - r, h: h - hf * .8 - r}; } kopf.style.width = hoch ? '100%' : f.w + 'px'; }
  else if (hoch || N.gegenueber()) { const t = Math.min(h * (hoch ? .335 : .33), 640), b = Math.min(w - 2 * r, 1300), dr = N.gegenueber() ? 180 : 0; zu(W[0], (w - b) / 2, h - t - r, b, t, 0); zu(W[1], (w - b) / 2, r, b, t, dr); f = {x: 0, y: t + r, w, h: h - 2 * t - 2 * r}; }
  else { const b = Math.max(250, Math.min(w * .32, 560)); zu(W[0], r, r, b, h - 2 * r, 0); zu(W[1], w - b - r, r, b, h - 2 * r, 0); f = {x: b + r, y: 0, w: w - 2 * b - 2 * r, h}; }
  S.einpassen(f);
}
addEventListener('resize', () => { if (!L) return; anordnen(); W.forEach(zeichnen); });
// Bühne drehen
{ const F = new Map(); let tip = 0; cv.addEventListener('pointerdown', e => { if (!L) return; F.set(e.pointerId, [e.clientX, e.clientY]); const t = performance.now(); if (t - tip < 320) S.gerade(); tip = t; W.forEach(P => { if (P.sel || P.zahl) { P.sel = P.zahl = null; zeichnen(P); } }); }); addEventListener('pointermove', e => { const p = F.get(e.pointerId); if (!p || !L) return; const q = [e.clientX, e.clientY]; if (F.size === 1) S.drehen(q[0] - p[0], q[1] - p[1]); F.set(e.pointerId, q); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => F.delete(e.pointerId)); }

T.tick.push((now, dt) => { if (S) S.bild(document.querySelector('.pmenue, .rg, .ovl.on') ? 0 : Math.min(dt, .05)); });

karte = N.startkarte({
  id: SPIEL, titel: 'Roboter-Labor', sub: 'Programmieren lernen', icon: (window.NEONART || {}).roboter,
  modi: [{v: '1', n: 'Allein', d: '40 Stufen', sitze: 1}, {v: '2', n: 'Zu zweit', d: 'wer ist zuerst da?', sitze: 2}],
  optionen: [{k: 'schwer', n: 'Aufgaben', w: [{v: 'leicht', n: 'Leicht', d: 'gehen, drehen, hüpfen'}, {v: 'mittel', n: 'Mittel', d: 'mit Wiederholen'}, {v: 'schwer', n: 'Schwer', d: 'mit Paket und Farben'}], std: 0, wenn: e => e.modus === '2'}],
  wert: p => { const r = (p.rekord || {})[SPIEL], e = (p.elo || {})[SPIEL]; return (r != null ? 'Rekord: Stufe ' + r : 'noch keine Stufe gelöst') + (e != null ? ' · ' + e + ' Elo' : ''); },
  info: e => { if (e.modus === '2') return `Beide bekommen die gleiche Aufgabe und programmieren gleichzeitig. Wer zuerst im Tor ist, holt den Punkt. ${PUNKTE} Punkte gewinnen.`; const id = (e.sitze[0] || {}).id; return `Lege Bausteine aneinander und bring den Roboter ins grüne Tor.<br>Du beginnst bei <b>Stufe ${standVon(id && id !== 'gast' ? id : 'gast').n}</b>.`; },
  los: (e, spieler) => { E = e; SPIELER = spieler; if (spieler.length === 2) { punkte = [0, 0]; runden = []; runde(); } else stufeLaden(standVon(wer()).n); }
});
T.start(); if (!S) document.querySelector('#start .ninfo').innerHTML = 'Dieses Gerät kann das 3D-Bild leider nicht zeigen.';
window.__ready = true;
window.__roboter = {S, get W() { return W; }, get L() { return L; }, get nr() { return nr; }, get laeuft() { return laeuft; }, get punkte() { return punkte; }, stufeLaden, starten, stopp, zeichnen, tipp, setzen: (i, t) => { setzen(W[i], t); zeichnen(W[i]); }, loesung: () => R.schreiben(L.loesung.haupt) + '|' + R.schreiben(L.loesung.paket), tempo: n => { tempo = n; }, text: i => text(W[i])};
})();
