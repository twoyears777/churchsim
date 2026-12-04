// Wetter: Regen, Schnee oder fallende Blätter über dem ganzen Bild. Nur fürs Auge.
// engine.wetter.setze('regen', 0.7)  ·  engine.wetter.setze(null) schaltet ab. Stärke 0–1, wird weich ein- und ausgeblendet.
// Der Boden reagiert mit: Regen macht ihn nass (und es spritzt), Schnee bleibt nach und nach liegen. Hört es auf,
// trocknet bzw. taut es langsam. bodenAuto = false, wenn das Spiel Schnee und Nässe selbst bestimmt (engine.boden.schnee/naesse).
import { packe } from './gl.js';
import { naehern, gitterwert } from './basis.js';
import { EBENE } from './welt.js';
import { BELAEGE } from './boden.js';
const N = 500;
export class Wetter {
  constructor(engine) { this.e = engine; this.art = null; this.ziel = 0; this.staerke = 0; this.x = new Float32Array(N); this.y = new Float32Array(N); this.v = new Float32Array(N); this.g = new Float32Array(N); for (let i = 0; i < N; i++) { this.x[i] = Math.random(); this.y[i] = Math.random(); this.v[i] = 0.6 + Math.random() * 0.8; this.g[i] = 0.5 + Math.random(); }
    this.platz = { x: 0, y: 0, tiefe: -100, eff: null, spiegel: false, art: null };
    // Pfütze: unregelmäßige Fläche, die den hellen Himmel spiegelt, mit dunklerem Rand und einem Glanzstreif
    engine.bilder.definiere('sys/pfuetze', s => {
      const c = s.c, p = new Path2D(); for (const [x, y, rx, ry] of [[0, 0, 46, 26], [-30, 6, 26, 17], [28, -6, 28, 18], [8, 12, 30, 14]]) { p.moveTo(x + rx, y); p.ellipse(x, y, rx, ry, 0, 0, 6.2832); }
      c.fillStyle = 'rgba(30,34,40,0.16)'; c.save(); c.scale(1.18, 1.25); c.fill(p); c.restore();   // nasser, dunklerer Rand
      c.strokeStyle = 'rgba(60,70,82,0.32)'; c.lineWidth = 6; c.stroke(p);                             // Kante (innere Linien deckt die Füllung zu)
      const g = c.createLinearGradient(-50, -30, 50, 30); g.addColorStop(0, 'rgba(214,234,244,0.92)'); g.addColorStop(0.6, 'rgba(160,190,210,0.88)'); g.addColorStop(1, 'rgba(126,160,184,0.88)'); c.fillStyle = g; c.fill(p);
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, -8); c.quadraticCurveTo(-8, -16, 14, -14); c.stroke();
    }, { feld: [-90, -50, 90, 50] });
  }
  setze(art, staerke = 0.6) { if (art) this.art = art; this.ziel = art ? staerke : 0; }
  // Wie schnell sich der Boden ändert (Anteil pro Sekunde): Schnee in etwa einer Minute, Tauen in etwa zwei
  tempo = { schnee: 0.02, tauen: 0.008, nass: 0.1, trocknen: 0.025 };
  bodenAuto = true;
  schritt(dt) {
    const b = this.e.boden, t = this.tempo, regen = this.art === 'regen' ? this.staerke : 0, schnee = this.art === 'schnee' ? this.staerke : 0;
    if (this.bodenAuto) {
      b.schnee = Math.min(1, Math.max(0, b.schnee + (schnee > 0.05 ? t.schnee * schnee : -t.tauen) * dt));
      b.naesse = Math.min(1, Math.max(0, b.naesse + (regen > 0.05 ? t.nass * regen : -t.trocknen) * dt));
    }
    const k = this.e.kamera; if (k.zoom < 18) return;
    // Im Schnee: Fußspuren hinter laufenden Figuren und Atemwölkchen (nur im Bild)
    const b2 = this.e.boden.schnee, kalt = b2 > 0.15 || schnee > 0.2;
    if (b2 > 0.3 || kalt) {
      const s = k.sicht(), pt = this.e.partikel, alt = this._alt || (this._alt = new WeakMap());
      for (const d of this.e.welt.dinge) {
        if (!d.istFigur || !d.sichtbar || d.x < s.x0 - 1 || d.x > s.x1 + 1 || d.y < s.y0 - 1 || d.y > s.y1 + 2) continue;
        let a = alt.get(d); if (!a) { a = { x: d.x, y: d.y, weg: 0, seite: 1, atem: Math.random() * 3 }; alt.set(d, a); }
        const dx = d.x - a.x, dy = d.y - a.y, l = Math.hypot(dx, dy); a.x = d.x; a.y = d.y;
        if (b2 > 0.3 && l > 0 && l < 1 && draussen(this.e, d.x, d.y)) { a.weg += l; if (a.weg > 0.32) { a.weg = 0; a.seite = -a.seite; pt.stoss('spur', d.x - dy / l * 0.07 * a.seite, d.y + dx / l * 0.07 * a.seite - 0.02, 1); } }
        if (kalt && (a.atem -= dt) < 0) { a.atem = 2.2 + Math.random() * 1.6; if (draussen(this.e, d.x, d.y)) pt.stoss('atem', d.x + 0.12, d.y - 1.25 * (d.aus ? d.aus.groesse || 1 : 1), 1); }
      }
    }
    // Regenspritzer auf freien Flächen draußen (nur im Bild und nur, wenn man nah genug dran ist)
    if (regen < 0.05) return;
    const s = k.sicht(), n = Math.min(40, regen * 70 * dt * (s.x1 - s.x0) * (s.y1 - s.y0) / 150), p = this.e.partikel;
    for (let i = 0; i < n; i++) { const x = s.x0 + Math.random() * (s.x1 - s.x0), y = s.y0 + Math.random() * (s.y1 - s.y0); if (draussen(this.e, x, y)) p.stoss('spritzer', x, y, 1); }
  }
  // Pfützen nach dem Regen: an festen Stellen auf Straße, Gehweg und Wegen, wachsen mit der Nässe und trocknen wieder ein
  maleBoden(m, sicht) {
    const e = this.e, n = e.boden.naesse; if (n < 0.3 || e.kamera.zoom < 12) return;
    const g = Math.min(1, (n - 0.3) / 0.45), p = this.platz, o = this._o || (this._o = { ebene: EBENE.boden, sx: 1, sy: 1, alpha: 0.9 });
    for (let y = Math.floor(sicht.y0) - 1; y <= sicht.y1 + 1; y++) for (let x = Math.floor(sicht.x0) - 1; x <= sicht.x1 + 1; x++) {
      if (gitterwert(x, y, 71) > 0.09 || e.waende.typ(x, y)) continue;
      const d = BELAEGE[e.boden.belag(x, y).split(':')[0]]; if (!d || !d.schnee || d.natur) continue;
      const r = gitterwert(x, y, 72), w = (0.55 + r * 0.6) * g;
      p.x = x + 0.25 + gitterwert(x, y, 73) * 0.5; p.y = y + 0.3 + gitterwert(x, y, 74) * 0.45; m.fuer(p);
      o.sx = w * (gitterwert(x, y, 75) < 0.5 ? 1 : -1); o.sy = w; m.bild('sys/pfuetze', 0, 0, o);
    }
  }
  male(z, dt) {
    this.staerke = naehern(this.staerke, this.ziel, 1.5, dt); if (this.staerke < 0.01 || !this.art) return;
    const k = this.e.kamera, B = k.b, H = k.h, n = Math.floor(N * this.staerke), regen = this.art === 'regen', schnee = this.art === 'schnee', t = this.e.zeit, s = Math.max(1, this.e.dpr);
    const p = this.e.bilder.hole('sys/punkt'); z.mischung('normal');
    for (let i = 0; i < n; i++) {
      this.y[i] += dt * this.v[i] * (regen ? 1.9 : schnee ? 0.16 : 0.12); this.x[i] += dt * (regen ? -0.25 : Math.sin(t * 0.8 + i) * 0.03 + 0.02);
      if (this.y[i] > 1.05) { this.y[i] = -0.05; this.x[i] = Math.random() * 1.3; } if (this.x[i] < -0.05) this.x[i] += 1.3;
      const x = this.x[i] * B, y = this.y[i] * H, g = this.g[i] * s;
      if (regen) { const l = 16 * g; z.viereck(z.weiss, 0, 0, 1, 1, x, y, x + 1.4 * s, y, x + 1.4 * s - l * 0.13, y + l, x - l * 0.13, y + l, packe(0.8, 0.88, 1, 0.34)); }
      else { const r = (schnee ? 3.2 : 4.5) * g; z.rechteck(p.bild, p.u0, p.v0, p.u1, p.v1, x - r, y - r * (schnee ? 1 : 0.6), r * 2, r * 2 * (schnee ? 1 : 0.6), schnee ? packe(1, 1, 1, 0.85) : packe(0.85, 0.6 + (i % 3) * 0.1, 0.25, 0.9)); }
    }
  }
}
// Liegt hier freier Boden unter offenem Himmel? (draußen und keine Wand)
function draussen(e, x, y) { const kx = Math.floor(x), ky = Math.floor(y); if (e.waende.typ(kx, ky)) return false; const n = e.boden.belag(kx, ky), d = BELAEGE[n.split(':')[0]]; return !!(d && d.schnee); }
