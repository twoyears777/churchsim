# HUD – Bestandsaufnahme (04.12.2026, Claude)

Grundlage: `index.html`, `src/oberflaeche/*.js`, `stil.css` (Stand 0.1.35). Bildschirmfoto fehlt noch – die Testumgebung darf keinen Browser starten (siehe Ende).

## Was heute gleichzeitig auf dem Bildschirm ist (Spiel-Modus)
| Ort | Inhalt | Anzahl Bedienelemente |
|---|---|---|
| Seitenleiste links (aufklappbar) | Mitarbeiter (Haupt-/Ehrenamtliche mit Liste, Knopf Dienstplan), Finanzen (Konto, Einnahmen/Ausgaben voraus), Besucher (letzter Gottesdienst, heimgeschickt, Stammgäste) | 3 Bereiche, Listen |
| Leiste oben | Konto, Bekanntheit (Knopf), Heiligkeit, Tempo (6 Knöpfe), Menschen, Forschung, Kalender, Mitglieder, Ziele | 12 Knöpfe/Werte |
| oben rechts | Uhr, Countdown, nächstes Ereignis, Sonntag, Kirchenjahr-Rad (Knopf) | 4 Texte + Rad |
| oben links darunter | Liste „Erste Schritte“ | bis 8 Zeilen |
| unten links | Hilfe, Hauptmenü, Version | 3 kleine Knöpfe |
| unten Mitte | Bauen | 1 |
| unten rechts | Meldung, Spiel-Hinweis (Textzeilen), Test-Geld (nur Entwickler) | 2 Texte |

Doppelt: Konto steht dreimal (Leiste oben, Seitenleiste Kopf, Seitenleiste Tabelle). Finanzen öffnen über die Seitenleiste, alle anderen Bereiche über die obere Leiste. Mitarbeiter/Dienstplan nur über die Seitenleiste.

## Bau-Modus
Hinweiszeile, Reiter (11 Kategorien: Bauen, Gottesdienst, Kirchkaffee, Gemeindesaal, Foyer, Toiletten, Lager, Büro, Wohnung, Deko, Außen), Werkzeug-Karten, rechts Abriss, Hilfe, Rückgängig, Neu, Fertig; Spicker oben rechts.

## Fenster (33 Arten, alle in `#maske`)
Raum/Raumtyp, Kirchkaffee, Lager, Maschine, Automat, Verbessern, Rack, Stuhl, Tor, Bus, Schaukasten, Foyer, Büro, Besucher-Karte, Person-Karte, Menschen, Seelsorge, Evangelisation, Bekanntheit, Finanzen, Mitglieder, Kalender, Kirchenjahr, Fest, Forschung, Dienstplan, Ziele, Hilfe, Changelog, Zeitung, Wochenbericht, Jugendpastor. Größe, Kopf und Aufbau sind je Fenster verschieden.

## Einblendungen
Meldungen (Ziel erreicht, neuer Dauerspender …) als Textzeile unten rechts; große Pop-ups (Zeitung, Wochenbericht, Jugendpastor) halten die Zeit an.

## Eindruck
- Sehr viele Zahlen dauerhaft sichtbar (Seitenleiste + Leiste + Datum), wenig Platz für die Karte.
- Kein fester Ort für „Verwaltung“: manches über die Seitenleiste, manches über die Leiste oben, manches über Klick auf die Karte.
- Meldungen gehen als Textzeile leicht unter.
- Fenster sehen unterschiedlich aus.
