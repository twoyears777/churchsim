// Der Boden: ein Raster aus Belägen (Holzdielen, Fliesen, Wiese, Kies …). Gemalt wird in Stücken von 8 × 8 Kästchen,
// die einmal gerastert und dann als fertiges Bild wiederverwendet werden. Ändert sich ein Kästchen, wird nur sein Stück neu gemalt.
// Ein Belag ist eine Mal-Anleitung in BELAEGE – weiterer Belag = weiterer Eintrag.
import { gitterwert, dunkler, heller, durchsichtig, mische, rgb } from './basis.js';
import { packe } from './gl.js';

const STUECK = 8, MAX_PX = 128;
// Die Wetter-Maske hat zwei Hälften übereinander; beim Auslesen einen halben Pixel Abstand zur Mitte halten, sonst mischt die Grafikkarte sie an der Kante
const HALB = 0.5, RAND_V = 0.5 / (STUECK * 16 * 2);

// Eine Mal-Anleitung bekommt: c (Zeichenfläche, 1 Einheit = 1 Kästchen), den Bereich x0,y0,x1,y1 und ggf. eine Farbe.
// Wichtig: Muster hängen nur von den Welt-Koordinaten ab (gitterwert), damit sie über Stück-Grenzen hinweg passen.
// Reihenfolge beim Malen: zuerst Natur (natur: Wiese), dann weiche Beläge (weich: runde Ecken, lebendiger Rand, z. B. Kies),
// zuletzt feste Beläge (Pflaster, Asphalt, Fußböden). Innerhalb einer Gruppe malen höhere Ränge (rang) über niedrigere.
// Weiche Beläge runden sich nur zur Natur hin ab; an festen Belägen enden sie mit gerader Kante (sauberer Übergang).
// schnee: 0–1, wie viel Schnee liegen bleibt bzw. wie nass der Belag bei Regen wirkt (fehlt = drinnen, bleibt trocken).
// bordstein: Liste von Belägen, zu denen hin eine Bordsteinkante gemalt wird.  kante: erhöhter Belag mit Vorderkante.
export const BELAEGE = {
  holzdielen: { farbe: '#d9a66b', male(c, x0, y0, x1, y1, f = '#d9a66b') {
    const toene = [f, dunkler(f, 0.06), heller(f, 0.07), dunkler(f, 0.12)];
    for (let r = Math.floor(y0 * 2); r < y1 * 2; r++) {
      let x = Math.floor(x0 / 4) * 4 - gitterwert(r, 7) * 3; let i = 0;
      while (x < x1) { const w = 1.6 + gitterwert(r, i++, 3) * 2.4; if (x + w > x0) { c.fillStyle = toene[Math.floor(gitterwert(r, i, 9) * 4)]; c.fillRect(x, r / 2, w + 0.01, 0.51); c.fillStyle = 'rgba(110,65,30,0.32)'; c.fillRect(x + w - 0.012, r / 2, 0.024, 0.5); if (gitterwert(r, i, 11) < 0.3) { c.strokeStyle = 'rgba(110,65,30,0.3)'; c.lineWidth = 0.02; c.beginPath(); c.ellipse(x + w * (0.25 + gitterwert(r, i, 13) * 0.5), r / 2 + 0.25, 0.09, 0.04, 0, 0, 6.2832); c.stroke(); } } x += w; }
      c.fillStyle = 'rgba(110,65,30,0.28)'; c.fillRect(x0, r / 2 - 0.01, x1 - x0, 0.02); c.fillStyle = 'rgba(255,240,210,0.16)'; c.fillRect(x0, r / 2 + 0.012, x1 - x0, 0.02);
    }
  } },
  parkett: { farbe: '#c98f52', male(c, x0, y0, x1, y1, f = '#c98f52') {
    for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) {
      const quer = (x + y) & 1; for (let i = 0; i < 4; i++) { c.fillStyle = [f, dunkler(f, 0.08), heller(f, 0.08), dunkler(f, 0.14)][Math.floor(gitterwert(x * 4 + i, y, 21) * 4)]; if (quer) c.fillRect(x, y + i / 4, 1.005, 0.255); else c.fillRect(x + i / 4, y, 0.255, 1.005); }
      c.strokeStyle = 'rgba(100,60,25,0.3)'; c.lineWidth = 0.018; c.beginPath(); for (let i = 0; i <= 4; i++) { if (quer) { c.moveTo(x, y + i / 4); c.lineTo(x + 1, y + i / 4); } else { c.moveTo(x + i / 4, y); c.lineTo(x + i / 4, y + 1); } } c.stroke(); c.strokeRect(x, y, 1, 1);
    }
  } },
  fliesen: { farbe: '#e8d9c0', male(c, x0, y0, x1, y1, f = '#e8d9c0', n = 2) {
    c.fillStyle = dunkler(f, 0.3); c.fillRect(x0, y0, x1 - x0, y1 - y0); const g = 0.025;
    for (let y = Math.floor(y0 * n); y < y1 * n; y++) for (let x = Math.floor(x0 * n); x < x1 * n; x++) {
      const w = gitterwert(x, y, 31); c.fillStyle = w < 0.2 ? dunkler(f, 0.06) : w > 0.85 ? heller(f, 0.12) : f; c.beginPath(); c.roundRect(x / n + g, y / n + g, 1 / n - g * 2, 1 / n - g * 2, 0.03); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x / n + g * 2, y / n + g * 2, 1 / n - g * 6, 0.02);
    }
  } },
  kacheln: { farbe: '#dfe9ea', male(c, x0, y0, x1, y1, f = '#dfe9ea') { BELAEGE.fliesen.male(c, x0, y0, x1, y1, f, 4); } },
  schachbrett: { farbe: '#e9e2d2', male(c, x0, y0, x1, y1, f = '#e9e2d2', f2) {
    const d = f2 || dunkler(f, 0.45);
    for (let y = Math.floor(y0 * 2); y < y1 * 2; y++) for (let x = Math.floor(x0 * 2); x < x1 * 2; x++) { c.fillStyle = (x + y) & 1 ? d : f; c.fillRect(x / 2, y / 2, 0.505, 0.505); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x / 2 + 0.03, y / 2 + 0.03, 0.4, 0.02); }
  } },
  teppich: { farbe: '#a8423a', male(c, x0, y0, x1, y1, f = '#a8423a') {
    c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = Math.floor(y0 * 16); y < y1 * 16; y++) for (let x = Math.floor(x0 * 16); x < x1 * 16; x++) { const w = gitterwert(x, y, 41); if (w < 0.2) { c.fillStyle = w < 0.1 ? 'rgba(255,240,220,0.045)' : 'rgba(40,15,10,0.05)'; c.fillRect(x / 16, y / 16, 0.0625, 0.0625); } }
  } },
  stein: { farbe: '#c9c3b6', male(c, x0, y0, x1, y1, f = '#c9c3b6') {
    c.fillStyle = dunkler(f, 0.35); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = Math.floor(y0) - 1; y < y1; y++) for (let x = Math.floor(x0) - 1; x < x1; x++) {
      const vx = (y & 1) * 0.5, w = gitterwert(x, y, 51); c.fillStyle = w < 0.3 ? dunkler(f, 0.08) : w > 0.7 ? heller(f, 0.1) : f; c.beginPath(); c.roundRect(x + vx + 0.03, y + 0.03, 0.94, 0.94, 0.08); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(x + vx + 0.08, y + 0.07, 0.8, 0.03);
    }
  } },
  estrich: { farbe: '#b9b4ab', male(c, x0, y0, x1, y1, f = '#b9b4ab') { c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0); sprenkel(c, x0, y0, x1, y1, 61, 5, 0.022, ['rgba(60,50,40,0.16)', 'rgba(255,255,255,0.2)']);
    for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) if (gitterwert(x, y, 63) < 0.12) { c.strokeStyle = 'rgba(60,50,40,0.3)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(x + 0.2, y + 0.3); c.lineTo(x + 0.45, y + 0.5); c.lineTo(x + 0.5, y + 0.8); c.lineTo(x + 0.8, y + 0.9); c.stroke(); } } },
  roh: { farbe: '#cfc4ae', male(c, x0, y0, x1, y1, f = '#cfc4ae') { c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0); sprenkel(c, x0, y0, x1, y1, 71, 4, 0.03, ['rgba(90,70,40,0.14)', 'rgba(255,255,255,0.18)']); } },
  podest: { farbe: '#e4b97f', rang: 1, kante: 0.2, male(c, x0, y0, x1, y1, f = '#e4b97f') {
    for (let x = Math.floor(x0 * 2); x < x1 * 2; x++) { c.fillStyle = [f, dunkler(f, 0.05), heller(f, 0.06)][Math.floor(gitterwert(x, 0, 81) * 3)]; c.fillRect(x / 2, y0, 0.505, y1 - y0); c.fillStyle = 'rgba(110,65,30,0.25)'; c.fillRect(x / 2 - 0.01, y0, 0.02, y1 - y0); }
  } },
  gras: { farbe: '#a3c373', rang: 1, natur: true, schnee: 1,  male(c, x0, y0, x1, y1, f = '#a3c373') {
    c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = Math.floor(y0) - 1; y < y1 + 1; y++) for (let x = Math.floor(x0) - 1; x < x1 + 1; x++) {
      for (let i = 0; i < 2; i++) { const w = gitterwert(x, y, 91 + i); c.fillStyle = w < 0.5 ? durchsichtig(dunkler(f, 0.25), 0.22) : durchsichtig(heller(mische(f, '#d9ec8a', 0.5), 0.1), 0.25); c.beginPath(); c.ellipse(x + gitterwert(x, y, 93 + i), y + gitterwert(x, y, 95 + i), 0.35 + w * 0.5, 0.2 + w * 0.25, 0, 0, 6.2832); c.fill(); }
      c.strokeStyle = durchsichtig(dunkler(f, 0.45), 0.55); c.lineWidth = 0.028; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const gx = x + gitterwert(x, y, 101 + i), gy = y + gitterwert(x, y, 111 + i); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 0.03, gy - 0.1); c.moveTo(gx + 0.07, gy); c.lineTo(gx + 0.08, gy - 0.12); c.stroke(); }
      const b = gitterwert(x, y, 121); if (b < 0.16) { const bx = x + gitterwert(x, y, 123), by = y + gitterwert(x, y, 125); c.fillStyle = ['#fff6dd', '#f6d35b', '#f3a6b4'][Math.floor(b * 18)]; c.beginPath(); c.arc(bx, by, 0.05, 0, 6.2832); c.fill(); c.fillStyle = '#d98a2b'; c.beginPath(); c.arc(bx, by, 0.02, 0, 6.2832); c.fill(); }
    }
  } },
  kies: { farbe: '#e6d3ac', rang: 3, weich: true, schnee: 0.9,  saum: 'rgba(120,150,70,0.55)', male(c, x0, y0, x1, y1, f = '#e6d3ac') { c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0); sprenkel(c, x0, y0, x1, y1, 131, 7, 0.04, [durchsichtig(dunkler(f, 0.3), 0.8), durchsichtig(heller(f, 0.5), 0.9), durchsichtig(dunkler(f, 0.15), 0.8)]); } },
  erde: { farbe: '#7b5a3c', rang: 4, weich: true, schnee: 0.85,  saum: 'rgba(60,40,20,0.5)', male(c, x0, y0, x1, y1, f = '#7b5a3c') { c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0); sprenkel(c, x0, y0, x1, y1, 141, 6, 0.045, [durchsichtig(dunkler(f, 0.4), 0.6), durchsichtig(heller(f, 0.25), 0.6)]); } },
  sand: { farbe: '#ecd9a6', rang: 3, weich: true, schnee: 0.9,  male(c, x0, y0, x1, y1, f = '#ecd9a6') { c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0); sprenkel(c, x0, y0, x1, y1, 151, 8, 0.02, [durchsichtig(dunkler(f, 0.3), 0.5), 'rgba(255,255,255,0.5)']); } },
  asphalt: { farbe: '#6f6e72', rang: 1, schnee: 0.4,  male(c, x0, y0, x1, y1, f = '#6f6e72') { c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0); sprenkel(c, x0, y0, x1, y1, 161, 9, 0.022, ['rgba(255,255,255,0.14)', 'rgba(30,25,25,0.2)']); } },
  gehweg: { farbe: '#cfcabf', rang: 2, schnee: 0.7,  bordstein: ['asphalt'], male(c, x0, y0, x1, y1, f = '#cfcabf') {
    for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) { const w = gitterwert(x, y, 171); c.fillStyle = w < 0.3 ? dunkler(f, 0.06) : w > 0.75 ? heller(f, 0.1) : f; c.fillRect(x, y, 1.005, 1.005); c.strokeStyle = 'rgba(90,80,70,0.35)'; c.lineWidth = 0.025; c.strokeRect(x, y, 1, 1); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(x + 0.04, y + 0.04, 0.9, 0.025); }
  } },
  pflaster: { farbe: '#c9a98a', rang: 2, schnee: 0.7,  male(c, x0, y0, x1, y1, f = '#c9a98a') {
    c.fillStyle = dunkler(f, 0.35); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = Math.floor(y0 * 4); y < y1 * 4; y++) for (let x = Math.floor(x0 * 2) - 1; x < x1 * 2; x++) { const vx = (y & 1) * 0.25, w = gitterwert(x, y, 181); c.fillStyle = w < 0.3 ? dunkler(f, 0.1) : w > 0.7 ? heller(f, 0.12) : f; c.beginPath(); c.roundRect(x / 2 + vx + 0.015, y / 4 + 0.015, 0.47, 0.22, 0.04); c.fill(); }
  } },
  // Steinplatten vor einer Haustür, eine flache Stufe höher als der Weg
  eingang: { farbe: '#cbc5b8', rang: 3, schnee: 0.55,  kante: 0.1, male(c, x0, y0, x1, y1, f = '#cbc5b8') {
    c.fillStyle = dunkler(f, 0.3); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = Math.floor(y0 * 2); y < y1 * 2; y++) for (let x = Math.floor(x0 * 2) - 1; x < x1 * 2; x++) { const vx = (y & 1) * 0.25, w = gitterwert(x, y, 201); c.fillStyle = w < 0.3 ? dunkler(f, 0.07) : w > 0.7 ? heller(f, 0.1) : f; c.beginPath(); c.roundRect(x / 2 + vx + 0.02, y / 2 + 0.02, 0.46, 0.46, 0.05); c.fill(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x / 2 + vx + 0.06, y / 2 + 0.05, 0.36, 0.025); }
  } },
  wasser: { farbe: '#7fc4de', rang: 6, weich: true, saum: 'rgba(60,110,130,0.6)', male(c, x0, y0, x1, y1, f = '#7fc4de') {
    c.fillStyle = f; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.03; c.lineCap = 'round';
    for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) { const gx = x + gitterwert(x, y, 191) * 0.6, gy = y + gitterwert(x, y, 193); c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + 0.12, gy - 0.06, gx + 0.25, gy); c.stroke(); }
  } }
};
function sprenkel(c, x0, y0, x1, y1, saat, proKaestchen, r, farben) {
  for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) for (let i = 0; i < proKaestchen; i++) {
    c.fillStyle = farben[Math.floor(gitterwert(x, y, saat + i * 3) * farben.length)]; c.beginPath(); c.arc(x + gitterwert(x, y, saat + 100 + i), y + gitterwert(x, y, saat + 200 + i), r * (0.6 + gitterwert(x, y, saat + 300 + i) * 0.8), 0, 6.2832); c.fill();
  }
}

// Straßenmarkierungen, flach auf den Boden gemalt (gehören zum Boden-Bild, kosten also beim Zeichnen nichts extra).
// Jede Markierung malt in ihr Kästchen (x, y). Weitere Markierung = weiterer Eintrag.
const WEISSE_FARBE = 'rgba(244,241,230,0.9)';
function abgefahren(c, x, y, b, h, saat) { // ein paar abgefahrene Stellen, damit die Farbe nicht neu wirkt
  c.fillStyle = 'rgba(111,110,114,0.35)'; for (let i = 0; i < 2; i++) { const w = gitterwert(Math.floor(x * 7), Math.floor(y * 7), saat + i); if (w > 0.45) continue; c.beginPath(); c.ellipse(x + gitterwert(Math.floor(x * 5), Math.floor(y * 5), saat + 10 + i) * b, y + (0.2 + w) * h * 0.8, 0.03 + w * 0.06, 0.015 + w * 0.02, 0, 0, 6.2832); c.fill(); }
}
export const MARKIERUNGEN = {
  // Mittelstreifen (gestrichelt) auf der oberen bzw. linken Kante des Kästchens
  mitte_waagrecht(c, x, y) { c.fillStyle = WEISSE_FARBE; c.fillRect(x + 0.2, y - 0.04, 0.6, 0.08); abgefahren(c, x + 0.2, y - 0.04, 0.6, 0.08, 211); },
  mitte_senkrecht(c, x, y) { c.fillStyle = WEISSE_FARBE; c.fillRect(x - 0.04, y + 0.2, 0.08, 0.6); abgefahren(c, x - 0.04, y + 0.2, 0.08, 0.6, 213); },
  // Zebrastreifen über eine waagrechte bzw. senkrechte Straße (Balken liegen längs zur Fahrbahn)
  zebra_waagrecht(c, x, y) { c.fillStyle = WEISSE_FARBE; for (const v of [0.12, 0.62]) { c.fillRect(x + 0.1, y + v, 0.8, 0.26); abgefahren(c, x + 0.1, y + v, 0.8, 0.26, 215); c.fillStyle = WEISSE_FARBE; } },
  zebra_senkrecht(c, x, y) { c.fillStyle = WEISSE_FARBE; for (const v of [0.12, 0.62]) { c.fillRect(x + v, y + 0.1, 0.26, 0.8); abgefahren(c, x + v, y + 0.1, 0.26, 0.8, 217); c.fillStyle = WEISSE_FARBE; } }
};

export class Boden {
  constructor(engine) {
    this.e = engine; this.b = 0; this.h = 0; this.zellen = []; this.zeichen = new Map(); this.stuecke = new Map(); this.aussen = 'gras'; this.proBild = 2;
    // fortsetzen: Außerhalb der Karte geht der Boden so weiter wie am Rand (Straßen laufen bis zum Bildschirmrand).
    // Sonst liegt dort überall der Belag "aussen".
    this.fortsetzen = false; this.bildNr = 0;
    // Wetter auf dem Boden: Schneedecke und Nässe, je 0–1. Das Wetter (engine.wetter) stellt sie von selbst ein,
    // ein Spiel kann sie auch direkt setzen (dann engine.wetter.bodenAuto = false).
    this.schnee = 0; this.naesse = 0;
  }
  // Größe der Karte in Kästchen; aussen = Belag außerhalb/als Vorgabe
  groesse(b, h, aussen = 'gras') { this.b = b; this.h = h; this.aussen = aussen; this.zellen = new Array(b * h).fill(aussen); this.zeichen.clear(); this.allesNeu(); }
  // Belag setzen: 'holzdielen' oder mit Farbe 'teppich:#335577'
  setze(x, y, belag) { if (x < 0 || y < 0 || x >= this.b || y >= this.h) return; const i = y * this.b + x; if (this.zellen[i] === belag) return; this.zellen[i] = belag; this._neu(x, y); }
  fuelle(x, y, b, h, belag) { for (let j = y; j < y + h; j++) for (let i = x; i < x + b; i++) this.setze(i, j, belag); }
  belag(x, y) {
    if (x >= 0 && y >= 0 && x < this.b && y < this.h) return this.zellen[y * this.b + x];
    if (!this.fortsetzen || !this.b) return this.aussen;
    return this.zellen[Math.min(this.h - 1, Math.max(0, y)) * this.b + Math.min(this.b - 1, Math.max(0, x))];
  }
  // Straßenmarkierung setzen (Name aus MARKIERUNGEN) oder mit null entfernen
  markiere(x, y, art) {
    if (x < 0 || y < 0 || x >= this.b || y >= this.h) return; if (art && !MARKIERUNGEN[art]) throw new Error('Unbekannte Markierung: ' + art);
    const i = y * this.b + x; if ((this.zeichen.get(i) || null) === (art || null)) return;
    if (art) this.zeichen.set(i, art); else this.zeichen.delete(i); this._neu(x, y);
  }
  markierung(x, y) {
    if (this.fortsetzen && this.b) { x = Math.min(this.b - 1, Math.max(0, x)); y = Math.min(this.h - 1, Math.max(0, y)); }
    return x < 0 || y < 0 || x >= this.b || y >= this.h ? null : this.zeichen.get(y * this.b + x) || null;
  }
  markierungenWeg() { for (const i of [...this.zeichen.keys()]) this.markiere(i % this.b, Math.floor(i / this.b), null); }
  _neu(x, y) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const s = this.stuecke.get(((Math.floor((x + dx) / STUECK)) << 12) ^ (Math.floor((y + dy) / STUECK) + 2048)); if (s) s.alt = true; }
    // Am Rand: Mit "fortsetzen" spiegelt sich das Kästchen in allen Stücken außerhalb der Karte in seiner Reihe/Spalte
    if (this.fortsetzen && (x <= 0 || y <= 0 || x >= this.b - 1 || y >= this.h - 1)) for (const s of this.stuecke.values()) if (s.aussen) s.alt = true;
  }
  allesNeu() { for (const s of this.stuecke.values()) s.alt = true; }

  male(z, k, sicht) {
    const px = Math.min(MAX_PX, this.e.bilder.stufe === 0 ? 32 : this.e.bilder.stufe === 1 ? 64 : 128);
    let frei = this.proBild; const nr = ++this.bildNr;
    const sx0 = Math.floor(sicht.x0 / STUECK), sy0 = Math.floor(sicht.y0 / STUECK), sx1 = Math.floor(sicht.x1 / STUECK), sy1 = Math.floor(sicht.y1 / STUECK);
    for (let sy = sy0; sy <= sy1; sy++) for (let sx = sx0; sx <= sx1; sx++) {
      const key = (sx << 12) ^ (sy + 2048); let s = this.stuecke.get(key);
      if (!s) { s = { bild: null, maske: null, maskeAlt: true, px: 0, alt: true, zuletzt: 0, aussen: sx < 0 || sy < 0 || sx * STUECK + STUECK > this.b || sy * STUECK + STUECK > this.h }; this.stuecke.set(key, s); }
      s.zuletzt = nr;
      if (s.alt || s.px !== px) {
        // Höchstens "proBild" Stücke je Bild in voller Schärfe; fehlt eines ganz, kommt sofort eine schnelle grobe Fassung.
        const voll = frei > 0, q = voll ? px : 32;
        if (voll || !s.bild) { if (voll) frei--; const cv = this._rastere(sx, sy, q); if (s.bild) z.bildWeg(s.bild); s.bild = z.bildAus(cv); s.px = q; s.alt = false; s.maskeAlt = true; }
      }
      const p = k.zuSchirm(sx * STUECK, sy * STUECK), g = STUECK * k.zoom, px0 = Math.floor(p.x), py0 = Math.floor(p.y), gg = Math.ceil(g) + 1;
      z.rechteck(s.bild, 0, 0, 1, 1, px0, py0, gg, gg, 0xffffffff);
      // Wetter-Schicht: Nässe dunkelt draußen ab, Schnee legt sich erst fleckig, dann geschlossen darüber
      if (this.schnee > 0.01 || this.naesse > 0.01) {
        // genau bis zum nächsten Stück (ohne Überlappung), sonst sieht man an den Grenzen doppelt deckende Linien
        const p2 = k.zuSchirm((sx + 1) * STUECK, (sy + 1) * STUECK), mb = Math.floor(p2.x) - px0, mh = Math.floor(p2.y) - py0;
        if (s.maskeAlt || !s.maske) { if (s.maske) z.bildWeg(s.maske); s.maske = z.bildAus(this._maske(sx, sy)); s.maskeAlt = false; }
        if (this.naesse > 0.01) z.rechteck(s.maske, 0, HALB + RAND_V, 1, 1, px0, py0, mb, mh, packe(0.16, 0.18, 0.24, 0.28 * this.naesse * (1 - this.schnee)));
        const dicht = Math.min(1, Math.max(0, (this.schnee - 0.3) / 0.6)), fleckig = Math.min(1, this.schnee * 2.5) * (1 - dicht * 0.7);
        if (fleckig > 0.01) z.rechteck(s.maske, 0, 0, 1, HALB - RAND_V, px0, py0, mb, mh, packe(0.97, 0.98, 1, fleckig));
        if (dicht > 0.01) z.rechteck(s.maske, 0, HALB + RAND_V, 1, 1, px0, py0, mb, mh, packe(0.97, 0.98, 1, dicht));
      }
    }
    // Speicher sparen: Stücke, die lange nicht mehr im Bild waren, von der Grafikkarte nehmen (werden bei Bedarf neu gemalt).
    // Ein scharfes Stück belegt dort 4 MB – ohne das wüchse der Speicher beim Herumschieben immer weiter.
    if (nr % 120 === 0) for (const [key, s] of this.stuecke) if (nr - s.zuletzt > 600) { if (s.bild) z.bildWeg(s.bild); if (s.maske) z.bildWeg(s.maske); this.stuecke.delete(key); }
  }
  // Wetter-Maske eines Stücks (klein, 16 Pixel je Kästchen): oben die fleckige Schneedecke, unten die geschlossene.
  // Weiß = hier liegt Schnee bzw. wird es nass; drinnen bleibt alles frei.
  _maske(sx, sy) {
    const P = 16, cv = document.createElement('canvas'); cv.width = STUECK * P; cv.height = STUECK * P * 2; const c = cv.getContext('2d');
    const X0 = sx * STUECK, Y0 = sy * STUECK, f = (x, y) => def(this.belag(x, y)).schnee || 0;
    for (let lage = 0; lage < 2; lage++) {
      c.setTransform(P, 0, 0, P, -X0 * P, (lage * STUECK - Y0) * P); c.save(); c.beginPath(); c.rect(X0, Y0, STUECK, STUECK); c.clip();
      for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) {
        const s = f(x, y); if (!s) continue;
        if (lage === 1) { c.fillStyle = `rgba(255,255,255,${s})`; c.fillRect(x, y, 1, 1); continue; }   // geschlossene Decke (ohne Überlappung, sonst entstehen Linien)
        // fleckig: viele kleine, halb durchsichtige Tupfen übereinander – wirkt wie frisch angezuckert. Auf Straßen kaum.
        if (s < 0.6) continue;
        for (let i = 0; i < 10; i++) { const w = gitterwert(x, y, 301 + i); if (w > s * 0.75) continue; c.fillStyle = `rgba(255,255,255,${0.3 + w * 0.4})`; c.beginPath(); c.ellipse(x + gitterwert(x, y, 311 + i), y + gitterwert(x, y, 321 + i), 0.12 + w * 0.3, 0.08 + w * 0.18, gitterwert(x, y, 341 + i) * 3, 0, 6.2832); c.fill(); }
      }
      // Ein paar dünnere Stellen in der geschlossenen Decke – erst nach allen Flächen, damit kein Nachbar sie übermalt
      if (lage === 1) { c.globalCompositeOperation = 'destination-out'; for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) { const s = f(x, y); if (!s || gitterwert(x, y, 331) > 0.3) continue; c.fillStyle = `rgba(0,0,0,${0.06 + s * 0.08})`; c.beginPath(); c.ellipse(x + gitterwert(x, y, 333), y + gitterwert(x, y, 335), 0.32, 0.2, gitterwert(x, y, 337) * 3, 0, 6.2832); c.fill(); } c.globalCompositeOperation = 'source-over'; }
      // Drinnen und auf Wasser bleibt es frei – auch wenn ein Tupfen von draußen herüberreicht
      for (let y = Y0; y < Y0 + STUECK; y++) for (let x = X0; x < X0 + STUECK; x++) if (!f(x, y)) c.clearRect(x, y, 1, 1);
      c.restore();
    }
    return cv;
  }
  _rastere(sx, sy, px) {
    const cv = document.createElement('canvas'); cv.width = cv.height = STUECK * px; const c = cv.getContext('2d');
    const X0 = sx * STUECK, Y0 = sy * STUECK; c.setTransform(px, 0, 0, px, -X0 * px, -Y0 * px);
    // Welche Beläge kommen in diesem Stück (samt einem Kästchen Rand) vor?
    const arten = new Map();
    for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) { const b = this.belag(x, y); if (!arten.has(b)) arten.set(b, []); arten.get(b).push(x, y); }
    const reihe = [...arten.keys()].sort((a, b) => gruppe(a) - gruppe(b) || (def(a).rang || 0) - (def(b).rang || 0));
    for (const name of reihe) {
      const d = def(name), farbe = name.includes(':') ? name.split(':')[1] : undefined, zl = arten.get(name), ist = (x, y) => this.belag(x, y) === name;
      // Weiche Beläge schließen gerade an Gleiches und an Festes an (ohne Rundung, ohne Saum); nur zur Natur hin wird es weich.
      const an = d.weich ? (x, y) => { const n = this.belag(x, y); return n === name || gruppe(n) === 2; } : ist;
      c.save(); c.beginPath();
      for (let i = 0; i < zl.length; i += 2) {
        const x = zl[i], y = zl[i + 1];
        if (d.weich) { const n = an(x, y - 1), s = an(x, y + 1), w = an(x - 1, y), o = an(x + 1, y), u = 0.07, r = 0.42;
          c.roundRect(x - (w ? 0.01 : u), y - (n ? 0.01 : u), 1 + (w ? 0.01 : u) + (o ? 0.01 : u), 1 + (n ? 0.01 : u) + (s ? 0.01 : u), [!n && !w ? r : 0, !n && !o ? r : 0, !s && !o ? r : 0, !s && !w ? r : 0]); }
        else c.rect(x, y, 1.004, 1.004);
      }
      if (d.weich && d.saum) { c.strokeStyle = d.saum; c.lineWidth = 0.14; c.stroke(); }
      c.clip(); d.male(c, X0 - 1, Y0 - 1, X0 + STUECK + 1, Y0 + STUECK + 1, farbe);
      if (d.weich) { c.strokeStyle = 'rgba(60,45,25,0.18)'; c.lineWidth = 0.12; c.stroke(); }
      c.restore();
      // Erhöhter Belag (Podest): sichtbare Vorderkante nach unten, Schatten darunter
      if (d.kante) for (let i = 0; i < zl.length; i += 2) { const x = zl[i], y = zl[i + 1]; if (!ist(x, y + 1)) { c.fillStyle = 'rgba(60,35,10,0.22)'; c.fillRect(x, y + 1 + d.kante, 1.004, 0.12); c.fillStyle = dunkler(farbe || d.farbe, 0.38); c.fillRect(x, y + 1, 1.004, d.kante); c.fillStyle = 'rgba(74,52,38,0.9)'; c.fillRect(x, y + 1 - 0.02, 1.004, 0.04); c.fillRect(x, y + 1 + d.kante - 0.02, 1.004, 0.04); }
        if (!ist(x - 1, y)) { c.fillStyle = 'rgba(74,52,38,0.9)'; c.fillRect(x - 0.02, y, 0.04, 1 + (ist(x, y + 1) ? 0 : d.kante)); }
        if (!ist(x + 1, y)) { c.fillStyle = 'rgba(74,52,38,0.9)'; c.fillRect(x + 0.98, y, 0.04, 1 + (ist(x, y + 1) ? 0 : d.kante)); }
        if (!ist(x, y - 1)) { c.fillStyle = 'rgba(74,52,38,0.9)'; c.fillRect(x, y - 0.02, 1.004, 0.04); } }
      // Bordstein: helle Steinkante auf der eigenen Seite, ein schmaler Schatten auf der Straße daneben
      if (d.bordstein) for (let i = 0; i < zl.length; i += 2) { const x = zl[i], y = zl[i + 1]; for (const [dx, dy] of SEITEN) if (d.bordstein.includes(this.belag(x + dx, y + dy).split(':')[0])) bordstein(c, x, y, dx, dy, farbe || d.farbe); }
    }
    // Straßenmarkierungen obenauf
    for (let y = Y0 - 1; y <= Y0 + STUECK; y++) for (let x = X0 - 1; x <= X0 + STUECK; x++) { const m = this.markierung(x, y); if (m) MARKIERUNGEN[m](c, x, y); }
    return cv;
  }
}
const SEITEN = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function bordstein(c, x, y, dx, dy, f) {
  const t = 0.13, w = 0.07, stein = heller(f, 0.18);
  // Rechteck der Kante innerhalb des eigenen Kästchens und der Schatten außerhalb
  const [kx, ky, kb, kh] = dx ? [dx > 0 ? x + 1 - t : x, y, t, 1.004] : [x, dy > 0 ? y + 1 - t : y, 1.004, t];
  const [sx, sy, sb, sh] = dx ? [dx > 0 ? x + 1 : x - w, y, w, 1.004] : [x, dy > 0 ? y + 1 : y - w, 1.004, w];
  c.fillStyle = 'rgba(30,25,25,0.3)'; c.fillRect(sx, sy, sb, sh);
  c.fillStyle = stein; c.fillRect(kx, ky, kb, kh);
  c.fillStyle = 'rgba(255,255,255,0.35)'; if (dx) c.fillRect(kx + (dx > 0 ? 0.015 : t - 0.04), ky, 0.025, kh); else c.fillRect(kx, ky + (dy > 0 ? 0.015 : t - 0.04), kb, 0.025);
  c.fillStyle = 'rgba(70,62,55,0.55)'; if (dx) { c.fillRect(dx > 0 ? x + 1 - 0.012 : x - 0.012, y, 0.024, 1.004); for (const v of [0, 0.5]) c.fillRect(kx, y + v - 0.008, t, 0.016); } else { c.fillRect(x, dy > 0 ? y + 1 - 0.012 : y - 0.012, 1.004, 0.024); for (const v of [0, 0.5]) c.fillRect(x + v - 0.008, ky, 0.016, t); }
}
// 0 = Natur (Wiese), 1 = weich (Kies, Erde …), 2 = fest (Pflaster, Asphalt, Fußböden)
function gruppe(name) { const d = def(name); return d.natur ? 0 : d.weich ? 1 : 2; }
function def(name) { const d = BELAEGE[name.split(':')[0]]; if (!d) throw new Error('Unbekannter Belag: ' + name); return d; }
export function belagFarbe(name) { return rgb(name.includes(':') ? name.split(':')[1] : def(name).farbe); }
export { packe };
