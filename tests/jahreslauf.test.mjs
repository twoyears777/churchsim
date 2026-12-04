// Jahreslauf (0.1.29): spielt ein NEUES Spiel ein ganzes Spieljahr (52 Wochen) im echten Betrieb – nur über die Schalterwand –
// und baut dabei wie ein Spieler aus (mehr Stühle, Toiletten, Gemeindesaal, Büro, Forschung). Geprüft wird nach jedem Schritt der Uhr
// stichprobenartig und jede Woche vollständig:
// - kein Absturz in Tick und Abfragen (karte, lage, kalenderInfo, finanzInfo, dienstplan, menschen, …)
// - keine kaputten Zahlen (NaN/Unendlich) in irgendeiner Antwort, Figuren stehen auf der Karte
// - die Zeit hängt nie, der Gottesdienst findet statt, Speichern/Laden unterwegs ergibt denselben Spielstand
// - Leistung: wie lange eine Spielwoche zum Rechnen braucht (Ausgabe am Ende)
// Dauert etwa 1–3 Minuten. Starten mit: node tests/jahreslauf.test.mjs  (kürzer: WOCHEN=10 node tests/jahreslauf.test.mjs)
import assert from 'node:assert';
import { spielStarten } from '../src/kern/spiel.js';

const WOCHEN = Number(process.env.WOCHEN) || 52;
let saat = 777; const zufall = () => (saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296;
let s = spielStarten(null, zufall);
const rn = (x, y) => s.raumNrBei(x, y), ok = (antwort, was) => assert.equal(antwort, 'ok', was);

// Sucht in einer Antwort nach kaputten Zahlen (NaN, Unendlich) und meldet den Pfad
function kaputteZahlen(wert, pfad = '', aus = [], tiefe = 0) {
  if (aus.length > 5 || tiefe > 12) return aus;
  if (typeof wert === 'number') { if (!Number.isFinite(wert)) aus.push(`${pfad} = ${wert}`); }
  else if (Array.isArray(wert)) wert.forEach((x, i) => kaputteZahlen(x, `${pfad}[${i}]`, aus, tiefe + 1));
  else if (wert && typeof wert === 'object') for (const k of Object.keys(wert)) kaputteZahlen(wert[k], `${pfad}.${k}`, aus, tiefe + 1);
  return aus;
}
const pruefe = (name, antwort) => { const f = kaputteZahlen(antwort, name); assert.deepEqual(f, [], `kaputte Zahl: ${f.join(', ')}`); return antwort; };

// ---- Aufbau wie ein Spieler ----
ok(s.wandBauen(10, 8, 30, 16), 'Gottesdienstraum'); s.tuerUmschalten(20, 16);
s.raumTypSetzen(rn(15, 11), 'gottesdienst');
ok(s.veranstaltungSetzen(rn(15, 11), 0, 'gottesdienst'), 'Gottesdienst einstellen');
for (let x = 14; x <= 25; x++) ok(s.moebelKaufen('stuhl', x, 13), 'Stuhl');
ok(s.moebelKaufen('kanzel', 11, 11), 'Kanzel'); ok(s.moebelKaufen('altar', 12, 11), 'Altar');
ok(s.wandBauen(30, 8, 36, 16), 'Kirchkaffee'); s.tuerUmschalten(30, 12); s.tuerUmschalten(33, 16);
s.raumTypSetzen(rn(33, 11), 'kirchkaffee');
ok(s.moebelKaufen('kaffeemaschine', 32, 9), 'Kaffeemaschine'); ok(s.moebelKaufen('theke', 34, 9), 'Theke');
ok(s.wandBauen(36, 8, 40, 12), 'Lager'); s.tuerUmschalten(38, 12);
s.raumTypSetzen(rn(38, 10), 'lager'); ok(s.moebelKaufen('regal', 37, 9), 'Regal');
s.lagerZeitHinzufuegen(rn(38, 10), 5, 'vormittag');

const ausbau = [   // [ab Kontostand, was] – wird der Reihe nach gebaut, sobald genug Geld da ist
  [150, () => { for (let x = 14; x <= 25; x++) s.moebelKaufen('stuhl', x, 14); }],
  [120, () => { s.wandBauen(36, 12, 40, 16); s.tuerUmschalten(36, 14); s.raumTypSetzen(rn(38, 14), 'toiletten'); s.moebelKaufen('wc', 37, 13); s.moebelKaufen('waschbecken', 39, 13); }],
  [80, () => s.moebelKaufen('gitarre', 11, 9)],
  [300, () => { s.wandBauen(10, 16, 20, 22); s.tuerUmschalten(15, 16); s.raumTypSetzen(rn(15, 19), 'gemeindesaal'); s.moebelKaufen('tisch', 12, 18); s.moebelKaufen('stuhl', 12, 19); s.moebelKaufen('stuhl', 13, 19); }],
  [150, () => { for (let x = 14; x <= 25; x++) s.moebelKaufen('stuhl', x, 15); }],
  [200, () => { s.wandBauen(20, 16, 24, 20); s.tuerUmschalten(22, 16); s.raumTypSetzen(rn(22, 18), 'buero'); s.moebelKaufen('schreibtisch', 21, 17); }],
  [100, () => s.moebelKaufen('keyboard', 11, 13)],
];
function einteilen() {
  const d = s.dienstplan(), frei = id => { const p = s.dienstplan().personen.find(p => p.id === id); return p && p.belegt < p.max && !p.schulung; };
  const ha = d.personen.filter(p => p.art === 'hauptamt').map(p => p.id), ea = d.personen.filter(p => p.art === 'ehrenamt').map(p => p.id);
  for (const code of ['leitungHA', 'theke', 'regal', 'musik', 'buero', 'begruessung'])
    for (const t of d.termine) for (const st of t.stellen)
      if (st.code === code && !st.person) for (const id of st.wer === 'hauptamt' ? ha : ea) if (frei(id) && s.stelleSetzen(t.key, st.id, id) === 'ok') break;
}
function forschen() {
  const f = s.forschungInfo();
  if (f.forschungen.some(x => x.zustand === 'laeuft')) return;
  const naechste = f.forschungen.find(x => x.zustand === 'bereit');
  if (naechste) ok(s.forschungStarten(naechste.id), 'Forschung ' + naechste.id);
}
function alleAbfragen() {
  pruefe('karte', s.karte()); pruefe('lage', s.lage()); pruefe('kalender', s.kalenderInfo()); pruefe('kalenderVorher', s.kalenderInfo(-1));
  pruefe('finanzen', s.finanzInfo()); pruefe('menschen', s.menschen()); pruefe('statistik', s.menschenStatistik()); pruefe('mitglieder', s.mitgliederInfo());
  pruefe('dienstplan', s.dienstplan()); pruefe('ziele', s.zieleInfo()); pruefe('forschung', s.forschungInfo()); pruefe('einzugsgebiet', s.einzugsgebietInfo());
  pruefe('bekanntheit', s.bekanntheitInfo()); pruefe('gelaende', s.gelaendeInfo()); pruefe('evangelisation', s.evangelisationInfo());
  for (const r of s.karte().raeume || []) pruefe('raum', s.raumInfo(r.nr));
}
einteilen();
s.tempoSetzen(50);
const zeiten = [], seit = { t: Date.now() };
let wochen = 0, besucherMax = 0, gebaut = 0;
for (let schritte = 0; wochen < WOCHEN; schritte++) {
  assert.ok(schritte < 6000000, 'die Zeit hängt');
  if (s.tick(0.04)) {
    if (schritte % 500 === 0) { const k = pruefe('karte', s.karte()); for (const m of [...k.personen, ...k.besucher]) assert.ok(Number.isFinite(m.x) && Number.isFinite(m.y), 'Figur ohne Ort'); }
    continue;
  }
  const L = s.lage();
  if (L.zeitung) s.zeitungWeiter();
  else if (L.wochenbericht) {
    wochen++;
    zeiten.push(Date.now() - seit.t); seit.t = Date.now();
    const w = pruefe('wochenbericht', s.wochenberichtInfo());
    const gd = w.veranstaltungen.filter(v => v.art === 'gottesdienst' && v.tag === 6);
    // Ein Fest (z. B. Ostersonntag) ersetzt den normalen Gottesdienst – dann zählt der Festgottesdienst
    const statt = gd.filter(v => !v.ausgefallen);
    assert.ok(statt.length && gd.every(v => !v.ausgefallen || v.grund === 'fest'), `Woche ${wochen}: Sonntagsgottesdienst fand statt`);
    besucherMax = Math.max(besucherMax, ...statt.map(v => v.besucher));
    s.wochenberichtWeiter();
    alleAbfragen();
    if (process.env.ZAHLEN && (wochen % 5 === 0 || wochen === WOCHEN)) {   // 0.1.31: Wirtschafts-Messung (ZAHLEN=1)
      const f = s.finanzInfo(), v = f.verlauf[0] || {};   // Verlauf: neueste Woche zuerst
      console.log(JSON.stringify({ woche: wochen, konto: Math.round(f.konto), menschen: s.lage().bekannteBesucher, mitglieder: s.mitgliederInfo().anzahl,
        spender: f.dauerspender.length, letzteWoche: v }));
    }
    while (ausbau.length && s.lage().konto >= ausbau[0][0]) { ausbau.shift()[1](); gebaut++; }
    einteilen(); forschen();
    if (wochen % 13 === 0) {   // jedes Vierteljahr: speichern, laden und mit dem geladenen Stand weiterspielen
      const text = s.speicherText(), neu = spielStarten(text, zufall);
      assert.equal(JSON.parse(neu.speicherText()).zustand.minuten, JSON.parse(text).zustand.minuten, 'Laden behält die Zeit');
      s = neu; s.tempoSetzen(50);
    }
  }
  else if (L.jugendpastor) { s.jugendpastorWeiter(); einteilen(); }
  else if (L.seelsorge) { if (s.seelsorgeRat(0) !== 'ok') s.seelsorgeAblehnen(); s.seelsorgeSchliessen(); }
  else if (L.festAnfrage) { if (s.festPlanen(L.festAnfrage, { raumNr: rn(15, 11), art: 'gottesdienst', leitung: 'pastor', slot: 'vormittag' }) !== 'ok') s.festAbsagen(L.festAnfrage); }
  else assert.fail('Die Zeit steht, ohne dass ein Fenster offen ist: ' + JSON.stringify(L.status));
}
const L = s.lage();
const ms = zeiten.map(x => (x / 1000).toFixed(1));
console.log(`jahreslauf.test.mjs: alles in Ordnung (${WOCHEN} Wochen, ${L.bekannteBesucher} Menschen, bis ${besucherMax} im Gottesdienst, Konto ${Math.round(L.konto)} €, ${gebaut} Ausbauten, Forschungen ${s.forschungInfo().forschungen.filter(f => f.zustand === 'erforscht').length})`);
console.log(`  Rechenzeit je Spielwoche (s): ${ms.join(' ')}`);
if (process.env.SPIELSTAND) (await import('node:fs')).writeFileSync(process.env.SPIELSTAND, s.speicherText());   // für Messungen
