// Gemeinsame Bausteine aller Spiele der Tafelrunde:
// Holz, Ton, Spielerprofile mit Elo, Bildschirmtastatur, Spielerwahl, Funken, Rückweg zur Sammlung.
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
// Grosser Speicher (IndexedDB) für Fotos und als zweite Kopie der Spielerprofile
const db = (() => {
  let offen = null;
  const auf = () => offen || (offen = new Promise((res, rej) => {
    const r = indexedDB.open('tafelrunde', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('daten');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = (modus, fn) => auf().then(d => new Promise((res, rej) => {
    const t = d.transaction('daten', modus), q = fn(t.objectStore('daten'));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
  }));
  return {get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k))};
})();
const SICHER = ['tafelrunde.spieler', 'tafelrunde.rekorde']; // Profile, Elo, Siege, Rekorde: doppelt halten
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) {
    const s = JSON.stringify(v), t = Date.now();
    try { localStorage.setItem(k, s); if (SICHER.includes(k)) localStorage.setItem(k + '.zeit', String(t)); } catch (e) { /* voll: die Kopie im grossen Speicher bleibt */ }
    if (SICHER.includes(k)) db.set(k, {s, t}).catch(() => {});
  }
};
// Beim Laden: altes Puzzle-Foto aus dem kleinen Speicher umziehen (sonst ist er voll und Namen gehen verloren),
// fehlende Profile aus der Kopie zurückholen
(async () => {
  try {
    const f = localStorage.getItem('tafelrunde.puzzle.foto');
    if (f) { await db.set('tafelrunde.puzzle.foto', f); localStorage.removeItem('tafelrunde.puzzle.foto'); }
  } catch (e) { /* ohne grossen Speicher */ }
  // der neuere Stand gewinnt
  for (const k of SICHER) {
    try {
      const kopie = await db.get(k), hier = localStorage.getItem(k), th = +(localStorage.getItem(k + '.zeit') || 0);
      if (kopie && kopie.s && (!hier || kopie.t > th)) { localStorage.setItem(k, kopie.s); localStorage.setItem(k + '.zeit', String(kopie.t)); }
      else if (hier && (!kopie || th > kopie.t || (!th && kopie.s !== hier))) db.set(k, {s: hier, t: th || Date.now()}).catch(() => {});
    } catch (e) { /* ohne grossen Speicher */ }
  }
})();

// ---------- Holz (gleiche Maserung wie die Kassette) ----------
function vnoise(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const perm = new Uint8Array(512), val = new Float32Array(256);
  for (let i = 0; i < 256; i++) { perm[i] = i; val[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = val[perm[X + perm[Y]]], b = val[perm[X + 1 + perm[Y]]], c = val[perm[X + perm[Y + 1]]], d = val[perm[X + 1 + perm[Y + 1]]];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function holz(w, h, o) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), r = rng(o.seed), nz = vnoise(o.seed + 3), nz2 = vnoise(o.seed + 17);
  g.fillStyle = o.base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const x = r() * w, y = r() * h, rad = (.3 + r() * .5) * Math.max(w, h), col = r() < .55 ? o.dark : o.light;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${col},${(.06 + r() * .08).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  const D = (x, y0) => (nz(x / w * o.fx, y0 / h * o.fy) - .5) * o.amp * h +
    (nz2(x / w * o.fx * 2.1, y0 / h * o.fy * 4.5) - .5) * o.amp * .8 * h + Math.sin(x / w * 6.283 * o.wv + y0 / h * 7.1) * o.amp2 * h;
  const line = (y0, lw, col, a, step) => {
    g.beginPath();
    for (let x = -12; x <= w + 12; x += step) { const y = y0 + D(x, y0); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.lineWidth = lw; g.strokeStyle = `rgba(${col},${a.toFixed(3)})`; g.stroke();
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < o.bands; i++) line(r() * h * 1.3 - h * .15, h * (.006 + r() * .028), r() < .6 ? o.dark : o.light, .04 + r() * .1, 10);
  const nf = Math.round(h * o.fib);
  for (let i = 0; i < nf; i++) line(r() * h * 1.3 - h * .15, .5 + r() * 1.1, r() < .62 ? o.dark : o.light, .05 + r() * .08, 6);
  for (let b = 0; b < 3; b++) {
    g.beginPath();
    const np = Math.round(w * h * o.pores / 3);
    for (let i = 0; i < np; i++) {
      const x = r() * w, y0 = r() * h, len = 3 + r() * 10, y = y0 + D(x, y0);
      g.moveTo(x, y); g.lineTo(x + len, y + D(x + len, y0) - D(x, y0));
    }
    g.lineWidth = .9 + b * .3; g.strokeStyle = `rgba(${o.dark},${(.1 + b * .07).toFixed(2)})`; g.stroke();
  }
  return c;
}

// ---------- Tisch: Holz, Lampenlicht und schwebender Staub (ständig leise in Bewegung) ----------
// Seiten mit <body class="neon"> gehören zum Zukunft-Modus: dunkles Glas mit Lichtraster statt Holz
const NEON = document.body.classList.contains('neon');
function neonGrund(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#060a1c'); bg.addColorStop(.5, '#0a0820'); bg.addColorStop(1, '#04101a');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  [[.15, .2, '70,120,255'], [.85, .3, '190,70,255'], [.6, .9, '30,210,230']].forEach(([x, y, f]) => {
    const r = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, Math.max(w, h) * .55);
    r.addColorStop(0, `rgba(${f},.16)`); r.addColorStop(1, `rgba(${f},0)`); g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  const s = Math.max(28, Math.min(w, h) / 22);
  g.strokeStyle = 'rgba(120,200,255,.06)'; g.lineWidth = 1;
  for (let x = (w / 2) % s; x < w; x += s) { g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, h); g.stroke(); }
  for (let y = (h / 2) % s; y < h; y += s) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(w, y + .5); g.stroke(); }
  g.fillStyle = 'rgba(140,220,255,.16)';
  for (let x = (w / 2) % s; x < w; x += s) for (let y = (h / 2) % s; y < h; y += s) g.fillRect(x - .5, y - .5, 2, 2);
  return c;
}
const TISCH = {c: null, g: null, w: 0, h: 0, motes: [], bg: null, on: true};
function tischBauen() {
  const c = TISCH.c = $('#tisch') || document.body.insertBefore(el('canvas'), document.body.firstChild);
  c.id = 'tisch';
  const W = innerWidth, H = innerHeight;
  if (W === TISCH.w && H === TISCH.h) return;
  TISCH.w = W; TISCH.h = H;
  TISCH.bg = NEON ? neonGrund(W, H) : holz(W, H, {seed: 3, base: '#2a170b', dark: '8,4,2', light: '120,76,40', fx: 1.2, fy: 3.5, amp: .05, amp2: .014, wv: 1.3, bands: 46, fib: 1.15, pores: .0012});
  const d = Math.min(devicePixelRatio || 1, 1.5);
  c.width = Math.round(W * d); c.height = Math.round(H * d); TISCH.d = d;
  TISCH.g = c.getContext('2d');
  const r = rng(77), n = Math.round(clamp(W * H / 30000, 20, 70));
  TISCH.motes = Array.from({length: n}, () => ({x: r(), y: r(), s: .6 + r() * 1.6, v: .3 + r() * .7, p: r() * 6.28, gold: r() < .5}));
}
function tischMalen(now) {
  const {g, c, bg, d} = TISCH; if (!g) return;
  const W = TISCH.w, H = TISCH.h, t = now / 1000;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.drawImage(bg, 0, 0, W, H);
  // Lampenkegel atmet ganz leicht (Zukunft: kühles Leuchten in Türkis und Violett)
  const lx = W * (.5 + .02 * Math.sin(t * .13)), ly = H * (.46 + .02 * Math.cos(t * .11)), R = Math.max(W, H) * .75;
  const l = g.createRadialGradient(lx, ly, 0, lx, ly, R);
  if (NEON) { l.addColorStop(0, `rgba(60,160,255,${(.07 + .012 * Math.sin(t * .7)).toFixed(3)})`); l.addColorStop(.55, 'rgba(150,60,255,.03)'); l.addColorStop(1, 'rgba(0,0,0,.5)'); }
  else { l.addColorStop(0, `rgba(255,206,140,${(.11 + .015 * Math.sin(t * .7)).toFixed(3)})`); l.addColorStop(.55, 'rgba(255,180,110,.03)'); l.addColorStop(1, 'rgba(0,0,0,.55)'); }
  g.fillStyle = l; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (const m of TISCH.motes) {
    const x = ((m.x + Math.sin(t * .05 * m.v + m.p) * .03 + t * .004 * m.v) % 1) * W, y = ((m.y - t * .006 * m.v) % 1 + 1) % 1 * H;
    const a = (.25 + .25 * Math.sin(t * m.v + m.p)) * clamp(1 - Math.hypot(x - lx, y - ly) / R);
    if (NEON) g.fillStyle = m.gold ? `rgba(90,230,255,${(a * .8).toFixed(3)})` : `rgba(255,110,230,${(a * .6).toFixed(3)})`;
    else g.fillStyle = m.gold ? `rgba(255,214,150,${a.toFixed(3)})` : `rgba(200,230,255,${(a * .7).toFixed(3)})`;
    g.beginPath(); g.arc(x, y, m.s, 0, 6.283); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- Ton (synthetisch, keine Dateien) ----------
const AU = {c: null, out: null, nb: null, on: store.get('tafelrunde.ton2', true)};
function ac() {
  if (!AU.on) return null;
  try {
    if (!AU.c) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      AU.c = new C(); AU.out = AU.c.createGain(); AU.out.gain.value = .6; AU.out.connect(AU.c.destination);
    }
    if (AU.c.state === 'suspended') AU.c.resume().catch(() => {});
  } catch (e) { return null; }
  return AU.c.state === 'running' ? AU.c : null;
}
function tone(fr, dur, type, vol, delay = 0, att = .004, fr2 = 0) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(fr, t0);
  if (fr2) o.frequency.exponentialRampToValueAtTime(fr2, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + att); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g); g.connect(AU.out); o.start(t0); o.stop(t0 + dur + .05);
}
function noise(dur, vol, ftype, f1, f2 = 0, delay = 0, qv = .9) {
  const c = ac(); if (!c) return;
  if (!AU.nb) {
    AU.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const dd = AU.nb.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
  }
  const t0 = c.currentTime + delay, src = c.createBufferSource(), bq = c.createBiquadFilter(), g = c.createGain();
  src.buffer = AU.nb; bq.type = ftype; bq.Q.value = qv; bq.frequency.setValueAtTime(f1, t0);
  if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(.02, dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  src.connect(bq); bq.connect(g); g.connect(AU.out); src.start(t0); src.stop(t0 + dur + .05);
}
const ton = {
  taste: () => { noise(.018, .1, 'highpass', 3000); tone(1800, .03, 'triangle', .02); },
  knopf: () => { tone(185, .12, 'sine', .26); tone(370, .05, 'triangle', .06); noise(.03, .1, 'lowpass', 1800); },
  heben: () => { noise(.05, .05, 'bandpass', 1400, 2400, 0, 2); },
  setzen: () => { tone(210, .09, 'sine', .3); noise(.028, .2, 'bandpass', 1900, 0, 0, 1.4); tone(620, .04, 'triangle', .04); },
  schlagen: () => { tone(160, .14, 'sine', .36); noise(.04, .26, 'bandpass', 1500, 0, 0, 1.2); noise(.03, .16, 'bandpass', 2400, 0, .06, 1.4); tone(240, .08, 'sine', .18, .06); },
  schach: () => [988, 1480].forEach((f, i) => tone(f, 1.1, 'sine', .07 / (1 + i * .5), i * .05, .006)),
  fehler: () => { tone(120, .16, 'sine', .22); tone(96, .2, 'sine', .14, .08); },
  tipp: () => [1319, 1760, 2349].forEach((f, i) => tone(f, 1.3, 'sine', .045 / (1 + i * .4), i * .06, .01)),
  sieg: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 1.6, 'sine', .07, i * .11, .01)); tone(65, 1.2, 'sine', .14, 0, .02); noise(.9, .06, 'bandpass', 900, 3600, .1, 2); },
  remis: () => { tone(587, 1.2, 'sine', .06); tone(880, 1.2, 'sine', .04, .15); },
  uhr: () => { noise(.012, .12, 'highpass', 4200); tone(2600, .02, 'square', .012); },
  wisch: () => { noise(.4, .08, 'bandpass', 600, 2400, 0, .8); },
  // Würfel: Klappern im Becher, Aufprall auf Samt
  rassel: (n = 9) => { for (let i = 0; i < n; i++) { const d = i * .045 + Math.random() * .03; noise(.02, .09 + Math.random() * .06, 'bandpass', 2200 + Math.random() * 1600, 0, d, 2.2); tone(900 + Math.random() * 700, .02, 'triangle', .012, d); } },
  klack: (v = 1) => { tone(150 + Math.random() * 40, .07, 'sine', .16 * v); noise(.025, .14 * v, 'bandpass', 1300 + Math.random() * 500, 0, 0, 1.6); },
  eintrag: () => { tone(523, .5, 'sine', .07); tone(784, .6, 'sine', .05, .07); noise(.06, .05, 'highpass', 3000); },
  note: (fr, dur = .4, vol = .1) => { tone(fr, dur, 'sine', vol, 0, .008); tone(fr * 2, dur * .6, 'triangle', vol * .22, 0, .008); }
};
function tonAn(v) { if (v != null) { AU.on = v; store.set('tafelrunde.ton2', v); } return AU.on; }
document.addEventListener('pointerdown', () => ac(), {passive: true});

// ---------- Spielerprofile und Elo ----------
const FARBEN = ['#e0b44c', '#5aa0e6', '#d9534f', '#58b37a', '#a678d6', '#e08a3c', '#4cc3c0', '#d66fa3'];
const profile = {
  alle: () => store.get('tafelrunde.spieler', []),
  speichern: list => store.set('tafelrunde.spieler', list),
  hol: id => profile.alle().find(p => p.id === id) || null,
  neu(name) {
    const list = profile.alle();
    name = name.charAt(0).toUpperCase() + name.slice(1);
    const p = {id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), name, farbe: FARBEN[list.length % FARBEN.length],
      elo: {}, partien: {}, siege: {}, zuletzt: Date.now()};
    list.push(p); profile.speichern(list); return p;
  },
  aendern(p) { const list = profile.alle(), i = list.findIndex(x => x.id === p.id); if (i >= 0) { list[i] = p; profile.speichern(list); } },
  entfernen(id) { profile.speichern(profile.alle().filter(p => p.id !== id)); },
  elo: (p, spiel) => (p && p.elo && p.elo[spiel]) || 1200,
  partien: (p, spiel) => (p && p.partien && p.partien[spiel]) || 0
};
const elo = {
  erwartet: (a, b) => 1 / (1 + Math.pow(10, (b - a) / 400)),
  k: n => n < 20 ? 40 : 32,
  // Ergebnis aus Sicht von a: 1 Sieg, .5 Remis, 0 Niederlage. Rückgabe: neue Zahl für a.
  neu: (a, b, score, k) => Math.round(a + k * (score - 1 / (1 + Math.pow(10, (b - a) / 400))))
};
// Partie verbuchen. spieler: [{id|null, elo}], ergebnis aus Sicht von spieler[0]. Gibt Änderungen zurück.
function verbuchen(spiel, a, b, score) {
  const out = [null, null];
  const ra = a.cpuElo || profile.elo(a.p, spiel), rb = b.cpuElo || profile.elo(b.p, spiel);
  [[a, ra, rb, score, 0], [b, rb, ra, 1 - score, 1]].forEach(([x, r1, r2, sc, i]) => {
    if (!x.p) return;
    const p = profile.hol(x.p.id); if (!p) return;
    const n = profile.partien(p, spiel), neu = elo.neu(r1, r2, sc, elo.k(n));
    p.elo[spiel] = neu; p.partien[spiel] = n + 1; p.siege = p.siege || {};
    if (sc === 1) p.siege[spiel] = (p.siege[spiel] || 0) + 1;
    p.zuletzt = Date.now(); profile.aendern(p);
    out[i] = {alt: r1, neu, diff: neu - r1};
  });
  return out;
}

// ---------- Überlagerung (Dialog), auf Wunsch zu einer Tischseite gedreht ----------
// haelfte 'o' / 'u': nur die obere bzw. untere Bildschirmhälfte, damit zwei Spieler gleichzeitig wählen können
function ueberlagerung(rot, cls, haelfte) {
  const o = el('div', 'ovl ' + (cls || '') + (haelfte ? ' halb ' + haelfte : ''));
  const box = el('div', 'ovlbox');
  if (rot) box.style.transform = `rotate(${rot}deg)`;
  o.appendChild(box); document.body.appendChild(o);
  requestAnimationFrame(() => o.classList.add('on'));
  o.zu = () => { o.classList.remove('on'); setTimeout(() => o.remove(), 320); };
  return [o, box];
}

// ---------- Bildschirmtastatur (QWERTZ, Schweizer Umlaute) ----------
const REIHEN = ['1234567890', 'qwertzuiopü', 'asdfghjklöä', '⇧yxcvbnm⌫'];
function tastatur({titel = 'Name eingeben', wert = '', rot = 0, max = 14, haelfte = null} = {}) {
  return new Promise(res => {
    const [o, box] = ueberlagerung(rot, 'tast', haelfte);
    let v = wert, gross = !wert;
    box.innerHTML = `<div class="ttl">${esc(titel)}</div><div class="feld"><span class="txt"></span><span class="cur"></span></div><div class="keys"></div>
      <div class="acts"><button class="ghost ab">Abbrechen</button><button class="brass ok">Fertig</button></div>`;
    const txt = $('.txt', box), keys = $('.keys', box), ok = $('.ok', box);
    const zeigen = () => {
      txt.textContent = v; ok.disabled = !v.trim();
      keys.querySelectorAll('.k1').forEach(k => { k.textContent = gross ? k.dataset.k.toUpperCase() : k.dataset.k; });
      $('.shift', keys).classList.toggle('an', gross);
    };
    REIHEN.forEach(r => {
      const row = el('div', 'row');
      for (const ch of r) {
        const b = el('button', ch === '⇧' ? 'key shift' : ch === '⌫' ? 'key del' : 'key k1');
        b.dataset.k = ch; b.textContent = ch; row.appendChild(b);
      }
      keys.appendChild(row);
    });
    const last = el('div', 'row');
    for (const [k, l] of [['-', '-'], [' ', 'Leerschlag'], ['.', '.']]) { const b = el('button', k === ' ' ? 'key space' : 'key k1'); b.dataset.k = k; b.textContent = l; last.appendChild(b); }
    keys.appendChild(last);
    const tippe = k => {
      ton.taste();
      if (k === '⇧') gross = !gross;
      else if (k === '⌫') v = v.slice(0, -1);
      else if (v.length < max) { v += gross ? k.toUpperCase() : k; gross = k === ' ' || k === '-'; }
      zeigen();
    };
    keys.addEventListener('click', e => { const b = e.target.closest('.key'); if (b) tippe(b.dataset.k); });
    const fertig = val => { removeEventListener('keydown', kd); o.zu(); res(val); };
    const kd = e => {
      if (e.key === 'Enter' && v.trim()) fertig(v.trim());
      else if (e.key === 'Escape') fertig(null);
      else if (e.key === 'Backspace') { v = v.slice(0, -1); zeigen(); }
      else if (e.key.length === 1 && v.length < max) { v += e.key; gross = false; zeigen(); }
    };
    addEventListener('keydown', kd);
    $('.ab', box).onclick = () => { ton.knopf(); fertig(null); };
    ok.onclick = () => { ton.knopf(); fertig(v.trim()); };
    zeigen();
  });
}

// ---------- Spielerwahl: gespeicherte Spieler, neuer Spieler, Gast ----------
function spielerWahl({titel = 'Wer spielt?', rot = 0, spiel = '', ausser = [], info = null, haelfte = null} = {}) {
  return new Promise(res => {
    const [o, box] = ueberlagerung(rot, 'wahl', haelfte);
    const zeichne = () => {
      const list = profile.alle().filter(p => !ausser.includes(p.id)).sort((a, b) => (b.zuletzt || 0) - (a.zuletzt || 0));
      box.innerHTML = `<div class="ttl">${esc(titel)}</div><div class="liste">` +
        list.map(p => `<button class="pl" data-id="${p.id}"><i style="--f:${p.farbe}">${esc(p.name[0] || '?')}</i><b>${esc(p.name)}</b>` +
          (info ? `<small>${esc(info(p))}</small>` : spiel ? `<small>${profile.elo(p, spiel)} Elo · ${profile.partien(p, spiel)} Partien</small>` : '') + '</button>').join('') +
        `<button class="pl neu"><i>+</i><b>Neuer Spieler</b><small>Name eintippen</small></button>
         <button class="pl gast"><i>?</i><b>Gast</b><small>ohne Wertung</small></button></div>
         <div class="acts"><button class="ghost ab">Abbrechen</button></div>`;
      box.querySelectorAll('.pl').forEach((b, i) => { b.style.setProperty('--i', i); });
    };
    zeichne();
    box.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      ton.knopf();
      if (b.classList.contains('ab')) { o.zu(); res(null); }
      else if (b.classList.contains('gast')) { o.zu(); res({gast: true}); }
      else if (b.classList.contains('neu')) {
        o.style.visibility = 'hidden';
        const name = await tastatur({titel: 'Wie heisst du?', rot, haelfte});
        o.style.visibility = '';
        if (!name) return;
        const p = profile.neu(name); o.zu(); res(p);
      } else if (b.dataset.id) { o.zu(); res(profile.hol(b.dataset.id)); }
    });
  });
}

// ---------- Rückfrage ----------
function frage({text, ja = 'Ja', nein = 'Abbrechen', rot = 0}) {
  return new Promise(res => {
    const [o, box] = ueberlagerung(rot, 'frage');
    box.innerHTML = `<div class="ttl">${esc(text)}</div><div class="acts"><button class="ghost nein">${esc(nein)}</button><button class="brass ja">${esc(ja)}</button></div>`;
    $('.ja', box).onclick = () => { ton.knopf(); o.zu(); res(true); };
    $('.nein', box).onclick = () => { ton.knopf(); o.zu(); res(false); };
  });
}

// ---------- Goldfunken (Feier, Treffer) ----------
const FX = {c: null, g: null, p: []};
function funken(x, y, n = 60, farbe) {
  if (!FX.c) {
    FX.c = el('canvas'); FX.c.id = 'funken'; document.body.appendChild(FX.c); FX.g = FX.c.getContext('2d');
  }
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = 120 + Math.random() * 520;
    FX.p.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, life: 1.1 + Math.random() * 1.2, age: 0, s: 1 + Math.random() * 2.6,
      c: farbe || (Math.random() < .7 ? '255,214,130' : '255,245,220')});
  }
}
function funkenMalen(dt) {
  if (!FX.c || !FX.p.length) { if (FX.c && FX.dirty) { FX.g.clearRect(0, 0, FX.c.width, FX.c.height); FX.dirty = false; } return; }
  const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5);
  if (FX.c.width !== Math.round(W * d)) { FX.c.width = Math.round(W * d); FX.c.height = Math.round(H * d); }
  const g = FX.g; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  FX.p = FX.p.filter(p => (p.age += dt) < p.life);
  for (const p of FX.p) {
    p.vy += 380 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt;
    const a = clamp(1 - p.age / p.life) * (.6 + .4 * Math.sin(p.age * 30 + p.s * 9));
    g.fillStyle = `rgba(${p.c},${a.toFixed(3)})`; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 6.283); g.fill();
  }
  FX.dirty = true;
}

// ---------- Ablauf: eine Schleife für Tisch, Funken und das Spiel ----------
const tick = [];
let last = 0, bild = 0;
function loop(now) {
  const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
  // Tisch nur mit halber Bildrate: spart Strom auf N100 und Raspberry Pi
  if (TISCH.on && (bild++ & 1) === 0) tischMalen(now);
  funkenMalen(dt);
  for (const f of tick) f(now, dt);
  requestAnimationFrame(loop);
}
// Messingecken wie an der Kassette
function ecken(e) {
  if (!e || e.querySelector(':scope > .ecke')) return;
  for (let i = 1; i <= 4; i++) e.appendChild(el('i', 'ecke e' + i));
}
function start() {
  tischBauen();
  const nuss = holz(512, 512, {seed: 5, base: '#3d2412', dark: '12,6,2', light: '130,84,46', fx: 1.3, fy: 2.8, amp: .06, amp2: .02, wv: 1, bands: 24, fib: 1.25, pores: .0014});
  document.documentElement.style.setProperty('--nuss', `url(${nuss.toDataURL('image/jpeg', .88)})`);
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(tischBauen, 150); });
  requestAnimationFrame(loop);
  requestAnimationFrame(() => document.body.classList.add('da'));
  // Startkarte mit einem Knopf zum Gegenüber drehen (Spieler sitzen oben und unten am Tisch)
  const karte = document.querySelector('#start .karte:not(.gegen)'), RA = window.TafelSeite && window.TafelSeite.rahmen;
  if (karte && !karte.querySelector('.drehen') && !(window.TafelSeite && window.TafelSeite.solo)) {
    const b = el('button', 'drehen');
    b.type = 'button'; b.setAttribute('aria-label', 'Zum Gegenüber drehen');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 3.5v5.2h-5.2"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20.5v-5.2h5.2"/></svg>';
    b.addEventListener('click', () => { ton.knopf(); if (RA) RA.wenden(); else document.getElementById('start').classList.toggle('gedreht'); });
    document.getElementById('start').classList.toggle('wendbar', !!RA);
    karte.appendChild(b);
    // in der Spielesammlung oben getippt: Startkarte gleich zu diesem Spieler drehen
    if (new URLSearchParams(location.search).get('oben') === '1') document.getElementById('start').classList.add('gedreht');
  }
  vollbildBeiBeruehrung();
  doppelteMeldung();
}

// Am Touch-Tisch: beim ersten Antippen Vollbild, falls Edge nicht schon im Vollbild läuft
function vollbildBeiBeruehrung() {
  if (!(navigator.maxTouchPoints > 1)) return;
  addEventListener('pointerdown', () => {
    const F = (window.TafelSeite && window.TafelSeite.fenster) || window, d = F.document;
    const voll = d.fullscreenElement || F.innerHeight >= screen.height - 2;
    if (!voll && d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {});
  }, {once: true, passive: true});
}

// ---------- Startkarte geteilt: das Gegenüber bekommt seinen Platz oben, zu ihm gedreht ----------
const TEIL = {an: null, sitz: null, heim: null};
// Ohne «sitz» bekommt die obere Karte eine leere .liste, die das Spiel selbst füllt
function startTeilen(bedingung, sitz) {
  if (bedingung) TEIL.an = bedingung;
  if (sitz) { TEIL.sitz = sitz; TEIL.heim = TEIL.heim || sitz.parentElement; }
  const st = document.getElementById('start');
  if (!st || !TEIL.an) return false;
  const an = !!TEIL.an();
  let gegen = st.querySelector('.karte.gegen');
  if (an && !gegen) {
    const titel = st.querySelector('.kopf h1'), los = document.getElementById('btnLos');
    gegen = el('div', 'karte gegen');
    gegen.innerHTML = `<div class="kopf2"><b>${esc(titel ? titel.textContent : '')}</b><span>Dein Platz</span></div><div class="liste"></div>` +
      (los ? `<div class="acts"><button class="brass" data-los>${esc(los.textContent)}</button></div>` : '');
    const gl = gegen.querySelector('[data-los]'); if (gl) gl.addEventListener('click', e => { e.stopPropagation(); los.click(); });
    st.prepend(gegen); ecken(gegen);
  }
  if (an && TEIL.sitz && TEIL.sitz.parentElement !== gegen) gegen.insertBefore(TEIL.sitz, gegen.querySelector('.liste'));
  if (!an && TEIL.sitz && TEIL.sitz.parentElement !== TEIL.heim) TEIL.heim.appendChild(TEIL.sitz);
  st.classList.toggle('geteilt', an);
  return an;
}
addEventListener('resize', () => { if (TEIL.an) startTeilen(); });

// ---------- Zu zweit im Hochformat: Meldungen zu beiden Tischenden, grössere Spielerleisten ----------
const geteilt = () => !!(window.TafelSeite && window.TafelSeite.geteilt && window.TafelSeite.geteilt());
const doppelt = html => geteilt() ? `<span class="dop o" aria-hidden="true">${html}</span><span class="dop u">${html}</span>` : html;
function doppelteMeldung() {
  const m = document.getElementById('meldung');
  if (m) new MutationObserver(() => {
    const ist = !!m.querySelector(':scope > .dop');
    if (!ist && m.textContent && geteilt()) m.innerHTML = doppelt(m.innerHTML);
    else m.classList.toggle('zweifach', ist);
  }).observe(m, {childList: true, characterData: true, subtree: true});
}
// Masseinheit der Spielerleisten: im Hochformat bleibt über und unter dem Brett Platz übrig
function leisteU(u, W, H) { return geteilt() ? Math.max(u, Math.min(u * 1.45, ((H - W) / 2 - 4 * u) / 8.6)) : u; }

function zurSammlung() {
  ton.wisch();
  document.body.classList.add('weg');
  // replace: Verlauf bleibt bei 1 Eintrag, damit «Beenden» das Fenster schliessen darf
  const TS = window.TafelSeite;
  // Von der Wissen-Seite gekommen: dorthin zurück
  if (/[?&]von=wissen/.test(location.search)) { setTimeout(() => location.replace('../wissen.html'), 380); return; }
  setTimeout(() => { if (NEON || !TS) location.replace(NEON ? '../zukunft.html' : '../index.html?state=menu'); else TS.hin('index.html?state=menu'); }, 380);
}

window.Tafel = {$, el, esc, clamp, store, db, holz, rng, vnoise, ton, tonAn, profile, elo, verbuchen, tastatur, spielerWahl, frage, funken,
  ueberlagerung, tick, start, zurSammlung, FARBEN, ecken, startTeilen, geteilt, doppelt, leisteU};
})();
