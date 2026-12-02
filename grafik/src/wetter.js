// Wetter: Regen, Schnee oder fallende Blätter über dem ganzen Bild. Nur fürs Auge.
// engine.wetter.setze('regen', 0.7)  ·  engine.wetter.setze(null) schaltet ab. Stärke 0–1, wird weich ein- und ausgeblendet.
import { packe } from './gl.js';
import { naehern } from './basis.js';
const N = 500;
export class Wetter {
  constructor(engine) { this.e = engine; this.art = null; this.ziel = 0; this.staerke = 0; this.x = new Float32Array(N); this.y = new Float32Array(N); this.v = new Float32Array(N); this.g = new Float32Array(N); for (let i = 0; i < N; i++) { this.x[i] = Math.random(); this.y[i] = Math.random(); this.v[i] = 0.6 + Math.random() * 0.8; this.g[i] = 0.5 + Math.random(); } }
  setze(art, staerke = 0.6) { if (art) this.art = art; this.ziel = art ? staerke : 0; }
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
