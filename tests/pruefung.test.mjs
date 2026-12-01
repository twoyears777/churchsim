// Prüft die Korrekturen aus der Code-Prüfung vom 01.12.2026 – alles über die Schalterwand (wie die Oberfläche).
// Wand wird gebaut, wie sie bezahlt wird; Tor bleibt frei; Rückgängig ohne leere Schritte und nicht ins Minus;
// Bühne wirkt nur im Gottesdienstraum; Dienstplan bereinigt Überschneidungen und verwaiste Einträge; kaputter Spielstand.
// Starten mit: node tests/pruefung.test.mjs
import assert from 'node:assert';
import { GRUNDSTUECK as G } from '../src/inhalte/umgebung.js';
import { spielStarten, neuesSpiel } from './hilfen/ohne-erster.mjs';
import { SPEICHER_VERSION, raeumeAuswerten, spielstandLesen } from '../src/kern/spiel.js';
import { raumAusstattung } from '../src/kern/moebel.js';
import { personHinzufuegen } from '../src/kern/personen.js';

const wandZahl = s => { let n = 0; for (let y = 0; y < 42; y++) for (let x = 0; x < 64; x++) if (s.zelle(x, y) === 'wand') n++; return n; };
const laden = z => spielStarten(JSON.stringify({ version: SPEICHER_VERSION, zustand: z }), () => 0.5);

// 1) Wand: rückt sie neben zwei versetzte Wände, wird genau das Bezahlte gebaut (vorher: bezahlt, aber nichts gebaut)
{
  const s = spielStarten(null, () => 0.5), X = G.x, Y = G.y;
  s.wandBauen(X + 6, Y + 4, X + 10, Y + 9); s.wandBauen(X + 5, Y + 11, X + 9, Y + 16);
  assert.equal(s.moebelKaufen('stuhl', X + 9, Y + 18), 'ok');
  const k0 = s.lage().konto, w0 = wandZahl(s);
  assert.equal(s.wandBauen(X + 11, Y + 3, X + 16, Y + 18), 'ok');
  assert.equal((k0 - s.lage().konto) / 5, wandZahl(s) - w0, 'jedes bezahlte Wandstück steht');
  assert(wandZahl(s) > w0);
}
// 2) Tor: weder Stühle noch eine Wand dürfen es zubauen
{
  const s = spielStarten(null, () => 0.5), ty = G.y + G.h - 1;
  assert.equal(s.moebelKaufen('stuhl', G.tor.x, ty), 'tor');
  const v = s.wandVorschau(G.tor.x - 2, ty - 3, G.tor.x + 5, ty);
  assert(v.konflikte.length > 0, 'Vorschau zeigt den Konflikt');
  assert.equal(s.wandBauen(G.tor.x - 2, ty - 3, G.tor.x + 5, ty), 'konflikt');
  assert.equal(s.zelle(G.tor.x, ty), 'leer');
  assert.equal(s.moebelKaufen('stuhl', G.tor.x, ty - 1), 'ok', 'direkt hinter dem Tor darf etwas stehen');
}
// 3) Rückgängig: ein fehlgeschlagener Befehl legt keinen leeren Schritt an
{
  const s = spielStarten(null, () => 0.5), k0 = s.lage().konto;
  assert.equal(s.moebelKaufen('kanzel', G.x + 3, G.y + 3), 'ok');
  assert.notEqual(s.moebelKaufen('stuhl', 0, 0), 'ok');
  assert.equal(s.rueckgaengig(), true);
  assert.equal(s.moebelBei(G.x + 3, G.y + 3), null, 'das erste Rückgängig nimmt die Kanzel zurück');
  assert.equal(s.lage().konto, k0);
  assert.equal(s.rueckgaengig(), false);
}
// 4) Rückgängig eines Abrisses, dessen Geld schon ausgegeben ist: geht nicht (Konto bliebe sonst im Minus)
{
  const z = neuesSpiel(() => 0.5); z.konto = 650; z.heiligkeit = 1000;   // Wand 500 €, Abriss +250 €, Forschung 200 €
  const s = laden(z), X = G.x + 2, Y = G.y + 2;
  assert.equal(s.wandBauen(X, Y, X + 30, Y + 20), 'ok');
  s.abreissen(X, Y, X + 30, Y + 20);
  const nachAbriss = s.lage().konto;
  assert.equal(s.forschungStarten('sandwiches'), 'ok');
  const k = s.lage().konto;
  assert(k < nachAbriss - 150, 'Geld aus dem Abriss ist teils ausgegeben');
  assert.equal(s.rueckgaengig(), false);
  assert.equal(s.lage().konto, k);
}
// 5) Bühne: nach dem Umwidmen zum Gemeindesaal wirkt sie nicht mehr
{
  const s = spielStarten(null, () => 0.5); s.testGeld(5000);
  const X = G.x + 2, Y = G.y + 2;
  s.wandBauen(X, Y, X + 12, Y + 10); s.tuerUmschalten(X + 6, Y + 10);
  s.raumTypSetzen(0, 'gottesdienst');
  assert.equal(s.buehneBauen(X + 1, Y + 1, X + 11, Y + 3).ergebnis, 'ok');
  s.moebelKaufen('blumen', X + 2, Y + 2);
  const aus = () => { const z = JSON.parse(s.speicherText()).zustand, r = raeumeAuswerten(z).liste[0]; return raumAusstattung(z, r, []); };
  const gd = aus();
  assert(gd.buehne > 0 && gd.buehneGeld > 0);
  s.raumTypSetzen(0, 'gemeindesaal');
  const saal = aus();
  assert.equal(saal.buehne, 0); assert.equal(saal.buehneGeld, 0);
  assert(saal.haltung < gd.haltung, 'Blumen ohne Bühnen-Bonus');
}
// 6) Dienstplan: Verlegen einer Veranstaltung lässt keine überschneidenden Schichten stehen;
//    weggefallene und wieder angelegte Öffnungszeiten bringen niemanden über seine Schichten pro Woche
{
  const z = neuesSpiel(() => 0.5); z.schichtbetrieb = true; z.konto = 5000;
  const ea = personHinzufuegen(z, { name: 'Helfer', kuerzel: 'H', art: 'ehrenamt' });
  const s = laden(z), X = G.x + 2, Y = G.y + 2;
  s.wandBauen(X, Y, X + 16, Y + 8); s.tuerUmschalten(X, Y + 3);
  s.wandBauen(X + 16, Y, X + 24, Y + 8); s.tuerUmschalten(X + 16, Y + 3);
  const gdNr = s.raumNrBei(X + 3, Y + 3), kkNr = s.raumNrBei(X + 20, Y + 3);
  s.raumTypSetzen(gdNr, 'gottesdienst'); s.raumTypSetzen(kkNr, 'kirchkaffee');
  s.veranstaltungSetzen(s.raumNrBei(X + 3, Y + 3), 0, 'gottesdienst');
  for (let i = 0; i < 6; i++) s.moebelKaufen('stuhl', X + 4 + i, Y + 5);
  assert.equal(s.moebelKaufen('gitarre', X + 8, Y + 2), 'ok');
  assert.equal(s.moebelKaufen('kaffeemaschine', X + 18, Y + 2), 'ok');
  assert.equal(s.moebelKaufen('theke', X + 20, Y + 2), 'ok');
  const termin = f => s.dienstplan().termine.find(f);
  const belegt = () => s.dienstplan().personen.find(p => p.id === ea.id).belegt;
  const gd = termin(t => t.art === 'veranstaltung');
  assert.equal(s.stelleSetzen(gd.key, 'musik0', ea.id), 'ok');
  const ev = termin(t => t.art === 'evangelisation' && t.tag === 6 && t.slot === 'nachmittag');
  assert.equal(s.stelleSetzen(ev.key, 'platz0', ea.id), 'ok');
  assert.equal(belegt(), 2);
  assert.equal(s.terminSetzen(s.raumNrBei(X + 3, Y + 3), 0, 6, 'nachmittag'), 'ok');   // Gottesdienst auf So nachmittag
  assert.equal(belegt(), 1, 'nur noch eine der beiden gleichzeitigen Schichten');
  // Öffnungszeit Di nachmittag besetzen, wieder entfernen, 3 andere Schichten vergeben, Öffnungszeit wieder anlegen
  const kk = s.raumNrBei(X + 20, Y + 3);
  s.terminSetzen(s.raumNrBei(X + 3, Y + 3), 0, 6, 'vormittag');
  for (const t of s.dienstplan().termine) for (const st of t.stellen) if (st.person) s.stelleSetzen(t.key, st.id, null);
  assert.equal(s.schichtHinzufuegen(kk, 1, 'nachmittag'), 'ok');
  const ko = termin(t => t.art === 'kaffee' && t.tag === 1);
  assert(ko, 'Öffnungszeit hat Stellen');
  assert.equal(s.stelleSetzen(ko.key, ko.stellen[0].id, ea.id), 'ok');
  assert.equal(s.schichtEntfernen(kk, 0), 'ok');
  for (const tag of [2, 3, 4]) assert.equal(s.stelleSetzen(termin(t => t.art === 'evangelisation' && t.tag === tag && t.slot === 'vormittag').key, 'platz0', ea.id), 'ok');
  assert.equal(s.schichtHinzufuegen(kk, 1, 'nachmittag'), 'ok');
  assert(belegt() <= 3, 'höchstens 3 Schichten');
}
// 7) Spielstand mit unstimmiger Größe wird nicht geladen (würde sonst die Uhr endlos laufen lassen)
{
  const z = neuesSpiel(() => 0.5);
  assert(spielstandLesen(JSON.stringify({ version: SPEICHER_VERSION, zustand: z })));
  assert.equal(spielstandLesen(JSON.stringify({ version: SPEICHER_VERSION, zustand: { ...z, w: null } })), null);
  assert.equal(spielstandLesen('{"version":3,"zustand":{"zellen":[1,2]'), null);
}
console.log('Prüfungs-Tests (01.12.) bestanden.');
