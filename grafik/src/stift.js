// Der Stift: das Zeichenwerkzeug, mit dem ALLE Grafiken gemalt werden.
// Er sorgt dafür, dass alles wie aus einer Hand aussieht: gleiche Umrisslinie, gleiche Schattierung, gleiche Materialien.
// Wer den Stil ändern will (z. B. Umrissfarbe), ändert nur STIL – alle Grafiken ziehen mit.
//
// Maßeinheit: "Punkte". 100 Punkte = 1 Kästchen. (0,0) ist der Standpunkt des Objekts (unten Mitte), y nach oben ist negativ.
import { zufall, streuwert, dunkler, heller, durchsichtig, mische } from './basis.js';

export const STIL = {
  linie: '#4a3426',        // dunkelbraune Umrisslinie
  breite: 4.5,             // Dicke der Umrisslinie in Punkten
  fein: 2.4,               // Dicke feiner Innenlinien
  volumen: 0.16,           // wie stark Formen von oben links hell und unten rechts dunkel werden
  papier: '#fffaf0'        // "Weiß" im Spiel: ein warmes Creme
};

export class Stift {
  constructor(ctx) { this.c = ctx; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; this._neu(); }
  _neu() { this.p = new Path2D(); this.x0 = 1e9; this.y0 = 1e9; this.x1 = -1e9; this.y1 = -1e9; return this; }
  _box(x0, y0, x1, y1) { if (x0 < this.x0) this.x0 = x0; if (y0 < this.y0) this.y0 = y0; if (x1 > this.x1) this.x1 = x1; if (y1 > this.y1) this.y1 = y1; }

  // ---------- Formen (können hintereinander gesetzt werden und verschmelzen dann zu einer Form) ----------
  rund(x, y, b, h, r = 8) { this.p.roundRect(x, y, b, h, r); this._box(x, y, x + b, y + h); return this; }
  kreis(x, y, r) { this.p.moveTo(x + r, y); this.p.arc(x, y, r, 0, 6.2832); this._box(x - r, y - r, x + r, y + r); return this; }
  ellipse(x, y, a, b, dreh = 0) { this.p.moveTo(x + a * Math.cos(dreh), y + a * Math.sin(dreh)); this.p.ellipse(x, y, a, b, dreh, 0, 6.2832); const m = Math.max(a, b); this._box(x - m, y - m, x + m, y + m); return this; }
  // Vieleck mit abgerundeten Ecken: punkte = [[x,y],...]
  vieleck(punkte, r = 0) {
    const n = punkte.length, p = this.p;
    for (const [x, y] of punkte) this._box(x, y, x, y);
    if (!r) { p.moveTo(punkte[0][0], punkte[0][1]); for (let i = 1; i < n; i++) p.lineTo(punkte[i][0], punkte[i][1]); p.closePath(); return this; }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = m(punkte[n - 1], punkte[0]); p.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const a = punkte[i], b = punkte[(i + 1) % n], z = m(a, b); p.arcTo(a[0], a[1], z[0], z[1], r); p.lineTo(z[0], z[1]); }
    p.closePath(); return this;
  }
  // Längliche Form mit runden Enden zwischen zwei Punkten (Arme, Beine, Rohre)
  kapsel(xa, ya, xb, yb, breite) {
    const w = Math.atan2(yb - ya, xb - xa), r = breite / 2, p = this.p;
    p.moveTo(xa + Math.cos(w + 1.5708) * r, ya + Math.sin(w + 1.5708) * r);
    p.arc(xa, ya, r, w + 1.5708, w + 4.7124); p.arc(xb, yb, r, w - 1.5708, w + 1.5708); p.closePath();
    this._box(Math.min(xa, xb) - r, Math.min(ya, yb) - r, Math.max(xa, xb) + r, Math.max(ya, yb) + r); return this;
  }
  // Unregelmäßiger runder Klecks (Büsche, Pfützen, Steine). beulen = wie viele Ausbuchtungen, staerke = wie unruhig.
  klecks(x, y, rx, ry = rx, { saat = 1, beulen = 7, staerke = 0.14 } = {}) {
    const z = zufall(saat), pkt = [];
    for (let i = 0; i < beulen; i++) { const w = i / beulen * 6.2832 + z() * 0.3, f = 1 + (z() - 0.5) * 2 * staerke; pkt.push([x + Math.cos(w) * rx * f, y + Math.sin(w) * ry * f]); }
    const p = this.p, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pkt[beulen - 1], pkt[0]);
    p.moveTo(s[0], s[1]);
    for (let i = 0; i < beulen; i++) { const a = pkt[i], e = m(a, pkt[(i + 1) % beulen]); p.quadraticCurveTo(a[0], a[1], e[0], e[1]); }
    p.closePath(); this._box(x - rx * 1.3, y - ry * 1.3, x + rx * 1.3, y + ry * 1.3); return this;
  }
  // Bauschige Form aus mehreren Kreisen (Baumkronen, Wolken, Dampf): kreise = [[x,y,r],...]
  bausch(kreise) { for (const [x, y, r] of kreise) this.kreis(x, y, r); return this; }
  // Freie Form: fn bekommt den Pfad; kasten = [x0,y0,x1,y1] ungefähr, für die Schattierung
  pfad(fn, kasten) { fn(this.p); if (kasten) this._box(...kasten); return this; }

  // ---------- Ausmalen ----------
  // Malt die gesammelte Form aus. opt:
  //   linie: false = ohne Umriss, oder eine Farbe       breite: Dicke des Umrisses
  //   volumen: 0 = flach, sonst Stärke der Schattierung  material: 'holz' | 'stoff' | 'metall' | 'stein' | 'glas' | 'laub' | 'putz'
  //   innen: s => { ... } weitere Zeichnungen, die an der Form abgeschnitten werden (Muster, Flecken)
  male(farbe, opt = {}) {
    const c = this.c, p = this.p, lw = opt.breite ?? STIL.breite;
    if (opt.linie !== false) { c.strokeStyle = opt.linie || STIL.linie; c.lineWidth = lw * 2; c.stroke(p); }   // Umriss liegt außen um die Form
    c.fillStyle = farbe; c.fill(p);
    const vol = opt.volumen ?? STIL.volumen;
    if (vol || opt.material || opt.innen) {
      c.save(); c.clip(p);
      if (opt.material) MATERIAL[opt.material](c, this, farbe, opt.saat ?? 1);
      if (vol && this.x1 > this.x0) {
        const g = c.createLinearGradient(this.x0, this.y0, this.x1, this.y1);
        g.addColorStop(0, `rgba(255,250,235,${vol})`); g.addColorStop(0.45, 'rgba(255,250,235,0)'); g.addColorStop(0.55, 'rgba(58,36,22,0)'); g.addColorStop(1, `rgba(58,36,22,${vol * 1.25})`);
        c.fillStyle = g; c.fillRect(this.x0 - 2, this.y0 - 2, this.x1 - this.x0 + 4, this.y1 - this.y0 + 4);
      }
      if (opt.innen) { const kasten = [this.x0, this.y0, this.x1, this.y1]; opt.innen(new Stift(c), kasten); }
      c.restore();
    }
    return this._neu();
  }
  // Nur als Linie ziehen (Kabel, Stangen): mit dunklem Rand außen herum
  ziehe(farbe, breite = 6, opt = {}) {
    const c = this.c;
    if (opt.linie !== false) { c.strokeStyle = opt.linie || STIL.linie; c.lineWidth = breite + STIL.breite * 1.6; c.stroke(this.p); }
    c.strokeStyle = farbe; c.lineWidth = breite; c.stroke(this.p);
    return this._neu();
  }
  // Feine Innenlinie ohne Rand (Fugen, Falten, Maserung)
  ritze(farbe = STIL.linie, breite = STIL.fein, alpha = 0.55) { const c = this.c; c.globalAlpha = alpha; c.strokeStyle = farbe; c.lineWidth = breite; c.stroke(this.p); c.globalAlpha = 1; return this._neu(); }
  // Linienzug vorbereiten: punkte = [[x,y],...]; weich = als Kurve durch die Punkte
  zug(punkte, weich = false) {
    const p = this.p; p.moveTo(punkte[0][0], punkte[0][1]);
    if (!weich) for (let i = 1; i < punkte.length; i++) p.lineTo(punkte[i][0], punkte[i][1]);
    else { for (let i = 1; i < punkte.length - 1; i++) { const a = punkte[i], b = punkte[i + 1]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } const l = punkte[punkte.length - 1]; p.lineTo(l[0], l[1]); }
    for (const [x, y] of punkte) this._box(x, y, x, y); return this;
  }

  // ---------- Kleinigkeiten ----------
  glanz(x, y, b, h = b * 0.35, dreh = -0.5, alpha = 0.55) { const c = this.c; c.save(); c.translate(x, y); c.rotate(dreh); c.fillStyle = `rgba(255,255,255,${alpha})`; c.beginPath(); c.roundRect(-b / 2, -h / 2, b, h, h / 2); c.fill(); c.restore(); return this; }
  punkt(x, y, r, farbe) { const c = this.c; c.fillStyle = farbe; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); return this; }
  text(t, x, y, groesse = 14, farbe = STIL.linie, opt = {}) {
    const c = this.c; c.save(); c.translate(x, y); if (opt.dreh) c.rotate(opt.dreh);
    c.font = `${opt.fett ?? 700} ${groesse}px ${opt.schrift || '"Trebuchet MS", system-ui, sans-serif'}`; c.textAlign = opt.buendig || 'center'; c.textBaseline = 'middle';
    if (opt.rand) { c.strokeStyle = opt.rand; c.lineWidth = groesse * 0.28; c.strokeText(t, 0, 0); }
    c.fillStyle = farbe; c.fillText(t, 0, 0); c.restore(); return this;
  }
  // Weicher Lichtschein (für gemalte Lichter direkt in einer Grafik; echtes Licht macht die Engine)
  schein(x, y, r, farbe = '#ffe9a8', alpha = 0.6) { const c = this.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, durchsichtig(farbe, alpha)); g.addColorStop(1, durchsichtig(farbe, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); return this; }
  // Gedreht/verschoben weiterzeichnen
  in(x, y, dreh, fn, sx = 1, sy = sx) { const c = this.c; c.save(); c.translate(x, y); if (dreh) c.rotate(dreh); if (sx !== 1 || sy !== 1) c.scale(sx, sy); fn(this); c.restore(); return this; }
}

// ---------- Materialien: Muster, die in eine Form hineingemalt werden ----------
// Jede Funktion bekommt die Zeichenfläche, den Stift (für den Kasten der Form), die Grundfarbe und eine Saat.
export const MATERIAL = {
  holz(c, s, farbe, saat) {
    const z = zufall(saat * 7919 + streuwert(farbe)), h = s.y1 - s.y0, b = s.x1 - s.x0, quer = h > b * 1.4;
    c.strokeStyle = durchsichtig(dunkler(farbe, 0.45), 0.32); c.lineWidth = 1.6;
    const n = Math.max(2, Math.round((quer ? b : h) / 9));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5 + (z() - 0.5) * 0.5) / n; c.beginPath();
      if (quer) { const x = s.x0 + t * b; c.moveTo(x, s.y0); c.bezierCurveTo(x + z.zwischen(-4, 4), s.y0 + h * 0.3, x + z.zwischen(-4, 4), s.y0 + h * 0.7, x + z.zwischen(-2, 2), s.y1); }
      else { const y = s.y0 + t * h; c.moveTo(s.x0, y); c.bezierCurveTo(s.x0 + b * 0.3, y + z.zwischen(-4, 4), s.x0 + b * 0.7, y + z.zwischen(-4, 4), s.x1, y + z.zwischen(-2, 2)); }
      c.stroke();
    }
    if (b * h > 1800 && z.chance(0.7)) { const x = s.x0 + z.zwischen(0.2, 0.8) * b, y = s.y0 + z.zwischen(0.2, 0.8) * h; c.beginPath(); c.ellipse(x, y, 5, 2.6, quer ? 1.57 : 0, 0, 6.2832); c.stroke(); }
  },
  stoff(c, s, farbe) {
    c.strokeStyle = durchsichtig(heller(farbe, 0.6), 0.22); c.lineWidth = 1.2;
    for (let x = s.x0 - (s.y1 - s.y0); x < s.x1; x += 7) { c.beginPath(); c.moveTo(x, s.y0); c.lineTo(x + (s.y1 - s.y0), s.y1); c.stroke(); }
    c.strokeStyle = durchsichtig(dunkler(farbe, 0.5), 0.14);
    for (let x = s.x0; x < s.x1 + (s.y1 - s.y0); x += 7) { c.beginPath(); c.moveTo(x, s.y0); c.lineTo(x - (s.y1 - s.y0), s.y1); c.stroke(); }
  },
  metall(c, s, farbe) {
    const b = s.x1 - s.x0, h = s.y1 - s.y0;
    for (const [t, br, a] of [[0.22, 0.10, 0.5], [0.36, 0.04, 0.35], [0.7, 0.07, 0.22]]) {
      c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); const x = s.x0 + t * b;
      c.moveTo(x, s.y0); c.lineTo(x + br * b + 3, s.y0); c.lineTo(x + br * b + 3 - h * 0.35, s.y1); c.lineTo(x - h * 0.35, s.y1); c.fill();
    }
  },
  stein(c, s, farbe, saat) {
    const z = zufall(saat * 31 + 5), n = Math.round((s.x1 - s.x0) * (s.y1 - s.y0) / 140);
    for (let i = 0; i < n; i++) { c.fillStyle = durchsichtig(z.chance(0.5) ? dunkler(farbe, 0.5) : heller(farbe, 0.6), 0.3); c.beginPath(); c.arc(z.zwischen(s.x0, s.x1), z.zwischen(s.y0, s.y1), z.zwischen(0.8, 2.2), 0, 6.2832); c.fill(); }
  },
  putz(c, s, farbe, saat) {
    const z = zufall(saat * 17 + 3), n = Math.round((s.x1 - s.x0) * (s.y1 - s.y0) / 260);
    for (let i = 0; i < n; i++) { c.fillStyle = durchsichtig(dunkler(farbe, 0.5), 0.12); c.beginPath(); c.arc(z.zwischen(s.x0, s.x1), z.zwischen(s.y0, s.y1), z.zwischen(0.8, 1.8), 0, 6.2832); c.fill(); }
  },
  glas(c, s) {
    const b = s.x1 - s.x0, h = s.y1 - s.y0; c.fillStyle = 'rgba(255,255,255,0.55)';
    for (const [t, br] of [[0.18, 0.12], [0.38, 0.05]]) { const x = s.x0 + t * b; c.beginPath(); c.moveTo(x + h * 0.4, s.y0); c.lineTo(x + h * 0.4 + br * b + 2, s.y0); c.lineTo(x + br * b + 2, s.y1); c.lineTo(x, s.y1); c.fill(); }
  },
  laub(c, s, farbe, saat) {
    const z = zufall(saat * 101 + 9), n = Math.round((s.x1 - s.x0) * (s.y1 - s.y0) / 420);
    for (let i = 0; i < n; i++) {
      const x = z.zwischen(s.x0, s.x1), y = z.zwischen(s.y0, s.y1), hell = y < (s.y0 + s.y1) / 2 + z.zwischen(-10, 10);
      c.fillStyle = durchsichtig(hell ? heller(mische(farbe, '#d8f08a', 0.4), 0.15) : dunkler(farbe, 0.3), hell ? 0.5 : 0.35);
      c.beginPath(); c.ellipse(x, y, z.zwischen(3, 6.5), z.zwischen(2, 4), z() * 3.1, 0, 6.2832); c.fill();
    }
  }
};
