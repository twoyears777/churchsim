// Prüft die Korrekturen aus der Code-Prüfung vom 14.12.2026 (0.1.48) – über die Schalterwand wie die Oberfläche.
// Rückgängig: nur Schritte aus dem Bau-Modus, Dienstplan kommt zurück; Raum teilen: nur der größere Teil behält Typ und
// Veranstaltungen, der Dienstplan zieht mit; Vorschau = Kauf; Bühne ohne Raum wird erstattet; Anführungszeichen aus Spielständen;
// alte Spielstände (Version 2) werden geprüft; erster Gottesdienst fällt aus → keine weiteren 10 Extra-Leute.
// Die Seelsorge-, Jimmy- und Dienstplan-Korrekturen prüft tests/jugendpastor.test.mjs, das Zusammenspiel tests/betrieb.test.mjs.
// Starten mit: node tests/codepruefung.test.mjs
import assert from 'node:assert';
import { spielStarten, spielstandLesen, neuesSpiel } from '../src/kern/spiel.js';
import { zeitVorruecken } from '../src/kern/ablauf.js';
import { erkenneRaeume } from '../src/kern/karte.js';
import { GRUNDSTUECK as G } from '../src/inhalte/umgebung.js';
import { WOCHE_MIN } from '../src/kern/zeit.js';

const ok = (a, w) => assert.equal(a, 'ok', w);
function gemeinde() {
  const s = spielStarten(null, () => 0.3);
  ok(s.testGeld(5000));
  s.bauModus(true);
  ok(s.wandBauen(10, 8, 22, 18)); s.tuerUmschalten(15, 18);
  const nr = s.raumNrBei(12, 12);
  s.raumTypSetzen(nr, 'gottesdienst');
  for (let x = 12; x < 18; x++) ok(s.moebelKaufen('stuhl', x, 14));
  ok(s.moebelKaufen('kanzel', 15, 12)); ok(s.moebelKaufen('gitarre', 13, 12));
  s.bauModus(false);
  ok(s.veranstaltungSetzen(nr, 0, 'gottesdienst'));
  const key = s.dienstplan().termine.find(t => t.key.startsWith('v:')).key;
  ok(s.stelleSetzen(key, 'musik0', 'ea1')); ok(s.stelleSetzen(key, 'hauptamt', 'pastor'));
  return { s, nr };
}
const besetzung = s => s.dienstplan().termine.filter(t => t.key.startsWith('v:')).map(t => [t.key, t.stellen.map(st => st.person && st.person.id)]);

// 1) Rückgängig: Schritte außerhalb des Bau-Modus lassen sich später nicht zum vollen Preis zurückholen
{
  const s = spielStarten(null, () => 0.3);
  ok(s.testGeld(5000));
  s.bauModus(true);
  ok(s.wandBauen(30, 8, 36, 16)); s.tuerUmschalten(30, 12);
  s.raumTypSetzen(s.raumNrBei(33, 11), 'kirchkaffee');
  ok(s.moebelKaufen('kaffeemaschine', 32, 9));
  s.bauModus(false);
  const k0 = s.lage().konto;
  ok(s.moebelVerbessern(32, 9), 'im Spiel verbessert');
  assert.ok(s.lage().konto < k0);
  s.bauModus(true);
  assert.equal(s.rueckgaengig(), false, 'Schritt aus dem Spiel ist im Bau-Modus nicht rückgängig zu machen');
}
// 2) Rückgängig bringt den Dienstplan zurück (Gitarre abreißen → Rückgängig: Musikerin wieder eingeteilt)
{
  const { s } = gemeinde(), vorher = JSON.stringify(besetzung(s));
  s.bauModus(true);
  s.abreissen(13, 12, 13, 12);
  assert.notEqual(JSON.stringify(besetzung(s)), vorher, 'Abriss nimmt die Musik-Stelle weg');
  assert.equal(s.rueckgaengig(), true);
  assert.equal(JSON.stringify(besetzung(s)), vorher, 'Rückgängig bringt den Dienstplan zurück');
}
// 3) Raum teilen: der 11 × 1-Streifen wird kein zweiter Gottesdienstraum, der Dienstplan bleibt beim großen Teil
{
  const { s } = gemeinde();
  s.bauModus(true);
  ok(s.wandBauen(10, 8, 22, 10), 'Trennwand oben');
  s.bauModus(false);
  const raeume = s.karte().raeume.filter(r => r.typ && r.typ.id === 'gottesdienst');
  assert.equal(raeume.length, 1, 'nur ein Gottesdienstraum');
  const b = besetzung(s);
  assert.equal(b.length, 1);
  assert.deepEqual(b[0][1].filter(Boolean).sort(), ['ea1', 'pastor'], 'Pastor und Musikerin stehen weiter im Plan');
}
// 3b) Raum nach oben vergrößern: neue Kennung, der Dienstplan zieht mit
{
  const { s } = gemeinde();
  s.bauModus(true);
  ok(s.wandBauen(10, 5, 22, 8), 'Anbau oben');   // erst oben einen Anbau …
  s.abreissen(11, 8, 21, 8);                       // … dann die Wand dazwischen weg: ein Raum, kleinste Zelle liegt jetzt oben
  s.bauModus(false);
  const gd = s.karte().raeume.filter(r => r.typ && r.typ.id === 'gottesdienst');
  assert.equal(gd.length, 1, 'Raum ist weiter ein Gottesdienstraum');
  const b = besetzung(s);
  assert.equal(b.length, 1);
  assert.deepEqual(b[0][1].filter(Boolean).sort(), ['ea1', 'pastor'], 'Dienstplan zieht mit');
}
// 4) Vorschau sagt dasselbe wie der Kauf (vor dem Tor: nein)
{
  const s = spielStarten(null, () => 0.3);
  ok(s.testGeld(5000));
  const x = G.tor.x, y = G.y + G.h - 1;
  for (const art of ['stuhl', 'kanzel', 'tisch']) {
    assert.equal(s.moebelVorschau(art, x, y).geht, false, art + ': Vorschau vor dem Tor');
    assert.equal(s.moebelKaufen(art, x, y), 'tor');
  }
  assert.equal(s.moebelVorschau('stuhl', x, y - 3).geht, s.moebelKaufen('stuhl', x, y - 3) === 'ok', 'sonst gleich');
}
// 5) Bühne: Raum weg (eine Wand abgerissen) → Kacheln werden erstattet und verschwinden
{
  const { s } = gemeinde();
  s.bauModus(true);
  const b = s.buehneBauen(14, 9, 19, 11);
  assert.ok(b.gebaut > 0);
  const k0 = s.lage().konto;
  s.abreissen(10, 9, 10, 17);                         // linke Wand weg: kein Raum mehr
  assert.equal(s.karte().buehne.length, 0);
  assert.ok(s.lage().konto > k0, 'Bühnen-Kacheln werden beim Abriss des Raums erstattet');
  const k1 = s.lage().konto;
  s.abreissen(14, 9, 19, 11);
  assert.equal(s.lage().konto, k1, 'später gibt es dafür kein zweites Mal Geld');
}
// 6) Spielstand mit Anführungszeichen in einer Kennung: wird gesäubert
{
  const s = spielStarten(null, () => 0.3), roh = JSON.parse(s.speicherText());
  roh.zustand.besucher.push({ id: 'x" onclick="boese', voll: 'A`b', vorname: 'A', level: 1, zufriedenheit: 0, besuche: 0 });
  const z = spielstandLesen(JSON.stringify(roh));
  assert.ok(z);
  const text = JSON.stringify(z.besucher.at(-1));
  assert.ok(!text.includes('\\"') && !text.includes('`'), 'keine " oder ` mehr: ' + text);
}
// 7) Alter Spielstand (Version 2) mit unstimmiger Größe wird nicht geladen
{
  assert.equal(spielstandLesen(JSON.stringify({ version: 2, zustand: { zellen: [1, 1, 1], konto: 5 } })), null);
}
// 8) Erster Gottesdienst fällt aus (Leitung kurz vorher entfernt): die 10 Extra-Leute kommen nur einmal
{
  let saat = 99; const zufall = () => (saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296;
  const s = spielStarten(null, zufall), rn = (x, y) => s.raumNrBei(x, y);
  ok(s.wandBauen(10, 8, 26, 14)); s.tuerUmschalten(18, 14);
  s.raumTypSetzen(rn(15, 11), 'gottesdienst'); ok(s.veranstaltungSetzen(rn(15, 11), 0, 'gottesdienst'));
  for (let x = 14; x <= 25; x++) ok(s.moebelKaufen('stuhl', x, 12));
  const key = s.dienstplan().termine.find(t => t.key.startsWith('v:')).key;
  s.tempoSetzen(50);
  const zustand = () => JSON.parse(s.speicherText()).zustand;
  const bisSonntag9 = w => {
    for (let i = 0; i < 200000; i++) {
      const Z = zustand();
      if (Z.minuten >= w * WOCHE_MIN + 6 * 1440 + 9 * 60) return Z;
      if (!s.tick(0.04)) { const L = s.lage(); if (L.zeitung) s.zeitungWeiter(); else if (L.wochenbericht) s.wochenberichtWeiter(); else if (L.seelsorge) { s.seelsorgeAblehnen(); s.seelsorgeSchliessen(); } else if (L.festAnfrage) s.festAbsagen(L.festAnfrage); }
    }
  };
  const menschen = [];
  for (let w = 0; w < 2; w++) {
    ok(s.stelleSetzen(key, 'hauptamt', 'pastor'));
    const Z = bisSonntag9(w);
    menschen.push(Z.besucher.length);
    ok(s.stelleSetzen(key, 'hauptamt', null));      // Leitung weg: der Gottesdienst fällt aus
  }
  assert.ok(menschen[1] - menschen[0] < 10, 'beim zweiten Versuch keine weiteren 10 Extra-Leute: ' + menschen);
}
// 9) Offenes Fest-Menü hält die Zeit an – auch im Tick-System (vorher lief die Zeit dort weiter, nur die Oberfläche stand)
{
  const z = neuesSpiel(() => 0.3);
  const { raeume, gruppe } = erkenneRaeume(z);
  z.feste = { gefragt: [], anfrage: 'test', plaene: {} };
  const t0 = z.minuten;
  zeitVorruecken(z, { liste: raeume, gruppe }, 120, () => 0.3);
  assert.equal(z.minuten, t0, 'Fest-Menü offen: Zeit steht');
  z.feste.anfrage = null;
  zeitVorruecken(z, { liste: raeume, gruppe }, 120, () => 0.3);
  assert.equal(z.minuten, t0 + 120, 'Fest-Menü zu: Zeit läuft');
}
console.log('Code-Prüfung (14.12.) bestanden.');
