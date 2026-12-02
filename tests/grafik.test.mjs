// Grafik-Engine (0.1.26): prüft den Einbau, soweit das ohne Browser geht.
// - karte() liefert die Auskunft „laeufe“ (welche Veranstaltung läuft in welchem Raum, Anteil 0–1)
// - die Überlagerung (zeichne mit engine: true) läuft ohne Absturz und malt keine Welt mehr
// - die Dateien der Engine und des Anschlusses lassen sich laden (fängt Tippfehler in der Kopie unter grafik/)
// Starten mit: node tests/grafik.test.mjs
import assert from 'node:assert';
import { spielStarten } from '../src/kern/spiel.js';
import { zeichne } from '../src/ansicht/zeichnen.js';

const s = spielStarten(null), rn = (x, y) => s.raumNrBei(x, y);
assert.deepEqual(s.karte().laeufe, [], 'ohne Veranstaltung ist die Liste leer');
assert.equal(s.wandBauen(10, 8, 26, 14), 'ok'); s.tuerUmschalten(18, 14); s.raumTypSetzen(rn(15, 11), 'gottesdienst');
assert.equal(s.veranstaltungSetzen(rn(15, 11), 0, 'gottesdienst'), 'ok');
for (let x = 14; x <= 25; x++) s.moebelKaufen('stuhl', x, 12);
s.moebelKaufen('kanzel', 11, 11); s.moebelKaufen('altar', 12, 11);
// Leitung in den Dienstplan (wie ein Spieler), Fenster wegklicken, bis der Gottesdienst läuft
const d = s.dienstplan(), ha = d.personen.filter(p => p.art === 'hauptamt').map(p => p.id);
for (const t of d.termine) for (const st of t.stellen) if (st.code === 'leitungHA' && !st.person) for (const id of ha) if (s.stelleSetzen(t.key, st.id, id) === 'ok') break;
s.tempoSetzen(50); let gesehen = null;
for (let i = 0; i < 6000 && !gesehen; i++) {
  if (!s.tick(0.04)) { const L = s.lage(); if (L.zeitung) s.zeitungWeiter(); else if (L.wochenbericht) s.wochenberichtWeiter(); else if (L.jugendpastor) s.jugendpastorWeiter(); else if (L.seelsorge) { s.seelsorgeAblehnen(); s.seelsorgeSchliessen(); } else if (L.festAnfrage) s.festAbsagen(L.festAnfrage); }
  const l = s.karte().laeufe; if (l.length) gesehen = l[0];
}
assert.ok(gesehen, 'während des Gottesdienstes steht er in laeufe');
assert.equal(gesehen.art, 'gottesdienst'); assert.equal(gesehen.raum, rn(15, 11), 'der Raum ist die Raumnummer');
assert.ok(gesehen.anteil >= 0 && gesehen.anteil <= 1, 'Anteil liegt zwischen 0 und 1');

// Schein-Zeichenfläche: merkt sich, wie oft gefüllt wurde
let gefuellt = 0;
const ctx = new Proxy({}, { get: (z, name) => name === 'measureText' ? () => ({ width: 10 }) : name === 'fillRect' || name === 'fill' ? () => { gefuellt++; } : name === 'createLinearGradient' || name === 'createRadialGradient' ? () => ({ addColorStop() {} }) : typeof name === 'string' && /^[a-z]/.test(name) && !['fillStyle', 'strokeStyle', 'lineWidth', 'font', 'textAlign', 'textBaseline', 'globalAlpha', 'lineJoin', 'lineCap', 'roundRect'].includes(name) ? () => {} : undefined, set: () => true });
zeichne(ctx, s.karte(), { k: 20, ox: 0, oy: 0 }, {}); const alles = gefuellt; gefuellt = 0;
zeichne(ctx, s.karte(), { k: 20, ox: 0, oy: 0 }, { engine: true, raster: true });
assert.ok(alles > 500, 'ohne Engine wird die Welt gemalt'); assert.ok(gefuellt < alles / 10, `mit Engine malt die Überlagerung keine Welt mehr (${gefuellt} statt ${alles} Füllungen)`);

globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
const anschluss = await import('../grafik/anschluss/churchsim.js'), katalog = await import('../grafik/src/katalog/alle.js');
await import('../grafik/src/engine.js'); await import('../grafik/src/figur/figur.js');
assert.equal(typeof anschluss.churchsimAnsicht, 'function'); assert.ok(katalog.KATALOG.length >= 200, 'der Katalog ist vollständig kopiert');
for (const art of ['stuhl', 'kanzel', 'altar', 'kaffeemaschine', 'theke', 'tisch', 'regal', 'wc_kabine', 'waschbecken', 'schreibtisch', 'garderobe', 'infotisch', 'getraenkeautomat', 'snackautomat', 'sandwichmaker', 'gitarre', 'keyboard', 'schlagzeug', 'bass', 'egitarre', 'mikrofon', 'klavier', 'lautsprecher', 'subwoofer', 'tonpult', 'tonrack', 'blumen', 'gruenpflanze', 'busch', 'hecke', 'blumenbeet', 'bank', 'laterne', 'baum', 'schaukasten', 'parkplatz'])
  assert.ok(katalog.KATALOG.some(a => a.id === art), `Möbel „${art}“ hat eine Grafik im Katalog`);
// 0.1.27: Der Start darf nicht davon abhängen, dass die Seite die Zeichenfläche der Engine schon enthält
// (nach einem Update zeigt der Browser kurz noch die alte Seite) – er legt sie notfalls selbst an.
const { readFileSync } = await import('node:fs');
const start = readFileSync(new URL('../src/oberflaeche/start.js', import.meta.url), 'utf8');
assert.ok(start.includes("createElement('canvas')") && !/\$\('karteGrafik'\)\./.test(start), 'start.js legt #karteGrafik selbst an und greift nie ungeprüft darauf zu');
console.log('grafik: alles ok');
