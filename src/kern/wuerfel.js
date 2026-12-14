// Fester „Würfel“ (14.12.2026 an einer Stelle zusammengefasst – vorher in sechs Dateien je einmal abgeschrieben):
// Aus einem Text (z. B. Kennung und Name einer Person) wird immer dieselbe Zahl gerechnet. So bekommt jeder Mensch seine
// eigene, gleichbleibende Vorliebe, ohne dass etwas gespeichert werden muss, und kein anderer Zufall im Spiel verschiebt sich.
// Rechenweg: FNV-1a (eine bekannte, schnelle Prüfsummen-Formel), Ergebnis als ganze Zahl 0 … 4294967295.
export function festeZahl(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
