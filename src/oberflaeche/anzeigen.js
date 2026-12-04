// Anzeigen: Leiste oben (Geld, Bekanntheit, Zeit-Knöpfe), Datum mit Kirchenjahr-Rad, Hauptleiste unten (0.1.38), Hinweis unten rechts.
// Holt sich alles über spiel.lage() und macht daraus nur Text.
import { TEXTE } from '../inhalte/texte.js';
import { HILFE } from '../inhalte/hilfe.js';
import { ui, $, euro } from './ui.js';
import { VERSION } from '../version.js';
import { fensterAktualisieren, fensterOeffnen, bereichOeffnen, bereichVon, fensterSchliessen } from './fenster.js';

let letzteZeit = 0, letztesRad = '';

export function anzeigenEinrichten() {
  ui.anzeigeErzwingen = () => { letzteZeit = 0; };
  // Hauptleiste unten (0.1.38, HUD-Schritt 2 – Entwurf von Claude): ein Knopf je Bereich; ist der Bereich schon offen, schließt der Knopf ihn wieder
  document.querySelectorAll('[data-bereich]').forEach(b => b.addEventListener('click', () => {
    if (ui.fenster && bereichVon(ui.fenster.art) === b.dataset.bereich) fensterSchliessen(); else bereichOeffnen(b.dataset.bereich);
  }));
  document.querySelectorAll('[data-tempo]').forEach(b => {
    b.textContent = TEXTE.tempo[b.dataset.tempo];
    b.addEventListener('click', () => { ui.spiel.tempoSetzen(Number(b.dataset.tempo)); ui.speichern(); ui.anzeigeErzwingen(); ui.malen(); });
  });
  for (const m of ui.spiel.moebelArten()) { const el = $('preis-' + m.id); if (el) el.textContent = euro(m.kosten); }
  // Feste Beschriftungen aus index.html: data-text="seite.mitarbeiter" → TEXTE.seite.mitarbeiter
  document.querySelectorAll('[data-text]').forEach(el => {
    const text = el.dataset.text.split('.').reduce((o, k) => o && o[k], TEXTE);
    if (typeof text === 'string') el.textContent = text;
  });
  $('textBekanntheit').textContent = TEXTE.bekanntheit;
  $('textKonto').textContent = TEXTE.kontostand;
  $('textHeiligkeit').textContent = TEXTE.heiligkeit;
  $('bekanntheitAuf').addEventListener('click', () => fensterOeffnen({ art: 'bekanntheit' }));
  // Kirchenjahr rechts oben (Datum + Rad) anklicken → Fenster „Kirchenjahr“
  $('kirchenjahrAuf').title = TEXTE.hinweisKirchenjahr;
  $('kirchenjahrAuf').addEventListener('click', () => fensterOeffnen({ art: 'kirchenjahr' }));
  $('kirchenjahrAuf').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fensterOeffnen({ art: 'kirchenjahr' }); } });
  for (const id of ['hilfeAuf', 'hilfeEditor']) {   // Hilfe: unten links und in der Werkzeugleiste beim Bauen
    $(id).textContent = HILFE.knopf;
    $(id).addEventListener('click', () => fensterOeffnen({ art: 'hilfe' }));
  }
  $('versionAuf').textContent = TEXTE.changelog.version(VERSION);
  $('versionAuf').addEventListener('click', () => fensterOeffnen({ art: 'changelog' }));
}

export function anzeigenAktualisieren() {
  const jetzt = performance.now();
  if (jetzt - letzteZeit < 100) return;   // höchstens 10-mal pro Sekunde
  letzteZeit = jetzt;
  const l = ui.spiel.lage();
  ui.letzteLage = l;   // die Fenster „Übersicht“ und „Menschen“ lesen daraus, statt lage() ein zweites Mal zu rechnen
  for (const id of ['kontoEditor', 'kontoOben']) $(id).textContent = euro(l.konto);
  $('bekanntheit').textContent = Math.round(l.bekanntheit);
  $('zieleAuf').textContent = TEXTE.ziele.knopf(l.ziele.erreicht, l.ziele.gesamt);
  $('heiligkeit').textContent = Math.floor(l.heiligkeit);
  $('heiligkeitWert').title = TEXTE.heiligkeitHinweis(l.heiligkeitProBesucher);   // Regel beim Darüberfahren mit der Maus
  const uhr = `${String(l.stunde).padStart(2, '0')}:${String(l.minute).padStart(2, '0')}`;
  $('uhr').textContent = TEXTE.zeitAnzeige(l.datum, TEXTE.tage[l.tag], uhr);
  $('countdown').textContent = TEXTE.countdown(l.tageBisSonntag);
  const ne = l.naechstesEvent;
  $('naechstesEvent').textContent = !ne ? TEXTE.keinEvent : ne.laeuft ? TEXTE.eventLaeuft : TEXTE.naechstesEvent(ne.name, ne.minuten);
  $('sonntag').textContent = `${l.sonntag.name} · ${l.sonntag.datum} · ${l.kirchenjahr.aktuell.name}`;
  radZeichnen(l.kirchenjahr);
  document.querySelectorAll('[data-tempo]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.tempo) === l.tempo)));
  $('spielHinweis').textContent = hinweisText(l.status);
  $('meldung').textContent = l.meldung ? TEXTE.meldung[l.meldung.code](l.meldung.name, l.meldung.ware) : '';
  // Offene Seelsorge-Anfrage: Dialog nach vorn holen (die Zeit steht, bis er beantwortet ist)
  if (l.seelsorge && (!ui.fenster || ui.fenster.art !== 'seelsorge')) ui.fenster = { art: 'seelsorge', angenommen: false };
  // Fest-Menü steht an: Fenster nach vorn holen (die Zeit steht, bis es beantwortet ist)
  else if (l.festAnfrage && (!ui.fenster || ui.fenster.art !== 'fest' || ui.fenster.schluessel !== l.festAnfrage)) ui.fenster = { art: 'fest', schluessel: l.festAnfrage };
  // Zeitungsartikel vor dem ersten Gottesdienst: nach vorn holen (die Zeit steht, bis man weiterklickt)
  else if (l.zeitung && (!ui.fenster || ui.fenster.art !== 'zeitung')) ui.fenster = { art: 'zeitung' };
  // Wochenzusammenfassung (27.11.): montags 8:00 nach vorn holen (die Zeit steht, bis man „Weiter“ klickt); Bereiche starten zugeklappt
  else if (l.wochenbericht && (!ui.fenster || ui.fenster.art !== 'wochenbericht')) ui.fenster = { art: 'wochenbericht', offen: [] };
  // Jugendpastor ist da (27.11.): nach der Wochenzusammenfassung nach vorn holen (die Zeit steht, bis man „Weiter“ klickt)
  else if (l.jugendpastor && (!ui.fenster || ui.fenster.art !== 'jugendpastor')) ui.fenster = { art: 'jugendpastor' };
  fensterAktualisieren();
  // Hauptleiste: der Knopf des offenen Bereichs ist gedrückt
  const offen = ui.fenster ? bereichVon(ui.fenster.art) : null;
  document.querySelectorAll('[data-bereich]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bereich === offen)));
}

// Hinweis unten rechts: Das Spiel meldet einen Zustand, hier wird der passende Text gewählt.
function hinweisText(s) {
  if (s.phase === 'kaffeeOffen') return TEXTE.laeuft.kaffeeOffen;
  // Gemeindesaal: eigene Texte mit dem Namen der Veranstaltung
  const saal = s.art && !['gottesdienst', 'lobpreis'].includes(s.art);
  const fehltText = grund => (TEXTE.fehltArt[s.art] || {})[grund] || TEXTE.fehltSaal[grund] || '';   // eigene Texte gehen vor
  if (saal && TEXTE.laeuftSaal[s.phase]) return TEXTE.laeuftSaal[s.phase](s.artName) + (s.heim ? ' ' + TEXTE.heimgeschickt(s.heim) : '');
  if (saal && s.phase === 'ausgefallen' && s.grund !== 'fest') return TEXTE.ausgefallenSaal(s.artName, fehltText(s.grund));
  if (s.phase === 'anreise' || s.phase === 'gottesdienst' || s.phase === 'kirchkaffee') return TEXTE.laeuft[s.phase] + (s.heim ? ' ' + TEXTE.heimgeschickt(s.heim) : '');
  if (s.phase === 'ausgefallen' && s.grund === 'fest') return TEXTE.faelltAusWegen(s.platz, s.fest);
  if (s.phase === 'ausgefallen') return s.grund === 'gesperrt' ? TEXTE.fehltGesperrt(s.platz + 1) : s.grund === 'gitarre' ? TEXTE.ausgefallenGitarre : s.grund === 'gitarrist' ? TEXTE.ausgefallenGitarrist : s.grund === 'musiker' ? TEXTE.ausgefallenMusiker : TEXTE.ausgefallen;
  if (s.phase === 'vorbei') return TEXTE.heimgeschickt(s.heim);
  if (s.fehlt === 'raum') return TEXTE.fehltRaum;
  if (s.fehlt === 'veranstaltung') return TEXTE.fehltVeranstaltung;
  if (s.fehlt === 'leitung') return TEXTE.fehltLeitung;
  if (s.fehlt === 'gitarre') return TEXTE.fehltGitarre;
  if (s.fehlt === 'gitarrist') return TEXTE.fehltGitarrist;
  if (s.fehlt === 'musiker') return TEXTE.fehltMusiker;
  if (s.fehlt === 'gesperrt') return TEXTE.fehltGesperrt(s.platz + 1);
  return '';
}

// Kirchenjahr-Rad: Abschnitte wie Tortenstücke, Zeiger wie bei einer Uhr (oben = 1. Advent, im Uhrzeigersinn)
function radZeichnen(stand) {
  const schluessel = stand.fortschritt.toFixed(4);
  if (schluessel === letztesRad) return;
  letztesRad = schluessel;
  const punkt = (a, r) => [Math.sin(a * 2 * Math.PI) * r, -Math.cos(a * 2 * Math.PI) * r].map(n => n.toFixed(2)).join(' ');
  const stuecke = stand.zeiten.map(zt => {
    const gross = zt.bis - zt.von > 0.5 ? 1 : 0;
    return `<path d="M0 0 L${punkt(zt.von, 46)} A46 46 0 ${gross} 1 ${punkt(zt.bis, 46)} Z" fill="${zt.farbe}" stroke="#2b2a27" stroke-width="1.5"><title>${zt.name}</title></path>`;
  }).join('');
  const [sx, sy] = punkt(stand.fortschritt, 40).split(' ');
  $('rad').innerHTML = `${stuecke}<circle r="46" fill="none" stroke="#2b2a27" stroke-width="2"/>
    <line x1="0" y1="0" x2="${sx}" y2="${sy}" stroke="#d6362b" stroke-width="4" stroke-linecap="round"/>
    <circle r="5" fill="#d6362b"/>`;
}
