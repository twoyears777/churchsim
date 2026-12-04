// Teilchen: Dampf, Staub, Noten, Herzen, Funkeln … Kleine Bildchen, die kurz leben, sich bewegen und verblassen.
// Eine Teilchen-Art ist nur eine Beschreibung (siehe ARTEN unten); neue Arten kommen als weiterer Eintrag dazu.
import { zufall, klemme } from './basis.js';
import { EBENE } from './welt.js';
import { STIL } from './stift.js';

// Beschreibung einer Art:
//   bilder: Liste von Zeichen-Anleitungen (eine wird je Teilchen gewählt)
//   leben: [min, max] Sekunden          vx, vy: [min, max] Startgeschwindigkeit in Kästchen/Sekunde (y negativ = nach oben)
//   schwere: Beschleunigung nach unten  bremse: wie schnell es langsamer wird
//   groesse: [Anfang, Ende]             dreh: [min, max] Drehung pro Sekunde     schaukel: seitliches Pendeln
//   toene: Farben zum Einfärben         oben: true = über allem und unbeeinflusst vom Licht (Zeichen), sonst Teil der Welt
//   boden: true = liegt flach auf dem Boden (unter Figuren und Dingen), z. B. Regenringe
export const ARTEN = {
  dampf: { bilder: [s => s.bausch([[0, 0, 9], [8, -4, 7], [-7, -3, 6]]).male('#ffffff', { linie: false, volumen: 0 })], leben: [1.0, 1.7], vx: [-0.06, 0.06], vy: [-0.42, -0.28], groesse: [0.5, 1.5], schaukel: 0.06, deck: 0.5 },
  rauch: { bilder: [s => s.bausch([[0, 0, 11], [9, -5, 8], [-8, -4, 8], [2, -10, 7]]).male('#9a948c', { linie: false, volumen: 0 })], leben: [2.2, 3.4], vx: [0.05, 0.16], vy: [-0.36, -0.24], groesse: [0.6, 2.2], schaukel: 0.05, deck: 0.45 },
  staub: { bilder: [s => s.bausch([[0, 0, 8], [7, -2, 6], [-6, -1, 6]]).male('#d9c8a4', { linie: false, volumen: 0 })], leben: [0.35, 0.7], vx: [-0.5, 0.5], vy: [-0.25, -0.05], bremse: 3.5, groesse: [0.6, 1.5], deck: 0.7 },
  noten: {
    bilder: [s => note(s, false), s => note(s, true)], leben: [1.3, 2.0], vx: [-0.18, 0.18], vy: [-0.6, -0.4], groesse: [0.7, 1.1], schaukel: 0.14, dreh: [-0.4, 0.4],
    toene: ['#e9636a', '#5a8fc4', '#e0a020', '#7a5aa6', '#5fa35a'], oben: true
  },
  herz: { bilder: [s => { s.pfad(p => { p.moveTo(0, 8); p.bezierCurveTo(-18, -4, -8, -17, 0, -6); p.bezierCurveTo(8, -17, 18, -4, 0, 8); p.closePath(); }, [-14, -14, 14, 8]).male('#e9636a', { breite: 3 }); s.glanz(-5, -6, 6, 3, -0.6, 0.7); }], leben: [1.0, 1.4], vx: [-0.05, 0.05], vy: [-0.5, -0.35], groesse: [0.3, 1.0], schaukel: 0.05, oben: true, plopp: true },
  wolke: { bilder: [s => { s.bausch([[0, 0, 9], [10, 1, 7], [-9, 2, 7], [3, -6, 7]]).male('#8b8f98', { breite: 3 }); }], leben: [1.0, 1.4], vx: [-0.03, 0.03], vy: [-0.3, -0.2], groesse: [0.4, 1.0], oben: true, plopp: true },
  funkeln: { bilder: [s => { s.pfad(p => { p.moveTo(0, -12); p.quadraticCurveTo(1.5, -1.5, 12, 0); p.quadraticCurveTo(1.5, 1.5, 0, 12); p.quadraticCurveTo(-1.5, 1.5, -12, 0); p.quadraticCurveTo(-1.5, -1.5, 0, -12); }, [-12, -12, 12, 12]).male('#fff3b0', { linie: false, volumen: 0 }); }], leben: [0.45, 0.9], vx: [-0.35, 0.35], vy: [-0.55, 0.05], bremse: 2, groesse: [1.0, 0.1], dreh: [-3, 3], oben: true, leucht: true },
  muenze: { bilder: [s => { s.kreis(0, 0, 8).male('#f2c14e', { breite: 3 }); s.kreis(0, 0, 4.5).ritze('#b98a2c', 2, 0.9); }], leben: [0.7, 1.0], vx: [-0.5, 0.5], vy: [-1.9, -1.3], schwere: 3.6, groesse: [1, 1], oben: true },
  zzz: { bilder: [s => s.text('z', 0, 0, 22, STIL.linie, { rand: STIL.papier })], leben: [1.6, 2.0], vx: [0.1, 0.16], vy: [-0.32, -0.26], groesse: [0.5, 1.4], schaukel: 0.08, oben: true },
  blatt: { bilder: [s => { s.ellipse(0, 0, 7, 3.5).male('#8fba5c', { breite: 2.5 }); }, s => { s.ellipse(0, 0, 7, 3.5).male('#d9a441', { breite: 2.5 }); }], leben: [2.5, 4], vx: [0.15, 0.5], vy: [0.1, 0.3], groesse: [1, 1], schaukel: 0.25, dreh: [-2, 2] },
  // Herbstlaub, das vom Baum segelt, und Blütenblätter im Frühling
  laub: { bilder: [s => { s.ellipse(0, 0, 7, 3.5).male('#d98a32', { breite: 2.5 }); }, s => { s.ellipse(0, 0, 7, 3.5).male('#c8623a', { breite: 2.5 }); }, s => { s.ellipse(0, 0, 7, 3.5).male('#e0b03a', { breite: 2.5 }); }], leben: [3, 4.5], vx: [0.15, 0.5], vy: [0.12, 0.3], groesse: [1, 1], schaukel: 0.3, dreh: [-2.5, 2.5] },
  bluete: { bilder: [s => { s.ellipse(0, 0, 4.5, 3).male('#fbd3df', { breite: 1.8 }); }, s => { s.ellipse(0, 0, 4.5, 3).male('#ffffff', { breite: 1.8 }); }], leben: [3, 4.5], vx: [0.1, 0.4], vy: [0.08, 0.2], groesse: [1, 1], schaukel: 0.3, dreh: [-2, 2] },
  tropfen: { bilder: [s => { s.pfad(p => { p.moveTo(0, -8); p.quadraticCurveTo(7, 3, 0, 6); p.quadraticCurveTo(-7, 3, 0, -8); }, [-6, -8, 6, 6]).male('#8fd0ea', { breite: 2.5 }); }], leben: [0.4, 0.6], vx: [-0.3, 0.3], vy: [-0.9, -0.5], schwere: 3.5, groesse: [0.8, 0.5] },
  // Regentropfen, der auf dem Boden aufschlägt: ein flacher Ring, der sich ausbreitet
  spritzer: { bilder: [s => { s.ellipse(0, 0, 12, 5).ritze('#e6f3fa', 2.2, 0.8); }], leben: [0.35, 0.55], vx: [0, 0], vy: [0, 0], groesse: [0.25, 1.1], boden: true, deck: 0.7 },
  // Fußabdruck im Schnee: bleibt eine Weile liegen und verblasst
  spur: { bilder: [s => { s.ellipse(0, 0, 4.5, 2.6).male('#9fb3c8', { linie: false, volumen: 0 }); }], leben: [6, 8], vx: [0, 0], vy: [0, 0], groesse: [1, 1], boden: true, deck: 0.55 },
  // Atemwölkchen an kalten Tagen
  atem: { bilder: [s => s.bausch([[0, 0, 6], [5, -2, 4.5], [-4, -1, 4]]).male('#ffffff', { linie: false, volumen: 0 })], leben: [0.7, 1.0], vx: [0.05, 0.15], vy: [-0.12, -0.06], groesse: [0.25, 0.7], deck: 0.55 },
  // Glühwürmchen in warmen Nächten: ein grünlich-gelbes Pünktchen, das langsam umherschwebt und verglimmt
  gluehwurm: { bilder: [s => { const c = s.c, g = c.createRadialGradient(0, 0, 0, 0, 0, 14); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 14, 0, 6.2832); c.fill(); }], leben: [2.2, 3.8], vx: [-0.18, 0.18], vy: [-0.12, 0.05], groesse: [0.7, 0.5], schaukel: 0.18, toene: ['#eaff8f', '#d8f07a', '#fff2a0'], leucht: true },
  schall: { bilder: [s => { s.pfad(p => { p.arc(0, 0, 14, -0.6, 0.6); }, [0, -10, 14, 10]).ritze(STIL.linie, 3.5, 0.75); }], leben: [0.5, 0.7], vx: [0.5, 0.5], vy: [0, 0], groesse: [0.7, 1.8], oben: false }
};
function note(s, doppelt) {
  const f = '#ffffff';
  if (doppelt) { s.rund(-9, -16, 4, 22, 1).rund(7, -19, 4, 22, 1).vieleck([[-9, -16], [11, -19], [11, -13], [-9, -10]]).ellipse(-12, 7, 7, 5, -0.4).ellipse(4, 4, 7, 5, -0.4).male(f, { breite: 3, volumen: 0 }); }
  else { s.rund(3, -18, 4, 24, 1).ellipse(-1, 7, 7.5, 5.5, -0.4).pfad(p => { p.moveTo(7, -18); p.quadraticCurveTo(16, -12, 13, -2); p.quadraticCurveTo(13, -9, 7, -11); p.closePath(); }).male(f, { breite: 3, volumen: 0 }); }
}

const MAX = 4096;
const SCHWEBE = { groesse: [1, 1], bremse: 1.2, oben: true, plopp: true };
export class Partikel {
  constructor(engine) {
    this.e = engine; this.arten = { ...ARTEN }; this.n = 0; this.z = zufall(4711);
    this.x = new Float32Array(MAX); this.y = new Float32Array(MAX); this.vx = new Float32Array(MAX); this.vy = new Float32Array(MAX);
    this.t = new Float32Array(MAX); this.leben = new Float32Array(MAX); this.w = new Float32Array(MAX); this.dw = new Float32Array(MAX); this.ph = new Float32Array(MAX);
    this.art = new Array(MAX); this.bild = new Array(MAX); this.ton = new Array(MAX); this.skala = new Float32Array(MAX);
    this.platz = { x: 0, y: 0, tiefe: 0, eff: null, spiegel: false, art: null };
  }
  _schluessel(name, i) { const k = 'p/' + name + '/' + i; if (!this.e.bilder.hat(k)) this.e.bilder.definiere(k, this.arten[name].bilder[i], { feld: [-40, -40, 40, 40] }); return k; }
  // Sofort "anzahl" Teilchen an einer Stelle (Kästchen) ausstoßen. opt: streuung (Kästchen), skala, ton, vx, vy (zusätzlich)
  stoss(name, x, y, anzahl = 1, opt = {}) {
    const a = this.arten[name]; if (!a) throw new Error('Unbekannte Teilchen-Art: ' + name); const z = this.z;
    for (let k = 0; k < anzahl && this.n < MAX; k++) {
      const i = this.n++, st = opt.streuung || 0;
      this.x[i] = x + (z() - 0.5) * st; this.y[i] = y + (z() - 0.5) * st * 0.6;
      this.vx[i] = z.zwischen(a.vx[0], a.vx[1]) + (opt.vx || 0); this.vy[i] = z.zwischen(a.vy[0], a.vy[1]) + (opt.vy || 0);
      this.t[i] = 0; this.leben[i] = z.zwischen(a.leben[0], a.leben[1]); this.w[i] = a.dreh ? z.zwischen(-0.3, 0.3) : 0; this.dw[i] = a.dreh ? z.zwischen(a.dreh[0], a.dreh[1]) : 0; this.ph[i] = z() * 6.28;
      this.art[i] = a; this.bild[i] = this._schluessel(name, Math.floor(z() * a.bilder.length)); this.ton[i] = opt.ton || (a.toene ? z.wahl(a.toene) : null); this.skala[i] = opt.skala || 1;
    }
  }
  // Aufsteigender Text, z. B. "+5 €" über einem Kopf: e.partikel.text('+5 €', x, y, '#3f8f4a')
  text(t, x, y, farbe = '#3f8f4a', groesse = 20) {
    if (this.n >= MAX) return; const k = 'ptext/' + groesse + farbe + '/' + t; if (!this.e.bilder.hat(k)) this.e.bilder.definiere(k, s => s.text(t, 0, 0, groesse, farbe, { rand: STIL.papier }), { feld: [-300, -40, 300, 40] });
    const i = this.n++; this.x[i] = x; this.y[i] = y; this.vx[i] = 0; this.vy[i] = -0.55; this.t[i] = 0; this.leben[i] = 1.5; this.w[i] = 0; this.dw[i] = 0; this.ph[i] = 0; this.art[i] = SCHWEBE; this.bild[i] = k; this.ton[i] = null; this.skala[i] = 1;
  }
  // Dauerhaft ausstoßen (aus aufbau heraus, jedes Bild aufgerufen): rate = Stück pro Sekunde
  spende(ding, name, x, y, rate, opt) {
    const sp = ding._spender || (ding._spender = {}); const jetzt = this.e.zeit, s = sp[name] || (sp[name] = { rest: this.z(), zuletzt: jetzt });
    const dt = Math.min(0.1, jetzt - s.zuletzt); s.zuletzt = jetzt; s.rest += rate * dt;
    while (s.rest >= 1) { s.rest -= 1; this.stoss(name, x, y, 1, opt); }
  }
  schritt(dt) {
    let j = 0;
    for (let i = 0; i < this.n; i++) {
      const t = this.t[i] + dt; if (t >= this.leben[i]) continue;
      const a = this.art[i]; let vx = this.vx[i], vy = this.vy[i];
      if (a.schwere) vy += a.schwere * dt; if (a.bremse) { const f = Math.exp(-a.bremse * dt); vx *= f; vy *= f; }
      this.x[j] = this.x[i] + vx * dt; this.y[j] = this.y[i] + vy * dt; this.vx[j] = vx; this.vy[j] = vy; this.t[j] = t; this.leben[j] = this.leben[i];
      this.w[j] = this.w[i] + this.dw[i] * dt; this.dw[j] = this.dw[i]; this.ph[j] = this.ph[i]; this.art[j] = a; this.bild[j] = this.bild[i]; this.ton[j] = this.ton[i]; this.skala[j] = this.skala[i]; j++;
    }
    this.n = j;
  }
  male(m, sicht) {
    const p = this.platz, o = this._o || (this._o = {});
    for (let i = 0; i < this.n; i++) {
      const x = this.x[i], y = this.y[i]; if (x < sicht.x0 - 1 || x > sicht.x1 + 1 || y < sicht.y0 - 1 || y > sicht.y1 + 1) continue;
      const a = this.art[i], u = this.t[i] / this.leben[i];
      let g = (a.groesse[0] + (a.groesse[1] - a.groesse[0]) * u) * this.skala[i]; if (a.plopp && u < 0.15) g *= 1.25;
      const ein = klemme(u * 8, 0, 1), aus = klemme((1 - u) * 3.5, 0, 1);
      p.x = x + (a.schaukel ? Math.sin(this.ph[i] + this.t[i] * 4) * a.schaukel : 0); p.y = y; m.fuer(p);
      o.sx = g; o.sy = g; o.dreh = this.w[i]; o.alpha = ein * aus * (a.deck ?? 1); o.ton = this.ton[i] || undefined;
      o.ebene = a.leucht ? EBENE.leucht : a.oben ? EBENE.oben : a.boden ? EBENE.boden : EBENE.objekt; o.tiefe = a.oben || a.boden ? 0 : 0.6;
      m.bild(this.bild[i], 0, 0, o);
    }
  }
}
