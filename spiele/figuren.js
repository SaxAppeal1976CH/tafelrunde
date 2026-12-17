// Schachfiguren (Staunton-Silhouetten, eigene Zeichnung), viewBox 0 0 100 100.
// Weiss: Elfenbein mit dunkler Kontur. Schwarz: Ebenholz mit Messingkontur.
(function () {
'use strict';
const SOCKEL = 'M22 90Q22 84 28 83H72Q78 84 78 90Q78 93 74 93H26Q22 93 22 90Z';
const RING = 'M28 83Q29 78 34 77H66Q71 78 72 83Z';
const FORM = {
  p: '<circle cx="50" cy="31" r="11.5"/>' +
     '<path d="M39 44Q50 40 61 44Q62 47 58 48Q59 62 67 77H33Q41 62 42 48Q38 47 39 44Z"/>',
  r: '<path d="M30 17H39V24H45V17H55V24H61V17H70V33Q70 36 66 37H34Q30 36 30 33Z"/>' +
     '<path d="M35 37H65L62 72Q67 73 67 77H33Q33 73 38 72Z"/>',
  b: '<circle cx="50" cy="10.5" r="4.6"/>' +
     '<path d="M50 15C62 23 65 36 58 46H42C35 36 38 23 50 15Z"/>' +
     '<path d="M38 46H62Q64 50 58 51Q58 64 65 75Q67 76 67 77H33Q33 76 35 75Q42 64 42 51Q36 50 38 46Z"/>',
  n: '<path d="M33 77Q31 62 39 54Q44 49 44 45Q37 47 31 50Q24 52 21 47Q19 43 23 39L37 25Q39 18 45 13L47 9L51 15Q62 16 69 26Q76 38 73 54Q71 66 70 77Z"/>',
  q: '<path d="M27 22L35 46H65L73 22L62 36L57 16L50 34L43 16L38 36Z"/>' +
     '<circle cx="27" cy="20" r="4"/><circle cx="43" cy="14" r="4"/><circle cx="57" cy="14" r="4"/><circle cx="73" cy="20" r="4"/><circle cx="50" cy="31" r="3.6"/>' +
     '<path d="M35 46H65Q67 50 61 51Q59 64 66 75Q68 76 68 77H32Q32 76 34 75Q41 64 39 51Q33 50 35 46Z"/>',
  k: '<path d="M46.5 4H53.5V10H59V16H53.5V22H46.5V16H41V10H46.5Z"/>' +
     '<path d="M31 30Q50 18 69 30L64 46H36Z"/>' +
     '<path d="M36 46H64Q66 50 60 51Q58 64 65 75Q67 76 67 77H33Q33 76 35 75Q42 64 40 51Q34 50 36 46Z"/>'
};
// feine Linien und Glanz pro Figur
const DETAIL = {
  p: '<path class="gl" d="M44 25Q47 22 51 22"/>',
  r: '<path class="ln" d="M36 37H64M38 72H62"/>',
  b: '<path class="ln" d="M53 26L46 36M40 46H60"/>',
  n: '<circle class="au" cx="44" cy="28" r="2.4"/><path class="ln" d="M51 15Q60 22 63 36Q64 46 61 54M25 45Q27 44 29 45"/>',
  q: '<path class="ln" d="M37 46H63"/>',
  k: '<path class="ln" d="M37 46H63M36 31Q50 25 64 31"/>'
};
function svg(p) {
  const t = p.toLowerCase(), w = p !== t;
  const fill = w ? 'url(#figW)' : 'url(#figS)';
  return `<svg viewBox="0 0 100 100" class="fs ${w ? 'w' : 's'}" aria-hidden="true">` +
    `<g class="schatten"><path d="${SOCKEL}"/></g>` +
    `<g class="koerper" fill="${fill}">${FORM[t]}<path d="${RING}"/><path d="${SOCKEL}"/></g>` +
    `<g class="detail">${DETAIL[t]}</g></svg>`;
}
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  '<linearGradient id="figW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".45" stop-color="#f1e2c2"/><stop offset="1" stop-color="#c9ae7c"/></linearGradient>' +
  '<linearGradient id="figS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4334"/><stop offset=".4" stop-color="#2a1d15"/><stop offset="1" stop-color="#0c0705"/></linearGradient>' +
  '</defs></svg>';
const NAME = {p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König'};
// 3D-Figuren fürs Brett (in Blender gerendert, Satz «Vale of Last Light», nur privat)
const DATEI = {p: 'bauer', n: 'springer', b: 'laeufer', r: 'turm', q: 'dame', k: 'koenig'};
function bild(p) {
  const t = p.toLowerCase(), w = p !== t;
  return `<div class="fs bild ${w ? 'w' : 's'}"><img src="figuren/${w ? 'w' : 'b'}_${DATEI[t]}.webp?v=staunton2" alt="" draggable="false"></div>`;
}
window.Figuren = {svg, bild, DEFS, NAME};
})();
