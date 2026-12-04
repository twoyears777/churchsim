// Hintergrundmusik (0.1.43, Wunsch von Lukas): läuft unsichtbar im Hintergrund – kein Spieler, keine Titelanzeige.
// Die Lieder liegen im Ordner `musik/` (Quelle: Ordner „musik“ im Drive von Lukas, für das Spiel auf 128 kbit/s verkleinert).
// Weiteres Lied = Datei in `musik/` legen und hier in LIEDER eintragen.
// Ablauf: Die Lieder laufen in zufälliger Reihenfolge, jedes einmal, dann wird neu gemischt. Zwischen zwei Liedern
// ist eine kurze Pause; jedes Lied wird sanft eingeblendet. Lautstärke über die Regler „Gesamt“ und „Musik“.
// Ist das Spiel im Hintergrund (anderer Tab, Fenster klein) oder steht der Regler auf 0, pausiert die Musik.
import { musikAusgang, hoerbar, nachErsterBeruehrung } from './ton.js';
import { einstellungBeobachten } from './einstellungen.js';

export const LIEDER = ['lied-1.mp3', 'lied-2.mp3', 'lied-3.mp3', 'lied-4.mp3', 'lied-5.mp3', 'lied-6.mp3', 'lied-7.mp3', 'lied-8.mp3'];
const PAUSE_MS = 3000, EINBLENDEN_S = 2;

// Zufällige Reihenfolge; das zuletzt gespielte Lied kommt nicht gleich noch einmal
export function neueReihenfolge(liste, zuletzt, zufall = Math.random) {
  const r = [...liste];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  if (r.length > 1 && r[0] === zuletzt) r.push(r.shift());
  return r;
}

let spieler = null, blende = null, warteschlange = [], zuletzt = null, timer = null;

function naechstes() {
  clearTimeout(timer); timer = null;
  if (!warteschlange.length) warteschlange = neueReihenfolge(LIEDER, zuletzt);
  zuletzt = warteschlange.shift();
  spieler.src = `musik/${zuletzt}`;
  const t = blende.context.currentTime;
  blende.gain.cancelScheduledValues(t);
  blende.gain.setValueAtTime(0, t);
  blende.gain.linearRampToValueAtTime(1, t + EINBLENDEN_S);
  if (darfSpielen()) spieler.play().catch(() => {});
}

const darfSpielen = () => hoerbar('musik') && document.visibilityState !== 'hidden';

function zustandPruefen() {
  if (!spieler) return;
  if (darfSpielen()) { if (spieler.paused && spieler.src && !timer) spieler.play().catch(() => {}); }
  else if (!spieler.paused) spieler.pause();
}

function starten() {
  const aus = musikAusgang();
  if (!aus || spieler || !LIEDER.length) return;
  spieler = new Audio();
  spieler.preload = 'auto';
  blende = aus.context.createGain();
  aus.context.createMediaElementSource(spieler).connect(blende).connect(aus);
  spieler.addEventListener('ended', () => { timer = setTimeout(naechstes, PAUSE_MS); });
  spieler.addEventListener('error', () => { timer = setTimeout(naechstes, PAUSE_MS); });   // Lied fehlt → nächstes
  naechstes();
}

export function musikEinrichten() {
  nachErsterBeruehrung(starten);   // Browser erlauben Ton erst nach dem ersten Klick oder Tastendruck
  document.addEventListener('visibilitychange', zustandPruefen);
  einstellungBeobachten(zustandPruefen);
}
