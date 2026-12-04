// Baukatalog (Redesign Baumenü, 04.12.2026): WAS im Baumenü steht und in welcher Ordnung – ohne Bildschirm, damit es
// mit Tests geprüft werden kann. Die Bauleiste (bauleiste.js) zeichnet daraus Reiter, Gruppen und Karten.
// Einfach erklärt: Hier steht die „Speisekarte“ des Baumenüs. Neue Möbel erscheinen automatisch unter ihrer Kategorie
// (Eintrag `kategorie` in inhalte/moebel.js); in welcher Gruppe sie landen, ergibt sich aus ihren Werten (Instrument, Ton-Technik …).
import { TEXTE } from '../inhalte/texte.js';

// Reiter oben, in drei Gruppen (Idee aus Cities: Skylines und Two Point Hospital: Bauen · Räume einrichten · Deko & Gelände).
export const REITER_GRUPPEN = [
  { id: 'bauen', reiter: ['bauen'] },
  { id: 'raeume', reiter: ['gottesdienst', 'kirchkaffee', 'gemeindesaal', 'foyer', 'toiletten', 'lager', 'buero', 'wohnung'] },
  { id: 'draussen', reiter: ['deko', 'aussen'] }   // Name der Gruppe: „Deko & Gelände“
];
export const KATEGORIEN = REITER_GRUPPEN.flatMap(g => g.reiter);
// Bild auf dem Reiter: ein typisches Möbel der Kategorie (gemalt wie im Spiel)
export const REITER_BILD = { bauen: 'wand', gottesdienst: 'kanzel', kirchkaffee: 'kaffeemaschine', gemeindesaal: 'klavier', foyer: 'garderobe',
  toiletten: 'wc', lager: 'regal', buero: 'schreibtisch', wohnung: 'sessel', deko: 'blumen', aussen: 'baum' };
// Raum-Reiter tragen die Farbe ihres Raumtyps (wie auf der Karte und im Spicker)
export const RAUMTYP_VON = { gottesdienst: 'gottesdienst', kirchkaffee: 'kirchkaffee', gemeindesaal: 'gemeindesaal', foyer: 'foyer',
  toiletten: 'toiletten', lager: 'lager', buero: 'buero', wohnung: 'wohnung' };

// Werkzeuge ohne Möbel: Wände, Türen, Fenster, Raum festlegen; Bodentypen (Bühne) stehen vor den Möbeln ihres Reiters.
export const WERKZEUGE = { bauen: [['waende', ['wand', 'tuer', 'fenster']], ['raum', ['raum']]] };
export const BODEN = { gottesdienst: ['buehne'] };
export const BAUKOSTEN_KARTEN = ['wand', 'tuer', 'fenster', 'buehne'];
// Tastenkürzel im Bau-Modus (auf den Karten angezeigt). R = drehen, Strg+Z = rückgängig, Esc = abwählen.
export const TASTEN = { wand: 'W', tuer: 'T', fenster: 'F', raum: 'G', abriss: 'X' };

// In welche Gruppe gehört ein Möbel? Ergibt sich aus seinen Werten – neue Möbel ordnen sich von selbst ein.
export function gruppeVon(m, kat) {
  if (BODEN[kat] && BODEN[kat].includes(m.id)) return 'boden';
  if (kat === 'aussen') return m.gelaende && m.hindernis ? 'gelaende' : 'verkehr';
  if (m.automat) return 'automaten';
  if (m.wirkung && m.wirkung.musik) return 'musik';
  if (m.ton) return 'technik';
  if (m.abBekanntheit && m.kategorie === kat) return 'gross';
  return 'ausstattung';
}
const GRUPPEN_FOLGE = ['waende', 'raum', 'boden', 'ausstattung', 'automaten', 'musik', 'technik', 'gross', 'verkehr', 'gelaende'];

// Alle Karten eines Reiters, nach Gruppen geordnet: [{ gruppe, eintraege: [{ id, name, werkzeug?, fenster?, moebel? }] }]
// arten = Antwort von spiel.moebelArten()
export function bauGruppen(kat, arten) {
  const T = TEXTE.bauleiste.werkzeuge;
  if (WERKZEUGE[kat]) return WERKZEUGE[kat].map(([gruppe, ids]) => ({ gruppe, eintraege: ids.map(id => ({ id, name: T[id], werkzeug: true })) }));
  const liste = [...(BODEN[kat] || []).map(id => ({ id, name: T[id], werkzeug: true, gruppe: 'boden' })),
    ...arten.filter(m => m.kategorie === kat || m.auchIn.includes(kat)).map(m => ({ id: m.id, name: m.name, moebel: m, gruppe: gruppeVon(m, kat) }))];
  if (kat === 'aussen') liste.push({ id: 'bushaltestelle', name: T.bushaltestelle, fenster: true, gruppe: 'verkehr' });
  const gruppen = [];
  for (const g of GRUPPEN_FOLGE) { const e = liste.filter(x => x.gruppe === g); if (e.length) gruppen.push({ gruppe: g, eintraege: e }); }
  return gruppen;
}

// In welchem Reiter steht ein Werkzeug? (für Tastenkürzel und Auswahl von außen). bevorzugt = aktueller Reiter, falls es dort auch steht.
export function kategorieVon(id, arten, bevorzugt) {
  if (!id) return null;
  for (const [k, gruppen] of Object.entries(WERKZEUGE)) if (gruppen.some(([, ids]) => ids.includes(id))) return k;
  for (const [k, ids] of Object.entries(BODEN)) if (ids.includes(id)) return k;
  if (id === 'bushaltestelle') return 'aussen';
  const m = arten.find(x => x.id === id);
  if (!m) return null;
  if (bevorzugt && m.auchIn.includes(bevorzugt)) return bevorzugt;   // z. B. Stuhl: steht auch unter „Kirchkaffee“ – Reiter bleibt
  return m.kategorie;
}

// Zeilen der Info-Karte: was ein Möbel bewirkt, nur aus den Zahlen des Spiels. Antwort: [{ sym, text }]
// sym = kleines Zeichen vor der Zeile ('plus' = Wirkung, 'info' = Eigenschaft, 'achtung' = Bedingung)
export function infoZeilen(id, arten, bk) {
  const I = TEXTE.bauMenue.info, zahl = n => n.toLocaleString('de-DE'), z = [];
  const m = arten.find(x => x.id === id);
  if (!m) {   // Werkzeuge
    if (id === 'wand') z.push({ sym: 'info', text: I.wand }, { sym: 'info', text: I.ziehen });
    if (id === 'tuer') z.push({ sym: 'info', text: I.tuer });
    if (id === 'fenster') z.push({ sym: 'plus', text: I.fensterHaltung }, { sym: 'info', text: I.tuer });
    if (id === 'buehne') z.push({ sym: 'plus', text: I.buehneBonus }, { sym: 'info', text: I.ziehen });
    if (id === 'raum') z.push({ sym: 'info', text: I.raum });
    if (id === 'bushaltestelle') z.push({ sym: 'plus', text: I.bus });
    return z;
  }
  const w = m.wirkung || {};
  if (w.haltung) z.push({ sym: 'plus', text: I.haltung(zahl(w.haltung)) });
  if (w.kollekte) z.push({ sym: 'plus', text: I.kollekte(zahl(w.kollekte)) });
  if (w.musik) z.push({ sym: 'achtung', text: I.musik });
  if (m.ton && m.ton.plaetze) z.push({ sym: 'plus', text: I.tonPlaetze(m.ton.plaetze) });
  if (m.ton && m.ton.subwoofer) z.push({ sym: 'plus', text: I.subwoofer(zahl(Math.round(m.ton.subwoofer * 100))) });
  if (m.ton && m.ton.pult) z.push({ sym: 'achtung', text: I.pult });
  if (m.ton && m.ton.rack) z.push({ sym: 'plus', text: I.rack });
  if (m.foyer) z.push({ sym: 'plus', text: I.foyer(zahl(m.foyer)) });
  if (m.gelaende) z.push({ sym: 'plus', text: I.gelaende(zahl(m.gelaende)) });
  if (m.automat) z.push({ sym: 'plus', text: I.automat });
  if (m.max) z.push({ sym: 'info', text: I.max(m.max) });
  if (m.groesse && (m.groesse[0] > 1 || m.groesse[1] > 1)) z.push({ sym: 'info', text: I.groesse(m.groesse[0], m.groesse[1]) + (m.drehbar ? ' · ' + I.drehbar : '') });
  else if (id === 'stuhl') z.push({ sym: 'info', text: I.drehbar });
  if (m.stufen > 1) z.push({ sym: 'info', text: I.stufen(m.stufen) });
  if (m.aussen) z.push({ sym: 'info', text: m.hindernis ? I.draussen : I.draussenBegehbar });
  return z;
}

// Preis-Schild einer Karte: { text, zuTeuer, gesperrt }
export function preisVon(id, arten, bk, euro) {
  const T = TEXTE.bauleiste;
  if (BAUKOSTEN_KARTEN.includes(id)) return { text: id === 'wand' ? T.jeStueck(euro(bk.wand)) : euro(bk[id]), zuTeuer: !bk[id + 'Leistbar'], gesperrt: false };
  const m = arten.find(x => x.id === id);
  if (!m) return { text: '', zuTeuer: false, gesperrt: false };
  if (m.gesperrt) return { text: m.forschung ? T.forschung(m.forschung) : T.abBekanntheit(m.abBekanntheit), zuTeuer: false, gesperrt: true };
  return { text: euro(m.kosten), zuTeuer: !m.leistbar, gesperrt: false };
}
