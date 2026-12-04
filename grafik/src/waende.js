// Wände, Türen und Fenster. Jedes Kästchen ist leer, Wand, Tür oder Fenster (wie in Church-Sim).
// Wände werden wie der Boden in Stücken vorgemalt. Türblätter sind beweglich: Sie schwingen von selbst auf,
// wenn eine Figur in der Nähe ist. Fenster werfen tagsüber einen Lichtfleck in den Raum.
import { dunkler, heller, naehern, gitterwert } from './basis.js';
import { packe } from './gl.js';
import { EBENE } from './welt.js';
import { STIL } from './stift.js';

const STUECK = 8;
export class Waende {
  constructor(engine) {
    this.e = engine; this.b = 0; this.h = 0; this.zellen = new Uint8Array(0); this.stuecke = new Map(); this.tueren = new Map();
    // Aussehen – hier lässt sich der Wand-Stil des ganzen Spiels ändern
    // kontakt: Stärke des weichen Schattens am Wandfuß (0 = aus); fensterNacht: wie hell Fenster nachts nach draußen leuchten
    this.stil = { farbe: '#f3e8d3', dicke: 1, front: 0.2, hoehe: 0.85, tuer: '#a8683a', glas: '#bfe3ee', schwelle: '#b98a5a', kontakt: 0.22, fensterNacht: 0.55 };
    this.platz = { x: 0, y: 0, tiefe: 0, eff: null, spiegel: false, art: null };
    engine.bilder.definiere('sys/tuerblatt', s => { s.rund(0, -7, 86, 14, 5).male(this.stil.tuer, { material: 'holz' }); s.kreis(72, 0, 4.5).male('#e9c46a', { breite: 2.5 }); }, { feld: [-10, -20, 100, 20] });
    engine.bilder.definiere('sys/fensterlicht', s => { const c = s.c, g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0.35)'); c.fillStyle = g; c.fillRect(0, 0, 100, 100); }, { feld: [-2, -2, 102, 102] });
  }
  groesse(b, h) { this.b = b; this.h = h; this.zellen = new Uint8Array(b * h); this.stuecke.clear(); this.tueren.clear(); }
  // art: null | 'wand' | 'tuer' | 'fenster'
  setze(x, y, art) {
    if (x < 0 || y < 0 || x >= this.b || y >= this.h) return; const v = art === 'wand' ? 1 : art === 'tuer' ? 2 : art === 'fenster' ? 3 : 0, i = y * this.b + x;
    if (this.zellen[i] === v) return; this.zellen[i] = v;
    if (v === 2) this.tueren.set(i, { x, y, offen: 0, ziel: 0 }); else this.tueren.delete(i);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const s = this.stuecke.get((Math.floor((x + dx) / STUECK) << 12) ^ (Math.floor((y + dy) / STUECK) + 2048)); if (s) s.alt = true; }
  }
  // Rechteckigen Raum ummauern (Innenmaße x, y, b, h): Wände liegen außen herum
  raum(x, y, b, h) { for (let i = x - 1; i <= x + b; i++) { this.setze(i, y - 1, 'wand'); this.setze(i, y + h, 'wand'); } for (let j = y; j < y + h; j++) { this.setze(x - 1, j, 'wand'); this.setze(x + b, j, 'wand'); } }
  typ(x, y) { return x < 0 || y < 0 || x >= this.b || y >= this.h ? 0 : this.zellen[y * this.b + x]; }
  allesNeu() { for (const s of this.stuecke.values()) s.alt = true; }

  maleSchatten(z, k, li, sicht) {
    const ho = this.stil.hoehe, dx = li.sonne.x * ho * k.zoom, dy = li.sonne.y * ho * k.zoom, g = k.zoom, f = 0xff000000, d = this.stil.dicke, m = (1 - d) / 2;
    const x0 = Math.max(0, Math.floor(sicht.x0) - 1), x1 = Math.min(this.b - 1, Math.ceil(sicht.x1) + 1), y0 = Math.max(0, Math.floor(sicht.y0) - 1), y1 = Math.min(this.h - 1, Math.ceil(sicht.y1) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = this.zellen[y * this.b + x]; if (!t || t === 2) continue;
      const w = this.typ(x - 1, y) > 0, o = this.typ(x + 1, y) > 0, n = this.typ(x, y - 1) > 0, s = this.typ(x, y + 1) > 0;
      const p = k.zuSchirm(x + (w ? 0 : m), y + (n ? 0 : m)), bb = (1 - (w ? 0 : m) - (o ? 0 : m)) * g, hh = (1 - (n ? 0 : m) - (s ? 0 : m)) * g;
      // Schatten = die Fläche, die die Wand überstreicht, wenn man sie in Sonnenrichtung verschiebt (ohne Treppenstufen)
      const x0 = p.x, y0 = p.y, x1 = p.x + bb, y1 = p.y + hh, ws = z.weiss;
      z.flaeche(x0 + dx, y0 + dy, bb, hh, f);
      z.viereck(ws, 0, 0, 1, 1, x0, y0, x1, y0, x1 + dx, y0 + dy, x0 + dx, y0 + dy, f); z.viereck(ws, 0, 0, 1, 1, x0, y1, x1, y1, x1 + dx, y1 + dy, x0 + dx, y1 + dy, f);
      z.viereck(ws, 0, 0, 1, 1, x0, y0, x0, y1, x0 + dx, y1 + dy, x0 + dx, y0 + dy, f); z.viereck(ws, 0, 0, 1, 1, x1, y0, x1, y1, x1 + dx, y1 + dy, x1 + dx, y0 + dy, f);
    }
  }

  male(z, k, sicht) {
    const px = [32, 64, 128, 128][this.e.bilder.stufe], nr = this.bildNr = (this.bildNr || 0) + 1;
    const sx0 = Math.floor(sicht.x0 / STUECK), sy0 = Math.floor(sicht.y0 / STUECK), sx1 = Math.floor(sicht.x1 / STUECK), sy1 = Math.floor(sicht.y1 / STUECK);
    for (let sy = sy0; sy <= sy1; sy++) for (let sx = sx0; sx <= sx1; sx++) {
      if (sx < 0 || sy < 0 || sx * STUECK >= this.b || sy * STUECK >= this.h) continue;
      const key = (sx << 12) ^ (sy + 2048); let s = this.stuecke.get(key);
      if (!s) { s = { bild: null, px: 0, alt: true, leer: false }; this.stuecke.set(key, s); }
      s.zuletzt = nr;
      if (s.alt || s.px !== px) { const cv = this._rastere(sx, sy, px); if (s.bild) z.bildWeg(s.bild); s.bild = cv ? z.bildAus(cv) : null; s.leer = !cv; s.px = px; s.alt = false; }
      if (s.leer) continue;
      const p = k.zuSchirm(sx * STUECK - 0.5, sy * STUECK - 0.5), g = (STUECK + 1) * k.zoom;
      z.rechteck(s.bild, 0, 0, 1, 1, p.x, p.y, g, g, 0xffffffff);
    }
    // Lange nicht gesehene Stücke von der Grafikkarte nehmen (wie beim Boden)
    if (nr % 120 === 0) for (const [key, s] of this.stuecke) if (nr - s.zuletzt > 600) { if (s.bild) z.bildWeg(s.bild); this.stuecke.delete(key); }
  }
  _rastere(sx, sy, px) {
    const X0 = sx * STUECK, Y0 = sy * STUECK, st = this.stil, d = st.dicke, m = (1 - d) / 2; let etwas = false;
    for (let y = Y0 - 1; y <= Y0 + STUECK && !etwas; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) if (this.typ(x, y)) { etwas = true; break; }
    if (!etwas) return null;
    const cv = document.createElement('canvas'); cv.width = cv.height = (STUECK + 1) * px; const c = cv.getContext('2d');
    c.setTransform(px, 0, 0, px, -(X0 - 0.5) * px, -(Y0 - 0.5) * px); c.lineJoin = 'round';
    const lw = STIL.breite / 100, koerper = new Path2D(), glas = [], schwellen = [];
    // Kontaktschatten: Wo Boden an eine Wand stößt, wird er zur Wand hin weich dunkler (gibt Tiefe, wie in echten Räumen)
    if (st.kontakt > 0) {
      const breit = 0.42, voll = `rgba(60,40,22,${st.kontakt})`, leer = 'rgba(60,40,22,0)', fest = (x, y) => { const t = this.typ(x, y); return t === 1 || t === 3; };
      for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) {
        if (this.typ(x, y)) continue;
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
          if (!fest(x + dx, y + dy)) continue;
          const kx = dx > 0 ? x + 1 + m : dx < 0 ? x - m : x, ky = dy > 0 ? y + 1 + m : dy < 0 ? y - m : y;
          const g = c.createLinearGradient(kx, ky, kx - dx * breit, ky - dy * breit); g.addColorStop(0, voll); g.addColorStop(1, leer); c.fillStyle = g;
          if (dx) c.fillRect(dx > 0 ? kx - breit : kx, y, breit, 1); else c.fillRect(x, dy > 0 ? ky - breit : ky, 1, breit);
        }
      }
    }
    for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) {
      const t = this.typ(x, y); if (!t) continue;
      const w = this.typ(x - 1, y) > 0, o = this.typ(x + 1, y) > 0, n = this.typ(x, y - 1) > 0, s = this.typ(x, y + 1) > 0, quer = (w || o) && !(n && s && !w && !o) ? (w || o) : false;
      if (t === 2) { // Tür: nur zwei kurze Pfosten, dazwischen die Schwelle
        if (quer) { koerper.rect(x, y + m, 0.07, d); koerper.rect(x + 0.93, y + m, 0.07, d); schwellen.push([x + 0.07, y + m + 0.04, 0.86, d - 0.08]); }
        else { koerper.rect(x + m, y, d, 0.07); koerper.rect(x + m, y + 0.93, d, 0.07); schwellen.push([x + m + 0.04, y + 0.07, d - 0.08, 0.86]); }
        continue;
      }
      koerper.rect(x + (w ? -0.005 : m), y + (n ? -0.005 : m), 1 - (w ? -0.005 : m) - (o ? -0.005 : m), 1 - (n ? -0.005 : m) - (s ? -0.005 : m));
      if (t === 3) glas.push(quer ? [x + 0.1, y + 0.27, 0.8, 0.3, 1] : [x + 0.35, y + 0.1, 0.3, 0.8, 0]);
    }
    for (const [x, y, b, h] of schwellen) { c.fillStyle = st.schwelle; c.fillRect(x, y, b, h); c.strokeStyle = 'rgba(74,52,38,0.5)'; c.lineWidth = 0.02; c.strokeRect(x, y, b, h); }
    c.strokeStyle = STIL.linie; c.lineWidth = lw * 2; c.stroke(koerper);
    // Körper in drei Lagen, damit zusammenhängende Wände wie aus einem Guss wirken:
    // heller Rand oben links, dunkler Rand unten rechts, dazwischen die Wandfarbe.
    const v = 0.045;
    c.save(); c.clip(koerper);
    c.fillStyle = heller(st.farbe, 0.75); c.fill(koerper);
    c.translate(v, v); c.fillStyle = dunkler(st.farbe, 0.28); c.fill(koerper); c.clip(koerper);
    c.translate(-2 * v, -2 * v); c.fillStyle = st.farbe; c.fill(koerper); c.translate(v, v);
    for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) if (this.typ(x, y)) for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(150,115,75,0.2)'; c.beginPath(); c.arc(x + gitterwert(x, y, i), y + gitterwert(x, y, i + 9), 0.018, 0, 6.2832); c.fill(); }
    // Vorderseite: Wo unter der Wand keine Wand mehr kommt, sieht man ein Stück der Wand von vorn (gibt Höhe).
    if (st.front) for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) { const t = this.typ(x, y); if ((t === 1 || t === 3) && !this.typ(x, y + 1)) { c.fillStyle = dunkler(st.farbe, 0.2); c.fillRect(x - 0.01, y + 1 - st.front, 1.02, st.front); c.fillStyle = 'rgba(74,52,38,0.35)'; c.fillRect(x - 0.01, y + 1 - st.front - 0.012, 1.02, 0.024); } }
    c.restore();
    for (const [x, y, b, h, quer] of glas) {
      c.fillStyle = STIL.linie; c.fillRect(x - lw, y - lw, b + lw * 2, h + lw * 2); c.fillStyle = st.glas; c.fillRect(x, y, b, h);
      c.fillStyle = 'rgba(255,255,255,0.7)'; if (quer) { c.fillRect(x + 0.05, y + h * 0.18, b * 0.3, h * 0.22); c.fillStyle = STIL.linie; c.fillRect(x + b / 2 - lw / 2, y, lw, h); } else { c.fillRect(x + b * 0.18, y + 0.05, b * 0.22, h * 0.3); c.fillStyle = STIL.linie; c.fillRect(x, y + h / 2 - lw / 2, b, lw); }
    }
    return cv;
  }

  // Türblätter und Fensterlicht (beweglich, deshalb jedes Bild neu)
  maleBewegliches(m, sicht) {
    const e = this.e, dt = 1 / 60, nah = new Set();
    for (const d of e.welt.dinge) if (d.istFigur) { const fx = Math.floor(d.x), fy = Math.floor(d.y - 0.1); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (Math.abs(i) + Math.abs(j) < 2) nah.add((fy + j) * this.b + fx + i); }
    const p = this.platz, st = this.stil, o = this._o || (this._o = {});
    for (const [i, t] of this.tueren) {
      t.ziel = nah.has(i) ? 1 : 0; t.offen = naehern(t.offen, t.ziel, t.ziel ? 9 : 3.5, dt);
      if (t.x < sicht.x0 - 2 || t.x > sicht.x1 + 2 || t.y < sicht.y0 - 2 || t.y > sicht.y1 + 2) continue;
      const quer = this.typ(t.x - 1, t.y) > 0 || this.typ(t.x + 1, t.y) > 0;
      p.x = quer ? t.x + 0.07 : t.x + 0.5; p.y = quer ? t.y + 0.5 : t.y + 0.07; p.tiefe = quer ? 0.05 : 0.5; m.fuer(p);
      o.dreh = (quer ? 0 : 1.5708) - t.offen * 1.35 * (quer ? 1 : -1); o.sx = 1; o.sy = 1; o.alpha = 1; o.ton = undefined; o.ebene = EBENE.objekt; o.tiefe = 0;
      m.bild('sys/tuerblatt', 0, 0, o);
    }
    // Nachts: Fenster beleuchteter Räume werfen warmes Licht nach draußen (und ein wenig nach drinnen)
    if (m.nacht > 0.05 && st.fensterNacht > 0) {
      const fl = e.licht.flaechen, hell = (x, y) => fl.some(f => f.an && x >= f.x && x < f.x + f.b && y >= f.y && y < f.y + f.h);
      const x0 = Math.max(0, Math.floor(sicht.x0) - 4), x1 = Math.min(this.b - 1, Math.ceil(sicht.x1) + 4), y0 = Math.max(0, Math.floor(sicht.y0) - 4), y1 = Math.min(this.h - 1, Math.ceil(sicht.y1) + 4);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (this.zellen[y * this.b + x] !== 3) continue;
        const quer = this.typ(x - 1, y) > 0 || this.typ(x + 1, y) > 0, [ax, ay, bx, by] = quer ? [x, y - 1, x, y + 1] : [x - 1, y, x + 1, y];
        const ha = hell(ax, ay), hb = hell(bx, by); if (ha === hb) continue;   // beide oder keine Seite hell: kein Fensterschein nach außen
        const ox = ha ? bx : ax, oy = ha ? by : ay; m.lichtWelt((x + ox) / 2 + 0.5, (y + oy) / 2 + 0.5, 2.3, '#ffc979', m.nacht * st.fensterNacht);
      }
    }
    // Fensterlicht: tagsüber ein heller, schräger Fleck auf dem Boden in Richtung der Schatten
    if (m.tag > 0.05) {
      const so = m.sonne, k = e.kamera, r = e.bilder.hole('sys/fensterlicht'), l = m.auftraege[EBENE.boden];
      const x0 = Math.max(0, Math.floor(sicht.x0) - 3), x1 = Math.min(this.b - 1, Math.ceil(sicht.x1) + 3), y0 = Math.max(0, Math.floor(sicht.y0) - 3), y1 = Math.min(this.h - 1, Math.ceil(sicht.y1) + 3);
      const f = packe(1, 0.94, 0.72, 0.3 * m.tag), weit = 4;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (this.zellen[y * this.b + x] !== 3) continue;
        const quer = this.typ(x - 1, y) > 0 || this.typ(x + 1, y) > 0, s = k.zuSchirm(quer ? x + 0.1 : x + 0.5, quer ? y + 0.5 : y + 0.1), g = k.zoom / 100;
        let a = m._neu(EBENE.boden); a.r = r; a.key = -1; a.f = f; a.tx = s.x; a.ty = s.y;
        if (quer) { a.a = 0.8 * g; a.b = 0; } else { a.a = 0; a.b = 0.8 * g; }
        a.c = so.x * weit * g; a.d = so.y * weit * g;
      }
    }
  }
}
export { heller, dunkler };
