// Katalog: Innenräume – Kirchkaffee, Automaten, Foyer, Toiletten, Lager, Büro, Gemeindesaal.
// Aufbau eines Eintrags siehe docs/katalog.md. Kurz:
//   teile:   Zeichen-Anleitungen (s = Stift, v = Variante). 100 Punkte = 1 Kästchen, (0,0) = Standpunkt unten Mitte.
//   aufbau:  optional – setzt Teile zusammen und bewegt sie (m = Maler, d = Ding, t = Zeit in Sekunden).
//   Was sich im Spiel ändert (voll/leer, an/aus), steht in d.z und wird nur in aufbau gezeigt.
import { F, BUNT } from './farben.js';
import { dunkler, heller, mische, naehern, klemme, zufall } from '../basis.js';
import { EBENE } from '../welt.js';
import { STIL } from '../stift.js';

// ---------- Farben, die aus der Farbtabelle abgeleitet sind ----------
const STOFF = { rot: F.stoffRot, blau: F.stoffBlau, gruen: F.stoffGruen, gelb: F.stoffGelb, lila: F.stoffLila, grau: F.stoffGrau };
const KARTON = BUNT[4], PAPPE = mische(F.holzBlass, F.holz, 0.3), KORK = mische(F.holzHell, F.holzBlass, 0.4);
const TAFEL = dunkler(F.tanne, 0.3), DUNKEL = dunkler(F.metallDunkel, 0.35), KALTLICHT = mische(F.glas, F.papier, 0.6);
const NOTIZ = mische(F.gelb, F.papier, 0.55), WARMLICHT = mische(F.licht, F.flamme, 0.3), MINT = mische(F.bildschirm, F.kunststoff, 0.55), FLIESE = mische(F.glas, F.papier, 0.55);
const JACKEN = [F.stoffRot, F.stoffBlau, F.stoffGelb, F.stoffGruen, F.stoffLila, F.orange, F.stoffGrau];
const WAREN = [F.rot, F.gelb, F.gruen, F.blau, F.orange, F.rosa, F.stoffLila, F.gelb, F.rot];

// ---------- kleine Helfer ----------
const stufe = v => v.stufe || 1;
const stufeFarbe = (v, liste) => liste[Math.min(liste.length, stufe(v)) - 1];
const ph = d => (d.saat % 6283) / 1000;                 // feste Verschiebung je Exemplar, damit nichts im Gleichtakt schwingt
const null1 = w => klemme(w ?? 1, 0, 1);
const dunkelheit = m => Math.min(1, m.nacht * 1.6);
function beine(s, xs, y0, y1, farbe, b = 7) { for (const x of xs) s.rund(x - b / 2, y0, b, y1 - y0, 2).male(farbe, { breite: 3 }); }
function rollen(s, xs, y, r = 4.5) { for (const x of xs) { s.kreis(x, y, r).male(F.gummi, { breite: 2.5 }); s.punkt(x, y, r * 0.38, F.metall); } }
function tasseMalen(s, x, y, voll = true) { s.pfad(p => p.arc(x + 7, y - 5.5, 3.6, -1.3, 1.3)).ritze(STIL.linie, 2.2, 1); s.rund(x - 6.5, y - 11, 13, 11, 3).male(F.papier, { breite: 2.5 }); if (voll) s.ellipse(x, y - 9.8, 4.4, 1.7).male(F.kaffee, { linie: false, volumen: 0 }); }
function zettelMalen(s, x, y, b, h, dreh, farbe = F.papier, zeilen = 2) { s.in(x, y, dreh, t => { t.rund(-b / 2, -h / 2, b, h, 1.5).male(farbe, { breite: 2 }); for (let i = 0; i < zeilen; i++) t.zug([[-b / 2 + 2.5, -h / 2 + 3.5 + i * 4], [b / 2 - 2.5 - (i % 2) * 3, -h / 2 + 3.5 + i * 4]]).ritze(STIL.linie, 1.1, 0.5); }); }
function kartonMalen(s, x, y, b, h, farbe = KARTON) { s.rund(x - b / 2, y - h, b, h, 3).male(farbe); s.rund(x - b / 2, y - h, b, h * 0.24, 2).male(heller(farbe, 0.12), { breite: 2.5 }); s.rund(x - 4, y - h, 8, h * 0.52, 1).male(PAPPE, { linie: false, volumen: 0 }); }
function becherMalen(s, x, y) { s.vieleck([[x - 6, y - 14], [x + 6, y - 14], [x + 4.6, y], [x - 4.6, y]], 1.5).male(PAPPE, { breite: 2.5 }); s.rund(x - 7, y - 16, 14, 4, 1.5).male(F.papier, { breite: 2 }); }
function tischchen(s, b = 60, y = -46, farbe = F.holz) { beine(s, [-b / 2 + 7, b / 2 - 7], y + 10, 6, dunkler(farbe, 0.25), 7); s.rund(-b / 2 + 6, y + 30, b - 12, 5, 2).male(dunkler(farbe, 0.15), { breite: 2.5 }); s.rund(-b / 2, y, b, 13, 4).male(farbe, { material: 'holz' }); }
const lampeTeil = s => { s.kreis(0, 0, 2.6).male('#fff', { linie: false, volumen: 0 }); };
// Sitzmöbel wie der Stuhl in kirche.js: Sitz hinter der Figur, Lehne je nach Drehung davor oder dahinter
function sitzAufbau(m, d) {
  const r = d.dreh | 0;
  if (r === 0) { m.teil('lehne', 0, 0, { tiefe: -0.06 }); m.teil('sitz', 0, 0, { tiefe: -0.04 }); }
  else if (r === 2) { m.teil('sitz', 0, 0, { tiefe: -0.04 }); m.teil('lehne', 0, 14, { tiefe: 0.05 }); }
  else m.teil('seite', 0, 0, { tiefe: -0.04, sx: r === 1 ? 1 : -1, sy: 1 });      // sy ausdrücklich: sonst folgt es sx und das Teil stünde kopf
}

// ---------- Automaten mit leuchtender Front (Getränke, Snacks) ----------
// Die Front (Leuchtfläche + Ware) wird nachts ein zweites Mal in der Leucht-Ebene gezeichnet. Die Leucht-Ebene addiert Helligkeit –
// deshalb nur mit halber Kraft, sonst wird alles weiß.
function automat({ id, name, beschreibung, farben, schein, ware, schief, detail }) {
  const oben = v => -112 - stufe(v) * 4, WX = [-22, -8, 6];
  return {
    id, name, kategorie: 'automaten', groesse: [1, 1], stufen: 3, zustand: { fuellung: 1, kauf: false }, schatten: { b: 78, h: 32, hoehe: 80, eckig: true }, beschreibung,
    teile: {
      haupt(s, v) {
        const st = stufe(v), f = stufeFarbe(v, farben), top = oben(v);
        beine(s, [-27, 27], -2, 6, F.metallDunkel, 9);
        s.rund(-36, top, 72, 2 - top, 8).male(f, { material: st === 3 ? 'metall' : undefined });
        if (st === 1) s.zug([[-33, -34], [-27, -30], [-32, -26]]).ritze(dunkler(f, 0.5), 1.8, 0.6);                        // alte Schramme
        if (st >= 2) s.rund(-36, top, 72, 9, [8, 8, 1, 1]).male(st === 3 ? F.gold : heller(f, 0.35), { breite: 2.5, material: st === 3 ? 'metall' : undefined });
        s.rund(-30, top + 12, 44, 76, 5).male(DUNKEL, { breite: 3, volumen: 0 });                                          // Schaufenster, dunkel solange nichts leuchtet
        s.rund(18, top + 14, 13, 10, 2).male(st === 3 ? F.bildschirm : F.metallDunkel, { breite: 2, volumen: 0 });         // Anzeige
        for (let i = 0; i < 3; i++) s.kreis(24.5, top + 34 + i * 9, 3.2).male(st >= 2 ? F.creme : F.metallHell, { breite: 1.8 });
        s.rund(21, top + 62, 7, 12, 2).male(F.metallDunkel, { breite: 2 }); s.zug([[24.5, top + 65], [24.5, top + 71]]).ritze(F.metallHell, 1.6, 0.9);
        s.rund(-27, -22, 54, 15, 4).male(DUNKEL, { breite: 3, volumen: 0 }); s.rund(-23, -20, 46, 5, 2).male(F.metall, { breite: 1.6 });   // Ausgabeklappe
        if (detail) detail(s, top);
      },
      front(s) { s.rund(-28, 2, 40, 72, 4).male('#fff', { linie: false, volumen: 0 }); for (const y of [26, 50, 73]) s.rund(-28, y - 1.5, 40, 3, 1).male('#b9b9b9', { linie: false, volumen: 0 }); },
      ware,
      zettel(s) { zettelMalen(s, 0, 0, 20, 16, 0, F.papier, 3); s.rund(-6, -10, 12, 4, 1).male(F.gelb, { breite: 1.4, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      const top = oben(d.v), f = null1(d.z.fuellung), n = f > 0.001 ? Math.max(1, Math.ceil(f * 9)) : 0;
      if (d.z.kauf && !d._kauf) d._kaufT = t; d._kauf = !!d.z.kauf;                                                         // Kauf: kurz rütteln
      const r = d._kaufT !== undefined ? klemme(1 - (t - d._kaufT) / 0.6, 0, 1) : 0, dx = Math.sin(t * 52) * 2.4 * r;
      m.teil('haupt', dx, 0);
      if (!n) { m.teil('zettel', dx - 8, top + 48, { dreh: 0.09 }); return; }
      const front = (ebene, alpha) => {
        m.teil('front', dx, top + 12, { ebene, alpha: ebene === EBENE.leucht ? alpha * 0.5 : alpha, ton: schein });
        for (let i = 0; i < n; i++) { const krumm = schief && i === 0; m.teil('ware', dx + WX[i % 3] + (krumm ? 2 : 0), top + 12 + 24.5 + Math.floor(i / 3) * 24 - (i > 5 ? 1 : 0) + (krumm ? -3 : 0), { ebene, alpha, ton: WAREN[i], dreh: krumm ? 0.5 : 0 }); }
      };
      front(EBENE.objekt, 1);
      const na = dunkelheit(m);
      if (na > 0.05) { const fl = 1 + Math.sin(t * 3.1 + ph(d)) * 0.03; front(EBENE.leucht, na * 0.4); m.bild('sys/licht', dx - 8, top + 50, { sx: 0.62 * fl, ebene: EBENE.leucht, ton: schein, alpha: 0.16 * na }); m.licht(-8, top + 50, 2.2, schein, na * 0.7 * fl); }
    }
  };
}

export const INNEN = [
  // =====================================================================================================
  // Kirchkaffee
  // =====================================================================================================
  {
    id: 'theke', name: 'Theke', kategorie: 'kirchkaffee', groesse: [1, 1], schatten: { b: 104, h: 36, hoehe: 44, eckig: true },
    beschreibung: 'Holztheke, ein Kästchen breit – mehrere nebeneinander ergeben einen langen Tresen. Obendrauf ein Tassenstapel und eine Spendendose in Form einer kleinen Kirche. Wer dahinter steht, schaut oben heraus.',
    teile: {
      haupt(s) {
        s.rund(-50, -54, 100, 58, 4).male(F.holz, { material: 'holz' });
        s.rund(-41, -42, 36, 36, 4).rund(5, -42, 36, 36, 4).ritze(F.holzEdel, 2.4, 0.55);
        s.rund(-50, 0, 100, 6, 2).male(F.holzDunkel, { breite: 3 });
        s.rund(-52, -68, 104, 16, 5).male(F.holzHell, { material: 'holz' });
        for (let i = 0; i < 3; i++) tasseMalen(s, -27 + (i % 2) * 1.5, -60 - i * 6.5, i === 2);
        // Spendendose: kleine Kirche mit Münzschlitz im Dach
        s.rund(27, -86, 10, 26, 2).male(F.papier, { breite: 2.5 }); s.vieleck([[25, -85], [39, -85], [32, -99]], 2).male(F.stoffRot, { breite: 2.5 }); s.punkt(32, -78, 1.8, F.blau);
        s.rund(8, -74, 22, 14, 2).male(F.papier, { breite: 2.5 }); s.vieleck([[5, -73], [33, -73], [28, -84], [10, -84]], 2).male(F.stoffRot, { breite: 2.5 });
        s.zug([[15, -79], [23, -79]]).ritze(STIL.linie, 2.2, 0.9); s.rund(16, -68, 6, 8, [3, 3, 0, 0]).male(F.holzDunkel, { breite: 1.6, volumen: 0 });
      }
    },
    aufbau(m) { m.teil('haupt', 0, 0, { tiefe: 0.05 }); }
  },
  {
    id: 'kaffeemaschine', name: 'Kaffeemaschine', kategorie: 'kirchkaffee', groesse: [1, 1], stufen: 3, zustand: { fuellung: 1, an: true }, schatten: { b: 80, h: 34, hoehe: 56, eckig: true },
    beschreibung: 'Filtermaschine auf einem Schränkchen, je Stufe größer und edler. Die Glaskanne zeigt den Füllstand (d.z.fuellung); läuft sie (d.z.an), steigt Dampf auf. Ist sie leer, blinkt das rote Lämpchen.',
    teile: {
      haupt(s, v) {
        const st = stufe(v), b = MASCHINE.b[st - 1], top = MASCHINE.top[st - 1], x0 = -b / 2 - 2, k = kanneX(st), f = stufeFarbe(v, [F.kunststoff, F.metallDunkel, F.metallHell]), mat = st === 3 ? 'metall' : undefined;
        s.rund(-36, -48, 72, 54, 5).male(stufeFarbe(v, [F.holzBlass, F.holz, F.holzEdel]), { material: 'holz' }); s.rund(-28, -38, 56, 36, 3).ritze(F.holzEdel, 2.2, 0.5); s.punkt(0, -22, 2.6, F.messing);
        s.rund(-40, -58, 80, 13, 4).male(stufeFarbe(v, [F.holzHell, F.holzHell, F.holz]), { material: 'holz' });
        s.ellipse(-29, -50, 5.5, 2).ritze(F.kaffee, 1.6, 0.6);                                                               // Kaffeerand von einer Tasse
        s.rund(x0, -64, b + 4, 9, 3).male(dunkler(f, 0.2), { breite: 3 });                                                   // Warmhalteplatte
        s.rund(x0, top, b * 0.42, -60 - top, 5).rund(x0, top, b, 18, 6).male(f, { material: mat });                          // Wassertank und Arm
        s.vieleck([[k - 10, top + 18], [k + 10, top + 18], [k + 6, -87], [k - 6, -87]], 2).male(dunkler(f, 0.3), { breite: 2.5 });   // Filter
        s.rund(x0 + 4, top + 24, 5, 22, 2).male(F.wasser, { breite: 1.6, volumen: 0 });                                      // Wasserstand
        if (st >= 2) s.rund(x0 + 12, top + 24, b * 0.42 - 16, 9, 2).male(F.bildschirm, { breite: 1.8, volumen: 0 });
        if (st === 3) { s.rund(x0, top - 3, b, 6, 3).male(F.gold, { breite: 2.5, material: 'metall' }); s.kreis(x0 + b * 0.21, -76, 6).male(F.papier, { breite: 2 }); s.zug([[x0 + b * 0.21, -76], [x0 + b * 0.21 + 3, -79.5]]).ritze(F.rot, 1.6, 1); }
      },
      kanne(s) { s.pfad(p => p.arc(11, -11, 7, -1.25, 1.25)).ziehe(F.metallDunkel, 3); s.rund(-10, -21, 20, 21, [3, 3, 7, 7]).male(F.glas, { breite: 3.5 }); },
      kaffee(s) { s.rund(-8, -16, 16, 16, [1, 1, 5, 5]).male(F.kaffee, { linie: false, volumen: 0 }); },
      glanz(s) { s.glanz(-4.5, -11, 11, 3, -1.1, 0.6); s.rund(-11, -23.5, 22, 4.5, 2).male(F.metallDunkel, { breite: 2.2 }); },
      lampe: lampeTeil
    },
    aufbau(m, d, t) {
      const st = stufe(d.v), k = kanneX(st), f = null1(d.z.fuellung), leer = f <= 0.02;
      m.teil('haupt'); m.teil('kanne', k, -64); if (!leer) m.teil('kaffee', k, -66, { sy: f }); m.teil('glanz', k, -64);
      m.teil('lampe', MASCHINE.b[st - 1] / 2 - 5, MASCHINE.top[st - 1] + 9, { ton: leer ? F.rot : F.gruen, alpha: leer ? (Math.sin(t * 7 + ph(d)) > 0 ? 1 : 0.15) : d.z.an ? 1 : 0.35 });
      if (d.z.an && !leer) m.partikel('dampf', k, -92, 1.5);
    }
  },
  {
    id: 'sandwichmaker', name: 'Sandwichmaker', kategorie: 'kirchkaffee', groesse: [1, 1], zustand: { fuellung: 1, an: false }, schatten: { b: 78, h: 30, hoehe: 44, eckig: true },
    beschreibung: 'Roter Sandwichmaker auf einem Beistelltisch, daneben der Toast-Vorrat (d.z.fuellung). Ist er an, klappt der Deckel auf und zu und es dampft kurz. Ein paar Krümel liegen daneben.',
    teile: {
      haupt(s) {
        tischchen(s, 78, -58, F.holzHell);
        for (const [x, y] of [[20, -47.5], [25, -49.5], [16, -50.5], [29, -47]]) s.punkt(x, y, 1.3, F.holzDunkel);              // Krümel
        s.rund(-33, -53, 6, 4, 1).rund(8, -53, 6, 4, 1).male(F.gummi, { breite: 2 });
        s.rund(-36, -65, 52, 12, [2, 2, 5, 5]).male(F.metallDunkel);
      },
      toast(s) { s.rund(-20, -6, 40, 6, 2.5).male(F.holzBlass, { breite: 2.2 }); s.rund(-17, -5, 34, 2, 1).male(F.gelb, { linie: false, volumen: 0 }); },
      deckel(s) { s.rund(50, -8, 9, 5, 2).male(F.gummi, { breite: 2.2 }); s.rund(0, -12, 52, 12, [7, 7, 2, 2]).male(F.stoffRot); s.rund(8, -9, 30, 3, 1.5).ritze(heller(F.stoffRot, 0.5), 2, 0.6); },
      scheibe(s) { s.rund(-9, -5, 18, 5, 2).male(F.holzBlass, { breite: 2 }); s.rund(-9, -5, 18, 5, 2).ritze(F.holz, 1.4, 0.8); },
      lampe: lampeTeil
    },
    aufbau(m, d, t) {
      const f = null1(d.z.fuellung), an = d.z.an, w = an ? Math.max(0, Math.sin(t * 1.7 + ph(d))) * 0.8 : 0, n = Math.ceil(f * 4 - 0.001);
      m.teil('haupt'); if (f > 0.02) m.teil('toast', -10, -65);
      m.teil('deckel', -36, -65, { dreh: -w });
      for (let i = 0; i < n; i++) m.teil('scheibe', 27 + (i % 2), -60 - i * 4.6);
      m.teil('lampe', 11, -59, { ton: an ? F.rot : F.metall, alpha: an ? 1 : 0.6 });
      if (an && w > 0.3) m.partikel('dampf', -8, -72, 2.4);
    }
  },
  {
    id: 'tisch', name: 'Tisch', kategorie: 'kirchkaffee', groesse: [1, 1], stufen: 2, zustand: { tassen: 0 }, zustandMax: { tassen: 3 }, schatten: { b: 88, h: 34, hoehe: 40, eckig: true },
    beschreibung: 'Stufe 1: Klapptisch. Stufe 2: Holztisch mit rot gestreifter Tischdecke. Darauf ein Kuchenteller und bis zu drei Tassen (d.z.tassen).',
    teile: {
      haupt(s, v) {
        if (stufe(v) === 1) {
          s.zug([[-30, -46], [27, 5]]).zug([[30, -46], [-27, 5]]).ziehe(F.metall, 4.5); s.punkt(0, -21, 2.4, F.metallDunkel);
          s.rund(-42, -50, 84, 6, 2).male(dunkler(F.kunststoff, 0.25), { breite: 3 }); s.rund(-43, -62, 86, 15, 5).male(F.kunststoff);
        } else {
          beine(s, [-33, 33], -30, 6, F.holzDunkel, 8);
          s.pfad(p => { p.moveTo(-43, -54); p.lineTo(43, -54); p.lineTo(43, -30); for (let i = 0; i < 6; i++) { const x = 43 - i * 14.33; p.quadraticCurveTo(x - 7.2, -19, x - 14.33, -30); } p.closePath(); }, [-43, -54, 43, -22]).male(F.papier, { material: 'stoff' });
          for (const x of [-30, -10, 10, 30]) s.zug([[x, -48], [x, -28]]).ritze(F.stoffRot, 3.2, 0.5);
          s.rund(-45, -63, 90, 16, 6).male(F.papier, { material: 'stoff' }); s.zug([[-38, -50.5], [38, -50.5]]).ritze(F.stoffRot, 2.4, 0.5);
        }
        // Kuchenteller mit einem Stück
        s.ellipse(-22, -53, 13, 4.2).male(F.papier, { breite: 2.5 }); s.rund(-29, -62, 14, 8, 2).male(F.holzBlass, { breite: 2.2 }); s.rund(-29, -64, 14, 4, 2).male(F.rosa, { breite: 2 }); s.punkt(-22, -65.5, 2, F.stoffRot);
      },
      tasse(s) { tasseMalen(s, 0, 0); }
    },
    aufbau(m, d) { m.teil('haupt'); const n = klemme(Math.round(d.z.tassen || 0), 0, 3); for (let i = 0; i < n; i++) m.teil('tasse', [29, 1, 17][i], [-57, -51, -49.5][i]); }
  },
  {
    id: 'stehtisch', name: 'Stehtisch', kategorie: 'kirchkaffee', groesse: [1, 1], schatten: { b: 60, h: 26, hoehe: 70 },
    beschreibung: 'Hoher runder Tisch mit weißer Husse, in der Mitte zusammengebunden mit einer roten Schleife.',
    teile: {
      haupt(s) {
        s.pfad(p => { p.moveTo(-32, -90); p.quadraticCurveTo(-12, -72, -9, -50); p.quadraticCurveTo(-12, -20, -26, 2); p.quadraticCurveTo(0, 10, 26, 2); p.quadraticCurveTo(12, -20, 9, -50); p.quadraticCurveTo(12, -72, 32, -90); p.closePath(); }, [-32, -90, 32, 8]).male(F.papier, { material: 'stoff' });
        s.zug([[-18, -82], [-7, -66], [-4, -54]], true).zug([[16, -82], [6, -64], [3, -54]], true).zug([[-3, -44], [-8, -22], [-15, -2]], true).zug([[4, -44], [9, -20], [13, -2]], true).ritze(STIL.linie, 1.6, 0.3);
        s.ellipse(0, -92, 35, 11).male(F.papier, { material: 'stoff' });
        s.vieleck([[9, -50], [22, -58], [22, -43]], 3).vieleck([[10, -49], [17, -38], [22, -34], [14, -36]], 1).male(F.stoffRot, { breite: 2.5 });
        s.rund(-11, -54, 22, 8, 3).male(F.stoffRot, { breite: 2.5 });
      }
    }
  },
  {
    id: 'kuchenvitrine', name: 'Kuchenvitrine', kategorie: 'kirchkaffee', groesse: [1, 1], zustand: { fuellung: 1 }, schatten: { b: 82, h: 34, hoehe: 50, eckig: true },
    beschreibung: 'Schränkchen mit Kuchenplatte unter einer Glashaube. Der Kuchen wird mit d.z.fuellung kürzer, die Kirschen werden weniger. Daneben liegt der Tortenheber.',
    teile: {
      haupt(s) {
        s.rund(-37, -48, 74, 54, 5).male(F.holzHell, { material: 'holz' }); s.rund(-29, -38, 26, 36, 3).rund(3, -38, 26, 36, 3).ritze(F.holzEdel, 2.2, 0.5); s.punkt(-6, -22, 2.2, F.messing).punkt(6, -22, 2.2, F.messing);
        s.rund(-41, -58, 82, 13, 4).male(F.creme);
        s.rund(-9, -56, 8, 5, 1).male(F.papier, { breite: 2 }); s.ellipse(-5, -57, 31, 5).male(F.papier, { breite: 2.5 });
        s.in(31, -51, -0.25, t => { t.rund(2, -1.5, 9, 3, 1.5).male(F.holzDunkel, { breite: 1.8 }); t.vieleck([[-8, -3.5], [3, -2.5], [3, 2.5], [-8, 1]], 1.5).male(F.metallHell, { breite: 1.8 }); });   // Tortenheber
      },
      kuchen(s) { s.rund(0, -15, 42, 15, 3).male(F.holzBlass, { breite: 2.5 }); s.zug([[2, -7], [40, -7]]).ritze(F.stoffRot, 2.4, 0.75); s.rund(0, -19, 42, 6, 3).male(F.papier, { breite: 2.2 }); },
      kirsche(s) { s.kreis(0, 0, 3.2).male(F.stoffRot, { breite: 1.8 }); },
      haube(s) { s.pfad(p => { p.moveTo(-28, 0); p.bezierCurveTo(-28, -46, 28, -46, 28, 0); p.closePath(); }, [-28, -36, 28, 0]).male(F.glas, { linie: false, material: 'glas' }); },
      rand(s) { s.pfad(p => { p.moveTo(-28, 0); p.bezierCurveTo(-28, -46, 28, -46, 28, 0); }, [-28, -36, 28, 0]).ritze(STIL.linie, 3.6, 1); s.kreis(0, -37, 4.2).male(F.messing, { breite: 2.5 }); s.glanz(-13, -20, 13, 3.4, -1.0, 0.75); }
    },
    aufbau(m, d) {
      const f = null1(d.z.fuellung), n = Math.round(f * 4);
      m.teil('haupt'); if (f > 0.06) m.teil('kuchen', -26, -60, { sx: f, sy: 1 }); for (let i = 0; i < n; i++) m.teil('kirsche', -20.5 + i * 10.3 * Math.max(0.6, f), -81);
      m.teil('haube', -5, -59, { alpha: 0.4 }); m.teil('rand', -5, -59);
    }
  },
  {
    id: 'kuehlschrank', name: 'Kühlschrank', kategorie: 'kirchkaffee', groesse: [1, 1], schatten: { b: 70, h: 32, hoehe: 80, eckig: true },
    beschreibung: 'Weißer Kühlschrank mit Gefrierfach. An der Tür hängen bunte Magnete und ein gelber Zettel.',
    teile: {
      haupt(s) {
        beine(s, [-24, 24], -2, 6, F.metallDunkel, 8);
        s.rund(-32, -120, 64, 120, 8).male(F.kunststoff);
        s.zug([[-32, -84], [32, -84]]).ritze(STIL.linie, 2.6, 0.7);
        s.rund(-27, -104, 5, 14, 2).rund(-27, -76, 5, 26, 2).male(F.metallHell, { breite: 2, material: 'metall' });
        zettelMalen(s, 8, -58, 20, 22, 0.1, NOTIZ, 4); s.kreis(8, -68, 3).male(F.rot, { breite: 1.8 });
        s.kreis(-6, -100, 3.4).male(F.blau, { breite: 1.8 }); s.rund(12, -103, 7, 7, 2).male(F.gruen, { breite: 1.8 }); s.kreis(22, -40, 3.2).male(F.orange, { breite: 1.8 });
      }
    }
  },
  {
    id: 'spuele', name: 'Spüle', kategorie: 'kirchkaffee', groesse: [1, 1], zustand: { an: false }, schatten: { b: 84, h: 34, hoehe: 46, eckig: true },
    beschreibung: 'Unterschrank mit Edelstahlbecken und Wasserhahn, daneben ein schiefer Turm aus benutzten Tassen. Läuft das Wasser (d.z.an), sieht man den Strahl und es spritzt.',
    teile: {
      haupt(s) {
        s.rund(-38, -50, 76, 56, 5).male(F.kunststoff); s.zug([[0, -46], [0, 2]]).ritze(STIL.linie, 2.2, 0.6); s.rund(-9, -34, 4, 12, 2).rund(5, -34, 4, 12, 2).male(F.metall, { breite: 1.8 });
        s.rund(-41, -62, 82, 15, 4).male(F.metallHell, { material: 'metall' });
        s.rund(-30, -59, 38, 9, 4).male(F.metall, { breite: 2.2 });
        s.zug([[-2, -60], [-2, -80], [-9, -86], [-16, -80], [-16, -76]], true).ziehe(F.metallHell, 4); s.rund(1, -66, 7, 4, 2).male(F.metallDunkel, { breite: 2 });
        s.in(26, -52, 0.07, t => { for (let i = 0; i < 3; i++) tasseMalen(t, (i % 2) * 2, -i * 7, false); });
        s.ellipse(27.5, -76, 4.4, 1.7).male(F.kaffee, { linie: false, volumen: 0 });
      },
      strahl(s) { s.rund(-1.6, 0, 3.2, 20, 1.6).male(F.wasser, { linie: false, volumen: 0 }); s.rund(-0.6, 1, 1.2, 18, 0.6).male(F.papier, { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { m.teil('haupt'); if (d.z.an) { m.teil('strahl', -16, -75, { sx: 1 + Math.sin(t * 17 + ph(d)) * 0.15, sy: 1, alpha: 0.9 }); m.partikel('tropfen', -16, -56, 5, { skala: 0.55 }); } }
  },

  // =====================================================================================================
  // Automaten
  // =====================================================================================================
  automat({
    id: 'getraenkeautomat', name: 'Getränkeautomat', schein: KALTLICHT, farben: [BUNT[1], F.stoffRot, F.metallDunkel],
    beschreibung: 'Automat mit leuchtender Front voller Flaschen. Je leerer (d.z.fuellung), desto weniger Flaschen; ganz leer ist er dunkel und ein Zettel klebt daran. Bei einem Kauf (d.z.kauf) rüttelt er kurz. Nachts leuchtet er. Im Rückgabefach liegt eine vergessene Münze.',
    ware(s) { s.rund(-2.2, -19, 4.4, 8, 1.5).rund(-4.6, -13, 9.2, 13, [3.5, 3.5, 2, 2]).male('#fff', { breite: 2 }); s.rund(-4.6, -8.5, 9.2, 4.5, 0).male('#c4c4c4', { linie: false, volumen: 0 }); s.rund(-2.6, -20.5, 5.2, 3, 1).male('#8a8a8a', { linie: false, volumen: 0 }); },
    detail(s) { s.rund(19, -38, 11, 9, 2).male(DUNKEL, { breite: 2, volumen: 0 }); s.kreis(25, -33, 2.6).male(F.gold, { breite: 1.4 }); }
  }),
  automat({
    id: 'snackautomat', name: 'Snackautomat', schein: F.licht, schief: true, farben: [BUNT[3], F.stoffGelb, dunkler(F.stoffLila, 0.35)],
    beschreibung: 'Automat mit leuchtender Front voller Tüten – eine hängt schief im Fach fest. Wird mit d.z.fuellung leerer, rüttelt beim Kauf (d.z.kauf) und leuchtet nachts.',
    ware(s) { s.rund(-5.5, -15, 11, 15, 2).male('#fff', { breite: 2 }); s.zug([[-5.5, -12.2], [5.5, -12.2]]).ritze('#8a8a8a', 1.4, 0.9); s.kreis(0, -5.8, 3).male('#c4c4c4', { linie: false, volumen: 0 }); }
  }),
  {
    id: 'kaffeeautomat', name: 'Kaffeeautomat', kategorie: 'automaten', groesse: [1, 1], zustand: { an: false }, schatten: { b: 76, h: 32, hoehe: 80, eckig: true },
    beschreibung: 'Brauner Heißgetränke-Automat mit Wahltasten und Ausgabenische, obendrauf ein schiefer Becherturm. Gibt er aus (d.z.an), steht ein Becher in der Nische, es dampft und das Lämpchen blinkt.',
    teile: {
      haupt(s) {
        const f = mische(F.kaffee, F.holz, 0.3);
        beine(s, [-26, 26], -2, 6, F.metallDunkel, 9);
        s.in(17, -119, 0.13, t => { for (let i = 0; i < 4; i++) { t.vieleck([[-6.5, -13 - i * 4.5], [6.5, -13 - i * 4.5], [5, 1 - i * 4.5], [-5, 1 - i * 4.5]], 1.5).male(PAPPE, { breite: 2.2 }); } });
        s.rund(-34, -118, 68, 120, 8).male(f);
        s.rund(-27, -110, 54, 31, 5).male(F.creme, { breite: 3 });
        s.in(-2, -84, 0, t => tasseMalen(t, 0, 0), 1.35); s.zug([[-7, -102], [-4, -105], [-7, -108]], true).zug([[0, -101], [3, -104], [0, -107]], true).ritze(F.kaffee, 1.8, 0.6);
        for (let i = 0; i < 4; i++) s.kreis(-18 + i * 12, -68, 4.2).male([F.creme, F.holzBlass, F.orange, F.kaffee][i], { breite: 2 });
        s.rund(-16, -57, 32, 32, 5).male(DUNKEL, { breite: 3, volumen: 0 }); s.rund(-13, -30, 26, 3, 1).male(F.metall, { linie: false, volumen: 0 }); s.rund(-3, -57, 6, 5, [0, 0, 2, 2]).male(F.metall, { breite: 1.6 });
        s.rund(22, -54, 7, 12, 2).male(F.metallDunkel, { breite: 2 }); s.zug([[25.5, -51], [25.5, -45]]).ritze(F.metallHell, 1.6, 0.9);
        s.rund(-27, -18, 54, 10, 3).ritze(dunkler(f, 0.5), 2, 0.6);
      },
      becher(s) { becherMalen(s, 0, 0); },
      lampe: lampeTeil
    },
    aufbau(m, d, t) {
      const an = d.z.an; m.teil('haupt'); if (an) { m.teil('becher', 0, -31); m.partikel('dampf', 0, -50, 1.8, { skala: 0.7 }); }
      m.teil('lampe', -25, -51, { ton: an ? F.gruen : F.metall, alpha: an ? 0.55 + 0.45 * Math.sin(t * 8 + ph(d)) : 0.6 });
    }
  },

  // =====================================================================================================
  // Foyer
  // =====================================================================================================
  {
    id: 'garderobe', name: 'Garderobe', kategorie: 'foyer', groesse: [2, 1], zustand: { fuellung: 0.5 }, schatten: { b: 176, h: 30, hoehe: 70, eckig: true },
    beschreibung: 'Kleiderstange auf zwei Ständern. Je voller (d.z.fuellung), desto mehr bunte Jacken hängen daran und schaukeln ganz leicht. Am Ende hängt ein vergessener Regenschirm.',
    teile: {
      haupt(s) {
        for (const x of [-76, 76]) { s.zug([[x - 15, 4], [x + 15, 4]]).ziehe(F.metallDunkel, 5); s.rund(x - 3, -118, 6, 121, 2).male(F.metall, { breite: 3, material: 'metall' }); }
        s.rund(-76, -20, 152, 5, 2).male(F.metall, { breite: 2.5 });
        s.rund(-84, -122, 168, 7, 3).male(F.metallHell, { material: 'metall' });
        // vergessener Regenschirm
        s.zug([[58, -108], [58, -124], [66, -126], [66, -112], [66, -44]], true).ziehe(F.holzDunkel, 2.6);
        s.vieleck([[62, -100], [70, -100], [72, -62], [66, -40], [60, -62]], 3).male(F.stoffGelb, { breite: 2.5 }); s.zug([[66, -98], [66, -46]]).ritze(dunkler(F.stoffGelb, 0.5), 1.4, 0.6); s.rund(61, -78, 10, 3.5, 1.5).male(F.papier, { breite: 1.4 });
      },
      jacke(s) {
        s.pfad(p => p.arc(0, -7, 3.5, 2.6, 6.6)).ritze(STIL.linie, 2, 0.9);
        s.rund(-18, 3, 8, 32, 4).rund(10, 3, 8, 32, 4).male('#d9d9d9', { breite: 2.5 });
        s.vieleck([[-9, -3], [9, -3], [15, 6], [13, 46], [-13, 46], [-15, 6]], 5).male('#fff', { breite: 3 });
        s.zug([[-5, -3], [0, 7], [5, -3]]).zug([[0, 7], [0, 46]]).ritze('#6a6a6a', 1.8, 0.7);
      }
    },
    aufbau(m, d, t) {
      m.teil('haupt'); const n = Math.round(null1(d.z.fuellung) * 7);
      for (let i = 0; i < n; i++) m.teil('jacke', -62 + i * 15.5, -113, { ton: JACKEN[(i * 3 + d.saat) % 7], dreh: Math.sin(t * 0.9 + i * 1.9 + ph(d)) * 0.02 });
    }
  },
  {
    id: 'infotisch', name: 'Infotisch', kategorie: 'foyer', groesse: [2, 1], schatten: { b: 172, h: 36, hoehe: 40, eckig: true },
    beschreibung: 'Tisch mit Flyer-Stapeln und einem bunten Aufsteller. Am Rand steht eine Schüssel mit Bonbons.',
    teile: {
      haupt(s) {
        beine(s, [-72, 72], -44, 6, F.holzDunkel, 8); s.rund(-78, -47, 156, 9, 3).male(F.holzDunkel, { breite: 3 });
        s.rund(-84, -61, 168, 16, 5).male(F.holzHell, { material: 'holz' });
        for (const [x, f, w] of [[-64, F.stoffBlau, -0.08], [-42, F.gelb, 0.05], [-20, F.rosa, -0.03]]) s.in(x, -52, w, t => { for (let i = 0; i < 3; i++) t.rund(-9, -4 - i * 2.2, 18, 8, 1.5).male(i === 2 ? heller(f, 0.2) : f, { breite: 1.8 }); t.zug([[-5, -6.5], [5, -6.5]]).zug([[-5, -3.5], [2, -3.5]]).ritze(STIL.linie, 1.1, 0.45); });
        // Aufsteller
        s.vieleck([[4, -52], [38, -52], [34, -100], [8, -100]], 3).male(F.papier, { breite: 3 });
        s.rund(11, -95, 20, 12, 2).male(F.stoffBlau, { breite: 1.6 }); s.kreis(17, -77, 5).male(F.gelb, { breite: 1.6 }); s.zug([[26, -79], [31, -79]]).zug([[26, -75], [31, -75]]).zug([[11, -66], [31, -66]]).zug([[11, -61], [26, -61]]).ritze(STIL.linie, 1.4, 0.45);
        // Bonbonschüssel
        for (const [x, y, f] of [[56, -64, F.rot], [62, -66, F.gelb], [68, -64, F.gruen], [59, -68, F.orange], [65, -69, F.rosa]]) s.kreis(x, y, 3.2).male(f, { breite: 1.6 });
        s.pfad(p => { p.moveTo(48, -62); p.quadraticCurveTo(62, -40, 76, -62); p.closePath(); }, [48, -62, 76, -50]).male(F.glas, { breite: 2.5, material: 'glas' });
      }
    }
  },
  {
    id: 'schirmstaender', name: 'Schirmständer', kategorie: 'foyer', groesse: [1, 1], schatten: { b: 44, h: 20, hoehe: 30 },
    beschreibung: 'Metallständer mit drei Regenschirmen. Darunter hat sich eine kleine Pfütze gebildet.',
    teile: {
      haupt(s) {
        s.klecks(12, 5, 17, 5, { saat: 4, staerke: 0.2 }).male(F.wasser, { breite: 2, volumen: 0 }); s.glanz(8, 4, 7, 1.6, 0, 0.6);
        s.ellipse(0, -34, 17, 5).male(DUNKEL, { breite: 3, volumen: 0 });
        const schirm = (x, w, f, griff) => s.in(x, -30, w, t => { t.zug([[0, 0], [0, -50], [griff * 3, -56], [griff * 7, -52], [griff * 7, -47]], true).ziehe(F.holzDunkel, 2.6); t.vieleck([[-5, -40], [5, -40], [3, 0], [-3, 0]], 3).male(f, { breite: 2.5 }); t.zug([[0, -38], [0, -2]]).ritze(dunkler(f, 0.5), 1.4, 0.6); });
        schirm(-7, -0.22, F.stoffRot, -1); schirm(8, 0.26, F.stoffBlau, 1); schirm(0, 0.03, F.stoffGruen, 1);
        s.rund(-17, -34, 34, 38, [2, 2, 7, 7]).male(F.metallDunkel, { material: 'metall' }); s.rund(-17, -37, 34, 6, 3).male(F.metall, { breite: 2.5 });
        for (const x of [-9, 0, 9]) s.rund(x - 2, -24, 4, 18, 2).male(DUNKEL, { linie: false, volumen: 0 });
      }
    }
  },
  {
    id: 'fussmatte', name: 'Fußmatte', kategorie: 'foyer', groesse: [1, 1], ebene: EBENE.boden,
    beschreibung: 'Borstige Fußmatte mit Herz, liegt flach auf dem Boden. Jemand hat zwei matschige Fußabdrücke hinterlassen.',
    teile: {
      haupt(s) {
        const f = mische(F.holz, F.holzBlass, 0.35);
        s.rund(-42, -64, 84, 56, 7).male(F.holzDunkel, { breite: 3, volumen: 0.08 });
        s.rund(-36, -58, 72, 44, 4).male(f, { breite: 2, material: 'stoff', volumen: 0.08 });
        s.pfad(p => { p.moveTo(-8, -26); p.bezierCurveTo(-30, -38, -18, -54, -8, -43); p.bezierCurveTo(2, -54, 14, -38, -8, -26); p.closePath(); }, [-24, -50, 8, -26]).male(F.stoffRot, { breite: 2, volumen: 0 });
        for (const [x, y, w] of [[18, -44, 0.25], [27, -28, 0.1]]) s.in(x, y, w, t => { t.ellipse(0, -3, 3.6, 5.5).kreis(0, 6, 2.8).male(dunkler(F.erde, 0.15), { linie: false, volumen: 0 }); });
      }
    }
  },
  {
    id: 'pinnwand', name: 'Pinnwand', kategorie: 'foyer', groesse: [1, 1], schatten: { b: 80, h: 18, hoehe: 70, eckig: true },
    beschreibung: 'Stehende Korkwand voller bunter Zettel und einem Foto. Ein Zettel hängt schief an nur einer Nadel.',
    teile: {
      haupt(s) {
        for (const x of [-30, 30]) { s.zug([[x - 11, 4], [x + 11, 4]]).ziehe(F.holzDunkel, 5); s.rund(x - 3.5, -62, 7, 64, 2).male(F.holzDunkel, { breite: 3 }); }
        s.rund(-41, -126, 82, 68, 5).male(F.holz, { material: 'holz' });
        s.rund(-35, -120, 70, 56, 3).male(KORK, { breite: 2.5, material: 'putz' });
        zettelMalen(s, -21, -106, 20, 18, -0.05, F.papier, 3); s.punkt(-21, -113, 2.2, F.rot);
        zettelMalen(s, 3, -108, 18, 16, 0.04, NOTIZ, 3); s.punkt(3, -114, 2.2, F.blau);
        s.in(22, -103, 0.06, t => { t.rund(-9, -8, 18, 16, 1.5).male(F.papier, { breite: 2 }); t.rund(-7, -6, 14, 10, 1).male(F.wasser, { linie: false, volumen: 0 }); t.ellipse(-1, 4, 9, 4).male(F.laub, { linie: false, volumen: 0 }); t.punkt(3, -3, 2, F.gelb); }); s.punkt(22, -110, 2.2, F.gruen);
        zettelMalen(s, -19, -80, 22, 16, 0.03, heller(F.bildschirm, 0.3), 3); s.punkt(-19, -86, 2.2, F.orange);
        s.in(12, -88, 0, t => zettelMalen(t, 5, 9, 20, 18, 0.38, heller(F.rosa, 0.25), 3)); s.punkt(11.5, -86.5, 2.2, F.rot);
      }
    }
  },
  {
    id: 'sofa', name: 'Sofa', kategorie: 'foyer', groesse: [2, 1], varianten: { farbe: ['rot', 'blau', 'gruen'] }, sitzplatz: true, schatten: { b: 184, h: 40, hoehe: 30, eckig: true },
    beschreibung: 'Gemütliches Zweisitzer-Sofa in drei Farben (v.farbe) mit dicken Armlehnen. In der Ecke lehnt ein gelbes Kissen.',
    bereite(d) { if (d.v.farbe === undefined) d.v.farbe = ['rot', 'blau', 'gruen'][d.saat % 3]; },
    teile: {
      lehne(s, v) { const f = STOFF[v.farbe] || STOFF.rot; s.rund(-80, -78, 160, 56, 16).male(f, { material: 'stoff' }); s.zug([[0, -72], [0, -42]]).ritze(dunkler(f, 0.5), 2.2, 0.45); },
      sitz(s, v) {
        const f = STOFF[v.farbe] || STOFF.rot;
        beine(s, [-76, 76], -4, 6, F.holzDunkel, 9);
        s.rund(-72, -43, 144, 24, 8).male(heller(f, 0.1), { material: 'stoff' }); s.zug([[0, -41], [0, -23]]).ritze(dunkler(f, 0.5), 2.2, 0.45);
        s.rund(-78, -23, 156, 22, 6).male(dunkler(f, 0.12), { material: 'stoff' });
        s.rund(-92, -60, 24, 60, 11).rund(68, -60, 24, 60, 11).male(f, { material: 'stoff' });
        s.in(-54, -50, -0.22, t => { t.rund(-13, -12, 26, 24, 7).male(v.farbe === 'gelb' ? F.creme : F.stoffGelb, { breite: 3, material: 'stoff' }); t.punkt(0, 0, 2, F.creme); });
      }
    },
    aufbau(m) { m.teil('lehne', 0, 0, { tiefe: -0.06 }); m.teil('sitz', 0, 0, { tiefe: -0.04 }); }
  },
  {
    id: 'sessel', name: 'Sessel', kategorie: 'foyer', groesse: [1, 1], sitzplatz: true, schatten: { b: 84, h: 36, hoehe: 30, eckig: true },
    beschreibung: 'Dicker Ohrensessel in Ocker. Über der Lehne liegt ein weißes Spitzendeckchen wie bei Oma.',
    teile: {
      lehne(s) { const f = dunkler(F.stoffGelb, 0.1); s.rund(-30, -88, 60, 64, 18).male(f, { material: 'stoff' }); s.bausch([[-15, -75, 5], [-5, -73, 5], [5, -73, 5], [15, -75, 5]]).rund(-20, -90, 40, 14, 5).male(F.papier, { breite: 2.2 }); for (const x of [-10, 0, 10]) s.punkt(x, -80, 1.4, F.creme); },
      sitz(s) {
        const f = dunkler(F.stoffGelb, 0.1);
        beine(s, [-30, 30], -4, 6, F.holzDunkel, 8);
        s.rund(-26, -43, 52, 22, 8).male(heller(f, 0.12), { material: 'stoff' });
        s.rund(-32, -24, 64, 23, 6).male(dunkler(f, 0.12), { material: 'stoff' });
        s.rund(-42, -58, 19, 58, 9).rund(23, -58, 19, 58, 9).male(f, { material: 'stoff' });
      }
    },
    aufbau(m) { m.teil('lehne', 0, 0, { tiefe: -0.06 }); m.teil('sitz', 0, 0, { tiefe: -0.04 }); }
  },
  {
    id: 'stehlampe', name: 'Stehlampe', kategorie: 'foyer', groesse: [1, 1], zustand: { an: true }, schatten: { b: 38, h: 16, hoehe: 12 },
    beschreibung: 'Stehlampe mit Stoffschirm. Ist sie an (d.z.an), glimmt der Schirm und nachts wirft sie einen warmen Lichtkreis. Die Zugkordel pendelt leicht.',
    teile: {
      haupt(s) { s.ellipse(0, 1, 17, 6).male(F.metallDunkel); s.rund(-2.5, -104, 5, 104, 2).male(F.messing, { breite: 3, material: 'metall' }); },
      schirm(s) { s.vieleck([[-13, -24], [13, -24], [25, 12], [-25, 12]], 5).male(F.creme, { material: 'stoff' }); s.zug([[-21, 7], [21, 7]]).ritze(F.messing, 2.6, 0.8); },
      hell(s) { s.vieleck([[-13, -24], [13, -24], [25, 12], [-25, 12]], 5).male('#fff', { linie: false, volumen: 0 }); },
      kordel(s) { s.zug([[0, 0], [0, 15]]).ritze(STIL.linie, 1.6, 0.9); s.kreis(0, 17, 2.6).male(F.messing, { breite: 1.6 }); }
    },
    aufbau(m, d, t) {
      const y = -114, n = dunkelheit(m);
      m.teil('haupt'); m.teil('kordel', 10, y + 11, { dreh: Math.sin(t * 1.3 + ph(d)) * 0.13 }); m.teil('schirm', 0, y);
      if (d.z.an) { const fl = 1 + Math.sin(t * 2.3 + ph(d)) * 0.02; m.teil('hell', 0, y, { ebene: EBENE.leucht, ton: WARMLICHT, alpha: 0.28 + 0.42 * n }); if (n > 0.05) { m.bild('sys/licht', 0, y + 2, { sx: 0.8 * fl, ebene: EBENE.leucht, ton: WARMLICHT, alpha: 0.45 * n }); m.licht(0, -64, 3.2, WARMLICHT, n * fl); } }
    }
  },
  {
    id: 'teppich_rund', name: 'Runder Teppich', kategorie: 'foyer', groesse: [2, 2], varianten: { farbe: ['rot', 'blau', 'gruen'] }, ebene: EBENE.boden,
    beschreibung: 'Runder Teppich mit Ringmuster in drei Farben (v.farbe), liegt flach auf dem Boden. Am Rand ein kleiner Kaffeefleck.',
    bereite(d) { if (d.v.farbe === undefined) d.v.farbe = ['rot', 'blau', 'gruen'][d.saat % 3]; },
    teile: {
      haupt(s, v) {
        const f = STOFF[v.farbe] || STOFF.rot;
        s.kreis(0, -86, 92).male(f, { breite: 3.5, material: 'stoff', volumen: 0.08 });
        s.kreis(0, -86, 80).ritze(F.creme, 4, 0.85);
        s.kreis(0, -86, 58).male(heller(f, 0.2), { breite: 2, material: 'stoff', volumen: 0.06 });
        s.kreis(0, -86, 44).ritze(F.creme, 3, 0.8);
        s.kreis(0, -86, 22).male(f, { breite: 2, volumen: 0.06 }); for (let i = 0; i < 8; i++) s.punkt(Math.cos(i * 0.7854) * 33, -86 + Math.sin(i * 0.7854) * 33, 3, F.creme);
        s.klecks(52, -40, 9, 6, { saat: 3, staerke: 0.25 }).male(dunkler(f, 0.4), { linie: false, volumen: 0 });
      }
    }
  },
  {
    id: 'wanduhr', name: 'Standuhr', kategorie: 'foyer', groesse: [1, 1], schatten: { b: 56, h: 26, hoehe: 90, eckig: true },
    beschreibung: 'Hohe Standuhr aus dunklem Holz. Das Pendel schwingt hinter dem Fenster, der Minutenzeiger wandert. An der Seite hängt der Aufziehschlüssel an einem roten Band.',
    teile: {
      haupt(s) {
        s.rund(-25, -8, 50, 14, 3).male(F.holzEdel, { material: 'holz' });
        s.rund(-20, -98, 40, 92, 4).male(F.holzDunkel, { material: 'holz' });
        s.rund(-13, -90, 26, 70, 6).male(dunkler(F.holzEdel, 0.55), { breite: 2.5, volumen: 0 });
        s.rund(-26, -146, 52, 52, [16, 16, 4, 4]).male(F.holzEdel, { material: 'holz' }); s.rund(-29, -100, 58, 7, 3).male(F.holzEdel, { breite: 3 });
        s.kreis(0, -119, 18).male(F.gold, { breite: 3 }); s.kreis(0, -119, 14.5).male(F.papier, { breite: 1.8, volumen: 0.08 });
        for (let i = 0; i < 12; i++) s.punkt(Math.sin(i * 0.5236) * 11.5, -119 - Math.cos(i * 0.5236) * 11.5, i % 3 ? 0.8 : 1.5, STIL.linie);
        s.zug([[20, -74], [25, -60]]).ritze(F.stoffRot, 1.8, 1); s.kreis(26, -56, 3.4).male(F.gold, { breite: 1.6 }); s.punkt(26, -56, 1.3, F.holzDunkel); s.zug([[26, -52], [26, -43]]).zug([[26, -45], [29, -45]]).ziehe(F.gold, 2, { linie: STIL.linie });
      },
      pendel(s) { s.zug([[0, 0], [0, 34]]).ziehe(F.messing, 2.2); s.kreis(0, 38, 6.5).male(F.gold, { breite: 2.5, material: 'metall' }); },
      minute(s) { s.zug([[0, 2], [0, -12]]).ziehe(STIL.linie, 2, { linie: false }); },
      stunde(s) { s.zug([[0, 1.5], [0, -7.5]]).ziehe(STIL.linie, 3, { linie: false }); s.punkt(0, 0, 2.2, F.messing); }
    },
    aufbau(m, d, t) { m.teil('haupt'); m.teil('pendel', 0, -88, { dreh: Math.sin(t * 2.8 + ph(d)) * 0.15 }); m.teil('minute', 0, -119, { dreh: t * 0.105 + ph(d) }); m.teil('stunde', 0, -119, { dreh: 1.1 + t * 0.00875 }); }
  },
  {
    id: 'buecherregal', name: 'Bücherregal', kategorie: 'foyer', groesse: [1, 1], schatten: { b: 78, h: 30, hoehe: 90, eckig: true },
    beschreibung: 'Hohes Holzregal voller bunter Buchrücken. Ein Buch liegt quer auf den anderen, eins lehnt schräg.',
    teile: {
      haupt(s) {
        const z = zufall(77), farben = [F.stoffRot, F.stoffBlau, F.stoffGruen, F.stoffGelb, F.stoffLila, F.orange, F.creme, F.tanne, F.holzEdel];
        s.rund(-37, -132, 74, 136, 5).male(F.holz, { material: 'holz' });
        for (let r = 0; r < 4; r++) {
          const y0 = -126 + r * 32, y1 = y0 + 27; let x = -29.5, ende = r === 1 ? 4 : 29;
          s.rund(-31, y0, 62, 27, 2).male(dunkler(F.holz, 0.5), { breite: 2.2, volumen: 0 });
          while (true) { const b = z.zwischen(5, 8.5), h = z.zwischen(17, 23.5), f = z.wahl(farben); if (x + b > ende) break; s.rund(x, y1 - h, b, h, 1.5).male(f, { breite: 1.5 }); s.rund(x + 1, y1 - h + 3, b - 2, 2, 0).male(heller(f, 0.45), { linie: false, volumen: 0 }); x += b + 1.6; }
          if (r === 1) { s.rund(6, y1 - 7, 22, 7, 1.5).male(F.stoffRot, { breite: 1.5 }); s.rund(8, y1 - 13, 19, 6, 1.5).male(F.stoffBlau, { breite: 1.5 }); s.rund(24, y1 - 11, 2, 2, 0).male(F.gold, { linie: false, volumen: 0 }); }
          else if (r === 3) s.in(x + 3, y1, 0.3, t => t.rund(-3, -19, 6, 19, 1.5).male(F.stoffGruen, { breite: 1.5 }));
        }
      }
    }
  },

  // =====================================================================================================
  // Toiletten
  // =====================================================================================================
  {
    id: 'wc_kabine', name: 'WC-Kabine', kategorie: 'toiletten', groesse: [1, 1], zustand: { besetzt: false }, schatten: { b: 90, h: 36, hoehe: 90, eckig: true },
    beschreibung: 'Kabine von schräg vorn. Frei: Tür halb offen, grünes Schildchen, man sieht das WC. Besetzt (d.z.besetzt): Tür zu, rotes Schildchen. Die Tür schwingt weich. Unter der Tür lugt ein Zipfel Klopapier hervor.',
    teile: {
      haupt(s) {
        beine(s, [-37, 37], -10, 6, F.metall, 6);
        s.rund(-43, -134, 86, 128, 5).male(MINT);
        s.rund(-33, -122, 66, 114, 2).male(dunkler(F.creme, 0.22), { breite: 2.5, volumen: 0 });
        for (let y = -104; y < -10; y += 18) s.zug([[-33, y], [33, y]]).ritze(F.papier, 1.4, 0.5);
        s.rund(-13, -84, 26, 24, 4).male(F.papier, { breite: 2.5 }); s.rund(-4, -88, 8, 5, 2).male(F.metallHell, { breite: 1.6 });
        s.vieleck([[-11, -50], [11, -50], [7, -12], [-7, -12]], 4).male(F.papier, { breite: 2.5 }); s.ellipse(0, -52, 14, 8).male(F.papier, { breite: 2.5 }); s.ellipse(0, -52, 8.5, 4.5).male(dunkler(F.papier, 0.25), { breite: 1.6, volumen: 0 });
        s.rund(19, -66, 9, 9, 3).male(F.papier, { breite: 2 }); s.punkt(23.5, -61.5, 1.6, STIL.linie);
        s.rund(-45, -138, 90, 12, 4).male(dunkler(MINT, 0.18));
        s.in(22, -8, 0.12, t => { t.rund(-4.5, -3, 9, 15, 1.5).male(F.papier, { breite: 2 }); t.zug([[-4.5, 4], [4.5, 4]]).ritze(STIL.linie, 1, 0.45); });
      },
      tuer(s) { s.rund(0, -122, 66, 112, 3).male(F.kunststoff); s.rund(7, -114, 52, 44, 3).rund(7, -62, 52, 44, 3).ritze(STIL.linie, 1.8, 0.3); s.rund(51, -70, 9, 5, 2).male(F.metallHell, { breite: 2 }); },
      schild(s) { s.kreis(0, 0, 4.6).male('#fff', { breite: 2, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      const ziel = d.z.besetzt ? 0 : 1, dt = klemme(t - (d._t ?? t), 0, 0.1); d._t = t;
      d._offen = d._offen === undefined ? ziel : naehern(d._offen, ziel, 6, dt);                 // Öffnungsgrad nähert sich weich dem Ziel
      const sx = 1 - 0.56 * d._offen, g = 1 - 0.14 * d._offen;
      m.teil('haupt'); m.teil('tuer', -33, 0, { sx, sy: 1, ton: [g, g, g] });
      m.teil('schild', -33 + 55.5 * sx, -80, { ton: d.z.besetzt ? F.rot : F.gruen, sx: 0.6 + 0.4 * sx, sy: 1 });
    }
  },
  {
    id: 'waschbecken', name: 'Waschbecken', kategorie: 'toiletten', groesse: [1, 1], zustand: { an: false }, schatten: { b: 76, h: 30, hoehe: 90, eckig: true },
    beschreibung: 'Waschbecken vor einer gefliesten Rückwand mit Spiegel und rosa Seifenspender, aus dem zwei Seifenblasen aufsteigen. Läuft das Wasser (d.z.an), sieht man den Strahl und Tropfen spritzen.',
    teile: {
      haupt(s) {
        s.rund(-36, -136, 72, 140, 5).male(FLIESE);
        for (let y = -118; y < 0; y += 18) s.zug([[-36, y], [36, y]]).ritze(F.papier, 1.6, 0.8); for (const x of [-18, 0, 18]) s.zug([[x, -136], [x, 4]]).ritze(F.papier, 1.6, 0.8);
        s.rund(-23, -130, 46, 48, 9).male(F.metallHell, { breite: 3 }); s.rund(-19, -126, 38, 40, 6).male(F.glas, { breite: 1.8, material: 'glas' });
        s.vieleck([[-9, -46], [9, -46], [12, 4], [-12, 4]], 3).male(F.papier);
        s.rund(-4, -80, 8, 14, 3).male(F.metallHell, { breite: 2.5, material: 'metall' }); s.punkt(-11, -68, 2.4, F.blau).punkt(11, -68, 2.4, F.rot);
        s.rund(-32, -66, 64, 24, [5, 5, 16, 16]).male(F.papier); s.ellipse(0, -62, 24, 5).male(dunkler(F.papier, 0.16), { breite: 2, volumen: 0 });
        s.rund(23.5, -86, 4, 6, 1).rund(21.5, -88, 9, 3, 1.5).male(F.metallDunkel, { breite: 1.8 }); s.rund(20, -80, 11, 15, 3).male(F.rosa, { breite: 2.5 });
        s.kreis(31, -94, 3.4).male(KALTLICHT, { breite: 1.4, volumen: 0 }); s.kreis(27, -103, 2.2).male(KALTLICHT, { breite: 1.2, volumen: 0 });
      },
      strahl(s) { s.rund(-1.6, 0, 3.2, 13, 1.6).male(F.wasser, { linie: false, volumen: 0 }); s.rund(-0.6, 1, 1.2, 11, 0.6).male(F.papier, { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { m.teil('haupt'); if (d.z.an) { m.teil('strahl', 0, -76, { sx: 1 + Math.sin(t * 17 + ph(d)) * 0.15, sy: 1, alpha: 0.9 }); m.partikel('tropfen', 0, -62, 5, { skala: 0.55 }); } }
  },
  {
    id: 'handtuchspender', name: 'Handtuchspender', kategorie: 'toiletten', groesse: [1, 1], schatten: { b: 44, h: 18, hoehe: 60 },
    beschreibung: 'Papierhandtuch-Spender auf einem Ständer; das nächste Tuch hängt heraus und wippt leicht. Ein zerknülltes Tuch hat den Mülleimer verfehlt und liegt am Boden.',
    teile: {
      haupt(s) {
        s.klecks(26, 1, 8, 6.5, { saat: 9, beulen: 6, staerke: 0.24 }).male(F.papier, { breite: 2.2 }); s.zug([[22, 0], [26, 2], [30, -2]]).ritze(STIL.linie, 1.2, 0.45);
        s.ellipse(0, 2, 18, 6).male(F.metallDunkel); s.rund(-3, -80, 6, 82, 2).male(F.metall, { breite: 3, material: 'metall' });
        s.rund(-25, -122, 50, 44, 7).male(F.kunststoff); s.rund(-25, -122, 50, 10, [7, 7, 2, 2]).male(F.stoffBlau, { breite: 2.5 });
        s.rund(-4.5, -106, 9, 20, 3).male(F.glas, { breite: 1.8 }); s.rund(-2.5, -98, 5, 10, 1).male(F.papier, { linie: false, volumen: 0 });
        s.rund(-17, -83, 34, 4, 2).male(DUNKEL, { linie: false, volumen: 0 });
      },
      tuch(s) { s.vieleck([[-12, 0], [12, 0], [13, 18], [-11, 15]], 1.5).male(F.papier, { breite: 2.2 }); s.zug([[-9, 6], [10, 7]]).ritze(STIL.linie, 1, 0.35); }
    },
    aufbau(m, d, t) { m.teil('haupt'); m.teil('tuch', 0, -80, { dreh: Math.sin(t * 1.5 + ph(d)) * 0.05 }); }
  },
  {
    id: 'wickeltisch', name: 'Wickeltisch', kategorie: 'toiletten', groesse: [1, 1], schatten: { b: 88, h: 34, hoehe: 46, eckig: true },
    beschreibung: 'Kommode mit weicher Wickelauflage, in den Fächern Handtücher und Windeln. Obendrauf sitzt eine gelbe Quietscheente.',
    teile: {
      haupt(s) {
        s.rund(-40, -52, 80, 58, 5).male(F.holzHell, { material: 'holz' });
        s.rund(-34, -44, 31, 20, 2).rund(3, -44, 31, 20, 2).rund(-34, -20, 68, 19, 2).male(dunkler(F.holzHell, 0.45), { breite: 2.2, volumen: 0 });
        s.rund(-31, -31, 25, 7, 3).male(F.papier, { breite: 1.8 }); s.rund(-31, -38, 25, 7, 3).male(F.rosa, { breite: 1.8 }); s.rund(7, -40, 23, 16, 2).male(F.stoffBlau, { breite: 1.8 }); s.kreis(18.5, -32, 4).male(F.papier, { breite: 1.4 });
        s.rund(-30, -15, 34, 14, 4).male(F.holzBlass, { breite: 2, material: 'stoff' }); s.rund(10, -13, 9, 12, 3).rund(21, -13, 9, 12, 3).male(F.papier, { breite: 1.8 });
        s.rund(-45, -78, 14, 24, 6).rund(31, -78, 14, 24, 6).male(dunkler(MINT, 0.08), { material: 'stoff' });
        s.rund(-42, -68, 84, 18, [6, 6, 4, 4]).male(MINT, { material: 'stoff' }); for (const [x, y] of [[-24, -62], [-10, -57], [4, -62], [-17, -55], [18, -57]]) s.punkt(x, y, 1.8, F.papier);
        s.ellipse(11, -72, 8, 5.5).male(F.gelb, { breite: 2.2 }); s.vieleck([[21, -80], [27, -78.5], [21, -77]], 1).male(F.orange, { breite: 1.6 }); s.kreis(17, -79, 5).male(F.gelb, { breite: 2.2 }); s.punkt(18.5, -80, 1.2, STIL.linie);
      }
    }
  },

  // =====================================================================================================
  // Lager
  // =====================================================================================================
  {
    id: 'regal', name: 'Regal', kategorie: 'lager', groesse: [1, 1], stufen: 2, zustand: { fuellung: 0.6 }, schatten: { b: 88, h: 32, hoehe: 90, eckig: true },
    beschreibung: 'Metallregal. Stufe 1: schlicht mit Holzböden, Stufe 2: Schwerlastregal mit einem Fach mehr. Je voller (d.z.fuellung), desto mehr Kartons und Kaffeepackungen. Ein Karton trägt einen Schneeflocken-Aufkleber.',
    teile: {
      haupt(s, v) {
        const st = stufe(v), pf = st === 1 ? F.metall : F.stoffBlau, br = st === 1 ? F.holzBlass : F.orange;
        if (st === 1) s.zug([[-37, -118], [37, -8]]).ritze(F.metallDunkel, 2.4, 0.45);
        for (const x of [-39, 39]) s.rund(x - 3.5, -126, 7, 132, 2).male(pf, { breite: 3, material: st === 2 ? 'metall' : undefined });
        for (const y of [-122, -84, -46, -8]) s.rund(-43, y, 86, st === 1 ? 5 : 7, 2).male(br, { breite: 3 });
      },
      karton(s) { kartonMalen(s, 0, 0, 22, 21); },
      schnee(s) {
        kartonMalen(s, 0, 0, 23, 24, mische(KARTON, F.holz, 0.25)); s.rund(-7, -14, 14, 12, 2).male(KALTLICHT, { breite: 1.4, volumen: 0 });
        for (let i = 0; i < 3; i++) s.zug([[Math.cos(i * 1.047) * 4.4, -8 + Math.sin(i * 1.047) * 4.4], [-Math.cos(i * 1.047) * 4.4, -8 - Math.sin(i * 1.047) * 4.4]]).ritze(F.blau, 1.5, 1);
      },
      kaffee(s) { for (const x of [-6.5, 6.5]) { s.rund(x - 5.5, -20, 11, 20, 2).male(F.holzEdel, { breite: 2 }); s.rund(x - 5.5, -13, 11, 5, 0).male(F.gold, { linie: false, volumen: 0 }); s.rund(x - 4.5, -23, 9, 4, 1.5).male(dunkler(F.holzEdel, 0.2), { breite: 1.6 }); } }
    },
    aufbau(m, d) {
      const st = stufe(d.v), plaetze = st === 1 ? 9 : 12, n = Math.round(null1(d.z.fuellung) * plaetze), art = ['schnee', 'kaffee', 'karton', 'karton', 'karton', 'kaffee', 'kaffee', 'karton', 'karton', 'karton', 'kaffee', 'karton'];
      m.teil('haupt'); for (let i = 0; i < n; i++) m.teil(art[i], [-25, 0, 25][i % 3], [-8, -46, -84, -122][Math.floor(i / 3)]);
    }
  },
  {
    id: 'kartonstapel', name: 'Kartonstapel', kategorie: 'lager', groesse: [1, 1], varianten: { hoehe: [1, 2, 3] }, schatten: { b: 72, h: 30, hoehe: 40, eckig: true },
    beschreibung: 'Ein bis drei gestapelte Kartons (v.hoehe), leicht versetzt. Auf dem untersten kleben zwei „oben“-Pfeile – einer davon verkehrt herum.',
    bereite(d) { if (d.v.hoehe === undefined) d.v.hoehe = 1 + d.saat % 3; },
    teile: {
      haupt(s, v) {
        const n = klemme(v.hoehe || 2, 1, 3);
        for (let i = 0; i < n; i++) kartonMalen(s, [0, -5, 4][i], 4 - [0, 36, 68][i], [66, 56, 46][i], [36, 32, 28][i], i === 1 ? mische(KARTON, F.holz, 0.25) : KARTON);
        s.zug([[19, -6], [19, -18]]).zug([[15, -14], [19, -19], [23, -14]]).zug([[27, -18], [27, -6]]).zug([[23, -10], [27, -5], [31, -10]]).ritze(STIL.linie, 2, 0.65);
      }
    }
  },
  {
    id: 'sackkarre', name: 'Sackkarre', kategorie: 'lager', groesse: [1, 1], schatten: { b: 60, h: 22, hoehe: 40 },
    beschreibung: 'Rote Sackkarre von der Seite, mit großem Gummirad. Auf der Schaufel steht noch ein vergessenes Päckchen.',
    teile: {
      haupt(s) {
        s.zug([[-36, 3], [-2, 3]]).ziehe(F.metall, 4.5);
        kartonMalen(s, -21, 0, 26, 22);
        s.zug([[4, -22], [18, -30]]).zug([[10, -52], [22, -58]]).ziehe(F.stoffRot, 3.5);
        s.zug([[-4, 3], [18, -98]]).zug([[10, -4], [28, -92]]).ziehe(F.stoffRot, 5);
        s.zug([[18, -98], [22, -110], [34, -108]], true).ziehe(F.gummi, 5.5);
        s.kreis(8, -7, 13).male(F.gummi); s.kreis(8, -7, 5.5).male(F.metallHell, { breite: 2 }); s.punkt(8, -7, 1.8, F.metallDunkel);
      }
    }
  },
  {
    id: 'putzwagen', name: 'Putzwagen', kategorie: 'lager', groesse: [1, 1], schatten: { b: 64, h: 26, hoehe: 30 },
    beschreibung: 'Blauer Rolleimer mit gelber Presse und Wischmopp. Über dem Rand hängt ein rosa Gummihandschuh.',
    teile: {
      haupt(s) {
        rollen(s, [-19, 19], 3, 4.5);
        s.zug([[13, -44], [30, -122]]).ziehe(F.holzBlass, 4);
        s.vieleck([[-29, -44], [29, -44], [24, 1], [-24, 1]], 5).male(F.stoffBlau);
        s.ellipse(-4, -44, 23, 4).male(F.wasser, { breite: 2, volumen: 0 }); s.punkt(-14, -45, 2.4, F.papier).punkt(-9, -43.5, 1.8, F.papier).punkt(-18, -43, 1.6, F.papier);
        s.rund(-32, -50, 64, 9, 4).male(heller(F.stoffBlau, 0.18));
        s.rund(2, -62, 28, 14, 4).male(F.stoffGelb); s.rund(7, -58, 18, 3, 1.5).male(dunkler(F.stoffGelb, 0.4), { linie: false, volumen: 0 });
        s.bausch([[8, -45, 4.5], [14, -43, 5], [20, -44, 4.5], [25, -46, 4]]).male(F.stoffGrau, { breite: 2.2 });
        s.in(-25, -48, 0.08, t => { t.bausch([[-4, 16, 2.6], [-0.5, 18, 2.6], [3, 17.5, 2.6], [6, 14, 2.6]]).rund(-6, -2, 12, 17, 4).male(F.rosa, { breite: 2.2 }); });
        s.zug([[-10, -22], [10, -22]]).ritze(heller(F.stoffBlau, 0.5), 2.4, 0.6);
      }
    }
  },
  {
    id: 'leiter', name: 'Leiter', kategorie: 'lager', groesse: [1, 1], schatten: { b: 70, h: 26, hoehe: 70, eckig: true },
    beschreibung: 'Aufgeklappte Stehleiter aus Aluminium mit roter Plattform. Über einer Sprosse hängt ein Putzlappen.',
    teile: {
      haupt(s) {
        s.zug([[2, -112], [30, 0]]).zug([[10, -112], [40, -4]]).ziehe(F.metall, 3.6); s.zug([[16, -40], [-2, -40]]).ritze(STIL.linie, 2, 0.7);
        for (let i = 0; i < 4; i++) { const u = (i + 0.8) / 4.9, y = 4 - u * 116; s.rund(-27 + u * 12 - 1, y - 3, 42 - u * 20 + 2, 6, 2).male(F.metallHell, { breite: 2.5, material: 'metall' }); }
        s.vieleck([[-12, -72], [0, -72], [1, -56], [-5, -52], [-11, -57]], 2).male(F.stoffRot, { breite: 2.2 });
        s.zug([[-27, 4], [-15, -112]]).zug([[15, 4], [7, -112]]).ziehe(F.metallHell, 5);
        s.rund(-19, -119, 30, 9, 3).male(F.stoffRot);
        for (const x of [-27, 15]) s.rund(x - 4, 1, 8, 5, 2).male(F.gummi, { breite: 2 });
      }
    }
  },

  // =====================================================================================================
  // Büro
  // =====================================================================================================
  {
    id: 'schreibtisch', name: 'Schreibtisch', kategorie: 'buero', groesse: [2, 1], zustand: { an: false, stapel: 1 }, zustandMax: { stapel: 5 }, schatten: { b: 172, h: 38, hoehe: 40, eckig: true },
    beschreibung: 'Schreibtisch mit Schubladen, Bildschirm, Tastatur und Kaffeetasse. Ist der Rechner an (d.z.an), leuchtet der Bildschirm – auch nachts. Der Papierstapel wächst mit d.z.stapel (0–5).',
    teile: {
      haupt(s) {
        beine(s, [-74], -46, 6, F.holzDunkel, 9); s.rund(-70, -48, 110, 22, 3).male(F.holzDunkel, { breite: 3 });
        s.rund(36, -48, 46, 54, 4).male(F.holz, { material: 'holz' }); for (const y of [-42, -20]) { s.rund(41, y, 36, 18, 2).ritze(F.holzEdel, 2.2, 0.55); s.punkt(59, y + 9, 2.4, F.messing); }
        s.rund(-84, -61, 168, 16, 5).male(F.holzHell, { material: 'holz' });
        s.rund(-27, -66, 26, 5, 2).male(F.metallDunkel, { breite: 2.5 }); s.rund(-17, -74, 6, 10, 1).male(F.metallDunkel, { breite: 2.5 });
        s.rund(-41, -112, 54, 40, 5).male(F.metallDunkel); s.rund(-37, -108, 46, 32, 3).male(DUNKEL, { breite: 1.6, volumen: 0 });
        s.rund(-38, -57, 44, 9, 2).male(F.kunststoff, { breite: 2.5 }); s.zug([[-35, -54.5], [3, -54.5]]).zug([[-35, -51], [3, -51]]).ritze(STIL.linie, 1.1, 0.4); s.ellipse(15, -52, 4.6, 3.2).male(F.kunststoff, { breite: 2 });
        s.ellipse(-58, -50, 6, 2.2).ritze(F.kaffee, 1.5, 0.55); tasseMalen(s, -68, -51);
      },
      schirm(s) { s.rund(-23, -16, 46, 32, 3).male('#fff', { linie: false, volumen: 0 }); s.rund(-19, -12, 22, 4, 1).rund(-19, -5, 30, 3, 1).rund(-19, 1, 26, 3, 1).rund(-19, 7, 14, 3, 1).male('#b4b4b4', { linie: false, volumen: 0 }); s.rund(9, -12, 10, 8, 1).male('#d2d2d2', { linie: false, volumen: 0 }); },
      papier(s) { s.rund(-13, -5, 26, 5, 1).male(F.papier, { breite: 1.8 }); s.zug([[-12, -2.5], [12, -2.5]]).ritze(STIL.linie, 0.9, 0.35); }
    },
    aufbau(m, d, t) {
      m.teil('haupt'); const n = klemme(Math.round(d.z.stapel || 0), 0, 5), na = dunkelheit(m);
      for (let i = 0; i < n; i++) m.teil('papier', 58 + ((i * 7) % 5) - 2, -51 - i * 5, { dreh: (((i * 13) % 7) - 3) * 0.02 });
      if (d.z.an) { const fl = 0.94 + 0.06 * Math.sin(t * 5 + ph(d)); m.teil('schirm', -14, -92, { ton: F.bildschirm, alpha: fl }); if (na > 0.05) { m.teil('schirm', -14, -92, { ebene: EBENE.leucht, ton: F.bildschirm, alpha: na * 0.45 }); m.bild('sys/licht', -14, -92, { sx: 0.45, ebene: EBENE.leucht, ton: F.bildschirm, alpha: 0.16 * na }); m.licht(-14, -80, 1.7, F.bildschirm, na * 0.85 * fl); } }
    }
  },
  {
    id: 'buerostuhl', name: 'Bürostuhl', kategorie: 'buero', groesse: [1, 1], drehbar: true, sitzplatz: true, schatten: { b: 60, h: 28, hoehe: 22 },
    beschreibung: 'Blauer Drehstuhl auf Rollen, in vier Richtungen drehbar. Auf der Lehne ist ein gelber Flicken aufgenäht.',
    teile: {
      sitz(s) { stuhlFuss(s); s.rund(-25, -27, 50, 6, 3).male(F.metallDunkel, { breite: 2.5 }); s.rund(-26, -39, 52, 15, 7).male(BUEROBLAU, { material: 'stoff' }); },
      lehne(s) {
        s.rund(-4, -46, 8, 16, 2).male(F.metallDunkel, { breite: 2.5 }); s.rund(-23, -82, 46, 40, 13).male(BUEROBLAU, { material: 'stoff' });
        s.in(9, -58, 0.2, t => { t.rund(-6.5, -5.5, 13, 11, 2).male(F.stoffGelb, { breite: 1.6 }); for (const [x, y] of [[-4.5, -3.5], [4.5, -3.5], [-4.5, 3.5], [4.5, 3.5]]) t.punkt(x, y, 0.9, STIL.linie); });
      },
      seite(s) { stuhlFuss(s); s.zug([[-18, -30], [-22, -44]]).ziehe(F.metallDunkel, 4); s.rund(-28, -84, 11, 46, 5).male(BUEROBLAU, { material: 'stoff' }); s.rund(-20, -27, 42, 6, 3).male(F.metallDunkel, { breite: 2.5 }); s.rund(-22, -39, 46, 15, 7).male(BUEROBLAU, { material: 'stoff' }); }
    },
    aufbau: sitzAufbau
  },
  {
    id: 'aktenschrank', name: 'Aktenschrank', kategorie: 'buero', groesse: [1, 1], schatten: { b: 66, h: 30, hoehe: 70, eckig: true },
    beschreibung: 'Grauer Metallschrank mit drei Schubladen. Die mittlere steht etwas offen – bunte Reiter der Hängemappen schauen heraus.',
    teile: {
      haupt(s) {
        const f = F.stoffGrau, lade = (y, vor) => { s.rund(-25 - vor, y, 50 + vor * 2, 27, 3).male(heller(f, vor ? 0.22 : 0.1), { breite: 2.2 }); s.rund(-7, y + 5, 14, 6, 1).male(F.papier, { breite: 1.4, volumen: 0 }); s.rund(-9, y + 16, 18, 4.5, 2).male(F.metallHell, { breite: 1.6 }); };
        s.rund(-31, -102, 62, 106, 5).male(f, { material: 'metall' });
        lade(-96, 0); lade(-32, 0);
        s.rund(-25, -68, 50, 10, 2).male(DUNKEL, { breite: 2.2, volumen: 0 });
        for (let i = 0; i < 5; i++) s.rund(-21 + i * 9, -70 - (i % 2) * 2, 7, 9, 1.5).male([F.gelb, F.rot, F.gruen, F.blau, F.orange][i], { breite: 1.5 });
        lade(-60, 2);
      }
    }
  },
  {
    id: 'drucker', name: 'Drucker', kategorie: 'buero', groesse: [1, 1], zustand: { an: false }, schatten: { b: 68, h: 28, hoehe: 44, eckig: true },
    beschreibung: 'Drucker auf einem Tischchen. Druckt er (d.z.an), fährt vorn Blatt um Blatt heraus und das Lämpchen blinkt. Im Einzug steckt ein Blatt schief.',
    teile: {
      haupt(s) {
        tischchen(s, 66, -46, F.holz);
        s.rund(-17, -90, 30, 22, 1.5).male(F.papier, { breite: 2 }); s.in(6, -72, 0.14, t => t.rund(-13, -22, 26, 24, 1.5).male(F.papier, { breite: 2 }));
        s.rund(-31, -73, 62, 31, 7).male(F.kunststoff); s.rund(-31, -73, 62, 10, [7, 7, 2, 2]).male(dunkler(F.kunststoff, 0.14), { breite: 2.5 });
        s.rund(-23, -57, 46, 4.5, 2).male(DUNKEL, { linie: false, volumen: 0 });
        s.rund(15, -70, 10, 4, 1.5).male(F.bildschirm, { breite: 1.4, volumen: 0 });
        s.rund(-25, -45, 50, 5, 2).male(dunkler(F.kunststoff, 0.22), { breite: 2.2 });
      },
      blatt(s) { s.rund(-19, 0, 38, 15, 1.5).male(F.papier, { breite: 2 }); for (let i = 0; i < 3; i++) s.zug([[-14, 4 + i * 3.6], [12 - i * 4, 4 + i * 3.6]]).ritze(STIL.linie, 1, 0.4); },
      lampe: lampeTeil
    },
    aufbau(m, d, t) {
      const an = d.z.an; m.teil('haupt');
      if (an) { const u = (t * 0.55 + ph(d)) % 1; m.teil('blatt', 0, -55, { sy: Math.max(0.1, Math.min(1, u * 1.7)), alpha: u > 0.88 ? (1 - u) / 0.12 : 1 }); }
      m.teil('lampe', -23, -67, { ton: an ? F.gruen : F.metall, alpha: an ? 0.55 + 0.45 * Math.sin(t * 9 + ph(d)) : 0.6 });
    }
  },
  {
    id: 'flipchart', name: 'Flipchart', kategorie: 'buero', groesse: [1, 1], schatten: { b: 70, h: 24, hoehe: 80, eckig: true },
    beschreibung: 'Flipchart auf drei Beinen mit bunten Linien, einer Kurve nach oben und Stiften in der Ablage. Die untere Blattecke rollt sich auf.',
    teile: {
      haupt(s) {
        s.zug([[-8, -60], [-30, 5]]).zug([[8, -60], [30, 5]]).zug([[0, -60], [5, -3]]).ziehe(F.metall, 4);
        s.rund(-33, -136, 66, 84, 4).male(F.metallHell, { breite: 3 });
        s.vieleck([[-28, -131], [28, -131], [28, -68], [17, -58], [-28, -58]], 2).male(F.papier, { breite: 2.5 });
        s.vieleck([[28, -68], [17, -58], [16, -69]], 2).male(dunkler(F.papier, 0.16), { breite: 1.8 });
        s.zug([[-22, -120], [8, -120]]).ritze(F.blau, 3.4, 1); s.zug([[-22, -112], [-2, -112]]).ritze(F.blau, 2.4, 0.8); s.kreis(18, -116, 6).ritze(F.laub, 2.6, 1);
        s.zug([[-22, -68], [-11, -82], [-1, -76], [10, -94], [20, -100]]).ritze(F.rot, 3, 1); s.zug([[13, -101], [21, -101], [20, -93]]).ritze(F.rot, 3, 1);
        s.zug([[-22, -64], [-22, -102]]).zug([[-22, -64], [12, -64]]).ritze(STIL.linie, 1.8, 0.6);
        s.rund(-33, -140, 66, 9, 3).male(F.metallDunkel, { breite: 3 });
        s.rund(-21, -57, 13, 4.5, 2).male(F.rot, { breite: 1.6 }); s.rund(-5, -57, 13, 4.5, 2).male(F.blau, { breite: 1.6 }); s.rund(-35, -53, 70, 6, 2).male(F.metall, { breite: 2.5 });
      }
    }
  },
  {
    id: 'papierkorb', name: 'Papierkorb', kategorie: 'buero', groesse: [1, 1], schatten: { b: 40, h: 18, hoehe: 16 },
    beschreibung: 'Kleiner Gitter-Papierkorb voller Papierknäuel. Ein Wurf ging daneben – das Knäuel liegt auf dem Boden.',
    teile: {
      haupt(s) {
        const knaeuel = (x, y, r, saat) => { s.klecks(x, y, r, r * 0.86, { saat, beulen: 6, staerke: 0.22 }).male(F.papier, { breite: 2.2 }); s.zug([[x - r * 0.45, y - r * 0.2], [x + r * 0.1, y + r * 0.15], [x + r * 0.5, y - r * 0.3]]).ritze(STIL.linie, 1.2, 0.45); };
        knaeuel(-6, -41, 8, 3); knaeuel(7, -43, 7, 6);
        s.vieleck([[-19, -38], [19, -38], [14, 3], [-14, 3]], 4).male(F.stoffGrau);
        for (const x of [-11, -4, 4, 11]) s.zug([[x * 1.3, -34], [x, 1]]).ritze(STIL.linie, 1.4, 0.35); s.zug([[-17, -22], [17, -22]]).zug([[-16, -9], [16, -9]]).ritze(STIL.linie, 1.4, 0.35);
        s.rund(-21, -42, 42, 6, 3).male(F.metallDunkel, { breite: 2.5 });
        knaeuel(28, 0, 7, 5);
      }
    }
  },

  // =====================================================================================================
  // Gemeindesaal
  // =====================================================================================================
  {
    id: 'klapptisch_lang', name: 'Langer Tisch', kategorie: 'gemeindesaal', groesse: [2, 1], schatten: { b: 176, h: 36, hoehe: 40, eckig: true },
    beschreibung: 'Langer Klapptisch mit heller Platte und Metallbeinen. Unter einem Bein klemmt ein Bierdeckel, damit er nicht wackelt.',
    teile: {
      haupt(s) {
        s.rund(57, 3, 18, 4, 1.5).male(PAPPE, { breite: 2 });
        for (const x of [-58, 58]) s.zug([[x - 13, 4], [x, -46], [x + 13, 4]]).ziehe(F.metall, 4.5);
        s.zug([[-58, -24], [58, -24]]).ziehe(F.metall, 3);
        s.rund(-84, -50, 168, 6, 2).male(dunkler(F.kunststoff, 0.25), { breite: 3 }); s.rund(-86, -62, 172, 15, 5).male(F.kunststoff);
        s.zug([[0, -60], [0, -46]]).ritze(STIL.linie, 1.6, 0.35);
      }
    }
  },
  {
    id: 'spielekiste', name: 'Spielekiste', kategorie: 'gemeindesaal', groesse: [1, 1], schatten: { b: 80, h: 32, hoehe: 30, eckig: true },
    beschreibung: 'Offene blaue Kiste voller Spiele: Spielbrett, Karten, Spielfigur und Würfel. Ein Würfel ist herausgekullert und liegt daneben.',
    teile: {
      haupt(s) {
        s.rund(-35, -74, 70, 40, 5).male(dunkler(F.stoffBlau, 0.14)); s.rund(-29, -68, 58, 26, 3).ritze(STIL.linie, 2, 0.3);
        s.in(-15, -42, -0.18, t => { t.rund(-15, -16, 30, 24, 2).male(F.creme, { breite: 2 }); for (let i = 0; i < 6; i++) t.rund(-12 + (i % 3) * 8.4, -13 + Math.floor(i / 3) * 9, 7, 7, 1).male([F.rot, F.gelb, F.gruen, F.blau, F.orange, F.rosa][i], { linie: false, volumen: 0 }); });
        for (let i = 0; i < 3; i++) s.in(14, -34, -0.35 + i * 0.32, t => { t.rund(-6.5, -22, 13, 20, 2).male(F.papier, { breite: 2 }); t.punkt(0, -12, 2.4, i === 1 ? STIL.linie : F.rot); });
        s.vieleck([[-5, -38], [5, -38], [2.5, -50], [-2.5, -50]], 2).kreis(0, -53, 4.6).male(F.rot, { breite: 2.2 });
        wuerfelMalen(s, 26, -38, 0.25);
        s.rund(-37, -40, 74, 44, 5).male(F.stoffBlau); s.rund(-37, -40, 74, 9, [5, 5, 2, 2]).male(heller(F.stoffBlau, 0.18), { breite: 2.5 });
        s.rund(-9, -23, 18, 6, 3).male(dunkler(F.stoffBlau, 0.45), { breite: 2, volumen: 0 });
        wuerfelMalen(s, 46, 5, -0.2);
      }
    }
  },
  {
    id: 'tafel', name: 'Tafel', kategorie: 'gemeindesaal', groesse: [2, 1], schatten: { b: 176, h: 28, hoehe: 80, eckig: true },
    beschreibung: 'Rollbare grüne Tafel mit Kreidestrichen, Strichliste und einer gemalten Sonne. In der Ablage liegen Kreide und Schwamm; eine Stelle ist frisch gewischt.',
    teile: {
      haupt(s) {
        rollen(s, [-78, -52, 52, 78], 4, 4);
        for (const x of [-65, 65]) { s.zug([[x - 14, -1], [x + 14, -1]]).ziehe(F.metallDunkel, 5); s.rund(x - 3.5, -56, 7, 56, 2).male(F.metall, { breite: 3 }); }
        s.rund(-85, -140, 170, 90, 5).male(F.holz, { material: 'holz' });
        s.rund(-79, -134, 158, 78, 3).male(TAFEL, { breite: 2.5 });
        s.klecks(38, -84, 28, 13, { saat: 8, staerke: 0.2 }).male(heller(TAFEL, 0.13), { linie: false, volumen: 0 });
        s.zug([[-68, -119], [-55, -123], [-43, -117], [-30, -122], [-16, -118]], true).zug([[-68, -107], [-52, -109], [-36, -105], [-22, -108]], true).zug([[-68, -95], [-56, -97], [-44, -94]], true).ritze(F.papier, 2.6, 0.85);
        s.kreis(40, -114, 8).ritze(F.gelb, 2.6, 0.95); for (let i = 0; i < 8; i++) s.zug([[40 + Math.cos(i * 0.7854) * 11, -114 + Math.sin(i * 0.7854) * 11], [40 + Math.cos(i * 0.7854) * 15, -114 + Math.sin(i * 0.7854) * 15]]).ritze(F.gelb, 2.2, 0.95);
        for (let i = 0; i < 4; i++) s.zug([[-64 + i * 6, -68], [-63 + i * 6, -82]]).ritze(F.papier, 2.2, 0.85); s.zug([[-68, -71], [-41, -80]]).ritze(F.papier, 2.2, 0.85);
        s.zug([[-18, -66], [-18, -80], [-8, -88], [2, -80], [2, -66], [-18, -66]]).ritze(F.rosa, 2.4, 0.9);
        s.rund(-81, -55, 162, 6, 2).male(F.holzDunkel, { breite: 2.5 });
        s.rund(-34, -59, 11, 4, 1.5).male(F.papier, { breite: 1.6 }); s.rund(-19, -59, 8, 4, 1.5).male(F.rosa, { breite: 1.6 }); s.rund(18, -62, 19, 7, 2).male(F.stoffGelb, { breite: 2 });
      }
    }
  },
  {
    id: 'beamer', name: 'Beamer', kategorie: 'gemeindesaal', groesse: [1, 1], zustand: { an: false }, schatten: { b: 62, h: 26, hoehe: 44, eckig: true },
    beschreibung: 'Beamer auf einem Tischchen – damit die Höhe stimmt, liegen drei Bücher darunter. Ist er an (d.z.an), leuchtet die Linse und ein Lichtkegel geht zur Seite ab.',
    teile: {
      haupt(s) {
        tischchen(s, 60, -50, F.holz);
        s.rund(-21, -49, 40, 6, 1.5).male(F.stoffRot, { breite: 2 }); s.rund(-18, -55, 36, 6, 1.5).male(F.stoffBlau, { breite: 2 }); s.rund(-20, -60, 38, 5, 1.5).male(F.stoffGruen, { breite: 2 });
        s.rund(-25, -80, 50, 20, 6).male(F.kunststoff); for (const x of [-19, -15, -11]) s.zug([[x, -75], [x, -66]]).ritze(STIL.linie, 1.4, 0.45);
        s.kreis(13, -70, 7.5).male(F.metallDunkel, { breite: 2.5 }); s.kreis(13, -70, 4.4).male(F.glas, { breite: 1.4 });
      },
      linse(s) { s.kreis(0, 0, 4.6).male('#fff', { linie: false, volumen: 0 }); },
      kegel(s) { const c = s.c, g = c.createLinearGradient(0, 0, 84, 0); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -3); c.lineTo(84, -40); c.lineTo(84, 28); c.lineTo(0, 3); c.closePath(); c.fill(); },
      lampe: lampeTeil
    },
    aufbau(m, d, t) {
      const an = d.z.an, na = dunkelheit(m); m.teil('haupt');
      if (an) { const fl = 0.92 + 0.08 * Math.sin(t * 6 + ph(d)); m.teil('kegel', 16, -70, { ebene: EBENE.leucht, ton: F.licht, alpha: (0.3 + 0.3 * na) * fl }); m.teil('linse', 13, -70, { ebene: EBENE.leucht, ton: F.licht }); if (na > 0.05) m.licht(48, -70, 1.6, F.licht, na * 0.8 * fl); }
      m.teil('lampe', -19, -62.5, { ton: an ? F.gruen : F.rot, alpha: an ? 1 : 0.55 });
    }
  },
  {
    id: 'leinwand', name: 'Leinwand', kategorie: 'gemeindesaal', groesse: [2, 1], zustand: { an: false }, schatten: { b: 150, h: 22, hoehe: 90, eckig: true },
    beschreibung: 'Leinwand auf einem Stativ. Wird projiziert (d.z.an), erscheint ein helles Bild aus bunten Flächen, das nachts leuchtet. Unten baumelt der Zugring.',
    teile: {
      haupt(s) {
        s.zug([[-28, 4], [0, -32], [28, 4]]).zug([[0, -32], [3, 5]]).ziehe(F.metallDunkel, 4.5); s.rund(-3, -150, 6, 120, 2).male(F.metallDunkel, { breite: 3 });
        s.rund(-78, -148, 156, 98, 3).male(F.papier);
        s.rund(-83, -154, 166, 10, 4).male(F.metallDunkel); s.rund(-80, -53, 160, 5, 2).male(F.metallDunkel, { breite: 2.5 });
      },
      bild(s) {
        s.rund(-72, -41, 144, 82, 2).male(heller(F.wasser, 0.4), { linie: false, volumen: 0, innen: i => { i.kreis(38, -14, 12).male(F.gelb, { linie: false, volumen: 0 }); i.ellipse(-34, 44, 74, 36).male(F.laubHell, { linie: false, volumen: 0 }); i.ellipse(48, 50, 62, 30).male(F.laub, { linie: false, volumen: 0 }); i.bausch([[-40, -20, 9], [-29, -22, 8], [-20, -19, 7]]).male(F.papier, { linie: false, volumen: 0 }); } });
      },
      ring(s) { s.zug([[0, 0], [0, 8]]).ritze(STIL.linie, 1.6, 0.9); s.kreis(0, 12, 4).ritze(F.metallDunkel, 2.4, 1); }
    },
    aufbau(m, d, t) {
      const na = dunkelheit(m); m.teil('haupt'); m.teil('ring', 0, -49, { dreh: Math.sin(t * 1.4 + ph(d)) * 0.16 });
      if (d.z.an) { const fl = 0.95 + 0.05 * Math.sin(t * 6 + ph(d)); m.teil('bild', 0, -98, { alpha: 0.95 }); if (na > 0.05) { m.teil('bild', 0, -98, { ebene: EBENE.leucht, alpha: na * 0.45 * fl }); m.licht(0, -98, 2.6, KALTLICHT, na * 0.8 * fl); } }
    }
  },
  {
    id: 'tischkicker', name: 'Tischkicker', kategorie: 'gemeindesaal', groesse: [2, 1], schatten: { b: 160, h: 40, hoehe: 44, eckig: true },
    beschreibung: 'Tischkicker mit grünem Spielfeld, vier Stangen mit roten und blauen Spielern und schwarzen Griffen. Der Ball ist herausgesprungen und liegt unter dem Tisch.',
    teile: {
      haupt(s) {
        s.kreis(26, 1, 4.5).male(F.papier, { breite: 2 });
        beine(s, [-62, 62], -40, 6, F.holzDunkel, 12);
        s.rund(-74, -66, 148, 36, 6).male(F.holz, { material: 'holz' }); s.kreis(0, -46, 6).male(DUNKEL, { breite: 2.2, volumen: 0 });
        s.rund(-77, -90, 154, 30, 6).male(F.holzEdel);
        s.rund(-70, -85, 140, 20, 3).male(F.laub, { breite: 2.2, volumen: 0 }); s.zug([[0, -85], [0, -65]]).ritze(F.papier, 1.8, 0.8); s.kreis(0, -75, 5.5).ritze(F.papier, 1.6, 0.8);
        [-52, -18, 18, 52].forEach((x, i) => {
          s.zug([[x, -94], [x, -58]]).ziehe(F.metallHell, 2.4);
          for (const y of [-84, -74]) s.rund(x - 3.5, y, 7, 8, 2.5).male(i % 2 ? F.blau : F.rot, { breite: 1.6 });
          s.rund(x - 4, -60, 8, 13, 3).male(F.gummi, { breite: 2 });
        });
      }
    }
  },
  {
    id: 'sitzsack', name: 'Sitzsack', kategorie: 'gemeindesaal', groesse: [1, 1], varianten: { farbe: ['rot', 'blau', 'gruen', 'lila'] }, sitzplatz: true, schatten: { b: 84, h: 34, hoehe: 14 },
    beschreibung: 'Knautschiger Sitzsack in vier Farben (v.farbe) mit Sitzkuhle. Aus der Naht sind ein paar weiße Kügelchen gerieselt.',
    bereite(d) { if (d.v.farbe === undefined) d.v.farbe = ['rot', 'blau', 'gruen', 'lila'][d.saat % 4]; },
    teile: {
      haupt(s, v) {
        const f = STOFF[v.farbe] || STOFF.rot;
        s.pfad(p => { p.moveTo(-37, 0); p.bezierCurveTo(-48, -22, -34, -52, -14, -55); p.bezierCurveTo(-4, -47, 8, -47, 16, -57); p.bezierCurveTo(39, -51, 48, -20, 37, 0); p.bezierCurveTo(20, 9, -20, 9, -37, 0); p.closePath(); }, [-45, -57, 45, 7]).male(f, { material: 'stoff' });
        s.zug([[1, -48], [-5, -22], [0, 5]], true).zug([[-14, -53], [-30, -30], [-36, -6]], true).zug([[17, -55], [32, -32], [36, -6]], true).ritze(dunkler(f, 0.5), 2, 0.4);
        for (const [x, y] of [[41, 3], [46, 0], [44, 6], [50, 4]]) s.kreis(x, y, 1.9).male(F.papier, { breite: 1.2 });
      }
    },
    aufbau(m) { m.teil('haupt', 0, 0, { tiefe: -0.04 }); }
  },
  {
    id: 'kinderstuhl', name: 'Kinderstuhl', kategorie: 'gemeindesaal', groesse: [1, 1], sitzplatz: true, schatten: { b: 46, h: 22, hoehe: 14, eckig: true },
    beschreibung: 'Kleiner bunter Holzstuhl: rote Beine, gelber Sitz, blaue Lehne. Auf der Lehne klebt ein Stern-Aufkleber.',
    teile: {
      sitz(s) { beine(s, [-15, 15], -12, 6, F.rot, 6); beine(s, [-11, 11], -18, -5, dunkler(F.rot, 0.3), 5); s.rund(-19, -27, 38, 16, 5).male(F.gelb); s.rund(-19, -14, 38, 5, 2).male(dunkler(F.gelb, 0.22), { breite: 2.5 }); },
      lehne(s) {
        s.rund(-16, -36, 5, 13, 2).rund(11, -36, 5, 13, 2).male(F.rot, { breite: 2.5 }); s.rund(-18, -52, 36, 20, 8).male(F.blau);
        s.in(6, -42, 0.2, t => t.pfad(p => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.4 : 5.6, w = i * 0.6283 - 1.5708; p[i ? 'lineTo' : 'moveTo'](Math.cos(w) * r, Math.sin(w) * r); } p.closePath(); }, [-6, -6, 6, 6]).male(F.gelb, { breite: 1.5, volumen: 0 }));
      }
    },
    aufbau(m) { m.teil('lehne', 0, 0, { tiefe: -0.06 }); m.teil('sitz', 0, 0, { tiefe: -0.04 }); }
  },
  {
    id: 'spielteppich', name: 'Spielteppich', kategorie: 'gemeindesaal', groesse: [2, 2], ebene: EBENE.boden,
    beschreibung: 'Flacher Spielteppich mit aufgemalten Straßen, Häusern, Bäumen und einem Teich. Auf der Straße parkt ein vergessenes rotes Spielzeugauto.',
    teile: {
      haupt(s) {
        const strasse = mische(F.beton, F.metall, 0.45), c = s.c;
        s.rund(-92, -180, 184, 188, 9).male(F.laubHell, { breite: 3.5, volumen: 0.07 });
        s.rund(-68, -156, 136, 140, 28).zug([[-68, -86], [68, -86]]).zug([[10, -156], [10, -16]]).ritze(strasse, 17, 1);
        c.setLineDash([5, 6]); s.rund(-68, -156, 136, 140, 28).zug([[-60, -86], [60, -86]]).zug([[10, -148], [10, -24]]).ritze(F.papier, 1.8, 0.9); c.setLineDash([]);
        for (let i = 0; i < 4; i++) s.rund(-36 + i * 5.5, -94, 3, 16, 0).male(F.papier, { linie: false, volumen: 0 });
        s.klecks(-32, -122, 17, 11, { saat: 5, staerke: 0.2 }).male(F.wasser, { breite: 2, volumen: 0 });
        for (const [x, y, f] of [[-40, -52, F.rot], [-18, -46, F.gelb], [38, -124, F.blau], [40, -52, F.orange]]) { s.rund(x - 9, y - 8, 18, 16, 2).male(f, { breite: 2, volumen: 0 }); s.zug([[x - 9, y], [x + 9, y]]).ritze(dunkler(f, 0.45), 1.6, 0.6); }
        for (const [x, y] of [[-10, -122], [-48, -100], [30, -100], [34, -36], [-8, -64]]) s.kreis(x, y, 6.5).male(F.laub, { breite: 2, volumen: 0 });
        for (const [x, y] of [[-80, -170], [80, -170], [-80, -4], [80, -4]]) s.kreis(x, y, 3.4).male(F.gelb, { breite: 1.6, volumen: 0 });
        s.in(48, -86, 0, t => { t.rund(-10, -6, 20, 12, 4).male(F.rot, { breite: 2 }); t.rund(-3, -4.5, 8, 9, 2).male(F.glas, { breite: 1.2, volumen: 0 }); });
      }
    }
  },
  {
    id: 'bauklotzturm', name: 'Bauklötze', kategorie: 'gemeindesaal', groesse: [1, 1], schatten: { b: 56, h: 24, hoehe: 30, eckig: true },
    beschreibung: 'Turm aus bunten Bauklötzen mit einem Dach-Klotz obendrauf. Er wackelt ganz leicht, fällt aber nie um. Ein Klotz liegt daneben.',
    teile: {
      unten(s) { s.in(33, 3, 0.35, t => t.rund(-8, -11, 16, 11, 3).male(F.gruen, { breite: 3 })); s.rund(-23, -16, 21, 21, 3).male(F.rot, { breite: 3.5 }); s.rund(1, -16, 22, 21, 3).male(F.blau, { breite: 3.5 }); },
      mitte(s) { s.rund(-17, -18, 34, 18, 3).male(F.gelb, { breite: 3.5 }); },
      oben(s) { s.rund(-10, -20, 20, 20, 3).male(F.stoffLila, { breite: 3.5 }); },
      spitze(s) { s.vieleck([[-14, 0], [14, 0], [0, -20]], 3).male(F.orange, { breite: 3.5 }); }
    },
    aufbau(m, d, t) {
      const w = Math.sin(t * 1.3 + ph(d)) * 0.022 + Math.sin(t * 3.1 + ph(d) * 2) * 0.007; let x = 0, y = -18, a = w;
      m.teil('unten'); m.teil('mitte', x, y, { dreh: a }); x += Math.sin(a) * 19; y -= Math.cos(a) * 19; a = w * 2.3;
      m.teil('oben', x, y, { dreh: a }); x += Math.sin(a) * 21; y -= Math.cos(a) * 21; a = w * 3.8;
      m.teil('spitze', x, y, { dreh: a });
    }
  }
];

// Maße der Kaffeemaschine je Stufe: Breite und Oberkante; die Kanne steht unter dem Arm
const MASCHINE = { b: [50, 58, 64], top: [-112, -118, -124] };
function kanneX(st) { const b = MASCHINE.b[st - 1]; return -b / 2 - 2 + b * 0.71; }

// Bürostuhl: Farbe und Fußkreuz mit Rollen (für Sitz von vorn und von der Seite)
const BUEROBLAU = dunkler(F.stoffBlau, 0.18);
function stuhlFuss(s) {
  s.zug([[-24, 1], [0, -7], [24, 1]]).zug([[0, -7], [0, 3]]).ziehe(F.metallDunkel, 4.5);
  rollen(s, [-24, 24], 3, 4.2); rollen(s, [0], 5, 4.2);
  s.rund(-3.5, -26, 7, 20, 2).male(F.metall, { breite: 2.5, material: 'metall' });
}
function wuerfelMalen(s, x, y, dreh) { s.in(x, y, dreh, t => { t.rund(-6.5, -13, 13, 13, 3).male(F.papier, { breite: 2.2 }); t.punkt(-3, -9.5, 1.3, STIL.linie).punkt(3, -3.5, 1.3, STIL.linie).punkt(0, -6.5, 1.3, STIL.linie); }); }
