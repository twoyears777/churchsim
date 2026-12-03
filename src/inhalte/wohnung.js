// Inhaltsdatei: Pastoren-Wohnung (Lukas, Update-Auftrag 0.1.28).
// Mit Wohnung ist Pastor Harder immer auf dem Gelände und kann jederzeit Seelsorge machen; ohne geht er zwischen den
// Schichten heim (DIENST.heimgehen in inhalte/dienst.js). Die Einrichtung bringt Boni für seine Seelsorge-Gespräche.
// Jedes Möbel zählt einmal, auch wenn mehrere dastehen. Alle Zahlen: Von Claude festgelegt, frei anpassbar.
export const WOHNUNG = {
  moebel: {
    sessel: { chance: 0.05 },          // ausgeruht: jeder Rat geht 5 Prozentpunkte öfter gut aus
    sofa: { haltungGut: 5 },           // gemütlich: geht ein Rat gut aus, +5 Haltung zusätzlich
    buecherregal: { erfahrung: 1 }     // belesen: +1 Seelsorge-Erfahrung je Gespräch
  }
};
