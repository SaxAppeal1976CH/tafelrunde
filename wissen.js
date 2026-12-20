// Tafelrunde · Wissen – Startseite mit den Themen
(function () {
  'use strict';
  const $ = s => document.querySelector(s), TS = window.TafelSeite, body = document.body;
  const ton = (() => { // leiser Glockenton, respektiert «Ton aus» der Spielesammlung
    let ac = null; const an = () => { try { return localStorage.getItem('tafelrunde.ton') !== '0'; } catch (e) { return true; } };
    return f => { if (!an()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .52); } catch (e) { /* ohne Ton */ } };
  })();
  // Pleuel zwischen Kolben und Kurbel: der Kolben folgt der Kurbel
  const kolben = $('.kolben'), pleuel = $('.pleuel'), kurbel = $('.kurbel');
  kolben.style.animation = kurbel.style.animation = 'none';
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function motor(t) {
    const w = ruhig ? .7 : t / 570, r = 13, l = 44, kx = 100 + Math.sin(w) * r, ky = 96 - Math.cos(w) * r, y = ky - Math.sqrt(l * l - (kx - 100) ** 2);
    kolben.setAttribute('transform', `translate(0 ${(y - 44).toFixed(2)})`); kurbel.setAttribute('transform', `rotate(${(w * 57.2958 % 360).toFixed(2)} 100 96)`); pleuel.setAttribute('d', `M100 ${y.toFixed(2)}L${kx.toFixed(2)} ${ky.toFixed(2)}`);
    if (!ruhig) requestAnimationFrame(motor);
  }
  requestAnimationFrame(motor);
  // Sterne im Hintergrund
  const cv = $('#sterne');
  function sterne() {
    const d = Math.min(2, devicePixelRatio || 1), w = cv.width = innerWidth * d, h = cv.height = innerHeight * d, x = cv.getContext('2d'); let s = 7; const z = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const g = z() ** 6; x.globalAlpha = .18 + g * .7; x.fillStyle = z() > .7 ? '#ffe3b8' : '#dfe8ff'; x.beginPath(); x.arc(z() * w, z() * h, (.45 + g * 1.1) * d, 0, 7); x.fill(); }
  }
  sterne();
  const weg = (fn) => { body.classList.add('weg'); setTimeout(fn, 400); };
  $('#zurueck').addEventListener('click', () => { ton(392); weg(() => TS.hin('index.html?state=menu')); });
  $('#drehen').addEventListener('click', () => {
    ton(523);
    if (TS.rahmen) { TS.rahmen.wenden(); return; }
    if (TS.solo) { TS.setzen(true, TS.seite === 180 ? 0 : 180); weg(() => location.reload()); return; }
    const u = new URL(location.href); if (u.searchParams.get('gedreht') === '1') u.searchParams.delete('gedreht'); else u.searchParams.set('gedreht', '1'); weg(() => location.replace(u.href));
  });
  document.querySelectorAll('.karte').forEach(k => k.addEventListener('click', () => {
    if (k.dataset.hin) { ton(659); weg(() => location.replace(k.dataset.hin)); return; }
    ton(262); k.animate([0, -5, 5, -3, 3, 0].map(x => ({transform: `translateX(${x}px)`})), {duration: 380, easing: 'ease-out'});
  }));
  // Am Tisch zu zweit läuft die Seite im drehbaren Rahmen: bei Grössenwechsel neu ausrichten
  let uhr = 0; addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(sterne, 150); });
  const da = () => requestAnimationFrame(() => body.classList.remove('laden'));
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(da); else da();
  window.__ready = true;
})();
