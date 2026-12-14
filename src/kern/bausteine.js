// Bausteintabelle im Menü „Veranstaltung einstellen“ (Spielprinzip von Lukas, 25.11.):
// Für jeden Eventtyp eine Liste der Bausteine (Möbel, Mitarbeiter) mit „im Raum ja/nein“ und den Regelwerten,
// dazu eine Zeile „Zusammen“ für das, was gerade im Raum ist.
// Liefert nur Zahlen und Kennungen – die Texte macht die Oberfläche (texte.js → bausteine).
// Alle Zahlen kommen aus den Inhaltsdateien; ändert sich dort etwas, stimmt die Tabelle automatisch.
import { VERANSTALTUNGEN, SPONTANE_SPENDE } from '../inhalte/veranstaltungen.js';
import { AENDERUNG, LOBPREIS_MUSIK, JUGEND } from '../inhalte/besucher.js';
import { KOLLEKTE_PRO_BESUCHER } from '../inhalte/finanzen.js';
import { MOEBEL, TON, BUEHNE } from '../inhalte/moebel.js';
import { moebelImRaum, stuhlStufe, instrumenteImRaum, tonImRaum, tonWirkung, moebelWirkung, instrumenteReihe, musikerBonus, musikerBonusSumme } from './moebel.js';
import { buehneImRaum } from './buehne.js';
import { daten } from './personen.js';
import { fensterAnRaum } from './karte.js';
import { FENSTER } from '../inhalte/bau.js';
import { musikLevel, musikBonus, multiplikatorFaktor, tontechnikLevel } from './skills.js';
import { amTisch, STUEHLE_JE_TISCH } from './kirchkaffee.js';
// Hauptamtlicher da? Im Schichtbetrieb (27.11.) laut Dienstplan (info.hauptamt aus gottesdienstRaeume/mitDienst), sonst im Raum
const hauptamtDa = (info, imRaum) => info && Array.isArray(info.hauptamt) ? info.hauptamt.length > 0 : imRaum.some(p => daten(p).art === 'hauptamt');

const MAX_MUSIKER = MOEBEL.filter(m => m.wirkung && m.wirkung.musik).length;   // so viele Instrumente gibt es
const prozent = b => Math.round(b * 1000) / 10;   // eine Nachkommastelle (Bühne, 27.11.: +7,5 %)
const DEKO = ['kanzel', 'altar', 'blumen', 'gruenpflanze', 'taufbecken', 'buehnenlicht', 'orgel'];   // 0.1.32: große Anschaffungen   // Ausstattung des Gottesdienstraums, Reihenfolge der Tabelle
// Erwartete spontane Spende pro Besucher (Gemeindesaal): Chance × durchschnittlicher Betrag
const spendeJeBesucher = () => SPONTANE_SPENDE.chance * (SPONTANE_SPENDE.min + SPONTANE_SPENDE.max) / 2;

// Bausteine für alle Eventtypen dieses Raums → { [art]: { zeilen, summe } }
// info: Eintrag aus gottesdienstRaeume (null, wenn der Raum Probleme hat – dann ist keiner der Mitarbeiter eingesetzt)
export function bausteineVon(z, raum, info, arten) {
  const aus = {};
  for (const art of arten) {
    const v = VERANSTALTUNGEN.find(x => x.id === art);
    if (v) aus[art] = v.raumtypen.includes('gottesdienst') ? gottesdienstraum(z, raum, info, v) : gemeindesaal(z, raum, info, v);
  }
  return aus;
}

// Gottesdienst, Lobpreisgottesdienst und Jugendgottesdienst
function gottesdienstraum(z, raum, info, v) {
  const lobpreis = !!v.haltungNachVorliebe;
  const jugend = !!v.musikerMin, kollekte = KOLLEKTE_PRO_BESUCHER * (v.kollekteFaktor || 1);   // Jugendgottesdienst (26.11.)
  const imRaum = info ? info.imRaum : [];
  const hauptamt = hauptamtDa(info, imRaum);
  const hat = art => moebelImRaum(z, raum, art).length > 0;
  const stuehle = moebelImRaum(z, raum, 'stuhl');
  const spieler = info ? info.spieler : [];
  const levels = spieler.map(musikLevel);
  // Dienstplan (0.1.28): wer an welchem Instrument steht – Reihenfolge der Instrumente, nicht nach Level
  const plaetze = info && info.plaetze ? info.plaetze : null;
  const musikerListe = plaetze ? plaetze.map((p, i) => p ? { level: musikLevel(p), i } : null).filter(Boolean) : levels.map((level, i) => ({ level, i }));
  const levelsPlatz = plaetze ? plaetze.map(p => p ? musikLevel(p) : null) : levels;
  const instrumente = instrumenteImRaum(z, raum);
  const zeilen = [];

  // Pflicht: Hauptamtlicher (beim Lobpreisgottesdienst auch die Gitarre und ein Ehrenamtlicher, der sie spielt)
  zeilen.push(jugend
    ? { id: 'hauptamtJugend', pflicht: true, imRaum: hauptamt, gottesdienst: AENDERUNG.gottesdienst, platz: AENDERUNG.sitzplatz, kollekte,
      jugendProzent: prozent(JUGEND.faktor[v.id] ?? 1), erwachseneProzent: prozent(v.erwachsene ?? 1) }
    : lobpreis
    ? { id: 'hauptamtLobpreis', pflicht: true, imRaum: hauptamt, haltungMax: v.haltungNachVorliebe, platz: AENDERUNG.sitzplatz, kollekte: KOLLEKTE_PRO_BESUCHER }
    : { id: 'hauptamt', pflicht: true, imRaum: hauptamt, gottesdienst: AENDERUNG.gottesdienst, platz: AENDERUNG.sitzplatz, kollekte: KOLLEKTE_PRO_BESUCHER });
  for (const art of v.braucht) zeilen.push({ id: 'pflichtMoebel', moebel: art, name: MOEBEL.find(m => m.id === art).name, pflicht: true, imRaum: hat(art) });

  // Ausstattung: Kanzel, Altar, Blumen, Grünpflanze
  let haltungFest = 0, faktor = 1;
  for (const id of DEKO) {
    const m = MOEBEL.find(x => x.id === id), w = moebelWirkung(z, raum, m);
    haltungFest += w.haltung;
    faktor *= w.kollekte;
    // Werte je Stück wie in der Inhaltsdatei; aufBuehne (27.11.): so viele davon stehen auf der Bühne (Bonus ×1,5)
    zeilen.push({ id: 'moebel', moebel: id, name: m.name, imRaum: w.anzahl > 0, anzahl: w.anzahl, max: m.max || null, aufBuehne: w.aufBuehne,
      haltung: m.wirkung.haltung || 0, kollekte: m.wirkung.kollekte || null });
  }
  // Bühne (27.11.): + Kollekte pro Besucher je Kachel
  const kacheln = buehneImRaum(z, raum), buehneGeld = kacheln * BUEHNE.kollekteProKachel;
  zeilen.push({ id: 'buehne', imRaum: kacheln > 0, anzahl: kacheln, proKachel: BUEHNE.kollekteProKachel });
  // Fenster (25.11.): + Haltung je Fenster, ohne Obergrenze
  const fenster = fensterAnRaum(z, raum);
  haltungFest += FENSTER.haltung * fenster;
  zeilen.push({ id: 'fenster', imRaum: fenster > 0, anzahl: fenster, haltung: FENSTER.haltung });
  zeilen.push({ id: 'besserStuhl', imRaum: stuehle.some(s => stuhlStufe(s).stufe > 1), kollekte: true });

  // Instrument ohne Spieler (nur beim normalen Gottesdienst; beim Lobpreisgottesdienst ist die Gitarre Pflicht)
  if (!lobpreis && !jugend) {
    const erstes = MOEBEL.find(m => m.wirkung && m.wirkung.musik && hat(m.id)) || MOEBEL.find(m => m.wirkung && m.wirkung.musik);   // sonst das erste Instrument der Möbelliste
    zeilen.push({ id: 'instrumentOhne', name: erstes.name, imRaum: instrumente > 0 });
  }

  // Musiker: jeder spielende Ehrenamtliche eine Zeile, dazu eine Zeile für den nächsten
  const musikWirktAufBesucher = !lobpreis && !jugend;
  const reihe = instrumenteReihe(z, raum);   // Instrument des n. Musikers auf der Bühne? (27.11.)
  for (let nr = 1; nr <= Math.min(MAX_MUSIKER, Math.max(v.musikerMin || (v.gitarrist ? 1 : 0), levels.length + 1)); nr++) {
    const m = musikerListe[nr - 1], da = !!m, level = da ? m.level : null, platz = da ? reihe[m.i] || null : null, aufBuehne = !!(platz && platz.buehne);
    zeilen.push({ id: 'musiker', nr, imRaum: da, pflicht: nr <= (v.musikerMin || (v.gitarrist ? 1 : 0)), level, aufBuehne,
      bonus: da ? prozent(musikerBonus(level, platz)) : null, instrumentPlus: platz && platz.plus ? prozent(platz.plus) : null, bonusMin: prozent(musikBonus(0)),
      brauchtInstrument: !da && instrumente < nr,
      besucher: nr === 1 && musikWirktAufBesucher ? { min: LOBPREIS_MUSIK.mitMusik, max: LOBPREIS_MUSIK.mitMusik + 1 } : null });
  }

  // Ton-Technik (27.11.): Lautsprecher, Tontechnikpult, Tontechniker, Subwoofer, Tontechnikrack. Bonus nur, wenn die ersten drei da sind.
  // Seit den Stufen (27.11.) rechnet tonWirkung alles (Stufen, Rack) – hier nur noch die Zeilen dazu.
  const techniker = info ? info.techniker || null : null;
  const tonLevel = techniker ? tontechnikLevel(techniker) : null;
  const ton = tonWirkung(z, raum, techniker, tonLevel || 0, levels.length);
  const lsTyp = MOEBEL.find(m => m.id === 'lautsprecher'), swTyp = MOEBEL.find(m => m.id === 'subwoofer');
  const tonAktiv = ton.aktiv;
  const tonGrund = prozent(TON.start + TON.proLevel * (tonLevel || 0));
  zeilen.push({ id: 'lautsprecher', imRaum: ton.lautsprecher > 0, anzahl: ton.lautsprecher, max: lsTyp.max, plaetze: ton.plaetze,
    jeStueck: lsTyp.stufen[0].plaetze });
  zeilen.push({ id: 'tonpult', imRaum: ton.pult, stufe: ton.pultStufe, bonus: ton.pult && ton.pultBonus ? prozent(ton.pultBonus) : null });
  zeilen.push({ id: 'tontechniker', imRaum: !!techniker, level: tonLevel, bonus: tonGrund, bonusMin: prozent(TON.start), aktiv: tonAktiv, braucht: !ton.pult ? 'pult' : !ton.lautsprecher ? 'lautsprecher' : null });
  zeilen.push({ id: 'subwoofer', imRaum: ton.subwoofer > 0, anzahl: ton.subwoofer, max: swTyp.max,
    bonus: prozent(ton.subwoofer ? ton.subwooferBonus : swTyp.stufen[0].bonus) });
  if (ton.rack) zeilen.push({ id: 'tonrack', imRaum: true, inear: prozent(ton.teile.inear), plugins: prozent(ton.teile.plugins),
    abdeckung: ton.abdeckung > 1 ? prozent(ton.abdeckung - 1) : null });
  const tonBonus = tonAktiv ? ton.bonus : 0;

  // Haltungs-Multiplikator der Leitung (Skill des Hauptamtlichen): erst ab Stufe 1 eine Zeile
  const mult = multiplikatorFaktor(info ? info.leitung : null, v.id);
  if (mult > 1) zeilen.push({ id: 'multiplikator', imRaum: true, faktor: mult });

  // Zusammen: so wie der Raum jetzt ist
  const bonus = musikerBonusSumme(levelsPlatz, reihe);
  const pflichtDa = zeilen.filter(x => x.pflicht).every(x => x.imRaum);
  const summe = {
    art: jugend ? 'jugend' : lobpreis ? 'lobpreis' : 'gottesdienst', bereit: pflichtDa,
    besucher: jugend ? { art: 'jugend', jugendProzent: prozent(JUGEND.faktor[v.id] ?? 1), erwachseneProzent: prozent(v.erwachsene ?? 1) }
      : lobpreis ? { art: 'vorliebe' } : levels.length ? { art: 'musik', min: LOBPREIS_MUSIK.mitMusik, max: LOBPREIS_MUSIK.mitMusik + 1 } : { art: 'normal' },
    haltung: { fest: AENDERUNG.sitzplatz + (lobpreis ? 0 : AENDERUNG.gottesdienst) + haltungFest, vorliebeMax: lobpreis ? v.haltungNachVorliebe : null,
      prozent: prozent(bonus), ton: prozent(tonBonus), faktor: mult },
    // 14.12.2026: auch das Bühnen-Geld mit dem Ton-Bonus – wie bei der echten Kollekte (gottesdienstEnde in ablauf.js)
    geld: { jeBesucher: Math.round((kollekte * faktor * (levels.length ? 1 + bonus : 1) * (1 + tonBonus) + buehneGeld * (1 + tonBonus) * (v.kollekteFaktor || 1)) * 100) / 100, spende: false },
    tonPlaetze: tonAktiv ? ton.plaetze : null
  };
  return { zeilen, summe };
}

// Konfirmandenunterricht (Lukas, 25.11.): Hauptamtlicher und Stühle Pflicht, nur Jugendliche, + Haltung je Ehrenamtlichem.
// Das Plus der Ehrenamtlichen steht in der Spalte „Ehrenamt“ (erste Veranstaltung, die sie nutzt).
function konfi(z, raum, info, v) {
  const imRaum = info ? info.imRaum : [];
  const hauptamt = hauptamtDa(info, imRaum);
  const stuehle = moebelImRaum(z, raum, 'stuhl');
  const ea = info ? (info.ehrenamtliche || []).length : 0, zaehlen = Math.min(v.ehrenamtMax || Infinity, ea);
  const zeilen = [
    { id: 'hauptamtKonfi', pflicht: true, imRaum: hauptamt, jugendProzent: prozent(JUGEND.faktor[v.id] ?? 1), veranstaltung: v.haltung || 0 },
    { id: 'stuehlePflicht', pflicht: true, imRaum: stuehle.length >= (v.stuehleMin || 1), plaetze: 1 },
    { id: 'besserStuhl', imRaum: stuehle.some(s => stuhlStufe(s).stufe > 1), kollekte: false },
    { id: 'ehrenamtKonfi', imRaum: zaehlen > 0, anzahl: zaehlen, max: v.ehrenamtMax || null, jeEhrenamt: v.haltungJeEhrenamt }
  ];
  const summe = { art: 'konfi', besucher: { art: 'plaetze', plaetze: stuehle.length },
    haltung: { fest: v.haltung || 0, vorliebeMax: null, prozent: 0 }, geld: { keins: true }, ehrenamt: zaehlen * v.haltungJeEhrenamt,
    bereit: zeilen.filter(x => x.pflicht).every(x => x.imRaum) };
  return { zeilen, summe };
}

// Seniorennachmittag und Kirchenchorprobe
// Spielenachmittag (Lukas, 25.11.): Haupt- ODER Ehrenamtlicher, Tisch mit mindestens 2 Stühlen direkt daneben, +7 Haltung,
// Spende 0 bis 3 € je Besucher. Plätze = Stühle am Tisch.
function spielenachmittag(z, raum, info, v) {
  const imRaum = info ? info.imRaum : [];
  const leitung = hauptamtDa(info, imRaum) || (info ? (info.ehrenamtliche || []).length > 0 : false);
  const stuehle = moebelImRaum(z, raum, 'stuhl'), amTischListe = stuehle.filter(s => amTisch(z, s));
  const hatTisch = moebelImRaum(z, raum, 'tisch').length > 0;
  const S = v.spendeImmer, spende = (S.min + S.max) / 2;
  const zeilen = [
    { id: 'leitungSpiele', pflicht: true, imRaum: leitung, veranstaltung: v.haltung, jugendProzent: prozent(JUGEND.faktor[v.id] ?? 1),
      spendeMin: S.min, spendeMax: S.max },
    { id: 'tischStuehleSpiele', pflicht: true, imRaum: hatTisch && amTischListe.length >= v.stuehleMin, stuehleMin: v.stuehleMin },
    { id: 'stuhlAmTisch', imRaum: amTischListe.length > v.stuehleMin, plaetze: 1, jeTisch: STUEHLE_JE_TISCH },
    { id: 'besserStuhl', imRaum: amTischListe.some(s => stuhlStufe(s).stufe > 1), kollekte: false }
  ];
  const summe = { art: 'spiele', besucher: { art: 'plaetze', plaetze: amTischListe.length },
    haltung: { fest: v.haltung, vorliebeMax: null, prozent: 0 }, geld: { jeBesucher: spende, spende: true },
    bereit: zeilen.filter(x => x.pflicht).every(x => x.imRaum) };
  return { zeilen, summe };
}

function gemeindesaal(z, raum, info, v) {
  if (v.haltungJeEhrenamt) return konfi(z, raum, info, v);
  if (v.amTisch) return spielenachmittag(z, raum, info, v);
  const imRaum = info ? info.imRaum : [];
  const ea = info ? (info.ehrenamtliche || []) : [];   // Prüfung 01.12.: laut Dienstplan (im Schichtbetrieb sind sie vor der Schicht daheim)
  const hauptamt = hauptamtDa(info, imRaum);
  const hat = art => moebelImRaum(z, raum, art).length > 0;
  const stuehle = moebelImRaum(z, raum, 'stuhl');
  const spende = v.spende ? Math.round(spendeJeBesucher() * 100) / 100 : 0;
  const zeilen = [];
  let summe;
  if (v.haltungNachMusik) {
    // Kirchenchorprobe: bester Ehrenamtlicher mit genug Musik-Level leitet
    const bester = ea.map(musikLevel).sort((a, b) => b - a)[0];
    const leitet = bester !== undefined && bester >= (v.musikLevelMin || 0);
    const level = bester === undefined ? null : bester;
    zeilen.push({ id: 'leitungChor', pflicht: true, imRaum: leitet, levelMin: v.musikLevelMin, level, platz: AENDERUNG.sitzplatz,
      bonus: leitet ? prozent(musikBonus(level)) : null, bonusMin: prozent(musikBonus(v.musikLevelMin || 0)), spende });
    for (const art of v.braucht) zeilen.push({ id: 'pflichtMoebel', moebel: art, name: MOEBEL.find(m => m.id === art).name, pflicht: true, imRaum: hat(art) });
    zeilen.push({ id: 'chorLevel', imRaum: leitet && level > (v.musikLevelMin || 0), proLevel: prozent(musikBonus(1) - musikBonus(0)) });
    summe = { art: 'chorprobe', besucher: { art: 'egal' },
      haltung: { fest: AENDERUNG.sitzplatz, vorliebeMax: null, prozent: leitet ? prozent(musikBonus(level)) : 0 }, geld: { jeBesucher: spende, spende: true } };
  } else {
    // Seniorennachmittag
    zeilen.push({ id: 'leitungSenioren', pflicht: true, imRaum: hauptamt && ea.length > 0, veranstaltung: v.haltung || 0, platz: AENDERUNG.sitzplatz, spende });
    zeilen.push({ id: 'tischStuehle', pflicht: true, imRaum: hat('tisch') && stuehle.length >= (v.stuehleMin || 0), stuehleMin: v.stuehleMin || 0 });
    zeilen.push({ id: 'weitererStuhl', imRaum: stuehle.length > (v.stuehleMin || 0), plaetze: 1 });
    zeilen.push({ id: 'besserStuhl', imRaum: stuehle.some(s => stuhlStufe(s).stufe > 1), kollekte: false });
    summe = { art: 'senioren', besucher: { art: 'plaetze', plaetze: stuehle.length },
      haltung: { fest: AENDERUNG.sitzplatz + (v.haltung || 0), vorliebeMax: null, prozent: 0 }, geld: { jeBesucher: spende, spende: true } };
  }
  summe.bereit = zeilen.filter(x => x.pflicht).every(x => x.imRaum);
  return { zeilen, summe };
}
