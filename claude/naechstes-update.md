# Nächstes Update

Liste der fertigen Änderungen, die auf dem Zweig `naechstes-update` gesammelt werden und noch nicht veröffentlicht sind.
Seit 03.12.2026 veröffentlicht Claude fertige Versionen selbstständig (Lukas: „Und veröffentliche auch selbstständig.“).
Nach dem Veröffentlichen wandern die Punkte unten in „Veröffentlicht“.

**Live im Spiel:** 0.1.48 (14.12.2026)
**Nächste Version:** 0.1.49

## Gesammelt für 0.1.49

(noch nichts)

## Offene Entscheidungen für Lukas

Aus der Stabilitätsrunde vom 14.12.2026 (0.1.48) – gemessen mit `tests/betrieb.test.mjs` (ein Jahr, alles ausgebaut):

- **Toiletten werden nie benutzt:** Startwert höchstens 40 %, +10 % pro Stunde, und seit „Pünktlich“ (27.11.) kommen alle genau zum Beginn – so erreicht kaum jemand 50 % bzw. 80 %. Zahlen in `src/inhalte/toiletten.js` anpassen (z. B. Start 20–60 %)?
- **Getränkeautomat bringt sehr viel:** ca. 90 € pro Woche, anfangs mehr als die Kollekte. Chance 50 % senken oder Preis 3 € senken?
- **Evangelisation:** nur ca. 16 Passanten pro Schicht-Woche am Laden – im Jahr 5 Angesprochene. Mehr Passanten oder höhere Chance?
- **Mitglied/Dauerspender wird Ehrenamtlicher:** der Status endet dann still. Soll er erhalten bleiben?

Aus der Bestandsaufnahme vom 01.12.2026 (0.1.25):

- **Wirtschaft im mittleren/späten Spiel:** Messungen in `claude/vorschlag-wirtschaft.md`. Gebaut: große Anschaffungen (0.1.32). Kirchkaffee wächst mit dem Ausbau (kein Umbau nötig). ~~Dauerspenden deckeln?~~ – Lukas 04.12.: ja → 40 € (0.1.39). HUD-Entwurf (`claude/spielprinzip-hud.md`) von Lukas am 04.12. freigegeben.
- **Etappenziele:** Ziele, Zahlen, Namen und Texte sind Entwürfe (`claude/spielprinzip-etappenziele.md`, `src/inhalte/ziele.js`, `TEXTE.ziele`).
- **Neue Entwurfs-Texte:** Liste „Erste Schritte“ (`TEXTE.einfuehrung`, 0.1.33), Hinweise zum Dienstplan (`fehltLeitung`, `fehltSaal`, Kacheln), Hilfe „Erste Schritte“, „Mitarbeiter“, „Kirchkaffee“, Zeile „Tasten“.
- **Tests:** Die meisten älteren Tests laufen weiter ohne Dienstplan (`tests/hilfen/ohne-erster.mjs`); umgestellt ist noch keiner, neu ist nur der Dauerlauf.
- **Noch nicht gebaut:** Export von Spielständen. (Speicherplätze seit 0.1.42, Ton seit 0.1.43.) (Zoom gibt es seit 0.1.26.)
- **Grafik (0.1.26):** Alles Aussehen ist Entwurf – Farbwelt, Umriss, Bodenbelag je Raumtyp, Oberteil-Farben für Haupt- und Ehrenamt (Lila, Orange), Details an Möbeln. Siehe Tabelle „Church-Sim – Grafikplan“ im Drive. Für den Zoom gibt es noch keinen Hilfe-Text.

Aus der Code-Prüfung vom 01.12.2026, Details im Drive-Dokument „Church-Sim – Prüfbericht 0.1.24“ (Ordner „Church-Sim – Release-Pläne“):

1. ~~Ausfall einer Veranstaltung~~ – 0.1.28 von Claude festgelegt
2. ~~Rückgängig ohne Zeitgrenze~~ – 0.1.28 von Claude festgelegt
3. ~~Jimmy und der Spielenachmittag~~ – 0.1.28 von Claude festgelegt (nein)
4. ~~Instrument laut Dienstplan oder nach Musik-Level?~~ – 0.1.28 von Claude festgelegt (Dienstplan gilt)
5. ~~Leertaste nach dem Intro~~ – 0.1.28 von Claude festgelegt
6. ~~Knopf „+ Geld“ vor Steam hinter eine Entwickler-Einstellung?~~ – erledigt in 0.1.25 („?entwickler“)

## Veröffentlicht

### 0.1.48 (14.12.2026)
- **Stabilitätsrunde (Auftrag von Lukas, 14.12.2026: „Mach 1. selbstständig und ausführlich“).** Code-Prüfung auf Fehler, Logikfehler und verteilte Daten; neue Tests `tests/codepruefung.test.mjs` und `tests/betrieb.test.mjs` (ein ganzes Jahr mit allem Ausgebauten im Dienstplan-Betrieb).
  - Seelsorge: eine wartende Anfrage kam nie an die Reihe und sperrte alle weiteren Seelsorge-Gespräche für immer (im Dauerlauf 0 Gespräche in 6 Wochen). Jetzt neuer Versuch alle 15 Minuten, nachts erst wieder ab 8 Uhr.
  - Jugendpastor Jimmy bediente ohne Schicht im Kirchkaffee; Hauptamtliche zählen dort nur noch während ihrer Schicht.
  - Umbesetzen im Dienstplan: wer schon unterwegs war, läuft jetzt zum neuen Platz.
  - Rückgängig: Verbesserungen aus dem Spiel-Modus ließen sich später im Bau-Modus zum vollen Preis zurückholen – die Liste wird jetzt beim Betreten und Verlassen des Bau-Modus geleert. Rückgängig holt jetzt auch den Dienstplan zurück.
  - Raum mit einer Wand teilen: beide Teile hatten Typ und Veranstaltungen; jetzt behält sie nur der größere Teil. Dienstplan, Feste und Schaukasten ziehen mit, wenn sich die Kennung eines Raums durch Umbau ändert (vorher verschwanden die Einträge).
  - Vorschau und Kauf von Möbeln prüfen jetzt dasselbe (die Vorschau zeigte am Tor „geht“, der Kauf lehnte ab).
  - Bühne: Kacheln, deren Raum abgerissen wird, werden erstattet statt still zu verschwinden.
  - Erster Gottesdienst: fiel er aus, kamen beim nächsten Versuch nochmal 10 neue Menschen dazu – jetzt nur einmal.
  - Fest-Menü hält die Zeit jetzt auch im Tick-System an (vorher nur in der Oberfläche).
  - Wochenzusammenfassung: neue Ehrenamtliche hießen „unbekannt“.
  - Bausteintabelle: Bühnen-Geld ohne Ton-Bonus gerechnet – jetzt wie im Spiel.
  - Sicherheit: Anführungszeichen werden aus geladenen Spielständen entfernt; alte Spielstände (Version 2) werden genauso geprüft wie neue; jeder Speicherplatz hat seine eigene Sicherung.
  - Struktur: Ende des Kirchkaffees an einer Stelle (`kaffeeEnde`/`veranstaltungEnde` in `zeit.js`, vorher 4×), Raum-Kennung an einer Stelle (`raumSchluessel` in `karte.js`, vorher 4×), „fester Würfel“ an einer Stelle (`src/kern/wuerfel.js`, vorher 5×), Stopp-Bedingungen der Zeit an einer Stelle (`zeitSteht` in `ablauf.js`), Möbel-Platzprüfung an einer Stelle (`stellFehler` in `spiel.js`).
  - Tests: Jahreslauf baute einen zu kleinen Gemeindesaal (wurde nie fertig) – korrigiert.

### 0.1.47 (04.12.2026)
- **Redesign Baumenü (Auftrag von Lukas, 04.12.2026) – von Lukas freigegeben („release“, 04.12.2026).** Ideen aus Two Point Hospital, Prison Architect, RimWorld, Die Sims, Cities: Skylines und Planet Coaster:
  - Reiter immer sichtbar (kein Untermenü mit Zurück-Kachel mehr), in drei Gruppen „Bauen · Räume einrichten · Deko & Gelände“; Raum-Reiter tragen die Raumfarbe, im Spicker leuchtet die passende Zeile; Tooltip mit Mindestgröße. Beim Öffnen steht der Reiter „Bauen“ offen.
  - Karten mit echten Vorschaubildern aus dem Grafik-Katalog (`src/ansicht/vorschaubilder.js`), nach Gruppen geordnet (Wände & Türen, Raum, Boden, Ausstattung, Automaten, Musik, Ton-Technik, Große Anschaffungen, Wege & Parken, Pflanzen & Deko); gesperrte Möbel grau mit Schloss; Blättern mit Mausrad und Pfeilen; zweiter Klick wählt ab.
  - Info-Karte beim Darüberfahren: großes Bild, Preis, Sperrgrund, Wirkung aus den Zahlen (z. B. „+2 Haltung je Besucher“, „Ton für 15 Personen“, „Bis zu 8 pro Raum“).
  - Hinweis-Schild über der Leiste mit Maus-/Tastenbefehlen; neue Tasten W/T/F/G/X und Strg+Z (stehen auf den Karten).
  - Neue Karte „Raum festlegen“ (vorher nur versteckt per Klick ohne Auswahl).
  - Knopf „Neu“ (ganzes Spiel leeren) aus der Bauleiste entfernt – neues Spiel über das Hauptmenü. Von Claude festgelegt.
  - Ordnung ohne Bildschirm in `src/oberflaeche/baukatalog.js`, Test `tests/baukatalog.test.mjs`; `moebelArten()` liefert zusätzlich `wirkung`, `foyer`, `ton`, `automat`, `hindernis`, `stufen`.
  - Alle Texte (`TEXTE.bauMenue`, Hilfe „Bauen“) und das Aussehen sind ENTWURF von Claude.
  - Beobachtung (nicht geändert, schon vorher so): Solange eine Seelsorge-Anfrage offen ist, öffnet ein Klick in einen Raum kein Raum-Menü (Seelsorge muss erst beantwortet werden).

### 0.1.46 (04.12.2026)
- **Stühle freigegeben:** Lukas hat Modelle, Farben und Texte der Stühle aus 0.1.45 freigegeben. Der Hinweis „(ENTWURF 04.12.)“ in der Hilfe zu Stühlen ist entfernt.

### 0.1.45 (04.12.2026)
- **Stühle (Wunsch von Lukas):** Keine Zufallsfarben mehr – ein festes Modell je Stufe (Engine-Update: Spiel-Stufe 1–4 = Holz, Polster rot, Komfort blau mit Armlehnen, edel dunkelrot mit Armlehnen). Blickrichtung je Stuhl (`blick` 0 unten, 1 rechts, 2 oben, 3 links): beim Kauf über „Drehen“ (R) wählbar (Standard „zu Kanzel/Altar“), im Stuhl-Fenster „Drehen ↻“ und „Alle Stühle im Raum so ausrichten“, mit Rückgängig, wird gespeichert. Alte Spielstände: zur nächsten Kanzel/zum Altar, sonst nach oben. Nebenbei: `dreh`/`felder` der Möbel in `karte()` standen versehentlich in einem Kommentar (Parkplatz längs). Modelle, Farben und Texte von Lukas freigegeben (04.12.: „Passt alles go for it“). Test `tests/stuhlrichtung.test.mjs`.

### 0.1.44 (04.12.2026)
- **Ordnung im Code (Fahrplan Etappe B):** gleiche Hilfsfunktionen für Laufwege, den Punkt vor dem Tor und den „festen Würfel“ standen in drei bzw. zwei Dateien – jetzt je an einer Stelle (`fussweg`/`torPunkt` in `wege.js`, `posBei` in `bewegung.js`, `festerWuerfel` in `automaten.js`). Am Spiel ändert sich nichts. Fehlersuche: 24 Zufallsbedienungs-Läufe und 20 Spielwochen Jahreslauf ohne Fehler.

### 0.1.43 (04.12.2026)
- **Ton (Etappe E, Entwurf von Claude; von Lukas freigegeben):** Klick bei Knöpfen, Fenster auf/zu, Bauen, Abriss, „geht nicht“, Benachrichtigungen je Art (Neuigkeit, Achtung, Geld, Etappenziel), Kirchenglocke mit drei Schlägen bei Beginn von Gottesdienst, Lobpreis- und Jugendgottesdienst. Lautstärke-Regler im Hauptmenü wirkt jetzt. Ohne Tondateien, alles in `src/oberflaeche/ton.js`.
- **Hintergrundmusik (Wunsch von Lukas, 04.12.):** 8 Lieder aus dem Drive-Ordner „musik“ laufen unsichtbar in zufälliger Reihenfolge (kein Spieler, keine Titelanzeige). Hauptmenü → Einstellungen: drei Regler Gesamt, Musik, Effekte (alter Lautstärke-Wert wird zu „Gesamt“). Von Claude festgelegt: Standard Gesamt 80 %, Musik 60 %, Effekte 80 %, 3 s Pause zwischen Liedern, Credits-Zeile „Musik – andriig (Pixabay)“.

### 0.1.42 (04.12.2026)
- **HUD-Schritt 5: richtiges Hauptmenü (Lukas 04.12.: „ja alles rein“; Anordnung, Texte und Einstellungen Entwurf von Claude – Lukas: „ok“ nach den Fotos):** Holz und Messing (Lukas, 25.11.) bleiben. Menü links mit Untertitel, dahinter die eigene Gemeinde mit langsamer Kamerafahrt, die Leisten sind ausgeblendet; unten rechts Studio und Version. Knöpfe: Weiterspielen (mit Platz, Woche, Datum, Konto, Menschen), Neues Spiel, Spielstände, Einstellungen, Credits, Spiel beenden (nur wo möglich, wie bisher). **Drei Speicherplätze** (`src/oberflaeche/speicher.js`: Platz 1 = bisheriger Name `churchsim-editor`, also alte Spielstände automatisch dort; Platz 2/3 `churchsim-editor-platz2/3`; zuletzt gespielter Platz `churchsim-platz`): „Spielstände“ lädt einen Platz, „Neues Spiel“ fragt nach dem Platz (belegt → Rückfrage; ohne jeden Spielstand geht es sofort los). Kurzinfo über die neue Abfrage `spielstandInfo(text)` in `spiel.js`; Wechsel über `ui.spielWechseln` in `start.js`. **Einstellungen** (`src/oberflaeche/einstellungen.js`, im Browser unter `churchsim-einstellungen`): Vollbild, Lautstärke (gemerkt, wirkt mit dem Ton), „Nach dem Laden pausieren“, Sprache (vorerst nur Deutsch). **Credits** (`TEXTE.hauptmenue.creditsListe`). Escape führt von Unterseiten zurück. Test `tests/hauptmenue.test.mjs`; Foto-Werkzeug `--menue`. **Von Claude festgelegt:** Untertitel, Credits-Texte, Auswahl der Einstellungen, Kamerafahrt, Anordnung.

### 0.1.41 (04.12.2026)
- **HUD-Schritt 4: Benachrichtigungs-Stapel (Fahrplan Etappe F, Aussehen und Texte Entwurf von Claude – Lukas: „ok“ nach den Fotos):** Einblendungen erscheinen unten rechts als Kärtchen (Symbol, kleine Überschrift je Art – Etappenziel, Gute Nachricht, Achtung, Neuigkeit –, Text), neue kommen unten dazu, höchstens 4 auf einmal. Jedes bleibt 9 echte Sekunden stehen (Balken läuft ab, Maus darauf hält an), auch bei Tempo x50 – vorher verschwand die Zeile nach 120 Spielminuten, bei x50 also nach gut 2 Sekunden. Klick öffnet das passende Fenster (Ziele, Finanzen, Menschen), ✕ blendet aus. Kern: `lage().meldungen` (alle aktuellen, älteste zuerst, mit Zeitpunkt; `alleMeldungen` in `spiel.js`), `lage().meldung` bleibt. Oberfläche `src/oberflaeche/meldungen.js`, Symbole `warnung`/`glocke`, Texte `TEXTE.meldungen`, CSS-Abschnitt „Benachrichtigungs-Stapel“. Test `tests/meldungen.test.mjs`; Foto-Werkzeug `--meldungen`. **Von Claude festgelegt:** Dauer, Anzahl, Arten, Überschriften, Farben.

### 0.1.40 (04.12.2026)
- **Keine Passanten mehr, dafür Radfahrer (Wunsch von Lukas: Passanten kollidieren mit dem Spiel):** `grafik/` aus `twoyears-grafik` neu kopiert. Der Anschluss startet das Straßenleben mit `passanten: false` (Fußgänger gibt es in der Engine weiter, Church-Sim schaltet sie nur ab); etwa jedes vierte Fahrzeug ist ein Radfahrer mit Helm (Katalog `radfahrer`). Fahrzeuge tauchen am Straßenanfang erst auf, wenn dort Platz ist. Aussehen ist Entwurf.

### 0.1.39 (04.12.2026)
- **Grafik-Engine Update 3 + 4 (Auftrag an Claude als Entwicklungsstudio, 04.12.2026):** `grafik/` aus `twoyears-grafik` neu kopiert. Jahreszeiten nach dem Spieldatum (`spiel.uhr()` liefert dafür zusätzlich den Monat, nur lesend; `start.js` reicht ihn an `zeige()` weiter), Schnee von Dezember bis Februar, Tierleben (Spatzen, Schmetterlinge, Glühwürmchen – nur Deko), Passanten mit Mütze/Schal im Winter und Schirm bei Regen, Lichtschein nachts, Bildrand-Abdunklung, Pfützen. Aussehen und Schneemonate sind Entwurf. Vorschlag für den Changelog: „Jahreszeiten nach dem Spieldatum (blühende, bunte und kahle Bäume, Schnee im Winter), Tiere auf den Wiesen, Passanten mit Mütze und Schirm, warmer Lichtschein nachts, Pfützen nach Regen“.
- **Dauerspenden gedeckelt (Lukas: „ja“ zu Vorschlag C, 04.12.2026):** Höchstbetrag `DAUERSPENDE.max` 100 → 40 € (`src/inhalte/finanzen.js`; Betrag 40 € **Von Claude festgelegt**, der erste Vorschlag aus `vorschlag-wirtschaft.md`). Wer schon mehr gibt, sinkt am nächsten Montag auf 40 €. Text im Finanz-Fenster liest den Wert selbst. Test `tests/dauerspender.test.mjs` angepasst.
- **Spiel-Design der Bedienoberfläche (Entwurf von Claude, Lukas am 04.12.: „Ja release“):** Lukas 04.12.: „Tendenz ist gut. Überarbeite es nochmal aber ausführlich … intuitiv und schön anzusehen.“ Statusleiste oben links mit Symbol, Zahl und Namen darunter (Konto, Ehrenamt frei, Hauptamt frei, Besucher, Mitglieder, Bekanntheit, Heiligkeit; Klick öffnet das Fenster, Tooltip mit Einzelheiten), Schrift Fredoka (`schrift/`, OFL), gezeichnete Symbole (`src/oberflaeche/symbole.js`), eigene Tooltips (`src/oberflaeche/tipp.js`, auch für die Hauptleiste mit Taste), cremefarbene Tafeln mit Umriss, Fensterkopf Petrol, Reiter als Karteikarten; Fenster-Inhalte einheitlich (Knöpfe Creme mit Unterkante, Hauptaktion Grün, Auswahl Orange, Karten, Tabellen, Balken, Dienstplan, Kalender, Forschung als Kartenraster); „Menschen“ oben mit 3 Kennzahl-Kacheln; Raumnamen auf der Karte passen sich der Raumbreite an und haben einen hellen Rand; Auswahl auf der Karte orange; Bauleiste und Spicker im gleichen Look, passt auch auf 1280 × 720; Fenster gleiten kurz herein. Hauptmenü (Holz/Messing, Lukas 25.11.) und Zeitung unverändert. Alles **Von Claude festgelegt**.

### 0.1.38 (04.12.2026)
- **HUD-Schritt 2: Hauptleiste unten und Fenster mit Reitern (Wunsch von Lukas „HUD genretypisch“, Aufteilung, Aussehen und Texte Entwurf von Claude):** Unten in der Mitte eine Leiste `.hauptleiste` mit Bauen · Mitarbeiter · Gemeinde · Finanzen · Forschung · Ziele (`data-bereich`, Texte `TEXTE.hud.leiste`); ein zweiter Klick schließt den Bereich, der offene Knopf ist gedrückt. Bereiche in `BEREICHE` (`src/oberflaeche/fenster.js`): Mitarbeiter = Übersicht (neues Fenster `fenster/mitarbeiter.js`, früher Seitenleiste) + Dienstplan; Gemeinde = Menschen (oben die Besucherzahlen der früheren Seitenleiste) + Mitglieder + Kalender + Bekanntheit; Fenster mit mehreren Reitern sind „groß“. Reiter im Fensterkopf (`.fenster-reiter`, `data-reiter`, Texte `TEXTE.hud.reiter`). Seitenleiste links und die Knöpfe Menschen/Forschung/Kalender/Mitglieder/Ziele oben entfallen; Bekanntheit oben bleibt anklickbar. Hinweise unten rechts sitzen über der Leiste. Hilfe- und Hinweistexte (Entwürfe von Claude) zeigen auf die neuen Orte. Schulungen bleiben im Dienstplan (Kasten der Person) statt eigenem Reiter. Test `tests/fenster.test.mjs`: Reiter je Bereich, Übersicht, Besucherzahlen, jeder Bereich hat einen Knopf, alle `data-text` haben Texte. Bildschirmfoto fehlt (Browser gesperrt).

### 0.1.37 (04.12.2026)
- **HUD-Schritt 1: einheitlicher Fensterrahmen (Wunsch von Lukas „HUD genretypisch“, Aussehen Entwurf von Claude):** `fensterAktualisieren` in `src/oberflaeche/fenster.js` legt jeden Fensterinhalt in einen Rahmen (`rahmen`): die erste Überschrift wandert in die Kopfzeile `.fenster-kopf` mit ✕, der Rest in `.fenster-koerper`, der für sich scrollt (Scroll-Stelle bleibt beim Neuaufbau erhalten). Größen an einer Stelle (`GROESSE`: klein 340 / mittel 520 / groß 760 px) statt der Klassen breit/sehr-breit/mittel. Zeitung bleibt ohne Rahmen, Wochenbericht in der Mitte. Text `TEXTE.fenster.schliessen`. Test `tests/fenster.test.mjs` prüft den Rahmen bei allen 52 Fenstern. Bildschirmfoto fehlt (Browser in der Testumgebung gesperrt).

### 0.1.36 (04.12.2026)
- **Neue Grafik-Engine (Wunsch von Lukas):** `grafik/` aus `twoyears-grafik` (Update 2) neu kopiert. Straßen mit sauberen Kreuzungen, Bordsteinen, Mittel- und Zebrastreifen, bis zum Bildrand; Weg vom Tor zum Gehweg, Steinplatten vor Außentüren; Straßenleben (Autos, Passanten, Laternen – nur Deko, nicht im Spielstand); Wolkenschatten, Schnee/Nässe auf dem Boden, Fußspuren; Fensterlicht nachts, Kontaktschatten. Aussehen ist Entwurf.
- **Karte mit linker Maustaste verschieben (Wunsch von Lukas):** nur hineingezoomt, ab 6 Pixeln Bewegung; nicht beim Tragen einer Person oder beim Ziehen von Wand/Straße/Weg/Bühne/Abriss. Danach löst das Loslassen keinen Klick aus. Hilfe-Text „Ansicht“ (Entwurf) um die linke Taste ergänzt.

### 0.1.35 (04.12.2026)
- **Leistung bei großen Gemeinden (Von Claude festgelegt):** `termineVon` in `src/kern/dienst.js` sortiert den Dienstplan beim ersten Aufruf im Durchgang einmal für alle Personen ein, statt ihn für jede Person neu zu durchsuchen. Spielstand mit 268 Menschen: 3,2 s → 2,2 s Rechenzeit je Spielwoche.
- **Balancing-Durchlauf (Etappe E):** 2 Spieljahre mit dem Test-Spieler, alle Etappenziele erreichbar (Besucher 100 braucht einen Gottesdienstraum mit über 100 Plätzen). Ergebnisse in `claude/vorschlag-wirtschaft.md`. Keine Zahlen geändert.

### 0.1.34 (04.12.2026)
- **Etappe 5 „Gemeinde fertig“ und Abschluss-Ziel (Von Claude festgelegt, Entwurf):** 5 neue Ziele (4 große Anschaffungen, alle 8 Raumarten, 250 Menschen, 60 Mitglieder, 20 Dauerspender); sind alle Ziele erreicht, wird einmalig „Gemeinde fertig“ gemerkt und eingeblendet, im Ziele-Fenster steht nach wie vielen Wochen; das Spiel läuft weiter. Zahlen geschätzt nach den Messläufen (2 Jahre: 24–37 Mitglieder, 23 Spender) – ob 60 Mitglieder gut erreichbar sind, prüft der Balancing-Durchlauf (Etappe E).

### 0.1.33 (04.12.2026)
- **Einführung „Erste Schritte“ (Von Claude festgelegt, Entwurf):** Liste oben links mit 8 Schritten (Gottesdienstraum bauen, fertigstellen, 5 Stühle, Gottesdienst einstellen, Pastor einteilen, ersten Gottesdienst feiern, Kirchkaffee, Ehrenamtliche einteilen), hakt sich am Spielstand ab, ausblendbar, über die Hilfe wieder einblendbar; alte Spielstände mit Gottesdienst starten ohne Liste. Schritte, Texte und Aussehen sind Entwürfe für Lukas. Test: `node tests/einfuehrung.test.mjs`.
- **Messung:** Kirchkaffee wächst mit dem Ausbau (40 € → ca. 190 € pro Woche) – Vorschlag D nicht nötig (Von Claude festgelegt).

### 0.1.32 (04.12.2026)
- **Große Anschaffungen (Von Claude festgelegt, Entwurf):** teure späte Ziele für das Geld (Vorschlag A aus `vorschlag-wirtschaft.md`). Im Gottesdienstraum: Taufbecken 400 € (ab Bekanntheit 30, 1 pro Raum, +2 Haltung), Scheinwerfer 300 € (ab 40, höchstens 2, Kollekte ×1,05 je Stück), Orgel 2.500 € (ab 60, 3 × 1 Kästchen, 1 pro Raum, +4 Haltung). Draußen: Brunnen 1.000 € (ab 50, 2 × 2, Wert „Gelände“ +12). Alle in der Bausteintabelle; Grafiken aus dem Katalog. Preise, Wirkung und Namen sind Entwürfe für Lukas. Test: `node tests/anschaffungen.test.mjs`.

### 0.1.31 (04.12.2026)
- **Sicherheit:** Kästchen-Angaben an der Schalterwand werden geprüft – unsinnige Werte (keine Zahl, unendlich, riesig) ließen das Spiel vorher endlos rechnen bzw. kaputte Zahlen speichern (`KAESTCHEN` in `spiel.js`). Mitgliedsbeitrag lehnt „keine Zahl“ ab (vorher wurden Beitrag und Haltung zu NaN). Gefunden vom erweiterten Zufallsbedienung-Test.
- **Stabilität:** Zufallsbedienung-Test bedient jetzt alle Befehle und Abfragen der Schalterwand (Feste, Forschung, Büro-Boni, Schulungen, Seelsorge, Rack, Bus, Werbung …).
- **Ordnung:** doppelt abgeschriebene Helfer (Weglänge, Ehrenamtliche, Menschen suchen) stehen nur noch an einer Stelle (`pfadLaenge` in `wege.js`, Rest in `personen.js`).

### 0.1.30 (04.12.2026)

- **Zufallsbedienung-Test** (`tests/zufallsbedienung.test.mjs`): tausende zufällige Bedienschritte (Bauen, Abreißen, Möbel, Raumtypen, Veranstaltungen, Dienstplan, Rückgängig, Zeit, Speichern/Laden); geprüft: kein Absturz, keine kaputten Zahlen, Konto durch Bauen nie negativ, Speichern–Laden–Speichern gleich. 12 Saaten × 8000 Schritte ohne Absturz.
- **Behoben:** Die Frau des Pastors bekam in einem neuen Spiel ihr Skill-Fach erst beim ersten Laden (gefunden durch den neuen Test; im Spiel ohne sichtbare Folgen, aber Spielstände waren vor und nach dem Laden verschieden).
- **Ordnung im Code – Fenster:** `fenster.js` (1088 Zeilen) aufgeteilt: Öffnen/Schließen/Knöpfe bleiben dort (145 Zeilen), die Inhalte stehen nach Bereichen in `src/oberflaeche/fenster/` (raum, kaffee, gemeinde, verwaltung, hilfen). Nichts am Aussehen geändert. Fenster-Test öffnet jetzt alle 52 Fenster-Varianten in einem gespielten Spiel; Trennungs-Test prüft auch Unterordner.
- **Ordnung im Code:** zwei ungenutzte Funktionen entfernt (`veranstaltungVon`, `uhrzeit` – Letztere lieferte Text aus dem Kern), Weglänge an einer Stelle (`pfadLaenge` in `wege.js`) statt dreimal.

### 0.1.29 (04.12.2026)

Schwerpunkt: Stabilität, Leistung, Sicherheit (Lukas, 03.12.2026: „ausführliche Stabilitäts-, Performance- und Sicherheitsupdates … Qualität vor Tempo“).

- **Jahreslauf-Test** (`tests/jahreslauf.test.mjs`): spielt ein ganzes Spieljahr im echten Betrieb mit Ausbau, Forschung und Speichern/Laden; prüft jede Abfrage auf kaputte Zahlen. Ergebnis: 52 Wochen ohne Fehler (Ostern ersetzt den Gottesdienst – richtig so).
- **Leistung:** Möbel-Verzeichnis ohne Textschlüssel, Wegsuche ohne Speicher-Müll, Dauer-Merkzettel für Wege/Wiesen-Karte/Parkplätze (`dauerhaftGemerkt` in `durchgang.js`), Zeichnen fragt pro Bild nur noch `uhr()` statt `lage()` ab. Jahreslauf 107 s → 41 s bei identischem Ergebnis, `lage()` 2,0 → 1,1 ms.
- **Große Gemeinde (250 Menschen) geprüft:** läuft flüssig (0,6 ms je Bild). Wegsuche nutzt jetzt eine fertige Hindernis-Karte (`figurenHindernis` in `wege.js`) statt bei jedem Kästchen alle Personen durchzugehen – Ergebnis identisch. Bleibt: ein kurzer Ruckler (ca. 0,2 s) beim Auslosen der Gäste und zum Beginn, weil jeder Gast seinen Weg berechnet; schneller ginge es nur mit leicht anderen Laufwegen – von Claude festgelegt: so gelassen.
- **Sicherheit:** geladene Spielstände werden gesäubert und geprüft (`src/kern/sicherheit.js`, Test `tests/sicherheit.test.mjs`): kein HTML-Code in Namen, keine gefährlichen Schlüssel, keine riesigen Karten, keine kaputten Zahlen.

### 0.1.28 (03.12.2026)
Seit 03.12.2026 arbeitet Claude als „Gamestudio“ selbstständig auf ein Steam-reifes Spiel hin (Fahrplan: `claude/fahrplan-steam.md`).
Was „Von Claude festgelegt“ ist, kann Lukas jederzeit ändern.

- **Spicker leuchtet grün** (Update-Auftrag Zeile 2): Beim Ziehen einer Wand leuchten im Spicker oben rechts alle Räume grün, deren Mindestgröße der Innenraum schon erreicht (`wandVorschau().erreicht`, `passtMasse` in `karte.js`, `spickerMarkieren` in `bauleiste.js`). Test: `tests/spicker.test.mjs`. Farbton: Von Claude festgelegt.
- **Pastor geht heim** (Zeile 1, Teil 1): Ohne Pastoren-Wohnung kommt Pastor Harder 1 Stunde vor seiner ersten Schicht des Tages (Feste zählen mit) und geht 1 Stunde nach der letzten heim; an Tagen ohne Schicht bleibt er daheim; solange er noch gar keine Schicht im Dienstplan hat (neues Spiel), bleibt er da. Seelsorge nur, wenn er da ist – Anfragen warten so lange (`DIENST.heimgehen`, `anwesend`/`heimFenster` in `dienst.js`).
- **Pastoren-Wohnung** (Zeile 1, Teil 2): neuer Raum (mind. 3 × 4, braucht Tür). Pastor und Frau wohnen auf dem Gelände: Er ist immer da (jederzeit Seelsorge) und wartet in der Wohnung, sie hält sich außerhalb ihrer Schichten dort auf und besucht trotzdem Gottesdienste – dann läuft sie aus der Wohnung los (`g.start`, `gastStart` in `bewegung.js`). Einrichtung (neuer Menüpunkt „Wohnung“): Sessel 30 € (Ratschläge +5 % Erfolg), Sofa 60 € (+5 Haltung bei gutem Rat), Bücherregal 40 € (+1 Seelsorge-Erfahrung je Gespräch); jedes Möbel zählt einmal. Hinweis im Seelsorge-Fenster. Zahlen in `src/inhalte/wohnung.js`, Logik `src/kern/wohnung.js`. Test: `tests/wohnung.test.mjs`. **Von Claude festgelegt:** Größe, Farbe, Möbelauswahl, Preise, Boni, Teppich-Boden in der Grafik.
- **Hilfe:** Pastoren-Wohnung, grüner Spicker, Zoom/Verschieben (Thema „Zeit“). Texte: Entwurf von Claude.
- **Entscheidungen aus der Code-Prüfung** (Von Claude festgelegt, Test `tests/entscheidungen.test.mjs`):
  - 2.1 Ausfall: −5 Haltung nur für die, für die die Veranstaltung gedacht war (Faktor ≥ `AENDERUNG.ausfallAb`); unfertige Räume ziehen keine Haltung mehr ab
  - 2.2 „Rückgängig“ wird beim Verlassen des Bau-Modus geleert (Abriss-Regel lässt sich nicht mehr umgehen)
  - 2.3 Jugendpastor Jimmy leitet keinen Spielenachmittag (auch nicht über die gemeinsame Stelle „Leitung“)
  - 2.5 Tasten in den ersten 0,6 Sekunden nach dem Intro starten das Spiel nicht mehr
  - 2.4 Im Dienstplan gilt, wer an welchem Instrument eingeteilt ist: Bonus je Instrument (Stufe, Bühne), Figuren gehen an ihr Instrument, Lobpreis braucht jemanden an der Gitarre. Ohne Dienstplan (alte Tests) bleibt „höchstes Level zuerst“ (`plaetze` in `gottesdienstRaeume`, `musikPlaetze` in `veranstaltungDienst`, `raumAusstattung(…, festePlaetze)`)
- **Grafik-Anschluss:** Bodenbelag für die Wohnung (im Projekt `twoyears-grafik` geändert und herüberkopiert).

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
