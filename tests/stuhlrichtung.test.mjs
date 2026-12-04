// Prüft die Blickrichtung der Stühle (04.12., Wunsch von Lukas): beim Aufstellen festlegen, später drehen,
// alle Stühle eines Raums gleich ausrichten, Speichern/Laden, Rückgängig und die Ausgabe an die Darstellung.
// Richtungen: 0 nach unten, 1 nach rechts, 2 nach oben, 3 nach links.
// Starten mit: node tests/stuhlrichtung.test.mjs
import assert from 'node:assert';
import { GRUNDSTUECK as G } from '../src/inhalte/umgebung.js';
import { spielStarten } from './hilfen/ohne-erster.mjs';

const s = spielStarten(null, () => 0.5);
const blick = (x, y) => s.karte().moebel.find(m => m.art === 'stuhl' && m.x === x && m.y === y).blick;
const x = G.x + 4, y = G.y + 4;

// Ohne Angabe und ohne Kanzel/Altar: nach oben
s.wandBauen(G.x + 2, G.y + 2, G.x + 10, G.y + 8);
assert.equal(s.moebelKaufen('stuhl', x, y), 'ok'); assert.equal(blick(x, y), 2);
// Mit Angabe: so wie gewählt
assert.equal(s.moebelKaufen('stuhl', x + 1, y, false, 3), 'ok'); assert.equal(blick(x + 1, y), 3);
// Unsinnige Angabe wird nicht übernommen
assert.equal(s.moebelKaufen('stuhl', x + 2, y, false, 7), 'ok'); assert.equal(blick(x + 2, y), 2);
// Drehen im Uhrzeigersinn: oben → rechts → unten → links → oben
for (const soll of [1, 0, 3, 2]) { assert.equal(s.stuhlDrehen(x, y), 'ok'); assert.equal(blick(x, y), soll); }
assert.equal(s.stuhlDrehen(G.x + 20, G.y + 20), 'keine');
// Rückgängig macht das Drehen rückgängig
s.stuhlDrehen(x, y); assert.equal(blick(x, y), 1); assert.ok(s.rueckgaengig()); assert.equal(blick(x, y), 2);
// Alle im Raum so ausrichten wie den Stuhl, der nach links schaut
assert.equal(s.stuehleAusrichten(x + 1, y), 2); for (const dx of [0, 1, 2]) assert.equal(blick(x + dx, y), 3);
assert.equal(s.stuehleAusrichten(x + 1, y), 0, 'nichts mehr zu tun');
assert.equal(s.stuhlInfo(x, y).blick, 3);
// Speichern und Laden behalten die Richtung
const neu = spielStarten(s.speicherText(), () => 0.5);
assert.equal(neu.karte().moebel.find(m => m.art === 'stuhl' && m.x === x && m.y === y).blick, 3);
// Alter Spielstand ohne Richtung: schaut zur Kanzel
{
  const d = JSON.parse(s.speicherText()); d.zustand.moebel.forEach(m => delete m.blick);
  d.zustand.moebel.push({ art: 'kanzel', x: x, y: G.y + 7 });
  const alt = spielStarten(JSON.stringify(d), () => 0.5);
  assert.equal(alt.karte().moebel.find(m => m.art === 'stuhl' && m.x === x && m.y === y).blick, 0, 'Kanzel liegt unterhalb');
}
// Der Parkplatz meldet der Darstellung wieder, ob er längs steht (stand vorher versehentlich im Kommentar)
assert.ok(s.karte().moebel.every(m => 'dreh' in m && Array.isArray(m.felder)));
console.log('Stuhlrichtung: alles in Ordnung');
