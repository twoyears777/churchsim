// Die Welt: alles, was auf der Karte steht ("Dinge"), und der Maler, der daraus Zeichen-Aufträge macht.
// Ein Ding kennt nur: Was bin ich (Katalog-Eintrag), wo stehe ich, in welchem Zustand bin ich.
// Wie es aussieht und sich bewegt, steht im Katalog (aufbau-Funktion).
import { rgb, KURVE, klemme, streuwert } from './basis.js';
import { packe, WEISS } from './gl.js';
import { STIL } from './stift.js';

export const EBENE = { boden: 0, schatten: 1, objekt: 2, leucht: 3, oben: 4 };
let naechsteNr = 1;

export class Ding {
  constructor(welt, art, werte = {}) {
    this.welt = welt; this.art = art; this.nr = naechsteNr++;
    this.x = werte.x ?? 0; this.y = werte.y ?? 0;
    this.v = werte.v || {};                         // Variante: beeinflusst, WIE gezeichnet wird (Stufe, Farbe …)
    this.z = { ...(art.zustand || {}), ...(werte.z || {}) };   // Zustand: ändert sich im Spiel (offen, Füllstand, an/aus …)
    this.saat = werte.saat ?? streuwert(art.id + ':' + this.nr);
    this.spiegel = !!werte.spiegel; this.dreh = werte.dreh || 0;   // dreh: 0..3 Vierteldrehungen (nur wenn die Art das kann)
    this.alter = 0; this.sichtbar = true; this.tiefe = werte.tiefe || 0;
    this.eff = null; this.weg = false; this._vk = null; this._spender = null;
    this.id = werte.id ?? null;
    if (art.bereite) art.bereite(this);
  }
  // Variante ändern (z. B. Möbel wurde verbessert)
  aendere(v) { Object.assign(this.v, v); this._vk = null; return this; }
  setze(werte) { Object.assign(this, werte); return this; }
  // Kleine Bewegung fürs Auge: 'plopp' (hinstellen), 'wackeln', 'druck' (kurz zusammengedrückt), 'huepf'
  effekt(name, dauer = EFFEKT_DAUER[name] || 0.4) { this.eff = { name, t: 0, dauer }; return this; }
  // Mit Schrumpfen entfernen
  entferne(sofort = false) { if (sofort) this.welt._raus(this); else { this.eff = { name: 'weg', t: 0, dauer: 0.22 }; } }
  variantenSchluessel() { if (this._vk === null) this._vk = (this.art.schluessel ? this.art.schluessel(this.v) : schluesselAus(this.v)); return this._vk; }
  schritt(dt) { this.alter += dt; if (this.eff) { this.eff.t += dt; if (this.eff.t >= this.eff.dauer) { if (this.eff.name === 'weg') this.welt._raus(this); this.eff = null; } } if (this.art.schritt) this.art.schritt(this, dt); }
}
const EFFEKT_DAUER = { plopp: 0.38, wackeln: 0.45, druck: 0.25, huepf: 0.45, weg: 0.22 };
function schluesselAus(v) { let s = ''; for (const k in v) s += k + '=' + v[k] + ';'; return s; }

// Der Maler bekommt von jedem Ding gesagt, welche Teile wohin gehören, und macht daraus Zeichen-Aufträge.
export class Maler {
  constructor(engine) {
    this.e = engine; this.auftraege = [[], [], [], [], []]; this.n = [0, 0, 0, 0, 0];
    this.lichter = []; this.nl = 0; this.zeit = 0; this.nacht = 0; this.d = null;
    this.a = 1; this.b = 0; this.c = 0; this.dd = 1; this.tx = 0; this.ty = 0; this.alpha = 1; this.sortY = 0; this.vk = '';
  }
  beginne(zeit, licht, dt = 0) { this.dt = dt; for (let i = 0; i < 5; i++) this.n[i] = 0; this.nl = 0; this.zeit = zeit; this.nacht = licht.nacht; this.sonne = licht.sonne; this.tag = licht.tag; }

  // Grund-Lage für ein Ding setzen: Weltposition (Kästchen), Maßstab, Spiegelung, Effekte
  fuer(d, wx = d.x, wy = d.y) {
    const k = this.e.kamera, S = k.zoom / 100; let sx = S, sy = S, dreh = 0, alpha = 1, hy = 0;
    if (d.eff) {
      const u = klemme(d.eff.t / d.eff.dauer, 0, 1), n = d.eff.name;
      if (n === 'plopp') { const f = KURVE.feder(u); sx *= 0.4 + 0.6 * f + (1 - u) * 0.12; sy *= 0.4 + 0.6 * f - (1 - u) * 0.1; hy = -(1 - KURVE.huepf(u)) * 22; alpha = klemme(u * 5, 0, 1); }
      else if (n === 'wackeln') dreh = Math.sin(u * 25) * 0.09 * (1 - u);
      else if (n === 'druck') { const q = Math.sin(u * 3.1416) * 0.14; sx *= 1 + q; sy *= 1 - q; }
      else if (n === 'huepf') hy = -Math.sin(u * 3.1416) * 26;
      else if (n === 'weg') { sx *= 1 - u * 0.5; sy *= 1 - u * 0.5; alpha = 1 - u; }
    }
    if (d.spiegel) sx = -sx;
    const co = Math.cos(dreh), si = Math.sin(dreh);
    this.a = co * sx; this.b = si * sx; this.c = -si * sy; this.dd = co * sy;
    this.tx = (wx - k.x) * k.zoom + k.mx + k.wx; this.ty = (wy - k.y) * k.zoom + k.my + k.wy + hy * S;
    this.alpha = d.alpha !== undefined ? alpha * d.alpha : alpha; this.grundTon = d.ton ? ton(d.ton) : null; this.sortY = wy + d.tiefe; this.d = d; this.vk = d.art ? d.variantenSchluessel() : '';
    return this;
  }

  _neu(ebene) { const l = this.auftraege[ebene]; let o = l[this.n[ebene]]; if (!o) { o = {}; l.push(o); } this.n[ebene]++; return o; }
  // Ein Teil des aktuellen Dings zeichnen. x, y: Lage des Teil-Nullpunkts in Punkten.
  // opt: dreh (Bogenmaß), sx, sy, alpha, ton (Farbe zum Einfärben), tiefe (vor/hinter anderen), ebene
  teil(name, x = 0, y = 0, opt) {
    const art = this.d.art, schl = art.id + '/' + name + '|' + (art.teilSchluessel ? art.teilSchluessel(name, this.d.v) : this.vk);
    const bilder = this.e.bilder;
    if (!bilder.hat(schl)) { const fn = art.teile[name], v = { ...this.d.v }; if (!fn) throw new Error(`Teil "${name}" fehlt bei "${art.id}"`); bilder.definiere(schl, s => fn(s, v), { feld: art.feld }); }
    return this.bild(schl, x, y, opt);
  }
  // Ein beliebiges Bild aus dem Lager zeichnen (z. B. Systembilder oder Teile anderer Arten)
  bild(schl, x = 0, y = 0, opt) {
    const r = this.e.bilder.hole(schl); if (!r) return this;
    const ebene = opt && opt.ebene !== undefined ? opt.ebene : EBENE.objekt, o = this._neu(ebene);
    let a = this.a, b = this.b, c = this.c, d = this.dd;
    const tx = this.tx + a * x + c * y, ty = this.ty + b * x + d * y;
    if (opt) {
      const sx = opt.sx ?? 1, sy = opt.sy ?? Math.abs(sx);   // nur sx negativ = waagrecht spiegeln
      if (opt.dreh) { const co = Math.cos(opt.dreh), si = Math.sin(opt.dreh); const a2 = a * co + c * si, b2 = b * co + d * si, c2 = -a * si + c * co, d2 = -b * si + d * co; a = a2 * sx; b = b2 * sx; c = c2 * sy; d = d2 * sy; }
      else { a *= sx; b *= sx; c *= sy; d *= sy; }
    }
    o.r = r; o.a = a; o.b = b; o.c = c; o.d = d; o.tx = tx; o.ty = ty;
    o.key = this.sortY + (opt && opt.tiefe ? opt.tiefe : 0);
    const al = this.alpha * (opt && opt.alpha !== undefined ? opt.alpha : 1);
    if (this.grundTon && ebene !== EBENE.schatten) { const t = this.grundTon; o.f = packe(t[0], t[1], t[2], al); }
    else if (opt && opt.ton) { const t = typeof opt.ton === 'string' ? ton(opt.ton) : opt.ton; o.f = packe(t[0], t[1], t[2], al); }
    else o.f = al >= 1 ? WEISS : packe(1, 1, 1, al);
    return this;
  }
  // Ein Bild zwischen zwei Punkten spannen (Arme, Beine, Kabel). Das Bild ist als Kapsel von (0,0) nach (0,laenge) gemalt.
  spanne(schl, xa, ya, xb, yb, laenge, opt) {
    const dx = xb - xa, dy = yb - ya, l = Math.hypot(dx, dy) || 0.001;
    const w = Math.atan2(dy, dx) - 1.5708;
    const t = this._t || (this._t = {});
    t.dreh = w; t.sy = Math.max(l, laenge * 0.25) / laenge; t.sx = opt && opt.sx !== undefined ? opt.sx : 1;
    t.alpha = opt ? opt.alpha : undefined; t.ton = opt ? opt.ton : undefined; t.tiefe = opt ? opt.tiefe : 0; t.ebene = opt ? opt.ebene : undefined;
    return this.bild(schl, xa, ya, t);
  }
  // Schrift in der Welt (Namen, Beträge). Jeder verschiedene Text wird einmal zu einem Bildchen und dann wiederverwendet.
  // opt: groesse, farbe, feld (Farbe eines hellen Feldes hinter dem Text), dazu alles wie bei bild()
  schrift(text, x = 0, y = 0, opt = {}) {
    const g = opt.groesse || 15, farbe = opt.farbe || STIL.linie, feld = opt.feld === undefined ? null : opt.feld, schl = 'text/' + g + farbe + (feld || '') + '/' + text, B = this.e.bilder;
    if (!B.hat(schl)) B.definiere(schl, s => { if (feld) { s.c.font = `700 ${g}px "Trebuchet MS", system-ui, sans-serif`; const b = s.c.measureText(text).width + g * 0.9; s.rund(-b / 2, -g * 0.78, b, g * 1.56, g * 0.5).male(feld, { breite: 2.5, volumen: 0 }); s.text(text, 0, 1, g, farbe); } else s.text(text, 0, 0, g, farbe, { rand: STIL.papier }); }, { feld: [-400, -40, 400, 40] });
    if (opt.ebene === undefined) opt.ebene = EBENE.oben;
    return this.bild(schl, x, y, opt);
  }
  // Schatten auf dem Boden: b, h in Punkten; hoehe = wie hoch das Ding ist (je höher, desto weiter wandert der Schatten)
  schatten(b, h, hoehe = 40, x = 0, y = 0, eckig = false) {
    const so = this.sonne;
    this.bild(eckig ? 'sys/schatten_eck' : 'sys/schatten_rund', x + so.x * hoehe, y + so.y * hoehe, { sx: b / 100, sy: h / 100, ebene: EBENE.schatten });
    return this;
  }
  // Lichtquelle (nur wirksam, wenn es dunkel ist bzw. im Lichtbild): Ort in Punkten relativ zum Ding, radius in Kästchen
  licht(x, y, radius, farbe = '#ffdf9e', staerke = 1) {
    let l = this.lichter[this.nl]; if (!l) { l = {}; this.lichter.push(l); } this.nl++;
    l.x = this.tx + this.a * x + this.c * y; l.y = this.ty + this.b * x + this.dd * y; l.r = radius * this.e.kamera.zoom; l.f = typeof farbe === 'string' ? ton(farbe) : farbe; l.s = staerke;
    return this;
  }
  // Lichtquelle an einem Ort der Welt (Kästchen), unabhängig von einem Ding – z. B. Fensterlicht
  lichtWelt(x, y, radius, farbe = '#ffdf9e', staerke = 1) {
    let l = this.lichter[this.nl]; if (!l) { l = {}; this.lichter.push(l); } this.nl++;
    const k = this.e.kamera, p = k.zuSchirm(x, y); l.x = p.x; l.y = p.y; l.r = radius * k.zoom; l.f = typeof farbe === 'string' ? ton(farbe) : farbe; l.s = staerke;
    return this;
  }
  // Teilchen ausstoßen: rate = Stück pro Sekunde
  partikel(art, x, y, rate, opt) { this.e.partikel.spende(this.d, art, this.d.x + (this.d.spiegel ? -x : x) / 100, this.d.y + y / 100, rate, opt); return this; }
}

const tonCache = new Map();
export function ton(farbe) { let t = tonCache.get(farbe); if (!t) { t = rgb(farbe); tonCache.set(farbe, t); } return t; }

export class Welt {
  constructor(engine) { this.e = engine; this.dinge = []; this.nachId = new Map(); }
  // Ein Ding aus dem Katalog aufstellen: welt.ding('stuhl', { x: 4.5, y: 6.5, v: { stufe: 2 } })
  ding(artId, werte = {}) {
    const art = this.e.katalog.get(artId); if (!art) throw new Error('Nicht im Katalog: ' + artId);
    const d = new (art.klasse || Ding)(this, art, werte); this.dinge.push(d); if (d.id != null) this.nachId.set(d.id, d);
    if (werte.plopp) d.effekt('plopp');
    return d;
  }
  // Ein Ding auf ein Kästchen stellen (Kästchen-Koordinaten der linken oberen Ecke seiner Grundfläche).
  // Der Standpunkt liegt in der Mitte der Unterkante der Grundfläche.
  stelle(artId, kx, ky, werte = {}) { const art = this.e.katalog.get(artId); if (!art) throw new Error('Nicht im Katalog: ' + artId); const g = art.groesse || [1, 1], quer = (werte.dreh || 0) % 2 === 1 && art.drehbar; return this.ding(artId, { ...werte, x: kx + (quer ? g[1] : g[0]) / 2, y: ky + (quer ? g[0] : g[1]) - (art.fuss ?? 0.14) }); }
  finde(id) { return this.nachId.get(id); }
  // Welches Ding liegt unter einem Punkt (Kästchen-Koordinaten, z. B. vom Mauszeiger)? Das vorderste gewinnt.
  treffer(x, y, filter) {
    let best = null;
    for (const d of this.dinge) {
      if (!d.sichtbar || d.weg || (filter && !filter(d))) continue; const g = d.art.groesse || [1, 1], hb = d.istFigur ? 0.32 * d.aus.groesse : g[0] / 2, ho = d.istFigur ? 1.5 * d.aus.groesse : (d.art.hoehe || Math.max(1, g[1]) + 0.3);
      if (x >= d.x - hb && x <= d.x + hb && y <= d.y + 0.1 && y >= d.y - ho && (!best || d.y > best.y)) best = d;
    }
    return best;
  }
  _raus(d) { d.weg = true; if (d.id != null) this.nachId.delete(d.id); }
  leeren() { this.dinge.length = 0; this.nachId.clear(); }
  schritt(dt) {
    const l = this.dinge; let j = 0;
    for (let i = 0; i < l.length; i++) { const d = l[i]; d.schritt(dt); if (!d.weg) l[j++] = d; }
    l.length = j;
  }
  // Alle sichtbaren Dinge dem Maler übergeben
  male(m, sicht) {
    const rand = 3;
    for (const d of this.dinge) {
      if (!d.sichtbar || d.x < sicht.x0 - rand || d.x > sicht.x1 + rand || d.y < sicht.y0 - rand || d.y > sicht.y1 + rand + 2) continue;
      m.fuer(d); const art = d.art;
      if (d.markiert && !d.istFigur) { const g = art.groesse || [1, 1]; m.bild('sys/ring', 0, -4, { ebene: EBENE.boden, ton: d.markiert, sx: g[0] * 1.5, sy: 1.1 + g[1] * 0.5 }); }
      if (art.schatten) { const s = art.schatten; m.schatten(s.b, s.h, s.hoehe ?? 40, s.x || 0, s.y || 0, s.eckig); }
      if (art.aufbau) art.aufbau(m, d, m.zeit); else m.teil('haupt', 0, 0, art.ebene !== undefined ? { ebene: art.ebene } : undefined);
    }
  }
}

// Hilfe für Spiele, die ihren Stand jedes Bild als Liste liefern (wie Church-Sim):
// gleicht eine Liste mit den Dingen der Welt ab – Neues entsteht, Vorhandenes wird aktualisiert, Verschwundenes geht.
export function abgleich(welt, gruppe, liste, { id, art, neu, aktualisiere }) {
  const merk = welt['_abgleich_' + gruppe] || (welt['_abgleich_' + gruppe] = new Map());
  const gesehen = new Set();
  for (const eintrag of liste) {
    const k = id(eintrag); gesehen.add(k); let d = merk.get(k);
    if (!d || d.weg) { d = welt.ding(art(eintrag), neu ? neu(eintrag) : {}); merk.set(k, d); }
    if (aktualisiere) aktualisiere(d, eintrag);
  }
  for (const [k, d] of merk) if (!gesehen.has(k)) { d.entferne(); merk.delete(k); }
}
