// Entscheidungen aus dem Prüfbericht 0.1.24, festgelegt am 03.12.2026 von Claude (Gamestudio-Auftrag, Lukas kann ändern):
// 2.1 Ausfall: Abzug nur für die, für die die Veranstaltung gedacht war (unfertige Räume: gar keiner – siehe ablauf.js)
// 2.2 Rückgängig wird beim Verlassen des Bau-Modus geleert
// 2.3 Jugendpastor Jimmy leitet nur seine Veranstaltungen, auch nicht über die gemeinsame Stelle „Leitung“
// 2.4 Im Dienstplan gilt, wer an welchem Instrument eingeteilt ist (Bonus je Instrument, Lobpreis braucht jemanden an der Gitarre)
// Starten mit: node tests/entscheidungen.test.mjs
import assert from 'node:assert';
import { GRUNDSTUECK as G } from '../src/inhalte/umgebung.js';
import { spielStarten } from './hilfen/ohne-erster.mjs';
import { ausfallTrifft } from '../src/kern/ablauf.js';
import { darfLeiten, dienstTermine, stelleSetzen } from '../src/kern/dienst.js';
import { neuesSpiel as neuesSpielOhne } from './hilfen/ohne-erster.mjs';
import { wandRechteck, tuerUmschalten, erkenneRaeume, raumTypVon, pruefeRaum, typZuweisen } from '../src/kern/karte.js';
import { veranstaltungEinstellen, gottesdienstRaeume } from '../src/kern/ablauf.js';
import { moebelKaufen, instrumenteReihe, musikerBonus } from '../src/kern/moebel.js';
import { personHinzufuegen } from '../src/kern/personen.js';
import { skillsVon, musikLevel } from '../src/kern/skills.js';
import { MUSIK } from '../src/inhalte/moebel.js';

// 2.1
{
  const erw = { jugend: false }, jug = { jugend: true };
  assert.ok(ausfallTrifft(erw, 'gottesdienst') && ausfallTrifft(jug, 'gottesdienst'), 'Gottesdienst: alle');
  assert.ok(!ausfallTrifft(erw, 'konfi') && ausfallTrifft(jug, 'konfi'), 'Konfi: nur Jugendliche');
  assert.ok(!ausfallTrifft(erw, 'jugend') && ausfallTrifft(jug, 'jugend'), 'Jugendgottesdienst: nur Jugendliche');
  assert.ok(ausfallTrifft(erw, 'senioren') && !ausfallTrifft(jug, 'senioren'), 'Seniorennachmittag: nur Erwachsene');
}
// 2.2
{
  const s = spielStarten(null, () => 0.5);
  s.bauModus(true);
  assert.equal(s.moebelKaufen('stuhl', G.x + 6, G.y + 6), 'ok');
  s.bauModus(false); s.bauModus(true);
  assert.equal(s.rueckgaengig(), false, 'nach dem Verlassen des Bau-Modus nichts mehr rückgängig');
  assert.equal(s.moebelKaufen('stuhl', G.x + 7, G.y + 6), 'ok');
  assert.notEqual(s.rueckgaengig(), false, 'innerhalb einer Bau-Sitzung geht Rückgängig weiter');
}
// 2.3
{
  const jimmy = { id: 'x', daten: { art: 'hauptamt', leitet: ['jugend', 'lobpreis', 'konfi'] } };
  assert.ok(!darfLeiten(jimmy, 'spiele') && darfLeiten(jimmy, 'jugend'));
}
// 2.4
{
  const z = neuesSpielOhne(() => 0.9);
  z.schichtbetrieb = true; z.ortRuhig = true; z.konto = 5000;
  const aus = () => { const { raeume, gruppe } = erkenneRaeume(z); for (const r of raeume) { r.typ = raumTypVon(z, r); r.probleme = pruefeRaum(z, r, r.typ); } return { liste: raeume, gruppe }; };
  const raumBei = (x, y) => { const a = aus(); return a.liste[a.gruppe[x + y * z.w]]; };
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 10); tuerUmschalten(z, G.x + 2, G.y + 5);
  typZuweisen(z, raumBei(G.x + 5, G.y + 5), 'gottesdienst');
  const gd = () => raumBei(G.x + 5, G.y + 5);
  veranstaltungEinstellen(z, gd(), 'lobpreis');
  assert.equal(moebelKaufen(z, 'gitarre', G.x + 10, G.y + 3), 'ok');
  assert.equal(moebelKaufen(z, 'keyboard', G.x + 12, G.y + 3), 'ok');
  const ea = lv => { const p = personHinzufuegen(z, { name: 'M' + lv, kuerzel: 'M', art: 'ehrenamt' }); skillsVon(p).musik = lv * MUSIK.erfahrungProLevel; return p; };
  const schwach = ea(1), stark = ea(6);
  const v = dienstTermine(z, aus()).find(t => t.art === 'veranstaltung');
  const reihe = instrumenteReihe(z, gd()), iG = reihe.findIndex(x => x.art === 'gitarre'), iK = reihe.findIndex(x => x.art === 'keyboard');
  const g = () => gottesdienstRaeume(z, aus()).find(x => x.raum.nr === gd().nr).programm[0];
  // Nur das Keyboard besetzt: Lobpreis fehlt der Gitarrist
  assert.equal(stelleSetzen(z, aus(), v.key, `musik${iK}`, stark.id), 'ok');
  assert.equal(g().fehlt === 'gitarrist' || g().fehlt === 'leitung', true);
  assert.notEqual(g().fehlt, null);
  assert.ok(!g().dienst.plaetze[iG] && g().dienst.plaetze[iK] === stark);
  // Der Schwache an der Gitarre, der Starke am Keyboard: genau so wird gerechnet (nicht nach Level umsortiert)
  assert.equal(stelleSetzen(z, aus(), v.key, `musik${iG}`, schwach.id), 'ok');
  const d = g().dienst;
  assert.equal(d.plaetze[iG], schwach); assert.equal(d.plaetze[iK], stark);
  const soll = musikerBonus(musikLevel(schwach), reihe[iG]) + musikerBonus(musikLevel(stark), reihe[iK]);
  assert.ok(Math.abs(d.ausstattung.musikBonus - soll) < 1e-6, 'Bonus je Instrument laut Dienstplan');
  assert.equal(d.ausstattung.musiker, 2);
  assert.notEqual(g().fehlt, 'gitarrist');
}
console.log('Entscheidungs-Tests bestanden.');
