// Inhaltsdatei: Etappenziele (0.1.25). VORSCHLAG von Claude als Chefentwickler – Lukas legt Ziele, Zahlen und Namen fest
// (Spielprinzip: claude/spielprinzip-etappenziele.md).
// Ziele geben nur eine Richtung vor: Sie bringen kein Geld und keine Boni, sie werden abgehakt.
// Ein weiteres Ziel = ein weiterer Eintrag. Die Texte dazu stehen in texte.js (TEXTE.ziele).
//   etappe: zu welcher Etappe das Ziel gehört (1, 2, 3 …)
//   mass:   was gezählt wird (Liste der Maße in src/kern/ziele.js)
//   ab:     ab diesem Wert ist das Ziel erreicht
export const ZIELE = [
  { etappe: 1, id: 'ersterGottesdienst', mass: 'gottesdienste', ab: 1 },
  { etappe: 1, id: 'besucher15', mass: 'besucherRekord', ab: 15 },
  { etappe: 1, id: 'ehrenamt3', mass: 'ehrenamt', ab: 3 },
  { etappe: 1, id: 'raeume2', mass: 'raumtypen', ab: 2 },

  { etappe: 2, id: 'besucher30', mass: 'besucherRekord', ab: 30 },
  { etappe: 2, id: 'bekanntheit25', mass: 'bekanntheit', ab: 25 },
  { etappe: 2, id: 'mitglieder5', mass: 'mitglieder', ab: 5 },
  { etappe: 2, id: 'forschung1', mass: 'forschungen', ab: 1 },
  { etappe: 2, id: 'raeume4', mass: 'raumtypen', ab: 4 },

  { etappe: 3, id: 'besucher60', mass: 'besucherRekord', ab: 60 },
  { etappe: 3, id: 'menschen100', mass: 'menschen', ab: 100 },
  { etappe: 3, id: 'mitglieder20', mass: 'mitglieder', ab: 20 },
  { etappe: 3, id: 'dauerspender5', mass: 'dauerspender', ab: 5 },
  { etappe: 3, id: 'bekanntheit50', mass: 'bekanntheit', ab: 50 },

  { etappe: 4, id: 'besucher100', mass: 'besucherRekord', ab: 100 },
  { etappe: 4, id: 'menschen200', mass: 'menschen', ab: 200 },
  { etappe: 4, id: 'mitglieder50', mass: 'mitglieder', ab: 50 },
  { etappe: 4, id: 'bekanntheit100', mass: 'bekanntheit', ab: 100 },
  { etappe: 4, id: 'raeume7', mass: 'raumtypen', ab: 7 },
  { etappe: 4, id: 'forschung6', mass: 'forschungen', ab: 6 },

  // Etappe 5 (0.1.34, Abschluss-Ziel „Gemeinde fertig“): ENTWURF von Claude. Sind alle Ziele erreicht, gilt die Gemeinde als fertig aufgebaut –
  // das Spiel läuft danach einfach weiter.
  { etappe: 5, id: 'anschaffungen4', mass: 'anschaffungen', ab: 4 },
  { etappe: 5, id: 'raeume8', mass: 'raumtypen', ab: 8 },
  { etappe: 5, id: 'menschen250', mass: 'menschen', ab: 250 },
  { etappe: 5, id: 'mitglieder60', mass: 'mitglieder', ab: 60 },
  { etappe: 5, id: 'dauerspender20', mass: 'dauerspender', ab: 20 }
];
// Maß „anschaffungen“: wie viele dieser großen Anschaffungen (0.1.32) mindestens einmal gebaut sind
export const GROSSE_ANSCHAFFUNGEN = ['orgel', 'taufbecken', 'buehnenlicht', 'brunnen'];
// Wie oft geprüft wird, ob ein Ziel erreicht ist (Spielminuten)
export const ZIELE_PRUEFEN = 60;
