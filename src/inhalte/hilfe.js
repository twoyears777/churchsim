// Inhaltsdatei: Hilfe-Bereich (Anleitung im Spiel). ENTWÜRFE von Claude (25.11.) – Lukas formuliert sie selbst,
// seine Fassung wird hier übernommen. Neue Themen einfach als weiteren Eintrag in `themen` ergänzen.
//
// Aufbau eines Themas: titel + inhalt. Im Inhalt ist jeder Eintrag entweder
//   - ein Text (wird ein Absatz) oder
//   - { punkte: [ … ] } (wird eine Aufzählung).
// **so** wird fett gedruckt.
// Ein paar Zahlen (Raumgrößen, Besuche bis zum Ehrenamt) kommen direkt aus den Spielwerten, damit die Hilfe nicht veraltet.
import { GELAENDE, SCHAUKASTEN } from './gelaende.js';
import { RAUMTYPEN } from './raumtypen.js';
import { BAUKOSTEN, FENSTER, FOYER, ABRISS } from './bau.js';
import { EHRENAMT_AB_BESUCHEN } from './besucher.js';
import { EINZUGSGEBIET, PARKPLATZ } from './einzugsgebiet.js';
import { DIENST } from './dienst.js';
import { WOHNUNG } from './wohnung.js';

const groesse = id => RAUMTYPEN.find(t => t.id === id).minGroesse.join(' × ');

export const HILFE = {
  knopf: 'Hilfe',
  titel: 'Hilfe',
  info: 'Wähle ein Thema. Solange die Hilfe offen ist, steht die Zeit.',
  zurueck: 'Zurück',
  themen: [
    {
      id: 'start',
      titel: 'Worum es geht',
      inhalt: [
        'Du bist Gemeindemanager und baust eine Gemeinde von null auf. Du baust Räume, stellst Möbel auf, setzt Mitarbeiter ein und planst Veranstaltungen. Je zufriedener die Besucher sind, desto öfter kommen sie wieder, und je bekannter die Gemeinde ist, desto mehr neue Leute kommen dazu.',
        '**Erste Schritte:** Klicke unten auf „Bauen“. Baue einen Gottesdienstraum mit Tür, lege seine Funktion fest und stelle Stühle auf. Klicke auf „Fertig“ und stelle im Raum-Fenster (Klick auf den Raum) einen Gottesdienst ein. Öffne dann unten „Mitarbeiter“ → Reiter „Dienstplan“, wähle „Hauptamt“ und setze Pastor Harder beim Gottesdienst auf „Leitung“.'   // ENTWURF von Claude (0.1.25) – Lukas formuliert selbst
      ]
    },
    {
      id: 'bauen',
      titel: 'Bauen',
      inhalt: [
        // Redesign Baumenü (04.12.) – ENTWURF von Claude, Lukas formuliert selbst
        'Mit „Bauen“ (Taste B) öffnest du den Bau-Modus. Die Zeit ist dann angehalten. Oben in der Bauleiste stehen die Reiter: „Bauen“ für Wände, Türen und Fenster, darunter je ein Reiter für jeden Raum (in der Farbe des Raums) und „Deko & Gelände“ für Pflanzen, Wege und Außendeko. Ein Klick auf ein Kärtchen wählt das Werkzeug, ein zweiter Klick wählt es wieder ab. Fährst du mit der Maus über ein Kärtchen, siehst du, was es kostet und was es bringt.',
        { punkte: [
          `**Wand:** Zieh ein Rechteck – daraus werden die Wände eines Raums. Jedes neue Wandstück kostet ${BAUKOSTEN.wand} €.`,   // Zusatz ENTWURF 25.11.
          '**Tür:** Klicke auf eine Wand, um eine Tür zu setzen oder wieder zu entfernen. Jeder Raum braucht eine Tür.',
          // ENTWURF von Claude (Fenster, 25.11.) – Lukas formuliert selbst
          `**Fenster:** Klicke auf eine Wand, um ein Fenster einzusetzen (${BAUKOSTEN.fenster} €) oder wieder zu entfernen. Jedes Fenster bringt in den angrenzenden Räumen +${FENSTER.haltung} Haltung pro Gottesdienst.`,
          // ENTWURF von Claude (Abriss-Wert, 27.11.) – Lukas formuliert selbst
          `**Abriss:** Zieh über einen Bereich, um Wände und Möbel abzureißen. Zurück gibt es anfangs ${Math.round(ABRISS.anteil * 100)} % des Preises, mit jeder Woche seit dem Bauen ${Math.round(ABRISS.anteil * 100 / ABRISS.wochen)} % weniger – nach ${ABRISS.wochen} Wochen nichts mehr.`,
          '**Außen:** Straße, Parkplätze und Bushaltestelle (siehe „Einzugsgebiet“). Parkplätze dreht man mit R. Dazu Wege und Außendeko (siehe „Bekanntheit, Passanten und Pforte“).',   // Zusatz ENTWURF 25.11.
          'Unter der Maus zeigt ein grüner oder roter Umriss, ob ein Möbel dort passt.',
          '**Rückgängig** (Strg+Z) nimmt den letzten Schritt zurück. Ein neues Spiel startest du im Hauptmenü.',
          '**Tasten:** W Wand, T Tür, F Fenster, G Raum festlegen, X Abriss, R drehen, Rechtsklick oder Esc wählt ab.',   // ENTWURF von Claude (04.12.)
          'Gebaut werden kann nur auf dem eigenen Grundstück.'
        ] }
      ]
    },
    {
      id: 'raeume',
      titel: 'Räume',
      inhalt: [
        'Mit „Raum festlegen“ (Reiter „Bauen“) klickst du in einen fertigen Raum und gibst ihm eine Funktion. Ohne gewähltes Werkzeug geht das auch direkt.',
        { punkte: [
          `**Gottesdienstraum** (mindestens ${groesse('gottesdienst')} Kästchen): Hier finden Gottesdienste und Lobpreisgottesdienste statt.`,
          `**Kirchkaffee** (mindestens ${groesse('kirchkaffee')} Kästchen): braucht eine Verbindungstür zu einem Gottesdienstraum. Nach dem Gottesdienst und zu eigenen Öffnungszeiten gibt es hier Kaffee.`,
          // ENTWURF von Claude (Foyer, 25.11.) – Lukas formuliert selbst
          `**Foyer** (mindestens ${groesse('foyer')} Kästchen): Wer auf dem Weg zu seinem Platz hindurchläuft, bekommt Haltung dazu – +${FOYER.begruessung} für den Begrüßungsdienst (ein Ehrenamtlicher im Foyer), dazu Garderobe und Infotisch (je Stück +2).`,
          // ENTWURF von Claude (0.1.28)
          `**Pastoren-Wohnung** (mindestens ${groesse('wohnung')} Kästchen): Pastor Harder und seine Frau wohnen dann auf dem Gelände. Er ist immer da und kann jederzeit Seelsorge machen; außerhalb ihrer Schichten halten sich beide in der Wohnung auf.`
        ] },
        'Beim Ziehen von Wänden zeigt der Spicker oben rechts die Mindestgröße jedes Raums. Ist sie erreicht, leuchtet die Zeile grün.'
      ]
    },
    {
      id: 'moebel',
      titel: 'Möbel und Ausstattung',
      inhalt: [
        'Möbel kosten sofort Geld. Jedes Möbel belegt ein Kästchen.',
        { punkte: [
          '**Stühle** sind die Sitzplätze. Wer keinen Stuhl findet, muss wieder heim. Klicke auf einen Stuhl, um ihn zu verbessern (Holzstuhl → Polsterstuhl → Komfortstuhl → Ehrenstuhl). Beim Aufstellen legst du mit „Drehen (R)“ fest, wohin er schaut (ohne Wahl: zu Kanzel oder Altar); im Stuhl-Fenster kannst du ihn später drehen oder alle Stühle des Raums gleich ausrichten (ENTWURF 04.12.). Bessere Stühle bringen mehr Haltung und mehr Kollekte.',
          '**Kanzel** und **Altar** (je 1 pro Raum): verbessern den Gottesdienst und schalten gemeinsam eine zweite Veranstaltung im Raum frei.',
          '**Blumen** und **Grünpflanzen** (bis zu 4 pro Raum): mehr Haltung bzw. mehr Kollekte.',
          '**Instrumente** (Gitarre, Keyboard, Schlagzeug, Bass, E-Gitarre, Mikrofon; je 1 pro Raum): Jedes Instrument braucht einen eigenen Ehrenamtlichen, der es spielt. Jeder Musiker erhöht den Bonus des Lobpreisteams. Für den Lobpreisgottesdienst ist die Gitarre Pflicht.',   // ENTWURF von Claude (25.11.)
          '**Kaffeemaschine**, **Theke** und **Tisch**: für das Kirchkaffee.'
        ] }
      ]
    },
    {
      id: 'mitarbeiter',
      titel: 'Mitarbeiter',
      inhalt: [
        'Deine Mitarbeiter siehst du unten unter „Mitarbeiter“ (Reiter „Übersicht“). Eingeteilt werden sie im Reiter „Dienstplan“. Klick auf einen Namen oder eine Figur zeigt die Karte der Person.',   // ENTWURF von Claude (0.1.25)
        { punkte: [
          '**Hauptamtliche** (blau), z. B. Pastor Harder, leiten die Veranstaltungen – im Reiter „Hauptamt“ auf die Stelle „Leitung“ setzen. Ab der 3. Woche kommt Jugendpastor Jimmy dazu.',   // ENTWURF von Claude (0.1.25)
          '**Ehrenamtliche** (orange) machen Musik (ein Ehrenamtlicher pro Instrument), bedienen im Kirchkaffee, begrüßen im Foyer, kaufen ein oder laden vor dem Laden Passanten ein.',   // ENTWURF von Claude (0.1.25)
          `Wer oft kommt, wird mit der Zeit selbst Ehrenamtlicher (ab ${EHRENAMT_AB_BESUCHEN} Besuchen).`
        ] },
        // ENTWURF von Claude (27.11.): Dienstplan und Lager – Lukas formuliert selbst
        '**Dienstplan:** Ehrenamtliche ziehst du nicht in Räume, sondern teilst sie im Bereich „Mitarbeiter“ (Reiter „Dienstplan“) für Stellen ein: Musik, Leitung, Begrüßung im Foyer, Kirchkaffee, Logistik oder Evangelisation. Jede Stelle bei einem Termin ist eine Schicht; jeder kann 3 Schichten pro Woche übernehmen (die Frau des Pastors 5). Ohne Schicht ist er daheim – sonntagvormittags kommt er mit 90 % in den Gottesdienst.',
        '**Lager** (mindestens 3 × 2 Kästchen, mit Tür): Für jedes Regal kann pro Zeitblock ein Ehrenamtlicher die Logistik übernehmen. Er kauft im Laden Kaffee und Ware für die Automaten ein und füllt auf. Ohne Logistik füllt niemand auf.',
        // ENTWURF von Claude (27.11.): Büro – Lukas formuliert selbst
        '**Büro** (mindestens 2 × 2 Kästchen, mit Tür, mit Schreibtisch): Hier kann pro Zeitblock ein Ehrenamtlicher arbeiten. Jede Büro-Schicht bringt 1 Orga-Token. Mit Orga-Tokens schaltest du im Büro-Fenster Boni frei, z. B. den Einladungsbrief für Konfis: Bis zur nächsten Konfirmation kommen jede Woche neue Jugendliche in die Gemeinde.'
      ]
    },
    {
      id: 'veranstaltungen',
      titel: 'Veranstaltungen und Wochenplan',
      inhalt: [
        'Klicke in der Spielansicht auf einen Gottesdienstraum. Dort stellst du ein, welche Veranstaltung stattfindet und wann (Wochentag, vormittags, nachmittags oder abends).',
        { punkte: [
          '**Gottesdienst:** braucht den Pastor als Leitung im Dienstplan. Bringt Kollekte, Zufriedenheit und Bekanntheit.',
          '**Lobpreisgottesdienst:** braucht einen Hauptamtlichen als Leitung, eine Gitarre und einen Ehrenamtlichen, der sie spielt. Wie gut er ankommt, hängt davon ab, wie sehr jemand Lobpreis mag.',
          '**Konfirmandenunterricht:** Im Gemeindesaal möglich, braucht einen Hauptamtlichen und Stühle. Nur Jugendliche kommen. Jeder eingeteilte Ehrenamtliche bringt mehr Haltung. Wer 7-mal da war, wird am 2. Sonntag im Mai konfirmiert.',   // von Lukas freigegeben (25.11.)
          // ENTWURF von Claude (0.1.11) – Lukas formuliert selbst
          '**Spielenachmittag:** Im Gemeindesaal, nachmittags oder abends. Braucht einen Haupt- oder Ehrenamtlichen und einen Tisch mit mindestens 2 Stühlen direkt daneben (bis 4 Plätze je Tisch). Erfüllt das Bedürfnis Spaß.',
          '**Sonntags** gibt es doppelte Kollekte.',   // Lukas, 26.11.
          'Sobald Kanzel und Altar im Raum stehen, kannst du eine **zweite Veranstaltung** einstellen.',
          'Fehlt etwas, fällt die Veranstaltung aus – das macht Stammgäste unzufrieden. Das Raum-Fenster zeigt dir rot, was fehlt, und eine Prognose für die Woche.'
        ] }
      ]
    },
    {
      id: 'kirchkaffee',
      titel: 'Kirchkaffee',
      inhalt: [
        'Nach jedem Gottesdienst hat das Kirchkaffee 2 Stunden offen. Klick auf den Raum, um bis zu 3 weitere Öffnungszeiten pro Woche festzulegen. Geöffnet ist es nur mit Kaffeemaschine, Theke und einem Ehrenamtlichen, der im Dienstplan für die Theke eingeteilt ist. Die Kunden stellen sich an der Theke an; jede Tasse bringt 2 €. Mehr Theken bedeuten kürzere Schlangen. Kaffee kauft die Logistik nach (Lager mit Regal, siehe „Mitarbeiter“) – ohne Logistik ist die Maschine irgendwann leer. Wer Kaffee will und keinen bekommt, ist enttäuscht.',
        'Stell Stühle und Tische ins Kirchkaffee: Viele Kunden setzen sich nach dem Kaffee hin und geben beim Gehen Trinkgeld. Bessere Stühle und ein Tisch daneben erhöhen es.'
      ]
    },
    {
      id: 'besucher',
      titel: 'Besucher und Haltung',
      inhalt: [
        'Jeder Besucher hat eine **Haltung** zur Gemeinde. Je höher sie ist, desto wahrscheinlicher kommt er wieder.',
        // ENTWURF von Claude (0.1.11) – Lukas formuliert selbst
        'Erreicht die Haltung 100, steigt der Besucher ein **Level** auf (bis Level 5) und die Haltung beginnt wieder bei 0. Mit jedem Level kommt er öfter – und er entwickelt ein neues **Bedürfnis** (Lobpreis, Kaffee oder Spaß). Am Sonntagabend wird geprüft: Jedes Bedürfnis, das in der Woche nicht erfüllt wurde, kostet 5 Haltung. Fällt die Haltung auf 0, geht es ein Level zurück. Ab Level 3 kann jemand Dauerspender (siehe Finanzen) oder Gemeindemitglied (siehe Mitglieder) werden.',   // ENTWURF 27.11. (vorher: „Ab Level 3 wird jemand Dauerspender.“)
        { punkte: [
          'Mehr Haltung: Sitzplatz, guter Gottesdienst, Kaffee, gute Möbel, gute Seelsorge.',
          'Weniger Haltung: kein Stuhl frei, kein Kaffee, ausgefallene Veranstaltung.',
          'Klick auf eine Figur zeigt ihr Kärtchen mit Haltung und Bedürfnissen. Unter „Gemeinde“ → „Menschen“ (unten) siehst du alle, die du kennst.'
        ] }
      ]
    },
    {
      id: 'bekanntheit',
      titel: 'Bekanntheit, Passanten und Pforte',
      inhalt: [
        'Die **Bekanntheit** (oben) wächst durch Gottesdienste, sehr zufriedene Besucher und gute Seelsorge. Sie bestimmt, wie viele neue Besucher pro Woche kommen. Klick auf die Bekanntheit zeigt, woher sie kommt und wie sie sich entwickelt.',
        'Vor dem Grundstück laufen **Passanten** vorbei. Manche bleiben am Tor stehen und werden neugierig – dann kommen sie vielleicht zur nächsten Veranstaltung. Klick auf die **Pforte**, um ein Plakat aufzuhängen: Dann bleiben Passanten öfter stehen.',
        // ENTWURF von Claude (Wege und Außendeko, 25.11.) – Lukas formuliert selbst
        `**Gelände:** Wege und Außendeko (Busch, Hecke, Baum, Blumenbeet, Bank, Laterne, Schaukasten) unter Bauen → Außen machen das Gelände schöner. Jedes Stück bringt Punkte, höchstens ${GELAENDE.max}. Passanten werden um Gelände ÷ 10 Prozentpunkte öfter neugierig.`,
        `**Schaukasten:** Klick in der Spielansicht auf einen Schaukasten und wähle eine regelmäßige Veranstaltung. Solange sie eingestellt ist, werden Passanten um ${Math.round(SCHAUKASTEN.neugier * 100)} Prozentpunkte öfter neugierig.`,
        // Von Lukas freigegeben (26.11.)
        '**Evangelisation:** Vor dem Laden sprechen Ehrenamtliche Passanten an. Wer gerade frei hat, geht von selbst hin und ist rechtzeitig zurück bei seiner Aufgabe. Wer angesprochen wird, wird neugierig. Jugendliche Ehrenamtliche laden Jugendliche zum Jugendgottesdienst ein. Je länger jemand dort steht, desto besser wird er darin (Evangelisation-Level).'   // letzter Satz: ENTWURF 26.11. abends
      ]
    },
    {
      id: 'einzugsgebiet',
      titel: 'Einzugsgebiet',
      inhalt: [
        `Die Gemeinde kann nur so viele Menschen erreichen, wie ihr **Einzugsgebiet** hergibt – am Anfang ${EINZUGSGEBIET.start}. Mitgezählt werden Besucher und Passanten im Ort. Ist es voll, kommen keine neuen Menschen dazu. Den Stand siehst du im Bekanntheit-Fenster.`,
        { punkte: [
          `**Parkplätze** (ab Bekanntheit ${PARKPLATZ.abBekanntheit}): unter Bauen → Außen. Ein Parkplatz zählt nur, wenn er an einer Straße liegt, die bis zum Tor führt. Nicht angeschlossene Teile sind rot.`,
          '**Bushaltestelle:** am Gehweg neben dem Tor, in drei Stufen ausbaubar. Klick auf die Haltestelle oder über das Bekanntheit-Fenster.',
          '**Überregionale Werbekampagne:** einmal kaufen im Bekanntheit-Fenster, wirkt dauerhaft.'
        ] }
      ]
    },
    {
      id: 'seelsorge',
      titel: 'Seelsorge',
      inhalt: [
        'Ab und zu möchte jemand mit Pastor Harder sprechen. Die Zeit hält dann an. Nimmst du das Gespräch an, wählst du einen von drei Ratschlägen. Geht er gut aus, steigt die Haltung (manchmal auch Bekanntheit oder eine Spende), sonst sinkt sie. Ablehnen enttäuscht die Person.',
        // ENTWURF von Claude (0.1.28)
        `Ohne Pastoren-Wohnung kommt Pastor Harder erst ${DIENST.heimgehen.vorher} Stunde vor seiner ersten Schicht des Tages und geht ${DIENST.heimgehen.nachher} Stunde nach der letzten heim – Gespräche gibt es nur, wenn er da ist. Mit Wohnung ist er immer erreichbar. Einrichtung hilft: Sessel (Ratschläge gelingen ${Math.round(WOHNUNG.moebel.sessel.chance * 100)} % öfter), Sofa (+${WOHNUNG.moebel.sofa.haltungGut} Haltung bei gutem Rat), Bücherregal (+${WOHNUNG.moebel.buecherregal.erfahrung} Erfahrung je Gespräch).`,
        'Mit jedem Gespräch sammelt der Pastor Erfahrung und steigt in der Seelsorge-Stufe. Je höher die Stufe, desto besser kann er einschätzen, welcher Rat passt. Es gibt 20 Stufen: Alle 5 Stufen kommt etwas Neues dazu, dazwischen gelingen seine Ratschläge mit jeder Stufe etwas öfter.'
      ]
    },
    {
      id: 'finanzen',
      titel: 'Finanzen',
      inhalt: [
        'Links unter „Finanzen“ siehst du den Kontostand und was diese Woche voraussichtlich rein- und rausgeht.',
        { punkte: [
          '**Einnahmen:** Kollekte, Kirchkaffee, Spenden, Erstattung beim Abriss.',
          '**Ausgaben:** Möbel, Kaffee, Plakat, manche Seelsorge-Ratschläge, Maßnahmen fürs Einzugsgebiet.'
        ] }
      ]
    },
    {
      id: 'zeit',
      titel: 'Zeit und Kirchenjahr',
      inhalt: [
        'Oben steuerst du die Zeit: Pause, x1, x2, x10, x25, x50. Rechts oben stehen Woche, Tag und Uhrzeit, wie lange es bis Sonntag ist und welcher Sonntag im Kirchenjahr ansteht. Das Rad zeigt die Zeit im Kirchenjahr. Das Spiel beginnt am 1. Advent.',
        '**Tasten:** Leertaste = Pause an/aus, 1 bis 5 = Geschwindigkeit (x1, x2, x10, x25, x50), B = Bauen öffnen/schließen, R = drehen beim Bauen, Escape = zurück.',   // ENTWURF von Claude (0.1.25)
        '**Ansicht:** Mit dem Mausrad zoomst du in die Karte hinein und wieder heraus. Mit gedrückter linker oder mittlerer Maustaste oder den Pfeiltasten verschiebst du die Ansicht.',   // ENTWURF von Claude (0.1.28, linke Taste ergänzt 0.1.36)
        // ENTWURF (25.11., Kirchenjahr-Fenster) – Lukas formuliert selbst
        'Klickst du auf das Kirchenjahr, siehst du die kommenden Feste und Zeiten. An großen Festen wie Heiligabend kommen viel mehr Besucher, die Kollekte ist höher. Vor großen Festen öffnet sich das Fest-Menü: Dort planst du ein besonderes Fest mit Raum und Leitung. An Feiertagen sind mehr Leute unterwegs.'
      ]
    }
  ]
};
