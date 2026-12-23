// Wissen · Meer: die Tiere als 3D-Formen, Teil 1 (Sonnenlicht-Zone). Länge rund 1, Nase bei +x.
(function () {
'use strict';
const {Form, rau, fbm, zellen, zufall, hex, farb, haut, strahlen, einfarb, auge, klemm, mix, st, wegPunkte, M} = window.MeerForm;
const PI = Math.PI, sin = Math.sin, cos = Math.cos, F = hex, T = window.MeerTiere = {};
const leib = (S, o) => new Form().leib(S, o), flosse = (W, R, o) => new Form().flosse(W, R, o), rohr = (P, r, o) => new Form().rohr(P, r, o), kugel = (c, r, o) => new Form().kugel(c, r, o), glocke = (P, o) => new Form().glocke(P, o);
const mal = (c, k) => [c[0] * k, c[1] * k, c[2] * k], plus = (c, d) => [c[0] + d, c[1] + d, c[2] + d];
// Punkt auf dem Leib: x und Winkel (0 oben, 90 Seite)
function auf(S, x, grad) { const L = wegPunkte(S.map(s => [s[0], s[1], s[2], s[3], s[4] || 2, s[5] || 0]), 200); let b = L[0]; for (const q of L) if (Math.abs(q[0] - x) < Math.abs(b[0] - x)) b = q; const a = grad * PI / 180, e = 2 / b[4], c = cos(a), s = sin(a); return [b[0], (b[1] + b[2]) / 2 + Math.sign(c) * Math.abs(c) ** e * (b[1] - b[2]) / 2, Math.sign(s) * Math.abs(s) ** e * b[3]]; }
const augen = (S, x, grad, r, bild, tief = .35, o = {}) => { const p = auf(S, x, grad); p[2] -= r * tief; const f = kugel([0, 0, 0], r, {s: [1, 1, .8]}); f.dreh(M.kette(M.ort(...p), M.dy(o.dy || 0), M.dx(o.dx || 0))); return {form: f.paar(), bild, glanz: 1}; };
const strich = (u, v, u0, u1, v0, v1, b) => { const t = klemm((u - u0) / (u1 - u0)), d = Math.abs(v - mix(v0, v1, t)); return u >= u0 && u <= u1 ? 1 - st(b * .5, b, d) : 0; }; // weicher Strich in der Haut
const kiemen = (u, v, u0, n, ab, v0, v1, b, neig = 0) => { let k = 0; for (let i = 0; i < n; i++) k = Math.max(k, v > v0 && v < v1 ? 1 - st(b * .4, b, Math.abs(u - u0 - i * ab - neig * (v - v0))) : 0); return k; };
const schuppe = (u, v, nu, nv, t = .16) => { const y = v * nv, r = Math.floor(y), x = u * nu + (r & 1) * .5, dx = x - Math.floor(x) - .2, dy = y - r - .5; return 1 - t + t * 1.6 * st(.1, .75, Math.hypot(dx, dy)); };
const teil = (form, bild, o = {}) => Object.assign({form, bild}, o);
Object.assign(window.MeerForm, {bau: {leib, flosse, rohr, kugel, glocke, auf, augen, strich, kiemen, schuppe, teil, mal, plus, F}});

// ---------- Clownfisch ----------
T.clownfisch = () => {
  const S = [[.42, .005, -.02, .004], [.40, .045, -.05, .035], [.34, .105, -.095, .066], [.22, .165, -.145, .088], [.05, .180, -.160, .086], [-.12, .135, -.120, .060], [-.23, .075, -.068, .032], [-.31, .062, -.056, .012]];
  const o = F('#f26a12'), o2 = F('#ffa02c'), w = F('#fbfaf2'), s = F('#140c0a');
  const band = (u, v) => { const B = [[.20 + .05 * sin(v * PI), .052], [.55 - .07 * Math.exp(-(((v - .5) / .22) ** 2)), .060 + .03 * Math.exp(-(((v - .5) / .2) ** 2))], [.89, .030]]; let r = [0, 0]; for (const [c, b] of B) { const d = Math.abs(u - c); r = [Math.max(r[0], 1 - st(b - .006, b + .004, d)), Math.max(r[1], 1 - st(b + .013, b + .024, d))]; } return r; };
  const h = haut(512, 256, (u, v) => { let c = farb(o, o2, st(.45, 1, v) * .8 + rau(u * 6, v * 6) * .1); c = mal(c, schuppe(u, v, 44, 26, .10) * (1.02 - .2 * st(.3, 0, v))); const [a, b] = band(u, v); c = farb(c, s, b); c = farb(c, w, a); c = farb(c, s, strich(u, v, .02, .085, .60, .66, .035) * .7); return c; });
  const fl = strahlen(F('#f4720f'), F('#ff9a2e'), 13, 1, .92, .18, s);
  return {teile: [teil(leib(S), h, {glanz: .5}), augen(S, .325, 66, .022, auge(F('#d9731a'), .52, [6, 6, 8], F('#30160a')), .3),
    teil(flosse([[.20, .155, 0], [.05, .172, 0], [-.10, .135, 0], [-.21, .075, 0]], [[.17, .235, 0], [.05, .245, 0], [-.05, .205, 0], [-.14, .245, 0], [-.25, .215, 0], [-.27, .10, 0]], {weich: .01}), fl, {glanz: .3, durch: .5, klar: 1}),
    teil(flosse([[-.03, -.145, 0], [-.12, -.115, 0], [-.21, -.07, 0]], [[-.05, -.215, 0], [-.15, -.245, 0], [-.26, -.17, 0], [-.27, -.09, 0]], {weich: .01}), fl, {glanz: .3, durch: .5, klar: 1}),
    teil(flosse([[-.29, .06, 0], [-.30, 0, 0], [-.29, -.055, 0]], [[-.41, .115, 0], [-.48, .06, 0], [-.50, 0, 0], [-.48, -.06, 0], [-.41, -.11, 0]], {weich: .012}), fl, {glanz: .3, durch: .5, klar: 1}),
    teil(flosse([[.17, .0, .080], [.165, -.03, .080], [.16, -.06, .074]], [[.09, .06, .15], [.03, .02, .185], [.02, -.05, .18], [.07, -.105, .14]], {schlag: .9, verzug: 1.2}).paar(), fl, {glanz: .3, durch: .5, klar: 1}),
    teil(flosse([[.13, -.145, .02], [.06, -.155, .02]], [[.10, -.235, .05], [.02, -.25, .055], [-.02, -.17, .03]], {weich: .01}).paar(), fl, {glanz: .3, durch: .5, klar: 1})], welle: [.004, -.01, .085, 5, 7, 0], schlag: [9, .55, 0]};
};
// ---------- Grüne Meeresschildkröte ----------
T.schildkroete = () => {
  const S = [[.31, .045, .0, .02], [.29, .085, -.03, .12], [.20, .135, -.055, .21], [.05, .155, -.065, .245], [-.12, .135, -.06, .215], [-.27, .075, -.04, .115], [-.36, .025, -.01, .02]];
  const feld = (u, v) => { const l = []; const rand = .30, seite = .80; if (v < rand + .0) { const n = 5, x = u * n, f = x - Math.floor(x); l.push(Math.min(f, 1 - f) / n * 1.2 + 0, Math.abs(v - rand) * .6); const e = Math.abs(f - .5) * 2; l[1] = Math.abs(rand - v - .07 * (1 - e)) * .6; } else if (v < seite) { const n = 4, x = u * n + .5 - .0, f = x - Math.floor(x); l.push(Math.min(f, 1 - f) / n, Math.abs(v - rand) * .6, Math.abs(v - seite) * .6); } else { const n = 12, x = u * n, f = x - Math.floor(x); l.push(Math.min(f, 1 - f) / n, Math.abs(v - seite) * .6); } return Math.min(...l); };
  const p = haut(768, 384, (u, v) => { const g = feld(u, v), q = fbm(u * 14, v * 9, 3), s = fbm(u * 60, v * 14 + q * 3, 8); let c = farb(F('#4a3417'), F('#a27a35'), klemm(.5 + s * 1.1 + q * .5)); c = farb(c, F('#2b1c0c'), st(.2, -.5, s) * .5); c = farb(F('#e0cc92'), c, st(.002, .012, g)); if (v > .955) c = F('#e9dcae'); const a = klemm(fbm(u * 8, v * 8, 20) * 1.4 - .15); return farb(c, F('#5d6a35'), a * .5); });
  const K = [[.50, .035, .0, .012], [.485, .062, -.02, .040], [.44, .088, -.035, .060], [.375, .092, -.035, .064], [.31, .080, -.035, .055], [.22, .07, -.03, .05]];
  const sch = (u, v, n, m) => { const z = zellen(u * n, v * m, .5); return farb(F('#efe2b4'), farb(F('#4c3a1c'), F('#7a6231'), z[2]), st(.05, .16, z[1])); };
  const kopf = haut(384, 192, (u, v) => { let c = v > .72 ? farb(sch(u, v, 9, 7), F('#efe6c4'), st(.72, .85, v)) : sch(u, v, 9, 7); c = farb(c, F('#241a0c'), strich(u, v, .02, .36, .62, .72, .025)); if (u < .10) c = farb(F('#cdb57a'), c, st(.03, .10, u)); return c; });
  const fl = haut(384, 160, (u, v) => { const z = zellen(v * 15, u * 9, .6), r = st(.86, .97, Math.max(v, Math.abs(u - .5) * 2)); let c = farb(F('#efe2b4'), farb(F('#3f3018'), F('#6e5629'), z[2]), st(.04, .15, z[1])); return [...farb(c, F('#e9dba8'), r * .85), 1]; });
  const haut2 = haut(256, 128, (u, v) => farb(farb(F('#8a7a48'), F('#e9dfb6'), st(.4, .7, v)), F('#5b4a26'), klemm(fbm(u * 20, v * 14) * .8)));
  return {teile: [teil(leib(S, {n: 90, m: 64, mod: (q, u, v) => { if (v < .8) q[1] += .006 * st(.0, .03, feld(u, v)); if (v > .74 && v < .9) { const k = 1.035; q[2] *= k; } return q; }}), p, {glanz: .55}), teil(leib(K), kopf, {glanz: .4}), augen(K, .435, 62, .017, auge(F('#3a2a14'), .7), .25),
    teil(leib([[.27, .06, -.03, .10], [.18, .055, -.035, .16], [.0, .03, -.05, .17], [-.2, .02, -.035, .13], [-.33, .012, -.015, .04]]), haut2, {glanz: .2}),
    teil(flosse([[.265, .02, .10], [.21, .015, .16], [.13, .01, .19]], [[.33, .03, .30], [.20, .0, .52], [.05, -.03, .64], [-.02, -.03, .60], [.04, .0, .36]], {dick: .022, schlag: 1, verzug: .9, n: 30, m: 20}).paar(), fl, {glanz: .4}),
    teil(flosse([[-.22, .0, .11], [-.27, .0, .09], [-.31, .0, .06]], [[-.27, .0, .24], [-.40, -.01, .25], [-.45, -.01, .16], [-.39, 0, .08]], {dick: .014, schlag: .5, verzug: 1.5}).paar(), fl, {glanz: .4}),
    teil(rohr([[-.33, .0, 0], [-.42, -.01, 0]], t => .016 * (1 - t) + .002, {n: 8}), haut2, {glanz: .2})], schlag: [1.7, .62, .06], welle: [.0, .0, .0, 1, 1, 1]};
};
// ---------- Seepferdchen ----------
T.seepferdchen = () => {
  const W = [[.03, .345, 0], [-.025, .25, 0], [-.035, .14, 0], [.03, .05, 0], [.035, -.05, 0], [-.02, -.14, 0], [-.055, -.23, 0], [-.045, -.32, 0], [.01, -.385, 0], [.075, -.375, 0], [.095, -.32, 0], [.065, -.285, 0], [.035, -.305, 0], [.045, -.335, 0]], R = t => mix(.040, .072, st(0, .24, t)) * (1 - st(.30, .52, t) * .58) * (1 - st(.5, 1, t) * .82), rn = 46;
  const c1 = F('#e2a52c'), c2 = F('#a8641a'), c3 = F('#f8dc86');
  const f = rohr(W, t => R(t) * (1 + .085 * Math.pow(Math.abs(cos(t * rn * PI)), 5)), {n: 260, m: 24, platt: .72}); const V = f.V; // Kanten der Knochenringe
  for (let i = 0; i < V.length; i += 12) { const v = V[i + 7], u = V[i + 6], z = Math.pow(Math.abs(cos(v * PI * 3)), 8) * Math.pow(Math.abs(cos(u * rn * PI)), 5) * .008; V[i] += V[i + 3] * z; V[i + 1] += V[i + 4] * z; V[i + 2] += V[i + 5] * z; }
  const h = haut(768, 128, (u, v) => { const r = Math.pow(Math.abs(cos(u * rn * PI)), 6), g = Math.pow(Math.abs(cos(v * PI * 3)), 10); let c = farb(c1, c2, klemm(.45 + fbm(u * 26, v * 5) * 1.1)); c = farb(c, c3, klemm(r * .55 + g * .35)); return mal(c, .9 + .2 * r); });
  const K = [[.235, .372, .340, .010], [.225, .384, .328, .017], [.20, .380, .334, .014], [.15, .383, .338, .016], [.115, .392, .335, .020], [.085, .425, .325, .040], [.045, .450, .305, .048], [.0, .440, .295, .042], [-.045, .39, .29, .024], [-.06, .35, .31, .008]];
  const kh = haut(256, 128, (u, v) => { let c = farb(c1, c2, klemm(.4 + fbm(u * 9, v * 6, 4) * 1.2)); const s = Math.pow(Math.abs(sin(u * 40)), 12) * st(.45, .1, u); c = farb(c, c3, s * .5 + st(.03, 0, u)); return farb(c, F('#7a3f10'), .5 * (1 - st(.05, .10, Math.abs(Math.hypot((u - .60) * 1.6, v - .42) - .16)))); });
  const kr = new Form(); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; kr.kegel([.005 + cos(a) * .012, .432, sin(a) * .014], [-.004 + cos(a) * .034, .492 + .008 * cos(a), sin(a) * .032], .011); } kr.kegel([.0, .43, 0], [-.004, .47, 0], .026);
  const st2 = new Form(); for (const [x, y] of [[.045, .45], [-.05, .40]]) st2.kegel([x, y - .015, .012], [x + .01, y + .03, .028], .009); st2.paar();
  const fl = strahlen(F('#e8b647'), F('#fff0b4'), 20, .85, .4, .4);
  return {teile: [teil(f, h, {glanz: .35}), teil(leib(K), kh, {glanz: .35}), teil(kr, einfarb(c1), {glanz: .3}), teil(st2, einfarb(c3), {glanz: .3}), augen(K, .062, 74, .017, auge(F('#f1d27a'), .46, [5, 5, 6], F('#7a4310')), .3),
    teil(flosse([[-.075, .13, 0], [-.045, .06, 0], [-.035, -.01, 0]], [[-.155, .155, 0], [-.165, .06, 0], [-.11, -.025, 0]], {weich: .02}), fl, {klar: 1, durch: .8}),
    teil(flosse([[.0, .315, .035], [-.02, .295, .035]], [[-.02, .355, .075], [-.065, .32, .085], [-.045, .28, .055]], {weich: .02}).paar(), fl, {klar: 1, durch: .8})], welle: null};
};
// ---------- Grosser Tümmler ----------
T.delfin = () => {
  const S = [[.50, -.030, -.050, .006], [.49, -.018, -.062, .020], [.455, -.008, -.066, .026], [.425, .005, -.070, .031], [.395, .048, -.078, .050], [.34, .078, -.088, .068], [.23, .100, -.105, .088], [.08, .112, -.115, .096], [-.08, .098, -.098, .080], [-.24, .066, -.058, .046], [-.37, .034, -.028, .018], [-.44, .016, -.014, .008]];
  const o = F('#4e5f6e'), m = F('#8b9ba7'), w = F('#e9edee');
  const h = haut(512, 256, (u, v) => { const g = .60 + .10 * sin(u * 4 - .6) + rau(u * 5, v * 4) * .03, cape = .30 + .10 * sin((u - .15) * 5); let c = farb(o, m, st(cape - .07, cape + .10, v)); c = farb(c, w, st(g, g + .14, v)); c = mal(c, 1 + fbm(u * 30, v * 20) * .05); if (u < .15) c = farb(c, F('#3b4650'), strich(u, v, .004, .15, .47, .55, .022)); c = farb(c, F('#15191d'), 1 - st(.008, .014, Math.hypot(u - .21, v * .4))); return c; });
  const fl = haut(128, 64, (u, v) => mal(o, .95 + rau(u * 8, v * 5) * .08));
  return {teile: [teil(leib(S, {n: 110, m: 44}), h, {glanz: .8}), augen(S, .372, 92, .011, auge(F('#2a1d14'), .6, [5, 5, 7], null, F('#4a5560')), .35),
    teil(flosse([[.07, .108, 0], [.0, .110, 0], [-.07, .096, 0]], [[-.03, .20, 0], [-.075, .222, 0], [-.095, .205, 0], [-.085, .12, 0]], {dick: .010}), fl, {glanz: .7}),
    teil(flosse([[.27, -.075, .065], [.23, -.085, .068], [.19, -.09, .066]], [[.20, -.13, .16], [.11, -.165, .205], [.10, -.16, .19], [.145, -.11, .10]], {dick: .010, schlag: .25}).paar(), fl, {glanz: .7}),
    teil(flosse([[-.385, 0, .008], [-.42, 0, .006], [-.455, 0, .001]], [[-.44, .0, .09], [-.51, .0, .155], [-.505, .0, .12], [-.475, 0, .001]], {dick: .009}).paar(), fl, {glanz: .7})], welle: [.004, -.02, .11, 3.6, 3.4, 1]};
};
// ---------- Riesenmanta ----------
T.manta = () => {
  const S = [[.215, .008, -.030, .115, 2.6], [.20, .030, -.048, .15, 2.4], [.15, .055, -.060, .25, 1.35], [.08, .072, -.062, .44, .95], [.0, .078, -.060, .56, .82], [-.08, .070, -.050, .46, .85], [-.17, .046, -.034, .23, 1.1], [-.25, .024, -.018, .09, 1.6], [-.30, .010, -.008, .02, 2]];
  const w = q => [0, Math.max(0, Math.abs(q[2]) - .10) * 1.15, Math.max(0, Math.abs(q[2]) - .1) * 2.4, 0];
  const f = leib(S, {n: 90, m: 96, w, mod: q => { const z = Math.abs(q[2]), k = Math.max(0, z - .12); q[0] -= k * k * .72; return q; }});
  const h = haut(768, 512, (u, v) => { const r = rau(u * 6, v * 9), s = v < .5 ? v * 2 : 2 - v * 2; if (v < .5) { let c = farb(F('#181c22'), F('#2a3038'), klemm(.4 + fbm(u * 10, v * 16) * .8)); const e = st(.05, .02, Math.abs(u - .30 - s * .16 + r * .02) - .05 * (1 - s)) * st(.08, .2, s) * st(.95, .6, s); c = farb(c, F('#c9ced0'), e * .85); return farb(c, F('#9aa1a6'), st(.94, 1, s) * .4); }
    let c = farb(F('#f0f1ec'), F('#bfc4c4'), klemm(st(.75, 1, s) * .8 + fbm(u * 5, v * 8) * .3)); const z = zellen(u * 9, v * 16, 1); c = farb(c, F('#23282e'), (z[0] < .22 && z[2] > .55 && s < .6 ? 1 : 0) * .9); for (let i = 0; i < 5; i++) { const d = Math.abs(u - .20 - i * .045 - (.5 - s) * .03); if (s > .10 && s < .30) c = farb(c, F('#4a5055'), 1 - st(.004, .010, d)); } return farb(c, F('#30363c'), st(.90, 1, s)); });
  const dunkel = haut(64, 64, (u, v) => farb(F('#14181d'), F('#2a3038'), v)), lap = flosse([[.205, .0, .10], [.20, -.012, .13], [.185, -.02, .16]], [[.32, -.035, .085], [.335, -.05, .105], [.30, -.05, .135]], {dick: .012, n: 14}).paar();
  return {teile: [teil(f, h, {glanz: .55}), teil(lap, dunkel, {glanz: .5}), teil(leib([[.213, .012, -.030, .105, 2.6], [.17, .006, -.022, .09, 2.4], [.12, 0, -.01, .04]], {n: 12}), einfarb(F('#3a3034')), {glanz: .1}), augen(S, .175, 90, .014, auge(F('#2b2620'), .6, [5, 5, 6], null, F('#20262c')), .2),
    teil(rohr([[-.28, .0, 0], [-.45, .0, 0], [-.66, -.015, 0]], t => .009 * (1 - t) + .0015, {weich: .03}), dunkel, {glanz: .4}), teil(flosse([[-.22, .035, 0], [-.27, .022, 0]], [[-.27, .07, 0], [-.30, .05, 0], [-.30, .02, 0]], {dick: .006, n: 8}), dunkel, {glanz: .4})], schlag: [1.5, .62, .05], L: 1};
};
// ---------- Weisser Hai ----------
T.weisserhai = () => {
  const S = [[.50, .002, -.012, .004], [.485, .022, -.026, .022], [.45, .046, -.044, .046], [.39, .070, -.068, .066], [.28, .096, -.096, .086], [.12, .112, -.110, .094], [-.04, .098, -.094, .078], [-.20, .064, -.058, .048], [-.32, .036, -.030, .026], [-.39, .022, -.020, .022], [-.42, .024, -.020, .010]];
  const o = F('#59646b'), o2 = F('#7c868b'), w = F('#eceae2');
  const h = haut(768, 320, (u, v) => { const g = .555 + .035 * sin(u * 9) + fbm(u * 16, v * 3) * .05; let c = farb(farb(o, o2, st(.0, .5, v)), w, st(g - .012, g + .018, v)); c = mal(c, 1 + fbm(u * 40, v * 30) * .07); c = farb(c, F('#23282b'), kiemen(u, v, .272, 5, .0165, .36, .66, .0042, .02) * .85); const mu = .095 + .042 * st(.62, .98, v); if (v > .62) { const d = u - (.142 - .062 * Math.pow((v - .62) / .38, 1.5)); c = farb(c, F('#3a1518'), (1 - st(.007, .012, Math.abs(d))) * st(.62, .66, v)); } if (v > .60 && v < .72) c = farb(c, F('#2c3235'), (1 - st(.006, .010, Math.hypot(u - .045, (v - .66) * .35))) * .9); const z = zellen(u * 120, v * 50, 1); if (u < .12) c = farb(c, F('#41494d'), z[0] < .16 && z[2] > .6 ? .5 : 0); return c; });
  const za = new Form(); for (let i = -13; i <= 13; i++) { const a = i / 13; const v = 1 - Math.abs(a) * .34, u = .142 - .062 * Math.pow((v - .62) / .38, 1.5), p = auf(S, .5 - u * .92, v * 180), s = Math.sign(a) || 1, f = 1 - .4 * Math.abs(a); za.kegel([p[0] + .004, p[1] + .004, p[2] * s * .97], [p[0] - .004, p[1] - .019 * f, p[2] * s * .96], .0056, {m: 4}); za.kegel([p[0] - .014, p[1] - .006, p[2] * s * .93], [p[0] - .009, p[1] - .001 + .008 * f, p[2] * s * .93], .0045, {m: 4}); }
  const fl = haut(256, 96, (u, v) => { const c = farb(o, o2, .3 + rau(u * 6, v * 4) * .3); return farb(c, F('#394247'), st(.75, 1, v) * .7); }), br = haut(256, 96, (u, v) => farb(mal(o, 1.02 + rau(u * 6, v * 4) * .1), F('#2b3134'), st(.86, 1, v)));
  return {teile: [teil(leib(S, {n: 130, m: 52}), h, {glanz: .5}), teil(za, einfarb(F('#f6f3e8')), {glanz: .8}), augen(S, .437, 78, .0088, einfarb(F('#0a0b0d')), .25),
    teil(flosse([[.145, .108, 0], [.07, .110, 0], [-.005, .098, 0]], [[.04, .215, 0], [.0, .245, 0], [-.025, .235, 0], [-.04, .115, 0]], {dick: .012, n: 26}), fl, {glanz: .4}),
    teil(flosse([[.225, -.060, .070], [.16, -.072, .078], [.105, -.075, .070]], [[.13, -.115, .20], [.035, -.155, .30], [.015, -.155, .29], [.055, -.09, .13]], {dick: .013, schlag: .12, n: 26}).paar(), br, {glanz: .4}),
    teil(flosse([[-.385, .022, 0], [-.405, .0, 0], [-.395, -.018, 0]], [[-.49, .165, 0], [-.515, .170, 0], [-.455, .03, 0], [-.45, -.01, 0], [-.49, -.105, 0], [-.475, -.115, 0]], {dick: .009, n: 40}), fl, {glanz: .4}),
    teil(flosse([[-.215, .058, 0], [-.255, .048, 0]], [[-.26, .080, 0], [-.275, .078, 0], [-.27, .046, 0]], {dick: .004, n: 8}), fl), teil(flosse([[-.235, -.050, 0], [-.27, -.040, 0]], [[-.28, -.075, 0], [-.293, -.072, 0], [-.285, -.036, 0]], {dick: .004, n: 8}), br),
    teil(flosse([[-.09, -.085, .03], [-.15, -.072, .025]], [[-.14, -.115, .06], [-.17, -.11, .055], [-.175, -.07, .025]], {dick: .005, n: 8}).paar(), br), teil(leib([[-.30, .004, -.002, .034, 1.2], [-.36, .005, -.003, .042, 1.1], [-.41, .004, -.002, .026, 1.2]], {n: 12, m: 16}), einfarb(o), {glanz: .4})], welle: [.004, -.015, .085, 4.6, 2.3, 0]};
};
// ---------- Walhai ----------
T.walhai = () => {
  const S = [[.485, .010, -.018, .085, 3.2], [.478, .024, -.032, .100, 3], [.44, .046, -.052, .112, 2.7], [.36, .070, -.076, .112, 2.3], [.22, .090, -.092, .102], [.06, .096, -.088, .088], [-.10, .082, -.070, .066], [-.25, .052, -.044, .040], [-.36, .028, -.024, .020], [-.42, .022, -.018, .009]];
  const o = F('#31506a'), d = F('#22394d'), w = F('#e9f0ee');
  const h = haut(1024, 448, (u, v) => { const g = .66 + .05 * sin(u * 5); let c = farb(d, o, st(0, .5, v) + rau(u * 6, v * 5) * .15); const y = v * 22, l = 26, x = u * l * (u < .16 ? 2.3 : 1); const fx = x - Math.floor(x) - .5, z1 = y * .75, fy = z1 - Math.floor(z1) - .5, q = rau(Math.floor(x) * 3.1, Math.floor(z1) * 2.3), R = (u < .16 ? .24 : .20) + q * .07; const p = 1 - st(R - .05, R + .04, Math.hypot(fx + q * .15, fy * (u < .16 ? 1 : .9))); c = farb(c, w, p * .88); if (u > .16 && u < .86) c = farb(c, w, (1 - st(.022, .040, Math.abs(fx > 0 ? fx - .5 : fx + .5))) * .42); c = farb(c, w, st(g, g + .1, v)); for (const k of [.17, .30, .42]) c = farb(c, plus(o, 38), (1 - st(.004, .012, Math.abs(v - k - .03 * sin(u * 3)))) * st(.12, .25, u) * .5); c = farb(c, F('#101a22'), kiemen(u, v, .20, 5, .024, .36, .66, .005, .01) * .85); if (u < .022) c = farb(c, F('#18242e'), (1 - st(.02, .05, Math.abs(v - .52))) * .9); return c; });
  const fl = haut(256, 128, (u, v) => { const z = zellen(u * 9, v * 6, .5); return farb(farb(d, o, .5), w, z[0] < .17 ? .85 : 0); });
  return {teile: [teil(leib(S, {n: 130, m: 56, mod: (q, u, v) => { for (const k of [.17, .30, .42]) { const e = Math.exp(-(((v - k) / .012) ** 2)) * st(.1, .25, u) * st(1, .7, u) * .0035; q[1] += e * cos(v * PI); q[2] += Math.sign(q[2]) * e * sin(v * PI); } return q; }}), h, {glanz: .45}),
    teil(leib([[.4862, .001, -.010, .078, 3], [.4852, .003, -.012, .082, 3], [.46, .002, -.01, .07]], {n: 6}), einfarb(F('#0d1319')), {glanz: 0}), augen(S, .455, 88, .0065, auge(F('#5d5346'), .55, [5, 5, 7], null, F('#1c2a36')), .1),
    teil(flosse([[-.03, .088, 0], [-.08, .084, 0], [-.13, .072, 0]], [[-.10, .155, 0], [-.135, .180, 0], [-.155, .170, 0], [-.16, .075, 0]], {dick: .010}), fl, {glanz: .4}), teil(flosse([[-.225, .056, 0], [-.265, .046, 0]], [[-.26, .082, 0], [-.285, .085, 0], [-.285, .043, 0]], {dick: .005, n: 10}), fl, {glanz: .4}),
    teil(flosse([[.225, -.055, .092], [.17, -.062, .095], [.12, -.062, .086]], [[.15, -.09, .20], [.055, -.12, .29], [.03, -.12, .28], [.065, -.075, .14]], {dick: .012, schlag: .18, n: 26}).paar(), fl, {glanz: .4}),
    teil(flosse([[-.385, .024, 0], [-.41, .0, 0], [-.40, -.016, 0]], [[-.50, .175, 0], [-.525, .180, 0], [-.465, .03, 0], [-.455, -.01, 0], [-.49, -.09, 0], [-.475, -.098, 0]], {dick: .008, n: 40}), fl, {glanz: .4}), teil(flosse([[-.15, -.058, .02], [-.20, -.050, .018]], [[-.19, -.088, .045], [-.215, -.085, .04], [-.22, -.048, .018]], {dick: .004, n: 8}).paar(), fl)], welle: [.004, -.01, .075, 4.2, 1.25, 0]};
};
// ---------- Blauwal ----------
T.blauwal = () => {
  const S = [[.50, -.010, -.022, .022, 2.4], [.49, -.002, -.034, .038, 2.4], [.45, .010, -.052, .055, 2.3], [.38, .024, -.066, .067, 2.2], [.28, .046, -.074, .073], [.14, .056, -.072, .074], [-.02, .056, -.060, .065], [-.18, .046, -.044, .046], [-.31, .030, -.026, .024], [-.41, .015, -.012, .009], [-.455, .007, -.006, .004]];
  const a = F('#4f7186'), b = F('#86a5b4'), c0 = F('#c9d3d0');
  const kiefer = u => .47 + .035 * sin(u * 14), falt = (u, v) => v > .62 && u < .50 ? st(.62, .67, v) * st(.50, .42, u) * st(.02, .06, u) : 0;
  const h = haut(1024, 384, (u, v) => { const n = fbm(u * 34, v * 9, 2, 5), z = zellen(u * 60, v * 22, 1); let c = farb(a, b, klemm(.42 + n * 1.5)); c = farb(c, c0, (z[0] < .30 && z[2] > .45 ? 1 : 0) * .22); c = farb(c, F('#35546a'), st(.25, .0, v) * .35); const f = falt(u, v); if (f) { const s = Math.abs(sin(v * 74)); c = mal(c, 1 - f * .42 * (1 - st(.1, .5, s))); c = farb(c, c0, f * .28 * st(.5, 1, s)); } if (u < .24) c = farb(c, F('#1d3341'), strich(u, v, .0, .235, .42, .56, .012) * .9); c = farb(c, F('#16242d'), 1 - st(.004, .008, Math.hypot((u - .215) * 1, Math.abs(v - .03) * .35))); return c; });
  const fl = haut(256, 96, (u, v) => farb(a, b, klemm(.35 + fbm(u * 8, v * 8, 5) * 1.2)));
  return {teile: [teil(leib(S, {n: 150, m: 72, mod: (q, u, v) => { const f = falt(u, v); if (f) { const s = -.0024 * f * (1 - Math.abs(sin(v * 74))); q[1] -= s * -cos(v * PI) * -1; q[2] += Math.sign(q[2]) * s * sin(v * PI); } if (u < .2 && v < .06) q[1] += .003 * st(.06, 0, v) * st(0, .08, u); return q; }}), h, {glanz: .55}), augen(S, .272, 104, .0052, auge(F('#20262c'), .6, [4, 4, 6], null, F('#34505f')), .15),
    teil(flosse([[-.235, .040, 0], [-.265, .036, 0]], [[-.262, .056, 0], [-.275, .056, 0], [-.28, .033, 0]], {dick: .003, n: 10}), fl, {glanz: .5}),
    teil(flosse([[.215, -.045, .066], [.18, -.050, .070], [.15, -.050, .066]], [[.15, -.075, .125], [.075, -.10, .165], [.065, -.10, .155], [.10, -.07, .09]], {dick: .007, schlag: .3, n: 24}).paar(), fl, {glanz: .5}),
    teil(flosse([[-.415, 0, .005], [-.44, 0, .004], [-.465, 0, .001]], [[-.46, 0, .055], [-.515, 0, .125], [-.505, 0, .09], [-.485, 0, .001]], {dick: .006, n: 26}).paar(), fl, {glanz: .5})], welle: [.002, -.01, .085, 3.0, 1.0, 1]};
};
// ---------- Sardine (für den Schwarm, wenig Dreiecke) ----------
T.sardine = () => {
  const S = [[.42, .0, -.012, .006], [.38, .040, -.048, .030], [.25, .075, -.088, .046], [.05, .080, -.098, .046], [-.16, .055, -.066, .030], [-.32, .024, -.026, .010]];
  const h = haut(256, 128, (u, v) => { let c = farb(F('#1d4a5e'), F('#3f7f90'), st(0, .26, v)); c = farb(c, F('#d5e3e6'), st(.26, .42, v)); c = farb(c, F('#f6f8f4'), st(.6, .9, v)); c = mal(c, schuppe(u, v, 34, 16, .16)); const x = u * 12 - 2.5; if (x > 0 && x < 7) c = farb(c, F('#173b4c'), (1 - st(.10, .18, Math.hypot(x - Math.floor(x) - .5, (v - .37) * 5))) * .7); c = farb(c, F('#a9b9be'), kiemen(u, v, .235, 1, .1, .25, .85, .012) * .7); const e = Math.hypot((u - .105) * 1.25, (v - .40) * .42); c = farb(c, F('#e8ead8'), 1 - st(.026, .032, e)); return farb(c, F('#07080a'), 1 - st(.014, .019, e)); });
  const fl = strahlen(F('#8fb0b6'), F('#cfe0e0'), 9, .9, .5, .3);
  return {teile: [teil(leib(S, {n: 18, m: 12}), h, {glanz: 1, rand: .5}), teil(flosse([[-.31, .022, 0], [-.31, -.022, 0]], [[-.50, .115, 0], [-.41, .0, 0], [-.50, -.12, 0]], {n: 8, m: 2}), fl, {glanz: .4}), teil(flosse([[.08, .076, 0], [-.05, .072, 0]], [[.0, .135, 0], [-.08, .085, 0]], {n: 4, m: 2}), fl)], welle: [.004, -.02, .10, 5, 11, 0]};
};
// ---------- Ohrenqualle ----------
T.ohrenqualle = () => {
  const g = glocke([[.001, .20], [.10, .192], [.22, .155], [.31, .085], [.345, .01], [.335, -.035], [.31, -.045]], {n: 44, m: 96, falten: 16, tief: .03}), g2 = glocke([[.001, .13], [.12, .118], [.22, .075], [.29, .015], [.31, -.045]], {n: 24, m: 72});
  const gon = (u, v) => { const r = u * .40, a = v * 2 * PI; let m = 0; for (let i = 0; i < 4; i++) { const b = i * PI / 2 + .4, x = r * cos(a) - .115 * cos(b), y = r * sin(a) - .115 * sin(b), d = Math.hypot(x, y), w = Math.atan2(y, x) - b, k = Math.abs(Math.atan2(sin(w), cos(w))); m = Math.max(m, (1 - st(.012, .022, Math.abs(d - .056))) * st(.55, .85, k)); } return m; };
  const h = haut(512, 512, (u, v) => { const m = gon(u, v), k = Math.pow(Math.abs(sin(v * PI * 32 + sin(u * 22) * .5)), 14) * st(.38, .75, u), r = st(.86, .98, u); let c = farb(F('#b9d6ec'), F('#e8f4fb'), r); c = farb(c, F('#e58ac0'), m); return [...c, .26 + .62 * m + .28 * k + .36 * r + rau(u * 8, v * 30) * .03]; });
  const fr = new Form(), r = zufall(3); for (let i = 0; i < 120; i++) { const a = i / 120 * 2 * PI, l = .10 + r() * .12, x = cos(a) * .325, z = sin(a) * .325; fr.rohr([[x, -.035, z], [x * 1.01, -.035 - l * .5, z * 1.01], [x * .96, -.035 - l, z * .96]], t => .0022 * (1 - t * .7), {n: 6, m: 4, weich: .045, puls: 1}); }
  const arm = new Form(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4 + PI / 4, c = cos(a), s = sin(a), P = [], Q = []; for (let k = 0; k <= 16; k++) { const t = k / 16, x = .03 + .15 * t; P.push([x * c, .06 - .38 * t, x * s]); const w = .035 * (1 - t * .6), b = sin(t * 34) * .018; Q.push([(x + w) * c - s * b, .055 - .38 * t, (x + w) * s + c * b]); } arm.flosse(P, Q, {n: 50, m: 5, weich: .02}); }
  const ha = haut(128, 32, (u, v) => [236, 214, 232, .55 + .3 * v]);
  return {teile: [teil(arm, ha, {art: 1, klar: 1, durch: 1, rand: .4}), teil(fr, einfarb(F('#dcecf8'), .55), {klar: 1, durch: 1}), teil(g2, haut(8, 8, () => [190, 215, 238, .20]), {art: 1, klar: 1.2, durch: 1, rand: .3}), teil(g, h, {art: 1, klar: 1.5, durch: 1, rand: .6, glanz: .9})], puls: [2.1, .20, 1.1], L: .8, nase: .35};
};
// ---------- Kaiserpinguin (schwimmend) ----------
T.pinguin = () => {
  const S = [[.50, .010, .004, .003], [.46, .020, -.006, .010], [.425, .028, -.014, .015], [.40, .050, -.026, .034], [.35, .066, -.040, .046], [.28, .070, -.058, .056], [.16, .095, -.100, .096], [.0, .110, -.120, .115], [-.17, .100, -.105, .102], [-.30, .064, -.062, .062], [-.38, .026, -.022, .028], [-.42, .008, -.006, .008]];
  const s = F('#14181d'), g = F('#3f4c58'), w = F('#f4f2ea');
  const h = haut(768, 384, (u, v) => { const n = fbm(u * 70, v * 16) * .10; let c = farb(g, F('#5a6874'), klemm(.4 + n * 3 + rau(u * 80, v * 60) * .3)); const gr = u < .20 ? .98 : u < .34 ? mix(.98, .50, st(.20, .34, u)) : .52 + .04 * sin(u * 7); c = farb(c, s, (1 - st(.02, .055, Math.abs(v - gr + .03))) * st(.25, .36, u) * .9); if (u < .235) c = s; if (u >= .235) c = farb(c, farb(w, F('#fbe9b0'), st(.46, .28, u) * .8), st(gr - .008, gr + .014, v + n * .1)); const o = Math.hypot((u - .235) * 1.4, (v - .50) * .62); c = farb(c, F('#f6a51e'), (1 - st(.055, .085, o)) * .95); if (u > .235 && u < .37 && v > .5) c = farb(c, F('#f9c545'), st(.37, .24, u) * .75 * st(.45, .62, v)); if (u < .095) c = farb(s, F('#d9783f'), (1 - st(.03, .07, Math.abs(v - .66))) * st(.01, .02, u)); return mal(c, .96 + .10 * Math.abs(sin(u * 190 + rau(u * 40, v * 60) * 3)) * (u > .2 ? 1 : .2)); });
  const fl = haut(256, 96, (u, v) => farb(F('#1b2026'), F('#3a4550'), klemm(.4 + rau(u * 14, v * 30) * .4)));
  return {teile: [teil(leib(S, {n: 120, m: 48}), h, {glanz: .5}), augen(S, .372, 70, .0085, auge(F('#4a2f1c'), .55, [4, 4, 5], null, F('#14181d')), .3),
    teil(flosse([[.20, .015, .088], [.14, .0, .105], [.09, -.005, .110]], [[.10, .0, .235], [.0, -.02, .335], [-.035, -.02, .325], [.0, -.01, .20]], {dick: .012, schlag: 1, verzug: .8, n: 24, m: 16}).paar(), fl, {glanz: .4}),
    teil(flosse([[-.36, -.018, .032], [-.375, -.02, .018], [-.38, -.02, .004]], [[-.45, -.03, .050], [-.475, -.032, .032], [-.455, -.03, .008]], {dick: .010, n: 10}).paar(), einfarb(F('#22272c')), {glanz: .3}), teil(leib([[-.37, .014, -.010, .026], [-.44, .006, -.004, .018], [-.48, .002, 0, .004]], {n: 10, m: 14}), einfarb(s), {glanz: .3})], schlag: [4.6, .75, .1], welle: [0, 0, .01, 2, 4.6, 1]};
};
// ---------- Mondfisch ----------
T.mondfisch = () => {
  const S = [[.40, .012, -.030, .010], [.385, .050, -.066, .038], [.33, .135, -.150, .072], [.20, .250, -.262, .098], [.03, .300, -.312, .100], [-.14, .270, -.285, .080], [-.24, .235, -.250, .050], [-.285, .215, -.230, .022], [-.30, .205, -.220, .010]];
  const h = haut(640, 384, (u, v) => { const n = fbm(u * 9, v * 9, 1, 5), z = zellen(u * 26, v * 24, 1); let c = farb(F('#6f7f88'), F('#c3cacb'), klemm(.45 + n * 1.2 + (v - .5) * .5)); c = farb(c, F('#e6e8e2'), (z[0] < .3 && z[2] > .5 ? 1 : 0) * .35); c = mal(c, 1 + rau(u * 90, v * 90) * .10); c = farb(c, F('#3c474e'), (1 - st(.010, .024, Math.hypot((u - .335) * .75, (v - .47) * .5))) * .9); c = farb(c, F('#4c585e'), st(.9, 1, u) * .35); return farb(c, F('#3a2a2a'), (1 - st(.35, .6, u / .03)) * .8); });
  const fl = strahlen(F('#77868e'), F('#56636b'), 14, 1, 1, .25), sa = strahlen(F('#8b999f'), F('#66747b'), 11, 1, 1, .3);
  return {teile: [teil(leib(S, {n: 100, m: 48}), h, {glanz: .5}), augen(S, .285, 74, .022, auge(F('#c9c2a4'), .5, [6, 6, 8], F('#5a5648'), F('#9aa5a8')), .35),
    teil(flosse([[-.08, .285, 0], [-.15, .262, 0], [-.225, .235, 0]], [[-.16, .56, 0], [-.205, .60, 0], [-.235, .56, 0], [-.262, .25, 0]], {dick: .014, weich: .035}), fl, {glanz: .4}), teil(flosse([[-.08, -.298, 0], [-.15, -.275, 0], [-.225, -.25, 0]], [[-.16, -.55, 0], [-.205, -.595, 0], [-.235, -.555, 0], [-.262, -.265, 0]], {dick: .014, weich: .035}), fl, {glanz: .4}),
    teil(flosse([[-.285, .21, 0], [-.295, .07, 0], [-.295, -.08, 0], [-.285, -.225, 0]], [[-.325, .22, 0], [-.375, .12, 0], [-.365, .05, 0], [-.395, -.01, 0], [-.365, -.07, 0], [-.375, -.14, 0], [-.325, -.235, 0]], {dick: .008, n: 40, weich: .012}), sa, {glanz: .4}), teil(flosse([[.13, .015, .100], [.12, -.02, .102], [.10, -.045, .100]], [[.06, .06, .135], [.02, .01, .15], [.04, -.06, .135]], {schlag: .6}).paar(), sa, {glanz: .3})], welle: [0, 0, .015, 2, 1.8, 0], schlag: [5, .4, 0]};
};
// ---------- Krake ----------
T.krake = () => {
  const c1 = F('#cf6636'), c2 = F('#8e3a22'), c3 = F('#f3c79c'), mu = (u, v, k) => { const n = fbm(u * 9 * k, v * 9, 3, 5), z = zellen(u * 34 * k, v * 26, 1); let c = farb(c2, c1, klemm(.55 + n * 1.5)); c = farb(c, c3, klemm(n * 2 - .55) * .6); return farb(mal(c, .86), plus(c, 12), st(.10, .30, z[1])); };
  const S = [[.0, .30, .13, .08], [-.05, .335, .10, .12], [-.14, .385, .085, .155], [-.25, .385, .08, .165], [-.36, .31, .085, .135], [-.42, .22, .12, .07], [-.435, .18, .15, .01]], K = [[.135, .11, .02, .03], [.11, .165, .0, .085], [.05, .205, -.02, .115], [-.03, .22, .02, .115], [-.10, .23, .06, .09]];
  const kopf = haut(512, 256, (u, v) => mu(u, v, 1)), A = new Form(), N = new Form(), r = zufall(11);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI, L = .62 + r() * .16, k = (r() - .5) * 1.4 + (i % 2 ? .7 : -.7), P = []; for (let j = 0; j <= 12; j++) { const t = j / 12, w = a + k * t * t * 1.3 + sin(t * 5 + i) * .10, d = .055 + L * t * (1 - .12 * t * t); P.push([.04 + d * cos(w), .055 * (1 - t) ** 2 - .035 + .022 * sin(t * 7 + i) * t, d * sin(w)]); } const R = t => .056 * Math.pow(1 - t, 1.15) + .003; A.rohr(P, R, {n: 70, m: 14, weich: .035, ab: .3}); const Q = wegPunkte(P, 60); for (let j = 2; j < 56; j++) { const t = j / 60, p = Q[j], q = Q[j + 1], l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, nx = -(q[2] - p[2]) / l, nz = (q[0] - p[0]) / l, R1 = R(t); for (const s of [-1, 1]) { const g = R1 * .34, m = .035 * Math.pow(klemm((t - .3) / .7), 2); N.kugel([p[0] + nx * R1 * .55 * s, p[1] - R1 * .78, p[2] + nz * R1 * .55 * s], g, {n: 4, m: 7, s: [1, .6, 1], w: [m, 0, 0, 0]}); } } }
  const haut3 = glocke([[.02, .09], [.10, .045], [.17, -.01], [.21, -.035]], {n: 16, m: 64, falten: 8, tief: .28}).stell((p, n) => n ? p : [p[0] + .04, p[1], p[2]]).gewicht(() => [0, 0, 0, 0]);
  const au = kugel([0, 0, 0], .034, {s: [1, .85, .8]}).stell((p, n) => n ? p : [p[0] + .075, p[1] + .20, p[2] + .072]).paar(), lid = kugel([.066, .195, .064], .044, {s: [1.1, 1, .8]}).paar();
  const aug = haut(96, 96, (u, v) => { const t = v * PI, x = sin(t) * cos(u * 2 * PI), y = sin(t) * sin(u * 2 * PI); if (Math.abs(y) < .14 && Math.abs(x) < .62) return [8, 6, 6]; return v < .42 ? farb(F('#f0c05a'), F('#a35a1c'), st(.1, .42, v)) : mu(u, v, 1); });
  return {teile: [teil(leib(S, {n: 60, m: 40, mod: q => { const k = fbm(q[0] * 26, q[1] * 26, q[2] * 26) * .012; q[1] += k; q[2] += k; return q; }}), kopf, {glanz: .55}), teil(leib(K, {n: 40, m: 36}), kopf, {glanz: .55}), teil(haut3, kopf, {glanz: .5}), teil(A, haut(512, 128, (u, v) => farb(mu(u, v, 3), F('#f1d3bb'), st(.72, .95, v) * .8)), {glanz: .6}), teil(N, einfarb(F('#f3dcc8')), {glanz: .5}), teil(lid, kopf, {glanz: .5}), teil(au, aug, {glanz: 1}), teil(rohr([[.0, .06, .09], [.03, .055, .15], [.07, .07, .175]], t => .022 - t * .006, {n: 12, m: 12}), kopf, {glanz: .5})], welle: null, nase: .6, L: 1.3};
};
})();
