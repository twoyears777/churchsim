// Zufallsbedienung (0.1.30): bedient ein neues Spiel tausende Male zufällig über die Schalterwand – wie ein Spieler, der wild
// herumklickt: Wände ziehen, abreißen, Türen und Fenster, Möbel kaufen und verbessern, Raumtypen und Veranstaltungen setzen,
// Dienstplan ändern, Rückgängig, Bau-Modus an/aus, Zeit laufen lassen, Speichern und Laden. Geprüft wird:
// - kein Absturz bei irgendeinem Befehl oder einer Abfrage (auch an Kästchen am Kartenrand und außerhalb)
// - keine kaputten Zahlen (NaN/Unendlich) in den Antworten, das Konto wird durch Bauen nie negativ
// - Speichern und Laden geht jederzeit
// Mit fester Saat – ein gefundener Fehler lässt sich also wiederholen. Starten mit: node tests/zufallsbedienung.test.mjs
// (länger: SCHRITTE=20000 node tests/zufallsbedienung.test.mjs, andere Saat: SAAT=5 …)
import assert from 'node:assert';
import { spielStarten } from '../src/kern/spiel.js';

const SCHRITTE = Number(process.env.SCHRITTE) || 4000;
let saat = Number(process.env.SAAT) || 4242;
const zufall = () => (saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296;
const ganz = n => Math.floor(zufall() * n), wahl = liste => liste[ganz(liste.length)];

let s = spielStarten(null, zufall);
s.testGeld(20000);
const { w, h } = s.karte();
const x = () => ganz(w + 4) - 2, y = () => ganz(h + 4) - 2;   // auch knapp außerhalb der Karte
const nahX = () => 8 + ganz(40), nahY = () => 6 + ganz(26);    // meistens dort, wo man wirklich baut
const moebel = s.moebelArten().map(m => m.id), typen = s.raumtypen().map(t => t.id);
const arten = ['gottesdienst', 'lobpreis', 'jugendgottesdienst', 'konfi', 'spielenachmittag', 'chorprobe', null];
const raeume = () => s.karte().raeume || [];

function kaputteZahlen(wert, pfad = '', aus = [], tiefe = 0) {
  if (aus.length > 5 || tiefe > 12) return aus;
  if (typeof wert === 'number') { if (!Number.isFinite(wert)) aus.push(`${pfad} = ${wert}`); }
  else if (Array.isArray(wert)) wert.forEach((v, i) => kaputteZahlen(v, `${pfad}[${i}]`, aus, tiefe + 1));
  else if (wert && typeof wert === 'object') for (const k of Object.keys(wert)) kaputteZahlen(wert[k], `${pfad}.${k}`, aus, tiefe + 1);
  return aus;
}

const befehle = [
  ['wandBauen', () => { const a = nahX(), b = nahY(); return s.wandBauen(a, b, a + ganz(12), b + ganz(10)); }],
  ['abreissen', () => { const a = nahX(), b = nahY(); return s.abreissen(a, b, a + ganz(6), b + ganz(6)); }],
  ['tuerUmschalten', () => s.tuerUmschalten(nahX(), nahY())],
  ['fensterUmschalten', () => s.fensterUmschalten(nahX(), nahY())],
  ['moebelKaufen', () => s.moebelKaufen(wahl(moebel), nahX(), nahY(), zufall() < 0.3)],
  ['moebelVerbessern', () => s.moebelVerbessern(nahX(), nahY())],
  ['stuhlVerbessern', () => s.stuhlVerbessern(nahX(), nahY())],
  ['wegBauen', () => { const a = x(), b = y(); return s.wegBauen(a, b, a + ganz(5), b); }],
  ['buehneBauen', () => { const a = nahX(), b = nahY(); return s.buehneBauen(a, b, a + ganz(4), b + ganz(3)); }],
  ['raumTypSetzen', () => { const r = wahl(raeume()); if (r) return s.raumTypSetzen(r.nr, wahl(typen)); }],
  ['veranstaltungSetzen', () => { const r = wahl(raeume()); if (r) return s.veranstaltungSetzen(r.nr, ganz(3), wahl(arten)); }],
  ['terminSetzen', () => { const r = wahl(raeume()); if (r) return s.terminSetzen(r.nr, ganz(3), ganz(7), wahl(['vormittag', 'nachmittag', 'abend'])); }],
  ['stelleSetzen', () => {
    const d = s.dienstplan(), t = wahl(d.termine), p = wahl(d.personen);
    if (t && t.stellen.length) { const st = wahl(t.stellen); return s.stelleSetzen(t.key, st.id, zufall() < 0.2 ? null : p && p.id); }
  }],
  ['personVersetzen', () => { const p = wahl(s.karte().personen); if (p) return s.personVersetzen(p.id, x(), y()); }],
  ['rueckgaengig', () => s.rueckgaengig()],
  ['bauModus', () => s.bauModus(zufall() < 0.5)],
  ['lagerZeit', () => { const r = wahl(raeume()); if (r) return s.lagerZeitHinzufuegen(r.nr, ganz(7), wahl(['vormittag', 'nachmittag', 'abend'])); }],
  ['zeit', () => { s.tempoSetzen(wahl([1, 10, 50])); for (let i = 0; i < 20; i++) s.tick(1 / 30); }],
  ['weiter', () => { const l = s.lage(); if (l.zeitung) s.zeitungWeiter(); if (l.wochenbericht) s.wochenberichtWeiter(); if (l.jugendpastor) s.jugendpastorWeiter(); }],
  ['speichernLaden', () => {   // was gespeichert wird, kommt beim Laden genauso wieder heraus
    const text = s.speicherText(); s = spielStarten(text, zufall);
    assert.equal(s.speicherText(), text, 'Speichern – Laden – Speichern ergibt denselben Spielstand');
  }],
];
const abfragen = [
  () => s.karte(), () => s.lage(), () => s.dienstplan(), () => s.finanzInfo(), () => s.kalenderInfo(), () => s.zieleInfo(),
  () => s.zelle(x(), y()), () => s.moebelBei(x(), y()), () => s.stuhlInfo(x(), y()), () => s.moebelStufeInfo(x(), y()),
  () => s.wandVorschau(nahX(), nahY(), nahX(), nahY()), () => s.moebelVorschau(wahl(moebel), x(), y()),
  () => { const r = wahl(raeume()); return r ? s.raumInfo(r.nr) : null; },
];

const gezaehlt = {}, antworten = {};
for (let i = 0; i < SCHRITTE; i++) {
  const [name, tun] = wahl(befehle);
  const kontoVorher = s.lage().konto;
  let antwortBefehl;
  try { antwortBefehl = tun(); } catch (e) { e.message = `Schritt ${i}, Befehl ${name}: ${e.message}`; throw e; }
  gezaehlt[name] = (gezaehlt[name] || 0) + 1;
  if (typeof antwortBefehl === 'string') { const k = name + ':' + antwortBefehl; antworten[k] = (antworten[k] || 0) + 1; }
  if (name !== 'zeit' && name !== 'speichernLaden' && kontoVorher >= 0) assert.ok(s.lage().konto >= 0, `Schritt ${i}: ${name} macht das Konto negativ (${s.lage().konto})`);
  if (i % 10 === 0) for (const frage of abfragen) {
    let antwort;
    try { antwort = frage(); } catch (e) { e.message = `Schritt ${i} nach ${name}, Abfrage ${frage}: ${e.message}`; throw e; }
    const f = kaputteZahlen(antwort);
    assert.deepEqual(f, [], `Schritt ${i} nach ${name}: kaputte Zahl in ${frage}: ${f.join(', ')}`);
  }
}
console.log(`zufallsbedienung.test.mjs: alles in Ordnung (${SCHRITTE} Schritte, ${raeume().length} Räume, ${s.karte().moebel.length} Möbel)`);
if (process.env.ZEIGEN) console.log(antworten);
