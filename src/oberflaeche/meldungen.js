// Benachrichtigungs-Stapel (0.1.41, HUD-Schritt 4 – Aussehen und Texte ENTWURF von Claude, Lukas legt fest).
// Das Spiel meldet über lage().meldungen, was gerade passiert ist (Ziel erreicht, neuer Dauerspender, kein Geld …).
// Hier wird daraus ein Kärtchen unten rechts: Symbol, kleine Überschrift, Text. Neue Kärtchen kommen unten dazu,
// ältere rutschen nach oben. Jedes Kärtchen bleibt ANZEIGE_MS echte Sekunden stehen (Maus darauf hält es fest),
// dann gleitet es weg. Klick auf das Kärtchen öffnet das passende Fenster, ✕ schließt es.
// Die Zeit ist echte Zeit, nicht Spielzeit – so verschwinden Meldungen auch bei Tempo x50 nicht sofort.
import { tonSpielen } from './ton.js';
import { TEXTE } from '../inhalte/texte.js';
import { $ } from './ui.js';
import { svgSymbol } from './symbole.js';
import { fensterOeffnen, bereichOeffnen } from './fenster.js';

const ANZEIGE_MS = 9000;   // so lange bleibt ein Kärtchen stehen
const HOECHSTENS = 4;      // mehr Kärtchen auf einmal: das älteste geht

// Welche Art Meldung ist es? Bestimmt Farbe, Symbol und welches Fenster ein Klick öffnet (nur Darstellung).
const ART = {
  zielErreicht: 'ziel', alleZiele: 'ziel',
  neuerDauerspender: 'freude', konfirmiert: 'freude', konfirmand: 'freude',
  keinGeldKaffee: 'warnung', keinGeldAutomat: 'warnung', keineKonfirmanden: 'warnung'
};
const AUSSEHEN = {
  ziel:    { sym: 'ziele',    oeffne: () => bereichOeffnen('ziele') },
  freude:  { sym: 'heiligkeit' },
  warnung: { sym: 'warnung' },
  info:    { sym: 'glocke' }
};
// Fenster je Meldung (falls es eins gibt)
const OEFFNE = {
  neuerDauerspender: () => fensterOeffnen({ art: 'finanzen' }),
  keinGeldKaffee: () => fensterOeffnen({ art: 'finanzen' }),
  keinGeldAutomat: () => fensterOeffnen({ art: 'finanzen' }),
  konfirmand: () => fensterOeffnen({ art: 'menschen' }),
  konfirmiert: () => fensterOeffnen({ art: 'menschen' })
};

const gesehen = new Set();
let erstesMal = true;
const schluessel = m => `${m.code}|${m.name || ''}|${m.zeit}`;

// Wird bei jeder Anzeige mit der Liste aus lage().meldungen aufgerufen.
export function meldungenZeigen(liste) {
  for (const m of liste) {
    const k = schluessel(m);
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    if (!erstesMal) kaertchen(m);   // beim Laden eines Spielstands keine alten Meldungen nachholen
  }
  erstesMal = false;
  if (gesehen.size > 200) { const alt = [...gesehen].slice(0, 100); alt.forEach(k => gesehen.delete(k)); }
}

function kaertchen(m) {
  const textFn = TEXTE.meldung[m.code];
  const text = textFn ? textFn(m.name, m.ware) : '';
  if (!text) return;
  const art = ART[m.code] || 'info', a = AUSSEHEN[art], oeffne = OEFFNE[m.code] || a.oeffne;
  const T = TEXTE.meldungen;
  const el = document.createElement('div');
  el.className = `meldung-karte art-${art}` + (oeffne ? ' klickbar' : '');
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="meldung-symbol">${svgSymbol(a.sym, 26)}</span>`
    + `<span class="meldung-text"><small></small><span></span></span>`
    + `<button class="meldung-zu" aria-label="${T.schliessen}">✕</button><i class="meldung-zeit"></i>`;
  el.querySelector('small').textContent = T.titel[art];
  el.querySelector('.meldung-text > span').textContent = text;
  if (oeffne) el.title = T.oeffnen;
  tonSpielen(art === 'ziel' ? 'ziel' : art === 'warnung' ? 'warnung' : m.code === 'neuerDauerspender' ? 'geld' : 'meldung');   // Ton (0.1.43)
  const stapel = $('meldungen');
  stapel.appendChild(el);
  while (stapel.children.length > HOECHSTENS) stapel.firstElementChild.remove();

  // Ablauf: Balken unten läuft ab; Maus darauf hält an
  let rest = ANZEIGE_MS, start = performance.now(), timer = null;
  const balken = el.querySelector('.meldung-zeit');
  const laufen = () => {
    start = performance.now();
    balken.style.transition = `transform ${rest}ms linear`;
    balken.style.transform = 'scaleX(0)';
    timer = setTimeout(weg, rest);
  };
  const halten = () => {
    clearTimeout(timer);
    rest = Math.max(800, rest - (performance.now() - start));
    const anteil = rest / ANZEIGE_MS;
    balken.style.transition = 'none';
    balken.style.transform = `scaleX(${anteil})`;
  };
  function weg() {
    clearTimeout(timer);
    if (el.classList.contains('geht')) return;
    el.classList.add('geht');
    setTimeout(() => el.remove(), 260);
  }
  el.addEventListener('mouseenter', halten);
  el.addEventListener('mouseleave', laufen);
  el.querySelector('.meldung-zu').addEventListener('click', e => { e.stopPropagation(); weg(); });
  if (oeffne) el.addEventListener('click', () => { oeffne(); weg(); });
  requestAnimationFrame(() => requestAnimationFrame(laufen));
}
