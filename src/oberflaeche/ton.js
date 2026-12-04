// Ton (0.1.43, Entwurf von Claude – Klang entscheidet Lukas): alle Geräusche des Spiels werden hier selbst „gebaut“,
// ohne Tondateien. Jedes Geräusch ist ein kleines Rezept: einige Töne (Frequenz in Hertz = Tonhöhe), wie laut sie sind
// und wie schnell sie verklingen. `tonBerechnen` rechnet daraus die Klangwelle als Zahlenreihe – das geht auch ohne
// Browser, deshalb kann der Test und das Hörproben-Werkzeug (`werkzeug/hoerprobe.mjs`) dieselben Klänge erzeugen.
// Abgespielt wird über die Web-Audio-Schnittstelle des Browsers; die Lautstärke kommt aus den Einstellungen (Hauptmenü).
import { einstellungen, einstellungBeobachten } from './einstellungen.js';

// Ein Teilton: f = Tonhöhe, a = Lautstärke (0–1), ab = Sekunden bis er auf etwa ein Drittel verklungen ist,
// bei = Einsatz in Sekunden (für mehrere Schläge), gleit = Tonhöhe am Ende (für kleine „Wusch“-Geräusche).
// rauschen = kurzer Anschlag aus Rauschen (Holz, Klicken), hell = wie hell das Rauschen klingt (0–1).
const glocke = (grund, bei = 0, laut = 1) =>   // Kirchenglocke: typische Teiltöne einer Glocke (Unterton, Prime, Terz, Quinte, Oktave …)
  [[0.5, 0.35, 2.6], [1, 0.5, 1.9], [1.19, 0.3, 1.3], [1.5, 0.22, 1.0], [2, 0.32, 0.9], [2.51, 0.14, 0.6], [3.01, 0.1, 0.45], [4.1, 0.06, 0.3]]
    .map(([v, a, ab]) => ({ f: grund * v, a: a * laut, ab, bei }));

export const TOENE = {
  // Knopf gedrückt: kurzes, weiches Holz-Tick
  klick: { dauer: 0.08, teile: [{ f: 1750, a: 0.35, ab: 0.018 }, { f: 900, a: 0.2, ab: 0.025 }], rauschen: { a: 0.25, ab: 0.008, hell: 0.6 } },
  // Fenster öffnet sich: kleines „Plopp“ nach oben
  auf: { dauer: 0.14, teile: [{ f: 420, gleit: 760, a: 0.45, ab: 0.05 }] },
  // Fenster schließt: dasselbe nach unten
  zu: { dauer: 0.14, teile: [{ f: 700, gleit: 400, a: 0.4, ab: 0.045 }] },
  // Gebaut: dumpfer, gemütlicher Holz-Plock
  bauen: { dauer: 0.25, teile: [{ f: 150, gleit: 85, a: 0.7, ab: 0.07 }, { f: 330, a: 0.2, ab: 0.04 }], rauschen: { a: 0.35, ab: 0.02, hell: 0.25 } },
  // Abgerissen: tieferes Poltern
  abriss: { dauer: 0.35, teile: [{ f: 110, gleit: 60, a: 0.6, ab: 0.1 }, { f: 95, gleit: 55, a: 0.4, ab: 0.09, bei: 0.07 }], rauschen: { a: 0.45, ab: 0.06, hell: 0.15 } },
  // Geht nicht (z. B. zu wenig Geld): zwei sanfte Töne nach unten
  fehler: { dauer: 0.4, teile: [{ f: 392, a: 0.35, ab: 0.09 }, { f: 311, a: 0.35, ab: 0.14, bei: 0.11 }] },
  // Neuigkeit: zwei helle Glockenspiel-Töne
  meldung: { dauer: 0.9, teile: [{ f: 1319, a: 0.35, ab: 0.25 }, { f: 2638, a: 0.08, ab: 0.1 }, { f: 1760, a: 0.35, ab: 0.35, bei: 0.12 }, { f: 3520, a: 0.07, ab: 0.12, bei: 0.12 }] },
  // Achtung: ein tieferer, etwas ernsterer Doppelton
  warnung: { dauer: 0.8, teile: [{ f: 659, a: 0.35, ab: 0.2 }, { f: 523, a: 0.35, ab: 0.3, bei: 0.16 }] },
  // Gute Nachricht mit Geld (z. B. neuer Dauerspender): Münzen klimpern
  geld: { dauer: 0.6, teile: [{ f: 2490, a: 0.25, ab: 0.09 }, { f: 3720, a: 0.18, ab: 0.07 }, { f: 2760, a: 0.25, ab: 0.12, bei: 0.09 }, { f: 4100, a: 0.15, ab: 0.08, bei: 0.09 }] },
  // Etappenziel erreicht: kleine aufsteigende Glocken-Melodie
  ziel: { dauer: 1.8, teile: [...glocke(784, 0, 0.5), ...glocke(988, 0.16, 0.5), ...glocke(1175, 0.32, 0.6)] },
  // Gottesdienst beginnt: drei Schläge der Kirchenglocke
  glocke: { dauer: 5.2, teile: [...glocke(262, 0), ...glocke(262, 1.3, 0.9), ...glocke(262, 2.6, 0.8)] },
};

// Wie laut die Geräusche zueinander sind (die Glocke soll nicht erschrecken, Klicks kaum auffallen)
const PEGEL = { klick: 0.35, auf: 0.3, zu: 0.25, bauen: 0.55, abriss: 0.55, fehler: 0.45, meldung: 0.45, warnung: 0.5, geld: 0.45, ziel: 0.5, glocke: 0.45 };

// Rechnet die Klangwelle eines Geräuschs aus (Zahlen zwischen −1 und 1). rate = Werte pro Sekunde.
export function tonBerechnen(name, rate = 44100) {
  const r = TOENE[name];
  if (!r) return new Float32Array(0);
  const n = Math.ceil(r.dauer * rate), w = new Float32Array(n);
  for (const t of r.teile) {
    const bei = Math.floor((t.bei || 0) * rate);
    let phase = 0;
    for (let i = bei; i < n; i++) {
      const s = (i - bei) / rate;
      const f = t.gleit ? t.f + (t.gleit - t.f) * Math.min(1, s / (t.ab * 3)) : t.f;
      phase += 2 * Math.PI * f / rate;
      const anschlag = Math.min(1, s / 0.004);   // 4 ms Einschwingen, sonst knackt es
      w[i] += Math.sin(phase) * t.a * anschlag * Math.exp(-s / t.ab);
    }
  }
  if (r.rauschen) {   // Rauschen mit fester Saat – klingt jedes Mal gleich
    let saat = 12345, tief = 0;
    const { a, ab, hell } = r.rauschen;
    for (let i = 0; i < n; i++) {
      saat = (saat * 1103515245 + 12345) & 0x7fffffff;
      const z = saat / 0x3fffffff - 1;
      tief += (z - tief) * (0.05 + hell * 0.9);   // einfacher Filter: dunkler oder heller
      w[i] += tief * a * Math.exp(-(i / rate) / ab);
    }
  }
  // Am Ende sanft ausblenden und höchstens auf ±1 begrenzen
  const aus = Math.floor(rate * 0.02);
  let spitze = 0;
  for (let i = 0; i < n; i++) { if (i > n - aus) w[i] *= (n - i) / aus; spitze = Math.max(spitze, Math.abs(w[i])); }
  const faktor = (PEGEL[name] || 0.4) / Math.max(1e-6, spitze);   // jedes Geräusch genau auf seinen Pegel
  for (let i = 0; i < n; i++) w[i] *= faktor;
  return w;
}

// ---- Abspielen im Browser ----
// Mischpult (0.1.43): Effekte und Musik laufen über je einen Regler und dann gemeinsam über den Gesamt-Regler zum
// Lautsprecher – genau wie die drei Regler im Hauptmenü (Gesamt, Musik, Effekte).
let ctx = null, gesamtRegler = null, effekteRegler = null, musikRegler = null;
const puffer = new Map(), zuletzt = new Map();
const ABSTAND = { klick: 0.04, meldung: 0.3, warnung: 0.3, geld: 0.3, glocke: 8 };   // gleiche Geräusche nicht übereinander stapeln
const pegel = v => (v / 100) * (v / 100);   // Quadrat: der Regler fühlt sich gleichmäßiger an

export function audio() {
  if (ctx) return ctx;
  const A = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!A) return null;
  try { ctx = new A(); } catch (e) { return (ctx = null); }
  gesamtRegler = ctx.createGain(); gesamtRegler.connect(ctx.destination);
  effekteRegler = ctx.createGain(); effekteRegler.connect(gesamtRegler);
  musikRegler = ctx.createGain(); musikRegler.connect(gesamtRegler);
  lautstaerkenAnwenden();
  einstellungBeobachten(lautstaerkenAnwenden);
  return ctx;
}
export const musikAusgang = () => (audio() ? musikRegler : null);
// Ist von Musik bzw. Effekten überhaupt etwas zu hören?
export const hoerbar = art => { const E = einstellungen(); return E.gesamt > 0 && E[art] > 0; };

function lautstaerkenAnwenden() {
  if (!ctx) return;
  const E = einstellungen(), t = ctx.currentTime;
  gesamtRegler.gain.setTargetAtTime(pegel(E.gesamt), t, 0.03);
  effekteRegler.gain.setTargetAtTime(pegel(E.effekte), t, 0.03);
  musikRegler.gain.setTargetAtTime(pegel(E.musik), t, 0.03);
}

export function tonSpielen(name) {
  if (!hoerbar('effekte') || !TOENE[name]) return;
  const c = audio();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});   // Browser erlauben Ton erst nach dem ersten Klick
  const jetzt = c.currentTime;
  if (jetzt - (zuletzt.get(name) ?? -99) < (ABSTAND[name] || 0.03)) return;
  zuletzt.set(name, jetzt);
  let b = puffer.get(name);
  if (!b) {
    const w = tonBerechnen(name, c.sampleRate);
    b = c.createBuffer(1, w.length, c.sampleRate);
    b.getChannelData(0).set(w);
    puffer.set(name, b);
  }
  const q = c.createBufferSource();
  q.buffer = b;
  q.connect(effekteRegler);
  q.start();
}

// Was erst nach der ersten Berührung starten darf (Browser blockieren Ton vorher), z. B. die Musik
const beiErsterBeruehrung = [];
export function nachErsterBeruehrung(f) { beiErsterBeruehrung.push(f); }
function erwecken() {
  const c = audio(); if (c && c.state === 'suspended') c.resume().catch(() => {});   // Ton erst nach der ersten Berührung erlaubt
  for (const f of beiErsterBeruehrung.splice(0)) f();
}

// Klick-Geräusch für alle Knöpfe der Oberfläche – einmal beim Start eingerichtet
export function tonEinrichten() {
  document.addEventListener('pointerdown', e => {
    const k = e.target.closest && e.target.closest('button, .menue-platz, [data-bereich], [data-reiter]');
    if (k && !k.disabled) tonSpielen('klick');
    erwecken();
  }, true);
  document.addEventListener('keydown', erwecken, true);
}

// Glocke (0.1.43): läutet, wenn ein Gottesdienst beginnt. Bekommt bei jedem Bild die Liste karte().laeufe
// (welche Veranstaltung in welchem Raum läuft). Beim ersten Aufruf (Spiel geladen) läutet sie nicht.
const GLOCKE_BEI = ['gottesdienst', 'lobpreis', 'jugend'];   // Veranstaltungen im Gottesdienstraum
let laufendeVorher = null;
export function glockePruefen(laeufe = []) {
  const jetzt = new Set(laeufe.map(L => `${L.raum}|${L.art}`));
  if (laufendeVorher) {
    for (const L of laeufe) {
      if (!laufendeVorher.has(`${L.raum}|${L.art}`) && GLOCKE_BEI.includes(L.art) && L.anteil < 0.1) { tonSpielen('glocke'); break; }
    }
  }
  laufendeVorher = jetzt;
}
