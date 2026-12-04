// Ton (0.1.43): jedes Geräusch lässt sich berechnen, ist hörbar, aber nie übersteuert, klingt jedes Mal gleich
// und endet leise (kein Knacken). Die Glocke läutet nur beim Beginn eines Gottesdienstes, nicht beim Laden.
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { TOENE, tonBerechnen, glockePruefen } = await import('../src/oberflaeche/ton.js');

for (const name of Object.keys(TOENE)) {
  const w = tonBerechnen(name, 22050);
  assert.ok(w.length > 100, `${name}: zu kurz`);
  let spitze = 0;
  for (const v of w) { assert.ok(Number.isFinite(v), `${name}: kaputte Zahl`); spitze = Math.max(spitze, Math.abs(v)); }
  assert.ok(spitze > 0.1 && spitze <= 1, `${name}: Pegel ${spitze}`);
  assert.ok(Math.abs(w[w.length - 1]) < 0.01, `${name}: endet nicht leise`);
  assert.deepEqual(Array.from(tonBerechnen(name, 22050).slice(0, 200)), Array.from(w.slice(0, 200)), `${name}: klingt nicht gleich`);
}
assert.equal(tonBerechnen('gibtsnicht').length, 0);

// Glocke: ohne Browser spielt tonSpielen nichts – geprüft wird nur, dass die Erkennung nicht abstürzt
glockePruefen([{ raum: 1, art: 'gottesdienst', anteil: 0.5 }]);   // beim Laden schon laufend
glockePruefen([{ raum: 1, art: 'gottesdienst', anteil: 0.51 }]);
glockePruefen([]);
glockePruefen([{ raum: 1, art: 'gottesdienst', anteil: 0 }]);
glockePruefen();
console.log('ton.test: alles in Ordnung');

// Musik (0.1.43): alle Lieder liegen im Ordner, Reihenfolge enthält jedes Lied genau einmal, nie zweimal hintereinander
{
  const fs = await import('node:fs');
  const { LIEDER, neueReihenfolge } = await import('../src/oberflaeche/musik.js');
  assert.ok(LIEDER.length > 0);
  for (const l of LIEDER) assert.ok(fs.existsSync(new URL(`../musik/${l}`, import.meta.url)), `Lied fehlt: ${l}`);
  let saat = 7; const zufall = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 200; i++) {
    const r = neueReihenfolge(LIEDER, LIEDER[i % LIEDER.length], zufall);
    assert.deepEqual([...r].sort(), [...LIEDER].sort());
    assert.notEqual(r[0], LIEDER[i % LIEDER.length]);
  }
  console.log('Musik: alle Tests bestanden');
}
