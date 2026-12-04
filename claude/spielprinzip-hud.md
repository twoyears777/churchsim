# Spielprinzip: HUD und Menüführung (Entwurf von Claude, 04.12.2026 – von Lukas am 04.12.2026 freigegeben; Aussehen und Texte im Einzelnen bleiben Entwurf)

Wunsch von Lukas: „Das HUD ist gerade noch sehr, sehr viel – das sollte genretypisch sein.“
Vorbilder: Aufbau-/Management-Spiele (Prison Architect, Two Point Hospital, Cities: Skylines, RimWorld). Gemeinsam ist ihnen: die Karte ist die Hauptsache, am Rand stehen nur wenige feste Leisten, alles andere öffnet sich erst auf Klick.

## Vorschlag Aufbau
1. **Obere Leiste (schmal, immer da):** links Geld (mit +/− der Woche), Bekanntheit, Heiligkeit, Mitglieder · Mitte Datum/Uhr mit Tempo-Knöpfen · rechts Kirchenjahr-Rad (klein), Hauptmenü-Knopf.
2. **Untere Hauptleiste (wie Two Point Hospital):** große Symbol-Knöpfe mit Beschriftung: **Bauen · Mitarbeiter · Gemeinde · Finanzen · Forschung · Ziele**. Jeder öffnet ein Fenster mit Reitern statt eigener Knöpfe:
   - Mitarbeiter: Übersicht · Dienstplan · Schulungen
   - Gemeinde: Menschen · Mitglieder · Kalender · Bekanntheit
   - Finanzen: Kassenbuch · Verlauf · Mitgliedsbeitrag
3. **Seitenleiste links entfällt** – ihre Zahlen stehen in der oberen Leiste (Konto) oder in den Fenstern (Besucher, Mitarbeiter).
4. **Benachrichtigungen:** Stapel rechts als kleine Kärtchen mit Symbol (Ziel erreicht, neuer Spender …), verschwinden nach einigen Sekunden, Klick öffnet das passende Fenster. Große Pop-ups (Zeitung, Wochenbericht) bleiben.
5. **Einheitliche Fenster:** ein Rahmen für alle (Kopfzeile mit Titel und ×, optional Reiter, feste Breiten klein/mittel/groß), am Rand der Karte statt mitten darüber, Escape schließt.
6. **Tooltips** statt Dauertexte (Countdown, nächstes Ereignis, Hinweise erscheinen beim Darüberfahren).
7. **Hilfe, Version, Changelog** wandern ins Hauptmenü.

## Umsetzung in Schritten (je Schritt eine Version, Tests + Foto)
1. Einheitlicher Fensterrahmen (nur Aussehen, Inhalte bleiben).
2. Untere Hauptleiste + Fenster mit Reitern; Knöpfe oben und Seitenleiste fallen weg.
3. Obere Leiste verschlanken, Tooltips.
4. Benachrichtigungs-Stapel.

Spiellogik ändert sich dabei nicht – nur `index.html`, `stil.css`, `src/oberflaeche/`, Texte in `TEXTE`.

## Offen für Lukas
- Passt die Aufteilung der Bereiche (welche Reiter wohin)?
- Symbole/Farben: Entwurf von Claude, bis Lukas sie festlegt (Grafikplan).
