// Spicker im Bau-Modus (03.12., Lukas): Beim Ziehen einer Wand sagt die Vorschau, welche Raumarten ihre Mindestgröße
// schon erreichen – die Oberfläche lässt diese Zeilen grün leuchten. Gemessen wird der Innenraum ohne die Wände, Drehen erlaubt.
// Starten mit: node tests/spicker.test.mjs
import assert from 'node:assert';
import { GRUNDSTUECK as G } from '../src/inhalte/umgebung.js';
import { spielStarten } from './hilfen/ohne-erster.mjs';

const s = spielStarten(null, () => 0.5), X = G.x + 4, Y = G.y + 4;
const typen = s.raumtypen();
const passt = (w, h, [a, b]) => (w >= a && h >= b) || (w >= b && h >= a);
for (const [w, h] of [[1, 1], [2, 2], [3, 2], [2, 3], [4, 4], [4, 5], [5, 4], [5, 10], [10, 5], [5, 15], [6, 16]]) {
  const v = s.wandVorschau(X, Y, X + w + 1, Y + h + 1);   // w × h Kästchen innen
  const iw = v.x1 - v.x0 - 1, ih = v.y1 - v.y0 - 1;
  const soll = typen.filter(t => passt(iw, ih, t.minGroesse)).map(t => t.id);
  assert.deepEqual(v.erreicht, soll, `Innenraum ${iw} × ${ih}`);
}
// Nur eine Linie (kein Innenraum) → nichts leuchtet
assert.deepEqual(s.wandVorschau(X, Y, X + 8, Y).erreicht, []);
// Genau an der Grenze: 4 × 4 erreicht den Raum mit 4 × 4, 3 × 4 nicht
const id44 = typen.find(t => t.minGroesse[0] === 4 && t.minGroesse[1] === 4).id;
assert(s.wandVorschau(X, Y, X + 5, Y + 5).erreicht.includes(id44));
assert(!s.wandVorschau(X, Y, X + 4, Y + 5).erreicht.includes(id44));
console.log('Spicker-Tests bestanden.');
