// Baumenü (Redesign 04.12.2026): prüft die Ordnung der Bauleiste ohne Bildschirm (src/oberflaeche/baukatalog.js).
// - Jedes Möbel aus inhalte/moebel.js steht in mindestens einem Reiter, jeder Reiter hat Karten und alle Namen/Gruppen haben Texte.
// - Die Info-Karte bekommt für jedes Möbel und Werkzeug nur fertige Texte (kein „undefined“, keine leeren Zeilen).
// - Preis-Schilder: gesperrt / zu teuer werden richtig erkannt.
// - Tastenkürzel sind eindeutig und beißen sich nicht mit den Kürzeln des Spiels (Leertaste, 1–5, B, R).
// Starten mit: node tests/baukatalog.test.mjs
import assert from 'node:assert';
import { spielStarten, neuesSpiel } from './hilfen/ohne-erster.mjs';
import { SPEICHER_VERSION } from '../src/kern/spiel.js';
import { TEXTE } from '../src/inhalte/texte.js';
import { MOEBEL } from '../src/inhalte/moebel.js';
import { KATEGORIEN, REITER_GRUPPEN, REITER_BILD, TASTEN, bauGruppen, kategorieVon, infoZeilen, preisVon, gruppeVon } from '../src/oberflaeche/baukatalog.js';

const s = spielStarten(null, () => 0.5);
const arten = s.moebelArten(), bk = s.baukosten(), euro = n => n + ' €';
const M = TEXTE.bauMenue, T = TEXTE.bauleiste;
const gut = t => typeof t === 'string' && t.trim() && !/undefined|NaN|null/.test(t);

// Reiter und Gruppen
assert.equal(new Set(KATEGORIEN).size, KATEGORIEN.length, 'jeder Reiter nur einmal');
for (const g of REITER_GRUPPEN) assert(gut(M.gruppen[g.id]), 'Name der Reitergruppe ' + g.id);
const gesehen = new Set();
for (const k of KATEGORIEN) {
  assert(gut(T.kategorien[k]), 'Name des Reiters ' + k);
  assert(REITER_BILD[k], 'Bild des Reiters ' + k);
  const gruppen = bauGruppen(k, arten);
  assert(gruppen.length > 0, 'Reiter ohne Karten: ' + k);
  for (const g of gruppen) {
    assert(gut(M.untergruppen[g.gruppe]), 'Name der Gruppe ' + g.gruppe);
    assert(g.eintraege.length > 0);
    for (const e of g.eintraege) {
      assert(gut(e.name), 'Name der Karte ' + e.id);
      gesehen.add(e.id);
      // Info-Karte: nur fertige Texte
      for (const z of infoZeilen(e.id, arten, bk)) { assert(gut(z.text), `Info-Zeile ${e.id}: ${z.text}`); assert(['plus', 'info', 'achtung'].includes(z.sym)); }
      // Werkzeug wieder seinem Reiter zuordnen (Stuhl steht auch unter Kirchkaffee/Gemeindesaal – dort bleibt der Reiter)
      assert.equal(kategorieVon(e.id, arten, k), k, `Reiter von ${e.id} aus ${k}`);
      const p = preisVon(e.id, arten, bk, euro);
      assert(e.fenster || e.id === 'raum' || gut(p.text), 'Preis-Schild ' + e.id);
    }
  }
}
for (const m of MOEBEL) assert(gesehen.has(m.id), 'Möbel fehlt im Baumenü: ' + m.id);
for (const id of ['wand', 'tuer', 'fenster', 'raum', 'buehne', 'bushaltestelle']) assert(gesehen.has(id), 'Werkzeug fehlt: ' + id);
assert.equal(kategorieVon('stuhl', arten, null), 'gottesdienst');
assert.equal(kategorieVon(null, arten), null);

// Gruppen ergeben sich aus den Werten: Instrumente → Musik, Ton-Technik → Technik, Automaten, Große Anschaffungen
const art = id => arten.find(m => m.id === id);
assert.equal(gruppeVon(art('gitarre'), 'gottesdienst'), 'musik');
assert.equal(gruppeVon(art('lautsprecher'), 'gottesdienst'), 'technik');
assert.equal(gruppeVon(art('getraenkeautomat'), 'kirchkaffee'), 'automaten');
assert.equal(gruppeVon(art('orgel'), 'gottesdienst'), 'gross');
assert.equal(gruppeVon(art('stuhl'), 'kirchkaffee'), 'ausstattung');
assert.equal(gruppeVon(art('baum'), 'aussen'), 'gelaende');
assert.equal(gruppeVon(art('parkplatz'), 'aussen'), 'verkehr');
// Wirkung kommt aus den Zahlen: Kanzel +Haltung, Altar Kollekte, Instrument braucht Musiker
assert(infoZeilen('kanzel', arten, bk).some(z => z.sym === 'plus' && z.text.includes('Haltung')));
assert(infoZeilen('altar', arten, bk).some(z => z.text.includes('Kollekte')));
assert(infoZeilen('gitarre', arten, bk).some(z => z.sym === 'achtung'));
assert(infoZeilen('bank', arten, bk).some(z => z.text.includes('Gelände')));

// Preis-Schilder: Orgel gesperrt (Bekanntheit), Tontechnikrack gesperrt (Forschung), bei 0 € alles zu teuer
assert(preisVon('orgel', arten, bk, euro).gesperrt);
assert(preisVon('tonrack', arten, bk, euro).gesperrt);
assert(!preisVon('stuhl', arten, bk, euro).gesperrt && !preisVon('stuhl', arten, bk, euro).zuTeuer);
const leer = neuesSpiel(() => 0.5); leer.konto = 0;
const sArm = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: leer }), () => 0.5);
assert.equal(sArm.lage().konto, 0);
const arm = sArm.moebelArten(), bkArm = sArm.baukosten();
assert(preisVon('stuhl', arm, bkArm, euro).zuTeuer);
assert(preisVon('wand', arm, bkArm, euro).zuTeuer);

// Tastenkürzel: eindeutig, einzelne Buchstaben, nicht belegt vom Spiel
const tasten = Object.values(TASTEN);
assert.equal(new Set(tasten).size, tasten.length, 'Tastenkürzel doppelt');
for (const t of tasten) { assert(/^[A-Z]$/.test(t)); assert(!['B', 'R'].includes(t), 'Taste schon belegt: ' + t); }

console.log('Baukatalog-Tests bestanden.');
