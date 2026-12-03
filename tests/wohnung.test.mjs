// Pastoren-Wohnung und Heimgehen (Lukas, Update-Auftrag 0.1.28):
// - Ohne Wohnung kommt Pastor Harder 1 Stunde vor seiner ersten Schicht des Tages und geht 1 Stunde nach der letzten heim;
//   an Tagen ohne Schicht bleibt er daheim. Hat er noch gar keine Schicht im Dienstplan (neues Spiel), bleibt er da. Seelsorge nur, wenn er da ist.
// - Mit Wohnung (Raum „Pastoren-Wohnung“) ist er immer auf dem Gelände, wartet in der Wohnung und kann jederzeit Seelsorge machen.
//   Auch die Frau des Pastors bleibt dann außerhalb ihrer Schichten in der Wohnung.
// - Einrichtung (Sessel, Sofa, Bücherregal) bringt Boni für seine Seelsorge-Gespräche (inhalte/wohnung.js).
// Starten mit: node tests/wohnung.test.mjs
import assert from 'node:assert';
import { GRUNDSTUECK as G } from '../src/inhalte/umgebung.js';
import { WOHNUNG } from '../src/inhalte/wohnung.js';
import { SEELSORGE, SITUATIONEN } from '../src/inhalte/seelsorge.js';
import { wandRechteck, tuerUmschalten, erkenneRaeume, raumTypVon, pruefeRaum, typZuweisen, abriss } from '../src/kern/karte.js';
import { neuesSpiel as neuesSpielOhne, spielStarten } from './hilfen/ohne-erster.mjs';
import { zeitVorruecken, veranstaltungEinstellen } from '../src/kern/ablauf.js';
import { moebelKaufen } from '../src/kern/moebel.js';
import { dienstTermine, stelleSetzen, freiFuerGespraech, wohnungVon, anwesend } from '../src/kern/dienst.js';
import { wohnungBoni } from '../src/kern/wohnung.js';
import { raten, chanceVon } from '../src/kern/seelsorge.js';
import { seelsorgePunkte } from '../src/kern/skills.js';
import { neuerBesucher } from '../src/kern/besucher.js';
import { TAG_MIN } from '../src/kern/zeit.js';

function gemeinde() {
  const z = neuesSpielOhne(() => 0.9);
  z.schichtbetrieb = true; z.ortRuhig = true; z.konto = 5000;
  const aus = () => { const { raeume, gruppe } = erkenneRaeume(z); for (const r of raeume) { r.typ = raumTypVon(z, r); r.probleme = pruefeRaum(z, r, r.typ); } return { liste: raeume, gruppe }; };
  const raumBei = (x, y) => { const a = aus(); return a.liste[a.gruppe[x + y * z.w]]; };
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 10); tuerUmschalten(z, G.x + 2, G.y + 5);
  typZuweisen(z, raumBei(G.x + 5, G.y + 5), 'gottesdienst');
  veranstaltungEinstellen(z, raumBei(G.x + 5, G.y + 5), 'gottesdienst');
  const pastor = z.personen.find(p => p.id === 'pastor'), frau = z.personen.find(p => (p.daten || {}).name === 'Frau des Pastors');
  const wohnungBauen = () => {
    wandRechteck(z, G.x + 2, G.y + 10, G.x + 8, G.y + 16); tuerUmschalten(z, G.x + 2, G.y + 13);
    typZuweisen(z, raumBei(G.x + 4, G.y + 12), 'wohnung');
  };
  const wohnung = () => raumBei(G.x + 4, G.y + 12);
  const block = (art, tag, slot) => dienstTermine(z, aus()).find(t => t.art === art && t.tag === tag && t.slot === slot);
  return { z, aus, pastor, frau, wohnungBauen, wohnung, block };
}
const bis = (z, aus, minute) => { for (let i = 0; i < 100000 && z.minuten < minute - 1e-9; i++) zeitVorruecken(z, aus(), Math.min(5, minute - z.minuten), () => 0.5); };
const drin = (z, aus, p, r) => !p.daheim && aus().gruppe[p.x + p.y * z.w] === r.nr;

// 1) Ohne Wohnung: an einem Tag ohne Schicht daheim, mit Schicht 1 Stunde vorher da und 1 Stunde nachher wieder weg
{
  const { z, aus, pastor, block } = gemeinde();
  const ev = block('evangelisation', 1, 'nachmittag');   // Dienstag Nachmittag
  assert.equal(stelleSetzen(z, aus(), ev.key, 'platz0', pastor.id), 'ok');
  bis(z, aus, 12 * 60);                                   // Montag Mittag (Spiel beginnt 8 Uhr): keine Schicht
  assert.ok(pastor.daheim, 'Montag ohne Schicht daheim');
  assert.equal(freiFuerGespraech(z, aus(), pastor), false, 'keine Seelsorge, wenn er nicht da ist');
  bis(z, aus, ev.von - 70);
  assert.ok(pastor.daheim, 'kurz vor der Stunde vorher noch daheim');
  bis(z, aus, ev.von - 55);
  assert.ok(!pastor.daheim, 'eine Stunde vor der Schicht da');
  assert.equal(freiFuerGespraech(z, aus(), pastor), true, 'vor der Schicht frei für Gespräche');
  bis(z, aus, ev.von + 5);
  assert.equal(freiFuerGespraech(z, aus(), pastor), false, 'in der Schicht nicht frei');
  bis(z, aus, ev.bis + 50);
  assert.ok(!pastor.daheim, 'kurz nach der Schicht noch da');
  bis(z, aus, ev.bis + 70);
  assert.ok(pastor.daheim, 'eine Stunde nach der letzten Schicht daheim');
  assert.equal(anwesend(pastor, z.minuten, z, aus()), false);
}
// 2) Mit Wohnung: immer da (auch nachts), wartet in der Wohnung, jederzeit Seelsorge; Frau des Pastors ebenfalls dort
{
  const { z, aus, pastor, frau, wohnungBauen, wohnung } = gemeinde();
  assert.ok(frau, 'neues Spiel hat die Frau des Pastors');
  bis(z, aus, z.minuten + 10);                             // Spiel beginnt Montag 8 Uhr
  assert.ok(!pastor.daheim, 'ohne eingeplante Schicht bleibt der Pastor da (neues Spiel)');
  assert.ok(frau.daheim, 'Frau des Pastors ohne Wohnung daheim');
  wohnungBauen();
  assert.ok(wohnungVon(z, aus()), 'Wohnung ist fertig');
  bis(z, aus, TAG_MIN + 3 * 60);                           // Dienstag 3 Uhr nachts
  assert.ok(drin(z, aus, pastor, wohnung()), 'Pastor wartet in der Wohnung');
  assert.ok(drin(z, aus, frau, wohnung()), 'Frau des Pastors in der Wohnung');
  assert.equal(freiFuerGespraech(z, aus(), pastor), true, 'mit Wohnung jederzeit frei für Seelsorge');
  // Abriss: beide gehen wieder heim
  const r = wohnung(), xs = r.zellen.map(c => c % z.w), ys = r.zellen.map(c => (c / z.w) | 0);
  abriss(z, Math.min(...xs) - 1, Math.max(...ys) + 1, Math.max(...xs) + 1, Math.max(...ys) + 1);
  assert.equal(wohnungVon(z, aus()), null, 'Wohnung ist weg');
  bis(z, aus, TAG_MIN + 4 * 60);
  assert.ok(frau.daheim, 'nach dem Abriss wieder daheim');
}
// 3) Einrichtung: Boni nur für Pastor Harder und nur mit Wohnung; jedes Möbel zählt einmal
{
  const { z, aus, pastor, wohnungBauen, wohnung } = gemeinde();
  assert.deepEqual(wohnungBoni(z, aus(), pastor).moebel, [], 'ohne Wohnung keine Boni');
  wohnungBauen();
  const r = wohnung(), xs = r.zellen.map(c => c % z.w), ys = r.zellen.map(c => (c / z.w) | 0), x0 = Math.min(...xs), y0 = Math.min(...ys);
  assert.equal(moebelKaufen(z, 'sessel', x0 + 3, y0), 'ok');
  assert.equal(moebelKaufen(z, 'sessel', x0 + 4, y0), 'ok');
  assert.equal(moebelKaufen(z, 'buecherregal', x0 + 4, y0 + 4), 'ok');
  assert.equal(moebelKaufen(z, 'sofa', x0 + 2, y0 + 4), 'ok');
  const b = wohnungBoni(z, aus(), pastor);
  assert.deepEqual([...b.moebel].sort(), ['buecherregal', 'sessel', 'sofa']);
  assert.equal(b.chance, WOHNUNG.moebel.sessel.chance, 'zwei Sessel zählen einmal');
  assert.equal(b.haltungGut, WOHNUNG.moebel.sofa.haltungGut);
  assert.equal(b.erfahrung, WOHNUNG.moebel.buecherregal.erfahrung);
  assert.equal(wohnungBoni(z, aus(), z.personen.find(p => p.id !== 'pastor')).chance, 0, 'andere bekommen keine Boni');
  // Wirkung im Gespräch: Chance, Haltung bei gutem Rat, Erfahrung
  const rat = SITUATIONEN[0].raete[0];
  assert.equal(chanceVon(rat, 1, b.chance), Math.round((rat.chance + b.chance) * 1000) / 1000);
  const p = neuerBesucher(z, undefined, () => 0.3); z.besucher = [p];
  z.seelsorge.anfrage = { id: p.id, situation: SITUATIONEN[0].id, bei: pastor.id, phase: 'frage', ergebnis: null };
  assert.equal(raten(z, 0, () => 0, b), 'ok');
  const e = z.seelsorge.anfrage.ergebnis;
  assert.ok(e.gut);
  assert.equal(e.haltung, SEELSORGE.gut.haltung + b.haltungGut);
  assert.equal(seelsorgePunkte(z, pastor), SEELSORGE.erfahrung.gespraech + SEELSORGE.erfahrung.gutExtra + b.erfahrung);
}
// 4) Schalterwand: Raumart und Möbel sind sichtbar
{
  const s = spielStarten(null, () => 0.5);
  assert.ok(s.raumtypen().some(t => t.id === 'wohnung'));
  for (const id of Object.keys(WOHNUNG.moebel)) assert.equal(s.moebelArten().find(m => m.id === id).kategorie, 'wohnung', id);
}
// 5) Frau des Pastors (0.1.29): kommt sie als Gast in den Gottesdienst, läuft sie aus der Wohnung los, nicht vom Tor
{
  const { z, aus, pastor, frau, wohnungBauen, wohnung } = gemeinde();
  wohnungBauen();
  const v = dienstTermine(z, aus()).find(t => t.art === 'veranstaltung');
  assert.equal(stelleSetzen(z, aus(), v.key, 'hauptamt', pastor.id), 'ok');
  bis(z, aus, v.von - 30);
  const L = z.laeufe.find(x => (x.gaeste || []).some(g => g.id === frau.id));
  assert.ok(L, 'Frau des Pastors kommt als Gast');
  const g = L.gaeste.find(x => x.id === frau.id);
  assert.ok(g.start && aus().gruppe[g.start.x + g.start.y * z.w] === wohnung().nr, 'startet in der Wohnung');
}
console.log('Wohnungs-Tests bestanden.');
