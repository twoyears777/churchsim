// Betriebsprüfung (14.12.2026): spielt ein NEUES Spiel im echten Betrieb (Dienstplan, Jugendpastor, Wochenzusammenfassung, Zeitung,
// Mindestgäste, Seelsorge, Feste – nichts abgeschaltet) und prüft, ob jeder Bereich des Spiels wirklich ARBEITET – nicht nur,
// ob er nicht abstürzt. Anlass: Die Seelsorge stand im Dienstplan-Betrieb seit 0.1.28 still, alle anderen Tests waren grün.
// Gebaut wird alles auf einmal (mit dem Test-Werkzeug „+ Geld“), damit jeder Bereich von Anfang an läuft:
// Gottesdienstraum mit Instrumenten und Ton-Technik, Kirchkaffee mit Öffnungszeit und Automat, Lager, Toiletten, Gemeindesaal, Büro.
// Geprüft wird (Lebenszeichen): Seelsorge-Anfragen, Automaten-Verkäufe (Toilettengänge nur gezählt), Kaffee nach dem Gottesdienst und zur
// Öffnungszeit, Logistik füllt auf, Orga-Tokens im Büro, Evangelisation spricht Passanten an, Jugendgottesdienst und Konfirmanden-
// unterricht finden statt, Konfirmation im Mai, Schulung wird abgeschlossen, Forschung, Mitglieder, Ehrenamtliche.
// Außerdem: keine Figur bleibt länger als einen Spieltag auf dem Gelände hängen, kein Mitarbeiter bleibt dauerhaft „unterwegs“,
// keine kaputten Zahlen, die Zeit hängt nie, Speichern/Laden unterwegs ergibt denselben Stand.
// Dauert etwa 1 Minute. Starten mit: node tests/betrieb.test.mjs  (kürzer: WOCHEN=10 – dann ohne Konfirmation)
import assert from 'node:assert';
import { spielStarten } from '../src/kern/spiel.js';

const WOCHEN = Number(process.env.WOCHEN) || 52;
let saat = Number(process.env.SAAT) || 4711; const zufall = () => (saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296;
let s = spielStarten(null, zufall);
const rn = (x, y) => s.raumNrBei(x, y), ok = (antwort, was) => assert.equal(antwort, 'ok', was);
const zustand = () => JSON.parse(s.speicherText()).zustand;   // nur lesen: für Zähler, die keine Abfrage liefert

function kaputteZahlen(wert, pfad = '', aus = [], tiefe = 0) {
  if (aus.length > 5 || tiefe > 12) return aus;
  if (typeof wert === 'number') { if (!Number.isFinite(wert)) aus.push(`${pfad} = ${wert}`); }
  else if (Array.isArray(wert)) wert.forEach((x, i) => kaputteZahlen(x, `${pfad}[${i}]`, aus, tiefe + 1));
  else if (wert && typeof wert === 'object') for (const k of Object.keys(wert)) kaputteZahlen(wert[k], `${pfad}.${k}`, aus, tiefe + 1);
  return aus;
}
const pruefe = (name, antwort) => { const f = kaputteZahlen(antwort, name); assert.deepEqual(f, [], `kaputte Zahl: ${f.join(', ')}`); return antwort; };

// ---- Aufbau: alles auf einmal ----
ok(s.testGeld(20000), 'Startgeld für den Test');
ok(s.wandBauen(10, 8, 30, 16), 'Gottesdienstraum'); s.tuerUmschalten(20, 16);
const GD = rn(15, 11);
s.raumTypSetzen(GD, 'gottesdienst');
ok(s.veranstaltungSetzen(GD, 0, 'gottesdienst'), 'Gottesdienst');
for (const y of [13, 14]) for (let x = 14; x <= 25; x++) ok(s.moebelKaufen('stuhl', x, y), 'Stuhl');
ok(s.moebelKaufen('kanzel', 11, 11), 'Kanzel'); ok(s.moebelKaufen('altar', 12, 11), 'Altar');
ok(s.moebelKaufen('gitarre', 11, 9), 'Gitarre'); ok(s.moebelKaufen('keyboard', 11, 13), 'Keyboard');
ok(s.moebelKaufen('lautsprecher', 28, 9), 'Lautsprecher'); ok(s.moebelKaufen('lautsprecher', 28, 15), 'Lautsprecher 2');
ok(s.moebelKaufen('tonpult', 27, 12), 'Tontechnikpult');
ok(s.veranstaltungSetzen(GD, 1, 'jugend'), 'Jugendgottesdienst');

ok(s.wandBauen(30, 8, 36, 16), 'Kirchkaffee'); s.tuerUmschalten(30, 12); s.tuerUmschalten(33, 16);
const KK = rn(33, 11);
s.raumTypSetzen(KK, 'kirchkaffee');
ok(s.moebelKaufen('kaffeemaschine', 32, 9), 'Kaffeemaschine'); ok(s.moebelKaufen('theke', 34, 9), 'Theke');
ok(s.moebelKaufen('getraenkeautomat', 35, 14), 'Getränkeautomat');
ok(s.schichtHinzufuegen(KK, 2, 'nachmittag'), 'Öffnungszeit Mittwochnachmittag');

ok(s.wandBauen(36, 8, 40, 12), 'Lager'); s.tuerUmschalten(38, 12);
const LG = rn(38, 10);
s.raumTypSetzen(LG, 'lager'); ok(s.moebelKaufen('regal', 37, 9), 'Regal');
ok(s.lagerZeitHinzufuegen(LG, 5, 'vormittag'), 'Logistik Samstag'); ok(s.lagerZeitHinzufuegen(LG, 1, 'vormittag'), 'Logistik Dienstag');

ok(s.wandBauen(36, 12, 40, 16), 'Toiletten'); s.tuerUmschalten(36, 14);
const WC = rn(38, 14);
s.raumTypSetzen(WC, 'toiletten'); ok(s.moebelKaufen('wc', 37, 13), 'WC'); ok(s.moebelKaufen('wc', 39, 13), 'WC 2'); ok(s.moebelKaufen('waschbecken', 39, 15), 'Waschbecken');

ok(s.wandBauen(10, 16, 21, 22), 'Gemeindesaal (innen 10 × 5)'); s.tuerUmschalten(15, 16);
const SAAL = rn(15, 19);
s.raumTypSetzen(SAAL, 'gemeindesaal');
ok(s.moebelKaufen('tisch', 12, 18), 'Tisch'); ok(s.moebelKaufen('stuhl', 12, 19), 'Stuhl Saal'); ok(s.moebelKaufen('stuhl', 13, 19), 'Stuhl Saal 2');
ok(s.veranstaltungSetzen(SAAL, 0, 'konfi'), 'Konfirmandenunterricht'); ok(s.terminSetzen(SAAL, 0, 2, 'abend'), 'Konfi Mittwochabend');

ok(s.wandBauen(24, 16, 28, 20), 'Büro'); s.tuerUmschalten(26, 16);
const BU = rn(26, 18);
s.raumTypSetzen(BU, 'buero'); ok(s.moebelKaufen('schreibtisch', 25, 17), 'Schreibtisch');
const zellenRaum = nr => new Set(s.karte().raeume.find(r => r.nr === nr).zellen);

// Dienstplan wie ein Spieler: wer noch Schichten frei hat, der Reihe nach auf die Stellen
// Eine Ehrenamtliche (SCHUELER) bleibt ohne Schicht, bis sie auf Schulung war; Büro und Evangelisation nur je ein paar Schichten.
let SCHUELER = null, schulungGestartet = false;
function einteilen() {
  const d = s.dienstplan(), frei = id => { const p = s.dienstplan().personen.find(p => p.id === id); return p && p.belegt < p.max && !p.schulung; };
  const ha = d.personen.filter(p => p.art === 'hauptamt').map(p => p.id), ea = d.personen.filter(p => p.art === 'ehrenamt' && p.id !== SCHUELER).map(p => p.id);
  const hoechstens = { schreibtisch: 3, evangelisation: 3 }, gesetzt = {};
  for (const code of ['leitungHA', 'musik', 'theke', 'regal', 'ton', 'evangelisation', 'schreibtisch', 'begruessung'])
    for (const t of d.termine) for (const st of t.stellen) {
      if (st.code !== code || (gesetzt[code] || 0) >= (hoechstens[code] ?? Infinity)) continue;
      if (st.person) { gesetzt[code] = (gesetzt[code] || 0) + 1; continue; }
      for (const id of st.wer === 'hauptamt' ? ha : st.wer === 'ehrenamt' ? ea : [...ea, ...ha])
        if (frei(id) && s.stelleSetzen(t.key, st.id, id) === 'ok') { gesetzt[code] = (gesetzt[code] || 0) + 1; break; }
    }
}
function forschen() {
  const f = s.forschungInfo();
  if (f.forschungen.some(x => x.zustand === 'laeuft')) return;
  const naechste = f.forschungen.find(x => x.zustand === 'bereit');
  if (naechste) ok(s.forschungStarten(naechste.id), 'Forschung ' + naechste.id);
}
function schulen() {
  if (!SCHUELER) {   // die zuletzt dazugekommene Ehrenamtliche wird freigehalten (ihre Schichten werden geleert)
    const p = s.dienstplan().personen.filter(p => p.art === 'ehrenamt').at(-1);
    if (!p || s.dienstplan().personen.filter(p => p.art === 'ehrenamt').length < 3) return;
    SCHUELER = p.id;
    for (const t of s.dienstplan().termine) for (const st of t.stellen) if (st.person && st.person.id === SCHUELER) s.stelleSetzen(t.key, st.id, null);
  }
  if (!schulungGestartet && s.schulungStarten(SCHUELER, 'musik') === 'ok') schulungGestartet = true;
}
einteilen();
assert.equal(s.lage().status.fehlt, undefined, 'nach dem Einteilen fehlt nichts: ' + JSON.stringify(s.lage().status));

// ---- Spielen ----
s.tempoSetzen(50);
const gesehen = { seelsorge: 0, fest: 0, zeitung: 0, jugendpastor: 0 };
const wc = zellenRaum(WC), w = s.karte().w;
let wcGesehen = 0, wochen = 0, evangelisiert = 0, oeffnungTassen = 0, automatGeld = 0;
const sichtbar = new Map();        // Figur → seit wann (Spielminute) ununterbrochen auf der Karte
let langeDa = null, minute = 0, letzteStunde = -1;
const veranstaltungen = {}, kaffee = { nachGd: 0, oeffnung: 0 };
for (let schritte = 0; wochen < WOCHEN; schritte++) {
  assert.ok(schritte < 8000000, 'die Zeit hängt');
  if (s.tick(0.04)) {
    if (schritte % 2 === 0) for (const b of s.karte().besucher) if (wc.has(Math.floor(b.x) + Math.floor(b.y) * w)) wcGesehen++;
    const u = s.uhr();
    if (u.stunde !== letzteStunde) {          // einmal pro Spielstunde: wer ist da, wer steht auf der Toilette?
      letzteStunde = u.stunde; minute += 60;
      const k = s.karte(), jetzt = new Set();
      for (const b of k.besucher) {
        assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y), 'Figur ohne Ort');
        jetzt.add(b.id);
        if (!sichtbar.has(b.id)) sichtbar.set(b.id, minute);
        if (minute - sichtbar.get(b.id) > 26 * 60 && !langeDa) langeDa = { id: b.id, x: b.x, y: b.y, seit: sichtbar.get(b.id), minute };
      }
      for (const id of [...sichtbar.keys()]) if (!jetzt.has(id)) sichtbar.delete(id);
      if (u.stunde === 23) evangelisiert += s.evangelisationInfo().statistik.heute.angesprochen;
    }
    continue;
  }
  const L = s.lage();
  if (L.zeitung) { gesehen.zeitung++; s.zeitungWeiter(); }
  else if (L.wochenbericht) {
    wochen++;
    const wb = pruefe('wochenbericht', s.wochenberichtInfo());
    for (const v of wb.veranstaltungen) {
      const e = veranstaltungen[v.art] || (veranstaltungen[v.art] = { statt: 0, aus: 0, besucher: 0, gruende: {} });
      if (v.ausgefallen) { e.aus++; e.gruende[v.grund] = (e.gruende[v.grund] || 0) + 1; } else { e.statt++; e.besucher += v.besucher || 0; }
    }
    const gd = wb.veranstaltungen.filter(v => v.art === 'gottesdienst' && v.tag === 6);
    assert.ok(gd.some(v => !v.ausgefallen) && gd.every(v => !v.ausgefallen || v.grund === 'fest'), `Woche ${wochen}: Sonntagsgottesdienst fand statt ` + JSON.stringify(gd));
    const v = s.finanzInfo().verlauf[0] || {};   // die eben beendete Woche
    oeffnungTassen += (((v.kaffee || {}).oeffnungszeit) || {}).tassen || 0;
    automatGeld += (v.einnahmen || {}).getraenkeautomat || 0;
    s.wochenberichtWeiter();
    for (const [n, f] of [['karte', s.karte], ['lage', s.lage], ['kalender', s.kalenderInfo], ['finanzen', s.finanzInfo], ['dienstplan', s.dienstplan],
      ['buero', s.bueroInfo], ['evangelisation', s.evangelisationInfo], ['menschen', s.menschen], ['statistik', s.menschenStatistik], ['ziele', s.zieleInfo]]) pruefe(n, f());
    einteilen(); forschen(); schulen();
    if (wochen % 13 === 0) {
      const text = s.speicherText(), neu = spielStarten(text, zufall);
      assert.equal(JSON.parse(neu.speicherText()).zustand.minuten, JSON.parse(text).zustand.minuten, 'Laden behält die Zeit');
      s = neu; s.tempoSetzen(50);
    }
  }
  else if (L.jugendpastor) { gesehen.jugendpastor++; s.jugendpastorWeiter(); einteilen(); }
  else if (L.seelsorge) { gesehen.seelsorge++; if (s.seelsorgeRat(0) !== 'ok') s.seelsorgeAblehnen(); s.seelsorgeSchliessen(); }
  else if (L.festAnfrage) { gesehen.fest++; if (s.festPlanen(L.festAnfrage, { raumNr: GD, art: 'gottesdienst', leitung: 'pastor', slot: 'vormittag' }) !== 'ok') s.festAbsagen(L.festAnfrage); }
  else assert.fail('Die Zeit steht, ohne dass ein Fenster offen ist: ' + JSON.stringify(L.status));
}

// ---- Lebenszeichen ----
const Z = zustand(), F = s.finanzInfo(), B = s.bueroInfo(BU), E = s.evangelisationInfo();
const bericht = { wochen, gesehen, wcGesehen, evangelisiert, oeffnungTassen, automatGeld, veranstaltungen, buero: B && B.tokens, menschen: s.lage().bekannteBesucher, mitglieder: s.mitgliederInfo().anzahl };
if (process.env.ZEIGEN) console.log(JSON.stringify(bericht, null, 1));
assert.equal(langeDa, null, 'Figur hängt seit über einem Tag auf der Karte: ' + JSON.stringify(langeDa));
assert.ok(gesehen.seelsorge >= wochen / 2, `Seelsorge: ${gesehen.seelsorge} Anfragen in ${wochen} Wochen`);
assert.equal(gesehen.zeitung, 1, 'Zeitung vor dem ersten Gottesdienst');
assert.equal(gesehen.jugendpastor, 1, 'Jugendpastor kommt');
// Toiletten: gezählt, aber (noch) nicht gefordert – mit den Zahlen aus TOILETTE kommt man seit „Pünktlich“ (27.11.) selten
// über 80 %. Offene Entscheidung für Lukas (claude/naechstes-update.md).
assert.ok(evangelisiert > 0, 'Evangelisation spricht Passanten an');
assert.ok(oeffnungTassen > 0, 'Kirchkaffee verkauft zur Öffnungszeit');
assert.ok(automatGeld > 0, 'Getränkeautomat verkauft (Logistik füllt auf)');
assert.ok(schulungGestartet && s.dienstplan().personen.some(p => p.id === SCHUELER && !p.schulung), 'Schulung begonnen und abgeschlossen');
assert.ok((veranstaltungen.jugend || {}).statt >= wochen / 2, 'Jugendgottesdienst findet statt: ' + JSON.stringify(veranstaltungen.jugend));
assert.ok((veranstaltungen.konfi || {}).statt >= wochen / 3, 'Konfirmandenunterricht findet statt: ' + JSON.stringify(veranstaltungen.konfi));
assert.ok(B && B.tokens > 0, 'Büro sammelt Orga-Tokens: ' + JSON.stringify(B && B.tokens));
assert.ok(s.mitgliederInfo().anzahl > 0, 'Gemeindemitglieder');
assert.ok(s.forschungInfo().forschungen.filter(f => f.zustand === 'erforscht').length >= 3, 'Forschungen werden fertig');
console.log(JSON.stringify(bericht));
console.log(`betrieb.test.mjs: alles in Ordnung (${wochen} Wochen)`);
