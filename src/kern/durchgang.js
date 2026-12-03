// Merkzettel für einen Rechendurchgang (Leistung, 27.11.2026).
// Während die Zeit läuft (ein Bild = ein Durchgang von zeitVorruecken) und während einer Abfrage wie lage() oder karte()
// kann niemand bauen: Wände, Türen und Möbel stehen fest. Was nur davon abhängt (Möbel-Verzeichnis, Wiesen-Karte,
// Wege der Mitarbeiter), wird deshalb pro Durchgang nur einmal ausgerechnet und danach weggeworfen.
// Außerhalb eines Durchgangs (z. B. beim Bauen) wird wie bisher jedes Mal frisch gerechnet.
let aktiv = null;

// fn in einem Durchgang ausführen. Läuft schon einer (z. B. lage() ruft intern weitere Abfragen auf), wird er mitbenutzt.
export function imDurchgang(fn) {
  if (aktiv) return fn();
  aktiv = new Map();
  try { return fn(); } finally { aktiv = null; }
}

// Wert für (z, name) im laufenden Durchgang merken bzw. wiederholen; ohne Durchgang einfach ausrechnen.
export function gemerkt(z, name, rechnen) {
  if (!aktiv) return rechnen();
  let fach = aktiv.get(z);
  if (!fach) aktiv.set(z, fach = new Map());
  if (!fach.has(name)) fach.set(name, rechnen());
  return fach.get(name);
}

// ---- Dauer-Merkzettel (Leistung, 0.1.29) ----
// Manche Rechnungen hängen nur von Wänden und Möbeln ab (Wege der Mitarbeiter, Wiesen-Karte). Die Wände und Möbel ändern
// sich nur beim Bauen – bisher wurde trotzdem in jedem Bild neu gerechnet. Jetzt merkt sich das Spiel solche Ergebnisse
// über viele Bilder hinweg, zusammen mit einem „Fingerabdruck“ des Gebauten (eine Prüfzahl aus allen Wänden und Möbeln).
// Ändert sich irgendetwas am Gebauten, passt der Fingerabdruck nicht mehr und alles wird frisch gerechnet.
// Nur für Ergebnisse, die niemand verändert (Aufrufer kopieren sie oder lesen nur).
const dauer = new WeakMap();
const DAUER_MAX = 4000;   // höchstens so viele Einträge, dann wird der Zettel geleert (Speicher bleibt klein)

// Prüfzahl aus allem, was Wege beeinflusst: Zellen (Wand/Tür/Fenster) und Möbel (Art, Ort, Drehung)
export function bauStand(z) {
  return gemerkt(z, 'bauStand', () => {
    let h = 2166136261 ^ z.w ^ (z.h << 12);
    const zellen = z.zellen;
    for (let i = 0; i < zellen.length; i++) h = Math.imul(h ^ (zellen[i] + 1 + (i & 7)), 16777619);
    for (const m of z.moebel || []) {
      const a = m.art || '';
      for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a.charCodeAt(i), 16777619);
      h = Math.imul(h ^ (m.x * 7919 + m.y * 104729 + (m.dreh ? 1 : 0)), 16777619);
    }
    return (h >>> 0) + ':' + zellen.length + ':' + (z.moebel || []).length;
  });
}

export function dauerhaftGemerkt(z, name, rechnen) {
  const stand = bauStand(z);
  let zettel = dauer.get(z);
  if (!zettel || zettel.stand !== stand || zettel.werte.size > DAUER_MAX) dauer.set(z, zettel = { stand, werte: new Map() });
  if (!zettel.werte.has(name)) zettel.werte.set(name, rechnen());
  return zettel.werte.get(name);
}
