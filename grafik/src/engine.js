// Die Engine: hält alles zusammen und malt jedes Bild in dieser Reihenfolge:
//   Boden → flache Dinge auf dem Boden → Schatten → Wände → Dinge und Figuren (von hinten nach vorn)
//   → Lichtbild (Tageszeit, Lampen) → Leuchtendes → Zeichen über den Köpfen
import { Zeichner, packe, WEISS } from './gl.js';
import { Bilder } from './bilder.js';
import { Welt, Maler, EBENE, ton } from './welt.js';
import { Licht } from './licht.js';
import { Partikel } from './partikel.js';
import { Boden } from './boden.js';
import { Waende } from './waende.js';
import { naehern, klemme, rgb } from './basis.js';
import { Wetter } from './wetter.js';

export class Kamera {
  constructor() { this.x = 0; this.y = 0; this.zoom = 64; this.zx = 0; this.zy = 0; this.zz = 64; this.mx = 0; this.my = 0; this.b = 0; this.h = 0; this.minZoom = 14; this.maxZoom = 220; this.weich = 12; this.ziel = null; this.rahmen = null; this.beben = 0; this.wx = 0; this.wy = 0; this._t = 0; }
  // Einer Figur oder einem Ding folgen (null = aufhören). Die Kamera gleitet weich hinterher.
  folge(ding) { this.ziel = ding || null; }
  // Kurz wackeln, z. B. wenn etwas Großes aufgestellt wird oder die Band losdonnert. staerke in Kästchen (0.1 = leicht)
  wackle(staerke = 0.12) { this.beben = Math.max(this.beben, staerke); }
  // Die Kamera darf diesen Bereich (Kästchen) nicht verlassen; ist das Bild größer, bleibt er mittig. null = frei.
  grenzen(x, y, b, h) { this.rahmen = x === null || x === undefined ? null : { x, y, b, h }; }
  // Sofort oder weich zu einem Ort (Kästchen) und Zoom (Pixel pro Kästchen) fahren
  schau(x, y, zoom = this.zz, sofort = false) { this.zx = x; this.zy = y; this.zz = klemme(zoom, this.minZoom, this.maxZoom); if (sofort) { this.x = x; this.y = y; this.zoom = this.zz; } }
  // Einen Bereich ganz ins Bild holen
  zeige(x, y, b, h, rand = 0.5, sofort = true) { const z = Math.min(this.b / (b + rand * 2), this.h / (h + rand * 2)); this.schau(x + b / 2, y + h / 2, z, sofort); }
  schritt(dt) {
    if (this.ziel) { if (this.ziel.weg) this.ziel = null; else { this.zx = this.ziel.x; this.zy = this.ziel.y - (this.ziel.istFigur ? 0.7 : 0); } }
    if (this.rahmen) { const r = this.rahmen, hb = this.b / 2 / this.zz, hh = this.h / 2 / this.zz; this.zx = r.b < hb * 2 ? r.x + r.b / 2 : klemme(this.zx, r.x + hb, r.x + r.b - hb); this.zy = r.h < hh * 2 ? r.y + r.h / 2 : klemme(this.zy, r.y + hh, r.y + r.h - hh); }
    this.x = naehern(this.x, this.zx, this.weich, dt); this.y = naehern(this.y, this.zy, this.weich, dt); this.zoom = naehern(this.zoom, this.zz, this.weich, dt);
    // Wackeln klingt schnell ab; Versatz in Pixeln, damit es bei jedem Zoom gleich stark wirkt
    this._t += dt; this.beben = Math.max(0, this.beben - dt * Math.max(0.25, this.beben * 3)); const w = this.beben * this.zoom;
    this.wx = w ? Math.sin(this._t * 53) * w * 0.6 + Math.sin(this._t * 31) * w * 0.4 : 0; this.wy = w ? Math.cos(this._t * 47) * w * 0.5 + Math.sin(this._t * 29) * w * 0.3 : 0;
  }
  // Zoomen um einen Bildschirmpunkt (z. B. Mauszeiger), sodass die Stelle unter dem Zeiger bleibt
  zoomeUm(px, py, faktor) { const w = this.zuWelt(px, py), z = klemme(this.zz * faktor, this.minZoom, this.maxZoom), f = this.zoom / z; this.zx = w.x - (w.x - this.x) * f; this.zy = w.y - (w.y - this.y) * f; this.zz = z; }
  zuWelt(px, py) { return { x: (px - this.mx - this.wx) / this.zoom + this.x, y: (py - this.my - this.wy) / this.zoom + this.y }; }
  zuSchirm(x, y) { return { x: (x - this.x) * this.zoom + this.mx + this.wx, y: (y - this.y) * this.zoom + this.my + this.wy }; }
  sicht() { const hb = this.b / 2 / this.zoom, hh = this.h / 2 / this.zoom; return { x0: this.x - hb, y0: this.y - hh, x1: this.x + hb, y1: this.y + hh }; }
}

export class Engine {
  // opt: hintergrund (Farbe außerhalb der Karte), dpr (Pixeldichte, sonst vom Gerät), katalog (Liste von Katalog-Einträgen)
  constructor(canvas, opt = {}) {
    this.canvas = canvas; this.opt = opt;
    this.z = new Zeichner(canvas); this.bilder = new Bilder(this.z);
    this.kamera = new Kamera(); this.licht = new Licht(); this.katalog = new Map();
    this.welt = new Welt(this); this.maler = new Maler(this); this.partikel = new Partikel(this);
    this.boden = new Boden(this); this.waende = new Waende(this);
    this.zeit = 0; this.hintergrund = rgb(opt.hintergrund || '#7fa35a'); this.laeuft = false; this.messung = { ms: 0, bps: 60, vierecke: 0, auftraege: 0, dinge: 0 };
    this.vorBild = []; this.nachBild = [];            // Funktionen, die das Spiel vor/nach jedem Bild aufrufen lässt
    this._ziele = null; this.figurenTempo = 1; this.raster = 0; this.wetter = new Wetter(this);
    // Wolkenschatten: wie viel Himmel bewölkt ist (0 = wolkenlos, 1 = viele Wolken), Wind = Richtung und Tempo in Kästchen/Sekunde
    this.wolken = 0.35; this.wind = { x: 0.35, y: 0.12 };
    // Stimmung: glanz = Lichthof um Lampen bei Nacht (0 = aus), vignette = Bildränder leicht abdunkeln (0 = aus)
    this.glanz = 0.5; this.vignette = 0.35;
    // Jahreszeit: 'fruehling' | 'sommer' | 'herbst' | 'winter' – Bäume, Büsche und Tiere richten sich danach
    this.jahreszeit = opt.jahreszeit || 'sommer';
    systemBilder(this.bilder);
    for (const art of opt.katalog || []) this.registriere(art);
    this.groesse();
    // Die Grafikkarte kann die Verbindung verlieren (z. B. wenn ein Tablet die App schlafen legt). Dann pausieren und danach alles neu aufbauen.
    this.verloren = false;
    canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); this.verloren = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.z = new Zeichner(canvas); this.bilder.neuStart(this.z); this.boden.stuecke.clear(); this.waende.stuecke.clear(); this._ziele = null; this.groesse(); this.verloren = false; });
  }
  // Einen Katalog-Eintrag (oder eine Liste) bekannt machen
  registriere(art) { if (Array.isArray(art)) { art.forEach(a => this.registriere(a)); return; } this.katalog.set(art.id, art); if (art.partikel) for (const k in art.partikel) this.partikel.arten[k] = art.partikel[k]; }

  // Größe an das Canvas-Element anpassen (bei Fenstergröße-Änderung aufrufen; passiert sonst automatisch je Bild)
  groesse() {
    const dpr = this.opt.dpr || Math.min(window.devicePixelRatio || 1, 2), c = this.canvas;
    const b = Math.max(1, Math.round((c.clientWidth || c.width) * dpr)), h = Math.max(1, Math.round((c.clientHeight || c.height) * dpr));
    if (c.width !== b || c.height !== h || !this._ziele) {
      c.width = b; c.height = h;
      if (this._ziele) { this.z.zwischenbildWeg(this._ziele.schatten); this.z.zwischenbildWeg(this._ziele.licht); }
      this._ziele = { schatten: this.z.zwischenbild(Math.ceil(b / 2), Math.ceil(h / 2)), licht: this.z.zwischenbild(Math.ceil(b / 2), Math.ceil(h / 2)) };
    }
    this.dpr = dpr; const k = this.kamera; k.b = b; k.h = h; k.mx = b / 2; k.my = h / 2;
  }

  starte() { if (this.laeuft) return; this.laeuft = true; let zuletzt = performance.now(); const lauf = jetzt => { if (!this.laeuft) return; const dt = Math.min(0.1, (jetzt - zuletzt) / 1000); zuletzt = jetzt; this.bild(dt); requestAnimationFrame(lauf); }; requestAnimationFrame(lauf); }
  stoppe() { this.laeuft = false; }

  // Ein Bild berechnen und malen. dt = vergangene echte Zeit in Sekunden.
  bild(dt) {
    if (this.verloren) return;
    const t0 = performance.now(); this.groesse(); this.zeit += dt;
    for (const f of this.vorBild) f(dt, this);
    const k = this.kamera, z = this.z, m = this.maler, li = this.licht; k.schritt(dt);
    this.welt.schritt(dt); this.wetter.schritt(dt); this.partikel.schritt(dt);
    this.bilder.setzeSchaerfe(k.zoom); z.zaehlerNull();
    const sicht = k.sicht();
    m.beginne(this.zeit, li, dt); this.welt.male(m, sicht); this.partikel.male(m, sicht); this.waende.maleBewegliches(m, sicht); this.wetter.maleBoden(m, sicht);
    this.messung.dinge = this.welt.dinge.length;

    // Schattenbild (halbe Auflösung): alle Schatten verschmelzen, statt sich doppelt zu verdunkeln
    const zi = this._ziele;
    z.beginne(zi.schatten, [0, 0, 0, 0], 0.5); z.mischung('normal');
    this.waende.maleSchatten(z, k, li, sicht);
    this._zeichne(m, EBENE.schatten, 0xff000000);
    this._wolken(z, k, li, sicht);

    z.beginne(null, this.hintergrund); z.mischung('normal');
    this.boden.male(z, k, sicht);
    if (this.raster > 0 && k.zoom > 10) { // Hilfsraster für den Bau-Modus
      const f = packe(0.2, 0.3, 0.1, 0.16 * this.raster), d = Math.max(1, k.zoom * 0.03);
      for (let x = Math.ceil(sicht.x0); x <= sicht.x1; x++) z.flaeche((x - k.x) * k.zoom + k.mx + k.wx - d / 2, 0, d, k.h, f);
      for (let y = Math.ceil(sicht.y0); y <= sicht.y1; y++) z.flaeche(0, (y - k.y) * k.zoom + k.my + k.wy - d / 2, k.b, d, f);
    }
    this._sortiere(m, EBENE.boden); this._zeichne(m, EBENE.boden);
    z.ganz(zi.schatten, packe(1, 1, 1, li.schatten));
    this.waende.male(z, k, sicht);
    this._sortiere(m, EBENE.objekt); this._zeichne(m, EBENE.objekt);

    if (li.an && (li.nacht > 0.01 || li.umgebung[2] < 0.99 || li.umgebung[1] < 0.99)) {
      // Lichtbild: Grundhelligkeit der Tageszeit, darauf alle Lampen und beleuchteten Räume
      const u = li.umgebung; z.beginne(zi.licht, [u[0], u[1], u[2], 1], 0.5); z.mischung('addiere');
      const kraft = Math.min(1, li.nacht * 1.15 + (1 - Math.min(u[0], u[1], u[2])) * 0.5);
      const lf = this.bilder.hole('sys/lichtfeld'), lp = this.bilder.hole('sys/licht');
      for (const f of li.flaechen) { if (!f.an) continue; const p = k.zuSchirm(f.x, f.y), rand = 0.7 * k.zoom, s = f.staerke * kraft; z.rechteck(lf.bild, lf.u0, lf.v0, lf.u1, lf.v1, p.x - rand, p.y - rand, f.b * k.zoom + rand * 2, f.h * k.zoom + rand * 2, packe(f.farbe[0] * s, f.farbe[1] * s, f.farbe[2] * s, 1)); }
      for (let i = 0; i < m.nl; i++) { const l = m.lichter[i], s = l.s * kraft; z.rechteck(lp.bild, lp.u0, lp.v0, lp.u1, lp.v1, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2, packe(Math.min(1, l.f[0] * s), Math.min(1, l.f[1] * s), Math.min(1, l.f[2] * s), 1)); }
      z.beginne(null); z.mischung('multipliziere'); z.ganz(zi.licht);
      // Lichthof: Um jede Lampe leuchtet die Luft ein wenig (wie bei Nebel oder durch eine Kamera gesehen).
      // Er liegt über dem Bild und lässt Lampen nachts warm „strahlen“.
      if (this.glanz > 0 && li.nacht > 0.05) {
        z.mischung('addiere'); const g = this.glanz * li.nacht * 0.22;
        for (let i = 0; i < m.nl; i++) { const l = m.lichter[i], s = l.s * g, r = l.r * 0.62; if (s < 0.01) continue; z.rechteck(lp.bild, lp.u0, lp.v0, lp.u1, lp.v1, l.x - r, l.y - r, r * 2, r * 2, packe(Math.min(1, l.f[0]), Math.min(1, l.f[1] * 0.92), Math.min(1, l.f[2] * 0.75), Math.min(1, s))); }
      }
    }
    z.mischung('addiere'); this._zeichne(m, EBENE.leucht);
    z.mischung('normal'); this._sortiere(m, EBENE.oben); this._zeichne(m, EBENE.oben);
    this.wetter.male(z, dt);
    if (this.vignette > 0) { const v = this.bilder.hole('sys/vignette'); z.mischung('normal'); z.rechteck(v.bild, v.u0, v.v0, v.u1, v.v1, -k.b * 0.04, -k.h * 0.04, k.b * 1.08, k.h * 1.08, packe(1, 1, 1, Math.min(1, this.vignette * (1 + li.nacht * 0.6)))); }
    for (const f of this.nachBild) f(dt, this);
    z.schicke();
    const ms = performance.now() - t0, me = this.messung; me.ms = me.ms * 0.9 + ms * 0.1; me.bps = me.bps * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05; me.vierecke = z.vierecke; me.auftraege = z.auftraege;
  }
  // Weiche Wolkenschatten ziehen mit dem Wind über die Karte (nur tagsüber). Sie liegen in einem sich wiederholenden
  // Feld von 48 × 48 Kästchen, damit es überall gleich viele gibt, ohne dass man sie einzeln verwalten muss.
  _wolken(z, k, li, sicht) {
    if (this.wolken < 0.02 || li.tag < 0.05) return;
    const W = 48, n = Math.round(2 + this.wolken * 6), w = this.bilder.hole('sys/wolke'), a = Math.min(0.85, 0.35 + this.wolken * 0.5) * li.tag, f = packe(0, 0, 0, a);
    for (let i = 0; i < n; i++) {
      const g = 7 + (i * 37 % 11), gx = ((i * 0.618) % 1) * W + this.zeit * this.wind.x * (0.8 + (i % 3) * 0.15), gy = ((i * 0.381 + 0.17) % 1) * W + this.zeit * this.wind.y * (0.8 + (i % 3) * 0.15);
      // alle Kopien dieser Wolke, die ins Bild ragen
      for (let ox = Math.floor((sicht.x0 - g - gx) / W); ox * W + gx - g <= sicht.x1; ox++) for (let oy = Math.floor((sicht.y0 - g - gy) / W); oy * W + gy - g <= sicht.y1; oy++) {
        const p = k.zuSchirm(ox * W + gx - g, oy * W + gy - g * 0.6), b = g * 2 * k.zoom;
        z.rechteck(w.bild, w.u0, w.v0, w.u1, w.v1, p.x, p.y, b, b * 0.6, f);
      }
    }
  }
  _sortiere(m, ebene) { const l = m.auftraege[ebene], n = m.n[ebene]; if (l.length > n) l.length = n; l.sort(nachKey); }
  _zeichne(m, ebene, farbe) {
    const l = m.auftraege[ebene], n = m.n[ebene], z = this.z;
    for (let i = 0; i < n; i++) {
      const o = l[i], r = o.r, x0 = r.x, y0 = r.y, x1 = r.x + r.b, y1 = r.y + r.h;
      z.viereck(r.bild, r.u0, r.v0, r.u1, r.v1,
        o.tx + o.a * x0 + o.c * y0, o.ty + o.b * x0 + o.d * y0, o.tx + o.a * x1 + o.c * y0, o.ty + o.b * x1 + o.d * y0,
        o.tx + o.a * x1 + o.c * y1, o.ty + o.b * x1 + o.d * y1, o.tx + o.a * x0 + o.c * y1, o.ty + o.b * x0 + o.d * y1, farbe === undefined ? o.f : farbe);
    }
  }
  // Ein Standbild als PNG-Daten (für Tests und Vorschauen): malt sofort ein Bild und liest es aus
  foto() { this.bild(0); return this.canvas.toDataURL('image/png'); }
}
function nachKey(a, b) { return a.key - b.key; }

// Bilder, die die Engine selbst braucht: weiche Schatten und Lichtkegel
function systemBilder(bilder) {
  const weich = (stufen, form) => s => { const c = s.c; for (let i = 0; i < stufen; i++) { const u = i / (stufen - 1); c.fillStyle = `rgba(255,255,255,${0.16 + u * 0.1})`; c.beginPath(); form(c, 1 - u * 0.55); c.fill(); } };
  bilder.definiere('sys/schatten_rund', weich(7, (c, f) => c.ellipse(0, 0, 50 * f, 50 * f, 0, 0, 6.2832)), { feld: [-60, -60, 60, 60] });
  bilder.definiere('sys/schatten_eck', weich(6, (c, f) => { const r = 50 * (0.75 + f * 0.25); c.roundRect(-r, -r, r * 2, r * 2, 14 * f); }), { feld: [-60, -60, 60, 60] });
  bilder.definiere('sys/licht', s => { const c = s.c, g = c.createRadialGradient(0, 0, 0, 0, 0, 100); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.72)'); g.addColorStop(0.6, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-100, -100, 200, 200); }, { feld: [-104, -104, 104, 104] });
  bilder.definiere('sys/lichtfeld', s => { const c = s.c; for (let i = 0; i < 10; i++) { const u = i / 9, r = 100 - (1 - u) * 0 - u * 22; c.fillStyle = `rgba(255,255,255,${0.1 + u * 0.12})`; c.beginPath(); c.roundRect(-r, -r, r * 2, r * 2, 26 * (1 - u) + 4); c.fill(); } }, { feld: [-104, -104, 104, 104] });
  // Wolkenschatten: mehrere weiche Bäusche übereinander, ganz ohne Kante
  bilder.definiere('sys/wolke', s => { const c = s.c; for (const [x, y, r] of [[0, 0, 60], [-48, 10, 42], [50, 8, 46], [-15, -22, 40], [22, 24, 38]]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); } }, { feld: [-100, -70, 100, 70] });
  // Vignette: innen durchsichtig, zum Rand hin ein warmes Dunkelbraun (wird über das ganze Bild gezogen)
  bilder.definiere('sys/vignette', s => { const c = s.c; c.save(); c.scale(1, 0.62); const g = c.createRadialGradient(0, 0, 40, 0, 0, 165); g.addColorStop(0, 'rgba(40,24,12,0)'); g.addColorStop(0.55, 'rgba(40,24,12,0.18)'); g.addColorStop(1, 'rgba(40,24,12,0.85)'); c.fillStyle = g; c.fillRect(-200, -200, 400, 400); c.restore(); }, { feld: [-100, -62, 100, 62] });
  bilder.definiere('sys/ring', s => { s.ellipse(0, 2, 30, 13).ritze('#ffffff', 5, 1); }, { feld: [-40, -20, 40, 24] });
  bilder.definiere('sys/punkt', s => { s.kreis(0, 0, 10).male('#fff', { linie: false, volumen: 0 }); }, { feld: [-14, -14, 14, 14] });
}
export { EBENE, ton, packe, WEISS };
