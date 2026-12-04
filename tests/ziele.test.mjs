// Prüft die Etappenziele (0.1.25): Maße, Abhaken, Einblendung, alte Spielstände, Abfrage.
// Starten mit: node tests/ziele.test.mjs
import assert from 'node:assert';
import { ZIELE, ZIELE_PRUEFEN, GROSSE_ANSCHAFFUNGEN } from '../src/inhalte/ziele.js';
import { MOEBEL } from '../src/inhalte/moebel.js';
import { FORSCHUNGEN } from '../src/inhalte/forschung.js';
import { RAUMTYPEN } from '../src/inhalte/raumtypen.js';
import { TEXTE } from '../src/inhalte/texte.js';
import { neuesSpiel, spielStarten, raeumeAuswerten, SPEICHER_VERSION } from '../src/kern/spiel.js';
import { zieleAnlegen, zielStaende, zieleSchritt, zielMeldung, zieleInfo } from '../src/kern/ziele.js';

// Inhaltsdatei: jede id nur einmal, jedes Maß gibt es, jeder Text ist da, Ziele sind erreichbar
{
  const z = neuesSpiel(() => 0.5), staende = zielStaende(z, raeumeAuswerten(z));
  assert.equal(new Set(ZIELE.map(x => x.id)).size, ZIELE.length);
  for (const ziel of ZIELE) {
    assert.ok(ziel.mass in staende, `Maß ${ziel.mass} fehlt`);
    assert.equal(typeof TEXTE.ziele.ziel[ziel.mass](ziel.ab), 'string');
    assert.ok(TEXTE.ziele.etappen[ziel.etappe], `Name der Etappe ${ziel.etappe} fehlt`);
    assert.ok(TEXTE.meldung.zielErreicht(ziel.id).length > 0);
  }
  assert.ok(Math.max(...ZIELE.filter(x => x.mass === 'forschungen').map(x => x.ab)) <= FORSCHUNGEN.length);
  assert.ok(Math.max(...ZIELE.filter(x => x.mass === 'raumtypen').map(x => x.ab)) <= RAUMTYPEN.length);
}

// Neues Spiel: nichts erreicht, keine Einblendung; der erste Schritt ist sofort dran, danach alle ZIELE_PRUEFEN Minuten
{
  const z = neuesSpiel(() => 0.5), raeume = raeumeAuswerten(z);
  const s = zieleSchritt(z);
  assert.equal(s.zeit, z.minuten);
  s.tun(z, raeume);
  assert.deepEqual(z.ziele.erreicht, {});
  assert.equal(zielMeldung(z), null);
  assert.equal(zieleSchritt(z).zeit, z.minuten + ZIELE_PRUEFEN);
  const info = zieleInfo(z, raeume);
  assert.equal(info.erreicht, 0); assert.equal(info.gesamt, ZIELE.length); assert.equal(info.aktuell, 1);
  assert.equal(info.etappen[0].ziele.find(x => x.id === 'ehrenamt3').stand, 1);   // Frau des Pastors
}

// Ein Gottesdienst mit 16 Besuchern: „erster Gottesdienst“ und „15 Besucher“ werden abgehakt, mit Einblendung; sie bleiben, auch wenn der Zettel weg ist
{
  const z = neuesSpiel(() => 0.5), raeume = raeumeAuswerten(z);
  zieleSchritt(z).tun(z, raeume);
  z.berichte = { a: { woche: 0, art: 'gottesdienst', ausgefallen: false, besucher: 16 }, b: { woche: 0, art: 'gottesdienst', ausgefallen: true, besucher: 0 } };
  z.minuten += ZIELE_PRUEFEN;
  zieleSchritt(z).tun(z, raeume);
  assert.ok('ersterGottesdienst' in z.ziele.erreicht && 'besucher15' in z.ziele.erreicht);
  assert.ok(!('besucher30' in z.ziele.erreicht));
  assert.equal(zielMeldung(z).code, 'zielErreicht');
  z.berichte = {};
  z.minuten += ZIELE_PRUEFEN;
  zieleSchritt(z).tun(z, raeume);
  assert.ok('besucher15' in z.ziele.erreicht);
  const ziel = zieleInfo(z, raeume).etappen[0].ziele.find(x => x.id === 'besucher15');
  assert.ok(ziel.erreicht); assert.equal(ziel.stand, 15);
  // Eine Veranstaltung im Gemeindesaal (kein Gottesdienst) zählt für den Rekord, aber nicht als erster Gottesdienst
  const y = neuesSpiel(() => 0.5); zieleSchritt(y).tun(y, raeume);
  y.berichte = { a: { woche: 0, art: 'spielenachmittag', ausgefallen: false, besucher: 20 } };
  y.minuten += ZIELE_PRUEFEN; zieleSchritt(y).tun(y, raeume);
  assert.ok('besucher15' in y.ziele.erreicht && !('ersterGottesdienst' in y.ziele.erreicht));
}

// Alter Spielstand ohne Ziele: schon Erreichtes wird still abgehakt (keine Einblendung)
{
  const z = neuesSpiel(() => 0.5), raeume = raeumeAuswerten(z);
  delete z.ziele;
  z.bekanntheit = 60; z.letzterGottesdienst = { besucher: 31, heim: 0, ausgefallen: false };
  zieleAnlegen(z);
  zieleSchritt(z).tun(z, raeume);
  for (const id of ['ersterGottesdienst', 'besucher15', 'besucher30', 'bekanntheit25', 'bekanntheit50']) assert.ok(id in z.ziele.erreicht, id);
  assert.equal(zielMeldung(z), null);
  // danach neu Erreichtes wird wieder eingeblendet
  z.bekanntheit = 100; z.minuten += ZIELE_PRUEFEN;
  zieleSchritt(z).tun(z, raeume);
  assert.equal(zielMeldung(z).name, 'bekanntheit100');
}

// Schalterwand: Abfrage und Zahl in der Lage; die Ziele überstehen Speichern und Laden
{
  const s = spielStarten(null, () => 0.5);
  assert.deepEqual(s.lage().ziele, { erreicht: 0, gesamt: ZIELE.length });
  assert.equal(s.zieleInfo().etappen.length, new Set(ZIELE.map(x => x.etappe)).size);
  const stand = JSON.parse(s.speicherText());
  stand.zustand.ziele.erreicht.ehrenamt3 = 5;
  const t = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: stand.zustand }), () => 0.5);
  assert.equal(t.lage().ziele.erreicht, 1);
  assert.ok(t.zieleInfo().etappen[0].ziele.find(x => x.id === 'ehrenamt3').erreicht);
}
// Etappe 5 / Abschluss-Ziel (0.1.34): Maß „anschaffungen“ zählt jede große Anschaffung einmal; sind alle Ziele erreicht,
// wird einmalig der Abschluss gemerkt (mit Einblendung „alleZiele“), alte Spielstände still
{
  for (const id of GROSSE_ANSCHAFFUNGEN) assert.ok(MOEBEL.some(m => m.id === id), 'große Anschaffung gibt es: ' + id);
  assert.equal(typeof TEXTE.meldung.alleZiele(), 'string');
  const z = neuesSpiel(() => 0.5), raeume = raeumeAuswerten(z);
  z.moebel.push({ art: 'orgel', x: 1, y: 1 }, { art: 'orgel', x: 5, y: 1 }, { art: 'brunnen', x: 9, y: 1 });
  assert.equal(zielStaende(z, raeume).anschaffungen, 2, 'zwei verschiedene Anschaffungen');
  zieleSchritt(z).tun(z, raeume);   // erster Schritt: still
  for (const ziel of ZIELE.slice(0, -1)) z.ziele.erreicht[ziel.id] = 0;
  z.minuten += ZIELE_PRUEFEN; zieleSchritt(z).tun(z, raeume);
  assert.equal(zieleInfo(z, raeume).abschluss, null, 'noch ein Ziel offen');
  z.ziele.erreicht[ZIELE[ZIELE.length - 1].id] = z.minuten;
  z.minuten += ZIELE_PRUEFEN; zieleSchritt(z).tun(z, raeume);
  const info = zieleInfo(z, raeume);
  assert.equal(info.abschluss, z.minuten, 'Abschluss gemerkt'); assert.equal(info.aktuell, null);
  assert.equal(zielMeldung(z).code, 'alleZiele');
  const t = z.ziele.abschluss; z.minuten += ZIELE_PRUEFEN; zieleSchritt(z).tun(z, raeume);
  assert.equal(z.ziele.abschluss, t, 'Abschluss nur einmal');
}
console.log('ziele.test.mjs: alles in Ordnung');
