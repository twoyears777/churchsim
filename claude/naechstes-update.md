# Nächstes Update

Liste der fertigen Änderungen, die auf dem Zweig `naechstes-update` gesammelt werden und noch nicht veröffentlicht sind.
Auf `main` kommt alles erst, wenn Lukas es sagt. Vorher wird diese Liste gezeigt und gefragt: „Soll ich veröffentlichen?“
Nach dem Veröffentlichen wandern die Punkte unten in „Veröffentlicht“.

**Live im Spiel:** 0.1.27 (02.12.2026)
**Nächste Version:** 0.1.28

## Gesammelt für 0.1.28

_Noch nichts._

## Offene Entscheidungen für Lukas

Aus der Bestandsaufnahme vom 01.12.2026 (0.1.25):

- **Wirtschaft im mittleren/späten Spiel:** Messung und vier Möglichkeiten in `claude/vorschlag-wirtschaft.md` – nichts davon ist gebaut.
- **Etappenziele:** Ziele, Zahlen, Namen und Texte sind Entwürfe (`claude/spielprinzip-etappenziele.md`, `src/inhalte/ziele.js`, `TEXTE.ziele`).
- **Neue Entwurfs-Texte:** Hinweise zum Dienstplan (`fehltLeitung`, `fehltSaal`, Kacheln), Hilfe „Erste Schritte“, „Mitarbeiter“, „Kirchkaffee“, Zeile „Tasten“.
- **Tests:** Die meisten älteren Tests laufen weiter ohne Dienstplan (`tests/hilfen/ohne-erster.mjs`); umgestellt ist noch keiner, neu ist nur der Dauerlauf.
- **Noch nicht gebaut:** mehrere Spielstände/Export, Ton. (Zoom gibt es seit 0.1.26.)
- **Grafik (0.1.26):** Alles Aussehen ist Entwurf – Farbwelt, Umriss, Bodenbelag je Raumtyp, Oberteil-Farben für Haupt- und Ehrenamt (Lila, Orange), Details an Möbeln. Siehe Tabelle „Church-Sim – Grafikplan“ im Drive. Für den Zoom gibt es noch keinen Hilfe-Text.

Aus der Code-Prüfung vom 01.12.2026, Details im Drive-Dokument „Church-Sim – Prüfbericht 0.1.24“ (Ordner „Church-Sim – Release-Pläne“):

1. Ausfall einer Veranstaltung: −5 Haltung für alle Besucher, auch durch unfertige Räume jede Woche
2. Rückgängig ohne Zeitgrenze umgeht die Abriss-Regel
3. Darf Jugendpastor Jimmy den Spielenachmittag leiten?
4. Instrument laut Dienstplan oder nach Musik-Level?
5. Leertaste nach dem Intro startet sofort das Spiel – gewollt?
6. ~~Knopf „+ Geld“ vor Steam hinter eine Entwickler-Einstellung?~~ – erledigt in 0.1.25 („?entwickler“)

## Veröffentlicht

### 0.1.27 (02.12.2026, Hotfix)
- Start bricht nicht mehr ab, wenn der Browser nach einem Update noch die alte Seite ohne die neue Zeichenfläche zeigt (`start.js` legt `#karteGrafik` selbst an)

### 0.1.26 (02.12.2026)
- Grafik-Engine eingebaut (eigenes Projekt `twoyears-grafik`, Kopie unter `grafik/`): Die Engine malt die Welt, die bisherige Zeichnung legt nur noch Bau-Hilfen und Beschriftungen darüber
- Neue Auskunft `karte().laeufe` (laufende Veranstaltung je Raum) für die Darstellung
- Zoom mit dem Mausrad, Verschieben mit mittlerer Maustaste oder Pfeiltasten
- Neue Prüfung `tests/grafik.test.mjs`

- **0.1.25** (01.12.2026): Einstieg erklärt den Dienstplan, Etappenziele, Tastenkürzel, „+ Geld“ nur im Entwickler-Modus, Dauerlauf-Test. Einzelheiten in `CHANGELOG.md`.
- **0.1.24** (01.12.2026): Code-Prüfung – 17 Fehler behoben (Bauen, Rückgängig, Tor, Bühne, Dienstplan, Kirchkaffee, Einladungen, Spielstand). Einzelheiten in `CHANGELOG.md`.
- Ältere Versionen: siehe `CHANGELOG.md`.
