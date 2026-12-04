// Fenster: Raumfunktion (Editor), Raum-Fenster (Gottesdienstraum), Kaffeemaschine, Besucher-Kärtchen, Mitarbeiter-Karte,
// Menschen im Ort (Liste) und Seelsorge (Dialog, solange er offen ist, steht die Zeit).
// Inhalte kommen als Zahlen und Zustände vom Spiel; hier wird nur HTML daraus. Knöpfe schicken Befehle ans Spiel.
import { tonSpielen } from './ton.js';
import { TEXTE } from '../inhalte/texte.js';
import { ui, $, esc } from './ui.js';
import { changelogHolen } from './changelog.js';
import { VERSION } from '../version.js';
import { dienstplanFenster, dienstplanKlick, dienstplanEinrichten } from './dienstplan.js';
import { mitgliederFenster } from './mitglieder.js';   // Menü „Mitglieder“ (27.11.)
import { raumTypFenster, personenKarte, raumFenster, foyerFenster, bueroFenster, stuhlFenster } from './fenster/raum.js';
import { maschinenFenster, verbessernFenster, rackFenster, automatFenster, kaffeeFenster, lagerFenster } from './fenster/kaffee.js';
import { torFenster, evangelisationFenster, besucherKarte, menschenFenster, bekanntheitFenster, schaukastenFenster, busFenster, seelsorgeFenster } from './fenster/gemeinde.js';
import { mitarbeiterFenster } from './fenster/mitarbeiter.js';   // Bereich „Mitarbeiter“, Reiter „Übersicht“ (0.1.38)
import { finanzFenster, zieleFenster, hilfeFenster, kirchenjahrFenster, festFenster, forschungFenster, kalenderFenster, jugendpastorFenster, zeitungFenster, wochenberichtFenster } from './fenster/verwaltung.js';

const maske = () => $('maske');
let letzterInhalt = '', letzteArt = null;

// Größe je Fenster (0.1.37): klein 340 px (Standard), mittel 520 px, groß 760 px – Entwurf von Claude
const GROESSE = {
  gross: ['finanzen', 'kalender', 'menschen', 'dienstplan', 'forschung'],
  mittel: ['ziele', 'raum', 'kaffee', 'lager', 'rack', 'changelog', 'bekanntheit', 'hilfe', 'kirchenjahr', 'fest', 'mitglieder']
};
// Bereiche der unteren Hauptleiste (0.1.38, HUD-Schritt 2 – Entwurf von Claude): Fenster eines Bereichs teilen sich
// einen Rahmen mit Reitern oben. Die Reihenfolge hier ist die Reihenfolge der Reiter.
export const BEREICHE = {
  mitarbeiter: ['mitarbeiter', 'dienstplan'],
  gemeinde: ['menschen', 'mitglieder', 'kalender', 'bekanntheit'],
  finanzen: ['finanzen'],
  forschung: ['forschung'],
  ziele: ['ziele']
};
export const bereichVon = art => Object.keys(BEREICHE).find(b => BEREICHE[b].includes(art)) || null;
// Wohin ein Reiter (oder Knopf der Hauptleiste) führt – der Kalender startet in dieser Woche
const ZIEL = art => art === 'kalender' ? { art, versatz: 0 } : { art };
export const bereichOeffnen = b => fensterOeffnen(ZIEL(BEREICHE[b][0]));
function groesse(f) {
  if (f.art === 'zeitung' || f.art === 'wochenbericht') return null;   // eigene Größe in der Mitte
  const b = bereichVon(f.art);
  if (b && BEREICHE[b].length > 1) return 'gross';   // Fenster mit Reitern: gleiche Breite, damit beim Umschalten nichts springt
  if (f.art === 'raum' && f.platz !== undefined) return 'gross';   // Bausteintabelle braucht mehr Platz
  return GROESSE.gross.includes(f.art) ? 'gross' : GROESSE.mittel.includes(f.art) ? 'mittel' : 'klein';
}
// Rahmen: die erste Überschrift des Inhalts wandert in die Kopfzeile, daneben das ✕ (wenn man schließen darf)
// Darunter (0.1.38) die Reiter des Bereichs, wenn er mehr als ein Fenster hat
function rahmen(inhalt, zu, art) {
  const t = /^\s*<h2[^>]*>([\s\S]*?)<\/h2>/.exec(inhalt);
  const titel = t ? t[1] : '', rest = t ? inhalt.slice(t[0].length) : inhalt;
  const x = zu ? `<button class="fenster-x" data-zu aria-label="${TEXTE.fenster.schliessen}" title="${TEXTE.fenster.schliessen}">✕</button>` : '';
  const kopf = titel || x ? `<div class="fenster-kopf"><h2>${titel}</h2>${x}</div>` : '';
  const b = bereichVon(art), liste = b ? BEREICHE[b] : [];
  const reiter = liste.length > 1 ? `<div class="fenster-reiter" role="tablist">${liste.map(r =>
    `<button role="tab" data-reiter="${r}" aria-selected="${r === art}">${TEXTE.hud.reiter[r]}</button>`).join('')}</div>` : '';
  return `${kopf}${reiter}<div class="fenster-koerper">${rest}</div>`;
}

export function fensterOeffnen(f) { if (!ui.fenster) tonSpielen('auf'); ui.fenster = f; letzterInhalt = ''; letzteArt = null; ui.anzeigeErzwingen(); ui.malen(); }
// Manche Fenster müssen erst beantwortet werden, bevor man sie schließen darf
function schliessbar(f) {
  if (f.art === 'seelsorge' && ui.spiel.seelsorgeOffen()) return false;   // Seelsorge erst beantworten
  if (f.art === 'fest' && ui.spiel.lage().festAnfrage === f.schluessel) return false;   // Fest-Menü erst beantworten
  if (f.art === 'zeitung') return false;   // Zeitung: nur über „Weiter“
  if (f.art === 'jugendpastor') return false;   // Jugendpastor ist da: nur über „Weiter“
  if (f.art === 'wochenbericht' && ui.spiel.lage().wochenbericht) return false;   // Wochenzusammenfassung: nur über „Weiter“
  return true;
}
export function fensterSchliessen() {
  if (ui.fenster && !schliessbar(ui.fenster)) return;
  if (ui.fenster) tonSpielen('zu');
  ui.fenster = null; maske().hidden = true; letzterInhalt = ''; ui.malen();
}
export function fensterOffen() { return !maske().hidden; }

function fensterInhalt(f) {
  return { raumtyp: raumTypFenster, raum: raumFenster, kaffee: kaffeeFenster, lager: lagerFenster, maschine: maschinenFenster, automat: automatFenster, besucher: besucherKarte, person: personenKarte,
    menschen: menschenFenster, seelsorge: seelsorgeFenster, stuhl: stuhlFenster, verbessern: verbessernFenster, rack: rackFenster, tor: torFenster, evangelisation: evangelisationFenster, changelog: changelogFenster, bekanntheit: bekanntheitFenster, bus: busFenster, schaukasten: schaukastenFenster, hilfe: hilfeFenster, finanzen: finanzFenster,
    kirchenjahr: kirchenjahrFenster, fest: festFenster, forschung: forschungFenster, foyer: foyerFenster, kalender: kalenderFenster, zeitung: zeitungFenster, jugendpastor: jugendpastorFenster, wochenbericht: wochenberichtFenster, dienstplan: dienstplanFenster, mitarbeiter: mitarbeiterFenster, mitglieder: mitgliederFenster, buero: bueroFenster, ziele: zieleFenster }[f.art](f);
}
// Wird bei jeder Anzeige-Aktualisierung aufgerufen; baut das Fenster nur neu, wenn sich der Inhalt geändert hat.
export function fensterAktualisieren() {
  const f = ui.fenster, m = maske();
  if (!f) { m.hidden = true; return; }
  // Sicherung (27.11.): Stürzt der Aufbau eines Fensters ab, geht nur dieses Fenster zu – das Spiel läuft weiter.
  // (In 0.1.17 hielt so ein Fehler die Uhr an, weil er bei jedem Bild erneut auftrat.)
  let inhalt;
  try { inhalt = fensterInhalt(f); }
  catch (fehler) { console.error('Fenster „' + f.art + '“ ließ sich nicht aufbauen:', fehler); inhalt = null; }
  if (inhalt === null) { ui.fenster = null; m.hidden = true; return; }
  // Einheitlicher Rahmen (0.1.37, HUD-Schritt 1 – Entwurf von Claude): Kopfzeile mit Titel und ✕, darunter der Inhalt,
  // der für sich scrollt. Die Größe steht für alle Fenster an einer Stelle (GROESSE).
  if (f.art !== 'zeitung') inhalt = rahmen(inhalt, schliessbar(f), f.art);
  m.classList.toggle('zeitung', f.art === 'zeitung');
  m.classList.toggle('wochenbericht', f.art === 'wochenbericht');   // Wochenzusammenfassung (27.11.): in der Mitte wie die Zeitung
  const g = groesse(f);
  for (const k of ['klein', 'mittel', 'gross']) m.classList.toggle('groesse-' + k, g === k);
  if (inhalt !== letzterInhalt) {
    // Beim Neuaufbau (z. B. jede Spielminute im Kalender) bleibt die Scroll-Stelle erhalten
    const alt = m.querySelector('.fenster-koerper'), oben = alt && letzteArt === f.art ? alt.scrollTop : 0;
    letzterInhalt = inhalt; letzteArt = f.art; m.querySelector('.inhalt').innerHTML = inhalt;
    const neu = m.querySelector('.fenster-koerper'); if (neu && oben) neu.scrollTop = oben;
  }
  m.hidden = false;
  amZeiger(m, f.zeiger);
}

// Raummenü im Editor (26.11.): erscheint neben dem Mauszeiger statt unten rechts – so weit verschoben, dass es ganz sichtbar bleibt
function amZeiger(m, zeiger) {
  m.classList.toggle('am-zeiger', !!zeiger);
  if (!zeiger) { m.style.left = m.style.top = ''; return; }
  const abstand = 14, rand = 8, b = m.offsetWidth, h = m.offsetHeight;
  let x = zeiger.x + abstand, y = zeiger.y + abstand;
  if (x + b > innerWidth - rand) x = zeiger.x - abstand - b;      // rechts kein Platz: links vom Zeiger
  if (y + h > innerHeight - rand) y = innerHeight - rand - h;     // unten kein Platz: hochrücken
  m.style.left = Math.max(rand, x) + 'px'; m.style.top = Math.max(rand, y) + 'px';
}

// Changelog: Änderungen der aktuellen Version (aus CHANGELOG.md)
function changelogFenster() {
  const T = TEXTE.changelog, c = changelogHolen(() => { letzterInhalt = ''; ui.anzeigeErzwingen(); ui.malen(); });
  let inhalt = '';
  if (c.fehler) inhalt = `<p class="leer">${T.fehler}</p>`;
  else if (c.bereiche) inhalt = c.bereiche.map(b => `${b.titel ? `<h3>${esc(b.titel)}</h3>` : ''}<ul class="changelog">${b.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`).join('');
  return `<h2>${T.titel}</h2><p class="unter">${T.version(VERSION)}</p>${inhalt}`;
}

// Knöpfe in den Fenstern → Befehle ans Spiel
export function fensterEinrichten() {
  dienstplanEinrichten(maske());   // Dienstplan: Ehrenamtliche mit gedrückter Maustaste auf Stellen ziehen (27.11.)
  maske().addEventListener('click', e => {
    // Zeile in der Menschen- oder Mitglieder-Liste → Kärtchen der Person
    const zeile = e.target.closest('tr[data-mensch]');
    if (zeile) return fensterOeffnen(zeile.dataset.mart === 'person' ? { art: 'person', id: zeile.dataset.mensch } : { art: 'besucher', id: zeile.dataset.mensch });
    const b = e.target.closest('button'), f = ui.fenster, spiel = ui.spiel;
    if (!b || b.disabled || !f) return;
    if (b.hasAttribute('data-zu')) return fensterSchliessen();
    if (b.dataset.reiter) return fensterOeffnen(ZIEL(b.dataset.reiter));   // Reiter im Fensterkopf (0.1.38)
    if (b.hasAttribute('data-wochenbericht-weiter')) { spiel.wochenberichtWeiter(); ui.speichern(); ui.fenster = null; maske().hidden = true; letzterInhalt = ''; ui.anzeigeErzwingen(); return ui.malen(); }
    if (dienstplanKlick(b, f)) { ui.speichern(); ui.anzeigeErzwingen(); return ui.malen(); }   // Menü „Mitarbeiter“ (27.11.)
    if (b.hasAttribute('data-jugendpastor-weiter')) { spiel.jugendpastorWeiter(); ui.speichern(); ui.fenster = null; maske().hidden = true; letzterInhalt = ''; ui.anzeigeErzwingen(); return ui.malen(); }
    if (b.hasAttribute('data-zeitung-weiter')) { spiel.zeitungWeiter(); ui.speichern(); ui.fenster = null; maske().hidden = true; letzterInhalt = ''; ui.anzeigeErzwingen(); return ui.malen(); }
    if (b.dataset.gruppe) { const o = f.offen || []; f.offen = o.includes(b.dataset.gruppe) ? o.filter(x => x !== b.dataset.gruppe) : [...o, b.dataset.gruppe]; }
    else if (b.dataset.sort) { const s = f.sort || { spalte: 'name', ab: false }; f.sort = { spalte: b.dataset.sort, ab: s.spalte === b.dataset.sort ? !s.ab : true }; }
    else if (b.hasAttribute('data-annehmen')) f.angenommen = true;
    else if (b.hasAttribute('data-ablehnen')) spiel.seelsorgeAblehnen();
    else if (b.dataset.rat !== undefined) spiel.seelsorgeRat(Number(b.dataset.rat));
    else if (b.hasAttribute('data-seelsorge-zu')) { spiel.seelsorgeSchliessen(); ui.speichern(); return fensterSchliessen(); }
    else if (b.dataset.kjPlanen) return fensterOeffnen({ art: 'fest', schluessel: b.dataset.kjPlanen, vonKirchenjahr: true });   // aus dem Kirchenjahr-Fenster
    else if (b.dataset.festFeld) {   // Fest-Menü: Auswahl merken (noch nicht ans Spiel)
      const feld = b.dataset.festFeld, w = b.dataset.festWert;
      if (feld === 'ehrenamt') f.auswahl.ehrenamt = f.auswahl.ehrenamt.includes(w) ? f.auswahl.ehrenamt.filter(x => x !== w) : [...f.auswahl.ehrenamt, w];
      else f.auswahl[feld] = feld === 'raumNr' ? Number(w) : w;
    }
    else if (b.hasAttribute('data-fest-planen')) {
      if (spiel.festPlanen(f.schluessel, f.auswahl) === 'ok') { ui.speichern(); return f.vonKirchenjahr ? fensterOeffnen({ art: 'kirchenjahr' }) : fensterSchliessen(); }
    }
    else if (b.hasAttribute('data-fest-nicht')) { spiel.festAbsagen(f.schluessel); ui.speichern(); return f.vonKirchenjahr ? fensterOeffnen({ art: 'kirchenjahr' }) : fensterSchliessen(); }
    else if (b.hasAttribute('data-fest-zurueck')) return fensterOeffnen({ art: 'kirchenjahr' });
    else if (b.dataset.platz !== undefined) f.platz = Number(b.dataset.platz);   // Menü „Veranstaltung n einstellen“
    else if (b.hasAttribute('data-zurueck')) { delete f.platz; delete f.waehlen; }
    else if (b.dataset.hilfe) f.thema = b.dataset.hilfe;               // Hilfe: Thema öffnen
    else if (b.hasAttribute('data-hilfe-zurueck')) delete f.thema;     // Hilfe: zurück zur Themenliste
    else if (b.hasAttribute('data-einfuehrung-an')) { spiel.einfuehrungZeigen(true); ui.speichern(); }   // Erste Schritte wieder zeigen (0.1.33)
    else if (b.hasAttribute('data-schicht-neu')) f.waehlen = true;
    else if (b.dataset.schichtWeg !== undefined) (f.art === 'lager' ? spiel.lagerZeitEntfernen : spiel.schichtEntfernen)(f.nr, Number(b.dataset.schichtWeg));
    else if (b.dataset.schicht) {   // Öffnungszeit (Kirchkaffee) bzw. Logistik-Zeit (Lager, 27.11.) hinzufügen
      const [tag, slot] = b.dataset.schicht.split(':');
      if ((f.art === 'lager' ? spiel.lagerZeitHinzufuegen : spiel.schichtHinzufuegen)(f.nr, Number(tag), slot) === 'ok') delete f.waehlen;
    }
    else if (b.dataset.veranstaltung !== undefined) spiel.veranstaltungSetzen(f.nr, f.platz ?? 0, b.dataset.veranstaltung);   // Fenster bleibt offen
    else if (b.dataset.plan) { const [tag, slot] = b.dataset.plan.split(':'); spiel.terminSetzen(f.nr, f.platz ?? 0, Number(tag), slot); }
    else if (b.hasAttribute('data-verbessern')) spiel.stuhlVerbessern(f.x, f.y);
    else if (b.hasAttribute('data-alle-verbessern')) spiel.alleStuehleVerbessern(f.x, f.y);
    else if (b.hasAttribute('data-stuhl-drehen')) spiel.stuhlDrehen(f.x, f.y);           // Stuhl drehen (04.12.)
    else if (b.hasAttribute('data-stuhl-ausrichten')) spiel.stuehleAusrichten(f.x, f.y);
    else if (b.hasAttribute('data-moebel-verbessern')) spiel.moebelVerbessern(f.x, f.y);   // Stufen (27.11.)
    else if (b.hasAttribute('data-moebel-alle')) spiel.alleMoebelVerbessern(f.x, f.y);
    else if (b.dataset.rack) spiel.rackEinbauen(f.x, f.y, b.dataset.rack, b.dataset.rackId || null);   // Tontechnikrack (27.11.)
    else if (b.hasAttribute('data-plakat')) spiel.plakatKaufen();
    else if (b.dataset.aushang) { const [nr, platz] = b.dataset.aushang.split(':').map(Number); spiel.aushangSetzen(f.x, f.y, nr, platz); }
    else if (b.hasAttribute('data-aushang-weg')) spiel.aushangSetzen(f.x, f.y, null);
    else if (b.dataset.kalender !== undefined) { f.versatz = Number(b.dataset.kalender); delete f.bericht; }   // Gemeindekalender: vorherige / diese / nächste Woche
    else if (b.dataset.bericht !== undefined) { if (f.bericht === b.dataset.bericht) delete f.bericht; else f.bericht = b.dataset.bericht; }   // Bericht auf- und zuklappen
    else if (b.dataset.bonus) spiel.bonusFreischalten(b.dataset.bonus);   // Büro (27.11.): Bonus mit Orga-Tokens freischalten
    else if (b.dataset.forschung) { spiel.forschungStarten(b.dataset.forschung); delete f.abbrechenFragen; }
    else if (b.hasAttribute('data-forschung-abbrechen')) f.abbrechenFragen = true;
    else if (b.dataset.multiplikator) spiel.multiplikatorKaufen(b.dataset.multiplikator);
    else if (b.hasAttribute('data-forschung-abbrechen-nein')) delete f.abbrechenFragen;
    else if (b.hasAttribute('data-forschung-abbrechen-ja')) { spiel.forschungAbbrechen(); delete f.abbrechenFragen; }
    else if (b.hasAttribute('data-bus-ausbauen')) spiel.busAusbauen();
    else if (b.hasAttribute('data-werbekampagne')) spiel.werbekampagneKaufen();
    else if (b.dataset.beitrag !== undefined) spiel.mitgliedsbeitragSetzen(Number(b.dataset.beitrag));   // Menü „Mitglieder“: Monatsbeitrag
    else if (b.dataset.typ !== undefined) { spiel.raumTypSetzen(f.nr, b.dataset.typ); fensterSchliessen(); }
    ui.speichern(); ui.anzeigeErzwingen(); ui.malen();
  });
}
