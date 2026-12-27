// Kartentisch: Plätze rund ums Filztuch, Kartenfächer, Schilder. Eigene Hand gross am eigenen Rand, die anderen klein oben (zu zweit: je Tischende eine grosse Hand).
(function () {
'use strict';
const T = window.Tafel, {$, el} = T, Mh = window.Mehr;
window.KartenTisch = function (P, opt = {}) {
  const box = $('#buehne'), K = {el: new Map(), Z: null}; let ch = false, klein = null;
  K.neu = (G, karten, schweizer) => { // karten: [{id, …}]
    ch = !!schweizer; klein = null; K.el.clear(); box.innerHTML = '<div id="tuch"></div><div id="lage"></div><div id="ktn"></div>'; const L = $('#ktn');
    G.sp.forEach((s, i) => { const d = el('div', 'kschild'); d.dataset.i = i; $('#lage').appendChild(d); const g = el('div', 'kleiste'); g.dataset.i = i; $('#lage').appendChild(g); });
    karten.forEach(c => { const e = el('div', 'kt'); e.dataset.id = c.id; L.appendChild(e); K.el.set(c.id, e); e._c = c; });
  };
  const bilder = k => { if (k === klein) return; klein = k; K.el.forEach(e => { e.innerHTML = (opt.vorne ? opt.vorne(e._c, k) : window.Karten.vorne(e._c, k, ch)) + window.Karten.RUECK; }); };
  K.gross = (G, i) => G.duo ? G.sp[i].cpu == null : i === (G.sicht || 0);
  K.schild = i => box.querySelector(`.kschild[data-i="${i}"]`); K.leiste = i => box.querySelector(`.kleiste[data-i="${i}"]`);
  // Plätze berechnen
  K.layout = (G, W, H, u) => {
    const pad = Math.max(6, u * 1.2), lh = Math.max(48, u * 7) * (opt.zeilen ? opt.zeilen(W, H) : 1), hoch = H > W, eng = Math.min(W, H) < 500;
    const andere = G.sp.map((s, i) => i).filter(i => !K.gross(G, i)), v = G.sicht || 0; if (!G.duo) andere.sort((a, b) => ((a - v + G.sp.length) % G.sp.length) - ((b - v + G.sp.length) % G.sp.length)); if (opt.gegen && !G.duo) andere.reverse();
    const cg = Math.min(W * (hoch ? .17 : .12), H * (G.duo ? .1 : hoch ? .125 : .2)), hh = cg * 1.4 * (opt.reihen && eng && hoch ? 1.62 : 1.12), Z = K.Z = {W, H, u, pad, cg, sp: [], lh};
    const proReihe = hoch && andere.length > 3 ? 3 : Math.max(1, andere.length), reihen = Math.ceil(andere.length / proReihe) || 0, km = opt.km ? opt.km(W, H, u) : Math.min(u * 5.4, 44) * (eng ? .9 : 1), mh = opt.andereKarten === false ? 0 : km * 1.4 * .62, sh = Math.max(42, u * 6.2), ph = sh + mh * 1.45 + pad * .8;
    const oy = G.duo ? pad + lh + hh + pad * 2.4 : pad;
    andere.forEach((i, k) => { const r = Math.floor(k / proReihe), inR = Math.min(proReihe, andere.length - r * proReihe), bw = Math.min(u * 32, (W - pad * (inR + 1)) / inR), x = W / 2 + ((k % proReihe) - (inR - 1) / 2) * (bw + pad); Z.sp[i] = {gross: false, x, y: oy + r * ph + sh + mh * .72, b: bw * .8, cw: km, rot: 0, sx: x - bw / 2, sy: oy + r * ph, sw: bw, sh}; });
    const oben = oy + reihen * ph + pad * .5;
    G.sp.forEach((s, i) => { if (!K.gross(G, i)) return; const o = G.duo && s.seite === 'o'; Z.sp[i] = {gross: true, x: W / 2, y: H - pad - lh - pad * .6 - hh / 2, b: Math.min(W - 2 * pad - cg * .34, cg * 9.2), cw: cg, hh, rot: o ? 180 : 0, o}; });
    const unten = H - pad - lh - hh - pad * 2.2; Z.mitte = {x: W / 2, y: (oben + unten) / 2, w: W - 2 * pad, h: unten - oben, oben, unten}; Z.cw = opt.mitteCw ? opt.mitteCw(Z, G) : Math.min(cg * (hoch ? 1.5 : 1.05), Z.mitte.h / 1.4 * .74, W * (hoch ? .25 : .2));
    P.mitte = [Z.mitte.x, Z.mitte.y]; const t = $('#tuch').style; Object.assign(t, {left: pad + 'px', top: oben + 'px', width: W - 2 * pad + 'px', height: Z.mitte.h + 'px'});
    G.sp.forEach((s, i) => { const z = Z.sp[i], a = K.schild(i), b = K.leiste(i); a.hidden = z.gross; b.hidden = !z.gross; a.style.display = z.gross ? 'none' : ''; b.style.display = z.gross ? '' : 'none'; if (z.gross) { Object.assign(b.style, {left: pad + 'px', width: W - 2 * pad + 'px', height: lh + 'px', top: (z.o ? pad : H - pad - lh) + 'px'}); b.classList.toggle('dreh', z.o); } else Object.assign(a.style, {left: z.sx + 'px', top: z.sy + 'px', width: z.sw + 'px', height: z.sh + 'px'}); });
    bilder(opt.klein ? opt.klein(W, H) : cg < 82);
  };
  K.setz = (id, x, y, o = {}) => { const e = K.el.get(id); e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--cw', (o.cw || K.Z.cw) + 'px'); e.style.setProperty('--r', (o.r || 0) + 'deg'); e.style.zIndex = o.z || 1; e.className = 'kt' + (o.offen ? ' offen' : '') + (o.k ? ' ' + o.k : ''); e.style.opacity = o.weg ? 0 : 1; e.style.pointerEvents = o.fest === false ? 'auto' : 'none'; };
  // Fächer: o = {offen, klasse(id), hoch(id), tipp}
  K.faecher = (i, ids, o = {}) => {
    const z = K.Z.sp[i], n = ids.length, cw = z.cw; if (!n) return; const zwei = z.gross && opt.reihen && n > 1 && (z.b - cw) / (n - 1) < Math.min(cw * (opt.zweiEng || .42), opt.zweiPx || 34) && z.hh > cw * 2.1, je = zwei ? Math.ceil(n / 2) : n;
    ids.forEach((id, k) => {
      const r = Math.floor(k / je), inR = r ? n - je : Math.min(je, n), q = k % je, mitte = (inR - 1) / 2, st = inR > 1 ? Math.min(cw * (z.gross ? (o.eng || .92) : .42), (z.b - cw) / (inR - 1)) : 0; let dx = (q - mitte) * st, rot = z.gross ? (q - mitte) * Math.min(2.4, 16 / inR) : (q - mitte) * Math.min(5, 30 / inR), dy = (z.gross ? .016 : .03) * cw * (q - mitte) * (q - mitte) * Math.min(1, 6 / inR) * (z.gross ? .5 : 1);
      if (zwei) dy += (r - .5) * cw * .78; if (o.hoch && o.hoch(id)) dy -= cw * .16; let x = z.x + dx, y = z.y + dy; if (z.o) { x = K.Z.W - x; y = K.Z.H - y; }
      K.setz(id, x, y, {cw, r: rot + z.rot, z: 100 + k, offen: o.offen, k: o.klasse ? o.klasse(id) : '', fest: !o.tipp});
    });
  };
  K.blase = (i, text, ms = 1500) => { const z = K.Z.sp[i], b = el('div', 'blase' + (z.o ? ' dreh' : ''), T.esc(text)); let y = z.gross ? z.y - z.hh / 2 - 8 : z.sy + z.sh * .5; if (z.o) y = K.Z.H - y; b.style.left = z.x + 'px'; b.style.top = y + 'px'; b.style.animationDuration = ms + 'ms'; box.appendChild(b); setTimeout(() => b.remove(), ms); };
  K.wackel = id => { const e = K.el.get(id); e.classList.add('wackel'); setTimeout(() => e.classList.remove('wackel'), 350); T.ton.fehler(); };
  box.addEventListener('click', e => { const k = e.target.closest('.kt'); if (k && P.G && opt.karte) opt.karte(isNaN(+k.dataset.id) ? k.dataset.id : +k.dataset.id); });
  return K;
};
})();
