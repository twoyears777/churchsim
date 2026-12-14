// Prüft, dass sich das Raum-Fenster in der Spielansicht ohne Absturz aufbauen lässt – mit einer Schein-Seite statt Browser.
// Fängt Fehler wie in 0.1.17 („ART_TEXT is not defined“: Gottesdienstraum mit Mitarbeiter ließ sich nicht mehr anklicken),
// die die Logik-Tests nicht sehen. Starten mit: node tests/fenster.test.mjs
import assert from 'node:assert';
const element = () => new Proxy({ hidden: true, style: {}, dataset: {}, classList: { toggle() {}, add() {}, remove() {} },
  querySelector: () => element(), querySelectorAll: () => [], addEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) },
  { get: (o, n) => o[n], set: (o, n, v) => { o[n] = v; return true; } });
const elemente = {};
globalThis.document = { getElementById: id => elemente[id] ||= element(), addEventListener() {}, body: element(), documentElement: element() };
globalThis.window = { innerWidth: 1400, innerHeight: 900, addEventListener() {} };

const { GRUNDSTUECK: G } = await import('../src/inhalte/umgebung.js');
const { wandRechteck, tuerUmschalten, erkenneRaeume, raumTypVon, pruefeRaum, typZuweisen } = await import('../src/kern/karte.js');
const { spielStarten, SPEICHER_VERSION } = await import('../src/kern/spiel.js');
const { neuesSpiel } = await import('./hilfen/ohne-erster.mjs');
const { moebelSetzen } = await import('../src/kern/moebel.js');
const { versetzen } = await import('../src/kern/personen.js');
const { ui } = await import('../src/oberflaeche/ui.js');
const { TEXTE } = await import('../src/inhalte/texte.js');
const { fensterAktualisieren } = await import('../src/oberflaeche/fenster.js');
const HILFE_THEMEN = (await import('../src/inhalte/hilfe.js')).HILFE.themen.map(t => t.id);

const raumBei = z => { const { raeume, gruppe } = erkenneRaeume(z); for (const r of raeume) { r.typ = raumTypVon(z, r); r.probleme = pruefeRaum(z, r, r.typ); } return raeume[gruppe[G.x + 5 + (G.y + 5) * z.w]]; };
// Gottesdienstraum bzw. Foyer mit Stühlen und dem Pastor darin
function spielMit(typ) {
  const z = neuesSpiel(() => 0.5);
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 8); tuerUmschalten(z, G.x + 2, G.y + 5);
  typZuweisen(z, raumBei(z), typ);
  if (typ === 'gottesdienst') moebelSetzen(z, 'stuhl', G.x + 6, G.y + 3, G.x + 15, G.y + 3);
  versetzen(z, z.personen[0], G.x + 4, G.y + 5);
  return spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
}
function oeffnen(f, name) {
  ui.fenster = f;
  assert.doesNotThrow(() => fensterAktualisieren(), name);
  assert.ok(ui.fenster, name + ' bleibt offen');
}

{
  ui.spiel = spielMit('gottesdienst');
  const nr = ui.spiel.veranstaltungsraumBei(G.x + 5, G.y + 5);
  assert.notStrictEqual(nr, null, 'Gottesdienstraum wird beim Klick gefunden');
  oeffnen({ art: 'raum', nr }, 'Raum-Fenster ohne Veranstaltung, Pastor im Raum');
  oeffnen({ art: 'raum', nr, platz: 0 }, 'Menü „Veranstaltung 1 einstellen“');
  ui.spiel.veranstaltungSetzen(nr, 0, 'gottesdienst');
  oeffnen({ art: 'raum', nr }, 'Raum-Fenster mit Gottesdienst');
}
{
  ui.spiel = spielMit('foyer');
  const nr = ui.spiel.foyerBei(G.x + 5, G.y + 5);
  assert.notStrictEqual(nr, null, 'Foyer wird beim Klick gefunden');
  oeffnen({ art: 'foyer', nr }, 'Foyer-Fenster mit Mitarbeiter');
}
// Kirchkaffee-Fenster mit Zeile „Gäste pro Öffnungszeit“ (Mindestgäste, 27.11.)
{
  ui.spiel = spielMit('kirchkaffee');
  const nr = ui.spiel.kirchkaffeeBei(G.x + 5, G.y + 5);
  assert.notStrictEqual(nr, null, 'Kirchkaffee wird beim Klick gefunden');
  assert.equal(ui.spiel.kaffeeRaumInfo(nr).mindestgaeste.summe, 2);
  oeffnen({ art: 'kaffee', nr }, 'Kirchkaffee-Fenster mit Mindestgästen');
}
// Büro-Fenster (27.11.): ohne und mit Schreibtisch
{
  ui.spiel = spielMit('buero');
  const nr = ui.spiel.bueroBei(G.x + 5, G.y + 5);
  assert.notStrictEqual(nr, null, 'Büro wird beim Klick gefunden');
  oeffnen({ art: 'buero', nr }, 'Büro-Fenster ohne Schreibtisch');
  ui.spiel.moebelKaufen('schreibtisch', G.x + 10, G.y + 4);
  oeffnen({ art: 'buero', nr }, 'Büro-Fenster mit Schreibtisch');
}
// Menü „Mitglieder“ (27.11.): leer, mit Mitgliedern (eins mit Kündigungsgefahr) und Verlauf; Finanz-Fenster mit Dauerspender-Zeile zu und auf
{
  const z = neuesSpiel(() => 0.5);
  z.besucher = [{ id: 'm', voll: 'Mia M', vorname: 'Mia', level: 4, zufriedenheit: 30, besuche: 5, mitglied: { seit: 2 } },
    { id: 'n', voll: 'Nils N', vorname: 'Nils', level: 2, zufriedenheit: 10, besuche: 5, mitglied: { seit: 3 } }];
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  const { mitgliederFenster } = await import('../src/oberflaeche/mitglieder.js');
  let html = mitgliederFenster();
  assert.ok(html.includes('mitglied-gefahr') && html.includes('30 %'), 'Kündigungsgefahr markiert');
  assert.ok(!html.includes('<svg'), 'ohne Verlauf noch kein Diagramm');
  z.mitglieder.verlauf = [{ woche: 0, anzahl: 1 }, { woche: 1, anzahl: 2 }];
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  html = mitgliederFenster();
  assert.ok(html.includes('<svg') && html.includes('polyline'), 'Diagramm da');
  oeffnen({ art: 'mitglieder' }, 'Mitglieder-Menü');
  oeffnen({ art: 'finanzen' }, 'Finanz-Fenster, Dauerspender zugeklappt');
  oeffnen({ art: 'finanzen', offen: ['dauerspender'] }, 'Finanz-Fenster, Dauerspender aufgeklappt');
}
// Gemeindekalender mit Bericht (27.11.): vergangene Veranstaltung, aufgeklappter Bericht und „Vorherige Woche“
{
  const { zeitVorruecken, veranstaltungEinstellen } = await import('../src/kern/ablauf.js');
  const { TAG_MIN, WOCHE_MIN } = await import('../src/kern/zeit.js');
  const z = neuesSpiel(() => 0.5);
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 8); tuerUmschalten(z, G.x + 2, G.y + 5);
  typZuweisen(z, raumBei(z), 'gottesdienst');
  moebelSetzen(z, 'stuhl', G.x + 6, G.y + 3, G.x + 15, G.y + 3);
  versetzen(z, z.personen[0], G.x + 4, G.y + 5);
  z.besucher = Array.from({ length: 5 }, (_, i) => ({ id: 't' + i, vorname: 'T' + i, nachname: 'X', voll: 'T' + i + ' X', level: 5, zufriedenheit: 50, kaffeeWert: 0, besuche: 0, lobpreis: 0 }));
  z.ortRuhig = true;
  veranstaltungEinstellen(z, raumBei(z), 'gottesdienst', 0);
  const raeume = () => { const { raeume, gruppe } = erkenneRaeume(z); for (const r of raeume) { r.typ = raumTypVon(z, r); r.probleme = pruefeRaum(z, r, r.typ); } return { liste: raeume, gruppe }; };
  zeitVorruecken(z, raeume(), 6 * TAG_MIN + 16 * 60 - z.minuten, () => 0);
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  const id = ui.spiel.kalenderInfo(0).termine[0].id;
  assert.ok(ui.spiel.kalenderInfo(0).termine[0].bericht, 'Bericht ist da');
  oeffnen({ art: 'kalender', versatz: 0 }, 'Kalender mit vergangener Veranstaltung');
  oeffnen({ art: 'kalender', versatz: 0, bericht: id }, 'Kalender mit aufgeklapptem Bericht');
  zeitVorruecken(z, raeume(), WOCHE_MIN + 60 - z.minuten, () => 0);
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  oeffnen({ art: 'kalender', versatz: -1, bericht: id }, 'Kalender „Vorherige Woche“ mit Bericht');
  oeffnen({ art: 'kalender', versatz: 1 }, 'Kalender „Nächste Woche“');
}
// Wochenzusammenfassung (27.11.): zugeklappt und mit allen Bereichen offen, mit echter Veranstaltung und Vergleich zur Vorwoche
{
  const { zeitVorruecken } = await import('../src/kern/ablauf.js');
  const { WOCHE_MIN } = await import('../src/kern/zeit.js');
  const { WOCHENBERICHT } = await import('../src/inhalte/zeit.js');
  const { wochenberichtOffen, wochenberichtSchliessen } = await import('../src/kern/wochenbericht.js');
  WOCHENBERICHT.pause = true;
  const z = neuesSpiel(() => 0.5);
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 8); tuerUmschalten(z, G.x + 2, G.y + 5);
  typZuweisen(z, raumBei(z), 'gottesdienst');
  moebelSetzen(z, 'stuhl', G.x + 6, G.y + 3, G.x + 15, G.y + 3);
  versetzen(z, z.personen[0], G.x + 4, G.y + 5);
  z.besucher = Array.from({ length: 5 }, (_, i) => ({ id: 'w' + i, vorname: 'W' + i, nachname: 'X', voll: 'W' + i + ' X', level: 5, zufriedenheit: 50, kaffeeWert: 0, besuche: 0, lobpreis: 0, mitglied: i ? undefined : { seit: 0 } }));
  z.ortRuhig = true;
  const raeume = () => { const { raeume, gruppe } = erkenneRaeume(z); for (const r of raeume) { r.typ = raumTypVon(z, r); r.probleme = pruefeRaum(z, r, r.typ); } return { liste: raeume, gruppe }; };
  const festWeg = () => { if (z.feste && z.feste.anfrage) z.feste.anfrage = null; };   // Fest-Menü hält die Zeit an (seit 14.12.2026 sofort)
  for (let i = 0; i < 5000 && z.minuten < 6 * WOCHE_MIN; i++) { if (wochenberichtOffen(z)) wochenberichtSchliessen(z); festWeg(); zeitVorruecken(z, raeume(), 60, () => 0); }
  for (let i = 0; i < 500 && !wochenberichtOffen(z); i++) { festWeg(); zeitVorruecken(z, raeume(), 60, () => 0); }
  assert.ok(wochenberichtOffen(z), 'Wochenzusammenfassung ist offen');
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  const info = ui.spiel.wochenberichtInfo();
  assert.ok(info.vergleich && info.veranstaltungen.length, 'mit Vorwoche und Veranstaltungen');
  oeffnen({ art: 'wochenbericht', offen: [] }, 'Wochenzusammenfassung zugeklappt');
  oeffnen({ art: 'wochenbericht', offen: ['geld', 'veranstaltungen', 'gemeinde', 'werte', 'monat'] }, 'Wochenzusammenfassung aufgeklappt');
  WOCHENBERICHT.pause = false;
}
// Menü „Mitarbeiter“ / Dienstplan (27.11.): Fenster baut sich auf, Klick auf Ehrenamtlichen und freie Stelle teilt ein,
// Klick auf die besetzte Stelle nimmt ihn heraus, Fehler (keine Schichten mehr) erscheint als Hinweis
{
  const { dienstplanFenster, dienstplanKlick } = await import('../src/oberflaeche/dienstplan.js');
  const { moebelKaufen } = await import('../src/kern/moebel.js');
  const { personHinzufuegen } = await import('../src/kern/personen.js');
  const z = neuesSpiel(() => 0.5);
  z.schichtbetrieb = true;
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 8); tuerUmschalten(z, G.x + 2, G.y + 5);
  typZuweisen(z, raumBei(z), 'gottesdienst');
  z.konto = 500; moebelKaufen(z, 'gitarre', G.x + 10, G.y + 3);
  versetzen(z, z.personen[0], G.x + 4, G.y + 5);
  const ea = personHinzufuegen(z, { name: 'Anna Test', kuerzel: 'A', art: 'ehrenamt' });
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  ui.spiel.veranstaltungSetzen(ui.spiel.veranstaltungsraumBei(G.x + 5, G.y + 5), 0, 'gottesdienst');
  oeffnen({ art: 'dienstplan' }, 'Dienstplan-Fenster');
  const f = { art: 'dienstplan', tag: 6 };
  const html = dienstplanFenster(f);
  assert.ok(html.includes('Anna Test') && html.includes('Gitarre') && html.includes('Gottesdienst'), 'Ehrenamtliche, Stelle und Termin stehen drin');
  const knopf = ds => ({ dataset: ds });
  const stelle = /data-dp-stelle="([^"]+)"/.exec(html.replace(/&#39;|&quot;/g, ''))[1];
  assert.ok(dienstplanKlick(knopf({ dpEa: ea.id }), f));
  assert.ok(dienstplanKlick(knopf({ dpStelle: stelle }), f));
  assert.equal(f.fehler, '');
  assert.ok(dienstplanFenster(f).includes('dp-stelle besetzt'), 'Stelle ist besetzt');
  assert.ok(dienstplanKlick(knopf({ dpWeg: stelle }), f));
  assert.ok(!dienstplanFenster(f).includes('dp-stelle besetzt'), 'wieder frei');
  // Drei Evangelisation-Blöcke + Gottesdienst = 4 > 3 Schichten → Hinweis
  const ev = [0, 1, 2].map(tag => ui.spiel.dienstplan().termine.find(t => t.art === 'evangelisation' && t.tag === tag && t.slot === 'abend').key);
  for (const k of ev) ui.spiel.stelleSetzen(k, 'platz0', ea.id);
  dienstplanKlick(knopf({ dpStelle: stelle }), f);
  assert.ok(f.fehler && f.fehler.includes('Anna Test'), 'Hinweis: keine Schichten mehr');
  assert.ok(!dienstplanKlick(knopf({ dpEa: ea.id }), { art: 'raum' }), 'andere Fenster bleiben unberührt');
  // Schulungen (27.11.): ohne Forschung nur der Hinweis, danach Knopf, Losschicken, Rückfrage beim Abbrechen
  assert.ok(dienstplanFenster(f).includes(TEXTE.dienstplan.schulung.gesperrt), 'Schulungen gesperrt');
  f.auswahl = ea.id; f.fehler = '';
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: { ...JSON.parse(JSON.stringify(z)), konto: 5000, heiligkeit: 1000,
    forschung: { laeuft: null, fertig: ['schulungen1'] } } }), () => 0.5);
  assert.ok(dienstplanFenster(f).includes('data-dp-schulung="musik"'), 'Knopf für den Musik-Kurs');
  assert.ok(dienstplanKlick(knopf({ dpSchulung: 'musik' }), f));
  assert.equal(f.fehler, '');
  assert.ok(dienstplanFenster(f).includes(TEXTE.dienstplan.schulung.laeuft('Musik-Kurs', 1)), 'läuft');
  assert.ok(dienstplanFenster(f).includes(TEXTE.dienstplan.aufSchulung), 'in der Leiste: auf Schulung');
  assert.ok(dienstplanKlick(knopf({ dpSchulungAktion: 'abbrechen' }), f));
  assert.ok(dienstplanFenster(f).includes(TEXTE.dienstplan.schulung.abbrechenFrage), 'Rückfrage');
  assert.ok(dienstplanKlick(knopf({ dpSchulungAktion: 'ja' }), f));
  assert.ok(!dienstplanFenster(f).includes(TEXTE.dienstplan.schulung.laeuft('Musik-Kurs', 1)), 'abgebrochen');

}
// Stufen und Tontechnikrack (27.11.): Verbessern-Fenster, Kaffeemaschine/Automat/Sandwichmaker mit Stufen, Rack voll und leer
{
  const z = neuesSpiel(() => 0.5);
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 8); tuerUmschalten(z, G.x + 2, G.y + 5);
  typZuweisen(z, raumBei(z), 'gottesdienst');
  moebelSetzen(z, 'stuhl', G.x + 6, G.y + 3, G.x + 15, G.y + 3);
  versetzen(z, z.personen[0], G.x + 4, G.y + 5);
  z.konto = 9000; z.forschung = { laeuft: null, fertig: ['sandwiches', 'tontechnikrack'] };
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  const s = ui.spiel;
  for (const [art, x] of [['tonrack', 14], ['lautsprecher', 16], ['lautsprecher', 17], ['subwoofer', 13], ['gitarre', 12], ['kaffeemaschine', 10], ['snackautomat', 9], ['sandwichmaker', 8]])
    assert.equal(s.moebelKaufen(art, G.x + x, G.y + 7), 'ok', art);
  oeffnen({ art: 'rack', x: G.x + 14, y: G.y + 7 }, 'Rack ohne Pult');
  assert.equal(s.moebelKaufen('tonpult', G.x + 15, G.y + 7), 'ok');
  s.moebelVerbessern(G.x + 15, G.y + 7); s.moebelVerbessern(G.x + 15, G.y + 7);
  for (const m of ['inear', 'inear', 'inear', 'controller']) assert.equal(s.rackEinbauen(G.x + 14, G.y + 7, m), 'ok', m);
  assert.equal(s.rackEinbauen(G.x + 14, G.y + 7, 'plugin', 'hall'), 'ok');
  oeffnen({ art: 'rack', x: G.x + 14, y: G.y + 7 }, 'Rack ausgebaut');
  for (const x of [16, 13, 12, 15]) oeffnen({ art: 'verbessern', x: G.x + x, y: G.y + 7 }, 'Verbessern ' + x);
  oeffnen({ art: 'maschine', x: G.x + 10, y: G.y + 7 }, 'Kaffeemaschine mit Stufen');
  oeffnen({ art: 'maschine', x: G.x + 8, y: G.y + 7 }, 'Sandwichmaker');
  oeffnen({ art: 'automat', x: G.x + 9, y: G.y + 7 }, 'Snackautomat mit Stufen');
  ui.fenster = { art: 'rack', x: G.x + 14, y: G.y + 7 }; fensterAktualisieren();
  oeffnen({ art: 'raum', nr: s.veranstaltungsraumBei(G.x + 5, G.y + 5), platz: 0 }, 'Bausteintabelle mit Rack');
}
// Sicherung: Stürzt ein Fenster beim Aufbau ab, geht es nur zu – kein Fehler nach außen (sonst bleibt die Uhr stehen)
{
  const echt = console.error; console.error = () => {};
  ui.spiel = { raumInfo() { throw new Error('Testfehler'); } };
  ui.fenster = { art: 'raum', nr: 0 };
  assert.doesNotThrow(() => fensterAktualisieren(), 'Fehler im Fenster reißt das Spiel nicht mit');
  assert.strictEqual(ui.fenster, null, 'kaputtes Fenster wird geschlossen');
  console.error = echt;
}
console.log('fenster: alles ok');
// Menü „Mitarbeiter“ (27.11.): im Kasten „Dienste von …“ stehen die Skills der gewählten Person – Ehrenamt und Hauptamt
{
  ui.spiel = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: neuesSpiel(() => 0.5) }), () => 0.5);
  const { dienstplanFenster } = await import('../src/oberflaeche/dienstplan.js');
  const ea = dienstplanFenster({ art: 'dienstplan', tab: 'ehrenamt' });
  assert.ok(ea.includes('dp-skills') && ea.includes('Musik: Level') && ea.includes('Evangelisation: Level'), 'Ehrenamt: Musik und Evangelisation');
  const ha = dienstplanFenster({ art: 'dienstplan', tab: 'hauptamt' });
  assert.ok(ha.includes('dp-skills') && ha.includes('Seelsorge – Stufe') && ha.includes('Haltungs-Multiplikator'), 'Hauptamt: Seelsorge und Multiplikator');
  oeffnen({ art: 'dienstplan', tab: 'hauptamt' }, 'Mitarbeiter-Menü, Tab Hauptamt');
}
// Etappenziele (0.1.25): Fenster „Ziele“ baut sich auf und zeigt alle Etappen
{
  ui.spiel = spielStarten(null, () => 0.5);
  oeffnen({ art: 'ziele' }, 'Ziele-Fenster');
  const z = ui.spiel.zieleInfo();
  for (const e of z.etappen) assert.ok(TEXTE.ziele.etappen[e.nr], 'Name der Etappe ' + e.nr);
}
// Jedes Fenster einmal (0.1.30, nach dem Aufteilen von fenster.js): ein gespieltes neues Spiel mit Gottesdienstraum,
// Kirchkaffee, Lager, Foyer, Büro und Schaukasten; jedes Fenster darf sich nicht mit einem Fehler schließen.
{
  const fehler = [], echt = console.error;
  console.error = (...a) => fehler.push(a.map(String).join(' '));
  const s = spielStarten(null, () => 0.5); ui.spiel = s;
  s.testGeld(20000);
  const rn = (x, y) => s.raumNrBei(x, y);
  s.wandBauen(10, 8, 30, 16); s.tuerUmschalten(20, 16); s.raumTypSetzen(rn(15, 11), 'gottesdienst');
  s.veranstaltungSetzen(rn(15, 11), 0, 'gottesdienst');
  for (let x = 14; x <= 25; x++) s.moebelKaufen('stuhl', x, 13);
  s.moebelKaufen('kanzel', 11, 11); s.moebelKaufen('gitarre', 11, 9);
  s.wandBauen(30, 8, 36, 16); s.tuerUmschalten(30, 12); s.tuerUmschalten(33, 16); s.raumTypSetzen(rn(33, 11), 'kirchkaffee');
  s.moebelKaufen('kaffeemaschine', 32, 9); s.moebelKaufen('theke', 34, 9); s.moebelKaufen('getraenkeautomat', 35, 15);
  s.wandBauen(36, 8, 40, 12); s.tuerUmschalten(38, 12); s.raumTypSetzen(rn(38, 10), 'lager'); s.moebelKaufen('regal', 37, 9);
  s.wandBauen(20, 16, 24, 20); s.tuerUmschalten(22, 16); s.raumTypSetzen(rn(22, 18), 'buero'); s.moebelKaufen('schreibtisch', 21, 17);
  s.wandBauen(10, 16, 20, 22); s.tuerUmschalten(15, 16); s.raumTypSetzen(rn(15, 19), 'foyer');
  s.tempoSetzen(50);
  for (let i = 0; i < 6000; i++) {   // gut eine Spielwoche – mit Zeitung, Gottesdienst und Wochenzusammenfassung
    s.tick(1 / 30);
    const l = s.lage();
    if (l.zeitung) s.zeitungWeiter(); if (l.wochenbericht) s.wochenberichtWeiter(); if (l.jugendpastor) s.jugendpastorWeiter();
    if (l.seelsorge) s.seelsorgeAblehnen();
  }
  const k = s.karte(), mensch = s.menschen().find(m => m.art === 'besucher'), person = k.personen[0];
  const fest = (s.kirchenjahrInfo().feste || [])[0];
  const alle = [
    { art: 'raumtyp', nr: rn(15, 11) }, { art: 'raum', nr: rn(15, 11) }, { art: 'raum', nr: rn(15, 11), platz: 0 }, { art: 'raum', nr: rn(15, 11), platz: 0, waehlen: true },
    { art: 'kaffee', nr: rn(33, 11) }, { art: 'kaffee', nr: rn(33, 11), waehlen: true }, { art: 'lager', nr: rn(38, 10) }, { art: 'lager', nr: rn(38, 10), waehlen: true },
    { art: 'maschine', x: 32, y: 9 }, { art: 'automat', x: 35, y: 15 }, { art: 'stuhl', x: 14, y: 13 }, { art: 'verbessern', x: 11, y: 9 },
    { art: 'foyer', nr: rn(15, 19) }, { art: 'buero', nr: rn(22, 18) },
    mensch && { art: 'besucher', id: mensch.id }, person && { art: 'person', id: person.id },
    { art: 'menschen' }, { art: 'menschen', offen: ['besucher', 'passant'] }, { art: 'tor' }, { art: 'evangelisation' }, { art: 'bekanntheit' }, { art: 'bus' },
    { art: 'hilfe' }, ...HILFE_THEMEN.map(t => ({ art: 'hilfe', thema: t })), { art: 'finanzen' }, { art: 'kirchenjahr' }, fest && fest.schluessel && { art: 'fest', schluessel: fest.schluessel },
    { art: 'forschung' }, { art: 'forschung', abbrechenFragen: true }, { art: 'kalender', versatz: 0 }, { art: 'kalender', versatz: -1 }, { art: 'kalender', versatz: 1 },
    { art: 'wochenbericht', offen: [] }, { art: 'dienstplan' }, { art: 'dienstplan', tab: 'hauptamt' }, { art: 'mitglieder' }, { art: 'ziele' }, { art: 'mitarbeiter' },
    { art: 'seelsorge', angenommen: false }, { art: 'zeitung' }, { art: 'jugendpastor' },
  ].filter(Boolean);
  // Einheitlicher Rahmen (0.1.37): der Inhalt landet in einem festen Feld, damit wir ihn lesen können
  const feld = { innerHTML: '' }, maske = document.getElementById('maske'), klassen = new Set();
  maske.querySelector = sel => sel === '.inhalt' ? feld : null;
  maske.classList = { toggle: (k, an) => an ? klassen.add(k) : klassen.delete(k) };
  for (const f of alle) {
    ui.fenster = f;
    assert.doesNotThrow(() => fensterAktualisieren(), f.art);
    assert.deepEqual(fehler, [], `Fenster ${JSON.stringify(f)} stürzt ab`);
    if (!ui.fenster) continue;
    if (f.art === 'zeitung') { assert.ok(!feld.innerHTML.includes('fenster-kopf'), 'Zeitung ohne Rahmen'); continue; }
    assert.ok(feld.innerHTML.includes('class="fenster-koerper"'), f.art + ': Inhalt im Rahmen');
    assert.equal((feld.innerHTML.match(/data-zu[ >]/g) || []).length <= 1, true, f.art + ': höchstens ein ✕');
    if (['menschen', 'finanzen', 'ziele', 'hilfe'].includes(f.art)) assert.ok(/fenster-kopf"><h2>[^<]/.test(feld.innerHTML) && /data-zu[ >]/.test(feld.innerHTML), f.art + ': Titel und ✕ in der Kopfzeile');
    // Reiter (0.1.38): Fenster eines Bereichs mit mehreren Fenstern zeigen alle Reiter, der eigene ist gewählt
    const { BEREICHE, bereichVon } = await import('../src/oberflaeche/fenster.js');
    const bereich = bereichVon(f.art), reiter = bereich && BEREICHE[bereich].length > 1 ? BEREICHE[bereich] : [];
    assert.equal((feld.innerHTML.match(/data-reiter="/g) || []).length, reiter.length, f.art + ': Reiter des Bereichs');
    if (reiter.length) assert.ok(feld.innerHTML.includes(`data-reiter="${f.art}" aria-selected="true"`) && klassen.has('groesse-gross'), f.art + ': eigener Reiter gewählt, groß');
    assert.ok(!feld.innerHTML.includes('undefined'), f.art + ': kein fehlender Text');
    if (f.art === 'mitarbeiter') assert.ok(feld.innerHTML.includes('data-mart="person"'), 'Übersicht: Zeilen öffnen die Karte der Person');
    if (f.art === 'menschen') assert.ok(feld.innerHTML.includes(TEXTE.besucherLetzter), 'Menschen: Besucherzahlen aus der früheren Seitenleiste');
    if (f.art !== 'wochenbericht') assert.equal(['groesse-klein', 'groesse-mittel', 'groesse-gross'].filter(k => klassen.has(k)).length, 1, f.art + ': genau eine Größe');
  }
  assert.ok(klassen.size >= 0);
  console.error = echt;
  console.log(`fenster: alle ${alle.length} Fenster ohne Fehler`);
  // Hauptleiste (0.1.38): jede feste Beschriftung in index.html hat einen Text, jeder Bereich-Knopf einen Bereich
  const fs = await import('node:fs'), html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const [, k] of html.matchAll(/data-text="([^"]+)"/g)) assert.equal(typeof k.split('.').reduce((o, n) => o && o[n], TEXTE), 'string', 'Text fehlt: ' + k);
  const { BEREICHE: B } = await import('../src/oberflaeche/fenster.js');
  const knoepfe = [...html.matchAll(/data-bereich="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(knoepfe.sort(), Object.keys(B).sort(), 'jeder Bereich hat genau einen Knopf in der Hauptleiste');
  for (const alt of ['seitenleiste', 'menschenAuf', 'kalenderAuf', 'mitgliederAuf', 'forschungAuf', 'dienstplanAuf']) assert.ok(!html.includes(alt), 'alter Knopf weg: ' + alt);
}
