// Puzzle für den Spieletisch: eigenes Foto oder eingebautes Bild, 12–150 Teile, alle puzzeln gleichzeitig (jeder Finger ein Teil).
(function () {
'use strict';
const T = window.Tafel, BILDER = window.PuzzleBilder;
const {$, el, esc, clamp, ton} = T;
const ZAHLEN = [[12, 'Kinder'], [24, 'leicht'], [48, 'mittel'], [96, 'knifflig'], [150, 'Profi']];
const KWAHL = 'tafelrunde.puzzle.wahl', KSTAND = 'tafelrunde.puzzle.stand', KFOTO = 'tafelrunde.puzzle.foto';
const E = Object.assign({bild: 'bergsee', n: 48, vorlage: false}, T.store.get(KWAHL, {}));
const merken = () => T.store.set(KWAHL, E);
const spiel = $('#spiel'), tafel = $('#tafel'), glanz = $('#glanz'), teileBox = $('#teile'), bU = $('#bU'), bO = $('#bO'), ende = $('#ende'), start = $('#start'), fotoIn = $('#foto');
const istTisch = () => window.TafelSeite ? window.TafelSeite.tisch() : Math.min(innerWidth, innerHeight) >= 600;
const DPR = () => Math.min(devicePixelRatio || 1, 2);
const HIT = document.createElement('canvas').getContext('2d');
let G = null, L = null;

// ---------- Bilder ----------
const BILDCACHE = new Map(), DAUMEN = new Map();
let foto = null;
function bildQuelle(id) {
  if (id === 'foto') return foto;
  if (!BILDCACHE.has(id)) { const b = BILDER.find(x => x.id === id) || BILDER[0]; BILDCACHE.set(id, b.f(1500, 1000)); }
  return BILDCACHE.get(id);
}
function daumen(b) {
  if (!DAUMEN.has(b.id)) DAUMEN.set(b.id, b.f(360, 240).toDataURL('image/jpeg', .85));
  return DAUMEN.get(b.id);
}
const ladeBild = url => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = url; });
async function fotoVerkleinern(file, max) {
  const url = URL.createObjectURL(file);
  try {
    const img = await ladeBild(url), w = img.naturalWidth, h = img.naturalHeight;
    let sx = 0, sy = 0, sw = w, sh = h;
    if (sw / sh > 1.8) { sw = sh * 1.8; sx = (w - sw) / 2; }
    if (sw / sh < .6) { sh = sw / .6; sy = (h - sh) / 2; }
    const k = Math.min(1, max / Math.max(sw, sh)), c = document.createElement('canvas');
    c.width = Math.round(sw * k); c.height = Math.round(sh * k);
    c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}
// Foto im grossen Speicher (IndexedDB), nicht neben den Spielerprofilen – sonst ist der kleine Speicher voll
function fotoSpeichern(c) {
  T.db.set(KFOTO, c.toDataURL('image/jpeg', .86)).catch(() => {});
  return true;
}
async function fotoAusSpeicher() {
  try {
    let d = await T.db.get(KFOTO).catch(() => null);
    if (!d) d = localStorage.getItem(KFOTO); // ältere Version
    if (!d) return; const i = await ladeBild(d); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); foto = c; } catch (e) { foto = null; }
}

// ---------- Startkarte ----------
function startZeichnen() {
  const box = start.querySelector('.bilder');
  box.innerHTML = BILDER.map(b => `<button class="bild${E.bild === b.id ? ' an' : ''}" data-b="${b.id}"><img alt="" src="${daumen(b)}"><span>${esc(b.n)}</span></button>`).join('');
  const f = el('button', 'bild foto' + (E.bild === 'foto' && foto ? ' an' : ''));
  f.dataset.b = 'foto';
  if (foto) { const d = foto.toDataURL('image/jpeg', .7); f.innerHTML = `<img alt="" src="${d}"><span>Eigenes Foto</span><i>anderes wählen</i>`; }
  else f.innerHTML = '<div class="plus">+</div><span>Eigenes Foto</span>';
  box.appendChild(f);
  if (E.bild === 'foto' && !foto) E.bild = BILDER[0].id;
  start.querySelector('.chips').innerHTML = ZAHLEN.map(([n, t]) => `<button data-n="${n}" class="${E.n === n ? 'an' : ''}">${n}<small>${t}</small></button>`).join('');
  start.querySelector('.motorinfo').innerHTML = 'Alle puzzeln gleichzeitig – jeder Finger nimmt ein Teil.<br>Ein Teil rastet ein, sobald es am richtigen Platz liegt.';
  const st = T.store.get(KSTAND, null), wb = $('#btnWeiter');
  const geht = st && st.teile && (st.bild !== 'foto' || foto);
  wb.hidden = !geht;
  if (geht) wb.textContent = `Weiterpuzzeln · ${st.teile.filter(t => t[2]).length} / ${st.teile.length}`;
}
start.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.b) {
    ton.knopf();
    if (b.dataset.b === 'foto' && (!foto || E.bild === 'foto')) { fotoIn.click(); return; }
    E.bild = b.dataset.b; merken(); startZeichnen(); return;
  }
  if (b.dataset.n) { ton.knopf(); E.n = +b.dataset.n; merken(); startZeichnen(); return; }
  if (b.id === 'btnSammlung') { T.zurSammlung(); return; }
  if (b.id === 'btnWeiter') { ton.knopf(); const st = T.store.get(KSTAND, null); if (st) starten(st); return; }
  if (b.id === 'btnLos') { ton.knopf(); starten(null); }
});
fotoIn.addEventListener('change', async () => {
  const f = fotoIn.files && fotoIn.files[0]; fotoIn.value = '';
  if (!f) return;
  const lade = el('div', 'lade', 'Foto wird geladen …'); document.body.appendChild(lade);
  try {
    foto = await fotoVerkleinern(f, 1800);
    if (!fotoSpeichern(foto)) foto = await fotoVerkleinern(f, 1100), fotoSpeichern(foto);
    E.bild = 'foto'; merken(); ton.eintrag();
  } catch (err) { ton.fehler(); }
  lade.remove(); startZeichnen();
});

// ---------- Raster und Kanten ----------
function raster(n, a) {
  let best = null;
  for (let r = 2; r <= 24; r++) for (let c = Math.max(2, Math.floor(r * a) - 1); c <= Math.ceil(r * a) + 1; c++) {
    const d = Math.abs(c * r - n) / n + Math.abs(c / r / a - 1) * .6;
    if (!best || d < best.d) best = {cols: c, rows: r, d};
  }
  return best;
}
function kantenBauen(seed, cols, rows) {
  const r = T.rng(seed), neu = () => ({s: r() < .5 ? 1 : -1, j: (r() - .5) * .14, k: (r() - .5) * .18});
  const H = [], V = [];
  for (let y = 0; y <= rows; y++) { H[y] = []; for (let x = 0; x < cols; x++) H[y][x] = y && y < rows ? neu() : null; }
  for (let y = 0; y < rows; y++) { V[y] = []; for (let x = 0; x <= cols; x++) V[y][x] = x && x < cols ? neu() : null; }
  return {H, V};
}
// Kante von A nach B; Nase zeigt nach links der Laufrichtung (bei Umlauf im Uhrzeigersinn: nach aussen), wenn s = 1
function kante(ax, ay, bx, by, e) {
  if (!e) return [['L', bx, by]];
  const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, nx = uy, ny = -ux;
  const c = len / 2 + e.j * L.s, k = L.s * (1 + e.k), sg = e.s * .85;
  const P = (du, v) => [ax + ux * (c + du * k) + nx * v * k * sg, ay + uy * (c + du * k) + ny * v * k * sg];
  return [['L', ...P(-.14, 0)], ['C', ...P(-.08, 0), ...P(-.06, .08), ...P(-.1, .14)], ['C', ...P(-.16, .24), ...P(-.08, .31), ...P(0, .31)],
    ['C', ...P(.08, .31), ...P(.16, .24), ...P(.1, .14)], ['C', ...P(.06, .08), ...P(.08, 0), ...P(.14, 0)], ['L', bx, by]];
}
function umkehren(ax, ay, segs) {
  const pts = [[ax, ay]]; segs.forEach(sg => pts.push(sg.slice(-2)));
  const out = [];
  for (let i = segs.length - 1; i >= 0; i--) { const sg = segs[i], z = pts[i]; out.push(sg[0] === 'L' ? ['L', z[0], z[1]] : ['C', sg[3], sg[4], sg[1], sg[2], z[0], z[1]]); }
  return out;
}
function teilPfad(t) {
  const {cw, ch, m} = L, x0 = t.c * cw, y0 = t.r * ch, x1 = x0 + cw, y1 = y0 + ch, ox = m - x0, oy = m - y0;
  const K = G.kanten, segs = [
    ...kante(x0, y0, x1, y0, K.H[t.r][t.c]),
    ...kante(x1, y0, x1, y1, K.V[t.r][t.c + 1]),
    ...umkehren(x0, y1, kante(x0, y1, x1, y1, K.H[t.r + 1][t.c])),
    ...umkehren(x0, y0, kante(x0, y0, x0, y1, K.V[t.r][t.c]))];
  const p = new Path2D(); p.moveTo(x0 + ox, y0 + oy);
  for (const s of segs) s[0] === 'L' ? p.lineTo(s[1] + ox, s[2] + oy) : p.bezierCurveTo(s[1] + ox, s[2] + oy, s[3] + ox, s[4] + oy, s[5] + ox, s[6] + oy);
  p.closePath();
  return p;
}
function ausschnitt(g, img, sx, sy, sw, sh, dx, dy, dw, dh) {
  const kx = dw / sw, ky = dh / sh, x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(img.width, sx + sw), y1 = Math.min(img.height, sy + sh);
  if (x1 <= x0 || y1 <= y0) return;
  g.drawImage(img, x0, y0, x1 - x0, y1 - y0, dx + (x0 - sx) * kx, dy + (y0 - sy) * ky, (x1 - x0) * kx, (y1 - y0) * ky);
}
function teilMalen(t) {
  const d = DPR(), {m, cw, ch, s} = L, w = cw + 2 * m, h = ch + 2 * m, cv = t.el;
  cv.width = Math.ceil(w * d); cv.height = Math.ceil(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const p = t.pfad;
  if (!t.fest) { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = s * .09 * d; g.shadowOffsetY = s * .045 * d; g.fillStyle = '#000'; g.fill(p); g.restore(); }
  g.save(); g.clip(p);
  const k = G.bildB.width / L.bw;
  ausschnitt(g, G.bildB, (t.c * cw - m) * k, (t.r * ch - m) * k, w * k, h * k, 0, 0, w, h);
  const lw = Math.max(1, s * .03), a = t.fest ? .5 : 1;
  g.lineWidth = lw * 2;
  g.translate(lw, lw); g.strokeStyle = `rgba(255,250,235,${.34 * a})`; g.stroke(p);
  g.translate(-2 * lw, -2 * lw); g.strokeStyle = `rgba(0,0,0,${.32 * a})`; g.stroke(p);
  g.restore();
  g.lineWidth = .8; g.strokeStyle = `rgba(20,10,4,${t.fest ? .25 : .5})`; g.stroke(p);
}

// ---------- Aufbau ----------
function layout() {
  const W = innerWidth, H = innerHeight, u = Math.max(3.4, Math.min(W / 120, H / 150));
  document.documentElement.style.setProperty('--u', u + 'px');
  const tisch = istTisch(), lh = Math.max(48, u * 7), pad = Math.max(8, u * 1.4);
  const top = tisch ? pad + lh + pad : pad, bot = H - pad - lh - pad, avH = bot - top, a = G.a;
  let bw = Math.sqrt(W * avH * .31 * a), bh = bw / a;
  const k = Math.min(1, W * .92 / bw, avH * .74 / bh); bw *= k; bh *= k;
  const bx = (W - bw) / 2, by = top + (avH - bh) / 2, cw = bw / G.cols, ch = bh / G.rows, s = Math.min(cw, ch);
  const alt = L;
  L = {W, H, u, top, bot, bx, by, bw, bh, cw, ch, s, m: s * .38, lh, pad, tisch};
  bU.hidden = false; bO.hidden = !tisch;
  const bar = (e, y, rot) => { e.style.top = y + 'px'; e.style.left = '50%'; e.style.transform = `translateX(-50%)${rot ? ' rotate(180deg)' : ''}`; e.style.height = lh + 'px'; };
  bar(bU, H - pad - lh, false); bar(bO, pad, true);
  Object.assign(glanz.style, {left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px'});
  // Bild in Brettauflösung
  const d = DPR(), q = bildQuelle(G.bild);
  G.bildB = document.createElement('canvas'); G.bildB.width = Math.round(bw * d); G.bildB.height = Math.round(bh * d);
  const bg = G.bildB.getContext('2d'); bg.imageSmoothingQuality = 'high'; bg.drawImage(q, 0, 0, G.bildB.width, G.bildB.height);
  tafelMalen();
  G.teile.forEach(t => {
    if (alt) { t.x = t.x / alt.W * W; t.y = t.y / alt.H * H; }
    if (t.fest) { t.x = bx + t.c * cw; t.y = by + t.r * ch; }
    t.pfad = teilPfad(t); teilMalen(t); setze(t);
  });
}
const TEX = {};
function tafelMalen() {
  const d = DPR(), fr = Math.max(10, L.u * 2.2), w = L.bw + fr * 2, h = L.bh + fr * 2;
  Object.assign(tafel.style, {left: (L.bx - fr) + 'px', top: (L.by - fr) + 'px', width: w + 'px', height: h + 'px'});
  tafel.width = Math.round(w * d); tafel.height = Math.round(h * d);
  const g = tafel.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const key = Math.round(w) + 'x' + Math.round(h);
  if (TEX.key !== key) { TEX.key = key; TEX.holz = T.holz(Math.round(w), Math.round(h), {seed: 52, base: '#43230f', dark: '14,6,2', light: '150,92,50', fx: 1.2, fy: 3, amp: .05, amp2: .015, wv: 1.2, bands: 40, fib: 1.2, pores: .0014}); }
  g.drawImage(TEX.holz, 0, 0, w, h);
  const gold = g.createLinearGradient(0, 0, w, h);
  gold.addColorStop(0, '#fff0b8'); gold.addColorStop(.3, '#c99a40'); gold.addColorStop(.55, '#f3d68a'); gold.addColorStop(.8, '#a87a2c'); gold.addColorStop(1, '#e6c06a');
  g.strokeStyle = gold; g.lineWidth = Math.max(1.5, fr * .1); g.strokeRect(fr * .35, fr * .35, w - fr * .7, h - fr * .7);
  g.fillStyle = '#1a120b'; g.fillRect(fr, fr, L.bw, L.bh);
  if (G.fertig) g.globalAlpha = 1; else g.globalAlpha = E.vorlage ? .42 : .13;
  g.drawImage(G.bildB, fr, fr, L.bw, L.bh);
  g.globalAlpha = 1;
  if (!G.fertig) {
    const ig = g.createLinearGradient(0, fr, 0, fr + L.bh); ig.addColorStop(0, 'rgba(0,0,0,.35)'); ig.addColorStop(.08, 'rgba(0,0,0,0)');
    g.fillStyle = ig; g.fillRect(fr, fr, L.bw, L.bh);
  }
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(fr - 1, fr - 1, L.bw + 2, L.bh + 2);
}
function setze(t) { t.el.style.transform = `translate3d(${(t.x - L.m).toFixed(1)}px,${(t.y - L.m).toFixed(1)}px,0)`; }

// Teile rund um das Brett verteilen; Randteile auf Wunsch nahe ans Brett
function verteilen(liste, randZuerst) {
  const {W, top, bot, bx, by, bw, bh, cw, ch} = L, mx = cw * .3, my = ch * .3;
  let slots = [], f = 1.24;
  for (let n = 0; n < 14; n++) {
    slots = [];
    const sw = cw * f, sh = ch * f;
    for (let y = top + my * .3; y + ch <= bot - my * .3; y += sh) for (let x = mx * .5; x + cw <= W - mx * .5; x += sw) {
      if (x + cw > bx - mx && x < bx + bw + mx && y + ch > by - my && y < by + bh + my) continue;
      slots.push([x, y]);
    }
    if (slots.length >= liste.length) break;
    f *= .92;
  }
  if (!slots.length) slots = [[mx, top]];
  const mischen = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cx = bx + bw / 2, cy = by + bh / 2;
  let teile = mischen(liste.slice());
  if (randZuerst) {
    slots.sort((a, b) => Math.hypot((a[0] - cx) / bw, (a[1] - cy) / bh) - Math.hypot((b[0] - cx) / bw, (b[1] - cy) / bh));
    teile = teile.filter(t => t.rand).concat(teile.filter(t => !t.rand));
  } else mischen(slots);
  teile.forEach((t, i) => {
    const [x, y] = slots[i % slots.length], j = i >= slots.length ? .35 : .08;
    t.x = x + (Math.random() - .5) * cw * j; t.y = y + (Math.random() - .5) * ch * j;
  });
}

// ---------- Partie ----------
async function starten(stand) {
  const lade = el('div', 'lade', 'Puzzle wird vorbereitet …'); document.body.appendChild(lade);
  await new Promise(r => setTimeout(r, 30));
  const bild = stand ? stand.bild : E.bild, q = bildQuelle(bild);
  if (!q) { lade.remove(); ton.fehler(); return; }
  const a = q.width / q.height;
  const ras = stand ? {cols: stand.cols, rows: stand.rows} : raster(E.n, a);
  G = {bild, a, cols: ras.cols, rows: ras.rows, seed: stand ? stand.seed : (Math.random() * 1e9) | 0, teile: [], z: 10, fest: 0, fertig: false,
    zeitAlt: stand ? stand.zeit || 0 : 0, t0: performance.now()};
  G.n = G.cols * G.rows;
  G.kanten = kantenBauen(G.seed, G.cols, G.rows);
  teileBox.innerHTML = ''; ende.classList.remove('an'); ende.innerHTML = ''; glanz.classList.remove('an');
  for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
    const t = {i: G.teile.length, r, c, x: 0, y: 0, fest: false, held: null, rand: !r || !c || r === G.rows - 1 || c === G.cols - 1, el: el('canvas', 'tl')};
    G.teile.push(t); teileBox.appendChild(t.el);
  }
  L = null;
  const W = innerWidth, H = innerHeight;
  if (stand) G.teile.forEach((t, i) => { const s = stand.teile[i] || [0, 0, 0]; t.x = s[0] * W; t.y = s[1] * H; t.fest = !!s[2]; });
  layout();
  leistenBauen();
  start.classList.add('weg'); setTimeout(() => { start.hidden = true; }, 450);
  spiel.classList.add('an');
  lade.remove();
  if (stand) {
    G.teile.forEach(t => { t.z = t.fest ? 2 : ++G.z; t.el.style.zIndex = t.z; if (!t.fest) { t.x = clamp(t.x, -L.cw * .3, L.W - L.cw * .7); t.y = clamp(t.y, L.top - L.ch * .3, L.bot - L.ch * .7); } setze(t); });
    G.fest = G.teile.filter(t => t.fest).length;
  } else {
    // Bild liegt kurz ganz da, dann fliegen die Teile auseinander
    G.teile.forEach(t => { t.x = L.bx + t.c * L.cw; t.y = L.by + t.r * L.ch; t.z = ++G.z; t.el.style.zIndex = t.z; setze(t); });
    G.t0 = performance.now() + 1600;
    await new Promise(r => setTimeout(r, 900));
    if (!G) return;
    verteilen(G.teile, false);
    ton.rassel(14);
    G.teile.forEach((t, i) => {
      t.el.style.transition = `transform ${(.55 + Math.random() * .35).toFixed(2)}s cubic-bezier(.3,.1,.2,1) ${(Math.random() * .35).toFixed(2)}s`;
      setze(t);
    });
    setTimeout(() => G && G.teile.forEach(t => { if (t.held == null) t.el.style.transition = ''; }), 1400);
  }
  leistenAktualisieren();
  speichern();
}
const zeitJetzt = () => G ? Math.max(0, G.zeitAlt + (G.fertig ? G.tEnde : performance.now()) - G.t0) : 0;
const uhr = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
function speichern() {
  if (!G || G.fertig) return;
  T.store.set(KSTAND, {bild: G.bild, cols: G.cols, rows: G.rows, seed: G.seed, zeit: Math.round(zeitJetzt()),
    teile: G.teile.map(t => [+(t.x / L.W).toFixed(4), +(t.y / L.H).toFixed(4), t.fest ? 1 : 0])});
}

// ---------- Leisten ----------
function leistenBauen() {
  const html = `<div class="fort"><b></b><i></i></div><span class="zeit"></span>` +
    `<button data-a="vorlage" class="${E.vorlage ? 'an' : ''}">Vorlage</button><button data-a="rand">Ränder zuerst</button>` +
    `<button data-a="menue" class="menueK" aria-label="Menü">⋯</button>`;
  bU.innerHTML = html; bO.innerHTML = html;
}
function leistenAktualisieren() {
  if (!G) return;
  const p = Math.round(G.fest / G.n * 100);
  [bU, bO].forEach(b => {
    const f = b.querySelector('.fort b'); if (!f) return;
    f.textContent = `${G.fest} / ${G.n}`;
    b.querySelector('.fort i').style.setProperty('--p', p + '%');
    b.querySelector('[data-a="vorlage"]').classList.toggle('an', !!E.vorlage);
  });
}
let zSek = -1;
T.tick.push(() => {
  if (!G || !spiel.classList.contains('an')) return;
  const s = Math.floor(zeitJetzt() / 1000);
  if (s === zSek) return;
  zSek = s; const txt = uhr(s * 1000);
  bU.querySelectorAll('.zeit').forEach(e => { e.textContent = txt; }); bO.querySelectorAll('.zeit').forEach(e => { e.textContent = txt; });
  if (s % 15 === 0) speichern();
});
[bU, bO].forEach(bar => bar.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !G) return;
  const a = b.dataset.a;
  if (a === 'vorlage') { ton.knopf(); E.vorlage = !E.vorlage; merken(); tafelMalen(); leistenAktualisieren(); return; }
  if (a === 'rand') {
    ton.wisch();
    const lose = G.teile.filter(t => !t.fest && t.held == null);
    verteilen(lose, true);
    lose.forEach(t => { t.el.style.transition = 'transform .6s cubic-bezier(.3,.1,.2,1)'; t.z = t.rand ? 5000 + t.i : 10 + t.i; t.el.style.zIndex = t.z; setze(t); });
    G.z = Math.max(G.z, 5000 + G.n);
    setTimeout(() => lose.forEach(t => { t.el.style.transition = ''; }), 650);
    speichern(); return;
  }
  if (a === 'menue') menue(b, bar === bO);
}));
function menue(b, oben) {
  ton.knopf();
  document.querySelectorAll('.pmenue').forEach(m => m.remove());
  const m = el('div', 'pmenue'), r = b.getBoundingClientRect();
  m.innerHTML = `<button data-m="neu">Neues Puzzle</button><button data-m="sammlung">Zur Spielesammlung</button>` +
    `<button data-m="ton">${T.tonAn() ? 'Ton aus' : 'Ton an'}</button><button data-m="zu">Weiter puzzeln</button>`;
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  Object.assign(m.style, oben ? {left: (r.right - mr.width) + 'px', top: (r.bottom + 8) + 'px', transform: 'rotate(180deg)'} : {left: (r.right - mr.width) + 'px', top: (r.top - mr.height - 8) + 'px'});
  if (oben) Object.assign(m.style, {left: r.left + 'px'});
  m.addEventListener('click', ev => {
    const x = ev.target.closest('button'); if (!x) return;
    ton.knopf();
    const a = x.dataset.m;
    if (a === 'ton') { T.tonAn(!T.tonAn()); x.textContent = T.tonAn() ? 'Ton aus' : 'Ton an'; return; }
    m.remove();
    if (a === 'neu') zurAuswahl();
    else if (a === 'sammlung') { speichern(); T.zurSammlung(); }
  });
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenue,[data-a="menue"]')) document.querySelectorAll('.pmenue').forEach(m => m.remove()); }, true);

// ---------- Ziehen mit vielen Fingern ----------
const griffe = new Map();
function treffer(x, y) {
  const {m, s} = L;
  let best = null, nah = null, nd = s * .55;
  for (const t of G.teile) {
    if (t.fest || t.held != null) continue;
    const lx = x - (t.x - m), ly = y - (t.y - m);
    if (lx >= 0 && ly >= 0 && lx <= L.cw + 2 * m && ly <= L.ch + 2 * m && HIT.isPointInPath(t.pfad, lx, ly)) { if (!best || t.z > best.z) best = t; }
    const d = Math.hypot(x - (t.x + L.cw / 2), y - (t.y + L.ch / 2));
    if (d < nd) { nah = t; nd = d; }
  }
  return best || nah;
}
spiel.addEventListener('pointerdown', ev => {
  if (!G || G.fertig || ev.target.closest('.pbar,.pmenue,#ende')) return;
  const t = treffer(ev.clientX, ev.clientY); if (!t) return;
  ev.preventDefault();
  griffe.set(ev.pointerId, {t, dx: ev.clientX - t.x, dy: ev.clientY - t.y});
  t.held = ev.pointerId; t.z = ++G.z; t.el.style.zIndex = Math.min(t.z, 8999); t.el.style.transition = ''; t.el.classList.add('zieh');
  try { spiel.setPointerCapture(ev.pointerId); } catch (e) { }
  ton.heben();
});
spiel.addEventListener('pointermove', ev => {
  const h = griffe.get(ev.pointerId); if (!h) return;
  const t = h.t;
  t.x = clamp(ev.clientX - h.dx, -L.cw * .5, L.W - L.cw * .5); t.y = clamp(ev.clientY - h.dy, -L.ch * .5, L.H - L.ch * .5);
  setze(t);
});
function loslassen(ev) {
  const h = griffe.get(ev.pointerId); if (!h) return;
  griffe.delete(ev.pointerId);
  const t = h.t; t.held = null; t.el.classList.remove('zieh');
  const tx = L.bx + t.c * L.cw, ty = L.by + t.r * L.ch;
  if (Math.hypot(t.x - tx, t.y - ty) < L.s * .3) einrasten(t, tx, ty); else { ton.setzen(); speichern(); }
}
spiel.addEventListener('pointerup', loslassen);
spiel.addEventListener('pointercancel', loslassen);
function einrasten(t, tx, ty) {
  t.fest = true; t.x = tx; t.y = ty;
  t.el.style.transition = 'transform .14s ease-out'; setze(t); t.el.style.zIndex = 2;
  setTimeout(() => { t.el.style.transition = ''; teilMalen(t); }, 150);
  ton.klack(1.3);
  T.funken(tx + L.cw / 2, ty + L.ch / 2, 10);
  G.fest++; leistenAktualisieren(); speichern();
  if (G.fest === G.n) fertig();
}

// ---------- Fertig ----------
function fertig() {
  G.fertig = true; G.tEnde = performance.now();
  T.store.set(KSTAND, null);
  const zeit = uhr(zeitJetzt());
  setTimeout(() => {
    tafelMalen();
    G.teile.forEach(t => t.el.classList.add('weg'));
    glanz.classList.add('an');
    ton.sieg();
    for (let i = 0; i < 5; i++) setTimeout(() => T.funken(L.bx + Math.random() * L.bw, L.by + Math.random() * L.bh, 60), i * 240);
  }, 350);
  setTimeout(() => {
    const teil = cls => `<div class="haelfte ${cls}"><h2>Geschafft!</h2><p><b>${G.n}</b> Teile in <b>${zeit}</b></p>` +
      `<div class="acts"><button class="brass" data-e="neu">Neues Puzzle</button><button class="ghost" data-e="bild">Bild ansehen</button><button class="ghost" data-e="sammlung">Zur Sammlung</button></div></div>`;
    ende.innerHTML = L.tisch ? `<div class="karte zwei">${teil('oben')}<div class="trenn"></div>${teil('unten')}</div>` : `<div class="karte">${teil('')}</div>`;
    T.ecken(ende.querySelector('.karte'));
    ende.classList.add('an');
  }, 2300);
}
ende.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  ton.knopf();
  if (b.dataset.e === 'neu') zurAuswahl();
  else if (b.dataset.e === 'bild') { ende.classList.remove('an'); setTimeout(() => ende.classList.add('an'), 6000); }
  else T.zurSammlung();
});
function zurAuswahl() {
  speichern();
  G = null; spiel.classList.remove('an'); ende.classList.remove('an');
  setTimeout(() => { if (!G) teileBox.innerHTML = ''; }, 500);
  start.hidden = false; startZeichnen();
  requestAnimationFrame(() => start.classList.remove('weg'));
}
addEventListener('pagehide', speichern);
document.addEventListener('visibilitychange', () => { if (document.hidden) speichern(); });

start.querySelector('.kopf .emb').innerHTML = window.ART ? window.ART.puzzle : '';
T.ecken(start.querySelector('.karte:not(.gegen)'));
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (G) { layout(); } }, 150); });
T.start();
fotoAusSpeicher().then(() => { startZeichnen(); window.__ready = true; });
window.__puzzle = {get G() { return G; }, get L() { return L; }, E, starten};
})();
