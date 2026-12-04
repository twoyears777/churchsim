// Einstellungen (0.1.42, Hauptmenü): gelten für diesen Browser, nicht für den Spielstand – deshalb im Browser gemerkt
// (eigener Name), nicht im Spielstand. Fehlt der Speicher (privates Fenster), gelten die Standardwerte.
const NAME = 'churchsim-einstellungen';
const STANDARD = { lautstaerke: 80, startPause: false, sprache: 'de' };   // ENTWURF von Claude

let werte = null;
export function einstellungen() {
  if (!werte) {
    werte = { ...STANDARD };
    try { Object.assign(werte, JSON.parse(localStorage.getItem(NAME) || '{}')); } catch (e) {}
    werte.lautstaerke = Math.max(0, Math.min(100, Math.round(Number(werte.lautstaerke)) || 0));
    werte.startPause = !!werte.startPause;
    if (werte.sprache !== 'de') werte.sprache = 'de';   // vorerst nur Deutsch
  }
  return werte;
}
export function einstellungSetzen(name, wert) {
  einstellungen()[name] = wert;
  try { localStorage.setItem(NAME, JSON.stringify(werte)); } catch (e) {}
}

// Vollbild über den Browser (auf dem iPad nicht überall möglich – dann bleibt der Schalter wirkungslos)
export const vollbildMoeglich = () => !!(document.documentElement.requestFullscreen);
export const vollbildAn = () => !!document.fullscreenElement;
export function vollbildUmschalten() {
  if (vollbildAn()) return document.exitFullscreen().catch(() => {});
  if (vollbildMoeglich()) return document.documentElement.requestFullscreen().catch(() => {});
  return Promise.resolve();
}
