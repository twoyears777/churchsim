// Inhaltsdatei: Dienstplan der Ehrenamtlichen (Spielprinzip von Lukas, 27.11.2026:
// claude/spielprinzip-ehrenamt-schichten-lager.md). Zahlen zum Drehen – die Regeln stehen in src/kern/dienst.js.
//
// So läuft es:
//   • Ehrenamtliche werden im Menü „Mitarbeiter“ für Stellen eingeteilt (statt in einen Raum gezogen).
//   • Eine Schicht = ein Termin (Veranstaltung, Kirchkaffee nach dem Gottesdienst, Kirchkaffee-Öffnungszeit,
//     Logistik-Block, Evangelisation-Block). Überall dieselben Zeitblöcke (SLOTS in zeit.js, Ende SCHICHT_ENDE in kirchkaffee.js).
//   • Ohne Schicht sind sie daheim. Sonntagvormittags kommen sie mit besuch.chance als Besucher in den Gottesdienst.
export const DIENST = {
  schichten: 3,          // Schichten pro Woche je Ehrenamtlichem (Lukas, 27.11.); Ausnahmen über `schichten` in den Daten der Person
  schichtenHauptamt: 3,  // Schichten pro Woche je Hauptamtlichem (Lukas, 27.11.: „erstmal“ 3; später kosten Hauptamtliche Geld)
  // Bei Veranstaltungen ist der Ehrenamtliche so viele Spielminuten vor Beginn an seiner Stelle.
  // Lukas, 27.11.: exakt pünktlich zum Beginn (vorher 30, Platzhalter von Claude). Losgelaufen wird so früh, wie der Weg dauert.
  // Gezählt wird er für die Veranstaltung schon vorher, sobald er im Dienstplan steht.
  vorlauf: 0,
  // Gottesdienstbesuch ohne Schicht (Lukas, 27.11.): nur sonntagvormittags, egal welcher Gottesdienst im Gottesdienstraum
  besuch: { chance: 0.9, tag: 6, slot: 'vormittag' },
  // Pastor Harder ohne Pastoren-Wohnung (Lukas, Update-Auftrag 0.1.28): kommt so viele Stunden vor seiner ersten Schicht
  // des Tages und geht so viele nach der letzten heim. Mit Wohnung bleibt er immer auf dem Gelände (siehe inhalte/wohnung.js).
  heimgehen: { vorher: 1, nachher: 1 }
};
