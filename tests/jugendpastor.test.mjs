// Prüft den Jugendpastor (Lukas, 27.11.2026: claude/spielprinzip-jugendpastor.md):
// kommt am Montag 8:00 der 3. Woche mit Pop-up (Zeit steht), alte Spielstände am nächsten Montag 8:00; leitet nur
// Jugendgottesdienst, Lobpreisgottesdienst und Konfirmandenunterricht, übernimmt sonst die Stellen wie Pastor Harder;
// 3 Schichten; 7–23 Uhr in der Gemeinde, ohne Schicht im Kirchkaffee, sonst daheim; Seelsorge mit eigener Stufe,
// Anfrage an einen freien Hauptamtlichen (bei mehreren per Zufall), ohne freien wartet sie.
// Starten mit: node tests/jugendpastor.test.mjs
import assert from 'node:assert';
import { GRUNDSTUECK as G } from '../src/inhalte/umgebung.js';
import { JUGENDPASTOR } from '../src/inhalte/mitarbeiter.js';
import { DIENST } from '../src/inhalte/dienst.js';
import { wandRechteck, tuerUmschalten, erkenneRaeume, raumTypVon, pruefeRaum, typZuweisen } from '../src/kern/karte.js';
import { neuesSpiel as neuesSpielOhne } from './hilfen/ohne-erster.mjs';
import { zeitVorruecken, veranstaltungEinstellen, gottesdienstRaeume } from '../src/kern/ablauf.js';
import { moebelSetzen, moebelKaufen } from '../src/kern/moebel.js';
import { startPlatz } from '../src/kern/personen.js';
import { dienstTermine, stelleSetzen, schichtenMax, dienstplanInfo } from '../src/kern/dienst.js';
import { jugendpastorAnlegen, jugendpastorSchliessen, jugendpastorOffen, ankunftZeit, JUGENDPASTOR_ID } from '../src/kern/jugendpastor.js';
import { raten, schliessen, anfrageInfo, seelsorgeSchritt } from '../src/kern/seelsorge.js';
import { seelsorgePunkte, hatSkill } from '../src/kern/skills.js';
import { neuerBesucher } from '../src/kern/besucher.js';
import { TAG_MIN, WOCHE_MIN } from '../src/kern/zeit.js';

const ANKUNFT = 2 * WOCHE_MIN + 8 * 60;
function gemeinde() {
  const z = neuesSpielOhne(() => 0.9);
  z.schichtbetrieb = true; z.ortRuhig = true;
  delete z.jugendpastor; jugendpastorAnlegen(z);   // in den älteren Tests kommt er nicht – hier schon
  const aus = () => { const { raeume, gruppe } = erkenneRaeume(z); for (const r of raeume) { r.typ = raumTypVon(z, r); r.probleme = pruefeRaum(z, r, r.typ); } return { liste: raeume, gruppe }; };
  const raumBei = (x, y) => { const a = aus(); return a.liste[a.gruppe[x + y * z.w]]; };
  wandRechteck(z, G.x + 2, G.y + 2, G.x + 18, G.y + 10); tuerUmschalten(z, G.x + 2, G.y + 5);
  wandRechteck(z, G.x + 18, G.y + 2, G.x + 26, G.y + 10); tuerUmschalten(z, G.x + 18, G.y + 5);
  typZuweisen(z, raumBei(G.x + 5, G.y + 5), 'gottesdienst'); typZuweisen(z, raumBei(G.x + 20, G.y + 5), 'kirchkaffee');
  for (let i = 0; i < 10; i++) moebelSetzen(z, 'stuhl', G.x + 6 + i, G.y + 7, G.x + 6 + i, G.y + 7);
  z.konto = 5000;
  assert.equal(moebelKaufen(z, 'gitarre', G.x + 10, G.y + 3), 'ok');
  const gd = () => raumBei(G.x + 5, G.y + 5), kk = () => raumBei(G.x + 20, G.y + 5);
  const pastor = z.personen.find(p => p.id === 'pastor');
  return { z, aus, gd, kk, pastor };
}
const bis = (z, aus, minute) => { for (let i = 0; i < 100000 && z.minuten < minute - 1e-9; i++) { zeitVorruecken(z, aus(), Math.min(5, minute - z.minuten), () => 0.5); if (jugendpastorOffen(z)) jugendpastorSchliessen(z); } };
const jimmy = z => z.personen.find(p => p.id === JUGENDPASTOR_ID);

// Ankunft: Montag 8:00 der 3. Woche, Zeit steht bis „Weiter“
{
  const { z, aus } = gemeinde();
  z.minuten = ANKUNFT - 30;
  zeitVorruecken(z, aus(), 60, () => 0.5);
  assert.equal(z.minuten, ANKUNFT);                       // genau hier steht die Zeit
  assert.ok(jugendpastorOffen(z));
  const j = jimmy(z);
  assert.ok(j && j.daten.name === 'Jugendpastor Jimmy' && j.daten.art === 'hauptamt');
  zeitVorruecken(z, aus(), 30, () => 0.5);
  assert.equal(z.minuten, ANKUNFT);                       // weiter Stillstand
  jugendpastorSchliessen(z);
  zeitVorruecken(z, aus(), 30, () => 0.5);
  assert.equal(z.minuten, ANKUNFT + 30);
  assert.equal(z.personen.filter(p => p.id === JUGENDPASTOR_ID).length, 1);   // kommt nur einmal
  assert.equal(schichtenMax(j), DIENST.schichtenHauptamt);
  assert.ok(hatSkill(j, 'seelsorge') && hatSkill(j, 'multiplikator'));
  assert.equal(seelsorgePunkte(z, j), 0);                 // eigene Seelsorge-Stufe, startet bei Stufe 1
}
// Alte Spielstände: am nächsten Montag 8:00
{
  const { z } = gemeinde();
  z.minuten = 4 * WOCHE_MIN + TAG_MIN + 5 * 60;           // Dienstag in Woche 5
  assert.equal(ankunftZeit(z), 5 * WOCHE_MIN + 8 * 60);
  z.minuten = 10;
  assert.equal(ankunftZeit(z), ANKUNFT);
  assert.equal(JUGENDPASTOR.ankunft.woche, 2);
}
console.log('Jugendpastor-Ankunft-Tests bestanden.');

// Leitung nur bei seinen Veranstaltungen; andere Stellen wie Pastor Harder
{
  const { z, aus, gd, pastor } = gemeinde();
  z.minuten = ANKUNFT - 1; bis(z, aus, ANKUNFT + 1);
  const j = jimmy(z);
  veranstaltungEinstellen(z, gd(), 'gottesdienst');
  let v = dienstTermine(z, aus()).find(t => t.art === 'veranstaltung');
  assert.equal(stelleSetzen(z, aus(), v.key, 'hauptamt', j.id), 'leitet');
  for (const art of ['lobpreis', 'jugend']) {
    veranstaltungEinstellen(z, gd(), art);
    v = dienstTermine(z, aus()).find(t => t.art === 'veranstaltung');
    assert.equal(stelleSetzen(z, aus(), v.key, 'hauptamt', j.id), 'ok', art);
    stelleSetzen(z, aus(), v.key, 'hauptamt', null);
  }
  assert.deepEqual(JUGENDPASTOR.daten.leitet, ['jugend', 'lobpreis', 'konfi']);
  // Ohne Schichtbetrieb (wer im Raum steht): kein Gottesdienst mit Jimmy als einziger Leitung
  veranstaltungEinstellen(z, gd(), 'gottesdienst');
  z.schichtbetrieb = false;
  const r = gd(), c = r.zellen.find(c => { const x = c % z.w, y = (c / z.w) | 0; return x > G.x + 3 && y === G.y + 5; });
  j.daheim = false; j.x = c % z.w; j.y = (c / z.w) | 0; pastor.x = startPlatz().x; pastor.y = startPlatz().y;
  const g = gottesdienstRaeume(z, aus()).find(x => x.raum.nr === gd().nr);
  assert.equal(g.programm[0].fehlt, 'leitung');
  z.schichtbetrieb = true;
  // Kirchkaffee und Evangelisation: wie Pastor Harder
  const ev = dienstTermine(z, aus()).find(t => t.art === 'evangelisation' && t.tag === 1 && t.slot === 'vormittag');
  assert.equal(stelleSetzen(z, aus(), ev.key, 'platz0', j.id), 'ok');
  const info = dienstplanInfo(z, aus());
  assert.deepEqual(info.personen.find(p => p.id === j.id).leitet, ['jugend', 'lobpreis', 'konfi']);
  assert.equal(info.personen.find(p => p.id === 'pastor').leitet, null);
}
console.log('Jugendpastor-Leitung-Tests bestanden.');

// Anwesenheit: 7–23 Uhr, ohne Schicht im Kirchkaffee; nachts daheim
{
  const { z, aus, kk } = gemeinde();
  z.minuten = ANKUNFT - 1; bis(z, aus, ANKUNFT + 60);
  const j = jimmy(z);
  assert.ok(!j.daheim && aus().gruppe[j.x + j.y * z.w] === kk().nr, 'wartet im Kirchkaffee');
  bis(z, aus, 2 * WOCHE_MIN + 23 * 60 + 5);
  assert.ok(j.daheim, 'nach 23 Uhr daheim');
  bis(z, aus, 2 * WOCHE_MIN + TAG_MIN + 6 * 60 + 30);
  assert.ok(j.daheim, 'vor 7 Uhr daheim');
  bis(z, aus, 2 * WOCHE_MIN + TAG_MIN + 7 * 60 + 5);
  assert.ok(!j.daheim && aus().gruppe[j.x + j.y * z.w] === kk().nr, 'ab 7 Uhr wieder im Kirchkaffee');
}
console.log('Jugendpastor-Anwesenheit-Tests bestanden.');

// Seelsorge: eigene Stufe, Anfrage an einen freien Hauptamtlichen, ohne freien wartet sie
{
  const { z, aus, pastor } = gemeinde();
  z.minuten = ANKUNFT - 1; bis(z, aus, ANKUNFT + 60);
  const j = jimmy(z), b = neuerBesucher(z, undefined, () => 0.3);
  z.besucher = [b];
  // Gespräch mit Jimmy: Punkte gehen an Jimmy, nicht an Pastor Harder
  z.seelsorge.anfrage = { id: b.id, situation: 'nachbar', bei: j.id, phase: 'frage', ergebnis: null };
  assert.equal(anfrageInfo(z).seelsorger.name, 'Jugendpastor Jimmy');
  raten(z, 0, () => 0); schliessen(z); z.seelsorge.gang = null;
  assert.ok(seelsorgePunkte(z, j) > 0);
  assert.equal(seelsorgePunkte(z, pastor), 0);
  // Ohne bei (ältere Spielstände): Pastor Harder
  z.seelsorge.anfrage = { id: b.id, situation: 'nachbar', phase: 'frage', ergebnis: null };
  assert.equal(anfrageInfo(z).seelsorger.name, 'Pastor Harder');
  z.seelsorge.anfrage = null;
  // Beide frei: Zufall entscheidet (erster Wurf < 0,5 → Pastor Harder, sonst Jimmy).
  // Seit 0.1.28 geht Pastor Harder ohne Schicht heim – mit Pastoren-Wohnung ist er immer da.
  wandRechteck(z, G.x + 2, G.y + 10, G.x + 8, G.y + 16); tuerUmschalten(z, G.x + 2, G.y + 13);
  typZuweisen(z, aus().liste[aus().gruppe[G.x + 4 + (G.y + 12) * z.w]], 'wohnung');
  bis(z, aus, z.minuten + 30);
  assert.ok(!pastor.daheim, 'mit Wohnung da');
  const S = z.seelsorge, frage = wurf => {
    S.gang = null; S.anfrage = null; S.wartet = null; S.pruefungen = [z.minuten]; S.tag = Math.floor(z.minuten / TAG_MIN);
    if (z.ort) z.ort.leute = [];   // Würfe: Anfrage ja, Person, Situation, dann wer gefragt wird
    const werte = [0, 0, 0, wurf, 0.5, 0.5, 0.5, 0.5]; let i = 0;
    z.ortRuhig = false;
    const s = seelsorgeSchritt(z, () => false, () => werte[Math.min(i++, werte.length - 1)], aus());
    z.ortRuhig = true;
    s.tun();
    return (S.gang || S.anfrage || S.wartet);
  };
  assert.equal(frage(0.2).bei, 'pastor');
  assert.equal(frage(0.8).bei, j.id);
  // Beide in einer Schicht (Evangelisation jetzt): die Anfrage wartet
  S.gang = null; S.anfrage = null; bis(z, aus, ANKUNFT + 3 * 60);   // Montag 11 Uhr
  const w = Math.floor(z.minuten / WOCHE_MIN), jetzt = z.minuten - w * WOCHE_MIN;
  const ev = dienstTermine(z, aus()).find(t => t.art === 'evangelisation' && t.von <= jetzt && t.bis > jetzt);
  assert.equal(stelleSetzen(z, aus(), ev.key, 'platz0', pastor.id), 'ok');
  assert.equal(stelleSetzen(z, aus(), ev.key, 'platz1', j.id), 'ok');
  zeitVorruecken(z, aus(), 1, () => 0.5);
  const x = frage(0.2);
  assert.ok(S.wartet && !S.gang && !S.anfrage && !x.bei, 'Anfrage wartet');
  // Schicht vorbei: jetzt geht sie an einen freien Hauptamtlichen
  stelleSetzen(z, aus(), ev.key, 'platz1', null);
  zeitVorruecken(z, aus(), 1, () => 0.5);
  z.ortRuhig = false;
  const s = seelsorgeSchritt(z, () => false, () => 0.5, aus());
  z.ortRuhig = true;
  assert.ok(s.zeit <= z.minuten + 15);
  z.minuten = s.zeit; s.tun();
  assert.ok(!S.wartet && (S.gang || S.anfrage));
  assert.equal((S.gang || S.anfrage).bei, j.id);
  // 14.12.2026: auch in kleinen Zeitschritten (im Spiel Bild für Bild) kommt eine wartende Anfrage an die Reihe.
  // Vorher rückte der nächste Versuch mit jedem Schritt um 15 Minuten weiter und kam nie – die Seelsorge stand für immer.
  S.gang = null; S.anfrage = null;
  S.wartet = { id: b.id, situation: 'nachbar' };                       // wie in alten Spielständen: ohne festen Zeitpunkt
  z.ortRuhig = false;
  for (let i = 0; i < 40 && S.wartet; i++) zeitVorruecken(z, aus(), 1, () => 0.5);
  z.ortRuhig = true;
  assert.ok(!S.wartet && (S.gang || S.anfrage), 'wartende Anfrage kommt auch in kleinen Zeitschritten an');
  S.gang = null; S.anfrage = null;
  S.wartet = { id: b.id, situation: 'nachbar', naechster: z.minuten + 15 };
  z.ortRuhig = false;
  for (let i = 0; i < 40 && S.wartet; i++) zeitVorruecken(z, aus(), 1, () => 0.5);
  z.ortRuhig = true;
  assert.ok(!S.wartet, 'auch mit festem Zeitpunkt');
  // 14.12.2026: eine wartende Anfrage kommt nicht nachts (nur SEELSORGE.von–bis), sondern am nächsten Morgen
  S.gang = null; S.anfrage = null;
  const tag = Math.floor(z.minuten / TAG_MIN) + 1;
  bis(z, aus, tag * TAG_MIN + 21 * 60);
  S.gang = null; S.anfrage = null; S.pruefungen = [];
  S.wartet = { id: b.id, situation: 'nachbar', naechster: z.minuten };
  z.ortRuhig = false;
  for (let i = 0; i < 13 * 60 && S.wartet; i++) zeitVorruecken(z, aus(), 1, () => 0.5);
  z.ortRuhig = true;
  const uhr = z.minuten % TAG_MIN;
  assert.ok(!S.wartet && uhr >= 8 * 60 && uhr < 9 * 60, 'wartende Anfrage kommt erst morgens um 8: ' + uhr);
}
console.log('Jugendpastor-Seelsorge-Tests bestanden.');

// 14.12.2026 (Code-Prüfung): Jimmy wartet ohne Schicht im Kirchkaffee – dort darf er NICHT bedienen. Vorher zählte er dort
// wie ein Ehrenamtlicher an der Theke und schenkte Kaffee aus, obwohl niemand im Dienstplan für das Kirchkaffee stand.
{
  const { spielStarten } = await import('../src/kern/spiel.js');
  let saat = 2026; const zufall = () => (saat = (saat * 1664525 + 1013904223) >>> 0) / 4294967296;
  const s = spielStarten(null, zufall), rn = (x, y) => s.raumNrBei(x, y), ok = (a, w) => assert.equal(a, 'ok', w);
  ok(s.wandBauen(10, 8, 26, 14)); s.tuerUmschalten(18, 14); s.raumTypSetzen(rn(15, 11), 'gottesdienst');
  ok(s.veranstaltungSetzen(rn(15, 11), 0, 'gottesdienst'));
  for (let x = 14; x <= 25; x++) ok(s.moebelKaufen('stuhl', x, 12));
  ok(s.wandBauen(26, 8, 32, 14)); s.tuerUmschalten(26, 11); s.tuerUmschalten(29, 14); s.raumTypSetzen(rn(29, 11), 'kirchkaffee');
  ok(s.moebelKaufen('kaffeemaschine', 28, 9)); ok(s.moebelKaufen('theke', 30, 9));
  ok(s.wandBauen(32, 8, 36, 12)); s.tuerUmschalten(34, 12); s.raumTypSetzen(rn(34, 10), 'lager'); ok(s.moebelKaufen('regal', 33, 9));
  s.lagerZeitHinzufuegen(rn(34, 10), 5, 'vormittag');
  const einteilen = () => {   // nur Leitung (Pastor Harder) und Logistik – keine Kirchkaffee-Schicht
    const d = s.dienstplan(), ea = d.personen.filter(p => p.art === 'ehrenamt').map(p => p.id);
    for (const t of d.termine) for (const st of t.stellen)
      if ((st.code === 'leitungHA' || st.code === 'regal') && !st.person) for (const id of st.code === 'regal' ? ea : ['pastor']) if (s.stelleSetzen(t.key, st.id, id) === 'ok') break;
  };
  einteilen(); s.tempoSetzen(50);
  let bedient = null, geprueft = 0;
  for (let i = 0; i < 400000 && !bedient; i++) {
    if (s.tick(0.04)) {
      if (i % 3) continue;
      const z = JSON.parse(s.speicherText()).zustand, m = z.kaffee && z.kaffee.ma && z.kaffee.ma.jugendpastor;
      if (z.personen.some(p => p.id === 'jugendpastor')) geprueft++;
      if (m && m.aufgabe && m.aufgabe.art === 'bedienen') bedient = z.minuten;
      if (z.minuten > 4 * WOCHE_MIN) break;
      continue;
    }
    const L = s.lage();
    if (L.zeitung) s.zeitungWeiter(); else if (L.wochenbericht) { s.wochenberichtWeiter(); einteilen(); } else if (L.jugendpastor) s.jugendpastorWeiter();
    else if (L.seelsorge) { s.seelsorgeAblehnen(); s.seelsorgeSchliessen(); } else if (L.festAnfrage) s.festAbsagen(L.festAnfrage); else break;
  }
  assert.ok(geprueft > 100, 'Jimmy war im Spiel');
  assert.equal(bedient, null, 'Jimmy bedient ohne Schicht nicht im Kirchkaffee');
}
console.log('Jugendpastor-Kirchkaffee-Tests bestanden.');
