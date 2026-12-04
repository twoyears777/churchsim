// Prüft den Benachrichtigungs-Stapel (0.1.41, HUD-Schritt 4): lage().meldungen liefert alle aktuellen Einblendungen,
// älteste zuerst, mit Zeitpunkt; lage().meldung bleibt die neueste. Jede Meldung hat einen Text, jede Art eine Überschrift.
// Starten mit: node tests/meldungen.test.mjs
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { TEXTE } from '../src/inhalte/texte.js';
import { neuesSpiel, spielStarten } from './hilfen/ohne-erster.mjs';
import { SPEICHER_VERSION } from '../src/kern/spiel.js';

// Zwei Meldungen aus verschiedenen Quellen zu verschiedenen Zeiten
{
  const z = neuesSpiel(() => 0.5);
  z.dauerspende = { ...(z.dauerspende || {}), meldung: { code: 'neuerDauerspender', name: 'Karla K', zeit: z.minuten - 10 } };
  z.ziele = { ...(z.ziele || {}), erreicht: (z.ziele && z.ziele.erreicht) || {}, meldung: { code: 'alleZiele', zeit: z.minuten - 2 } };
  const s = spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0);
  const l = s.lage();
  assert.deepEqual(l.meldungen.map(m => m.code), ['neuerDauerspender', 'alleZiele'], 'älteste zuerst');
  assert.ok(l.meldungen.every(m => typeof m.zeit === 'number'), 'jede Meldung hat ihren Zeitpunkt');
  assert.equal(l.meldung.code, 'alleZiele', 'lage().meldung = neueste');
}

// Ohne Meldungen: leere Liste
{
  const s = spielStarten();
  assert.deepEqual(s.lage().meldungen, []);
  assert.equal(s.lage().meldung, null);
}

// Texte: jede Meldung, die der Kern verschicken kann, hat einen Text; jede Art eine Überschrift
{
  const kern = ['ort', 'kirchkaffee', 'konfi', 'dauerspender', 'buero', 'ziele'].map(d => readFileSync(new URL(`../src/kern/${d}.js`, import.meta.url), 'utf8')).join('\n');
  const codes = new Set([...kern.matchAll(/code: '([a-zA-Z]+)'/g)].map(m => m[1]));
  for (const c of ['konfirmand', 'konfirmiert', 'keineKonfirmanden']) codes.add(c);   // konfi.js meldet über melden(z, code)
  for (const c of codes) if (c !== 'einladungKonfi') assert.equal(typeof TEXTE.meldung[c], 'function', 'Text für Meldung ' + c);
  const ui = readFileSync(new URL('../src/oberflaeche/meldungen.js', import.meta.url), 'utf8');
  for (const art of new Set([...ui.matchAll(/: '(ziel|freude|warnung|info)'/g)].map(m => m[1]))) assert.ok(TEXTE.meldungen.titel[art], 'Überschrift für ' + art);
  for (const k of ['schliessen', 'oeffnen']) assert.ok(TEXTE.meldungen[k]);
}

console.log('Meldungen: alle Tests bestanden');
