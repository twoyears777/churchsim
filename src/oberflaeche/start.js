// Start der Oberfläche: Spiel laden, Uhr antreiben, Karte zeichnen.
// Die Uhr hier sagt dem Spiel nur „so viele echte Sekunden sind vergangen“ – was dabei passiert, entscheidet der Kern.
import { introStarten } from './intro.js';
import { spielStarten, spielstandLesen } from '../kern/spiel.js';
import { ui, $, euro } from './ui.js';
import { ladenText, speichern, sicherungAnlegen, hatSpielstand, platzSetzen, PLAETZE } from './speicher.js';
import { anzeigenEinrichten, anzeigenAktualisieren } from './anzeigen.js';
import { einfuehrungEinrichten, einfuehrungAktualisieren } from './einfuehrung.js';
import { fensterEinrichten } from './fenster.js';
import { eingabenEinrichten, figurenMerken } from './eingaben.js';
import { aktualisierungStarten } from './aktualisieren.js';
import { zeichne } from '../ansicht/zeichnen.js';
import { tonEinrichten, glockePruefen } from './ton.js';
import { musikEinrichten } from './musik.js';
import { bauleisteAktualisieren, spickerMarkieren } from './bauleiste.js';
// Grafik-Engine (02.12.): eigenes Projekt „twoyears-grafik“, hier als Kopie im Ordner grafik/. Sie malt die Welt
// (Boden, Wände, Möbel, Menschen, Licht); die bisherige Zeichnung legt nur noch Bau-Hilfen und Beschriftungen darüber.
import { Engine } from '../../grafik/src/engine.js';
import { figurenAnmelden } from '../../grafik/src/figur/figur.js';
import { KATALOG } from '../../grafik/src/katalog/alle.js';
import { churchsimAnsicht } from '../../grafik/anschluss/churchsim.js';
import { FELD } from '../kern/spiel.js';
import * as UMGEBUNG from '../inhalte/umgebung.js';
import { TEXTE } from '../inhalte/texte.js';

introStarten();   // schwarzes Intro „twoyears 2026“, danach ist das Hauptmenü zu sehen
// Speicherplätze (0.1.42): Ist der zuletzt benutzte Platz leer, ein anderer aber nicht, geht es mit dem ersten belegten weiter
if (!hatSpielstand()) for (let n = 1; n <= PLAETZE; n++) if (hatSpielstand(n)) { platzSetzen(n); break; }
const gespeichert = ladenText();
if (gespeichert && !spielstandLesen(gespeichert)) sicherungAnlegen(gespeichert);   // unlesbarer Spielstand: aufheben statt still überschreiben
ui.spiel = spielStarten(gespeichert);
const leinwand = $('karte'), ctx = leinwand.getContext('2d'), flaeche = $('flaeche');

// Engine starten. Klappt das nicht (kein WebGL) oder steht ?grafik=alt in der Adresse, zeichnet das Spiel wie bisher selbst.
let grafik = null;
// Die Zeichenfläche der Engine legt der Start selbst an, falls sie in der Seite fehlt (0.1.27): Nach einem Update kann
// der Browser kurz noch die alte Seite ohne diese Fläche zeigen – dann darf der Start nicht abbrechen.
let grafikFlaeche = $('karteGrafik');
if (!grafikFlaeche) { grafikFlaeche = document.createElement('canvas'); grafikFlaeche.id = 'karteGrafik'; flaeche.insertBefore(grafikFlaeche, leinwand); }
Object.assign(grafikFlaeche.style, { display: 'block', position: 'absolute', left: '0', top: '0', width: '100%', height: '100%' });
try {
  if (new URLSearchParams(location.search).get('grafik') !== 'alt') {
    const e = new Engine(grafikFlaeche, { hintergrund: '#a3c373' }); figurenAnmelden(e); e.registriere(KATALOG);
    e.kamera.minZoom = 1; e.kamera.maxZoom = 600;
    grafik = { e, ansicht: churchsimAnsicht(e, { feld: FELD, umgebung: UMGEBUNG, ladenText: TEXTE.laden }) };
    e.starte(); ui.grafik = grafik;
  }
} catch (fehler) { console.warn('Grafik-Engine nicht verfügbar, es wird die einfache Zeichnung benutzt:', fehler); grafik = null; }
if (!grafik) grafikFlaeche.style.display = 'none';

// Zoom (02.12.): Mausrad vergrößert die Karte um den Mauszeiger, mittlere Maustaste oder Pfeiltasten verschieben sie.
// f = 1 heißt: ganze Karte sichtbar (wie bisher). cx/cy = Kästchen in der Bildmitte.
const blick = { f: 1, cx: 0, cy: 0 };
function ansichtSetzen() {
  const b = flaeche.clientWidth, h = flaeche.clientHeight, karte = ui.spiel.karte();
  const grund = Math.max(6, Math.floor(Math.min(b / karte.w, h / karte.h)));
  if (blick.f <= 1) { blick.f = 1; blick.cx = karte.w / 2; blick.cy = karte.h / 2; ui.ansicht = { k: grund, ox: Math.floor((b - karte.w * grund) / 2), oy: Math.floor((h - karte.h * grund) / 2) }; return; }
  const k = grund * blick.f; blick.cx = Math.max(0, Math.min(karte.w, blick.cx)); blick.cy = Math.max(0, Math.min(karte.h, blick.cy));
  ui.ansicht = { k, ox: b / 2 - blick.cx * k, oy: h / 2 - blick.cy * k };
}
function zoomen(faktor, px, py) {
  const a = ui.ansicht, wx = (px - a.ox) / a.k, wy = (py - a.oy) / a.k, b = flaeche.clientWidth, h = flaeche.clientHeight;
  const alt = blick.f; blick.f = Math.max(1, Math.min(6, blick.f * faktor)); if (blick.f === alt) return;
  const k = a.k * blick.f / alt; blick.cx = (b / 2 - (px - wx * k)) / k; blick.cy = (h / 2 - (py - wy * k)) / k;
  ansichtSetzen(); malen();
}
function schieben(dx, dy) { if (blick.f <= 1) return; blick.cx += dx; blick.cy += dy; ansichtSetzen(); malen(); }
// Für das Verschieben mit gedrückter linker Maustaste (eingaben.js): geht nur, wenn hineingezoomt ist.
ui.schieben = schieben; ui.verschiebbar = () => blick.f > 1;

// Grüne/rote Zahlen im Kirchkaffee: Das Spiel meldet sie; wie lange sie zu sehen sind (in echter Zeit), entscheidet die Anzeige.
const ZAHL_SICHTBAR = 1500;   // Millisekunden
const zahlenGesehen = new Map();
function zahlenAnzeigen(liste) {
  const jetzt = performance.now();
  const schluessel = e => `${e.nr}|${e.x}|${e.y}|${e.betrag}`;   // nach „Zurücksetzen“ fängt die Nummer wieder bei 1 an
  for (const e of liste) if (!zahlenGesehen.has(schluessel(e))) zahlenGesehen.set(schluessel(e), { ...e, start: jetzt });
  const sichtbar = [];
  for (const [s, e] of zahlenGesehen) {
    const anteil = (jetzt - e.start) / ZAHL_SICHTBAR;
    if (anteil >= 1) { if (!liste.some(x => schluessel(x) === s)) zahlenGesehen.delete(s); continue; }
    sichtbar.push({ ...e, anteil });
  }
  return sichtbar;
}

function malen() {
  const spiel = ui.spiel, karte = spiel.karte();
  figurenMerken(karte);   // wer läuft gerade? (Klickfläche, 27.11.)
  glockePruefen(karte.laeufe);   // Ton (0.1.43): Glocke, wenn ein Gottesdienst beginnt
  ctx.clearRect(0, 0, leinwand.width, leinwand.height);
  const z = ui.ziehen;
  const vorschau = z && z.art === 'wand' ? { art: 'wand', ...spiel.wandVorschau(z.x0, z.y0, z.x1, z.y1) } : z;
  spickerMarkieren(vorschau && vorschau.erreicht);   // Mindestgröße erreicht → Zeile im Spicker grün
  const moebelTyp = spiel.moebelArten().find(m => m.id === ui.werkzeug);
  const preisSchild = ui.editorOffen && moebelTyp && ui.maus ? { ...ui.maus, text: euro(moebelTyp.kosten), zuTeuer: !moebelTyp.leistbar } : null;
  // Umriss unter der Maus beim Aufstellen (grün/rot), z. B. der 2 Kästchen lange Parkplatz
  const geist = ui.editorOffen && moebelTyp && ui.werkzeug !== 'strasse' && ui.werkzeug !== 'weg' && ui.schwebe && !z ? (g => g && ui.werkzeug === 'stuhl' ? { ...g, blick: ui.stuhlBlick ?? null } : g)(spiel.moebelVorschau(ui.werkzeug, ui.schwebe.x, ui.schwebe.y, ui.dreh)) : null;
  const f = ui.fenster, auswahl = f && (f.art === 'raum' || f.art === 'raumtyp' || f.art === 'kaffee' || f.art === 'lager') ? f.nr : null;
  if (grafik) {   // Engine: gleiche Ansicht wie die Überlagerung, damit Klicks und Hilfslinien genau passen
    const a = ui.ansicht, e = grafik.e, L = spiel.uhr();   // nur die Uhrzeit – lage() wäre pro Bild zu teuer
    e.kamera.schau((flaeche.clientWidth / 2 - a.ox) / a.k, (flaeche.clientHeight / 2 - a.oy) / a.k, a.k * e.dpr, true);
    grafik.ansicht.zeige(karte, { stunde: (L.stunde || 0) + (L.minute || 0) / 60, monat: L.monat, markiert: f && f.art === 'besucher' ? f.id : null, getragen: ui.tragen ? ui.tragen.id : null });
  }
  zeichne(ctx, karte, ui.ansicht, {
    engine: !!grafik,
    vorschau, konflikte: vorschau && vorschau.konflikte || [], auswahl, preisSchild, geist, raster: ui.editorOffen,
    schwebe: ui.editorOffen && !z && ui.werkzeug && ui.werkzeug !== 'raum' ? ui.schwebe : null, tragen: ui.tragen, getragen: ui.tragen ? ui.tragen.id : null,
    markiert: f && f.art === 'besucher' ? f.id : null, zahlen: zahlenAnzeigen(karte.zahlen)
  });
  anzeigenAktualisieren();
  einfuehrungAktualisieren();   // Liste „Erste Schritte“ (0.1.33)
  if (ui.editorOffen) bauleisteAktualisieren();
}
ui.malen = malen;

function groesseAnpassen() {
  const dpr = window.devicePixelRatio || 1, b = flaeche.clientWidth, h = flaeche.clientHeight, karte = ui.spiel.karte();
  leinwand.width = b * dpr; leinwand.height = h * dpr;
  leinwand.style.width = b + 'px'; leinwand.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ansichtSetzen();
  malen();
}

// Uhr: bei jedem Bild dem Spiel die vergangene Zeit melden; neu zeichnen, wenn die Zeit gelaufen ist.
let letzteZeit = performance.now(), letztesSpeichern = 0;
function schleife(t) {
  const sekunden = (t - letzteZeit) / 1000;
  letzteZeit = t;
  const hilfeOffen = !!ui.fenster && ui.fenster.art === 'hilfe';   // Hilfe offen: dem Spiel keine Zeit melden → Zeit steht
  if (ui.menueOffen) { requestAnimationFrame(schleife); return; }   // Hauptmenü offen: Zeit steht, keine Dialoge
  // Sicherung (27.11.): Ein Fehler in einem einzelnen Bild darf die Uhr nicht für immer anhalten – das nächste Bild kommt trotzdem.
  try {
    if (!hilfeOffen && ui.spiel.tick(sekunden)) {
      malen();
      if (t - letztesSpeichern > 2000) { letztesSpeichern = t; speichern(ui.spiel); }
    } else if (ui.spiel.seelsorgeOffen() && (!ui.fenster || ui.fenster.art !== 'seelsorge')) {
      ui.anzeigeErzwingen(); malen();   // Seelsorge-Anfrage ist gekommen: Dialog zeigen
    } else if (ui.spiel.festOffen() && (!ui.fenster || ui.fenster.art !== 'fest')) {
      ui.anzeigeErzwingen(); malen();   // Fest-Menü steht an: Fenster zeigen
    }
  } catch (fehler) { console.error('Fehler in der Spiel-Uhr:', fehler); }
  requestAnimationFrame(schleife);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') speichern(ui.spiel); });
ui.speichern = () => speichern(ui.spiel);
// Anderen Speicherplatz laden (0.1.42, Hauptmenü): das Spiel wird aus dem Text neu gestartet wie beim Öffnen der App
ui.spielWechseln = text => {
  if (text && !spielstandLesen(text)) sicherungAnlegen(text);
  ui.spiel = spielStarten(text);
  ui.fenster = null;
  groesseAnpassen();
  if (ui.anzeigeErzwingen) ui.anzeigeErzwingen();
};

// Zoom und Verschieben der Karte
leinwand.addEventListener('wheel', e => { e.preventDefault(); const r = leinwand.getBoundingClientRect(); zoomen(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
let zug = null;
leinwand.addEventListener('pointerdown', e => { if (e.button === 1) { e.preventDefault(); zug = { x: e.clientX, y: e.clientY }; leinwand.setPointerCapture(e.pointerId); } });
leinwand.addEventListener('pointermove', e => { if (!zug) return; schieben(-(e.clientX - zug.x) / ui.ansicht.k, -(e.clientY - zug.y) / ui.ansicht.k); zug = { x: e.clientX, y: e.clientY }; });
leinwand.addEventListener('pointerup', e => { if (e.button === 1) zug = null; });
document.addEventListener('keydown', e => {
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (d && blick.f > 1) { e.preventDefault(); schieben(d[0], d[1]); }
});

anzeigenEinrichten();
einfuehrungEinrichten();
fensterEinrichten();
eingabenEinrichten();
tonEinrichten();   // Klick-Geräusch für alle Knöpfe (0.1.43)
musikEinrichten();   // Hintergrundmusik, startet mit der ersten Berührung (0.1.43)
new ResizeObserver(groesseAnpassen).observe(flaeche);
aktualisierungStarten(() => ui.spiel.lage().beschaeftigt || !!ui.ziehen || !!ui.tragen);
requestAnimationFrame(schleife);
