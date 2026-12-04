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
import { FORSCHUNGEN } from '../src/inhalte/forschung.js';
import { BONI } from '../src/inhalte/buero.js';
import { SCHULUNGEN } from '../src/inhalte/schulungen.js';
import { TONRACK } from '../src/inhalte/moebel.js';

const SCHRITTE = Number(process.env.SCHRITTE) || 4000;
let saat = Number(process.env.SAAT) || 4242;
const zufall = () => (saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296;
const ganz = n => Math.floor(zufall() * n), wahl = liste => liste[ganz(liste.length)];

let s = spielStarten(null, zufall);
s.testGeld(20000);
const { w, h } = s.karte();
const unsinn = () => wahl([NaN, Infinity, -Infinity, 1e9, -1e9, 2.5]);   // 0.1.31: selten auch Unsinn statt Kästchen
const x = () => zufall() < 0.01 ? unsinn() : ganz(w + 4) - 2, y = () => zufall() < 0.01 ? unsinn() : ganz(h + 4) - 2;   // auch knapp außerhalb der Karte
const nahX = () => 8 + ganz(40), nahY = () => 6 + ganz(26);    // meistens dort, wo man wirklich baut
const moebel = s.moebelArten().map(m => m.id), typen = s.raumtypen().map(t => t.id);
const arten = ['gottesdienst', 'lobpreis', 'jugendgottesdienst', 'konfi', 'spielenachmittag', 'chorprobe', null];
const raeume = () => s.karte().raeume || [];
const forschungen = FORSCHUNGEN.map(f => f.id), boni = BONI.map(b => b.id), schulungen = SCHULUNGEN.map(x => x.id);
const plugins = TONRACK.plugins.map(p => p.id);
const person = () => wahl(s.karte().personen), slot = () => wahl(['vormittag', 'nachmittag', 'abend']);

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
  // 0.1.31: alle übrigen Befehle der Schalterwand
  ['strasseBauen', () => { const a = x(), b = y(); return s.strasseBauen(a, b, a + ganz(5), b); }],
  ['busAusbauen', () => s.busAusbauen()],
  ['werbekampagneKaufen', () => s.werbekampagneKaufen()],
  ['mitgliedsbeitragSetzen', () => s.mitgliedsbeitragSetzen(wahl([-5, 0, 7, 10, 25, 50, 80, 12.5, NaN]))],
  ['alleStuehleVerbessern', () => s.alleStuehleVerbessern(nahX(), nahY())],
  ['alleMoebelVerbessern', () => s.alleMoebelVerbessern(nahX(), nahY())],
  ['plakatKaufen', () => s.plakatKaufen()],
  ['aushangSetzen', () => s.aushangSetzen(nahX(), nahY(), ganz(5), ganz(3))],
  ['lagerZeitEntfernen', () => { const r = wahl(raeume()); if (r) return s.lagerZeitEntfernen(r.nr, ganz(4)); }],
  ['schichtHinzufuegen', () => { const r = wahl(raeume()); if (r) return s.schichtHinzufuegen(r.nr, ganz(7), slot()); }],
  ['schichtEntfernen', () => { const r = wahl(raeume()); if (r) return s.schichtEntfernen(r.nr, ganz(4)); }],
  ['fest', () => {
    const k = s.festOffen(); if (typeof k !== 'string') return;
    const info = s.festMenueInfo(k), r = wahl(info.raeume || []), h = wahl(info.hauptamtliche || []);
    if (zufall() < 0.3) return s.festAbsagen(k);
    return s.festPlanen(k, { slot: wahl(info.slots || []) && wahl(info.slots).id, raumNr: r && r.nr, leitung: h && h.id, art: wahl(arten), ehrenamt: (info.ehrenamtliche || []).map(e => e.id) });
  }],
  ['forschungStarten', () => s.forschungStarten(wahl(forschungen))],
  ['forschungAbbrechen', () => zufall() < 0.2 ? s.forschungAbbrechen() : undefined],
  ['bonusFreischalten', () => s.bonusFreischalten(wahl(boni))],
  ['schulungStarten', () => { const p = person(); if (p) return s.schulungStarten(p.id, wahl(schulungen)); }],
  ['schulungAbbrechen', () => { const p = person(); if (p && zufall() < 0.3) return s.schulungAbbrechen(p.id); }],
  ['multiplikatorKaufen', () => { const p = person(); if (p) return s.multiplikatorKaufen(p.id); }],
  ['seelsorge', () => { if (!s.seelsorgeOffen()) return; const w = ganz(3); return w === 0 ? s.seelsorgeAblehnen() : w === 1 ? s.seelsorgeRat(ganz(4)) : s.seelsorgeSchliessen(); }],
  ['rackEinbauen', () => s.rackEinbauen(nahX(), nahY(), wahl(['inear', 'controller', 'plugin', 'quatsch']), wahl(plugins))],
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
  // 0.1.31: alle übrigen Abfragen
  () => s.forschungInfo(), () => s.mitgliederInfo(), () => s.bekanntheitInfo(), () => s.kirchenjahrInfo(), () => s.baukosten(),
  () => s.einzugsgebietInfo(), () => s.evangelisationInfo(), () => s.torInfo(), () => s.gelaendeInfo(), () => s.wochenberichtInfo(),
  () => s.menschen(), () => s.menschenStatistik(), () => s.seelsorgeOffen(), () => s.uhr(),
  () => s.schaukastenInfo(x(), y()), () => s.maschineInfo(x(), y()), () => s.rackInfo(x(), y()), () => s.automatInfo(x(), y()),
  () => { const r = wahl(raeume()); return r ? [s.foyerInfo(r.nr), s.bueroInfo(r.nr), s.lagerInfo(r.nr), s.kaffeeRaumInfo(r.nr), s.raumtypWahl(r.nr)] : null; },
  () => { const p = person(); return p ? [s.personInfo(p.id), s.schulungenInfo(p.id)] : null; },
  () => { const m = wahl(s.menschen() || []); return m && m.id != null ? s.besucherInfo(m.id) : null; },
  () => { const k = s.festOffen(); return typeof k === 'string' ? s.festMenueInfo(k) : null; },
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
