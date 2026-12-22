// Stimme: liest Texte vor (Sprachausgabe des Geräts, gratis und ohne Internet).
// Stimme.sag(text) → Promise, die nach dem Vorlesen erfüllt wird (ohne Stimme: nach der Lesezeit).
(function () {
'use strict';
const SY = window.speechSynthesis || null;
const KEY = 'tafelrunde.stimme';
let an = true;
try { const v = localStorage.getItem(KEY); if (v != null) an = v === '1'; } catch (e) { /* egal */ }
let stimme = null, lauf = 0, warm = false;

// beste deutsche Stimme: Schweiz vor Deutschland vor Österreich, «natürliche» und «Premium» bevorzugt
function wahl() {
  if (!SY) return null;
  const alle = SY.getVoices().filter(v => /^de([-_]|$)/i.test(v.lang));
  if (!alle.length) return null;
  const punkte = v => {
    let p = 0;
    const n = v.name.toLowerCase(), l = v.lang.toLowerCase().replace('_', '-');
    if (l === 'de-ch') p += 30; else if (l === 'de-de') p += 20; else if (l === 'de-at') p += 12;
    if (/natural|neural|online/.test(n)) p += 40;
    if (/premium|enhanced|erweitert|verbessert/.test(n)) p += 35;
    if (/google/.test(n)) p += 18;
    if (/anna|helena|petra|katja|seraphina|vicki|leni|amala/.test(n)) p += 6;
    if (/compact|eloquence|grandma|grandpa|rocko|shelley|sandy|flo|reed|eddy/.test(n)) p -= 25;
    if (v.localService) p += 2;
    return p;
  };
  return alle.sort((a, b) => punkte(b) - punkte(a))[0];
}
if (SY) {
  stimme = wahl();
  if (SY.addEventListener) SY.addEventListener('voiceschanged', () => { stimme = wahl(); });
  else SY.onvoiceschanged = () => { stimme = wahl(); };
}

// Lesezeit, falls keine Stimme spricht
const lesezeit = t => Math.min(14000, 1100 + t.length * 62);

// Text in Sätze teilen (lange Äusserungen brechen in manchen Browsern ab)
function saetze(t) {
  const out = [];
  let cur = '';
  for (const w of t.replace(/\s+/g, ' ').trim().split(' ')) {
    cur += (cur ? ' ' : '') + w;
    if (/[.!?]$/.test(w) && cur.length > 24) { out.push(cur); cur = ''; }
  }
  if (cur) out.push(cur);
  return out;
}

// Aussprache: Schachfelder und Zeichen so schreiben, wie man sie sagt
function aussprache(t) {
  return t
    .replace(/\bO-O-O\b/g, 'lange Rochade').replace(/\bO-O\b/g, 'kurze Rochade')
    .replace(/\b([a-h])([1-8])\b/g, (m, f, r) => `${f.toUpperCase()} ${r}`)
    .replace(/«|»/g, '').replace(/–/g, ',').replace(/→/g, 'nach');
}

function stopp() { lauf++; if (SY) try { SY.cancel(); } catch (e) { /* egal */ } }

// Muss einmal direkt nach einem Antippen laufen (iPhone und iPad geben die Stimme sonst nicht frei)
function wecken() {
  if (warm || !SY || !an) return;
  warm = true;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; if (stimme) { u.voice = stimme; u.lang = stimme.lang; } SY.speak(u); } catch (e) { /* egal */ }
}

function sag(text, opt = {}) {
  stopp();
  const id = lauf, t = String(text || '');
  if (!t) return Promise.resolve(true);
  if (!an || !SY || !stimme) return new Promise(r => setTimeout(() => r(id === lauf), opt.still ? 0 : lesezeit(t)));
  return new Promise(res => {
    const teile = saetze(aussprache(t));
    let i = 0, fertig = false;
    const ende = ok => { if (fertig) return; fertig = true; clearTimeout(not); res(ok && id === lauf); };
    // Sicherheitsnetz, falls das Ende-Ereignis ausbleibt
    const not = setTimeout(() => ende(true), lesezeit(t) * 1.8 + 2500);
    const weiter = () => {
      if (id !== lauf) return ende(false);
      if (i >= teile.length) return ende(true);
      const u = new SpeechSynthesisUtterance(teile[i++]);
      u.voice = stimme; u.lang = stimme.lang; u.rate = opt.tempo || .96; u.pitch = 1;
      u.onend = () => setTimeout(weiter, 120);
      u.onerror = () => setTimeout(weiter, 50);
      try { SY.speak(u); } catch (e) { ende(true); }
    };
    weiter();
  });
}

window.Stimme = {
  sag, stopp, wecken, lesezeit,
  get spricht() { return !!(SY && SY.speaking); },
  get da() { return !!(SY && stimme); },
  get name() { return stimme ? stimme.name : ''; },
  an(v) { if (v != null) { an = !!v; try { localStorage.setItem(KEY, an ? '1' : '0'); } catch (e) { /* egal */ } if (!an) stopp(); } return an; }
};
})();
