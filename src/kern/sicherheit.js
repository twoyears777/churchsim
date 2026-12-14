// Sicherheit beim Laden (0.1.29): Ein Spielstand ist Text aus dem Browser-Speicher – jemand könnte ihn von Hand verändern
// oder er könnte beschädigt sein. Bevor das Spiel ihn benutzt, wird er hier gesäubert:
// - Texte dürfen keine spitzen Klammern < > enthalten. So kann kein eingeschmuggelter HTML-Code in den Fenstern landen
//   (die Oberfläche baut ihre Fenster aus Texten zusammen und vertraut darauf, dass Namen nur Buchstaben sind).
//   Seit 14.12.2026 auch keine doppelten Anführungszeichen " und Backticks ` – Kennungen landen in Attributen wie
//   data-mensch="…"; ein " darin hätte dort zusätzliche Angaben (z. B. onclick) einschmuggeln können.
// - Schlüssel wie „__proto__“ werden entfernt – sie könnten sonst beim Kopieren von Daten das Verhalten aller Objekte verändern.
// - Zu tiefe Verschachtelung wird abgeschnitten (sonst könnte das Durchgehen den Browser abstürzen lassen).
// Die Oberfläche muss sich dann nicht bei jedem Fenster selbst darum kümmern.

const VERBOTEN = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_TIEFE = 40;
const ZEICHEN_RAUS = /[<>"`]/g;   // siehe oben

// Gibt eine gesäuberte Kopie zurück (das Original bleibt unverändert)
export function spielstandSaeubern(wert, tiefe = 0) {
  if (typeof wert === 'string') return wert.replace(ZEICHEN_RAUS, '');
  if (wert === null || typeof wert !== 'object') return wert;
  if (tiefe > MAX_TIEFE) return null;
  if (Array.isArray(wert)) return wert.map(x => spielstandSaeubern(x, tiefe + 1));
  const aus = {};
  for (const k of Object.keys(wert)) if (!VERBOTEN.has(k)) aus[k.replace(ZEICHEN_RAUS, '')] = spielstandSaeubern(wert[k], tiefe + 1);
  return aus;
}

// Grundwerte, ohne die das Spiel nicht laufen kann. Größe der Karte begrenzt (sonst friert ein riesiger Wert den Tab ein).
export const KARTE_MAX = 400;
export function spielstandGueltig(z) {
  if (!z || typeof z !== 'object' || !Array.isArray(z.zellen)) return false;
  const { w, h } = z;
  if (!(Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0 && w <= KARTE_MAX && h <= KARTE_MAX && z.zellen.length === w * h)) return false;
  for (const k of ['minuten', 'konto']) if (k in z && !Number.isFinite(z[k])) return false;
  return true;
}
