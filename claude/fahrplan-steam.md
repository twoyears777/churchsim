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
- [ ] Gefundene Fehler beheben (Zufallsbedienung-Test seit 0.1.30 sucht laufend)
- [x] Leistung bei großen Gemeinden messen und verbessern
- [x] Sicherheit: Spielstand-Laden gegen kaputte/manipulierte Daten absichern, keine ungeprüften Texte ins HTML (innerHTML prüfen)
- [ ] Ordnung im Code: große Dateien (ablauf.js, spiel.js, fenster.js, dienst.js) prüfen, doppelte Hilfsfunktionen zusammenführen, tote Teile entfernen

## Etappe C – Inhalt: Wirtschaft im späten Spiel (0.1.3x)
- [x] Dauerspenden deckeln – nach neuer Messung (04.12.) nicht nötig, siehe `vorschlag-wirtschaft.md` (Von Claude festgelegt)
- [ ] Messung mit einem Test-Spieler, der alle Bedürfnisse bedient (Lobpreis, Kaffee, Spaß)
- [ ] Große Anschaffungen als Ziel für das Geld (Vorschlag A)
- [ ] Kirchkaffee wächst mit der Gemeinde (Vorschlag D)

## Etappe D – Inhalt: Einstieg und Ziele
- [ ] Einführung für die erste Spielstunde (Schritt für Schritt)
- [ ] Etappenziele ausbauen, Abschluss-Ziel („Gemeinde fertig“)

## Etappe E – Abrunden
- [ ] Balancing-Durchlauf über ein ganzes Spieljahr
- [ ] Ton (Klicks, Glocke) – nur wenn Zeit bleibt
