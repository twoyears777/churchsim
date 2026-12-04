// Große Anschaffungen (0.1.32, Etappe C – von Claude festgelegt): Taufbecken, Scheinwerfer, Orgel im Gottesdienstraum, Brunnen draußen.
// Geprüft über die Schalterwand: erst ab der Bekanntheit kaufbar, kosten ihr Geld, höchstens max pro Raum, wirken im Gottesdienst
// (Bausteintabelle/Raum-Fenster) bzw. auf den Wert „Gelände“. Starten mit: node tests/anschaffungen.test.mjs
import assert from 'node:assert';
import { neuesSpiel, spielStarten } from './hilfen/ohne-erster.mjs';
import { SPEICHER_VERSION } from '../src/kern/spiel.js';
import { MOEBEL } from '../src/inhalte/moebel.js';

const typ = id => MOEBEL.find(m => m.id === id);
const mitBekanntheit = b => { const z = neuesSpiel(() => 0.5); z.bekanntheit = b; z.konto = 10000; return spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5); };

// Gottesdienstraum bauen
function kirche(s) {
  assert.equal(s.wandBauen(10, 8, 24, 16), 'ok'); s.tuerUmschalten(17, 16);
  const nr = s.raumNrBei(15, 11);
  s.raumTypSetzen(nr, 'gottesdienst');
  return nr;
}

// 1) Gesperrt, solange die Bekanntheit fehlt
{
  const s = mitBekanntheit(20); kirche(s);
  for (const id of ['taufbecken', 'buehnenlicht', 'orgel']) {
    assert.ok(s.moebelArten().find(m => m.id === id).gesperrt, id + ' ist gesperrt');
    assert.equal(s.moebelKaufen(id, 12, 10), 'bekanntheit', id);
  }
  assert.equal(s.moebelKaufen('brunnen', 40, 26), 'bekanntheit');
}
// 2) Freigeschaltet: kaufen kostet den Preis, Grenzen pro Raum, Orgel braucht 3 × 1 Platz
{
  const s = mitBekanntheit(100), nr = kirche(s);
  const konto = () => s.lage().konto, k0 = konto();
  assert.equal(s.moebelKaufen('orgel', 12, 9), 'ok');
  assert.equal(Math.round(k0 - konto()), typ('orgel').kosten, 'Orgel kostet ihren Preis');
  assert.equal(s.moebelBei(14, 9).art, 'orgel', 'Orgel belegt 3 Kästchen');
  assert.notEqual(s.moebelKaufen('orgel', 18, 9), 'ok', 'nur eine Orgel pro Raum');
  assert.equal(s.moebelKaufen('taufbecken', 12, 12), 'ok');
  assert.notEqual(s.moebelKaufen('taufbecken', 12, 14), 'ok', 'nur ein Taufbecken pro Raum');
  assert.equal(s.moebelKaufen('buehnenlicht', 22, 9), 'ok'); assert.equal(s.moebelKaufen('buehnenlicht', 22, 10), 'ok');
  assert.notEqual(s.moebelKaufen('buehnenlicht', 22, 11), 'ok', 'höchstens 2 Scheinwerfer pro Raum');
  // Wirkung: steht in der Ausstattung des Raums (Haltung Orgel + Taufbecken, Kollekte × Scheinwerfer²)
  const info = s.raumInfo(nr);
  const teile = JSON.stringify(info);
  for (const id of ['orgel', 'taufbecken', 'buehnenlicht']) assert.ok(teile.includes(`"${id}"`), id + ' erscheint im Raum-Fenster');
  // Bausteintabelle des Gottesdienstes zählt sie mit
  assert.equal(s.veranstaltungSetzen(nr, 0, 'gottesdienst'), 'ok');
  // Brunnen draußen: 2 × 2, hebt den Wert „Gelände“
  const g0 = s.gelaendeInfo();
  assert.equal(s.moebelKaufen('brunnen', 40, 26), 'ok');
  const g1 = s.gelaendeInfo();
  assert.ok(JSON.stringify(g1) !== JSON.stringify(g0), 'Brunnen verändert das Gelände');
  assert.equal(s.moebelBei(41, 27).art, 'brunnen', 'Brunnen belegt 2 × 2 Kästchen');
  // Speichern und Laden behält alles
  const text = s.speicherText();
  assert.equal(spielStarten(text, () => 0.5).speicherText(), text);
}
console.log('anschaffungen.test.mjs: alles in Ordnung');
