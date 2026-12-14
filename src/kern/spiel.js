// Die „Schalterwand“ zwischen Spiellogik und Oberfläche.
//
// Die Oberfläche (Knöpfe, Menüs, 2D-Ansicht) redet NUR über diese Datei mit dem Spiel:
//   • Befehle:   z. B. spiel.moebelKaufen('stuhl', x, y) → 'ok' | 'geld' | 'platz'
//                spiel.tick(sekunden) lässt die Uhr laufen (Tick-System).
//   • Abfragen:  z. B. spiel.lage(), spiel.besucherInfo(id) → fertige Zahlen und Zustände (Codes, keine Texte).
// Den Spielstand selbst bekommt die Oberfläche nie in die Hand – Abfragen liefern Kopien.
// Texte, Farben und Formatierung macht die Oberfläche; Regeln, Zahlen und Berechnungen macht nur der Kern.
import { spielstandSaeubern, spielstandGueltig } from './sicherheit.js';
import { neuerZustand, LEER, WAND, TUER, FENSTER, idx, erkenneRaeume, pruefeRaum, raumTypVon, typZuweisen,
  abriss, tuerUmschalten as tuerSchalten, fensterUmschalten as fensterSchalten, neueWandStuecke, istWandStueck, wandRechteck, passtMasse, raeumeUmziehen, raumSchluessel } from './karte.js';
import { BAUKOSTEN, STARTGELD_AUSGLEICH, FENSTER as FENSTER_WERT, FOYER } from '../inhalte/bau.js';
import { foyerWert } from './foyer.js';
import { abrissAnlegen, abrissWert } from './abriss.js';
import { personenAnlegen, personHinzufuegen, personenPruefen, versetzen, verfuegbarkeit, daten, eingesetztIn } from './personen.js';
import { buehneAnlegen, buehneBauen, buehneAbreissen, buehnePruefen, sichtbareBuehne } from './buehne.js';
import { moebelAnlegen, moebelPruefen, moebelBei as moebelAuf, moebelKaufen as kaufen, moebelAbreissen, istBlick,
  fassung, grenzeErreicht, stuhlStufe, naechsteStufe, stuhlVerbessern as verbessern,
  alleVerbessern, alleVerbessernPreis, stuehleImRaum, moebelImRaum, felder, felderVon, instrumenteImRaum, istHindernis,
  stufenVon, stufeVon, naechsteStufeVon, istVerbesserbar, moebelVerbessern, verbesserbareImRaum, alleVerbessernPreisArt, alleArtVerbessern,
  fassungVon, ladenVon, rackVon, rackEinbauen, tonImRaum, tonWirkung } from './moebel.js';
import { einzugsgebietAnlegen, einzugsgebiet, parkplaetzeAuswerten, busAusbauen, werbekampagneKaufen } from './einzugsgebiet.js';
import { PARKPLATZ, BUSHALTESTELLE, BUSHALTESTELLE_ORT, WERBEKAMPAGNE } from '../inhalte/einzugsgebiet.js';
import { finanzenAnlegen, kannBezahlen, buchen, finanzUebersicht, stornieren } from './finanzen.js';
import { EINNAHMEN, AUSGABEN, VERLAUF_WOCHEN } from '../inhalte/finanzen.js';
import { besucherAnlegen, levelVon } from './besucher.js';
import { beduerfnisseAnlegen, wochenBeduerfnisse } from './beduerfnisse.js';
import { HALTUNGSLEVEL } from '../inhalte/besucher.js';
import { zeitAnlegen, zeitpunkt, tageBisSonntag, spielMinuten, TAG_MIN } from './zeit.js';
import { zeitVorruecken, gottesdienstRaeume, kirchkaffeeZustand, moeglicheVeranstaltungen, programmVon,
  veranstaltungEinstellen, terminEinstellen, prognose, finanzPrognose, terminDieseWoche, ablaufAnlegen, laufVon,
  naechsteKaffeeOeffnung, termineDerWoche, verdraengtVon, naechstesEvent, plaetzeVon, platzSperre, terminStand, berichtPause, dauerVon, zeitSteht } from './ablauf.js';
import { kaffeeAnlegen, kaffeeKundenPositionen, sitzplaetzeVon, mindestgaesteTeile, kaffeeMitarbeiterPosition, kaffeeLaden, kaffeeZahlen, kaffeeMeldung, schichtenVon,
  schichtHinzufuegen, schichtEntfernen, offenBei, kaffeeVersetzt } from './kirchkaffee.js';
import { VERANSTALTUNGEN } from '../inhalte/veranstaltungen.js';
import { bausteineVon } from './bausteine.js';
import { lobpreisVorliebe, kaffeeVorliebe } from './besucher.js';
import { jugendAnlegen, istJugend, konfiStand, konfiMeldung, konfirmandenZahl, festAktiv } from './konfi.js';
import { FESTE } from '../inhalte/kirchenjahr.js';
import { START_EHRENAMTLICHE } from '../inhalte/mitarbeiter.js';
import { wandKonflikte, wandAnpassen } from './bauen.js';
import { berichtVon, berichteDerWoche } from './berichte.js';
import { sonntagDerWoche, kirchenjahrStand, kommendeFeste, tagAnzeige, zeitAmTag, festAmTag, feiertagAmTag, faktorAmTag } from './kalender.js';
import { dauerspenderAnlegen, dauerspenderListe, dauerspenderMeldung } from './dauerspender.js';
import { bueroAnlegen, bonusFreischalten, boniListe, bueroTokens, bueroMeldung } from './buero.js';
import { BUERO } from '../inhalte/buero.js';
import { forschungAnlegen, forschungStarten, forschungAbbrechen, forschungListe, istErforscht } from './forschung.js';
import { skillsAnlegen, musikStand, musikLevel, evangelisationStand, tontechnikStand, stufeInfo, multiplikatorKaufen, multiplikatorInfo, hatSkill } from './skills.js';
import { HEILIGKEIT, FORSCHUNGEN } from '../inhalte/forschung.js';
import { DAUERSPENDE, MITGLIED } from '../inhalte/finanzen.js';
import { mitgliederAnlegen, mitgliederListe, beitragSetzen, beitragHaltung, mitgliederKurz, mitgliederVerlauf } from './mitglieder.js';
import { zeitungOffen, zeitungSchliessen } from './erster.js';
import { jugendpastorAnlegen, jugendpastorOffen, jugendpastorSchliessen } from './jugendpastor.js';
import { wochenberichtAnlegen, wochenberichtOffen, wochenberichtSchliessen, wochenberichtVon } from './wochenbericht.js';
import { festeAnlegen, festAnfrageOffen, festAusSchluessel, festSchluessel, festPlanSetzen, festAbsagen } from './feste.js';
import { ZEITEN, ZEIT_FAKTOREN, FESTE_GESPERRT, FEST_MENUE } from '../inhalte/kirchenjahr.js';
import { besucherPositionen } from './bewegung.js';
import { menschenStatistik } from './menschenStatistik.js';
import { toiletteAktuell } from './toiletten.js';
import { TOILETTE } from '../inhalte/toiletten.js';
// Bedürfnis Toilette (27.11.): ab 80 % zeigt die Figur ein rotes WC-Symbol über dem Kopf
const wcSymbol = (z, id) => { const w = toiletteAktuell(z, id); return w !== null && w >= TOILETTE.suchenAb; };
import { umherPosition } from './umherlaufen.js';
import { musikerGaenge, musikerPosition } from './musiker.js';
import { evangelisationAnlegen, evangelisationVersetzt, evangelisationPosition, evangelisationInfo, freieEhrenamtliche } from './evangelisation.js';
import { EVANGELISATION } from '../inhalte/evangelisation.js';
import { ortAnlegen, passantenPositionen, ortMeldung, mensch, neugierChance, neugierTeile } from './ort.js';
import { gelaende, aushaenge, aushangGilt, aushangSetzen } from './gelaende.js';
import { GELAENDE, SCHAUKASTEN } from '../inhalte/gelaende.js';
import { zieleAnlegen, zieleInfo, zielMeldung } from './ziele.js';
import { einfuehrungAnlegen, einfuehrungInfo, einfuehrungZeigen } from './einfuehrung.js';
import { wohnungBoni } from './wohnung.js';
import { seelsorgeAnlegen, anfrageOffen, anfrageInfo, anfrageSeelsorger, ablehnen as seelsorgeAblehnen, raten as seelsorgeRaten,
  schliessen as seelsorgeZu, seelsorgePositionen, seelsorgeUnterwegs } from './seelsorge.js';
import { STAMMGAST_AB_BESUCHEN, PLAKAT, NEUGIER } from '../inhalte/ort.js';
import { BEKANNTHEIT } from '../inhalte/besucher.js';
import { SEELSORGE } from '../inhalte/seelsorge.js';
import { GRUNDSTUECK } from '../inhalte/umgebung.js';
import { RAUMTYPEN } from '../inhalte/raumtypen.js';
import { ZIELE } from '../inhalte/ziele.js';
import { MOEBEL, STUHL_STUFEN, BUEHNE, TON, TONRACK } from '../inhalte/moebel.js';
import { AUTOMATEN } from '../inhalte/automaten.js';
import { istAutomat, lagerVon, automatInfo } from './automaten.js';
import { EINKAUF, MAX_SCHICHTEN, SCHICHT_ENDE, SITZEN, SANDWICH, LADEN_MINUTEN, PREIS_TASSE } from '../inhalte/kirchkaffee.js';
import { SLOTS, TEMPI } from '../inhalte/zeit.js';
import { lagerZeitenVon, lagerZeitHinzufuegen, lagerZeitEntfernen, lagerUmstellen } from './lager.js';
import { dienstAnlegen, dienstAufraeumen, stelleSetzen, dienstplanInfo, dienstPosition, kaffeeGeplant, schichtenBelegt, schichtenMax, dienstMerken, dienstVergessen, darfLeiten, raumKennungenUmziehen } from './dienst.js';
import { imDurchgang } from './durchgang.js';
import { schulungStarten, schulungAbbrechen, schulungenInfo } from './schulungen.js';
const forschungName = id => (FORSCHUNGEN.find(f => f.id === id) || {}).name || null;

export const FELD = { LEER, WAND, TUER, FENSTER };   // Inhalt eines Kästchens auf der Karte
export const SPEICHER_VERSION = 3;          // Spielstand-Format (3 = Echtzeit, 2 = Runden aus 0.1.1)

// ---- Spielstand anlegen ----
export function spielAnlegen(z, zufall = Math.random) {
  personenAnlegen(z); moebelAnlegen(z); finanzenAnlegen(z); besucherAnlegen(z, zufall); zeitAnlegen(z);
  ortAnlegen(z); seelsorgeAnlegen(z); ablaufAnlegen(z); einzugsgebietAnlegen(z); kaffeeAnlegen(z); festeAnlegen(z); dauerspenderAnlegen(z); mitgliederAnlegen(z); beduerfnisseAnlegen(z); forschungAnlegen(z);
  jugendAnlegen(z);   // alte Spielstände: 20 % der Besucher und Passanten werden Jugendliche
  baukostenAnlegen(z);
  tuerkostenAnlegen(z);   // Türpreis (26.11.): schon gebaute Türen bleiben kostenlos
  skillsAnlegen(z);   // Skill-Fächer der Mitarbeiter (26.11.); zieht alte Spielstände um
  evangelisationAnlegen(z);   // Evangelisation vor dem Laden (26.11.)
  abrissAnlegen(z);   // Abriss-Wert (27.11.): schon Gebautes zählt wie heute gebaut
  bueroAnlegen(z);   // Büro und Orga-Tokens (27.11.)
  wochenberichtAnlegen(z);   // Wochenzusammenfassung (27.11.): erstes „Foto“ der Gemeinde (nach Dauerspendern und Mitgliedern)
  jugendpastorAnlegen(z);   // Jugendpastor (27.11.): kommt am Montag 8:00 der 3. Woche
  buehneAnlegen(z);   // Bühne im Gottesdienstraum (27.11.)
  zieleAnlegen(z);   // Etappenziele (0.1.25)
  einfuehrungAnlegen(z);   // Einführung „Erste Schritte“ (0.1.33): alte Spielstände mit Gottesdienst starten ohne Liste
  dienstAnlegen(z);   // Dienstplan der Ehrenamtlichen (27.11.): Schichtbetrieb für neue und alte Spielstände
  return z;
}
// Alte Spielstände (vor den Baukosten, 25.11.): einmalig der Startgeld-Ausgleich; ihre schon gebauten Wände bleiben kostenlos
// (sie werden in z.gratisWaende gemerkt – beim Abriss gibt es für sie kein Geld zurück).
function baukostenAnlegen(z) {
  if (z.baukosten) return;
  z.gratisWaende = [];
  z.zellen.forEach((t, i) => { if (istWandStueck(t)) z.gratisWaende.push(i); });
  buchen(z, 'einnahmen', 'ausgleich', STARTGELD_AUSGLEICH, { was: 'ausgleich' });
  z.baukosten = true;
}
// Spielstände vor dem Türpreis (26.11.): Türen, die schon stehen, haben nichts gekostet – sie werden in z.gratisTueren gemerkt,
// damit es für sie beim Abriss oder beim Zurückmachen zur Wand keinen Türpreis „zurück“ gibt.
function tuerkostenAnlegen(z) {
  if (z.tuerkosten) return;
  z.gratisTueren = [];
  z.zellen.forEach((t, i) => { if (t === TUER) z.gratisTueren.push(i); });
  z.tuerkosten = true;
}
// Neues Spiel: Pastor (aus der Inhaltsdatei) und die Start-Ehrenamtlichen (z. B. Frau des Pastors); sie stehen am Tor.
// start: true – gehört von Anfang an dazu, zählt nicht zum Einzugsgebiet.
export function neuesSpiel(zufall = Math.random) {
  const z = spielAnlegen(neuerZustand(), zufall);
  for (const d of START_EHRENAMTLICHE) personHinzufuegen(z, { ...d, start: true });
  skillsAnlegen(z);   // 0.1.30: auch die Start-Ehrenamtlichen bekommen gleich ihr Skill-Fach (vorher erst beim ersten Laden)
  return z;
}

// Spielstand aus 0.1.1 (Runden) übernehmen: Gebäude, Möbel, Mitarbeiter und Geld bleiben,
// Besucher und Zeit fangen neu an.
export function ausRundenSpielstand(alt) {
  const z = neuerZustand();
  delete z.baukosten;   // ganz alter Spielstand: bekommt den Startgeld-Ausgleich
  delete z.tuerkosten;  // … und seine Türen bleiben kostenlos
  for (const k of ['zellen', 'raumTyp', 'veranstaltung', 'moebel', 'personen', 'konto', 'naechsteId']) if (k in alt) z[k] = alt[k];
  return spielAnlegen(z);
}
// Gespeicherten Text in einen Spielstand verwandeln (null = nichts Brauchbares)
export function spielstandLesen(text) {
  try {
    const roh = JSON.parse(text);
    if (!roh || typeof roh !== 'object') return null;
    // Sicherheit (0.1.29): erst säubern (keine HTML-Zeichen, keine gefährlichen Schlüssel), dann Grundwerte prüfen (sicherheit.js)
    const d = { version: roh.version, zustand: spielstandSaeubern(roh.zustand) };
    if (!d.zustand || !Array.isArray(d.zustand.zellen)) return null;
    // Prüfung 01.12.: unstimmige Größe (z. B. von Hand veränderter Spielstand) würde die Uhr endlos laufen lassen und den Tab einfrieren
    if (d.version === SPEICHER_VERSION && !spielstandGueltig(d.zustand)) return null;
    if (d.version === SPEICHER_VERSION) return spielAnlegen(d.zustand);
    if (d.version === 2) {   // 14.12.2026: auch alte Spielstände nach dem Umbau prüfen (vorher ungeprüft, z. B. 3 Zellen auf 64 × 42)
      const z = ausRundenSpielstand(d.zustand);
      return z && spielstandGueltig(z) ? z : null;
    }
  } catch (e) {}
  return null;
}

// Räume erkennen und prüfen (Funktion, Probleme)
// Kurzinfo zu einem gespeicherten Spielstand (0.1.42, Speicherplätze im Hauptmenü) – nur lesen, ohne das Spiel zu starten.
// → { woche, datum, konto, menschen, gottesdienste } oder null, wenn der Text kein lesbarer Spielstand ist.
export function spielstandInfo(text) {
  const z = text ? spielstandLesen(text) : null;
  if (!z) return null;
  const zp = zeitpunkt(z.minuten);
  return { woche: zp.woche + 1, datum: tagAnzeige(Math.floor(z.minuten / TAG_MIN)).datum, konto: Math.round(z.konto || 0),
    menschen: (z.besucher || []).length, ehrenamt: (z.personen || []).filter(p => (daten(p) || {}).art === 'ehrenamt').length };
}

export function raeumeAuswerten(z) {
  const { raeume: liste, gruppe } = erkenneRaeume(z);
  for (const r of liste) { r.typ = raumTypVon(z, r); r.probleme = pruefeRaum(z, r, r.typ); }
  return { liste, gruppe };
}

const artName = id => (VERANSTALTUNGEN.find(v => v.id === id) || {}).name || null;
// Was gerade läuft bzw. was für die Veranstaltungen fehlt (als Code; den Text macht die Oberfläche)
// fehlt: 'raum' | 'veranstaltung' | 'leitung' | 'gitarre' | 'gitarrist' | 'gesperrt' (Kanzel/Altar für Veranstaltung 2)
export function spielStatus(z, raeume) {
  const L = z.laeufe || [];
  const aktiv = L.filter(l => l.phase !== 'ende').sort((a, b) => a.beginn - b.beginn)[0];
  if (aktiv) return { phase: aktiv.phase, platz: aktiv.platz, art: aktiv.art, artName: artName(aktiv.art), heim: aktiv.gaeste && aktiv.phase !== 'anreise' ? aktiv.gaeste.filter(g => !g.sitz).length : 0 };
  // Kirchkaffee hat in einer eigenen Schicht geöffnet
  if (kirchkaffeeZustand(z, raeume).some(k => k.stationen.length && offenBei(z, k.raum))) return { phase: 'kaffeeOffen' };
  const zuletzt = L.filter(l => l.phase === 'ende').sort((a, b) => b.ende - a.ende)[0];
  if (zuletzt && zuletzt.ausgefallen) {
    const f = zuletzt.wegenFest && festAusSchluessel(zuletzt.wegenFest);   // fällt wegen eines Sonderevents aus
    return { phase: 'ausgefallen', grund: zuletzt.grund, platz: zuletzt.platz, fest: f ? f.fest.name : null, art: zuletzt.art, artName: artName(zuletzt.art) };
  }
  if (zuletzt && z.letzterGottesdienst && z.letzterGottesdienst.heim) return { phase: 'vorbei', heim: z.letzterGottesdienst.heim };
  const gd = gottesdienstRaeume(z, raeume).filter(b => b.typ.id === 'gottesdienst');
  if (!gd.length) return { fehlt: 'raum' };
  const mit = gd.flatMap(b => b.programm).filter(p => p.art);
  if (!mit.length) return { fehlt: 'veranstaltung' };
  if (!mit.some(p => p.bereit)) return { fehlt: mit[0].fehlt, platz: mit[0].platz };
  const gesperrt = mit.find(p => p.fehlt === 'gesperrt');
  if (gesperrt) return { fehlt: 'gesperrt', platz: gesperrt.platz };
  return {};
}

// Bedürfnisse eines Besuchers beim aktuellen Termin: true = erfüllt, false = nicht erfüllt, null = offen.
// Kaffee: ob jemand Kaffee will, entscheidet sich nach dem Gottesdienst (Chance = Kaffee-Wert); vorher offen.
export function beduerfnisse(z, b) {
  const L = laufVon(z, b.id), g = L ? L.gaeste.find(x => x.id === b.id) : null;
  let sitzplatz = null, kaffee = null, gottesdienst = null;
  if (g) {
    sitzplatz = !!g.sitz;
    gottesdienst = L.ausgefallen || !g.sitz ? false : L.phase !== 'anreise' ? true : null;
    if (g.kaffee) kaffee = g.kaffee.ergebnis ? g.kaffee.ergebnis === 'ja' : null;
    else if (g.sitz && !L.ausgefallen && (L.phase === 'anreise' || L.phase === 'gottesdienst')) kaffee = null;
    else kaffee = 'keinWunsch';
  }
  return { sitzplatz, kaffee, gottesdienst };
}

// Status einer Person für Liste und Kärtchen
function statusVon(z, b) {
  if (z.ort.leute.includes(b)) return b.neugierig ? 'neugierig' : 'passant';
  return b.stamm || b.besuche >= STAMMGAST_AB_BESUCHEN ? 'stammgast' : 'besucher';
}

// Neueste Meldung: jemand neugierig am Tor, zu wenig Geld für den Kaffee-Einkauf, Konfirmand/Konfirmation
// Alle Einblendungen, die gerade aktuell sind (0.1.41, Benachrichtigungs-Stapel), älteste zuerst: { code, name, ware?, zeit }
function alleMeldungen(z) {
  const o = ortMeldung(z), oz = z.ort && z.ort.meldung ? z.ort.meldung.zeit : -Infinity;
  return [o && { ...o, zeit: oz }, kaffeeMeldung(z), konfiMeldung(z), dauerspenderMeldung(z), bueroMeldung(z), zielMeldung(z)]
    .filter(Boolean).sort((a, b) => a.zeit - b.zeit)
    .map(x => { const m = { code: x.code, name: x.name, zeit: x.zeit }; if (x.ware) m.ware = x.ware; return m; });   // ware: Automat, der nicht aufgefüllt werden konnte (26.11.)
}
function neuesteMeldung(z) {
  const liste = alleMeldungen(z), m = liste[liste.length - 1];
  if (!m) return null;
  const r = { code: m.code, name: m.name };
  if (m.ware) r.ware = m.ware;
  return r;
}

// Offene Seelsorge-Anfrage, dazu der Status der fragenden Person (Passant, Stammgast …)
function seelsorgeLage(z, raeume) {
  const a = anfrageInfo(z, wohnungBoni(z, raeume, anfrageSeelsorger(z))), p = a && mensch(z, a.id);
  return a && p ? { ...a, status: statusVon(z, p) } : a;
}

// ---- Das Spiel als Ganzes: Befehle und Abfragen ----
export function spielStarten(gespeichert = null, zufall = Math.random) {
  let z = (gespeichert && spielstandLesen(gespeichert)) || neuesSpiel(zufall);
  let raeume = raeumeAuswerten(z), bauModus = false;
  lagerUmstellen(z, raeume);   // alte Spielstände (27.11.): bisherige Logistik-Einteilungen werden zu Logistik-Zeiten der Lager
  const wegSpeicher = new Map(), verlauf = [];
  let bauZaehler = 0, bauGeld = 0;   // Ton (0.1.43): zählt erfolgreiche Bau-Schritte, damit die Oberfläche das passende Geräusch spielt
  const kopie = x => JSON.parse(JSON.stringify(x));
  const raumNr = (x, y) => (x >= 0 && y >= 0 && x < z.w && y < z.h ? raeume.gruppe[idx(z, x, y)] : -1);
  const personAuf = (x, y) => z.personen.some(p => p.x === x && p.y === y);
  // Ab welcher Bekanntheit ein Möbel kaufbar ist (Parkplatz aus einzugsgebiet.js, Außendeko aus moebel.js), sonst null
  const abBekanntheit = typ => typ.id === 'parkplatz' ? PARKPLATZ.abBekanntheit : typ.abBekanntheit || null;
  // Vor dem Tor (unterste Reihe des Grundstücks im Tor) darf nichts stehen, um das man herumlaufen müsste – sonst kommt niemand herein
  const vorDemTor = (x, y) => y === GRUNDSTUECK.y + GRUNDSTUECK.h - 1 && x >= GRUNDSTUECK.tor.x && x < GRUNDSTUECK.tor.x + GRUNDSTUECK.tor.breite;
  // Prüfung 01.12.: Auch eine Wand darf das Tor nicht zubauen (sonst kommt niemand mehr aufs Grundstück) – Kästchen der Wand, die im Tor lägen
  const torKonflikte = (x0, y0, x1, y1) => {
    const [ax, bx] = [Math.min(x0, x1), Math.max(x0, x1)], [ay, by] = [Math.min(y0, y1), Math.max(y0, y1)], k = [];
    for (let x = ax; x <= bx; x++) for (const y of [ay, by]) if (vorDemTor(x, y) && !k.some(c => c.x === x && c.y === y)) k.push({ x, y });
    for (let y = ay + 1; y < by; y++) for (const x of [ax, bx]) if (vorDemTor(x, y)) k.push({ x, y });
    return k;
  };

  // Darf ein Möbel dieser Art hier stehen (ohne Geld)? → null oder Code wie in moebelKaufen. Gilt für Kauf UND Vorschau
  // (14.12.2026: vorher prüfte die Vorschau weniger – sie zeigte z. B. eine Kanzel vor dem Tor grün, der Kauf lehnte ab).
  function stellFehler(typ, f, x, y) {
    if (f.some(c => moebelAuf(z, c.x, c.y))) return 'belegt';
    if (typ.aussen && f.some(c => raumNr(c.x, c.y) >= 0)) return 'innen';
    if (abBekanntheit(typ) && z.bekanntheit < abBekanntheit(typ)) return 'bekanntheit';
    if (typ.forschung && !istErforscht(z, typ.forschung)) return 'forschung';   // Sandwichmaker, Tontechnikrack (27.11.)
    if (istHindernis(typ.id) && f.some(c => vorDemTor(c.x, c.y))) return 'tor';   // Prüfung 01.12.: gilt für alle Hindernisse, nicht nur Außendeko
    if (grenzeErreicht(z, raeume.liste[raumNr(x, y)], typ.id)) return 'grenze';
    return null;
  }
  // Blickrichtung für einen Stuhl ohne eigene Angabe: zur nächsten Kanzel bzw. zum nächsten Altar im selben Raum, sonst nach oben
  function blickAuto(x, y) {
    const nr = raumNr(x, y); let best = null, bd = Infinity;
    if (nr >= 0) for (const o of z.moebel) if ((o.art === 'kanzel' || o.art === 'altar') && raumNr(o.x, o.y) === nr) { const d = Math.abs(o.x - x) + Math.abs(o.y - y); if (d < bd) { bd = d; best = o; } }
    if (!best) return 2;
    const dx = best.x - x, dy = best.y - y;
    return Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 2 : 0) : (dx > 0 ? 1 : 3);
  }

  // Bauen mit Rückgängig. Gemerkt wird nur das Gebaute (Wände, Räume, Möbel, wo Mitarbeiter stehen) und das Geld dafür –
  // die Zeit, die Besucher und das Kaffeegeld laufen beim Rückgängigmachen nicht zurück.
  const BAU = ['zellen', 'raumTyp', 'veranstaltung', 'moebel', 'personen', 'kaffeeZeiten', 'gratisWaende', 'gratisTueren', 'bauzeit', 'zusatzzeit', 'lagerZeiten', 'buehne'];
  function aendern(fn) {
    const vorher = JSON.stringify(BAU.map(k => z[k])), kontoVor = z.konto;
    // 14.12.2026: auch den Dienstplan merken – sonst bleibt z. B. nach „Gitarre abreißen → Rückgängig“ die Musik-Stelle leer
    // (dienstAufraeumen hatte den Eintrag beim Abriss entfernt). Nur der Plan, nicht die Wege der Mitarbeiter.
    const dienstVor = JSON.stringify(z.dienst && z.dienst.plan || null);
    const alteBuchungen = new Set(z.wochenbuch ? z.wochenbuch.buchungen : []);
    const alteRaeume = raeume.liste;
    const ergebnis = fn();
    raumKennungenUmziehen(z, raeumeUmziehen(z, alteRaeume));   // geteilte/verschobene Räume (14.12.2026)
    moebelPruefen(z); buehnePruefen(z, raeumeAuswerten(z)); personenPruefen(z);
    // Gemerkt werden auch die Buchungen dieses Schritts, damit „Rückgängig“ sie wieder herausnimmt (finanzen.js → stornieren)
    const buchungen = (z.wochenbuch ? z.wochenbuch.buchungen : []).filter(b => !alteBuchungen.has(b));
    // Prüfung 01.12.: Hat der Befehl nichts verändert (z. B. Antwort 'platz'), gibt es keinen leeren Rückgängig-Schritt
    if (!buchungen.length && z.konto === kontoVor && JSON.stringify(BAU.map(k => z[k])) === vorher) { raeume = raeumeAuswerten(z); return ergebnis; }
    verlauf.push({ bau: vorher, dienst: dienstVor, geld: z.konto - kontoVor, buchungen, woche: z.buchWoche });
    bauZaehler++; bauGeld = z.konto - kontoVor;
    if (verlauf.length > 60) verlauf.shift();
    raeume = raeumeAuswerten(z);
    dienstAufraeumen(z, raeume);   // Prüfung 01.12.: Termine können sich geändert haben – Dienstplan bereinigen
    return ergebnis;
  }

  function flaecheBauen(art, x0, y0, x1, y1) {
    const typ = MOEBEL.find(m => m.id === art);
    const [ax, bx] = [Math.min(x0, x1), Math.max(x0, x1)], [ay, by] = [Math.min(y0, y1), Math.max(y0, y1)];
    let gebaut = 0, geld = false;
    aendern(() => {
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
        if (moebelAuf(z, x, y) || raumNr(x, y) >= 0) continue;
        if (!kannBezahlen(z, typ.kosten)) { geld = true; continue; }
        if (kaufen(z, art, x, y) === 'ok') gebaut++;
      }
    });
    return { gebaut, ergebnis: geld ? 'geld' : gebaut ? 'ok' : 'platz' };
  }

  // Raum-Namen für Kalender und Wochenzusammenfassung: gibt es einen Raumtyp mehrmals, bekommt er eine Nummer („Gemeindesaal 2“).
  // raumAus: Raum zu einem gespeicherten Raum-Schlüssel (Berichte merken sich den Raum so).
  function raumNamen() {
    const schluessel = raumSchluessel, nr = new Map(), zaehler = {};
    for (const r of raeume.liste.filter(r => r.typ)) { zaehler[r.typ.id] = (zaehler[r.typ.id] || 0) + 1; nr.set(schluessel(r), zaehler[r.typ.id]); }
    const raumName = r => r && r.typ ? { name: r.typ.name, nummer: zaehler[r.typ.id] > 1 ? nr.get(schluessel(r)) : null } : { name: null, nummer: null };
    const raumAus = k => { const i = raeume.gruppe[k]; return i === undefined || i < 0 ? null : raeume.liste[i] || null; };
    return { raumName, raumAus };
  }
  const festNameVon = k => k ? (festAusSchluessel(k) || { fest: {} }).fest.name || null : null;

  const spiel = {
    // ---------- Befehle ----------
    // Tick-System: echte Sekunden seit dem letzten Bild → Spielzeit rückt vor. Im Editor und bei Pause steht die Zeit.
    tick(sekunden) {
      if (z.tempo <= 0 || bauModus || zeitSteht(z) || festAnfrageOffen(z)) return false;   // offene Seelsorge-Anfrage / Fest-Menü / Zeitung / Wochenzusammenfassung: Zeit steht (ablauf.js)
      const vorher = z.personen.length;
      zeitVorruecken(z, raeume, spielMinuten(Math.min(0.25, sekunden), z.tempo), zufall);
      if (z.personen.length !== vorher) raeume = raeumeAuswerten(z);   // neue Ehrenamtliche / Jugendpastor
      if (!z.laeufe.length) wegSpeicher.clear();
      return true;
    },
    // Zeitungsartikel vor dem ersten Gottesdienst weggeklickt: die Zeit läuft weiter
    zeitungWeiter() { return zeitungSchliessen(z); },
    // Wochenzusammenfassung (27.11.) geschlossen: die Zeit läuft weiter
    wochenberichtWeiter() { return wochenberichtSchliessen(z); },
    // Pop-up „Jugendpastor ist da“ (27.11.) geschlossen: die Zeit läuft weiter
    jugendpastorWeiter() { return jugendpastorSchliessen(z); },
    tempoSetzen(t) { if (TEMPI.includes(t)) z.tempo = t; },
    // Entscheidung 0.1.28 (Prüfbericht 2.2, von Claude festgelegt): Beim Verlassen des Bau-Modus wird „Rückgängig“ geleert –
    // sonst bekäme man nach Wochen per Rückgängig den vollen Preis zurück und könnte die Abriss-Regel umgehen.
    // 14.12.2026: auch beim Betreten – sonst ließen sich Schritte aus dem Spiel (Kaffeemaschine verbessern, Öffnungszeiten …)
    // Wochen später im Bau-Modus zum vollen Preis rückgängig machen.
    bauModus(an) { if (!!an !== bauModus) verlauf.length = 0; bauModus = !!an; },
    zuruecksetzen() { z = neuesSpiel(zufall); raeume = raeumeAuswerten(z); verlauf.length = 0; wegSpeicher.clear(); },

    // Bauen: Wand-Rechteck (rückt an bestehende Wände heran) → 'ok' | 'konflikt' (Möbel im Weg) | 'geld' (Baukosten nicht bezahlbar)
    // Jedes neue Wandstück kostet BAUKOSTEN.wand (25.11.); schon stehende Wände kosten nichts.
    wandBauen(x0, y0, x1, y1) {
      [x0, y0, x1, y1] = wandAnpassen(z, x0, y0, x1, y1);
      if (wandKonflikte(z, x0, y0, x1, y1).length || torKonflikte(x0, y0, x1, y1).length) return 'konflikt';
      const stuecke = neueWandStuecke(z, x0, y0, x1, y1), kosten = stuecke * BAUKOSTEN.wand;
      if (!kannBezahlen(z, kosten)) return 'geld';
      aendern(() => {
        const vor = z.zellen.slice();
        wandRechteck(z, x0, y0, x1, y1);   // Prüfung 01.12.: das Rechteck ist oben schon angepasst und geprüft – nicht ein zweites Mal anpassen
        z.zellen.forEach((t, i) => { if (istWandStueck(t) && !istWandStueck(vor[i])) z.bauzeit[i] = z.minuten; });   // Bauzeit für den Abriss-Wert
        if (kosten) buchen(z, 'ausgaben', 'bau', kosten, { was: 'wand', stuecke });
      });
      return 'ok';
    },
    // Abriss (27.11.): Für Möbel und Wände (inkl. Türen und Fenster) gibt es den Abriss-Wert zurück – anfangs die Hälfte,
    // jede volle Woche seit dem Bauen weniger (abriss.js). Nichts gibt es für Wände, die in alten Spielständen nichts gekostet haben.
    abreissen(x0, y0, x1, y1) {
      aendern(() => {
        const weg = abriss(z, x0, y0, x1, y1);
        let betrag = 0;
        for (const i of weg.wandBei) betrag += abrissWert(z, BAUKOSTEN.wand, z.bauzeit[i]);
        for (const i of weg.fensterBei) betrag += abrissWert(z, BAUKOSTEN.fenster, z.zusatzzeit[i]);
        for (const i of weg.tuerBei) betrag += abrissWert(z, BAUKOSTEN.tuer, z.zusatzzeit[i]);
        betrag = Math.round(betrag * 100) / 100;
        for (const i of [...weg.wandBei, ...weg.fensterBei, ...weg.tuerBei]) { delete z.bauzeit[i]; delete z.zusatzzeit[i]; }
        if (betrag) buchen(z, 'einnahmen', 'rueckerstattung', betrag, { was: 'abriss', stuecke: weg.waende, fenster: weg.fenster, tueren: weg.tueren });
        moebelAbreissen(z, x0, y0, x1, y1);
        buehneAbreissen(z, x0, y0, x1, y1);   // Bühne (27.11.): Abriss-Wert wie bei Möbeln
      });
    },
    // Tür (26.11.): auf eine Wand setzen (kostet BAUKOSTEN.tuer) oder wieder zur Wand machen (Geld zurück,
    // außer bei Türen aus Spielständen vor dem Türpreis) → 'ok' | 'geld' | 'keine' (keine Wand bzw. Tür an der Stelle, z. B. ein Fenster)
    tuerUmschalten(x, y) {
      if (x < 0 || y < 0 || x >= z.w || y >= z.h) return 'keine';
      const i = idx(z, x, y), t = z.zellen[i];
      if (t !== WAND && t !== TUER) return 'keine';
      if (t === WAND && !kannBezahlen(z, BAUKOSTEN.tuer)) return 'geld';
      const e = aendern(() => {
        const r = tuerSchalten(z, x, y);
        if (r === 'gesetzt') { buchen(z, 'ausgaben', 'bau', BAUKOSTEN.tuer, { was: 'tuer' }); z.zusatzzeit[i] = z.minuten; }
        if (r === 'entfernt') {
          const gratis = z.gratisTueren ? z.gratisTueren.indexOf(i) : -1;
          if (gratis >= 0) z.gratisTueren.splice(gratis, 1);
          else { const wert = abrissWert(z, BAUKOSTEN.tuer, z.zusatzzeit[i]); if (wert) buchen(z, 'einnahmen', 'rueckerstattung', wert, { was: 'tuer' }); }
          delete z.zusatzzeit[i];
        }
        return r;
      });
      return e ? 'ok' : 'keine';
    },
    // Fenster (25.11.): auf eine Wand setzen (kostet BAUKOSTEN.fenster) oder wieder zur Wand machen (Geld zurück)
    // → 'ok' | 'geld' | 'keine' (keine Wand bzw. kein Fenster an der Stelle, z. B. eine Tür)
    fensterUmschalten(x, y) {
      if (x < 0 || y < 0 || x >= z.w || y >= z.h) return 'keine';
      const i = idx(z, x, y), t = z.zellen[i];
      if (t !== WAND && t !== FENSTER) return 'keine';
      if (t === WAND && !kannBezahlen(z, BAUKOSTEN.fenster)) return 'geld';
      const e = aendern(() => {
        const r = fensterSchalten(z, x, y);
        if (r === 'gesetzt') { buchen(z, 'ausgaben', 'bau', BAUKOSTEN.fenster, { was: 'fenster' }); z.zusatzzeit[i] = z.minuten; }
        if (r === 'entfernt') {
          const wert = abrissWert(z, BAUKOSTEN.fenster, z.zusatzzeit[i]);
          if (wert) buchen(z, 'einnahmen', 'rueckerstattung', wert, { was: 'fenster' });
          delete z.zusatzzeit[i];
        }
        return r;
      });
      return e ? 'ok' : 'keine';
    },
    // → 'ok' | 'geld' | 'platz' | 'belegt' | 'grenze' (z. B. schon eine Kanzel im Raum)
    //   | 'innen' (Straße/Parkplatz/Außendeko nur draußen) | 'bekanntheit' (Parkplatz, Laterne … erst ab Bekanntheit …)
    //   | 'tor' (Außendeko, um die man herumlaufen muss, nicht direkt im Tor)
    // dreh: Parkplatz längs statt quer · blick: Stuhl schaut 0 nach unten, 1 rechts, 2 oben, 3 links (ohne Angabe: zu Kanzel/Altar)
    moebelKaufen(art, x, y, dreh = false, blick = null) {
      const typ = MOEBEL.find(m => m.id === art);
      if (!typ) return 'platz';
      const f = felderVon(art, x, y, dreh), fehler = stellFehler(typ, f, x, y);
      if (fehler) return fehler;
      if (!kannBezahlen(z, typ.kosten)) return 'geld';
      const b = art === 'stuhl' ? (istBlick(blick) ? blick : blickAuto(x, y)) : null;
      return aendern(() => kaufen(z, art, x, y, istHindernis(art) ? personAuf : () => false, dreh, b));   // auf Straße/Parkplatz/Weg darf jemand stehen
    },
    // Stuhl eine Vierteldrehung im Uhrzeigersinn weiterdrehen → 'ok' | 'keine'
    stuhlDrehen(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art !== 'stuhl') return 'keine';
      const alt = istBlick(m.blick) ? m.blick : blickAuto(m.x, m.y);
      return aendern(() => { m.blick = [3, 0, 1, 2][alt]; return 'ok'; });   // oben → rechts → unten → links → oben (im Uhrzeigersinn)
    },
    // Alle Stühle im Raum so ausrichten wie diesen → Anzahl gedrehter Stühle (0 = nichts zu tun)
    stuehleAusrichten(x, y) {
      const m = moebelAuf(z, x, y), r = raeume.liste[raumNr(x, y)];
      if (!m || m.art !== 'stuhl' || !r) return 0;
      const b = istBlick(m.blick) ? m.blick : blickAuto(m.x, m.y), andere = moebelImRaum(z, r, 'stuhl').filter(s => s.blick !== b);
      if (!andere.length) return 0;
      aendern(() => { for (const s of andere) s.blick = b; if (!istBlick(m.blick)) m.blick = b; });
      return andere.length;
    },
    // Straße oder Weg als Rechteck ziehen: jedes freie Kästchen draußen bekommt ein Stück, solange das Geld reicht.
    // → { gebaut, ergebnis: 'ok' | 'geld' (nicht alles bezahlbar) | 'platz' (nichts frei) }
    strasseBauen(x0, y0, x1, y1) { return flaecheBauen('strasse', x0, y0, x1, y1); },
    wegBauen(x0, y0, x1, y1) { return flaecheBauen('weg', x0, y0, x1, y1); },
    // Bühne (27.11.): Fläche aufziehen, nur im Gottesdienstraum, BUEHNE.kosten je neue Kachel
    // → { gebaut, ergebnis: 'ok' | 'geld' (nicht alles bezahlbar) | 'raum' (nicht im Gottesdienstraum) | 'platz' (schon Bühne) }
    buehneBauen(x0, y0, x1, y1) {
      return aendern(() => buehneBauen(z, raeume, x0, y0, x1, y1));   // nichts gebaut: aendern merkt sich keinen leeren Schritt
    },
    // Bushaltestelle kaufen bzw. ausbauen → 'ok' | 'max' | 'bekanntheit' | 'geld'
    busAusbauen() { return busAusbauen(z); },
    // Überregionale Werbekampagne → 'ok' | 'gekauft' | 'bekanntheit' | 'geld'
    werbekampagneKaufen() { return werbekampagneKaufen(z); },
    // Gemeindemitglieder (27.11.): monatlichen Beitrag festlegen (0–50 € in 5-€-Schritten) → 'ok' | 'ungueltig'
    mitgliedsbeitragSetzen(betrag) { return beitragSetzen(z, betrag); },
    personVersetzen(id, x, y) {
      const p = z.personen.find(q => q.id === id);
      if (!p || (p.x === x && p.y === y)) return false;
      // Schichtbetrieb (27.11.): Ehren- und Hauptamtliche werden im Menü „Mitarbeiter“ eingeteilt, nicht in Räume gezogen
      if (z.schichtbetrieb && daten(p) && (daten(p).art === 'ehrenamt' || daten(p).art === 'hauptamt')) return false;
      // Wer gerade zur Evangelisation oder für das Kirchkaffee unterwegs ist, bricht das sofort ab (27.11.) –
      // sonst würde er bis zur nächsten Kontrolle noch am alten Ort gezeichnet.
      return aendern(() => {
        const ok = versetzen(z, p, x, y);
        if (ok) { evangelisationVersetzt(z, p); kaffeeVersetzt(z, p.id); }
        return ok;
      });
    },
    // Dienstplan (27.11.): Ehrenamtlichen auf eine Stelle setzen (personId = null: Stelle frei machen)
    // → 'ok' | 'keine' | 'person' | 'doppelt' | 'voll' | 'zeit' (siehe stelleSetzen in dienst.js)
    stelleSetzen(key, stelleId, personId) { return stelleSetzen(z, raeume, key, stelleId, personId || null); },
    raumTypSetzen(nr, typId) { const r = raeume.liste[nr]; if (r) aendern(() => typZuweisen(z, r, typId || null)); },
    // Art einer Veranstaltung (platz 0 = Veranstaltung 1) → 'ok' | 'gesperrt' (Platz noch nicht frei) | 'keine'
    veranstaltungSetzen(nr, platz, id) {
      const r = raeume.liste[nr];
      if (!r || !moeglicheVeranstaltungen(r.typ).length || !plaetzeVon(r.typ)[platz]) return 'keine';
      if (id && !moeglicheVeranstaltungen(r.typ).some(v => v.id === id)) return 'keine';
      const e = programmVon(z, r)[platz];
      if (!e.art && id && platzSperre(z, r, platz)) return 'gesperrt';
      aendern(() => veranstaltungEinstellen(z, r, id || null, platz));
      return 'ok';
    },
    // Zeit einer Veranstaltung → 'ok' | 'belegt' (im Raum ist dann schon eine) | 'zeit' | 'keine'
    terminSetzen(nr, platz, tag, slot) {
      const r = raeume.liste[nr];
      if (!r || !moeglicheVeranstaltungen(r.typ).length || !plaetzeVon(r.typ)[platz]) return 'keine';
      let e = 'zeit';
      aendern(() => { e = terminEinstellen(z, r, platz, tag, slot); });
      return e;
    },
    // → 'ok' | 'voll' | 'geld' | 'keine'
    // Stuhl verbessern (eine Stufe höher) → 'ok' | 'max' | 'geld' | 'keine'
    stuhlVerbessern(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art !== 'stuhl') return 'keine';
      const n = naechsteStufe(m);
      if (!n) return 'max';
      if (!kannBezahlen(z, n.upgrade)) return 'geld';
      return aendern(() => verbessern(z, m));
    },
    // Alle Stühle im Raum dieses Stuhls je eine Stufe höher → 'ok' | 'max' | 'geld' | 'keine'
    alleStuehleVerbessern(x, y) {
      const m = moebelAuf(z, x, y), r = raeume.liste[raumNr(x, y)];
      if (!m || m.art !== 'stuhl' || !r) return 'keine';
      if (!stuehleImRaum(z, r).length) return 'max';
      if (!kannBezahlen(z, alleVerbessernPreis(z, r))) return 'geld';
      return aendern(() => alleVerbessern(z, r));
    },
    // Plakat an der Pforte aufhängen → 'ok' | 'haengt' (hängt schon) | 'geld'
    plakatKaufen() {
      if (z.plakat) return 'haengt';
      if (!kannBezahlen(z, PLAKAT.preis)) return 'geld';
      z.plakat = { gekauft: z.minuten };
      buchen(z, 'ausgaben', 'plakat', PLAKAT.preis);
      return 'ok';
    },
    // Schaukasten: für eine regelmäßige Veranstaltung werben (raumNummer + platz) oder Aushang abnehmen (raumNummer = null).
    // Kostenlos. → 'ok' | 'keine' (kein Schaukasten oder dort keine Veranstaltung eingestellt)
    aushangSetzen(x, y, nr, platz = 0) {
      const m = moebelAuf(z, x, y);
      if (nr === null) return aushangSetzen(z, m, null);
      const r = raeume.liste[nr];
      if (!r) return 'keine';
      return aushangSetzen(z, m, raumSchluessel(r), platz);
    },
    // Logistik-Zeiten des Lagers (27.11.): hinzufügen → 'ok' | 'belegt' | 'zeit' | 'keine'; entfernen → 'ok' | 'keine'
    lagerZeitHinzufuegen(nr, tag, slot) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'lager') return 'keine';
      let e = 'zeit';
      aendern(() => { e = lagerZeitHinzufuegen(z, r, tag, slot); });
      return e;
    },
    lagerZeitEntfernen(nr, i) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'lager') return 'keine';
      let e = 'keine';
      aendern(() => { e = lagerZeitEntfernen(z, r, i); });
      return e;
    },
    // Öffnungszeiten des Kirchkaffees: hinzufügen → 'ok' | 'voll' | 'belegt' | 'zeit' | 'keine'; entfernen → 'ok' | 'keine'
    schichtHinzufuegen(nr, tag, slot) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'kirchkaffee') return 'keine';
      let e = 'zeit';
      aendern(() => { e = schichtHinzufuegen(z, r, tag, slot); });
      return e;
    },
    schichtEntfernen(nr, i) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'kirchkaffee') return 'keine';
      let e = 'keine';
      aendern(() => { e = schichtEntfernen(z, r, i); });
      return e;
    },
    // Ton (0.1.43): Anzahl erfolgreicher Bau-Schritte seit dem Start und ob der letzte Geld gekostet (bauen) oder gebracht hat (Abriss)
    bauSchritte() { return { anzahl: bauZaehler, geld: bauGeld }; },
    rueckgaengig() {
      const e = verlauf[verlauf.length - 1];
      if (!e) return false;
      // Prüfung 01.12.: Hat der Schritt Geld gebracht (Abriss) und ist das Geld inzwischen ausgegeben, geht Rückgängig nicht – sonst Konto im Minus
      if (e.geld > 0 && z.konto < e.geld) return false;
      verlauf.pop();
      const [zellen, raumTyp, veranstaltung, moebel, personen, kaffeeZeiten, gratisWaende, gratisTueren, bauzeit, zusatzzeit, lagerZeiten, buehne] = JSON.parse(e.bau);
      for (const m of moebel) { const jetzt = moebelAuf(z, m.x, m.y); if (jetzt && jetzt.art === m.art && 'fuellung' in jetzt) m.fuellung = jetzt.fuellung; }
      Object.assign(z, { zellen, raumTyp, veranstaltung, moebel, kaffeeZeiten: kaffeeZeiten || {}, lagerZeiten: lagerZeiten || {} });
      if (gratisWaende) z.gratisWaende = gratisWaende; else delete z.gratisWaende;
      if (gratisTueren) z.gratisTueren = gratisTueren; else delete z.gratisTueren;
      z.bauzeit = bauzeit || {}; z.zusatzzeit = zusatzzeit || {}; z.buehne = buehne || {};
      for (const p of z.personen) { const alt = personen.find(a => a.id === p.id); if (alt && !p.daheim && !alt.daheim) { p.x = alt.x; p.y = alt.y; } }   // daheim (27.11.): bleibt daheim
      stornieren(z, e.buchungen, e.woche);   // Buchungen des Schritts zurücknehmen (dieselbe Woche: ganz weg, sonst Gegenbuchung)
      const plan = e.dienst ? JSON.parse(e.dienst) : null;
      if (plan && z.dienst) z.dienst.plan = plan;   // dienstAufraeumen (gleich unten) entfernt, was danach nicht mehr passt
      personenPruefen(z); raeume = raeumeAuswerten(z); dienstAufraeumen(z, raeume);
      return true;
    },
    // Fest-Menü: Sonderevent planen → 'ok' | 'raum' | 'art' | 'leitung' | 'zeit' | 'vorbei'
    // a: { slot, raumNr, leitung (Person-id), art, ehrenamt: [Person-ids] }. Ehrenamtliche haben noch keine Wirkung.
    festPlanen(schluessel, a = {}) {
      const r = raeume.liste[a.raumNr];
      if (!r || !moeglicheVeranstaltungen(r.typ).length) return 'raum';
      if (!moeglicheVeranstaltungen(r.typ).some(v => v.id === a.art)) return 'art';
      const p = z.personen.find(x => x.id === a.leitung), d = p && daten(p);
      if (!d || d.art !== 'hauptamt' || !darfLeiten(p, a.art)) return 'leitung';   // Jugendpastor: nur seine Veranstaltungsarten
      const ea = (a.ehrenamt || []).filter(id => { const q = z.personen.find(x => x.id === id); return q && daten(q) && daten(q).art === 'ehrenamt'; });
      return festPlanSetzen(z, schluessel, { slot: a.slot, raum: raumSchluessel(r), leitung: p.id, art: a.art, ehrenamt: ea });
    },
    // Fest-Menü „Diesmal nicht“ (oder geplantes Sonderevent absagen) → 'ok'
    festAbsagen(schluessel) { return festAbsagen(z, schluessel); },
    // Forschungsbaum: starten → 'ok' | 'keine' | 'erforscht' | 'laeuft' | 'gesperrt' | 'besetzt' | 'geld' | 'heiligkeit'
    forschungStarten(id) { return forschungStarten(z, id); },
    // Büro (27.11.): Bonus mit Orga-Tokens freischalten → 'ok' | 'keine' | 'aktiv' | 'tokens'
    bonusFreischalten(id) { return bonusFreischalten(z, id); },
    // Laufende Forschung abbrechen (Geld und Heiligkeit sind weg) → 'ok' | 'keine'
    forschungAbbrechen() { return forschungAbbrechen(z); },
    // Schulungen (27.11.): Ehrenamtlichen auf Schulung schicken → 'ok' | 'keine' | Zustand (siehe schulungZustand in schulungen.js)
    schulungStarten(personId, id) { return schulungStarten(z, raeume, personId, id); },
    // Laufende Schulung abbrechen (Geld und Heiligkeit sind weg) → 'ok' | 'keine'
    schulungAbbrechen(personId) { return schulungAbbrechen(z, personId); },
    // Haltungs-Multiplikator (Skill des Hauptamtlichen): nächste Stufe sofort mit Heiligkeit kaufen
    // → 'ok' | 'person' | 'max' | 'erfahrung' | 'heiligkeit'
    multiplikatorKaufen(personId) { return multiplikatorKaufen(z, personId); },
    // Seelsorge-Fenster → 'ok' | 'keine' | 'geld'
    seelsorgeAblehnen() { return seelsorgeAblehnen(z); },
    seelsorgeRat(nr) { return seelsorgeRaten(z, nr, zufall, wohnungBoni(z, raeume, anfrageSeelsorger(z))); },
    seelsorgeSchliessen() { return seelsorgeZu(z); },
    // Test-Werkzeug: beliebig viel Geld aufs Konto (ganze Euro, > 0). Zählt nicht in Finanzen/Prognose. → 'ok' | 'betrag'
    testGeld(betrag) {
      const b = Math.floor(Number(betrag));
      if (!Number.isFinite(b) || b <= 0 || b > 1e9) return 'betrag';
      z.konto += b;
      return 'ok';
    },
    speicherText() { return JSON.stringify({ version: SPEICHER_VERSION, zustand: z }); },

    // ---------- Abfragen ----------
    // Alles, was die 2D-Ansicht zum Zeichnen braucht
    karte() {
      const park = parkplaetzeAuswerten(z, raeume.gruppe);
      // Kirchkaffee unter dem Raumnamen: 'offen' | 'zu' (mit nächster Öffnung) | was fehlt
      const kk = new Map(kirchkaffeeZustand(z, raeume).map(k => {
        // Schichtbetrieb (27.11.): ohne Ehrenamtliche vor Ort ist es zu – „kein Ehrenamtlicher“ nur, wenn niemand eingeteilt ist
        const geplant = z.schichtbetrieb && k.fehlt === 'keinEhrenamt' && k.maschinen.length && kaffeeGeplant(z, raeume, k.raum);
        if (!k.stationen.length && !geplant) return [k.raum, { code: k.fehlt }];
        if (k.stationen.length && offenBei(z, k.raum)) return [k.raum, { code: 'offen' }];
        const n = naechsteKaffeeOeffnung(z, raeume, k.raum), zp = n === null ? null : zeitpunkt(n);
        return [k.raum, { code: 'zu', naechste: zp ? { tag: zp.tag, stunde: zp.stunde, minute: zp.minute } : null }];
      }));
      return {
        w: z.w, h: z.h, zellen: z.zellen.slice(),
        buehne: sichtbareBuehne(z, raeume),   // Bühnenkacheln in Gottesdiensträumen (27.11.)
        raeume: raeume.liste.map(r => {
          const moeglich = moeglicheVeranstaltungen(r.typ).length > 0;
          const namen = moeglich ? programmVon(z, r).map(e => (VERANSTALTUNGEN.find(v => v.id === e.art) || {}).name).filter(Boolean) : [];
          return { nr: r.nr, zellen: r.zellen.slice(), box: { ...r.box }, probleme: [...r.probleme],
            typ: r.typ ? { id: r.typ.id, name: r.typ.name, farbe: r.typ.farbe, minGroesse: [...r.typ.minGroesse] } : null,
            veranstaltungsraum: moeglich, veranstaltung: namen.length ? namen.join(' · ') : null, kirchkaffee: kk.get(r) || null };
        }),
        moebel: z.moebel.map(m => ({ art: m.art, x: m.x, y: m.y, fuellung: m.fuellung,
          anteil: m.art === 'kaffeemaschine' || m.art === 'sandwichmaker' ? (m.fuellung || 0) / fassungVon(m) : istAutomat(m.art) ? (m.fuellung || 0) / lagerVon(m) : null,
          automat: istAutomat(m.art),   // Automaten (26.11.): Füllstand-Streifen wie bei der Kaffeemaschine
          stufe: stufenVon(m.art) ? stufeVon(m).stufe : null,   // Stufe (27.11.: alle verbesserbaren Möbel)
          dreh: !!m.dreh, felder: felder(m),                     // Parkplatz längs/quer (stand bis 04.12. versehentlich im Kommentar oben)
          blick: m.art === 'stuhl' ? (istBlick(m.blick) ? m.blick : blickAuto(m.x, m.y)) : null,   // Stuhl: wohin er schaut (04.12.)
          // Straße/Parkplatz: führt es bis zum Tor? (sonst zählt der Parkplatz nicht)
          angeschlossen: m.art === 'strasse' || m.art === 'parkplatz' ? park.angeschlossen.has(`${m.x},${m.y}`) : null,
          aushang: m.art === 'schaukasten' ? aushangGilt(z, m.aushang) : null })),   // Schaukasten: hängt ein Aushang?
        plakat: !!z.plakat,
        // Für die Darstellung (02.12.): welche Veranstaltung läuft gerade in welchem Raum und wie weit ist sie (0–1)? Reine Auskunft.
        laeufe: (z.laeufe || []).filter(L => L.phase === 'gottesdienst' && !L.ausgefallen).map(L => {
          const i = L.raum === null || L.raum === undefined ? -1 : raeume.gruppe[L.raum], r = i >= 0 ? raeume.liste[i] : null;
          return { raum: r ? r.nr : null, art: L.art, anteil: Math.max(0, Math.min(1, (z.minuten - L.beginn) / dauerVon(L.art))) };
        }),
        evangelisation: { ...EVANGELISATION.feld },   // das Feld „Evangelisation!“ vor dem Laden
        bus: { stufe: z.bus || 0, ...BUSHALTESTELLE_ORT },
        personen: (() => { const mg = musikerGaenge(z, raeume, wegSpeicher); return z.personen.map(p => {
          const d = daten(p); if (!d) return null;
          // Dienstplan (27.11.): auf dem Weg zur Schicht oder nach Hause; wer daheim ist, wird nicht gezeichnet
          const unterwegs = dienstPosition(z, p);
          if (p.daheim) return unterwegs ? { id: p.id, name: d.name, kuerzel: d.kuerzel, art: d.art, x: unterwegs.x, y: unterwegs.y, feldX: null, feldY: null, daheim: true } : null;
          // Im Kirchkaffee beschäftigt → dort; Pastor im Seelsorge-Gespräch → an seinem Platz; sonst ein wenig umherlaufen
          const nr = typeof p.x === 'number' ? raeume.gruppe[idx(z, p.x, p.y)] : -1;
          // Unterwegs zur Evangelisation vor dem Laden → dort
          // Musiker auf dem Weg zum Instrument, dort beim Spielen oder auf dem Rückweg (26.11., musiker.js)
          const pos = unterwegs || kaffeeMitarbeiterPosition(z, p) || evangelisationPosition(z, p) || musikerPosition(mg, p, z.minuten)
            || (hatSkill(p, 'seelsorge') && z.seelsorge && z.seelsorge.gang ? p : umherPosition(z, nr >= 0 ? raeume.liste[nr] : null, p));
          return { id: p.id, name: d.name, kuerzel: d.kuerzel, art: d.art, x: pos.x, y: pos.y, feldX: p.x, feldY: p.y };
        }).filter(Boolean); })(),
        // Gottesdienst-Besucher, Passanten (ohne den, der gerade zum Pastor geht) und wer zur Seelsorge läuft
        // jugend: Jugendliche werden in einem anderen Farbton gezeichnet
        besucher: [...besucherPositionen(z, wegSpeicher), ...passantenPositionen(z).filter(b => b.id !== seelsorgeUnterwegs(z)), ...seelsorgePositionen(z),
          ...kaffeeKundenPositionen(z)].map(b => ({ ...b, jugend: istJugend(mensch(z, b.id)), wc: wcSymbol(z, b.id) })),   // wc: rotes WC-Symbol ab 80 % (27.11.)
        laden: kaffeeLaden(z),     // Kaffeemaschinen, die gerade laden (Fortschritt 0–1)
        zahlen: kaffeeZahlen(z)    // „+1 €“ über Kunden, „−x €“ über dem Ehrenamtlichen nach dem Einkauf (nr: zum Wiedererkennen)
      };
    },
    // Anzeigen oben und in der Seitenleiste
    // Nur die Uhrzeit (Leistung, 0.1.29): das Zeichnen braucht sie in jedem Bild – lage() rechnet viel mehr (Finanz-Vorschau u. a.)
    uhr() { const zp = zeitpunkt(z.minuten); return { stunde: zp.stunde, minute: zp.minute, monat: +sonntagDerWoche(zp.woche).datum.split('.')[1] }; },   // Monat für die Jahreszeit der Grafik
    lage() {
      const zp = zeitpunkt(z.minuten), lg = z.letzterGottesdienst;
      // daheim/schichten (27.11.): im Schichtbetrieb ist ein Ehrenamtlicher ohne Schicht daheim; schichten = belegt/max pro Woche
      const personen = z.personen.map(p => { const d = daten(p), r = eingesetztIn(z, raeume, p); return d && { id: p.id, art: d.art, name: d.name, einsatz: r ? r.typ.name : null,
        daheim: !!p.daheim, schulung: !!p.schulung, schichten: z.schichtbetrieb && (d.art === 'ehrenamt' || d.art === 'hauptamt') ? { belegt: schichtenBelegt(z, raeume, p), max: schichtenMax(p) } : null }; }).filter(Boolean);
      return {
        woche: zp.woche + 1, tag: zp.tag, datum: tagAnzeige(Math.floor(z.minuten / TAG_MIN)).datum, stunde: zp.stunde, minute: zp.minute, tageBisSonntag: tageBisSonntag(z.minuten),
        naechstesEvent: naechstesEvent(z, raeume),   // läuft gerade eins / das nächste mit Minuten bis Beginn / null
        sonntag: sonntagDerWoche(zp.woche), kirchenjahr: kirchenjahrStand(zp.woche),
        tempo: z.tempo, konto: z.konto, bekanntheit: z.bekanntheit, heiligkeit: z.heiligkeit, heiligkeitProBesucher: HEILIGKEIT.proBesucher,
        finanzen: finanzPrognose(z, raeume),
        letzterGottesdienst: lg ? { besucher: lg.besucher, heim: lg.heim, ausgefallen: lg.ausgefallen } : null,
        bekannteBesucher: z.besucher.length,
        verfuegbarkeit: verfuegbarkeit(z, raeume), personen,
        ehrenamtFrei: freieEhrenamtliche(z, raeume),   // Ehrenamtliche, die gerade frei haben (ohne Dienst/Schicht) – live

        schichtbetrieb: !!z.schichtbetrieb,   // 27.11.: Ehrenamtliche über den Dienstplan (Menü „Mitarbeiter“)
        status: spielStatus(z, raeume),
        beschaeftigt: z.laeufe.some(L => L.phase !== 'ende') || anfrageOffen(z) || z.kaffee.kunden.length > 0,
        seelsorge: seelsorgeLage(z, raeume),   // offene Seelsorge-Anfrage mit Status der Person (sonst null)
        festAnfrage: z.feste ? z.feste.anfrage : null,   // Fest-Menü steht an (Schlüssel des Fests; Zeit steht, bis beantwortet)
        zeitung: zeitungOffen(z),   // Zeitungsartikel vor dem ersten Gottesdienst ist offen (Zeit steht, bis weitergeklickt)
        wochenbericht: wochenberichtOffen(z),   // Wochenzusammenfassung ist offen (Zeit steht, bis sie geschlossen wird)
        jugendpastor: jugendpastorOffen(z),   // Pop-up „Jugendpastor ist da“ ist offen (Zeit steht, bis weitergeklickt)
        ziele: { erreicht: Object.keys((z.ziele && z.ziele.erreicht) || {}).length, gesamt: ZIELE.length },   // Etappenziele (0.1.25): Zahl für den Knopf oben
        meldungen: alleMeldungen(z),   // Benachrichtigungs-Stapel (0.1.41)
        meldung: neuesteMeldung(z)   // z. B. jemand ist neugierig am Tor stehen geblieben, zu wenig Geld für den Kaffee-Einkauf
      };
    },
    // Etappenziele (0.1.25): Etappen mit Zielen, Stand und ob erreicht (ziele.js)
    zieleInfo() { return kopie(zieleInfo(z, raeume)); },
    // Einführung „Erste Schritte“ (0.1.33): Schritte mit erledigt, aktueller Schritt, ausgeblendet? (einfuehrung.js)
    einfuehrungInfo() { return kopie(einfuehrungInfo(z, raeume)); },
    // Liste „Erste Schritte“ ein- (true) oder ausblenden (false) → 'ok'
    einfuehrungZeigen(an) { return einfuehrungZeigen(z, !!an); },
    // Menü „Mitarbeiter“ (27.11.): Ehrenamtliche mit Schichten, Termine der Woche mit ihren Stellen (dienst.js)
    dienstplan() { return kopie(dienstplanInfo(z, raeume)); },
    // Schulungen eines Ehrenamtlichen fürs Menü „Mitarbeiter“ (null bei Hauptamtlichen); ende = Spielminute, Text macht die Oberfläche
    schulungenInfo(personId) { const s = schulungenInfo(z, raeume, personId); return s ? kopie({ ...s, heiligkeit: Math.floor(z.heiligkeit || 0), konto: z.konto,
      bis: s.laeuft ? zeitpunkt(s.laeuft.ende) : null, jetzt: zeitpunkt(z.minuten) }) : null; },
    // Forschungs-Fenster: Heiligkeit, Kontostand und alle Forschungen mit Zustand, Kosten, Dauer (echte Sekunden bei x1) und Fortschritt
    forschungInfo() { return { heiligkeit: z.heiligkeit, konto: z.konto, forschungen: forschungListe(z) }; },
    // Finanz-Fenster: diese Woche (nach Kategorien, Kirchkaffee im Detail), Kassenbuch der Woche, Verlauf früherer Wochen.
    // Wochen und Zeiten wie überall in der Anzeige: Woche ab 1, Tag 0 = Montag. Namen von Möbeln/Veranstaltungen kommen aus den Inhaltsdateien.
    finanzInfo() {
      const f = finanzUebersicht(z), prog = finanzPrognose(z, raeume);
      const name = (liste, id) => ((liste.find(x => x.id === id) || {}).name) || null;
      return {
        konto: f.konto, prognose: prog, namen: { einnahmen: EINNAHMEN, ausgaben: AUSGABEN }, verlaufWochen: VERLAUF_WOCHEN,
        woche: { ...f.woche, woche: (f.woche.woche ?? zeitpunkt(z.minuten).woche) + 1 },
        buchungen: f.buchungen.map(b => {
          const t = b.minuten === null ? null : zeitpunkt(b.minuten);
          return { ...b, tag: t ? t.tag : null, stunde: t ? t.stunde : null, minute: t ? t.minute : null,
            moebelName: b.moebel ? name(MOEBEL, b.moebel) : null, veranstaltungName: b.veranstaltung ? name(VERANSTALTUNGEN, b.veranstaltung) : null,
            spenderName: b.spender ? ((mensch(z, b.spender) || {}).voll || null) : null };
        }),
        // Dauerspender: wer spendet wie viel (diesen Montag), was nächsten Montag kommt, seit welcher Woche (ab 1); Regeln zum Anzeigen
        dauerspender: dauerspenderListe(z).map(d => ({ ...d, seit: d.seit + 1 })),
        dauerspendeRegeln: { ...DAUERSPENDE, chance: Math.round(DAUERSPENDE.chance * 100) },
        verlauf: f.verlauf.map(w => ({ ...w, woche: w.woche + 1 }))
      };
    },
    // Menü „Mitglieder“ (27.11.): alle Daten zu den Gemeindemitgliedern an einer Stelle. Andere Fenster (Finanzen) bekommen davon nichts –
    // die Beiträge stehen dort nur als Buchungen im Kassenbuch. Wochen ab 1, Prozente als ganze Zahlen.
    mitgliederInfo() {
      const k = mitgliederKurz(z), zp = zeitpunkt(z.minuten);
      return {
        anzahl: k.anzahl, proMonat: k.proMonat, verlaufWochen: MITGLIED.verlaufWochen,
        liste: mitgliederListe(z).map(m => ({ ...m, seit: m.seit + 1, kuendigung: Math.round(m.kuendigung * 100) })),
        beitrag: { betrag: k.beitrag, haltung: beitragHaltung(k.beitrag), min: MITGLIED.beitragMin, max: MITGLIED.beitragMax, schritt: MITGLIED.beitragSchritt },
        regeln: { abLevel: MITGLIED.abLevel, chance: Math.round(MITGLIED.chance * 100), kommBonus: Math.round(MITGLIED.kommBonus * 100), stunde: MITGLIED.stunde,
          kuendigung: Object.fromEntries(Object.entries(MITGLIED.kuendigung).map(([l, c]) => [l, Math.round(c * 100)])),
          neutral: MITGLIED.neutral, schritt: MITGLIED.beitragSchritt, haltungMehr: MITGLIED.haltungMehr, haltungWeniger: MITGLIED.haltungWeniger },
        // Diagramm: Stand am Ende der letzten Wochen, dazu der Stand jetzt (laufende Woche)
        verlauf: [...mitgliederVerlauf(z).map(p => ({ woche: p.woche + 1, anzahl: p.anzahl })), { woche: zp.woche + 1, anzahl: k.anzahl, jetzt: true }]
      };
    },
    // Bekanntheit-Fenster: woher sie kommt, wie sie sich entwickelt hat und was sie bewirkt
    bekanntheitInfo() {
      const zp = zeitpunkt(z.minuten);
      return {
        wert: z.bekanntheit, max: 100,
        quellen: { gottesdienst: BEKANNTHEIT.proGottesdienst, zufrieden: BEKANNTHEIT.proSehrZufriedenem, zufriedenAb: BEKANNTHEIT.sehrZufrieden,
          seelsorge: SEELSORGE.gut.bekanntheit },
        verlauf: [...(z.bekanntheitVerlauf || []).map(p => ({ woche: p.woche + 1, wert: p.wert })), { woche: zp.woche + 1, wert: z.bekanntheit, jetzt: true }],
        protokoll: (z.bekanntheitLog || []).map(e => { const t = zeitpunkt(e.minuten); return { woche: t.woche + 1, tag: t.tag, quelle: e.quelle, wert: e.wert, anzahl: e.anzahl }; }),
        wirkung: { neueProWoche: z.bekanntheit / BEKANNTHEIT.teiler, teiler: BEKANNTHEIT.teiler,
          neugier: neugierChance(z, false, raeume.gruppe), neugierPlakat: neugierChance(z, true, raeume.gruppe), neugierGrund: NEUGIER.grund, proBekanntheit: NEUGIER.proBekanntheit,
          plakatFaktor: PLAKAT.faktor, plakat: !!z.plakat, teile: neugierTeile(z, raeume.gruppe) }
      };
    },
    // Fenster „Kirchenjahr“: aktuelle Zeit, heute (Fest/Feiertag), kommende Feste mit Faktoren und Plänen, alle Zeiten
    kirchenjahrInfo() {
      const heute = Math.floor(z.minuten / TAG_MIN), zp = zeitpunkt(z.minuten), stand = kirchenjahrStand(zp.woche);
      const fh = festAmTag(heute), plaene = z.feste ? z.feste.plaene : {};
      return {
        zeit: zeitAmTag(heute), fortschritt: stand.fortschritt, sonntag: sonntagDerWoche(zp.woche),
        heute: { fest: fh && festAktiv(z, fh) ? fh.name : null, feiertag: feiertagAmTag(heute), faktor: faktorAmTag(heute, f => festAktiv(z, f)) },
        zeiten: ZEITEN.map(t => ({ id: t.id, name: t.name, farbe: t.farbe, besucher: (ZEIT_FAKTOREN[t.id] || {}).besucher || 1,
          kollekte: (ZEIT_FAKTOREN[t.id] || {}).kollekte || 1, aktuell: t.id === zeitAmTag(heute) })),
        feste: kommendeFeste(heute, 8).map(f => {
          const k = festSchluessel(f.id, f.tagNr), plan = plaene[k], a = tagAnzeige(f.tagNr);
          const nr = plan ? raeume.gruppe[plan.raum] : undefined, lp = plan && z.personen.find(p => p.id === plan.leitung);
          // Konfirmation: Zahl der Konfirmanden. Ob sie ausfällt, steht erst nach der Prüfung beim Fest-Menü fest (7 Tage vorher) –
          // vorher kann noch jemand seine 7 Teilnahmen schaffen (faelltAus erst dann; geplant werden kann sie nur mit Konfirmanden).
          const fest = FESTE.find(x => x.id === f.id), konfi = fest.braucht === 'konfirmanden';
          const geprueft = !!(z.feste && z.feste.gefragt.includes(k)), aktiv = festAktiv(z, fest);
          return { ...f, schluessel: k, tageBis: f.tagNr - heute, wochentag: a.wochentag, datum: a.datum,
            konfirmanden: konfi ? konfirmandenZahl(z) : null, faelltAus: !aktiv && geprueft, planbar: aktiv,
            menueAb: f.gross ? Math.max(0, f.tagNr - heute - FEST_MENUE.tageVorher) : null,
            plan: plan ? { art: plan.art, slot: plan.slot, raumNr: nr === undefined || nr < 0 ? null : nr,
              raumName: nr >= 0 && raeume.liste[nr] && raeume.liste[nr].typ ? raeume.liste[nr].typ.name : null,
              leitung: lp && daten(lp) ? daten(lp).name : null } : null };
        }),
        gesperrt: FESTE_GESPERRT.map(f => ({ id: f.id, name: f.name, braucht: f.braucht }))
      };
    },
    // Fest-Menü: was ansteht, was man wählen kann, die aktuelle Auswahl (gespeicherter Plan oder Vorbelegung)
    festMenueInfo(schluessel) {
      const f = festAusSchluessel(schluessel);
      if (!f) return null;
      const heute = Math.floor(z.minuten / TAG_MIN), a = tagAnzeige(f.tagNr), plan = z.feste && z.feste.plaene[schluessel];
      const orte = raeume.liste.filter(r => r.typ && r.typ.id === 'gottesdienst' && !r.probleme.length);   // Feste nur im Gottesdienstraum
      const leute = art => z.personen.map(p => ({ p, d: daten(p) })).filter(x => x.d && x.d.art === art).map(x => ({ id: x.p.id, name: x.d.name }));
      const haupt = leute('hauptamt'), arten = VERANSTALTUNGEN.filter(v => v.raumtypen.includes('gottesdienst') && v.fest !== false).map(v => ({ id: v.id, name: v.name }));
      const planNr = plan ? raeume.gruppe[plan.raum] : undefined;
      const auswahl = plan ? { slot: plan.slot, raumNr: planNr >= 0 ? planNr : (orte[0] ? orte[0].nr : null), leitung: plan.leitung, art: plan.art, ehrenamt: [...plan.ehrenamt] }
        : { slot: f.fest.slot || 'vormittag', raumNr: orte[0] ? orte[0].nr : null, leitung: haupt[0] ? haupt[0].id : null, art: arten[0] ? arten[0].id : null, ehrenamt: [] };
      // Welche normalen Termine fallen mit dem gespeicherten Plan aus?
      const woche = Math.floor(f.tagNr / 7);
      const faellt = plan ? termineDerWoche(z, raeume, woche).filter(t => !t.fest && t.art && verdraengtVon(z, raeume, t) === schluessel)
        .map(t => { const nr = raeume.gruppe[t.raum]; return { platz: t.platz, raumName: raeume.liste[nr] && raeume.liste[nr].typ ? raeume.liste[nr].typ.name : null }; }) : [];
      return { schluessel, id: f.fest.id, name: f.fest.name, besucher: f.fest.besucher, kollekte: f.fest.kollekte,
        konfirmanden: f.fest.braucht === 'konfirmanden' ? konfirmandenZahl(z) : null,
        wochentag: a.wochentag, datum: a.datum, tageBis: f.tagNr - heute, offen: !!(z.feste && z.feste.anfrage === schluessel), geplant: !!plan,
        auswahl, raeume: orte.map(r => ({ nr: r.nr, name: r.typ.name })), hauptamtliche: haupt, ehrenamtliche: leute('ehrenamt'), arten,
        slots: SLOTS.map(x => ({ ...x })), faellt };
    },
    festOffen() { return festAnfrageOffen(z); },
    zelle(x, y) { const t = x >= 0 && y >= 0 && x < z.w && y < z.h ? z.zellen[idx(z, x, y)] : null; return t === WAND ? 'wand' : t === TUER ? 'tuer' : t === FENSTER ? 'fenster' : t === LEER ? 'leer' : null; },
    raumNrBei: raumNr,
    foyerBei(x, y) { const nr = raumNr(x, y), r = raeume.liste[nr]; return r && r.typ && r.typ.id === 'foyer' ? nr : null; },
    // Baukosten für die Bauleiste und die Vorschau (25.11.)
    baukosten() { return { wand: BAUKOSTEN.wand, tuer: BAUKOSTEN.tuer, fenster: BAUKOSTEN.fenster, buehne: BUEHNE.kosten, buehneLeistbar: kannBezahlen(z, BUEHNE.kosten), konto: z.konto,
      wandLeistbar: kannBezahlen(z, BAUKOSTEN.wand), tuerLeistbar: kannBezahlen(z, BAUKOSTEN.tuer), fensterLeistbar: kannBezahlen(z, BAUKOSTEN.fenster) }; },
    // Foyer-Fenster in der Spielansicht: was das Foyer jedem bringt, der hindurchläuft
    foyerInfo(nr) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'foyer') return null;
      const w = foyerWert(z, raeume, r);
      return { nr, typName: r.typ.name, fertig: !r.probleme.length, probleme: [...r.probleme], haltung: w.haltung,
        begruessung: { da: w.begruessung, haltung: FOYER.begruessung }, teile: w.teile.map(t => ({ ...t })),
        imRaum: z.personen.filter(p => raeume.gruppe[idx(z, p.x, p.y)] === nr && daten(p)).map(p => ({ name: daten(p).name, art: daten(p).art })) };
    },
    // Büro-Fenster (27.11.): Orga-Tokens, wer im Büro arbeitet, Boni. bis: Spieltag der Konfirmation, bis zu der ein Bonus gilt
    bueroBei(x, y) { const nr = raumNr(x, y), r = raeume.liste[nr]; return r && r.typ && r.typ.id === 'buero' ? nr : null; },
    bueroInfo(nr) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'buero') return null;
      const tische = moebelImRaum(z, r, 'schreibtisch').length;
      const konfiGeplant = raeume.liste.some(x => x.typ && moeglicheVeranstaltungen(x.typ).length && programmVon(z, x).some(e => e.art === 'konfi'));
      return { nr, typName: r.typ.name, fertig: !r.probleme.length, probleme: [...r.probleme], schreibtische: tische, plaetze: BUERO.plaetze,
        tokens: bueroTokens(z), proSchicht: BUERO.tokensProSchicht, konfiGeplant,
        imRaum: z.personen.filter(p => !p.daheim && raeume.gruppe[idx(z, p.x, p.y)] === nr && daten(p)).map(p => ({ name: daten(p).name, art: daten(p).art })),
        boni: boniListe(z).map(b => ({ ...b, bisTag: b.bis === null ? null : Math.floor(b.bis / TAG_MIN), bisDatum: b.bis === null ? null : tagAnzeige(Math.floor(b.bis / TAG_MIN)).datum })) };
    },
    lagerBei(x, y) { const nr = raumNr(x, y), r = raeume.liste[nr]; return r && r.typ && r.typ.id === 'lager' ? nr : null; },
    kirchkaffeeBei(x, y) { const nr = raumNr(x, y), r = raeume.liste[nr]; return r && r.typ && r.typ.id === 'kirchkaffee' ? nr : null; },
    veranstaltungsraumBei(x, y) { const nr = raumNr(x, y), r = raeume.liste[nr]; return r && moeglicheVeranstaltungen(r.typ).length ? nr : null; },
    moebelBei(x, y) { const m = moebelAuf(z, x, y); return m ? { art: m.art, x: m.x, y: m.y, dreh: !!m.dreh } : null; },
    moebelArten() {
      return MOEBEL.map(m => ({ id: m.id, name: m.name, kosten: m.kosten, max: m.max || null, leistbar: kannBezahlen(z, m.kosten),
        kategorie: m.kategorie || null, auchIn: m.auchIn ? [...m.auchIn] : [], groesse: m.groesse ? [...m.groesse] : null, aussen: !!m.aussen,
        drehbar: !!(m.groesse && m.groesse[0] !== m.groesse[1]), gelaende: m.gelaende || null,
        abBekanntheit: abBekanntheit(m),
        // Forschung nötig (27.11.): forschung = Name der Forschung, solange sie nicht fertig ist
        forschung: m.forschung && !istErforscht(z, m.forschung) ? (FORSCHUNGEN.find(f => f.id === m.forschung) || {}).name || m.forschung : null,
        gesperrt: (!!abBekanntheit(m) && z.bekanntheit < abBekanntheit(m)) || !!(m.forschung && !istErforscht(z, m.forschung)),
        // Für die Info-Karte im Baumenü (Redesign 04.12.): was das Möbel bewirkt – nur Zahlen aus den Inhaltsdateien, die Texte macht die Oberfläche
        wirkung: m.wirkung ? { ...m.wirkung } : null, foyer: m.foyer ? m.foyer.haltung : null, ton: m.ton ? { ...m.ton } : null,
        automat: !!m.automat, hindernis: !!m.hindernis, stufen: (stufenVon(m.id) || []).length }));
    },
    // Welche Kästchen würde dieses Möbel hier belegen, und ginge das? (Vorschau beim Bauen)
    moebelVorschau(art, x, y, dreh = false) {
      const typ = MOEBEL.find(m => m.id === art);
      if (!typ) return null;
      const f = felderVon(art, x, y, dreh);
      const hin = istHindernis(art);
      const geht = f.every(c => c.x >= 0 && c.y >= 0 && c.x < z.w && c.y < z.h && z.zellen[idx(z, c.x, c.y)] === LEER && !moebelAuf(z, c.x, c.y) && (!hin || !personAuf(c.x, c.y))
) && f.every(c => c.x >= GRUNDSTUECK.x && c.y >= GRUNDSTUECK.y && c.x < GRUNDSTUECK.x + GRUNDSTUECK.w && c.y < GRUNDSTUECK.y + GRUNDSTUECK.h)
        && !stellFehler(typ, f, x, y);
      return { felder: f, geht };
    },
    // Einzugsgebiet (Bekanntheit-Fenster, Bushaltestelle): Stand, woraus die Grenze besteht, Maßnahmen
    einzugsgebietInfo() {
      const e = einzugsgebiet(z, raeume.gruppe), st = z.bus || 0, n = BUSHALTESTELLE[st] || null, B = z.bekanntheit;
      return { ...e, voll: e.frei <= 0, teile: { ...e.teile },
        parkplatz: { plus: PARKPLATZ.plus, abBekanntheit: PARKPLATZ.abBekanntheit, frei: B >= PARKPLATZ.abBekanntheit, anzahl: e.parkplaetze, verbunden: e.verbunden },
        bus: { stufe: st, maxStufe: BUSHALTESTELLE.length, name: st ? BUSHALTESTELLE[st - 1].name : null, plus: e.teile.bus,
          naechste: n ? { ...n, frei: B >= n.abBekanntheit, leistbar: kannBezahlen(z, n.preis) } : null },
        werbekampagne: { ...WERBEKAMPAGNE, gekauft: !!z.werbekampagne, frei: B >= WERBEKAMPAGNE.abBekanntheit, leistbar: kannBezahlen(z, WERBEKAMPAGNE.preis) } };
    },
    // Liegt dieses Kästchen an der Bushaltestelle? (nur wenn eine steht)
    busBei(x, y) {
      const o = BUSHALTESTELLE_ORT;
      return (z.bus || 0) > 0 && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h;
    },
    // Liegt dieses Kästchen auf dem Feld „Evangelisation!“? Dort öffnet sich sein Menü.
    evangelisationBei(x, y) { const f = EVANGELISATION.feld; return x === f.x && y === f.y; },
    // Menü der Evangelisation: wer vor Ort ist, Plätze, Chance pro Passant (Prozent)
    evangelisationInfo() { return evangelisationInfo(z, raeume); },
    // Liegt dieses Kästchen am Tor (Einfahrt)? Dort öffnet sich das Menü der Pforte.
    torBei(x, y) {
      const g = GRUNDSTUECK;
      return x >= g.tor.x && x < g.tor.x + g.tor.breite && (y === g.y + g.h - 1 || y === g.y + g.h);
    },
    // Menü der Pforte: Plakat. chance/chanceMit in Prozent.
    torInfo() {
      return { plakat: !!z.plakat, preis: PLAKAT.preis, faktor: PLAKAT.faktor, leistbar: kannBezahlen(z, PLAKAT.preis),
        chance: Math.round(neugierChance(z) * 100), chanceOhne: Math.round(neugierChance(z, false) * 100), chanceMit: Math.round(neugierChance(z, true) * 100) };
    },
    // Bekanntheit-Fenster, Abschnitt „Gelände“: Wert, Teile, Wirkung auf die Neugier, was in den Schaukästen hängt
    gelaendeInfo() {
      const g = gelaende(z, raeume.gruppe);
      const name = (nr, platz) => { const r = raeume.liste[nr], e = r ? programmVon(z, r)[platz] : null;
        return { raumName: r && r.typ ? r.typ.name : null, art: e ? e.art : null, artName: e ? (VERANSTALTUNGEN.find(v => v.id === e.art) || {}).name || null : null, tag: e ? e.tag : null, slot: e ? e.slot : null }; };
      return { ...g, teile: g.teile.map(t => ({ ...t })), proPunkt: GELAENDE.neugierProPunkt, schaukastenNeugier: SCHAUKASTEN.neugier,
        schaukaesten: z.moebel.filter(m => m.art === 'schaukasten').length,
        aushaenge: aushaenge(z, raeume.gruppe).map(a => ({ platz: a.platz, ...name(a.raumNr, a.platz) })), slots: SLOTS.map(s => ({ ...s })) };
    },
    // Menü eines Schaukastens: aktueller Aushang und welche regelmäßigen Veranstaltungen man wählen kann
    schaukastenInfo(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art !== 'schaukasten') return null;
      const gilt = aushangGilt(z, m.aushang), nrJetzt = gilt ? raeume.gruppe[m.aushang.zelle] : null;
      const auswahl = [];
      for (const r of raeume.liste.filter(r => r.typ && moeglicheVeranstaltungen(r.typ).length)) programmVon(z, r).forEach((e, platz) => {
        if (!e.art) return;
        auswahl.push({ raumNr: r.nr, raumName: r.typ.name, platz, art: e.art, artName: (VERANSTALTUNGEN.find(v => v.id === e.art) || {}).name, tag: e.tag, slot: e.slot,
          aktiv: gilt && nrJetzt === r.nr && m.aushang.platz === platz });
      });
      return { x: m.x, y: m.y, aushang: gilt, neugier: SCHAUKASTEN.neugier, auswahl, slots: SLOTS.map(s => ({ ...s })) };
    },
    // Menü eines Stuhls im Editor: Stufe, Wirkung, nächste Stufe, alle im Raum verbessern
    stuhlInfo(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art !== 'stuhl') return null;
      const st = stuhlStufe(m), n = naechsteStufe(m), r = raeume.liste[raumNr(x, y)];
      const alle = r ? stuehleImRaum(z, r) : [], preisAlle = r ? alleVerbessernPreis(z, r) : 0;
      return { x, y, blick: istBlick(m.blick) ? m.blick : blickAuto(m.x, m.y), stufe: st.stufe, maxStufe: STUHL_STUFEN.length, name: st.name, haltung: st.haltung, kollekte: st.kollekte, trinkgeld: st.trinkgeld,
        naechste: n ? { stufe: n.stufe, name: n.name, preis: n.upgrade, haltung: n.haltung, kollekte: n.kollekte, trinkgeld: n.trinkgeld, leistbar: kannBezahlen(z, n.upgrade) } : null,
        alle: r ? { anzahl: alle.length, preis: preisAlle, leistbar: kannBezahlen(z, preisAlle) } : null };
    },
    // Vorschau beim Ziehen einer Wand: angepasstes Rechteck und Kästchen, auf denen Möbel im Weg stehen
    wandVorschau(x0, y0, x1, y1) {
      [x0, y0, x1, y1] = wandAnpassen(z, x0, y0, x1, y1);
      const stuecke = neueWandStuecke(z, x0, y0, x1, y1), kosten = stuecke * BAUKOSTEN.wand;   // Baukosten (25.11.)
      // Spicker (03.12., Lukas): Raumarten, deren Mindestgröße der Innenraum des Rechtecks (ohne die Wände) schon erreicht
      const iw = x1 - x0 - 1, ih = y1 - y0 - 1;
      const erreicht = iw > 0 && ih > 0 ? RAUMTYPEN.filter(t => passtMasse(iw, ih, t.minGroesse[0], t.minGroesse[1])).map(t => t.id) : [];
      return { x0, y0, x1, y1, konflikte: [...wandKonflikte(z, x0, y0, x1, y1), ...torKonflikte(x0, y0, x1, y1)], stuecke, kosten, leistbar: kannBezahlen(z, kosten), erreicht };
    },
    // Spicker im Bau-Modus (27.11.): alle Raumarten mit ihrer Mindestgröße – sichtbar, bevor man baut
    raumtypen() { return RAUMTYPEN.map(t => ({ id: t.id, name: t.name, farbe: t.farbe, minGroesse: [...t.minGroesse] })); },
    // Fenster „Raumfunktion“ im Editor
    raumtypWahl(nr) {
      const r = raeume.liste[nr];
      if (!r) return null;
      return { tueren: r.tueren, hatTyp: !!r.typ,
        typen: RAUMTYPEN.map(t => ({ id: t.id, name: t.name, farbe: t.farbe, minGroesse: [...t.minGroesse],
          zuKlein: pruefeRaum(z, r, t).includes('groesse'), aktiv: !!r.typ && r.typ.id === t.id })) };
    },
    // Raum-Fenster in der Spielansicht (Gottesdienstraum)
    raumInfo(nr) {
      const r = raeume.liste[nr];
      if (!r || !moeglicheVeranstaltungen(r.typ).length) return null;
      const info = gottesdienstRaeume(z, raeume).find(g => g.raum === r);
      const a = info ? info.ausstattung : null, musiker = new Set(info ? info.musiker : []);
      const hat = art => moebelImRaum(z, r, art).length > 0;
      const eaImRaum = info ? info.imRaum.filter(p => daten(p).art === 'ehrenamt' && eingesetztIn(z, raeume, p) === r) : [];
      // Raum mit Problemen (z. B. ohne Tür): Veranstaltungen sind eingestellt, können aber nicht stattfinden
      const programm = info ? info.programm : programmVon(z, r).map((e, i) => ({ platz: i, art: e.art, tag: e.tag, slot: e.slot,
        frei: !platzSperre(z, r, i), sperre: platzSperre(z, r, i), fehlt: e.art ? 'raum' : 'keine', bereit: false }));
      return {
        nr, typName: r.typ.name, typId: r.typ.id,
        moeglich: moeglicheVeranstaltungen(r.typ).map(x => ({ id: x.id, name: x.name, slots: x.slots ? [...x.slots] : null })),
        bedingungen: { leitung: !!(info && info.hauptamt.length), gitarre: hat('gitarre'), gitarrist: hat('gitarre') && !!(info && info.spieler.length), instrument: instrumenteImRaum(z, r) > 0,
          // Gemeindesaal: Ehrenamtlicher im Raum, Ehrenamtlicher mit Musik-Level ab 1, Tisch, mind. 2 Stühle, Klavier
          ehrenamt: eaImRaum.length > 0, musikLevel: eaImRaum.some(p => musikLevel(p) >= 1), tisch: hat('tisch'), klavier: hat('klavier'),
          stuehle: moebelImRaum(z, r, 'stuhl').length >= 2 },
        // Was die Möbel im Raum bringen (Kanzel, Altar, Blumen, Grünpflanzen, Instrumente) und ob Musik gemacht wird
        ausstattung: a ? { teile: a.teile, instrument: a.instrument, musik: a.musik, musiker: a.musiker, musikBonus: a.musikBonus } : null,
        slots: SLOTS.map(s => ({ ...s })),
        // Veranstaltung 1, 2: Art, Zeit, ob der Platz frei ist, was fehlt, Prognose. nutzbar: lässt sich einstellen.
        // sperre: null | 'moebel' (Kanzel/Altar fehlen) | 'forschung' (3. Veranstaltung noch nicht erforscht); forschung: deren Name
        programm: programm.map(p => ({ platz: p.platz, art: p.art, tag: p.tag, slot: p.slot, frei: p.frei, fehlt: p.fehlt, bereit: p.bereit,
          sperre: p.sperre || null, forschung: p.sperre === 'forschung' ? forschungName(plaetzeVon(r.typ)[p.platz].forschung) : null,
          nutzbar: p.frei || !!p.art,
          prognose: p.platz === 0 || p.art ? { ...prognose(z, raeume, nr, p.platz), dieseWoche: terminDieseWoche(z, raeume, r, p.platz) } : null })),
        imRaum: (info ? info.imRaum : []).map(p => { const d = daten(p); return { name: d.name, art: d.art, musiker: musiker.has(p), musikLevel: d.art === 'ehrenamt' ? musikLevel(p) : null }; }),
        // Bausteintabelle (25.11.): pro Eventtyp die Bausteine mit „im Raum“ und Regelwerten, dazu „Zusammen“
        bausteine: bausteineVon(z, r, info, moeglicheVeranstaltungen(r.typ).map(x => x.id))
      };
    },
    // Gemeindekalender (Lukas, 26.11.): Wochenüberblick über alle Veranstaltungen in allen Räumen, Feste aus dem Kirchenjahr
    // und die Öffnungszeiten des Kirchkaffees. versatz: 0 = diese Woche, 1 = nächste Woche, -1 = vorherige Woche (27.11.).
    // termine[].zustand: 'geplant' | 'faelltAus' | 'laeuft' | 'vorbei' | 'ausgefallen'; fehlt: Code wie im Raum-Fenster
    // termine[].bericht (27.11.): was die Veranstaltung gebracht hat – { besucher, keinPlatz, kollekte, spende, geld, haltung,
    // heiligkeit, bekanntheit } oder null (noch nicht vorbei, ausgefallen oder aus der Zeit vor den Berichten). Ohne Kirchkaffee.
    // Die vorherige Woche kommt ganz aus den gespeicherten Berichten (der Plan von heute kann inzwischen anders sein).
    kalenderInfo(versatz = 0) {
      const v = versatz === 1 ? 1 : versatz === -1 ? -1 : 0;
      const woche = zeitpunkt(z.minuten).woche + v, heute = Math.floor(z.minuten / TAG_MIN);
      const { raumName, raumAus } = raumNamen();
      const tage = Array.from({ length: 7 }, (_, tag) => {
        const tagNr = woche * 7 + tag, f = festAmTag(tagNr), a = tagAnzeige(tagNr);
        return { tag, datum: a.datum, heute: tagNr === heute, fest: f && festAktiv(z, f) ? f.name : null, feiertag: feiertagAmTag(tagNr) };
      });
      const bericht = id => { const b = berichtVon(z, id); return b ? { ...b, geld: b.kollekte + b.spende } : null; };
      const termine = v === -1
        ? berichteDerWoche(z, woche).map(b => ({ id: b.id, tag: b.tag, slot: b.slot, platz: b.platz, art: b.art, artName: artName(b.art), festName: festNameVon(b.fest),
          ...raumName(b.raum === null ? null : raumAus(b.raum)), zustand: b.ausgefallen ? 'ausgefallen' : 'vorbei', fehlt: b.grund, bericht: bericht(b.id) }))
        : termineDerWoche(z, raeume, woche).filter(t => t.raum !== null).map(t => {
          const st = terminStand(z, raeume, t), r = raumAus(t.raum);
          return { id: t.id, tag: t.plan.tag, slot: t.plan.slot, platz: t.platz, art: t.art, artName: artName(t.art), festName: festNameVon(t.fest), ...raumName(r), ...st,
            bericht: st.zustand === 'vorbei' ? bericht(t.id) : null };
        });
      const kaffee = v === -1 ? [] : raeume.liste.filter(r => r.typ && r.typ.id === 'kirchkaffee')
        .flatMap(r => schichtenVon(z, r).map(s => ({ tag: s.tag, slot: s.slot, ende: SCHICHT_ENDE[s.slot], ...raumName(r) })));
      return { versatz: v, woche: woche + 1, tage, termine, kaffee, slots: SLOTS.map(s => ({ ...s })) };
    },
    // Wochenzusammenfassung (27.11.): der zuletzt gebaute Bericht oder null. Wochen ab 1 wie überall in der Anzeige.
    // kennzahlen/vergleich: { ergebnis, besucher, bekanntheit, heiligkeit } (vergleich = Kennzahlen der Vorwoche oder null)
    // geld: { einnahmen, ausgaben (je Kategorie), summeEinnahmen, summeAusgaben, saldo, kaffee: { tassen, verkauft, einkauf, gewinn },
    //         konto (jetzt), heuteDauerspende, heuteMitglied (heute früh eingegangen), vorher (dasselbe für die Vorwoche oder null) }, namen der Kategorien
    // veranstaltungen[]: wie die Berichte im Kalender, dazu artName, festName, Raum-Name; gemeinde: Zahlen und Listen { id, name };
    // monat: { jahr, monat (1–12), anzahl, beitrag, summe, vorher } oder null (nur nach einem Monatsersten)
    wochenberichtInfo() {
      const b = wochenberichtVon(z);
      if (!b) return null;
      const { raumName, raumAus } = raumNamen();
      const monatTeil = m => m ? { jahr: Number(m.key.slice(0, 4)), monat: Number(m.key.slice(5, 7)), anzahl: m.anzahl, beitrag: m.beitrag, summe: m.summe } : null;
      return {
        ...b, woche: b.woche + 1, offen: wochenberichtOffen(z), namen: { einnahmen: EINNAHMEN, ausgaben: AUSGABEN },
        veranstaltungen: b.veranstaltungen.map(v => ({ ...v, artName: artName(v.art), festName: festNameVon(v.fest), ...raumName(v.raum === null ? null : raumAus(v.raum)) })),
        monat: b.monat ? { ...monatTeil(b.monat), vorher: monatTeil(b.monat.vorher) } : null
      };
    },
    // Menü der Kaffeemaschine (nachgefüllt wird vom Ehrenamtlichen im Laden)
    // 27.11.: auch der Sandwichmaker; fassung und laden je nach Stufe der Kaffeemaschine
    maschineInfo(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || (m.art !== 'kaffeemaschine' && m.art !== 'sandwichmaker')) return null;
      const r = raeume.liste[raumNr(x, y)], sw = m.art === 'sandwichmaker';
      return { art: m.art, fuellung: m.fuellung || 0, fassung: fassungVon(m), laden: sw ? SANDWICH.laden : ladenVon(m, LADEN_MINUTEN),
        imKirchkaffee: !!(r && r.typ && r.typ.id === 'kirchkaffee'), einkaufPreis: sw ? SANDWICH.einkauf : EINKAUF.preisTasse,
        preis: sw ? SANDWICH.preis : PREIS_TASSE, chance: sw ? Math.round(SANDWICH.chance * 100) : null };
    },
    // ---- Stufen aller verbesserbaren Möbel (27.11.) ----
    // Menü „Verbessern“: Stufe, Werte dieser und der nächsten Stufe, alle dieser Art im Raum → null, wenn nicht verbesserbar.
    // werte: nur die Zahlen, die bei dieser Art etwas bewirken (fassung, laden, lager, chance, plaetze, bonus, musik)
    moebelStufeInfo(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art === 'stuhl' || !istVerbesserbar(m.art)) return null;
      const typ = MOEBEL.find(t => t.id === m.art) || {}, st = stufeVon(m), n = naechsteStufeVon(m), r = raeume.liste[raumNr(x, y)];
      const automat = AUTOMATEN.find(a => a.id === m.art);
      const werte = s => { const w = {};
        for (const k of ['fassung', 'laden', 'lager', 'plaetze', 'bonus', 'musik']) if (typeof s[k] === 'number') w[k] = s[k];
        if (automat) w.chance = s.chance || automat.chance;
        return w; };
      const alle = r ? verbesserbareImRaum(z, r, m.art) : [], preisAlle = r ? alleVerbessernPreisArt(z, r, m.art) : 0;
      return { x, y, art: m.art, name: typ.name, stufe: st.stufe, maxStufe: stufenVon(m.art).length, stufenName: st.name, werte: werte(st),
        naechste: n ? { stufe: n.stufe, name: n.name, preis: n.upgrade, werte: werte(n), leistbar: kannBezahlen(z, n.upgrade) } : null,
        alle: r && moebelImRaum(z, r, m.art).length > 1 ? { anzahl: alle.length, preis: preisAlle, leistbar: kannBezahlen(z, preisAlle) } : null };
    },
    // → 'ok' | 'max' | 'geld' | 'keine'
    moebelVerbessern(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art === 'stuhl' || !istVerbesserbar(m.art)) return 'keine';
      const n = naechsteStufeVon(m);
      if (!n) return 'max';
      if (!kannBezahlen(z, n.upgrade)) return 'geld';
      return aendern(() => moebelVerbessern(z, m));
    },
    // Alle Möbel dieser Art im selben Raum je eine Stufe höher → 'ok' | 'max' | 'geld' | 'keine'
    alleMoebelVerbessern(x, y) {
      const m = moebelAuf(z, x, y), r = raeume.liste[raumNr(x, y)];
      if (!m || m.art === 'stuhl' || !istVerbesserbar(m.art) || !r) return 'keine';
      if (!verbesserbareImRaum(z, r, m.art).length) return 'max';
      if (!kannBezahlen(z, alleVerbessernPreisArt(z, r, m.art))) return 'geld';
      return aendern(() => alleArtVerbessern(z, r, m.art));
    },
    // ---- Tontechnikrack (27.11.) ----
    // Übersicht: was verbaut ist, was es jetzt bringt, was höchstens ginge, und was man ins Rack einbauen kann
    rackInfo(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art !== 'tonrack') return null;
      const r = raeume.liste[raumNr(x, y)], imRaum = !!(r && r.typ && r.typ.id === 'gottesdienst' && !r.probleme.length);
      const info = r ? gottesdienstRaeume(z, raeume).find(g => g.raum === r) : null;
      const t = r ? tonImRaum(z, r) : null;
      const tw = info && info.ton ? info.ton : r ? tonWirkung(z, r, null, 0, 0) : null;
      const tech = info && info.techniker ? info.techniker : null;
      const lsTyp = MOEBEL.find(q => q.id === 'lautsprecher'), swTyp = MOEBEL.find(q => q.id === 'subwoofer'), pultTyp = MOEBEL.find(q => q.id === 'tonpult');
      const gruppen = (id, wert) => { const typ = MOEBEL.find(q => q.id === id), st = r ? moebelImRaum(z, r, id).slice(0, typ.max || Infinity) : [];
        return typ.stufen.map(s => ({ stufe: s.stufe, name: s.name, anzahl: st.filter(q => stufeVon(q).stufe === s.stufe).length, wert: s[wert] })).filter(g => g.anzahl); };
      const pult = r ? moebelImRaum(z, r, 'tonpult')[0] : null;
      const letzte = l => l[l.length - 1];
      const maxTeile = { grund: TON.start, level: TON.proLevel * TON.maxLevel, subwoofer: swTyp.max * letzte(swTyp.stufen).bonus, pult: letzte(pultTyp.stufen).bonus,
        inear: letzte(TONRACK.inear).plus * letzte(TONRACK.inear).musiker, plugins: TONRACK.plugins.reduce((a, p) => a + p.bonus, 0) };
      const rund = v => Math.round(v * 1000) / 1000, summe = o => rund(Object.values(o).reduce((a, b) => a + b, 0));
      const rk = rackVon(m), pultStufe = t ? t.pultStufe : 0;
      const modul = art => { const n = TONRACK[art][rk[art]];
        return { stufe: rk[art], maxStufe: TONRACK[art].length, name: rk[art] ? TONRACK[art][rk[art] - 1].name : null, werte: rk[art] ? { ...TONRACK[art][rk[art] - 1] } : null,
          naechste: n ? { ...n, leistbar: kannBezahlen(z, n.preis), fehltPult: !!(n.pult && pultStufe < n.pult) } : null }; };
      const sitze = r ? moebelImRaum(z, r, 'stuhl').length : 0;
      return { x, y, imRaum, sitzplaetze: sitze,
        verbaut: { lautsprecher: gruppen('lautsprecher', 'plaetze'), lautsprecherAnzahl: t ? t.lautsprecher : 0, lautsprecherMax: lsTyp.max,
          lautsprecherPlaetze: t ? t.lautsprecherPlaetze : 0, abdeckung: t ? t.abdeckung : 1, plaetze: t ? t.plaetze : 0,
          subwoofer: gruppen('subwoofer', 'bonus'), subwooferMax: swTyp.max,
          pult: pult ? { name: stufeVon(pult).name, stufe: stufeVon(pult).stufe, maxStufe: pultTyp.stufen.length, bonus: stufeVon(pult).bonus } : null,
          techniker: tech ? { name: (daten(tech) || {}).name || '', level: tw.level } : null, musiker: info ? info.spieler.length : 0, mikrofon: t ? t.mikrofon : false },
        leistung: { aktiv: !!(tw && tw.aktiv), bonus: tw ? tw.bonus : 0, moeglichJetzt: tw ? summe(tw.teile) : 0, teile: tw ? { ...tw.teile } : null,
          maxTeile, maxBonus: summe(maxTeile), plaetze: t ? t.plaetze : 0,
          maxPlaetze: Math.floor(lsTyp.max * letzte(lsTyp.stufen).plaetze * letzte(TONRACK.controller).abdeckung),
          fehlt: !t ? 'raum' : !t.pult ? 'pult' : !t.lautsprecher ? 'lautsprecher' : !tech ? 'techniker' : null },
        module: { inear: modul('inear'), controller: modul('controller'), pultStufe, pluginsAbPult: TONRACK.pluginsAbPult,
          plugins: TONRACK.plugins.map(p => ({ id: p.id, name: p.name, preis: p.preis, bonus: p.bonus, mikrofon: !!p.mikrofon,
            gekauft: rk.plugins.includes(p.id), leistbar: kannBezahlen(z, p.preis), fehltPult: pultStufe < TONRACK.pluginsAbPult })) } };
    },
    // Etwas ins Rack einbauen: modul 'inear' | 'controller' | 'plugin' (mit id) → 'ok' | 'max' | 'pult' | 'geld' | 'keine'
    rackEinbauen(x, y, modul, id = null) {
      const m = moebelAuf(z, x, y);
      if (!m || m.art !== 'tonrack') return 'keine';
      const r = raeume.liste[raumNr(x, y)], ps = r ? tonImRaum(z, r).pultStufe : 0;
      let e = 'keine';
      aendern(() => { e = rackEinbauen(z, m, modul, id, ps); });   // nichts eingebaut: aendern merkt sich keinen leeren Schritt
      return e;
    },
    // Menü eines Automaten (26.11.): Füllstand, Lager, Preise; aufgefüllt wird vom Kirchkaffee-Ehrenamtlichen
    automatInfo(x, y) {
      const m = moebelAuf(z, x, y);
      if (!m || !istAutomat(m.art)) return null;
      return automatInfo(z, raeume, m, raeume.liste[raumNr(x, y)]);
    },
    // Fenster des Lagers (27.11.): Logistik-Zeiten, Regale, fertig gebaut?
    lagerInfo(nr) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'lager') return null;
      return { nr, typName: r.typ.name, fertig: !r.probleme.length, regale: moebelImRaum(z, r, 'regal').length, zeiten: lagerZeitenVon(z, r),
        slots: SLOTS.map(s => ({ id: s.id, stunde: s.stunde, ende: SCHICHT_ENDE[s.id] })) };
    },
    // Fenster des Kirchkaffees: Zustand, nächste Öffnung, eigene Öffnungszeiten (Schichten)
    kaffeeRaumInfo(nr) {
      const r = raeume.liste[nr];
      if (!r || !r.typ || r.typ.id !== 'kirchkaffee') return null;
      const k = kirchkaffeeZustand(z, raeume).find(x => x.raum === r);
      const n = naechsteKaffeeOeffnung(z, raeume, r), zp = n === null ? null : zeitpunkt(n);
      // Schichtbetrieb (27.11.): ohne Ehrenamtliche vor Ort „zu“, solange jemand eingeteilt ist; keine Grenze von 3 Öffnungszeiten
      const geplant = z.schichtbetrieb && k && k.fehlt === 'keinEhrenamt' && k.maschinen.length && kaffeeGeplant(z, raeume, r);
      const zustand = !k ? 'raum' : !k.stationen.length ? (geplant ? 'zu' : k.fehlt) : offenBei(z, r) ? 'offen' : 'zu';
      return { nr, typName: r.typ.name, zustand, naechste: zp ? { tag: zp.tag, stunde: zp.stunde, minute: zp.minute } : null, schichtbetrieb: !!z.schichtbetrieb,
        schichten: schichtenVon(z, r), max: z.schichtbetrieb ? 7 * SLOTS.length : MAX_SCHICHTEN, stationen: k ? k.stationen.length : 0,
        sitzplaetze: sitzplaetzeVon(z, r), sitzChance: Math.round(SITZEN.chance * 100),
        mindestgaeste: mindestgaesteTeile(z, r),   // Mindestgäste je Öffnungszeit (27.11.)
        slots: SLOTS.map(s => ({ id: s.id, stunde: s.stunde, ende: SCHICHT_ENDE[s.id] })) };
    },
    // Besucher-Kärtchen (auch für Passanten). zufriedenheit = Haltung zur Gemeinde.
    besucherInfo(id) {
      const b = mensch(z, id);
      if (!b) return null;
      const besucher = z.besucher.includes(b);
      return { id: b.id, voll: b.voll, besuche: b.besuche, zufriedenheit: b.zufriedenheit, level: levelVon(b), levelMax: HALTUNGSLEVEL.max,
        wochenBeduerfnisse: besucher ? wochenBeduerfnisse(z, b) : null, status: statusVon(z, b), lobpreis: lobpreisVorliebe(b),
        kaffee: kaffeeVorliebe(b), jugend: istJugend(b), konfi: istJugend(b) ? konfiStand(z, b) : null,
        beduerfnisse: besucher ? beduerfnisse(z, b) : null, toilette: toiletteAktuell(z, b.id),
        mitglied: b.mitglied ? b.mitglied.seit + 1 : null,   // Gemeindemitglied seit Woche (ab 1) oder null
        // Letzte Besuche (27.11.): neueste zuerst; tag 0 = Montag
        letzteBesuche: (b.besuchsheft || []).map(e => { const t = zeitpunkt(e.beginn);
          return { artName: artName(e.art), festName: festNameVon(e.fest), woche: t.woche + 1, tag: t.tag, stunde: t.stunde, minute: t.minute,
            haltung: e.haltung, keinPlatz: !!e.keinPlatz, level: e.level || null }; }) };
    },
    seelsorgeOffen() { return anfrageOffen(z); },
    // Fenster „Menschen im Ort“: alle, die die Gemeinde kennt
    menschen() {
      const zeile = b => ({ id: b.id, art: 'besucher', voll: b.voll, haltung: b.zufriedenheit, level: levelVon(b), besuche: b.besuche,
        zuletzt: typeof b.zuletzt === 'number' ? b.zuletzt + 1 : null, kaffee: b.besuche || b.stamm ? kaffeeVorliebe(b) : null, status: statusVon(z, b),
        jugend: istJugend(b), konfirmand: !!b.konfirmand, mitglied: !!b.mitglied });
      const ea = z.personen.map(p => ({ p, d: daten(p) })).filter(x => x.d && x.d.art === 'ehrenamt').map(({ p, d }) => {
        const h = d.herkunft || {};
        return { id: p.id, art: 'person', voll: d.name, haltung: h.zufriedenheit ?? null, level: h.level ?? null, besuche: h.besuche ?? null,
          zuletzt: typeof h.zuletzt === 'number' ? h.zuletzt + 1 : null, kaffee: typeof h.kaffee === 'number' ? h.kaffee : null, status: 'ehrenamtlich', jugend: !!h.jugend, konfirmand: false };
      });
      return [...z.besucher.map(zeile), ...ea, ...z.ort.leute.map(zeile)];
    },
    // Gesammelte Statistiken je Gruppe (Status) für dasselbe Fenster
    menschenStatistik() { return menschenStatistik(spiel.menschen(), zeitpunkt(z.minuten).woche + 1); },
    // Charakter-Karte eines Mitarbeiters
    personInfo(id) {
      const p = z.personen.find(x => x.id === id), d = p && daten(p);
      if (!d) return null;
      const r = eingesetztIn(z, raeume, p);
      return { id, name: d.name, art: d.art, einsatz: r ? r.typ.name : null, seelsorge: hatSkill(p, 'seelsorge') ? stufeInfo(z, p) : null,
        musik: d.art === 'ehrenamt' ? musikStand(p) : null, evangelisation: d.art === 'ehrenamt' ? evangelisationStand(p) : null, tontechnik: d.art === 'ehrenamt' ? tontechnikStand(p) : null, multiplikator: multiplikatorInfo(z, p), heiligkeit: Math.floor(z.heiligkeit || 0) };
    }
  };
  // Leistung (27.11.): Häufige Abfragen (Anzeige oben 10× pro Sekunde, Karte bei jedem Bild) laufen als ein Durchgang –
  // Dienstplan, Möbel-Verzeichnis und Wiesen-Karte werden darin nur einmal ausgerechnet (durchgang.js). Sie ändern nichts am Spielstand.
  for (const name of ['lage', 'karte', 'kalenderInfo', 'dienstplan', 'finanzInfo']) {
    const f = spiel[name];
    spiel[name] = (...a) => imDurchgang(() => { dienstMerken(z, raeume); try { return f(...a); } finally { dienstVergessen(); } });
  }
  // Abfragen liefern Kopien – die Oberfläche kann den Spielstand nicht aus Versehen verändern.
  for (const name of ['lage', 'kalenderInfo', 'wochenberichtInfo', 'kirchenjahrInfo', 'festMenueInfo', 'raumtypWahl', 'raumInfo', 'kaffeeRaumInfo', 'maschineInfo', 'automatInfo', 'besucherInfo', 'personInfo', 'evangelisationInfo', 'moebelArten', 'menschen', 'menschenStatistik', 'torInfo', 'stuhlInfo', 'einzugsgebietInfo', 'moebelVorschau', 'moebelStufeInfo', 'rackInfo']) {
    const f = spiel[name]; spiel[name] = (...a) => { const e = f(...a); return e == null ? e : kopie(e); };
  }
  // Sicherheit (0.1.31): Kästchen-Angaben prüfen, bevor ein Befehl sie bekommt. Die Oberfläche schickt immer ganze Zahlen,
  // beim Ziehen auch knapp außerhalb der Karte. Keine Zahl (NaN, Text, Unendlich) → abgelehnt ('ungueltig' bzw. null);
  // sonst abgerundet und auf „knapp außerhalb“ begrenzt – riesige Werte ließen das Spiel vorher endlos rechnen.
  // Liste: Name → welche Angaben (Stellen) Kästchen sind.
  const xy = [0, 1], rechteck = [0, 1, 2, 3], ab1 = [1, 2];
  const KAESTCHEN = {
    wandBauen: rechteck, abreissen: rechteck, strasseBauen: rechteck, wegBauen: rechteck, buehneBauen: rechteck, wandVorschau: rechteck,
    tuerUmschalten: xy, fensterUmschalten: xy, stuhlVerbessern: xy, alleStuehleVerbessern: xy, aushangSetzen: xy, zelle: xy,
    raumNrBei: xy, foyerBei: xy, bueroBei: xy, lagerBei: xy, kirchkaffeeBei: xy, veranstaltungsraumBei: xy, moebelBei: xy,
    busBei: xy, evangelisationBei: xy, torBei: xy, schaukastenInfo: xy, stuhlInfo: xy, maschineInfo: xy, moebelStufeInfo: xy,
    moebelVerbessern: xy, alleMoebelVerbessern: xy, rackInfo: xy, rackEinbauen: xy, automatInfo: xy,
    moebelKaufen: ab1, moebelVorschau: ab1, personVersetzen: ab1,
  };
  const BEFEHLE_MIT_CODE = new Set(['wandBauen', 'abreissen', 'strasseBauen', 'wegBauen', 'buehneBauen', 'tuerUmschalten', 'fensterUmschalten',
    'stuhlVerbessern', 'alleStuehleVerbessern', 'aushangSetzen', 'moebelVerbessern', 'alleMoebelVerbessern', 'rackEinbauen', 'moebelKaufen', 'personVersetzen']);
  for (const [name, stellen] of Object.entries(KAESTCHEN)) {
    const f = spiel[name];
    spiel[name] = (...a) => {
      for (const i of stellen) {
        if (typeof a[i] !== 'number' || !Number.isFinite(a[i])) return BEFEHLE_MIT_CODE.has(name) ? 'ungueltig' : null;
        const istX = (stellen === ab1 ? i - 1 : i) % 2 === 0;   // abwechselnd x und y (bei moebelKaufen usw. ab der 2. Angabe)
        a[i] = Math.min(Math.max(Math.floor(a[i]), -2), (istX ? z.w : z.h) + 1);
      }
      return f(...a);
    };
  }
  return Object.freeze(spiel);
}
