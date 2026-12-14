// Speichern im Browser. Was gespeichert wird, liefert das Spiel selbst als Text (spiel.speicherText()).
// Speicherplätze (0.1.42): drei Plätze. Platz 1 nutzt den bisherigen Namen – alte Spielstände liegen also automatisch dort.
// Welcher Platz gerade gespielt wird, merkt sich der Browser unter PLATZ_NAME.
const SPEICHER = 'churchsim-editor';
const PLATZ_NAME = 'churchsim-platz';
export const PLAETZE = 3;

const schluessel = n => (n === 1 ? SPEICHER : `${SPEICHER}-platz${n}`);
const lesen = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

export function aktiverPlatz() {
  const n = Number(lesen(PLATZ_NAME));
  return n >= 1 && n <= PLAETZE ? n : 1;
}
export function platzSetzen(n) { try { localStorage.setItem(PLATZ_NAME, String(n)); } catch (e) {} }

export function ladenText(n = aktiverPlatz()) { return lesen(schluessel(n)); }
export function speichern(spiel, n = aktiverPlatz()) { try { localStorage.setItem(schluessel(n), spiel.speicherText()); } catch (e) {} }
// Prüfung 01.12.: Ließ sich ein Spielstand nicht laden, wird der alte Text hier aufgehoben, bevor das automatische Speichern ihn überschreibt
// 14.12.2026: je Speicherplatz eine eigene Sicherung (Platz 1 wie bisher „churchsim-editor-sicherung“) – vorher überschrieb
// die Sicherung eines zweiten kaputten Platzes die des ersten.
export function sicherungAnlegen(text, n = aktiverPlatz()) { try { localStorage.setItem(schluessel(n) + '-sicherung', text); } catch (e) {} }
export function hatSpielstand(n = aktiverPlatz()) { return lesen(schluessel(n)) !== null; }
export function irgendeinSpielstand() { for (let n = 1; n <= PLAETZE; n++) if (hatSpielstand(n)) return true; return false; }
