// Bilder-Lager: Jede Grafik ist eine kleine Zeichen-Anleitung (Funktion). Hier wird sie einmal in ein Bildchen
// umgewandelt ("gerastert") und auf einem großen Sammelbild (Atlas) auf der Grafikkarte abgelegt.
// Danach kostet das Zeichnen fast nichts mehr – egal wie aufwendig die Anleitung war.
//
// Scharf bei jedem Zoom: Es gibt mehrere Schärfe-Stufen (32, 64, 128, 256 Pixel pro Kästchen). Zoomt man hinein,
// werden die sichtbaren Grafiken nach und nach in der höheren Stufe neu gerastert.
import { Stift } from './stift.js';

export const STUFEN = [32, 64, 128, 256];
const SEITE = 2048, RAND = 2;
const FELD = [-420, -640, 420, 260];        // Standard-Zeichenfläche um den Standpunkt, in Punkten
const MESS = 0.2;                           // Pixel pro Punkt beim Ausmessen

let messC = null;
// Findet heraus, wie groß eine Grafik wirklich ist (in Punkten), indem sie einmal klein gemalt und abgetastet wird.
export function ausmessen(zeichne, feld = FELD) {
  const b = Math.ceil((feld[2] - feld[0]) * MESS), h = Math.ceil((feld[3] - feld[1]) * MESS);
  if (!messC) messC = document.createElement('canvas');
  messC.width = b; messC.height = h;
  const c = messC.getContext('2d', { willReadFrequently: true });
  c.setTransform(MESS, 0, 0, MESS, -feld[0] * MESS, -feld[1] * MESS);
  zeichne(new Stift(c));
  const d = c.getImageData(0, 0, b, h).data;
  let x0 = b, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (d[(y * b + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const p = 4;   // etwas Luft, weil klein gemessen wurde
  return [feld[0] + x0 / MESS - p, feld[1] + y0 / MESS - p, feld[0] + (x1 + 1) / MESS + p, feld[1] + (y1 + 1) / MESS + p];
}

// Malt eine Grafik in ein eigenes kleines Canvas. dichte = Pixel pro Punkt.
export function rastern(zeichne, kasten, dichte) {
  const b = Math.max(1, Math.ceil((kasten[2] - kasten[0]) * dichte)) + 2, h = Math.max(1, Math.ceil((kasten[3] - kasten[1]) * dichte)) + 2;
  const cv = document.createElement('canvas'); cv.width = b; cv.height = h;
  const c = cv.getContext('2d');
  c.setTransform(dichte, 0, 0, dichte, 1 - kasten[0] * dichte, 1 - kasten[1] * dichte);
  zeichne(new Stift(c));
  return cv;
}

export class Bilder {
  constructor(zeichner) {
    this.z = zeichner; this.def = new Map(); this.stufe = 1; this.budget = 6; this.verbraucht = 0;
    this.atlanten = STUFEN.map(() => ({ seiten: [], eintraege: new Map() }));
    this.gerastert = 0;
  }
  // Eine Grafik anmelden. zeichne(stift) malt sie in Punkten um (0,0). feld nur nötig bei sehr großen Grafiken.
  definiere(schluessel, zeichne, opt = {}) {
    if (this.def.has(schluessel)) return;
    this.def.set(schluessel, { zeichne, feld: opt.feld, kasten: undefined });
  }
  hat(schluessel) { return this.def.has(schluessel); }
  // Wie viele Pixel hat ein Kästchen gerade auf dem Bildschirm? Danach richtet sich die Schärfe-Stufe.
  setzeSchaerfe(pxProKaestchen) {
    let s = STUFEN.length - 1;
    for (let i = 0; i < STUFEN.length; i++) if (STUFEN[i] >= pxProKaestchen * 0.85) { s = i; break; }
    this.stufe = s; this.verbraucht = 0;
  }
  kasten(schluessel) {
    const d = this.def.get(schluessel); if (!d) throw new Error('Unbekannte Grafik: ' + schluessel);
    if (d.kasten === undefined) d.kasten = ausmessen(d.zeichne, d.feld);
    return d.kasten;
  }
  // Liefert das Bildchen für die aktuelle Schärfe. Ist es dort noch nicht gerastert und das Zeit-Budget für dieses
  // Bild schon verbraucht, kommt vorerst die Fassung einer anderen Stufe (leicht unscharf, aber ohne Ruckeln).
  hole(schluessel) {
    const a = this.atlanten[this.stufe]; let e = a.eintraege.get(schluessel);
    if (e !== undefined) return e;
    if (this.verbraucht > this.budget) {
      for (let i = 1; i < STUFEN.length; i++) for (const j of [this.stufe - i, this.stufe + i]) {
        const f = this.atlanten[j] && this.atlanten[j].eintraege.get(schluessel); if (f) return f;
      }
    }
    const t0 = performance.now(); e = this._rastere(schluessel, this.stufe); this.verbraucht += performance.now() - t0;
    return e;
  }
  _rastere(schluessel, stufe) {
    const a = this.atlanten[stufe], k = this.kasten(schluessel);
    if (!k) { a.eintraege.set(schluessel, null); return null; }
    const dichte = STUFEN[stufe] / 100, cv = rastern(this.def.get(schluessel).zeichne, k, dichte);
    const platz = this._platz(a, cv.width, cv.height);
    this.z.teilLaden(platz.seite.bild, platz.x, platz.y, cv);
    const B = platz.seite.b, H = platz.seite.h;
    const e = { bild: platz.seite.bild, u0: platz.x / B, v0: platz.y / H, u1: (platz.x + cv.width) / B, v1: (platz.y + cv.height) / H,
      x: k[0] - 1 / dichte, y: k[1] - 1 / dichte, b: cv.width / dichte, h: cv.height / dichte };
    a.eintraege.set(schluessel, e); this.gerastert++;
    return e;
  }
  _platz(a, b, h) {
    const gross = Math.max(SEITE, b + RAND * 2, h + RAND * 2);
    for (const s of a.seiten) { const p = regal(s, b, h); if (p) return p; }
    const s = { bild: this.z.leeresBild(gross, gross), b: gross, h: gross, x: RAND, y: RAND, zeile: 0 };
    a.seiten.push(s); return regal(s, b, h);
  }
  // Für Vorschaubilder (Katalog) und Tests: Grafik als eigenes Canvas
  alsCanvas(schluessel, pxProKaestchen = 128) { const k = this.kasten(schluessel); return k && rastern(this.def.get(schluessel).zeichne, k, pxProKaestchen / 100); }
  // Alles verwerfen (z. B. nach einer Stil-Änderung) – wird beim nächsten Gebrauch neu gerastert
  leeren() { for (const a of this.atlanten) { for (const s of a.seiten) this.z.bildWeg(s.bild); a.seiten = []; a.eintraege.clear(); } for (const d of this.def.values()) d.kasten = undefined; }
  // Nach einem Verlust der Grafikkarten-Verbindung: mit neuem Zeichner von vorn beginnen (die alten Bilder sind dann ohnehin weg)
  neuStart(zeichner) { this.z = zeichner; for (const a of this.atlanten) { a.seiten = []; a.eintraege.clear(); } }
  statistik() { return this.atlanten.map((a, i) => ({ stufe: STUFEN[i], seiten: a.seiten.length, bilder: a.eintraege.size })); }
}

// Regal-Verfahren: Bildchen werden zeilenweise wie Bücher ins Regal gestellt.
export function regal(s, b, h) {
  if (s.x + b + RAND > s.b) { s.x = RAND; s.y += s.zeile + RAND; s.zeile = 0; }
  if (s.y + h + RAND > s.h || b + RAND * 2 > s.b) return null;
  const p = { seite: s, x: s.x, y: s.y }; s.x += b + RAND; if (h > s.zeile) s.zeile = h;
  return p;
}
