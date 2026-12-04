// Wegsuche auf dem Raster: günstigster Weg um Wände und Möbel herum (Türen sind offen).
// Jedes Kästchen hat einen „Preis“: Weg kostet 1, Wiese sehr viel (WEGFINDUNG.wiese). So laufen Figuren über Wege,
// wann immer es möglich ist, und über so wenig Wiese wie nötig; bei gleich viel Wiese nehmen sie den kürzesten Weg.
import { WAND, FENSTER, TUER, idx, aufGrundstueck, erkenneRaeume } from './karte.js';
import { felder, hindernisBei } from './moebel.js';
import { GRUNDSTUECK, GEHWEGE } from '../inhalte/umgebung.js';
import { WEGFINDUNG } from '../inhalte/gelaende.js';
import { dauerhaftGemerkt } from './durchgang.js';

// Welche Kästchen sind Wiese? (1 = Wiese, 0 = Weg) – Weg sind Wegteile, Gehweg, Türen und Boden in Räumen.
// Leistung (27.11.): innerhalb eines Durchgangs nur einmal ausgerechnet (durchgang.js) – die Karte wird nur gelesen.
// Leistung (0.1.29): über viele Bilder gemerkt, solange nichts gebaut wird (dauerhaftGemerkt) – niemand verändert die Karte.
export function wiesenKarte(z) { return dauerhaftGemerkt(z, 'wiesenKarte', () => wiesenKarteRechnen(z)); }
function wiesenKarteRechnen(z) {
  const wiese = new Uint8Array(z.w * z.h).fill(1), gruppe = erkenneRaeume(z).gruppe;
  for (let i = 0; i < wiese.length; i++) if (gruppe[i] >= 0 || z.zellen[i] === TUER) wiese[i] = 0;
  const frei = (x, y) => { if (x >= 0 && y >= 0 && x < z.w && y < z.h) wiese[idx(z, x, y)] = 0; };
  for (const g of GEHWEGE) for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) frei(x, y);
  for (const m of z.moebel || []) if (WEGFINDUNG.wegTeile.includes(m.art)) for (const f of felder(m)) frei(f.x, f.y);
  return wiese;
}

// Wo darf eine Figur beim Wegesuchen nicht hin? Auf Hindernis-Möbel und auf Kästchen, auf denen gerade eine Person steht.
// Leistung (0.1.29): die Möbel-Hindernisse als fertige Karte (gemerkt, bis gebaut wird), die Personen einmal je Wegsuche
// aufgeschrieben – vorher wurde bei jedem geprüften Kästchen die ganze Personenliste durchgegangen. Ergebnis wie vorher.
function hindernisKarte(z) {
  return dauerhaftGemerkt(z, 'hindernisKarte', () => {
    const k = new Uint8Array(z.w * z.h);
    for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (hindernisBei(z, x, y)) k[x + y * z.w] = 1;
    return k;
  });
}
export function figurenHindernis(z) {
  const karte = hindernisKarte(z), besetzt = new Set();
  for (const p of z.personen) if (Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 && p.x < z.w && p.y < z.h) besetzt.add(p.x + p.y * z.w);
  return (x, y) => {
    if (x < 0 || y < 0 || x >= z.w || y >= z.h) return hindernisBei(z, x, y);
    const i = x + y * z.w;
    return karte[i] === 1 || besetzt.has(i);
  };
}

// Kleiner Haufen (Prioritätsschlange): holt immer das Kästchen mit den niedrigsten Kosten zuerst.
function haufen() {
  const k = [], v = [];
  // Leistung (0.1.29): Tauschen ohne Zwischen-Listen (die erzeugten viel Speicher-Müll); Reihenfolge und Ergebnis wie vorher
  const tausch = (a, b) => { const tk = k[a]; k[a] = k[b]; k[b] = tk; const tv = v[a]; v[a] = v[b]; v[b] = tv; };
  return {
    get leer() { return !k.length; },
    rein(kosten, wert) {
      let i = k.length; k.push(kosten); v.push(wert);
      while (i > 0) { const e = (i - 1) >> 1; if (k[e] <= k[i]) break; tausch(e, i); i = e; }
    },
    raus() {
      const wert = v[0], lk = k.pop(), lv = v.pop();
      if (k.length) {
        k[0] = lk; v[0] = lv;
        for (let i = 0; ;) {
          const a = 2 * i + 1, b = a + 1; let m = i;
          if (a < k.length && k[a] < k[m]) m = a;
          if (b < k.length && k[b] < k[m]) m = b;
          if (m === i) break;
          tausch(m, i); i = m;
        }
      }
      return wert;
    }
  };
}

// Der Zaun: zwischen Grundstück und draußen kommt man nur durch das Tor (unten).
function durchZaun(x, y, nx, ny) {
  if (aufGrundstueck(x, y) === aufGrundstueck(nx, ny)) return true;
  if (x !== nx && y !== ny) return false;          // schräg über den Zaun geht nicht
  const g = GRUNDSTUECK, unten = g.y + g.h - 1;
  return x === nx && x >= g.tor.x && x < g.tor.x + g.tor.breite && Math.min(y, ny) === unten;
}

const RICHTUNG_X = [1, -1, 0, 0], RICHTUNG_Y = [0, 0, 1, -1];   // rechts, links, unten, oben (Reihenfolge wie vorher)
export function weg(z, start, ziel, blockiert = () => false, wiese = wiesenKarte(z)) {
  const n = z.w * z.h, vorher = new Int32Array(n).fill(-1), kosten = new Float64Array(n).fill(Infinity);
  const s = idx(z, start.x, start.y), e = idx(z, ziel.x, ziel.y), fertig = new Uint8Array(n);
  const h = haufen(); kosten[s] = 0; vorher[s] = s; h.rein(0, s);
  while (!h.leer) {
    const i = h.raus();
    if (fertig[i]) continue;
    fertig[i] = 1;
    if (i === e) break;
    const x = i % z.w, y = (i / z.w) | 0;
    for (let r = 0; r < 4; r++) {
      const nx = x + RICHTUNG_X[r], ny = y + RICHTUNG_Y[r];
      if (nx < 0 || ny < 0 || nx >= z.w || ny >= z.h) continue;
      const j = idx(z, nx, ny);
      if (fertig[j] || z.zellen[j] === WAND || z.zellen[j] === FENSTER || !durchZaun(x, y, nx, ny) || (j !== e && blockiert(nx, ny))) continue;
      const k = kosten[i] + (wiese[j] ? WEGFINDUNG.wiese : 1);
      if (k < kosten[j]) { kosten[j] = k; vorher[j] = i; h.rein(k, j); }
    }
  }
  if (vorher[e] === -1) return null;
  const pfad = [];
  for (let i = e; i !== s; i = vorher[i]) pfad.push({ x: i % z.w, y: (i / z.w) | 0 });
  pfad.push({ x: start.x, y: start.y });
  return pfad.reverse();
}

// Länge eines Wegs in Kästchen (Summe der geraden Stücke) – für alle, die wissen wollen, wie lange jemand läuft
export function pfadLaenge(pfad) {
  let laenge = 0;
  for (let i = 0; i < pfad.length - 1; i++) laenge += Math.hypot(pfad[i + 1].x - pfad[i].x, pfad[i + 1].y - pfad[i].y);
  return laenge;
}

// Weg glätten: Statt Kästchen für Kästchen (eckig) gehen Figuren direkt auf den am weitesten
// entfernten Punkt zu, den sie ohne Hindernis erreichen – das wirkt natürlich und schräg.
// Eine Abkürzung ist nur erlaubt, wenn sie über nicht mehr Wiesen-Kästchen führt als der Weg selbst an dieser Stelle:
// auf freier Wiese geht man weiter schräg, vom Weg aus schneidet aber niemand übers Gras.
const KOERPER_X = [0, 0.3, -0.3, 0.3, -0.3], KOERPER_Y = [0, 0.3, -0.3, -0.3, 0.3];   // „Körperbreite“ beim Glätten
export function glaetten(z, pfad, blockiert = () => false, wiese = wiesenKarte(z)) {
  if (!pfad || pfad.length < 3) return pfad;
  const ziel = pfad[pfad.length - 1];
  const bisher = [0];   // bisher[i] = Wiesen-Kästchen des Wegs bis Punkt i
  for (let i = 1; i < pfad.length; i++) bisher.push(bisher[i - 1] + wiese[idx(z, pfad[i].x, pfad[i].y)]);
  const frei = (a, b, erlaubt) => {
    const gras = new Set();
    const schritte = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 4);
    let vx = a.x, vy = a.y;
    for (let i = 1; i <= schritte; i++) {
      const t = i / schritte, px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t;
      // etwas „Körperbreite“ prüfen, damit niemand durch Wandecken schlüpft
      for (let o = 0; o < 5; o++) {
        const cx = Math.round(px + KOERPER_X[o]), cy = Math.round(py + KOERPER_Y[o]);
        if (cx < 0 || cy < 0 || cx >= z.w || cy >= z.h) return false;
        const c = idx(z, cx, cy);
        if (z.zellen[c] === WAND || z.zellen[c] === FENSTER) return false;
        const amEnde = (cx === b.x && cy === b.y) || (cx === a.x && cy === a.y);
        if (!amEnde && blockiert(cx, cy)) return false;
      }
      const nx = Math.round(px), ny = Math.round(py);
      if (wiese[idx(z, nx, ny)] && !(nx === a.x && ny === a.y)) { gras.add(idx(z, nx, ny)); if (gras.size > erlaubt) return false; }
      if ((nx !== vx || ny !== vy) && !durchZaun(vx, vy, nx, ny)) return false;
      vx = nx; vy = ny;
    }
    return true;
  };
  const ergebnis = [pfad[0]];
  let i = 0;
  while (i < pfad.length - 1) {
    let j = pfad.length - 1;
    while (j > i + 1 && !frei(pfad[i], pfad[j], bisher[j] - bisher[i])) j--;
    ergebnis.push(pfad[j]); i = j;
  }
  if (ergebnis[ergebnis.length - 1] !== ziel) ergebnis.push(ziel);
  return ergebnis;
}

// ---- Gemeinsame Laufwege (Ordnung im Code, 0.1.44): vorher fast gleich in kirchkaffee.js, dienst.js und evangelisation.js ----
// Weg von „von“ nach „nach“ ab Zeit t, um Wände und Möbel herum. gerade: direkt (z. B. Theke ↔ Maschine).
// merken: Name für den Dauer-Merkzettel (nur, wenn der Weg allein von Wänden und Möbeln abhängt).
export function fussweg(z, von, nach, t, { gerade = false, merken = null } = {}) {
  const a = { x: Math.round(von.x), y: Math.round(von.y) }, ziel = { x: nach.x, y: nach.y };
  if (gerade) { const pfad = [{ x: von.x, y: von.y }, ziel]; return { pfad, laenge: pfadLaenge(pfad), t0: t }; }
  const blockiert = (x, y) => hindernisBei(z, x, y);
  const suchen = () => glaetten(z, weg(z, a, ziel, blockiert), blockiert) || [a, ziel];
  let pfad = merken ? dauerhaftGemerkt(z, `${merken}:${a.x},${a.y}>${ziel.x},${ziel.y}`, suchen).map(q => ({ ...q })) : suchen();
  if (pfad[0].x !== von.x || pfad[0].y !== von.y) pfad = [{ x: von.x, y: von.y }, ...pfad];
  return { pfad, laenge: pfadLaenge(pfad), t0: t };
}
// Das Kästchen auf dem Gehweg vor dem Tor (dort kommen Ehrenamtliche und Kirchkaffee-Einkäufer an und gehen)
export function torPunkt() {
  const g = GRUNDSTUECK, gw = GEHWEGE.find(w => w.w > w.h && w.y >= g.y + g.h);
  return { x: g.tor.x + Math.floor(g.tor.breite / 2), y: gw ? gw.y : g.y + g.h + 1 };
}
