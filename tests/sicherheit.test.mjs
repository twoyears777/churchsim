// Sicherheit beim Laden (0.1.29): Ein veränderter oder beschädigter Spielstand darf weder HTML-Code in die Fenster bringen
// noch das Spiel einfrieren oder abstürzen lassen (src/kern/sicherheit.js, spielstandLesen in spiel.js).
// Starten mit: node tests/sicherheit.test.mjs
import assert from 'node:assert';
import { spielStarten, spielstandLesen } from '../src/kern/spiel.js';
import { spielstandSaeubern, spielstandGueltig, KARTE_MAX } from '../src/kern/sicherheit.js';

const s = spielStarten(null, () => 0.5);
const echt = JSON.parse(s.speicherText());

// 1) Spitze Klammern verschwinden aus allen Texten, auch tief verschachtelt und in Schlüsseln
{
  const d = structuredClone(echt);
  d.zustand.personen[0].daten = { ...(d.zustand.personen[0].daten || {}), name: '<img src=x onerror=alert(1)>Pastor' };
  const z = spielstandLesen(JSON.stringify(d));
  assert.ok(z, 'Spielstand lädt trotzdem');
  assert.equal(z.personen[0].daten.name, 'img src=x onerror=alert(1)Pastor', 'keine spitzen Klammern mehr');
  assert.deepEqual(spielstandSaeubern({ 'a<b>': ['<x>'] }), { ab: ['x'] });
}
// 2) Gefährliche Schlüssel werden entfernt
{
  const sauber = spielstandSaeubern(JSON.parse('{"__proto__": {"boese": true}, "constructor": 1, "gut": 2}'));
  assert.deepEqual(Object.keys(sauber), ['gut']);
  assert.equal({}.boese, undefined, 'nichts in alle Objekte geschmuggelt');
}
// 3) Unsinnige Größen und kaputte Zahlen werden nicht geladen (sonst friert der Tab ein)
{
  const gross = structuredClone(echt); gross.zustand.w = KARTE_MAX + 1;
  assert.equal(spielstandLesen(JSON.stringify(gross)), null, 'zu große Karte');
  const unstimmig = structuredClone(echt); unstimmig.zustand.zellen.pop();
  assert.equal(spielstandLesen(JSON.stringify(unstimmig)), null, 'Größe passt nicht zu den Zellen');
  const zeit = structuredClone(echt); zeit.zustand.minuten = 'morgen';
  assert.equal(spielstandLesen(JSON.stringify(zeit)), null, 'Zeit ist keine Zahl');
  assert.equal(spielstandGueltig(echt.zustand), true, 'echter Spielstand ist gültig');
}
// 4) Müll, leere und abgeschnittene Texte stürzen nicht ab – es gibt einfach ein neues Spiel
for (const text of ['', 'null', '[]', '{}', '{"version":3}', '{"version":3,"zustand":{"zellen":5}}', s.speicherText().slice(0, 500), '"<script>"'])
  assert.doesNotThrow(() => { const neu = spielStarten(text, () => 0.5); neu.tick(0.1); neu.karte(); }, 'Text: ' + text.slice(0, 30));
// 5) Zu tiefe Verschachtelung wird abgeschnitten statt abzustürzen
{
  let tief = {}; const wurzel = tief; for (let i = 0; i < 100; i++) { tief.n = {}; tief = tief.n; }
  assert.doesNotThrow(() => spielstandSaeubern(wurzel));
}
// 6) Ein echter Spielstand bleibt beim Säubern unverändert
assert.deepEqual(spielstandSaeubern(echt.zustand), echt.zustand);
console.log('sicherheit.test.mjs: alles in Ordnung');
