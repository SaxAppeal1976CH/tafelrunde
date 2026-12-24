// Vollbild im Browser (Handy/DeX): beim ersten Antippen jeder Seite automatisch, da ein Seitenwechsel das Vollbild beendet.
// Auf https (installierbare App) zusätzlich der Offline-Speicher (sw.js), damit alles ohne Mac und ohne Internet läuft.
// Ein-Personen-Modus: alles zeigt zu einer Längsseite; sitzt man auf der anderen Seite, wird jede Spielseite um 180° gedreht.
(function () {
  'use strict';
  const skript = document.currentScript && document.currentScript.src;
  if (skript && location.protocol === 'https:' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(new URL('sw.js', skript)).catch(() => {});
  }
  // Dauerspeicher erbitten: Android räumt Spielernamen und Rekorde dann nie von sich aus weg
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* älterer Browser */ }

  // ---------- Ein- oder Zwei-Personen-Modus (gilt für Startseite und alle Spiele) ----------
  const hol = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  // Start der App: wie in den Einstellungen gewählt (solo = eine Person, duo = zwei, zuletzt = wie beim letzten Mal).
  // Umgeschaltet gilt es, bis die App geschlossen wird.
  try {
    if (!sessionStorage.getItem('tafelrunde.sitzung')) {
      sessionStorage.setItem('tafelrunde.sitzung', '1');
      const start = hol('tafelrunde.startmodus', 'solo');
      if (start !== 'zuletzt') localStorage.setItem('tafelrunde.modus', start === 'duo' ? 'duo' : 'solo');
    }
  } catch (e) { /* ohne Speicher */ }
  // Läuft die Seite im Zweier-Rahmen (tisch.html), der sie bei querem Bildschirm ins Hochformat dreht?
  const RAHMEN = (() => { try { return parent !== window && parent.__tisch || null; } catch (e) { return null; } })();
  const WURZEL = new URL('.', skript || location.href);
  const platzKey = sitz => (sitz === 'o') !== !!(RAHMEN && RAHMEN.seite) ? 'b' : 'a';
  const plaetze = () => { try { return JSON.parse(hol('tafelrunde.plaetze', '{}')) || {}; } catch (e) { return {}; } };
  const TS = window.TafelSeite = {
    solo: hol('tafelrunde.modus', 'duo') === 'solo',
    seite: hol('tafelrunde.seite', '0') === '180' ? 180 : 0,
    // Tisch mit Plätzen oben und unten: nur im Zwei-Personen-Modus und auf grossen Bildschirmen
    tisch: () => Math.min(innerWidth, innerHeight) >= 600 && !TS.solo,
    rahmen: RAHMEN,
    fenster: RAHMEN ? parent : window,
    // Zweier-Tisch im Hochformat: jeder hat seine Hälfte
    geteilt: () => TS.tisch() && innerHeight > innerWidth * 1.05,
    // Wer sitzt an welchem Ende? Gilt für alle Spiele, damit jeder seinen Namen nur einmal wählen muss
    platz: sitz => plaetze()[platzKey(sitz)] || null,
    platzSetzen(sitz, id) {
      const p = plaetze(), k = platzKey(sitz), a = k === 'a' ? 'b' : 'a';
      p[k] = id || null; if (id && id !== 'gast' && p[a] === id) p[a] = null;
      try { localStorage.setItem('tafelrunde.plaetze', JSON.stringify(p)); } catch (e) { /* ohne Speicher */ }
    },
    // Seite öffnen: zu zweit im gedrehten Rahmen (oben = der Spieler gegenüber hat getippt), allein direkt
    hin(url, oben) {
      const z = TS.tisch() && !/^index/.test(url) ? 'tisch.html?s=' + encodeURIComponent(url) + (oben ? '&o=1' : '') : url;
      TS.fenster.location.replace(new URL(z, WURZEL).href);
    },
    startmodus: () => { const m = hol('tafelrunde.startmodus', 'solo'); return ['solo', 'duo', 'zuletzt'].includes(m) ? m : 'solo'; },
    startmodusSetzen(m) { try { localStorage.setItem('tafelrunde.startmodus', m); } catch (e) { /* ohne Speicher */ } },
    setzen(solo, seite) {
      TS.solo = !!solo; TS.seite = seite === 180 ? 180 : 0;
      try { localStorage.setItem('tafelrunde.modus', TS.solo ? 'solo' : 'duo'); localStorage.setItem('tafelrunde.seite', String(TS.seite)); } catch (e) { /* ohne Speicher */ }
    }
  };
  const spielSeite = /\/spiele\//.test(location.pathname);
  if (spielSeite && TS.solo && TS.seite === 180) drehen();

  // Ganze Spielseite um 180° drehen. Damit die Spiele weiterrechnen können wie gewohnt,
  // werden Fingerposition und Element-Lage in die gedrehte Sicht umgerechnet.
  function drehen() {
    const h = document.documentElement;
    h.style.cssText += ';width:100vw;height:100vh;overflow:hidden;transform:rotate(180deg);transform-origin:50% 50%';
    h.classList.add('gedreht180');
    const um = (proto, k, f) => {
      const d = proto && Object.getOwnPropertyDescriptor(proto, k);
      if (d && d.get) Object.defineProperty(proto, k, {configurable: true, enumerable: d.enumerable, get() { return f(d.get.call(this)); }});
    };
    const fx = v => innerWidth - v, fy = v => innerHeight - v;
    ['clientX', 'pageX', 'x'].forEach(k => um(MouseEvent.prototype, k, fx));
    ['clientY', 'pageY', 'y'].forEach(k => um(MouseEvent.prototype, k, fy));
    if (window.Touch) { um(Touch.prototype, 'clientX', fx); um(Touch.prototype, 'pageX', fx); um(Touch.prototype, 'clientY', fy); um(Touch.prototype, 'pageY', fy); }
    const gb = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () { const r = gb.call(this); return new DOMRect(innerWidth - r.right, innerHeight - r.bottom, r.width, r.height); };
    const ef = Document.prototype.elementFromPoint;
    Document.prototype.elementFromPoint = function (x, y) { return ef.call(this, innerWidth - x, innerHeight - y); };
    const efs = Document.prototype.elementsFromPoint;
    if (efs) Document.prototype.elementsFromPoint = function (x, y) { return efs.call(this, innerWidth - x, innerHeight - y); };
  }

  // ---------- Vollbild ----------
  const d = TS.fenster.document, el = d.documentElement;
  const geht = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!geht || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return;
  const istVoll = () => d.fullscreenElement || d.webkitFullscreenElement;
  const los = () => { if (istVoll()) return; try { const p = geht.call(el, {navigationUI: 'hide'}); if (p && p.catch) p.catch(() => {}); } catch (e) { /* egal */ } };
  // Nur auf Geräten ohne Windows-App-Fenster (MEDIASTATION nutzt Edge --app)
  if (/Windows/.test(navigator.userAgent)) return;
  addEventListener('pointerup', los, {capture: true});
})();
