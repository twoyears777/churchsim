// Einführung „Erste Schritte“ (0.1.33, Etappe D – Entwurf von Claude). Geprüft über die Schalterwand:
// neues Spiel zeigt die Liste, jeder Schritt hakt sich ab, sobald er im Spiel erledigt ist; Ausblenden/Einblenden;
// alte Spielstände mit Gottesdienst starten ohne Liste; Speichern/Laden behält „ausgeblendet“.
// Starten mit: node tests/einfuehrung.test.mjs
import assert from 'node:assert';
import { spielStarten } from '../src/kern/spiel.js';
import { neuesSpiel, spielStarten as altesSpiel } from './hilfen/ohne-erster.mjs';
import { SPEICHER_VERSION } from '../src/kern/spiel.js';
import { EINFUEHRUNG } from '../src/inhalte/einfuehrung.js';
import { TEXTE } from '../src/inhalte/texte.js';

const s = spielStarten(null, () => 0.5);
const erledigt = () => Object.fromEntries(s.einfuehrungInfo().schritte.map(x => [x.id, x.erledigt]));

// Jeder Schritt hat einen Text
for (const id of EINFUEHRUNG.schritte) assert.ok(TEXTE.einfuehrung.schritte[id] && TEXTE.einfuehrung.schritte[id].titel, 'Text für ' + id);

// 1) Neues Spiel: Liste sichtbar, nichts erledigt, erster Schritt ist „raum“
let info = s.einfuehrungInfo();
assert.equal(info.aus, false, 'neues Spiel zeigt die Liste');
assert.equal(info.zahl, 0); assert.equal(info.aktuell, 'raum'); assert.equal(info.gesamt, EINFUEHRUNG.schritte.length);

// 2) Raum bauen und Funktion festlegen → raum; mit Tür → fertig
assert.equal(s.wandBauen(10, 8, 27, 16), 'ok');
const nr = s.raumNrBei(15, 11);
s.raumTypSetzen(nr, 'gottesdienst');
assert.equal(erledigt().raum, true, 'Raum mit Funktion');
assert.equal(erledigt().fertig, false, 'ohne Tür nicht fertig');
s.tuerUmschalten(17, 16);
assert.equal(erledigt().fertig, true, 'mit Tür fertig');
assert.equal(s.einfuehrungInfo().aktuell, 'stuehle');

// 3) Stühle: erst ab EINFUEHRUNG.stuehle
for (let i = 0; i < EINFUEHRUNG.stuehle - 1; i++) assert.equal(s.moebelKaufen('stuhl', 12 + i, 12), 'ok');
assert.equal(erledigt().stuehle, false);
assert.equal(s.moebelKaufen('stuhl', 20, 12), 'ok');
assert.equal(erledigt().stuehle, true);

// 4) Gottesdienst einstellen, 5) Pastor als Leitung
assert.equal(s.veranstaltungSetzen(nr, 0, 'gottesdienst'), 'ok');
assert.equal(erledigt().veranstaltung, true);
assert.equal(erledigt().leitung, false);
const d = s.dienstplan();
const stelle = d.termine.flatMap(t => t.stellen.map(st => ({ key: t.key, st }))).find(x => x.st.code === 'leitungHA');
assert.ok(stelle, 'Stelle Leitung im Dienstplan');
assert.equal(s.stelleSetzen(stelle.key, stelle.st.id, 'pastor'), 'ok');
assert.equal(erledigt().leitung, true, 'Pastor eingeteilt');
assert.equal(s.einfuehrungInfo().aktuell, 'gottesdienst');

// 6) Ausblenden und wieder einblenden; Speichern/Laden behält es
assert.equal(s.einfuehrungZeigen(false), 'ok');
assert.equal(s.einfuehrungInfo().aus, true);
const geladen = spielStarten(s.speicherText(), () => 0.5);
assert.equal(geladen.einfuehrungInfo().aus, true, 'ausgeblendet bleibt nach dem Laden');
assert.equal(s.einfuehrungZeigen(true), 'ok');
assert.equal(s.einfuehrungInfo().aus, false);

// 7) Alter Spielstand, in dem schon ein Gottesdienst war → Liste aus; Schritte bis zum Gottesdienst gelten als erledigt
{
  const z = neuesSpiel(() => 0.5);
  delete z.einfuehrung;
  z.letzterGottesdienst = { besucher: 12, ausgefallen: false };
  const alt = altesSpiel(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);
  const i = alt.einfuehrungInfo();
  assert.equal(i.aus, true, 'alter Spielstand startet ohne Liste');
  const bisGd = EINFUEHRUNG.schritte.indexOf('gottesdienst');
  assert.ok(i.schritte.slice(0, bisGd + 1).every(x => x.erledigt), 'alles bis zum ersten Gottesdienst erledigt');
}
console.log('einfuehrung.test.mjs: alles in Ordnung');
