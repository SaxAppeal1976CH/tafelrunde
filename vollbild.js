// Vollbild im Browser (Handy/DeX): beim ersten Antippen jeder Seite automatisch, da ein Seitenwechsel das Vollbild beendet.
// Auf https (installierbare App) zusätzlich der Offline-Speicher (sw.js), damit alles ohne Mac und ohne Internet läuft.
(function () {
  'use strict';
  const skript = document.currentScript && document.currentScript.src;
  if (skript && location.protocol === 'https:' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(new URL('sw.js', skript)).catch(() => {});
  }
  const d = document, el = d.documentElement;
  const geht = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!geht || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return;
  const istVoll = () => d.fullscreenElement || d.webkitFullscreenElement;
  const los = () => { if (istVoll()) return; try { const p = geht.call(el, {navigationUI: 'hide'}); if (p && p.catch) p.catch(() => {}); } catch (e) { /* egal */ } };
  // Nur auf Geräten ohne Windows-App-Fenster (MEDIASTATION nutzt Edge --app)
  if (/Windows/.test(navigator.userAgent)) return;
  addEventListener('pointerup', los, {capture: true});
})();
