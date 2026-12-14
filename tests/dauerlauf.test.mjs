// Dauerlauf (0.1.25): spielt ein NEUES Spiel im echten Betrieb mehrere Wochen durch – so, wie ein Spieler es bedient:
// nur über die Schalterwand (spiel.js), mit Dienstplan, Wochenzusammenfassung, Jugendpastor, Mindestgästen, Zeitung, Seelsorge und Festen.
// Die meisten älteren Tests laufen über tests/hilfen/ohne-erster.mjs ohne diese Dinge; dieser Test fängt Fehler, die erst im Zusammenspiel entstehen.
// Geprüft wird: kein Absturz, die Zeit bleibt nirgends hängen, der Gottesdienst findet jede Woche statt, es kommen Besucher und Geld,
// das Kirchkaffee verkauft, die Zahlen bleiben gültig, Speichern und Laden ergibt denselben Spielstand.
// Starten mit: node tests/dauerlauf.test.mjs
import assert from 'node:assert';
import { spielStarten } from '../src/kern/spiel.js';

const WOCHEN = 6;
let saat = 2026; const zufall = () => (saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296;   // fester „Würfel“: jeder Lauf ist gleich
const s = spielStarten(null, zufall);
const rn = (x, y) => s.raumNrBei(x, y), ok = (antwort, was) => assert.equal(antwort, 'ok', was);

// Woche 1: Gottesdienstraum (15 × 5 innen) mit Stühlen, Kanzel, Altar; Kirchkaffee daneben; Lager mit Regal; Gottesdienst sonntags
ok(s.wandBauen(10, 8, 26, 14), 'Gottesdienstraum'); s.tuerUmschalten(18, 14);
s.raumTypSetzen(rn(15, 11), 'gottesdienst');
ok(s.veranstaltungSetzen(rn(15, 11), 0, 'gottesdienst'), 'Gottesdienst einstellen');
for (let x = 14; x <= 25; x++) ok(s.moebelKaufen('stuhl', x, 12), 'Stuhl');
ok(s.moebelKaufen('kanzel', 11, 11), 'Kanzel'); ok(s.moebelKaufen('altar', 12, 11), 'Altar');
ok(s.wandBauen(26, 8, 32, 14), 'Kirchkaffee'); s.tuerUmschalten(26, 11); s.tuerUmschalten(29, 14);
s.raumTypSetzen(rn(29, 11), 'kirchkaffee');
ok(s.moebelKaufen('kaffeemaschine', 28, 9), 'Kaffeemaschine'); ok(s.moebelKaufen('theke', 30, 9), 'Theke');
ok(s.wandBauen(32, 8, 36, 12), 'Lager'); s.tuerUmschalten(34, 12);
s.raumTypSetzen(rn(34, 10), 'lager'); ok(s.moebelKaufen('regal', 33, 9), 'Regal');
s.lagerZeitHinzufuegen(rn(34, 10), 5, 'vormittag');
assert.equal(s.lage().status.fehlt, 'leitung', 'vor dem Einteilen fehlt nur noch die Leitung');

// Dienstplan füllen wie ein Spieler: Leitung, Musik, Theke, Logistik – wer gerade noch Schichten frei hat
function einteilen() {
  const d = s.dienstplan(), frei = id => { const p = s.dienstplan().personen.find(p => p.id === id); return p && p.belegt < p.max && !p.schulung; };
  const ha = d.personen.filter(p => p.art === 'hauptamt').map(p => p.id), ea = d.personen.filter(p => p.art === 'ehrenamt').map(p => p.id);
  for (const code of ['leitungHA', 'theke', 'regal', 'musik'])
    for (const t of d.termine) for (const st of t.stellen)
      if (st.code === code && !st.person) for (const id of st.wer === 'hauptamt' ? ha : ea) if (frei(id) && s.stelleSetzen(t.key, st.id, id) === 'ok') break;
}
einteilen();
assert.equal(s.lage().status.fehlt, undefined, 'mit Leitung im Dienstplan fehlt nichts mehr');

s.tempoSetzen(50);
const berichte = [], gesehen = { zeitung: 0, jugendpastor: 0, seelsorge: 0, fest: 0 };
for (let schritte = 0; berichte.length < WOCHEN; schritte++) {
  assert.ok(schritte < 400000, 'die Zeit hängt');
  if (s.tick(0.04)) continue;
  const L = s.lage();
  if (L.zeitung) { gesehen.zeitung++; s.zeitungWeiter(); }
  else if (L.wochenbericht) {
    const w = s.wochenberichtInfo();
    berichte.push({ lage: L, bericht: w });
    s.wochenberichtWeiter();
    if (L.konto >= 60 && !s.karte().moebel.some(m => m.art === 'gitarre')) ok(s.moebelKaufen('gitarre', 11, 9), 'Gitarre');
    einteilen();
  }
  else if (L.jugendpastor) { gesehen.jugendpastor++; s.jugendpastorWeiter(); einteilen(); }
  else if (L.seelsorge) { gesehen.seelsorge++; if (s.seelsorgeRat(0) !== 'ok') s.seelsorgeAblehnen(); s.seelsorgeSchliessen(); assert.equal(s.lage().seelsorge, null, 'Seelsorge-Fenster lässt sich schließen'); }
  else if (L.festAnfrage) { gesehen.fest++; if (s.festPlanen(L.festAnfrage, { raumNr: rn(15, 11), art: 'gottesdienst', leitung: 'pastor', slot: 'vormittag' }) !== 'ok') s.festAbsagen(L.festAnfrage); assert.equal(s.lage().festAnfrage, null, 'Fest-Menü lässt sich beantworten'); }
  else assert.fail('Die Zeit steht, ohne dass ein Fenster offen ist: ' + JSON.stringify(L.status));
}

// Jede Woche: Zahlen gültig, Gottesdienst hat stattgefunden, Besucher waren da
let tassen = 0;
berichte.forEach(({ lage: L, bericht: w }, i) => {
  for (const k of ['konto', 'bekanntheit', 'heiligkeit', 'bekannteBesucher']) assert.ok(Number.isFinite(L[k]) && L[k] >= 0, `Woche ${i + 1}: ${k} = ${L[k]}`);
  const gd = w.veranstaltungen.filter(v => v.art === 'gottesdienst' && v.tag === 6);
  assert.ok(gd.length >= 1, `Woche ${i + 1}: Sonntagsgottesdienst steht im Bericht`);
  assert.ok(gd.every(v => !v.ausgefallen), `Woche ${i + 1}: Gottesdienst ist nicht ausgefallen`);
  assert.ok(gd[0].besucher > 0, `Woche ${i + 1}: Besucher im Gottesdienst`);
  assert.ok(w.geld.summeEinnahmen > 0, `Woche ${i + 1}: Einnahmen`);
  tassen += w.geld.kaffee.tassen;
});
assert.ok(tassen > 0, 'das Kirchkaffee hat Kaffee verkauft');
assert.equal(gesehen.zeitung, 1, 'Zeitung vor dem ersten Gottesdienst');
assert.equal(gesehen.jugendpastor, 1, 'Jugendpastor kommt in Woche 3');
assert.ok(gesehen.seelsorge >= 2, 'Seelsorge-Anfragen kommen (14.12.2026: eine wartende Anfrage blockierte vorher alle weiteren)');
assert.ok(berichte.at(-1).lage.bekannteBesucher > berichte[0].lage.bekannteBesucher, 'die Gemeinde wächst');
assert.ok(berichte.at(-1).lage.personen.filter(p => p.art === 'ehrenamt').length >= 2, 'neue Ehrenamtliche');
assert.ok(s.zieleInfo().etappen[0].ziele.find(z => z.id === 'ersterGottesdienst').erreicht, 'Ziel „erster Gottesdienst“ ist abgehakt');

// Speichern und Laden: derselbe Spielstand kommt wieder heraus, und er läuft weiter
// (Beim Laden werden fehlende Angaben ergänzt, z. B. Skill-Fächer neuer Ehrenamtlicher – deshalb wird der einmal geladene Stand verglichen.)
const text = s.speicherText(), wieder = spielStarten(text, zufall), text2 = wieder.speicherText(), nochmal = spielStarten(text2, zufall);
const unterschiede = (a, b, pfad = '') => a === b ? [] : (a && b && typeof a === 'object' && typeof b === 'object')
  ? [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => unterschiede(a[k], b[k], pfad + '/' + k)) : [`${pfad}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`];
assert.deepEqual(unterschiede(JSON.parse(text2), JSON.parse(nochmal.speicherText())).slice(0, 12), [], 'Laden → Speichern → Laden → Speichern ergibt dasselbe');
const a = JSON.parse(text).zustand, b = JSON.parse(text2).zustand;
for (const k of ['minuten', 'konto', 'bekanntheit', 'heiligkeit']) assert.equal(b[k], a[k], `${k} bleibt beim Laden gleich`);
for (const k of ['besucher', 'personen', 'moebel', 'zellen']) assert.equal(b[k].length, a[k].length, `${k}: Anzahl bleibt beim Laden gleich`);
assert.deepEqual(b.dienst, a.dienst, 'Dienstplan bleibt beim Laden gleich');
wieder.tempoSetzen(50);
for (let i = 0; i < 300; i++) wieder.tick(0.04);
assert.ok(wieder.lage().stunde !== undefined && Number.isFinite(wieder.lage().konto));
// Einführung „Erste Schritte“ (0.1.33): ein normal aufgebautes Spiel hakt alle Schritte ab
const ef = wieder.einfuehrungInfo();
assert.ok(ef.fertig, 'Erste Schritte erledigt: ' + JSON.stringify(ef.schritte.filter(x => !x.erledigt)));
assert.doesNotThrow(() => { wieder.karte(); wieder.kalenderInfo(); wieder.kalenderInfo(-1); wieder.finanzInfo(); wieder.menschen(); wieder.mitgliederInfo(); wieder.dienstplan(); });
console.log(`dauerlauf.test.mjs: alles in Ordnung (${WOCHEN} Wochen, ${tassen} Tassen, Seelsorge ${gesehen.seelsorge}×, Feste ${gesehen.fest}×)`);
