// Dienstplan der Ehrenamtlichen (Spielprinzip von Lukas, 27.11.2026: claude/spielprinzip-ehrenamt-schichten-lager.md).
// Kennt keine Grafik und keine Texte. Zahlen: DIENST in inhalte/dienst.js.
// Hauptamtliche (Lukas, 27.11.2026: claude/spielprinzip-hauptamt-dienstplan.md) stehen im selben Dienstplan:
//   • Jede Stelle sagt, wer sie übernehmen darf (wer: 'hauptamt' | 'ehrenamt' | 'alle'). Neu ist die Stelle „Leitung“
//     (code 'leitungHA') bei jeder Veranstaltung, die einen Hauptamtlichen braucht – nur für Hauptamtliche.
//     Hauptamtliche dürfen außerdem alle Stellen, die nicht ausdrücklich einen Ehrenamtlichen verlangen
//     (Begrüßung, Kirchkaffee, Logistik, Evangelisation, Leitung beim Spielenachmittag).
//   • Pro Woche DIENST.schichtenHauptamt Schichten. Ohne Schicht bleiben sie auf dem Gelände (gehen zu ihrem Startplatz).
//   • Feste (Sonderevents): Wer im Fest-Menü als Leitung gewählt ist, geht zur Festzeit in den Festraum. Das zählt
//     nicht als Schicht und geht vor eine normale Schicht zur selben Zeit.
//
// So läuft es:
//   • Jede Woche gibt es dieselben Termine mit Stellen für Ehrenamtliche:
//       - Veranstaltungen (Musiker je Instrument im Gottesdienstraum, Leitung bzw. Mitarbeit im Gemeindesaal,
//         Begrüßung in jedem Foyer),
//       - Kirchkaffee nach jedem Gottesdienst (je Kirchkaffee so viele Stellen wie Stationen aus Maschine + Theke),
//       - eigene Öffnungszeiten des Kirchkaffees (gleich viele Stellen),
//       - Logistik im Lager zu dessen Logistik-Zeiten (so viele Stellen wie Regale in diesem Lager),
//       - Evangelisation je Zeitblock (so viele Stellen wie Standplätze),
//       - Büro je Zeitblock (je Schreibtisch eine Stelle, höchstens BUERO.plaetze; nur Ehrenamtliche – 27.11.).
//   • Jeder Termin, bei dem ein Ehrenamtlicher eine Stelle hat, ist eine Schicht. Pro Woche höchstens DIENST.schichten
//     (die Frau des Pastors 5). Zwei Schichten derselben Person dürfen sich zeitlich nicht überschneiden.
//   • Ob eine Veranstaltung stattfinden kann, richtet sich nach dem Dienstplan (nicht danach, wer gerade wo steht).
//   • Während seiner Schicht steht der Ehrenamtliche an seiner Stelle (p.x, p.y) – dann gelten alle bisherigen Regeln
//     (Kirchkaffee-Station, Lager, Musiker am Instrument …). Ohne Schicht ist er daheim (p.daheim, nicht auf der Karte).
//     Hin und zurück läuft er sichtbar vom bzw. zum Tor (nur fürs Auge; für die Regeln ist er ab Schichtbeginn da bzw. ab
//     Schichtende weg). Pünktlich (Lukas, 27.11.): Er bricht so früh auf, dass er genau zum Schichtbeginn an seiner Stelle
//     steht – Weglänge geteilt durch LAUFTEMPO. Kommt er gerade aus einer anderen Schicht, läuft er von dort direkt hin.
//   • Wer noch Kunden in der Schlange hat oder gerade etwas einkauft, macht das erst fertig.
//   • Sonntagvormittags kommt jeder Ehrenamtliche, der dann keine Schicht hat, mit DIENST.besuch.chance als Besucher
//     in den Gottesdienst (egal welche Art, nur im Gottesdienstraum).
//
// Der Plan wird gespeichert in z.dienst.plan: { [Termin-Schlüssel]: { [Stelle]: Person-id } } – jede Woche gleich.
// Termin-Schlüssel: v:<Raum>:<Platz> (Veranstaltung), kn:<Kirchkaffee>:<Raum>:<Platz> (Kirchkaffee danach),
// ko:<Kirchkaffee>:<Tag>:<Slot> (Öffnungszeit), lg:<Lager>:<Tag>:<Slot> (Logistik), ev:<Tag>:<Slot> (Evangelisation),
// bu:<Tag>:<Slot> (Büro).
// <Raum> ist wie überall das kleinste Kästchen des Raums – so übersteht der Plan Umbauten.
import { DIENST } from '../inhalte/dienst.js';
import { SLOTS, LAUFTEMPO } from '../inhalte/zeit.js';
import { VERANSTALTUNGEN } from '../inhalte/veranstaltungen.js';
import { EVANGELISATION } from '../inhalte/evangelisation.js';
import { BUERO } from '../inhalte/buero.js';
import { MOEBEL } from '../inhalte/moebel.js';
import { LEER, idx, raumSchluessel } from './karte.js';
import { moebelImRaum, hindernisBei } from './moebel.js';
import { gemerkt } from './durchgang.js';
import { daten, startPlatz, ehrenamtliche } from './personen.js';
import { WOCHE_MIN, slotBeginn, zeitpunkt, kaffeeEnde } from './zeit.js';
import { programmVon, moeglicheVeranstaltungen, dauerVon, mitKirchkaffee } from './ablauf.js';
import { schichtenVon, schichtZeit, kaffeeBeschaeftigt } from './kirchkaffee.js';
import { lagerZeitenVon } from './lager.js';
import { fussweg, torPunkt } from './wege.js';
import { punktAufWeg } from './bewegung.js';
import { musikLevel } from './skills.js';
import { evangelisationVerlassen } from './evangelisation.js';
import { festPlaeneDerWoche } from './feste.js';

const EPS = 1e-6;
export const WEG = -99;   // Koordinate für „daheim“: liegt in keinem Raum und auf keinem Kästchen der Karte

export function dienstAnlegen(z) {
  if (!z.dienst) z.dienst = { plan: {}, ma: {} };
  if (!z.dienst.plan) z.dienst.plan = {};
  if (!z.dienst.ma) z.dienst.ma = {};
  // Schichtbetrieb (27.11.): neue und alte Spielstände. Alte Spielstände stellt Lukas selbst um (keine automatische Einteilung).
  if (z.schichtbetrieb === undefined) z.schichtbetrieb = true;
}
export const schichtbetrieb = z => !!z.schichtbetrieb;

// Alle Mitarbeiter im Dienstplan: Ehrenamtliche und Hauptamtliche
const mitarbeiter = z => z.personen.filter(p => { const d = daten(p); return d && (d.art === 'ehrenamt' || d.art === 'hauptamt'); });
const istHA = p => { const d = daten(p); return !!d && d.art === 'hauptamt'; };
const darf = (s, p) => { const d = daten(p); return !!d && (s.wer === 'alle' ? d.art === 'ehrenamt' || d.art === 'hauptamt' : d.art === s.wer) && leitetErlaubt(d, s); };
// Jugendpastor (27.11.): wer eine Liste `leitet` hat, darf die Stelle „Leitung“ nur bei diesen Veranstaltungen übernehmen
// 0.1.28 (Prüfbericht 2.3): gilt auch für die gemeinsame Stelle „Leitung“ (z. B. Spielenachmittag), wenn ein Hauptamtlicher sie nimmt
const leitetErlaubt = (d, s) => !((s.code === 'leitungHA' || (s.code === 'leitung' && d.art === 'hauptamt')) && s.veranstaltung && Array.isArray(d.leitet) && !d.leitet.includes(s.veranstaltung));
export const darfLeiten = (p, veranstaltung) => { const d = daten(p); return !!d && d.art === 'hauptamt' && (!Array.isArray(d.leitet) || d.leitet.includes(veranstaltung)); };
// Anwesenheit (Jugendpastor, 27.11.): nur von … bis … Uhr in der Gemeinde (ohne Angabe: immer)
const STUNDE = 60, TAG = 24 * STUNDE;
function anwesendUhr(p, t) {
  const a = (daten(p) || {}).anwesend;
  if (!a) return true;
  const h = ((t % TAG) + TAG) % TAG / STUNDE;
  return h >= a.von - EPS && h < a.bis - EPS;
}
// Pastoren-Wohnung (Lukas, Update-Auftrag 0.1.28): Gibt es eine fertige Wohnung, wohnen Pastor und Frau auf dem Gelände.
export function wohnungVon(z, raeume) { return raeume ? raeume.liste.find(r => fertig(r, 'wohnung')) || null : null; }
// Wer wohnt in der Pastoren-Wohnung? Pastor Harder (heimgehen) und die Frau des Pastors (alte Spielstände: an `start` erkennbar)
export const wohntInWohnung = p => { const d = daten(p) || {}; return !!d.heimgehen || !!(d.start && d.name === 'Frau des Pastors'); };
// Pastor Harder ohne Wohnung (Lukas, 0.1.28): kommt 1 Stunde vor seiner ersten Schicht des Tages und geht 1 Stunde nach
// der letzten heim (Stunden: DIENST.heimgehen). An Tagen ohne Schicht (und ohne Fest) bleibt er daheim.
// → Liste der Zeitfenster [{ von, bis }] in absoluten Minuten für den Tag von t und den nächsten Tag
function heimFenster(z, raeume, p, t) {
  const H = DIENST.heimgehen, tag0 = Math.floor(t / TAG), w = zeitpunkt(t).woche, aus = [];
  const zeiten = [...festeVon(z, raeume, p, w).map(f => ({ von: f.von, bis: f.bis }))];
  for (const x of termineVon(z, raeume, p)) for (const woche of [w - 1, w, w + 1]) zeiten.push({ von: woche * WOCHE_MIN + x.t.von, bis: woche * WOCHE_MIN + x.t.bis });
  for (const tag of [tag0 - 1, tag0, tag0 + 1]) {
    const heute = zeiten.filter(x => Math.floor(x.von / TAG) === tag);
    if (heute.length) aus.push({ von: Math.min(...heute.map(x => x.von)) - H.vorher * STUNDE, bis: Math.max(...heute.map(x => x.bis)) + H.nachher * STUNDE });
  }
  return aus;
}
// Ist p gerade in der Gemeinde (auf dem Gelände)? raeume darf fehlen (dann zählt nur die Uhrzeit).
export function anwesend(p, t, z = null, raeume = null) {
  if (!anwesendUhr(p, t)) return false;
  if (!(daten(p) || {}).heimgehen || !z || !raeume || !schichtbetrieb(z)) return true;
  if (wohnungVon(z, raeume)) return true;
  if (!termineVon(z, raeume, p).length) return true; // noch keine Schicht eingeplant (z. B. neues Spiel): bleibt da
  return heimFenster(z, raeume, p, t).some(f => t >= f.von - EPS && t < f.bis - EPS);
}
// Nächster Wechsel der Anwesenheit nach t (absolute Minuten) oder null
function anwesendWechsel(z, raeume, p, t) {
  const a = (daten(p) || {}).anwesend, aus = [];
  if (a) {
    const tag = Math.floor(t / TAG) * TAG;
    aus.push(...[0, 1].flatMap(d => [a.von, a.bis].map(h => tag + d * TAG + h * STUNDE)));
  }
  if ((daten(p) || {}).heimgehen && schichtbetrieb(z) && !wohnungVon(z, raeume) && termineVon(z, raeume, p).length) for (const f of heimFenster(z, raeume, p, t)) aus.push(f.von, f.bis);
  return aus.filter(x => x > t + EPS).sort((x, y) => x - y)[0] ?? null;
}
// Schichten pro Woche: aus den Daten der Person (Frau des Pastors 5), sonst DIENST.schichten bzw. DIENST.schichtenHauptamt.
// Alte Spielstände: die Frau des Pastors wurde dort ohne `schichten` angelegt – sie erkennt man an `start`.
// Schulungen (27.11.): dazu kommen die Schichten aus Schulungen (p.schichtenDazu, z. B. Worshipkonferenz).
export function schichtenMax(p) {
  const d = daten(p) || {};
  const dazu = p.schichtenDazu || 0;
  if (typeof d.schichten === 'number') return d.schichten + dazu;
  if (d.art === 'hauptamt') return DIENST.schichtenHauptamt + dazu;
  return (d.start && d.name === 'Frau des Pastors' ? 5 : DIENST.schichten) + dazu;
}
const raumKey = raumSchluessel;
const fertig = (r, typ) => r.typ && r.typ.id === typ && !r.probleme.length;

// ---- Stellen ----
// Instrumente eines Raums in fester Reihenfolge (wie instrumenteImRaum: je Art höchstens max)
function instrumente(z, r) {
  return MOEBEL.filter(m => m.wirkung && m.wirkung.musik).flatMap(m => moebelImRaum(z, r, m.id).slice(0, m.max || Infinity));
}
// Stellen einer Veranstaltung v im Raum r. foyerListe: fertige Foyers (je eine Stelle Begrüßung).
function veranstaltungStellen(z, r, v, foyerListe) {
  const s = [];
  if (r.typ.einsatzBraucht && r.typ.einsatzBraucht.ehrenamt === 'instrument')
    instrumente(z, r).forEach((m, i) => s.push({ id: `musik${i}`, code: 'musik', wer: 'ehrenamt', ding: m.art, ort: { x: m.x, y: m.y }, raum: r.nr }));
  // Ton-Technik (27.11.): steht ein Tontechnikpult im Gottesdienstraum, gibt es eine Stelle „Tontechnik“ am Pult (nur Ehrenamtliche)
  if (r.typ.einsatzBraucht && r.typ.einsatzBraucht.ehrenamt === 'instrument') {
    const pult = moebelImRaum(z, r, 'tonpult')[0];
    if (pult) s.push({ id: 'ton', code: 'ton', wer: 'ehrenamt', ding: 'tonpult', ort: { x: pult.x, y: pult.y }, raum: r.nr });
  }
  // Leitung durch einen Hauptamtlichen (Gottesdienste, Konfi, Seniorennachmittag): eigene Stelle, steht vorne
  if (!v.leitungOder && [].concat(v.leitung || []).includes('hauptamt')) s.unshift({ id: 'hauptamt', code: 'leitungHA', wer: 'hauptamt', veranstaltung: v.id, ding: null, ort: null, raum: r.nr });
  const leitet = v.leitungOder || [].concat(v.leitung || []).includes('ehrenamt');
  if (leitet) {
    const klavier = (v.braucht || []).includes('klavier') ? moebelImRaum(z, r, 'klavier')[0] : null;
    s.push({ id: 'leitung', code: klavier ? 'chorleitung' : 'leitung', wer: v.leitungOder ? 'alle' : 'ehrenamt', veranstaltung: v.id, ding: klavier ? 'klavier' : null, ort: klavier ? { x: klavier.x, y: klavier.y } : null, raum: r.nr });
  }
  if (v.haltungJeEhrenamt) for (let i = 0; i < (v.ehrenamtMax || 1); i++) s.push({ id: `mit${i}`, code: 'mitarbeit', wer: 'ehrenamt', ding: null, ort: null, raum: r.nr });
  for (const f of foyerListe) s.push({ id: `foyer${raumKey(f)}`, code: 'begruessung', wer: 'alle', ding: null, ort: null, raum: f.nr });
  return s;
}
// Stationen eines Kirchkaffees: so viele Maschinen, wie es Thekenteile gibt (je Station eine Maschine und ein Thekenteil)
function kaffeeStellen(z, r) {
  const maschinen = moebelImRaum(z, r, 'kaffeemaschine'), theken = moebelImRaum(z, r, 'theke');
  return maschinen.slice(0, theken.length).map((m, i) => ({ id: `theke${i}`, code: 'theke', wer: 'alle', ding: 'theke', ort: { x: m.x, y: m.y }, raum: r.nr }));
}
// Ende eines Zeitblocks (Minuten in der Woche)
const blockZeit = (tag, slot) => schichtZeit({ tag, slot }, 0);

// Alle Termine einer Woche mit ihren Stellen. von/bis: Minuten ab Montag 0:00 (in jeder Woche gleich).
// Innerhalb eines Durchgangs von zeitVorruecken wird die Liste gemerkt (dienstMerken), sonst jedes Mal neu berechnet.
let merker = null;
export function dienstMerken(z, raeume) { merker = { z, raeume, liste: null }; }
export function dienstVergessen() { merker = null; }
export function dienstTermine(z, raeume) {
  if (merker && merker.z === z && merker.raeume === raeume && merker.liste) return merker.liste;
  const liste = [], foyerListe = raeume.liste.filter(r => fertig(r, 'foyer'));
  const kaffees = raeume.liste.filter(r => fertig(r, 'kirchkaffee'));
  const lager = raeume.liste.filter(r => fertig(r, 'lager'));
  for (const r of raeume.liste.filter(r => r.typ && moeglicheVeranstaltungen(r.typ).length)) {
    const key = raumKey(r);
    programmVon(z, r).forEach((e, i) => {
      const v = e.art && VERANSTALTUNGEN.find(x => x.id === e.art);
      if (!v) return;
      const beginn = slotBeginn(e, 0);
      liste.push({ key: `v:${key}:${i}`, art: 'veranstaltung', tag: e.tag, slot: e.slot, raum: r.nr, raumKey: key, platz: i, veranstaltung: v.id,
        von: beginn - DIENST.vorlauf, bis: beginn + dauerVon(v.id), stellen: veranstaltungStellen(z, r, v, foyerListe) });
      // Kirchkaffee danach: öffnet am Ende der Veranstaltung, schließt 2 Stunden nach dem Ende des Gottesdienstes
      if (mitKirchkaffee(v.id) && r.typ.id === 'gottesdienst') for (const k of kaffees) {
        const stellen = kaffeeStellen(z, k);
        if (!stellen.length) continue;
        liste.push({ key: `kn:${raumKey(k)}:${key}:${i}`, art: 'kaffeeNach', tag: e.tag, slot: e.slot, raum: k.nr, raumKey: raumKey(k), nachRaum: r.nr, platz: i,
          veranstaltung: v.id, von: beginn + dauerVon(v.id), bis: kaffeeEnde(beginn, v.id), stellen });
      }
    });
  }
  for (const k of kaffees) {
    const stellen = kaffeeStellen(z, k);
    if (!stellen.length) continue;
    for (const s of schichtenVon(z, k)) {
      const f = blockZeit(s.tag, s.slot);
      liste.push({ key: `ko:${raumKey(k)}:${s.tag}:${s.slot}`, art: 'kaffee', tag: s.tag, slot: s.slot, raum: k.nr, raumKey: raumKey(k), von: f.von, bis: f.bis, stellen });
    }
  }
  // Logistik (27.11.): je Lager nur zu seinen Logistik-Zeiten (Klick aufs Lager), eine Stelle je Regal in diesem Lager
  for (const r of lager) {
    const regale = moebelImRaum(z, r, 'regal');
    if (!regale.length) continue;
    for (const s of lagerZeitenVon(z, r)) {
      const f = blockZeit(s.tag, s.slot);
      liste.push({ key: `lg:${raumKey(r)}:${s.tag}:${s.slot}`, art: 'logistik', tag: s.tag, slot: s.slot, raum: r.nr, raumKey: raumKey(r), von: f.von, bis: f.bis,
        stellen: regale.map((m, i) => ({ id: `regal${i}`, code: 'regal', wer: 'alle', ding: 'regal', ort: { x: m.x, y: m.y }, raum: r.nr })) });
    }
  }
  // Büro (27.11.): je Schreibtisch eine Stelle, vorerst höchstens BUERO.plaetze im ganzen Spiel
  const tische = raeume.liste.filter(r => fertig(r, 'buero')).flatMap(r => moebelImRaum(z, r, 'schreibtisch').map(m => ({ m, r }))).slice(0, BUERO.plaetze);
  for (let tag = 0; tag < 7; tag++) for (const sl of SLOTS) {
    const f = blockZeit(tag, sl.id);
    if (tische.length) liste.push({ key: `bu:${tag}:${sl.id}`, art: 'buero', tag, slot: sl.id, raum: null, von: f.von, bis: f.bis,
      stellen: tische.map(({ m, r }, i) => ({ id: `tisch${i}`, code: 'schreibtisch', wer: 'ehrenamt', ding: 'schreibtisch', ort: { x: m.x, y: m.y }, raum: r.nr })) });
    liste.push({ key: `ev:${tag}:${sl.id}`, art: 'evangelisation', tag, slot: sl.id, raum: null, von: f.von, bis: f.bis,
      stellen: EVANGELISATION.standplaetze.map((o, i) => ({ id: `platz${i}`, code: 'evangelisation', wer: 'alle', ding: null, ort: { ...o }, raum: null })) });
  }
  liste.sort((a, b) => a.von - b.von);
  if (merker && merker.z === z && merker.raeume === raeume) merker.liste = liste;
  return liste;
}

// Wer steht auf dieser Stelle? (nur Mitarbeiter, die es noch gibt und die diese Stelle übernehmen dürfen)
function personAuf(z, termin, stelleId) {
  const id = ((z.dienst && z.dienst.plan[termin.key]) || {})[stelleId];
  const p = id && z.personen.find(x => x.id === id);
  const s = p && termin.stellen.find(x => x.id === stelleId);
  return s && darf(s, p) && !p.schulung ? p : null;   // Prüfung 01.12.: wer auf Schulung ist, arbeitet nicht (auch nicht über alte Einträge)
}
// Termine einer Person (mit ihrer Stelle)
// Leistung (27.11.): im Durchgang nur einmal ausgerechnet (der Plan ändert sich nur über stelleSetzen, nie während die Zeit läuft)
// Leistung (04.12.): beim ersten Aufruf im Durchgang wird der ganze Dienstplan einmal durchgegangen und für alle Personen
// zugleich einsortiert – vorher wurde für jede Person der ganze Plan durchsucht (bei vielen Menschen spürbar).
function termineVon(z, raeume, p) {
  const m = merker && merker.z === z && merker.raeume === raeume ? merker : null;
  if (!m) return dienstTermine(z, raeume).flatMap(t => t.stellen.filter(s => personAuf(z, t, s.id) === p).map(s => ({ t, s })));
  if (!m.vonPerson || m.anzahl !== z.personen.length) {
    m.vonPerson = new Map(); m.anzahl = z.personen.length;
    for (const t of dienstTermine(z, raeume)) for (const s of t.stellen) {
      const wer = personAuf(z, t, s.id);
      if (!wer) continue;
      if (!m.vonPerson.has(wer)) m.vonPerson.set(wer, []);
      m.vonPerson.get(wer).push({ t, s });
    }
  }
  return m.vonPerson.get(p) || KEINE;
}
const KEINE = Object.freeze([]);
export function schichtenBelegt(z, raeume, p) { return new Set(termineVon(z, raeume, p).map(x => x.t.key)).size; }
const ueberschneiden = (a, b) => a.von < b.bis - EPS && b.von < a.bis - EPS;

// Raum-Kennungen haben sich durch einen Umbau geändert (karte.js → raeumeUmziehen): Dienstplan-Einträge, Festpläne und
// Schaukasten-Aushänge ziehen mit (14.12.2026 – vorher verloren z. B. alle Schichten ihren Raum, sobald man einen Raum nach
// oben oder links vergrößerte). umzug: Map alte Kennung → neue Kennung.
export function raumKennungenUmziehen(z, umzug) {
  if (!umzug || !umzug.size) return;
  const neu = k => (umzug.has(Number(k)) ? String(umzug.get(Number(k))) : k);
  if (z.dienst && z.dienst.plan) {
    const plan = {};
    for (const [key, stellen] of Object.entries(z.dienst.plan)) {
      const t = key.split(':');
      if (t[0] === 'v' || t[0] === 'ko' || t[0] === 'lg') t[1] = neu(t[1]);
      if (t[0] === 'kn') { t[1] = neu(t[1]); t[2] = neu(t[2]); }
      const ziel = plan[t.join(':')] || (plan[t.join(':')] = {});
      for (const [sid, pid] of Object.entries(stellen)) ziel[sid.startsWith('foyer') ? 'foyer' + neu(sid.slice(5)) : sid] = pid;
    }
    z.dienst.plan = plan;
  }
  for (const f of Object.values((z.feste && z.feste.plaene) || {})) if (f && umzug.has(f.raum)) f.raum = umzug.get(f.raum);
  for (const m of z.moebel) if (m.aushang && umzug.has(m.aushang.zelle)) m.aushang.zelle = umzug.get(m.aushang.zelle);
}

// ---- Befehl: Stelle besetzen oder frei machen ----
// → 'ok' | 'keine' (Termin/Stelle gibt es nicht) | 'person' (darf diese Stelle nicht übernehmen) | 'doppelt' (hat bei diesem Termin
//   schon eine Stelle) | 'voll' (alle Schichten der Woche vergeben) | 'zeit' (überschneidet sich mit einer anderen Schicht)
//   | 'schulung' (ist gerade auf Schulung, 27.11.)
export function stelleSetzen(z, raeume, key, stelleId, personId) {
  dienstAnlegen(z);
  const t = dienstTermine(z, raeume).find(x => x.key === key), s = t && t.stellen.find(x => x.id === stelleId);
  if (!s) return 'keine';
  const plan = z.dienst.plan;
  if (!personId) {
    if (plan[key]) { delete plan[key][stelleId]; if (!Object.keys(plan[key]).length) delete plan[key]; }
    hinPruefen(z);
    return 'ok';
  }
  const p = z.personen.find(x => x.id === personId);
  if (!p) return 'person';
  if (!leitetErlaubt(daten(p) || {}, s)) return 'leitet';   // Jugendpastor: diese Veranstaltung leitet er nicht
  if (!darf(s, p)) return 'person';
  if (personAuf(z, t, stelleId) === p) return 'ok';
  if (p.schulung) return 'schulung';   // Schulungen (27.11.): während der Schulung keine Schichten
  const eigene = termineVon(z, raeume, p);
  if (eigene.some(x => x.t.key === key)) return 'doppelt';
  if (new Set(eigene.map(x => x.t.key)).size >= schichtenMax(p)) return 'voll';
  if (eigene.some(x => ueberschneiden(x.t, t))) return 'zeit';
  (plan[key] = plan[key] || {})[stelleId] = p.id;
  hinPruefen(z);   // 14.12.2026: wer von dieser Stelle verdrängt wurde und schon unterwegs war, läuft nicht mehr dorthin
  return 'ok';
}
// Prüfung 01.12.: Wer zu einer Schicht unterwegs ist, die es für ihn nicht mehr gibt, läuft nicht mehr dorthin –
// sonst bricht er zur nächsten Schicht nicht rechtzeitig auf (m.hin blieb stehen).
function hinPruefen(z) {
  for (const [id, m] of Object.entries(z.dienst.ma || {})) if (m && m.hin && !Object.values(z.dienst.plan[m.hin.key] || {}).includes(id)) m.hin = null;
}
// Prüfung 01.12.: Plan aufräumen, nachdem sich Termine geändert haben (Bauen, Öffnungs-/Logistik-Zeiten, Veranstaltung verlegt).
// Weg kommen Einträge, deren Termin oder Stelle es nicht mehr gibt, und Einträge, die sich jetzt mit einer früheren Schicht derselben
// Person überschneiden oder über ihre Schichten pro Woche gehen. Vorher blieben sie versteckt liegen und lebten später ungeprüft wieder auf.
export function dienstAufraeumen(z, raeume) {
  if (!z.dienst || !z.dienst.plan) return;
  const plan = z.dienst.plan, termine = dienstTermine(z, raeume), nachKey = new Map(termine.map(x => [x.key, x]));
  const weg = (key, sid) => { delete plan[key][sid]; if (!Object.keys(plan[key]).length) delete plan[key]; };
  for (const key of Object.keys(plan)) {
    const x = nachKey.get(key);
    for (const sid of Object.keys(plan[key])) if (!x || !x.stellen.some(s => s.id === sid)) weg(key, sid);
  }
  const behalten = new Map();   // Person-id → behaltene Termine (termine sind nach Beginn sortiert: die früheren bleiben)
  for (const x of termine) for (const s of x.stellen) {
    const id = plan[x.key] && plan[x.key][s.id], p = id && z.personen.find(q => q.id === id);
    if (!p) continue;
    const eigene = behalten.get(id) || [];
    if (eigene.some(e => e.key === x.key || ueberschneiden(e, x)) || eigene.length >= schichtenMax(p)) { weg(x.key, s.id); continue; }
    eigene.push(x); behalten.set(id, eigene);
  }
  hinPruefen(z);
}

// ---- Für die Spielregeln ----
// Eingeteilte Mitarbeiter einer Veranstaltung (Raum r, Platz i):
// { alle: Ehrenamtliche (ohne Begrüßung im Foyer), musik, ton (Tontechniker, 27.11.), hauptamt: Hauptamtliche mit einer Leitungs-Stelle }
export function veranstaltungDienst(z, raeume, r, platz) {
  const t = dienstTermine(z, raeume).find(x => x.key === `v:${raumKey(r)}:${platz}`);
  if (!t) return { alle: [], musik: [], musikPlaetze: instrumente(z, r).map(() => null), ton: [], hauptamt: [] };
  const besetzt = t.stellen.map(s => ({ s, p: personAuf(z, t, s.id) })).filter(x => x.p);
  // Musiker je Instrument (0.1.28): Stelle musik<i> gehört zum i. Instrument der Reihe
  const musikPlaetze = instrumente(z, r).map((m, i) => personAuf(z, t, `musik${i}`) || null);
  return { musikPlaetze, alle: besetzt.filter(x => x.s.code !== 'begruessung' && !istHA(x.p)).map(x => x.p), musik: besetzt.filter(x => x.s.code === 'musik').map(x => x.p),
    ton: besetzt.filter(x => x.s.code === 'ton').map(x => x.p),
    hauptamt: besetzt.filter(x => istHA(x.p) && (x.s.code === 'leitungHA' || x.s.code === 'leitung')).map(x => x.p) };
}
// Foyers mit eingeteiltem Begrüßungsdienst für einen Termin (Raum-Nummern)
export function begruessungDienst(z, raeume, raumSchluessel, platz) {
  const t = dienstTermine(z, raeume).find(x => x.key === `v:${raumSchluessel}:${platz}`);
  return new Set(t ? t.stellen.filter(s => s.code === 'begruessung' && personAuf(z, t, s.id)).map(s => s.raum) : []);
}
// Wie viele Stellen im Kirchkaffee nach dieser Veranstaltung besetzt sind (für die Prognose)
export function kaffeeNachBesetzt(z, raeume, raumSchluessel, platz) {
  return dienstTermine(z, raeume).filter(t => t.art === 'kaffeeNach' && t.key.endsWith(`:${raumSchluessel}:${platz}`))
    .reduce((n, t) => n + t.stellen.filter(s => personAuf(z, t, s.id)).length, 0);
}
// Nächste Öffnung eines Kirchkaffees laut Dienstplan (mit mindestens einer besetzten Stelle) – Minuten oder null
export function naechsteKaffeeSchicht(z, raeume, raum, t = z.minuten) {
  const w = zeitpunkt(t).woche, werte = [];
  for (const x of dienstTermine(z, raeume)) {
    if (x.raum !== raum.nr || (x.art !== 'kaffee' && x.art !== 'kaffeeNach') || !x.stellen.some(s => personAuf(z, x, s.id))) continue;
    for (const woche of [w, w + 1]) { const von = woche * WOCHE_MIN + x.von; if (von > t) werte.push(von); }
  }
  return werte.length ? Math.min(...werte) : null;
}
// Hat dieses Kirchkaffee überhaupt jemanden im Dienstplan?
export function kaffeeGeplant(z, raeume, raum) {
  return dienstTermine(z, raeume).some(x => x.raum === raum.nr && (x.art === 'kaffee' || x.art === 'kaffeeNach') && x.stellen.some(s => personAuf(z, x, s.id)));
}

// Büro (27.11.): alle besetzten Büro-Schichten der Woche → [{ key, von, bis, raum, person }] (von/bis: Minuten ab Montag 0:00)
export function bueroSchichten(z, raeume) {
  return dienstTermine(z, raeume).filter(t => t.art === 'buero').flatMap(t => t.stellen.map(s => ({ s, p: personAuf(z, t, s.id) })).filter(x => x.p)
    .map(x => ({ key: t.key, von: t.von, bis: t.bis, raum: x.s.raum, person: x.p })));
}

// Feste, die p leitet (nur Hauptamtliche), in den Wochen w-1 bis w+1 – absolute Minuten. Zählen nicht als Schicht.
function festeVon(z, raeume, p, w) {
  if (!istHA(p)) return [];
  const aus = [];
  for (const woche of [w - 1, w, w + 1]) for (const f of festPlaeneDerWoche(z, woche)) {
    if (f.plan.leitung !== p.id) continue;
    const nr = raeume.gruppe[f.plan.raum], r = nr >= 0 ? raeume.liste[nr] : null;
    if (!r || !r.typ) continue;
    const von = slotBeginn({ tag: f.tag, slot: f.plan.slot }, woche);
    aus.push({ t: { key: `fest:${f.schluessel}`, art: 'fest', von, bis: von + dauerVon(f.plan.art) }, s: { id: 'fest', code: 'leitungHA', ort: null, raum: r.nr }, von, bis: von + dauerVon(f.plan.art) });
  }
  return aus;
}
// Welche Schicht hat p gerade? → { t, s } oder null. Zeit t in Minuten seit Spielbeginn. Ein Fest geht vor.
export function aktiveSchicht(z, raeume, p, t = z.minuten) {
  const w = zeitpunkt(t).woche;
  for (const f of festeVon(z, raeume, p, w)) if (t >= f.von - EPS && t < f.bis - EPS) return f;
  for (const x of termineVon(z, raeume, p)) for (const woche of [w - 1, w]) {
    const von = woche * WOCHE_MIN + x.t.von, bis = woche * WOCHE_MIN + x.t.bis;
    if (t >= von - EPS && t < bis - EPS) return x;
  }
  return null;
}
// Hat p eine Schicht, die sich mit [von, bis) überschneidet? (absolute Minuten)
function schichtImZeitraum(z, raeume, p, von, bis) {
  const w = zeitpunkt(von).woche;
  return termineVon(z, raeume, p).some(x => [w - 1, w, w + 1].some(woche => ueberschneiden({ von: woche * WOCHE_MIN + x.t.von, bis: woche * WOCHE_MIN + x.t.bis }, { von, bis })));
}

// Gottesdienstbesuch ohne Schicht (Lukas, 27.11.): Ehrenamtliche, die sonntagvormittags in einen Gottesdienst kommen.
// L: Ablauf des Termins, g: Raum-Eintrag aus gottesdienstRaeume → [{ id, vorname, voll, ea: true }]
export function besuchendeEhrenamtliche(z, raeume, L, g, zufall = Math.random) {
  if (!schichtbetrieb(z) || !g || g.typ.id !== 'gottesdienst' || L.plan.tag !== DIENST.besuch.tag || L.plan.slot !== DIENST.besuch.slot) return [];
  const bis = L.beginn + dauerVon(L.art), kommen = [];
  for (const p of ehrenamtliche(z)) {
    if (p.schulung) continue;   // Schulungen (27.11., Lukas): wer auf Schulung ist, kommt nicht in den Gottesdienst
    if (schichtImZeitraum(z, raeume, p, L.beginn, bis)) continue;
    if (zufall() >= DIENST.besuch.chance) continue;
    const name = daten(p).name || '';
    kommen.push({ id: p.id, vorname: name.split(' ')[0], voll: name, ea: true });
  }
  return kommen;
}

// ---- Wo steht ein Ehrenamtlicher in seiner Schicht? ----
const TOR = torPunkt;
// Leistung (27.11.): Der Weg hängt nur von Wänden und Möbeln ab – innerhalb eines Durchgangs wird er je Start und Ziel
// nur einmal gesucht (vorher bei jedem Ereignis neu, bis zu 6 Stunden vor jeder Schicht).
const gehen = (z, von, nach, t) => fussweg(z, von, nach, t, { merken: 'dienstWeg' });
const ankunft = b => b.t0 + b.laenge / LAUFTEMPO;
// Freies Kästchen im Raum, möglichst nah an ort (sonst nah an der Mitte)
function platzImRaum(z, raum, ort, p) {
  const ziel = ort || { x: (raum.box.minX + raum.box.maxX) / 2, y: (raum.box.minY + raum.box.maxY) / 2 };
  let beste = null;
  for (const c of raum.zellen) {
    const x = c % z.w, y = (c / z.w) | 0;
    if (z.zellen[c] !== LEER || hindernisBei(z, x, y) || z.personen.some(q => q !== p && !q.daheim && q.x === x && q.y === y)) continue;
    const d = Math.hypot(x - ziel.x, y - ziel.y);
    if (!beste || d < beste.d) beste = { x, y, d };
  }
  return beste ? { x: beste.x, y: beste.y } : null;
}
// Ist p schon dort, wo seine Stelle ist?
function amPlatz(z, raeume, p, s) {
  if (p.daheim) return false;
  if (s.raum === null) return !!s.ort && p.x === s.ort.x && p.y === s.ort.y;   // Evangelisation: am Standplatz
  return raeume.gruppe[idx(z, p.x, p.y)] === s.raum;
}
function zielVon(z, raeume, p, s) {
  if (s.raum === null) return s.ort ? { ...s.ort } : null;
  const r = raeume.liste[s.raum];
  return r ? platzImRaum(z, r, s.ort, p) : null;
}

// Ist das Kästchen frei (keine andere Person, die gerade da ist)?
const frei = (z, o, p) => !hindernisBei(z, o.x, o.y) && !z.personen.some(q => q !== p && !q.daheim && q.x === o.x && q.y === o.y);
// Wo ist er gerade auf seinem Weg? (null: steht nicht auf einem Weg)
const unterwegsPunkt = (m, t) => m.bew && t < ankunft(m.bew) - EPS ? punktAufWeg(m.bew, Math.max(0, t - m.bew.t0) * LAUFTEMPO) : null;

// ---- Pünktlich zur Schicht (Lukas, 27.11.) ----
// So weit im Voraus wird der Weg zur nächsten Schicht ausgerechnet (Spielminuten; länger dauert kein Weg über das Gelände)
const VORAUS = 6 * 60;
// Nächste Schicht von p nach t (absolute Minuten) → { t, s, von } | null
function naechsteSchicht(z, raeume, p, t) {
  const w = zeitpunkt(t).woche;
  let beste = null;
  for (const x of termineVon(z, raeume, p)) for (const woche of [w, w + 1]) {
    const von = woche * WOCHE_MIN + x.t.von;
    if (von > t + EPS && (!beste || von < beste.von)) beste = { ...x, von };
  }
  for (const f of festeVon(z, raeume, p, w)) if (f.von > t + EPS && (!beste || f.von < beste.von)) beste = f;
  return beste;
}
// Daheim (oder auf dem Heimweg) und bald Schicht: Weg ausrechnen und genau so früh loslaufen, dass er zum Beginn da ist.
// Merkt sich in m.vor, wann er los muss (für dienstSchritt), und in m.hin, wohin er gerade unterwegs ist.
// Für die Regeln bleibt er bis zum Schichtbeginn daheim. → true, wenn er gerade losgelaufen ist
function aufbrechen(z, raeume, p, m, t) {
  if (m.hin) return false;
  const n = naechsteSchicht(z, raeume, p, t);
  if (!n || n.von - t > VORAUS) { m.vor = null; return false; }
  const ziel = zielVon(z, raeume, p, n.s);
  if (!ziel) { m.vor = null; return false; }
  const start = unterwegsPunkt(m, t) || (p.daheim ? TOR() : { x: p.x, y: p.y });   // Hauptamtliche: von dort, wo sie gerade sind
  const b = gehen(z, start, ziel, t), los = n.von - b.laenge / LAUFTEMPO;
  if (t < los - EPS) { m.vor = { key: n.t.key, los }; return false; }
  b.t0 = los;   // genau zum Schichtbeginn am Ziel
  if (los < t - EPS) {   // zu spät dran (z. B. direkt aus der vorigen Schicht): so schnell es geht hin
    b.t0 = t;
  }
  m.bew = b; m.hin = { key: n.t.key, ziel }; m.vor = null;
  return true;
}

// Wo wartet ein Hauptamtlicher ohne Schicht? (Lukas, 27.11.: Jugendpastor im Kirchkaffee; gibt es keins oder ist kein
// Kästchen frei: Startplatz wie Pastor Harder)
function wartePlatz(z, raeume, p) {
  const w = wohntInWohnung(p) ? wohnungVon(z, raeume) : null;   // Pastoren-Wohnung (0.1.28): dort wartet er zuerst
  if (w) { const o = platzImRaum(z, w, null, p); if (o) return o; }
  const typ = (daten(p) || {}).wartet;
  if (typ) for (const r of raeume.liste.filter(r => fertig(r, typ))) { const o = platzImRaum(z, r, null, p); if (o) return o; }
  return startPlatz();
}
// Seelsorge (27.11.): Ist ein Hauptamtlicher frei für ein Gespräch? = in der Gemeinde und gerade ohne Schicht
export function freiFuerGespraech(z, raeume, p, t = z.minuten) {
  if (p.daheim || !anwesend(p, t, z, raeume)) return false;
  return !schichtbetrieb(z) || !raeume || !aktiveSchicht(z, raeume, p, t);
}

// Bleibt p ohne Schicht auf dem Gelände (statt daheim)? Hauptamtliche, solange sie anwesend sind; mit Pastoren-Wohnung
// auch die Frau des Pastors – außer sie ist gerade als Besucherin zu einem Gottesdienst unterwegs (dann zeigt sie der Ablauf).
function bleibtDa(z, raeume, p, t) {
  if (istHA(p)) return anwesend(p, t, z, raeume);
  return wohntInWohnung(p) && !p.schulung && !!wohnungVon(z, raeume) && !alsGastUnterwegs(z, p, t);
}
const alsGastUnterwegs = (z, p, t) => (z.laeufe || []).some(L => (L.gaeste || []).some(g => g.id === p.id && !(g.los > t)));
// Merkt sich, ob der Warteplatz in der Wohnung war – ändert sich das (Wohnung gebaut/abgerissen), sucht er neu
const wohnKey = (z, raeume, p) => { const w = wohntInWohnung(p) ? wohnungVon(z, raeume) : null; return w ? Math.min(...w.zellen) : null; };

// ---- Alles bis jetzt Fällige: Ehrenamtliche kommen zu ihrer Schicht oder gehen heim ----
export function dienstAktualisieren(z, raeume) {
  if (!schichtbetrieb(z)) return false;
  dienstAnlegen(z);
  const t = z.minuten, M = z.dienst.ma;
  let geaendert = false;
  for (const p of mitarbeiter(z)) {
    const jetzt = aktiveSchicht(z, raeume, p, t), m = M[p.id] || (M[p.id] = { bew: null }), ha = istHA(p);
    const wartet = bleibtDa(z, raeume, p, t), wk = wohnKey(z, raeume, p);
    if (m.ruhe && m.wk !== wk) m.ruhe = null;   // Wohnung gebaut oder abgerissen: neuen Warteplatz suchen
    if (jetzt) {
      if (amPlatz(z, raeume, p, jetzt.s)) { if (ha) m.ruhe = null; continue; }
      if (!p.daheim && kaffeeBeschaeftigt(z, p.id)) continue;   // erst die Schlange fertig bedienen
      const ziel = zielVon(z, raeume, p, jetzt.s);
      if (!ziel) continue;
      m.ruhe = null;
      // Schon unterwegs hierher (pünktlich losgelaufen) und der Platz ist noch frei: einfach weiterlaufen
      const hin = (p.daheim || ha) && m.hin && m.hin.key === jetzt.t.key && m.bew ? m.hin.ziel : null;
      if (hin && frei(z, hin, p)) { if (!p.daheim) evangelisationVerlassen(z, p); p.x = hin.x; p.y = hin.y; p.daheim = false; m.hin = null; geaendert = true; continue; }
      let start;
      if (p.daheim) start = unterwegsPunkt(m, t) || TOR();   // war gerade auf dem Heimweg (oder auf dem Hinweg zu einem besetzten Platz)
      else { start = { x: p.x, y: p.y }; evangelisationVerlassen(z, p); }
      m.bew = gehen(z, start, ziel, t); m.hin = null;
      p.x = ziel.x; p.y = ziel.y; p.daheim = false;
      geaendert = true;
    } else if (wartet) {
      // Hauptamtliche gehen nicht heim (Lukas, 27.11.): nach der Schicht zurück zu ihrem Wartplatz auf dem Gelände
      // (Pastor Harder: Startplatz; Jugendpastor: im Kirchkaffee, sonst Startplatz). Wer daheim war (Jugendpastor
      // morgens), kommt sichtbar vom Tor.
      if (p.daheim) {
        const s = wartePlatz(z, raeume, p);
        m.bew = gehen(z, TOR(), s, t);   // kommt sichtbar vom Tor (Jugendpastor morgens, Pastor Harder vor der Schicht)
        p.x = s.x; p.y = s.y; p.daheim = false; m.ruhe = true; m.wk = wk; geaendert = true;
      } else if (m.ruhe === undefined || m.ruhe === null) {
        if (kaffeeBeschaeftigt(z, p.id)) continue;
        const s = wartePlatz(z, raeume, p);
        if (p.x !== s.x || p.y !== s.y) { evangelisationVerlassen(z, p); m.bew = gehen(z, { x: p.x, y: p.y }, s, t); p.x = s.x; p.y = s.y; geaendert = true; }
        m.ruhe = true; m.wk = wk;
      }
    } else if (!p.daheim) {
      if (kaffeeBeschaeftigt(z, p.id)) continue;   // Schlange fertig bedienen bzw. Einkauf zu Ende bringen
      evangelisationVerlassen(z, p);
      m.bew = gehen(z, { x: p.x, y: p.y }, TOR(), t);
      p.x = WEG; p.y = WEG; p.daheim = true; m.ruhe = null;   // Jugendpastor nach 23 Uhr: daheim
      geaendert = true;
    }
    if ((p.daheim || ha || wartet) && !jetzt && aufbrechen(z, raeume, p, m, t)) geaendert = true;
  }
  for (const id of Object.keys(M)) if (!z.personen.some(p => p.id === id)) delete M[id];
  return geaendert;
}
// Nächster Zeitpunkt, zu dem jemand kommt oder geht (für das Tick-System)
export function dienstSchritt(z, raeume) {
  if (!schichtbetrieb(z) || !z.dienst) return null;
  const t = z.minuten, w = zeitpunkt(t).woche, zeiten = [];
  const benutzt = new Set(Object.values(z.dienst.plan).flatMap(o => Object.values(o)));
  const feste = mitarbeiter(z).filter(istHA).flatMap(p => festeVon(z, raeume, p, w));
  const wechsel = mitarbeiter(z).filter(istHA).map(p => anwesendWechsel(z, raeume, p, t)).filter(x => x !== null && x !== undefined);
  if (!benutzt.size && !feste.length && !wechsel.length && ehrenamtliche(z).every(p => p.daheim) && mitarbeiter(z).filter(istHA).every(p => { const m = z.dienst.ma[p.id]; return m && m.ruhe; })) return null;
  zeiten.push(...wechsel);   // Jugendpastor: kommt um 7 Uhr, geht um 23 Uhr heim
  for (const x of dienstTermine(z, raeume)) {
    if (!x.stellen.some(s => personAuf(z, x, s.id))) continue;
    for (const woche of [w, w + 1]) for (const g of [x.von, x.bis]) { const a = woche * WOCHE_MIN + g; if (a > t + EPS) zeiten.push(a); }
  }
  for (const f of feste) for (const a of [f.von, f.bis]) if (a > t + EPS) zeiten.push(a);
  // Pünktlich zur Schicht: Weg rechtzeitig ausrechnen (VORAUS vor Beginn) und genau dann loslaufen
  for (const p of mitarbeiter(z)) {
    const m = z.dienst.ma[p.id];
    if (m && m.vor && m.vor.los > t + EPS) zeiten.push(m.vor.los);
    else if ((p.daheim || istHA(p)) && !(m && m.hin)) { const n = naechsteSchicht(z, raeume, p, t); if (n && n.von - VORAUS > t + EPS) zeiten.push(n.von - VORAUS); }
  }
  // Wer ohne Schicht noch da ist (z. B. Schlange bedient), wird beim nächsten Schritt heimgeschickt (Hauptamtliche: zum Startplatz)
  // Pastoren-Wohnung (0.1.28): ebenso, wer in die Wohnung (oder aus ihr heraus) muss
  if (mitarbeiter(z).some(p => { if (aktiveSchicht(z, raeume, p, t) || kaffeeBeschaeftigt(z, p.id)) return false;
    const m = z.dienst.ma[p.id];
    return bleibtDa(z, raeume, p, t) ? !(m && m.ruhe && m.wk === wohnKey(z, raeume, p)) || p.daheim : !p.daheim; })) zeiten.push(t + 1);
  const n = Math.min(...zeiten);
  return Number.isFinite(n) ? { zeit: n, tun: (zz, rr) => dienstAktualisieren(zz, rr) } : null;
}

// ---- Für die Anzeige ----
// Wo läuft ein Ehrenamtlicher gerade? (auf dem Weg zur Schicht oder nach Hause) → { x, y } | null
export function dienstPosition(z, p) {
  const m = z.dienst && z.dienst.ma[p.id];
  if (!m || !m.bew || z.minuten >= ankunft(m.bew) - EPS) return null;
  return punktAufWeg(m.bew, Math.max(0, z.minuten - m.bew.t0) * LAUFTEMPO);
}
// Ist er an seiner Stelle angekommen? (Evangelisation: erst dann spricht er Leute an)
export function dienstAngekommen(z, p, t = z.minuten) {
  const m = z.dienst && z.dienst.ma[p.id];
  return !p.daheim && (!m || !m.bew || t >= ankunft(m.bew) - EPS);
}
export function dienstAnkunft(z, p) {
  const m = z.dienst && z.dienst.ma[p.id];
  return m && m.bew ? ankunft(m.bew) : -Infinity;
}

// Menü „Mitarbeiter“: alle Ehren- und Hauptamtlichen (art) mit ihren Schichten und alle Termine der Woche mit ihren Stellen
// (wer: wer die Stelle übernehmen darf). Tab „Ehrenamt“ bzw. „Hauptamt“ wählt die Oberfläche.
// Namen der Räume und Veranstaltungen macht die Oberfläche aus den Kennungen.
export function dienstplanInfo(z, raeume) {
  dienstAnlegen(z);
  const termine = dienstTermine(z, raeume);
  const nummer = nr => {   // Raum-Nummer, wenn es mehrere Räume dieser Art gibt (wie im Gemeindekalender)
    const r = raeume.liste[nr]; if (!r || !r.typ) return null;
    const gleiche = raeume.liste.filter(x => x.typ && x.typ.id === r.typ.id);
    return gleiche.length > 1 ? gleiche.indexOf(r) + 1 : null;
  };
  const raumInfo = nr => { const r = nr === null || nr === undefined ? null : raeume.liste[nr]; return r && r.typ ? { nr, typ: r.typ.id, name: r.typ.name, nummer: nummer(nr) } : null; };
  return {
    personen: mitarbeiter(z).map(p => { const d = daten(p); return { id: p.id, art: d.art, name: d.name, kuerzel: d.kuerzel, belegt: schichtenBelegt(z, raeume, p), max: schichtenMax(p),
      jugend: !!(d.herkunft && d.herkunft.jugend), daheim: !!p.daheim, schulung: !!p.schulung, leitet: Array.isArray(d.leitet) ? [...d.leitet] : null }; }),
    termine: termine.map(x => ({ key: x.key, art: x.art, tag: x.tag, slot: x.slot, veranstaltung: x.veranstaltung || null,
      veranstaltungName: ((x.veranstaltung && VERANSTALTUNGEN.find(v => v.id === x.veranstaltung)) || {}).name || null,
      raum: raumInfo(x.raum), nachRaum: raumInfo(x.nachRaum),
      stellen: x.stellen.map(s => { const p = personAuf(z, x, s.id), d = p && daten(p);
        return { id: s.id, code: s.code, wer: s.wer, ding: s.ding, dingName: ((s.ding && MOEBEL.find(m => m.id === s.ding)) || {}).name || null,
          raum: raumInfo(s.raum), person: p ? { id: p.id, name: d.name, kuerzel: d.kuerzel } : null }; }) }))
  };
}
