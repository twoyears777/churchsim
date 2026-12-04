// Inhaltsdatei: Einführung „Erste Schritte“ (0.1.33, Etappe D). ENTWURF von Claude – Lukas legt Schritte, Reihenfolge und Zahlen fest.
// Die Schritte erscheinen in dieser Reihenfolge in der Liste; was jeder prüft, steht in src/kern/einfuehrung.js, die Texte in TEXTE.einfuehrung.
//   raum          Raum mit Funktion „Gottesdienstraum“
//   fertig        der Gottesdienstraum ist vollständig (Tür, Mindestgröße …)
//   stuehle       mindestens `stuehle` Stühle im Gottesdienstraum
//   veranstaltung im Raum-Fenster einen Gottesdienst eingestellt
//   leitung       Pastor im Dienstplan auf „Leitung“ gesetzt (Gottesdienst ist bereit)
//   gottesdienst  der erste Gottesdienst hat stattgefunden
//   kirchkaffee   Kirchkaffee mit Kaffeemaschine und Theke
//   ehrenamt      ein Ehrenamtlicher hat eine Schicht im Dienstplan
export const EINFUEHRUNG = {
  schritte: ['raum', 'fertig', 'stuehle', 'veranstaltung', 'leitung', 'gottesdienst', 'kirchkaffee', 'ehrenamt'],
  stuehle: 5
};
