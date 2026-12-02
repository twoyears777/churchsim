// Licht und Tageszeit. Die Engine malt zuerst das ganze Bild bei "vollem Licht" und legt dann ein Lichtbild darüber:
// Wo das Lichtbild dunkel ist (Nacht), wird das Bild dunkel; wo Lampen stehen, bleibt es hell.
import { abtasten, klemme } from './basis.js';

// Farbe des Umgebungslichts über den Tag (Stunde → Rot, Grün, Blau)
const R = [[0, 0.30], [5, 0.30], [6.5, 0.86], [8, 1], [17, 1], [19, 1.0], [20.5, 0.52], [22, 0.30], [24, 0.30]];
const G = [[0, 0.36], [5, 0.36], [6.5, 0.72], [8, 1], [17, 1], [19, 0.82], [20.5, 0.48], [22, 0.36], [24, 0.36]];
const B = [[0, 0.60], [5, 0.60], [6.5, 0.68], [8, 1], [17, 0.98], [19, 0.66], [20.5, 0.70], [22, 0.60], [24, 0.60]];
const TAG = [[0, 0], [5.5, 0], [7.5, 1], [18.5, 1], [20.5, 0], [24, 0]];

export class Licht {
  constructor() { this.stunde = 12; this.umgebung = [1, 1, 1]; this.sonne = { x: 0.3, y: 0.3 }; this.tag = 1; this.nacht = 0; this.schatten = 0.3; this.an = true; this.flaechen = []; this.fenster = []; this.setze(12); }
  // Uhrzeit 0–24 setzen
  setze(stunde) {
    const h = ((stunde % 24) + 24) % 24; this.stunde = h;
    this.umgebung = [abtasten(R, h), abtasten(G, h), abtasten(B, h)];
    this.tag = abtasten(TAG, h); this.nacht = 1 - this.tag;
    // Sonnenstand: morgens fallen Schatten nach links unten, abends nach rechts unten; mittags sind sie kurz.
    const lauf = klemme((h - 6) / 14, 0, 1), sx = (lauf - 0.5) * 2;
    this.sonne = { x: sx * 0.75 * this.tag + 0.12 * this.nacht, y: (0.22 + Math.abs(sx) * 0.4) * this.tag + 0.1 * this.nacht };
    this.schatten = 0.2 + 0.14 * this.tag;
  }
  // Beleuchteter Bereich (z. B. ein Raum mit Licht an): Kästchen-Koordinaten. Gibt das Objekt zurück; .an schaltet.
  flaeche(x, y, b, h, farbe = [1, 0.93, 0.78], staerke = 1) { const f = { x, y, b, h, farbe, staerke, an: true }; this.flaechen.push(f); return f; }
  flaecheWeg(f) { const i = this.flaechen.indexOf(f); if (i >= 0) this.flaechen.splice(i, 1); }
}
