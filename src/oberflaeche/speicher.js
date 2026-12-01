// Speichern im Browser. Was gespeichert wird, liefert das Spiel selbst als Text (spiel.speicherText()).
const SPEICHER = 'churchsim-editor';
export function ladenText() { try { return localStorage.getItem(SPEICHER); } catch (e) { return null; } }
export function speichern(spiel) { try { localStorage.setItem(SPEICHER, spiel.speicherText()); } catch (e) {} }
// Prüfung 01.12.: Ließ sich ein Spielstand nicht laden, wird der alte Text hier aufgehoben, bevor das automatische Speichern ihn überschreibt
export function sicherungAnlegen(text) { try { localStorage.setItem(SPEICHER + '-sicherung', text); } catch (e) {} }
export function hatSpielstand() { try { return localStorage.getItem(SPEICHER) !== null; } catch (e) { return false; } }
