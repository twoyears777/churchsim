# Fahrplan bis zum Steam-Release

Angelegt am 03.12.2026 auf Lukas' Auftrag („Gamestudio … selbstständig … Gesamtziel ist ein fertiges spielbares Spiel ready für ein Steam Release“).
Reihenfolge und Inhalte: **Von Claude festgelegt** – Lukas kann jederzeit umstellen oder streichen.
Veröffentlicht wird weiter nur auf Lukas' Ansage (Regel 5). Alles sammelt sich auf `naechstes-update`.

Grundsatz: erst rund machen, dann ergänzen. Jede Etappe endet mit grünen Tests und einem Eintrag in `claude/naechstes-update.md`.

## Etappe A – Feinschliff und offene Wünsche (0.1.28)
- [x] Spicker: Mindestgrößen leuchten beim Wände-Ziehen grün (Update-Auftrag Zeile 2)
- [x] Pastor geht heim (1 h nach der letzten / 1 h vor der ersten Schicht), Seelsorge nur, wenn er da ist (Zeile 1, Teil 1)
- [x] Raum „Pastoren-Wohnung“: Pastor und Frau bleiben auf dem Gelände, Seelsorge rund um die Uhr, Boni durch Einrichtung (Zeile 1, Teil 2)
- [x] Hilfe-Text für Zoom und Tasten
- [x] Entscheidungen 1, 2, 3, 5 aus der Code-Prüfung festgelegt und gebaut
- [x] Entscheidung 4: Instrument laut Dienstplan (Umbau Musiker-Zuordnung)

Ziel präzisiert von Lukas (03.12.2026): „Steam-Release fertig nicht mit einer Steam-Version, sondern vom Content her. Und Bugs, Stabilität usw.“ – keine Desktop-Hülle, keine Steam-Technik.
Ergänzt (03.12.2026): ausführliche Stabilitäts-, Leistungs- und Sicherheits-Updates, Struktur und Ordnung im Code, vor jedem Feature prüfen, ob erst Bestehendes ausgefeilt werden muss. Qualität vor Tempo. Claude veröffentlicht selbstständig.

## Etappe B – Bugs und Stabilität (0.1.29 ff.)
- [x] Offene Punkte aus 0.1.28: Pastor am ersten Montag, Frau des Pastors läuft aus der Wohnung los (in 0.1.28 mit veröffentlicht)
- [x] Langer Dauerlauf (ein Spieljahr) mit Prüfungen: keine Abstürze, keine kaputten Zahlen (NaN/negativ), Figuren hängen nicht, Speichern/Laden unterwegs
- [x] Gefundene Fehler beheben (Zufallsbedienung-Test seit 0.1.30 sucht laufend) – 04.12.: 24 Läufe mit verschiedenen Startwerten (je 6000 Schritte) und 20 Spielwochen Jahreslauf ohne Fehler
- [x] Leistung bei großen Gemeinden messen und verbessern
- [x] Sicherheit: Spielstand-Laden gegen kaputte/manipulierte Daten absichern, keine ungeprüften Texte ins HTML (innerHTML prüfen)
- [x] Ordnung im Code (0.1.44): doppelte Laufweg-Helfer aus kirchkaffee.js, dienst.js und evangelisation.js in `fussweg`/`torPunkt` (wege.js) und `posBei` (bewegung.js) zusammengeführt, doppelter „fester Würfel“ in `festerWuerfel` (automaten.js); tote Teile gesucht – nur `SYMBOL_NAMEN` war unbenutzt. fenster.js ist seit 0.1.30 klein; spiel.js (Schalterwand) bleibt bewusst eine Datei, weil sie der einzige Zugang der Oberfläche ist (Von Claude festgelegt)

## Etappe C – Inhalt: Wirtschaft im späten Spiel (0.1.3x)
- [x] Dauerspenden deckeln – Messung 04.12.: im 2. Jahr größte Einnahme; Zahlen sind von Lukas → als offene Entscheidung für Lukas in `naechstes-update.md` (Von Claude festgelegt), siehe `vorschlag-wirtschaft.md` (Von Claude festgelegt)
- [x] Messung mit einem Test-Spieler, der alle Bedürfnisse bedient (Lobpreis, Kaffee, Spaß) – 04.12., siehe `vorschlag-wirtschaft.md`
- [x] Große Anschaffungen als Ziel für das Geld (Vorschlag A) – 0.1.32: Orgel, Taufbecken, Scheinwerfer, Brunnen
- [x] Kirchkaffee wächst mit der Gemeinde (Vorschlag D) – nicht nötig: wächst mit dem Ausbau von 40 € auf ca. 190 € pro Woche (Messung 04.12., Von Claude festgelegt)

## Etappe D – Inhalt: Einstieg und Ziele
- [x] Einführung für die erste Spielstunde (Schritt für Schritt) – 0.1.33: Liste „Erste Schritte“ (Entwurf)
- [x] Etappenziele ausbauen, Abschluss-Ziel („Gemeinde fertig“) – 0.1.34: Etappe 5 mit 5 Zielen, Abschluss mit Einblendung (Entwurf)

## Etappe F – HUD und Menüführung (Wunsch von Lukas, 04.12.2026: „sehr, sehr viel – sollte genretypisch sein“)
Kommt vor dem Ton. Vorbild: Aufbau-/Management-Spiele wie Prison Architect, Two Point Hospital, Cities: Skylines.
- [x] Bestandsaufnahme: alle Leisten, Knöpfe, Fenster und Einblendungen (`claude/hud-bestand.md`, 04.12.; Bildschirmfoto fehlt noch)
- [x] Entwurf „genretypisches HUD“ (`claude/spielprinzip-hud.md`): oben schmale Leiste nur mit dem Wichtigsten (Geld, Datum/Uhr, Tempo, Bekanntheit/Heiligkeit), Menüs nach Bereichen gebündelt (Bauen · Gemeinde · Mitarbeiter · Finanzen · Ziele), Fenster einheitlich (gleiche Größe, Kopf, Schließen, Reiter), Einblendungen als Benachrichtigungs-Stapel statt Text in der Leiste, Tooltips statt Dauertexte
- [x] Umbau in kleinen Schritten, je Schritt eine Version, Tests + Bildschirmfoto je Schritt
  - [x] Schritt 1: einheitlicher Fensterrahmen (0.1.37)
  - [x] Schritt 2: untere Hauptleiste + Fenster mit Reitern (0.1.38)
  - [x] Schritt 3: obere Leiste mit Kennzahlen, Tooltips und Spiel-Design (0.1.39, von Lukas freigegeben)
  - [x] Schritt 4: Benachrichtigungs-Stapel (0.1.41, von Lukas freigegeben)
  - [x] Schritt 5 (0.1.42, von Lukas freigegeben): richtiges Hauptmenü (Lukas 04.12.: „ja alles rein“, Reihenfolge bleibt) – Einstellungen (Lautstärke, sobald es Ton gibt; Tempo; Sprache; Vollbild), mehrere Speicherplätze, Credits und Beenden, Hintergrund mit der eigenen Kirche
- [ ] Lukas entscheidet über Aussehen und Texte (alles Entwurf bis zur Freigabe)

## Etappe E – Abrunden
- [x] Balancing-Durchlauf über ein ganzes Spieljahr (04.12.: 2 Spieljahre, alle Ziele erreichbar – siehe `claude/vorschlag-wirtschaft.md`)
- [x] Ton (Klicks, Glocke) und Hintergrundmusik (0.1.43, von Lukas freigegeben)
