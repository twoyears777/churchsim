// Prüft das Hauptmenü (0.1.42): Speicherplätze im Browser, Kurzinfo zu einem Spielstand, Einstellungen, Texte.
// Starten mit: node tests/hauptmenue.test.mjs
import assert from 'node:assert';
import { spielStarten, spielstandInfo } from '../src/kern/spiel.js';
import { TEXTE } from '../src/inhalte/texte.js';

// Schein-Speicher des Browsers
const lager = new Map();
globalThis.localStorage = { getItem: k => (lager.has(k) ? lager.get(k) : null), setItem: (k, v) => lager.set(k, String(v)), removeItem: k => lager.delete(k) };
const S = await import('../src/oberflaeche/speicher.js');
const E = await import('../src/oberflaeche/einstellungen.js');

// Kurzinfo: Woche, Datum, Konto, Menschen – ohne das Spiel zu starten
{
  const s = spielStarten(null, () => 0.5);
  const i = spielstandInfo(s.speicherText());
  assert.equal(i.woche, 1);
  assert.equal(typeof i.datum, 'string');
  assert.equal(i.konto, Math.round(s.lage().konto));
  assert.equal(i.menschen, s.lage().bekannteBesucher);
  assert.equal(spielstandInfo('kaputt'), null);
  assert.equal(spielstandInfo(null), null);
}

// Speicherplätze: Platz 1 = bisheriger Name (alte Spielstände bleiben erreichbar), die anderen eigene Namen
{
  assert.equal(S.PLAETZE, 3);
  assert.equal(S.aktiverPlatz(), 1);
  assert.equal(S.irgendeinSpielstand(), false);
  const a = spielStarten(null, () => 0.5), b = spielStarten(null, () => 0.3);
  b.tempoSetzen(0);
  S.speichern(a);
  assert.ok(lager.has('churchsim-editor'), 'Platz 1 = alter Name');
  S.platzSetzen(2); S.speichern(b);
  assert.equal(S.aktiverPlatz(), 2);
  assert.ok(lager.has('churchsim-editor-platz2'));
  assert.equal(S.ladenText(), b.speicherText());
  assert.equal(S.ladenText(1), a.speicherText());
  assert.ok(S.hatSpielstand(1) && S.hatSpielstand(2) && !S.hatSpielstand(3));
  lager.set('churchsim-platz', '9'); assert.equal(S.aktiverPlatz(), 1, 'ungültiger Platz → 1');
}

// Einstellungen: Standardwerte, begrenzt, gemerkt
{
  const w = E.einstellungen();
  assert.deepEqual([w.gesamt, w.musik, w.effekte, w.startPause, w.sprache], [80, 60, 80, false, 'de']);
  E.einstellungSetzen('musik', 35);
  assert.equal(JSON.parse(lager.get('churchsim-einstellungen')).musik, 35);
}

// Texte des Menüs
{
  const T = TEXTE.hauptmenue;
  for (const k of ['titel', 'untertitel', 'weiterspielen', 'neuesSpiel', 'laden', 'einstellungen', 'credits', 'zurueck', 'platzLeer', 'titelNeu', 'titelLaden', 'vollbild', 'lautstaerke', 'startPause', 'sprache', 'creditsDank', 'studio'])
    assert.ok(typeof T[k] === 'string' && T[k], 'Text ' + k);
  assert.ok(T.platzInfo({ woche: 3, datum: '1.2.', menschen: 4 }, '5 €').includes('Woche 3'));
  assert.ok(T.rueckfragePlatz(2).includes('2'));
  assert.ok(T.creditsListe.length > 0 && T.sprachen.de);
}

console.log('Hauptmenü: alle Tests bestanden');
