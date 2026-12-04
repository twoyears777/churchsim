// Vorschaubilder für das Baumenü (Redesign Baumenü, 04.12.2026): Jedes Möbel wird mit denselben Zeichen-Anleitungen
// gemalt wie in der Spielwelt (Asset-Katalog der Grafik-Engine) – so sieht man im Menü genau das, was man aufstellt.
// Einfach erklärt: Die Engine malt Möbel normalerweise über die Grafikkarte in die Welt. Hier spielen wir ihr einen
// „Schein-Maler“ vor, der jedes Teil direkt auf ein kleines Bild malt. Das passiert einmal je Möbel, danach liegt das
// Bild fertig im Speicher (wie ein Foto aus dem Katalog).
// Für Dinge ohne Katalog-Eintrag (Wand, Tür, Fenster, Bühne, Weg, Straße, Abriss) malt diese Datei eigene kleine Bilder
// mit demselben Stift – gleiche Umrisslinie, gleiche Schattierung.
import { KATALOG, F } from '../../grafik/src/katalog/alle.js';
import { Stift, STIL } from '../../grafik/src/stift.js';
import { EBENE } from '../../grafik/src/welt.js';
import { MOEBEL_ART, STUFE_VERSATZ } from '../../grafik/anschluss/churchsim.js';

const ARTEN = new Map(KATALOG.map(a => [a.id, a]));
const FELD = [-320, -460, 320, 140];   // Zeichenfläche um den Standpunkt in Punkten (100 Punkte = 1 Kästchen) – reicht für 3 × 1 und 2 × 2
const DICHTE = 0.5;                   // Pixel je Punkt beim Vormalen (danach wird zugeschnitten und verkleinert)
const fertig = new Map();             // id → fertiges Bild (Canvas)

// Der Schein-Maler: kennt dieselben Befehle wie der Maler der Engine. Licht, Teilchen und Systembilder lässt er weg
// (die gibt es nur in der Welt); Teile malt er in der Reihenfolge ihrer Ebene.
function scheinMaler(art, d) {
  const auftraege = [];
  const umwelt = { jahreszeit: 'sommer', boden: { schnee: 0 }, wind: { x: 0, y: 0 }, wetter: { art: 'klar', staerke: 0 }, licht: { sonne: { x: 0.3, y: 0.2 } } };
  const m = {
    e: umwelt, nacht: 0, tag: 1, sonne: { x: 0.3, y: 0.2 }, zeit: 0,
    teil(name, x = 0, y = 0, opt = {}) {
      const fn = art.teile && art.teile[name];
      if (fn && (opt.ebene ?? EBENE.objekt) !== EBENE.leucht && (opt.alpha ?? 1) > 0.05) auftraege.push({ fn, x, y, opt, ebene: opt.ebene ?? EBENE.objekt, nr: auftraege.length });
      return m;
    },
    bild: () => m, spanne: () => m, schrift: () => m, schatten: () => m, licht: () => m, lichtWelt: () => m, partikel: () => m
  };
  if (art.aufbau) art.aufbau(m, d, 0); else m.teil('haupt', 0, 0, art.ebene !== undefined ? { ebene: art.ebene } : {});
  return auftraege.sort((a, b) => a.ebene - b.ebene || a.nr - b.nr);
}

// Malt eine Zeichen-Anleitung groß vor, schneidet den leeren Rand ab und legt das Ergebnis mittig in ein quadratisches Bild.
function zuschneiden(malen, groesse, schatten) {
  const b = Math.ceil((FELD[2] - FELD[0]) * DICHTE), h = Math.ceil((FELD[3] - FELD[1]) * DICHTE);
  const roh = document.createElement('canvas'); roh.width = b; roh.height = h;
  const c = roh.getContext('2d', { willReadFrequently: true });
  c.setTransform(DICHTE, 0, 0, DICHTE, -FELD[0] * DICHTE, -FELD[1] * DICHTE);
  malen(c);
  const daten = c.getImageData(0, 0, b, h).data;
  let x0 = b, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (daten[(y * b + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const ziel = document.createElement('canvas'); ziel.width = ziel.height = groesse;
  if (x1 < 0) return ziel;
  const zc = ziel.getContext('2d'), w = x1 - x0 + 1, hh = y1 - y0 + 1, rand = groesse * 0.08;
  const f = Math.min((groesse - 2 * rand) / w, (groesse - 2 * rand) / hh);
  const dx = (groesse - w * f) / 2, dy = (groesse - hh * f) / 2;
  if (schatten) {   // weicher Bodenschatten unter dem Möbel, damit es nicht in der Luft schwebt
    zc.fillStyle = 'rgba(58,36,22,.18)'; zc.beginPath(); zc.ellipse(groesse / 2, dy + hh * f - groesse * 0.02, w * f * 0.46, groesse * 0.07, 0, 0, 6.2832); zc.fill();
  }
  zc.imageSmoothingQuality = 'high';
  zc.drawImage(roh, x0, y0, w, hh, dx, dy, w * f, hh * f);
  return ziel;
}

// Ein Möbel aus dem Katalog malen. id = Kennung im Spiel; stufe optional (Spiel-Stufe).
function katalogBild(id, groesse, stufe) {
  const kid = MOEBEL_ART[id] || id, art = ARTEN.get(kid);
  if (!art) return null;
  const v = stufe ? { stufe: stufe + (STUFE_VERSATZ[id] || 0) } : (STUFE_VERSATZ[id] ? { stufe: 1 + STUFE_VERSATZ[id] } : {});
  const d = { art, v, z: { ...(art.zustand || {}) }, saat: 7, dreh: 0, x: 0, y: 0, alter: 0, spiegel: false, eff: null, aendere(w) { Object.assign(this.v, w); return this; } };
  try { if (art.bereite) art.bereite(d); } catch { /* Vorbereitung braucht die Welt – fürs Bild nicht nötig */ }
  let auftraege;
  try { auftraege = scheinMaler(art, d); } catch { return null; }
  return zuschneiden(c => {
    for (const a of auftraege) {
      c.save(); c.translate(a.x, a.y);
      if (a.opt.dreh) c.rotate(a.opt.dreh);
      const sx = a.opt.sx ?? 1, sy = a.opt.sy ?? Math.abs(sx); if (sx !== 1 || sy !== 1) c.scale(sx, sy);
      c.globalAlpha = a.opt.alpha ?? 1;
      try { a.fn(new Stift(c), { ...d.v }); } catch { /* einzelnes Teil auslassen */ }
      c.restore();
    }
  }, groesse, true);
}

// Eigene Bilder für Bau-Werkzeuge (im Stil des Katalogs). s = Stift, gemalt um (0,0) in Punkten.
const holz = '#c99a62', wandF = '#efe3cc', wandDunkel = '#d8c7a6';
const EIGENE = {
  wand(s) { s.rund(-80, -60, 160, 60, 6).male(wandF, { material: 'putz' }); s.rund(-80, -78, 160, 22, 6).male('#fbf3e3'); s.zug([[-30, -56], [-30, -2]]).zug([[30, -56], [30, -2]]).ritze(wandDunkel, 3, 0.9); },
  tuer(s) {
    s.rund(-80, -60, 50, 60, 6).rund(30, -60, 50, 60, 6).male(wandF, { material: 'putz' });
    s.rund(-30, -66, 60, 66, 4).male(holz, { material: 'holz' }); s.kreis(18, -32, 5).male(F.gold || '#e2b84a', { breite: 2.5 });
    s.rund(-80, -78, 160, 18, 6).male('#fbf3e3');
  },
  fenster(s) {
    s.rund(-80, -60, 160, 60, 6).male(wandF, { material: 'putz' }); s.rund(-80, -78, 160, 18, 6).male('#fbf3e3');
    s.rund(-42, -66, 84, 52, 6).male('#bfe3f2', { material: 'glas' }); s.zug([[0, -64], [0, -16]]).zug([[-40, -40], [40, -40]]).ziehe('#fffaf0', 5);
  },
  buehne(s) {
    s.rund(-90, -56, 180, 56, 8).male('#a8743f', { material: 'holz' });
    s.rund(-90, -76, 180, 26, 8).male('#c28a4e', { material: 'holz' });
    for (const x of [-45, 0, 45]) s.zug([[x, -50], [x, -4]]).ritze('#6e4524', 2.5, 0.7);
  },
  weg(s) { s.klecks(0, -30, 80, 34, { saat: 3, beulen: 9, staerke: 0.08 }).male('#d9c9a6', { innen: t => { for (const [x, y, r] of [[-40, -36, 7], [-10, -18, 6], [22, -40, 8], [48, -22, 6], [-55, -16, 5], [5, -46, 5]]) t.kreis(x, y, r).male('#bfae8a', { breite: 1.5, volumen: 0 }); } }); },
  parkplatz(s) {
    s.rund(-100, -70, 200, 70, 6).male('#77757a', { volumen: 0.1 });
    for (const x of [-96, 0, 96]) s.zug([[x, -64], [x, -8]]).ziehe('#f4f0e6', 5, { linie: false });
    s.rund(-80, -60, 58, 44, 14).male('#d9534f'); s.rund(-72, -54, 42, 14, 6).male('#bfe3f2', { breite: 2.5, material: 'glas' });
  },
  strasse(s) { s.rund(-90, -64, 180, 64, 6).male('#77757a', { volumen: 0.1 }); s.zug([[-70, -32], [-30, -32]]).zug([[10, -32], [50, -32]]).ziehe('#f4f0e6', 6, { linie: false }); },
  abriss(s) {
    s.rund(-12, -96, 24, 70, 8).male('#9c6b3e', { material: 'holz' });
    s.vieleck([[-56, -112], [40, -112], [56, -92], [40, -74], [-56, -74]], 8).male('#8d97a3', { material: 'metall' });
  },
  raum(s) {
    s.rund(-80, -80, 160, 80, 6).male('#efe3cc', { breite: 9, volumen: 0.05 });
    s.rund(-64, -66, 128, 52, 4).male('#f4ead7', { linie: false, volumen: 0 });
    s.kreis(0, -40, 22).male('#3fa9a4'); s.zug([[-10, -40], [-2, -31], [12, -50]]).ziehe('#fffaf0', 6, { linie: false });
  }
};
function eigenesBild(id, groesse) {
  const fn = EIGENE[id]; if (!fn) return null;
  return zuschneiden(c => fn(new Stift(c)), groesse, id !== 'abriss');
}

// Das Vorschaubild für eine Kennung (Möbel oder Bau-Werkzeug) – einmal gemalt, danach aus dem Speicher.
// Liefert ein Canvas oder null (dann zeigt die Bauleiste ihr altes Symbol).
export function vorschaubild(id, groesse = 112) {
  const schl = id + '@' + groesse;
  if (!fertig.has(schl)) {
    let bild = null;
    try { bild = eigenesBild(id, groesse) || katalogBild(id, groesse); } catch { bild = null; }
    fertig.set(schl, bild);
  }
  return fertig.get(schl);
}

// Malt das Vorschaubild in ein vorhandenes Canvas (passt die Größe an). true = hat geklappt.
export function vorschaubildMalen(canvas, id) {
  const bild = vorschaubild(id, canvas.width);
  if (!bild) return false;
  const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(bild, 0, 0, canvas.width, canvas.height);
  return true;
}

export const STIL_LINIE = STIL.linie;
