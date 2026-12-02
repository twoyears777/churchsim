// Katalog: Gottesdienst-Ergänzungen, Feste im Kirchenjahr und weitere Zeichen über dem Kopf.
// Aufbau eines Eintrags siehe docs/katalog.md. Kurz:
//   teile:   Zeichen-Anleitungen (s = Stift, v = Variante). 100 Punkte = 1 Kästchen, (0,0) = Standpunkt unten Mitte.
//   aufbau:  optional – setzt Teile zusammen und bewegt sie (m = Maler, d = Ding, t = Zeit in Sekunden).
// Religiöse Gegenstände (Kreuz, Kelch, Krippe, Taufbecken, Osterkerze) sind bewusst schlicht gehalten.
import { F } from './farben.js';
import { dunkler, heller, mische, zufall } from '../basis.js';
import { EBENE } from '../welt.js';
import { STIL } from '../stift.js';
import { beine, stativ } from './kirche.js';

// ---------- Farben, die es in der Farbtabelle nicht gibt (alle aus F abgeleitet) ----------
const KORB = mische(F.holzHell, F.gelb, 0.25);            // Weidenkorb
const STROH = mische(F.gelb, F.holzBlass, 0.45);          // Stroh, Ähren
const BROT = mische(F.holzHell, F.gelb, 0.3);             // Brot, Brötchen
const HAUT = mische(F.holzBlass, F.rosa, 0.25);           // schlichte Hände und Krippenfiguren
const SCHNEE = heller(F.glas, 0.78);
const GERAET = mische(F.metallDunkel, F.schwarz, 0.3);    // schwarze Bühnentechnik
const GERAET_HELL = heller(F.metallDunkel, 0.14);
const WEIN = dunkler(F.stoffRot, 0.45);
const WARM = mische(F.licht, F.flamme, 0.35);             // warmes Lampenlicht
const FESTHOLZ = mische(F.orange, F.holzHell, 0.45);      // orange-braunes Holz der Festbank
const FESTGRUEN = dunkler(F.tanne, 0.25);                 // grüne Klappbeine
const NACHTBLAU = dunkler(F.stoffBlau, 0.45);
const KRAEFTIG_ROT = dunkler(F.rot, 0.15);
const BUNTE = [F.rot, F.gelb, F.blau, F.gruen, F.rosa, F.orange, F.stoffLila];

// ---------- kleine Zeichen-Helfer ----------
// Kerzenflamme (Nullpunkt = Docht), wie beim Altar
function flammeForm(s) {
  s.pfad(p => { p.moveTo(0, -14); p.quadraticCurveTo(8, -2, 0, 4); p.quadraticCurveTo(-8, -2, 0, -14); }, [-6, -14, 6, 4]).male(F.flamme, { breite: 2.2 });
  s.ellipse(0, -1, 2.4, 4).male(heller(F.licht, 0.3), { linie: false, volumen: 0 });
}
// Lässt eine Flamme (Teil 'flamme') flackern, mit Lichtschein und Licht. gr = Größe, radius = Lichtkreis in Kästchen
function brenne(m, x, y, t, saat, radius = 1.6, gr = 1) {
  const f = 1 + Math.sin(t * 9 + saat) * 0.08 + Math.sin(t * 23 + saat * 1.7) * 0.05;
  m.teil('flamme', x, y, { sx: (2 - f) * gr, sy: f * gr, dreh: Math.sin(t * 7 + saat) * 0.08 });
  m.bild('sys/licht', x, y - 4, { sx: 0.3 * gr, ebene: EBENE.leucht, ton: F.flamme, alpha: 0.35 * f });
  m.licht(x, y + 12, radius, WARM, 0.75 * f);
}
const phase = d => (d.saat % 628) / 100;                 // feste Zufalls-Phase je Ding (0 … 6,28)
function sternPunkte(x, y, ra, ri, n = 5, dreh = 0) { const p = []; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? ri : ra, w = i / (n * 2) * 6.2832 - 1.5708 + dreh; p.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); } return p; }
function herzForm(s, x, y, g, farbe, breite = 2.5) { s.in(x, y, 0, t => t.pfad(p => { p.moveTo(0, 9); p.bezierCurveTo(-17, -3, -7, -15, 0, -5); p.bezierCurveTo(7, -15, 17, -3, 0, 9); p.closePath(); }, [-12, -12, 12, 9]).male(farbe, { breite: breite / g }), g); }
// Flechtmuster für Körbe (wird in die Form hineingemalt)
const flechten = farbe => (g, k) => {
  for (let y = k[1] + 5; y < k[3]; y += 6) g.zug([[k[0], y], [k[2], y]]).ritze(dunkler(farbe, 0.45), 1.6, 0.45);
  for (let x = k[0] + 5, i = 0; x < k[2]; x += 8, i++) g.zug([[x, k[1]], [x + (i % 2 ? 2 : -2), k[3]]]).ritze(dunkler(farbe, 0.45), 1.3, 0.3);
};
// Korb von vorn: hinterer Rand, Inhalt, vordere Wand, Rand. (x, y) = Mitte unten, rb = halbe Breite oben
function korbForm(s, x, y, rb, h, inhalt) {
  s.ellipse(x, y - h, rb, rb * 0.3).male(dunkler(KORB, 0.45), { breite: 3, volumen: 0 });
  if (inhalt) inhalt();
  s.vieleck([[x - rb, y - h], [x + rb, y - h], [x + rb * 0.76, y], [x - rb * 0.76, y]], 6).male(KORB, { innen: flechten(KORB) });
  s.rund(x - rb - 2, y - h - 4, rb * 2 + 4, 8, 4).male(dunkler(KORB, 0.12), { breite: 3 });
}
function kuerbisForm(s, x, y, g) {
  s.in(x, y, 0, t => {
    t.ellipse(0, -17, 26, 18).male(F.orange, { breite: 4.5 / g });
    t.ellipse(0, -17, 9, 18).ritze(dunkler(F.orange, 0.45), 2, 0.5); t.ellipse(0, -17, 18, 18).ritze(dunkler(F.orange, 0.45), 2, 0.4);
    t.glanz(-12, -25, 9, 4, -0.6, 0.35);
    t.vieleck([[-3, -33], [4, -35], [7, -44], [0, -45]], 2).male(F.laubDunkel, { breite: 2.5 / g });
    t.pfad(p => { p.moveTo(5, -40); p.bezierCurveTo(18, -46, 20, -30, 13, -32); p.bezierCurveTo(9, -34, 13, -39, 16, -36); }).ritze(F.laubDunkel, 1.8, 1);
  }, g);
}
function brotForm(s, x, y, rx, ry, dreh = 0) { s.in(x, y, dreh, t => { t.ellipse(0, 0, rx, ry).male(BROT, { breite: 2.5 }); for (const k of [-0.45, 0, 0.45]) t.zug([[k * rx - 2, -ry * 0.5], [k * rx + 2, ry * 0.3]]).ritze(dunkler(BROT, 0.5), 1.8, 0.6); }); }
function paket(s, x, y, b, h, f, band) {
  s.rund(x, y, b, h, 4).male(f);
  s.rund(x + b / 2 - 3, y, 6, h, 0).rund(x, y + h / 2 - 3, b, 6, 0).male(band, { linie: false, volumen: 0 });
  s.ellipse(x + b / 2 - 6, y - 3, 6.5, 4, -0.4).ellipse(x + b / 2 + 6, y - 3, 6.5, 4, 0.4).male(band, { breite: 2.5 });
}
function geigeForm(s) {
  const f = mische(F.holzDunkel, F.ton, 0.5);
  s.kreis(0, -73, 4.5).male(F.holzEdel, { breite: 2.5 });
  s.zug([[-6, -68], [6, -68]]).zug([[-6, -63], [6, -63]]).ritze(STIL.linie, 2.2, 1);
  s.ellipse(0, -34, 11, 10).ellipse(0, -14, 14.5, 12.5).male(f, { material: 'holz' });
  s.rund(-2.6, -70, 5.2, 46, 2).male(F.schwarz, { breite: 2.2, volumen: 0 });
  s.zug([[-7, -29], [-8, -19]]).zug([[7, -29], [8, -19]]).ritze(STIL.linie, 1.7, 0.8);
  s.vieleck([[-3, -16], [3, -16], [4.5, -4], [-4.5, -4]], 1.5).male(F.schwarz, { breite: 1.5, volumen: 0 });
  s.zug([[-1.3, -68], [-1.3, -15]]).zug([[1.3, -68], [1.3, -15]]).ritze(F.papier, 0.8, 0.7);
  s.ellipse(-9, -5, 4.5, 3.2, 0.4).male(F.schwarz, { linie: false, volumen: 0 });
}
// Trompete von der Seite: Mundstück links, Schalltrichter rechts, Nullpunkt = Mitte bei den Ventilen
function trompeteForm(s) {
  s.rund(-20, -3, 37, 15, 7).ziehe(F.gold, 3.4);
  s.rund(-37, -6, 52, 5, 2).male(F.gold, { breite: 2.5, material: 'metall' });
  s.rund(-43, -7.5, 8, 8, 2.5).male(F.metallHell, { breite: 2 });
  for (const x of [-9, -2, 5]) { s.rund(x - 2.4, -13, 4.8, 23, 1.5).male(F.messing, { breite: 1.8 }); s.rund(x - 3, -17, 6, 4.5, 1.5).male(F.papier, { breite: 1.5, volumen: 0 }); }
  s.vieleck([[13, -6.5], [13, -0.5], [36, 9], [36, -16]], 3).male(F.gold, { material: 'metall' });
  s.ellipse(36, -3.5, 4.6, 12.5).male(F.messing, { breite: 2.5 });
}
// Zeichen über dem Kopf: dieselbe Sprechblase wie in kleines.js
function blase(s, fn, farbe = F.papier) { s.vieleck([[-6, 16], [6, 16], [0, 26]], 2).kreis(0, 0, 20).male(farbe, { breite: 3.5 }); fn(s); }

// ---------- feste Anordnungen (damit Teile und Bewegung dieselben Orte benutzen) ----------
const ORGEL_PFEIFEN = Array.from({ length: 15 }, (_, i) => { const a = Math.abs(i - 7) / 7; return [-119 + i * 17, 56 + 66 * a * a]; });
const KORB_MUENZEN = [[-11, -65], [6, -64], [-2, -67], [14, -66], [-16, -67], [3, -70], [10, -69], [-7, -71]];
const SCHEIN_FARBEN = { warm: WARM, blau: heller(F.blau, 0.3), rosa: F.rosa };
const BAUM_STUFEN = [[-28, 92], [-80, 76], [-128, 60], [-172, 44]];     // [Unterkante, halbe Breite]
const BAUM_LICHTER = []; for (const [y, b] of BAUM_STUFEN) for (const u of (b > 50 ? [-0.8, -0.3, 0.25, 0.75] : [-0.6, 0.1, 0.7])) BAUM_LICHTER.push([b * 0.62 * u, y - 7 - 12 * u * u]);
const BAUM_LICHTFARBEN = [WARM, F.rot, WARM, F.blau, WARM, F.gruen];
const KRANZ_KERZEN = [[-25, -55, 15], [-12, -62, 20], [13, -62, 25], [26, -55, 30]];   // [x, y, Höhe] – die erste ist am weitesten heruntergebrannt
const BALLON_FARBEN = { bunt: [F.rot, F.gelb, F.blau, F.gruen, F.rosa], weiss: [F.papier, F.creme, heller(F.glas, 0.5), F.papier, F.creme], gold: [F.gold, F.gelb, F.messing, F.creme, F.gold] };
const BALLON_ORTE = [[-24, -116], [22, -122], [-2, -146], [-12, -84], [10, -98]];     // Mitte je Ballon über dem Gewicht; der vierte ist schon schlapp
const seil = u => [-88 + 176 * u, -124 + 2 * u * (1 - u) * 44];                        // durchhängende Schnur zwischen zwei Stangen
const seilSteigung = u => Math.atan2((1 - 2 * u) * 88, 176);
const WIMPEL_FARBEN = [F.rot, F.gelb, F.blau, F.gruen];
const KETTEN_FARBEN = [WARM, F.rot, F.gruen, F.gelb, F.blau];
function stangenPaar(s) { for (const x of [-88, 88]) { s.ellipse(x, 0, 12, 4.5).male(F.metallDunkel); s.rund(x - 3, -128, 6, 128, 2).male(F.holzHell, { material: 'holz', breite: 3 }); s.kreis(x, -130, 4.5).male(F.gold, { breite: 2.5 }); } s.pfad(p => { p.moveTo(-88, -124); p.quadraticCurveTo(0, -80, 88, -124); }, [-88, -124, 88, -100]).ritze(STIL.linie, 2.4, 0.9); }

// =====================================================================================================
// Gottesdienstraum: Ergänzungen
// =====================================================================================================
const GOTTESDIENST = [
  {
    id: 'taufbecken', name: 'Taufbecken', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 70, h: 28, hoehe: 40 },
    beschreibung: 'Steinsäule mit breiter Schale, über dem Rand liegt ein weißes Tuch. Das Wasser schimmert leicht.',
    teile: {
      haupt(s) {
        s.rund(-26, -8, 52, 14, 5).male(F.stein, { material: 'stein' });
        s.vieleck([[-12, -46], [12, -46], [17, -6], [-17, -6]], 4).male(F.stein, { material: 'stein', saat: 2 });
        s.rund(-15, -31, 30, 6, 3).male(dunkler(F.stein, 0.14), { breite: 2.5 });
        s.vieleck([[-38, -70], [38, -70], [24, -44], [-24, -44]], 9).male(heller(F.stein, 0.15), { material: 'stein', saat: 3 });
        s.ellipse(0, -70, 38, 11).male(F.stein, { material: 'stein', saat: 4 });
        s.ellipse(0, -69, 30, 7.5).male(F.wasser, { breite: 2.5, volumen: 0 });
        s.vieleck([[19, -77], [35, -72], [37, -49], [24, -53]], 3).male(F.papier, { breite: 2.5, material: 'stoff' });
      },
      schimmer(s) { s.ellipse(-9, 0, 7, 1.5).ellipse(8, 2.5, 4.5, 1.2).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { const p = phase(d); m.teil('haupt'); m.teil('schimmer', Math.sin(t * 0.7 + p) * 5, -70, { alpha: 0.5 + 0.3 * Math.sin(t * 1.6 + p) }); }
  },
  {
    id: 'kerzenstaender', name: 'Kerzenständer', kategorie: 'gottesdienst', groesse: [1, 1], zustand: { an: true }, schatten: { b: 44, h: 18, hoehe: 14 },
    beschreibung: 'Hoher Messingständer mit einer dicken Kerze, an der ein Wachstropfen herunterläuft. Brennt sie (d.z.an), flackert die Flamme und gibt warmes Licht.',
    teile: {
      haupt(s) {
        s.ellipse(0, 0, 20, 7).male(F.messing, { material: 'metall' });
        s.rund(-4, -84, 8, 84, 3).male(F.messing, { material: 'metall' });
        s.ellipse(0, -44, 8.5, 5).male(F.gold, { breite: 2.5 });
        s.vieleck([[-17, -93], [17, -93], [9, -82], [-9, -82]], 3).male(F.gold, { material: 'metall' });
        s.rund(-9, -126, 18, 35, 4).male(F.papier, { breite: 3 });
        s.kapsel(5, -122, 5, -108, 4.5).male(F.creme, { breite: 1.6, volumen: 0 });
        s.zug([[0, -126], [0, -131]]).ritze(STIL.linie, 1.8, 1);
      },
      flamme: flammeForm
    },
    aufbau(m, d, t) { m.teil('haupt'); if (d.z.an) brenne(m, 0, -131, t, phase(d), 1.8, 1.1); }
  },
  {
    id: 'kollektenkorb', name: 'Kollektenkorb', kategorie: 'gottesdienst', groesse: [1, 1], zustand: { fuellung: 0 }, schatten: { b: 50, h: 20, hoehe: 16 },
    beschreibung: 'Geflochtener Korb auf einem Ständer. Je voller (d.z.fuellung 0–1), desto mehr Münzen und Scheine liegen darin – irgendwann auch ein Hosenknopf.',
    teile: {
      korb(s) {
        stativ(s, -40, 4, 18);
        s.vieleck([[-28, -64], [28, -64], [20, -38], [-20, -38]], 7).male(KORB, { innen: flechten(KORB) });
        s.ellipse(0, -65, 29, 9.5).male(dunkler(KORB, 0.1), { breite: 3 });
        s.ellipse(0, -64.5, 23, 6.5).male(dunkler(KORB, 0.5), { linie: false, volumen: 0 });
      },
      muenze(s) { s.ellipse(0, 0, 5.5, 3.2).male(F.gelb, { breite: 2 }); s.ellipse(0, 0, 3, 1.5).ritze(F.messing, 1.2, 0.9); },
      schein(s) { s.rund(-9, -4.5, 18, 9, 1.5).male(heller(F.stoffGruen, 0.35), { breite: 2 }); s.ellipse(0, 0, 3.2, 2.6).male(F.creme, { linie: false, volumen: 0 }); },
      knopf(s) { s.kreis(0, 0, 4.2).male(F.blau, { breite: 2 }); s.punkt(-1.4, 0, 0.9, STIL.linie).punkt(1.4, 0, 0.9, STIL.linie); }
    },
    aufbau(m, d) {
      const f = Math.max(0, Math.min(1, d.z.fuellung)), n = Math.round(f * KORB_MUENZEN.length);
      m.teil('korb');
      if (f > 0.4) m.teil('schein', -5, -69, { dreh: 0.35 });
      for (let i = 0; i < n; i++) m.teil('muenze', KORB_MUENZEN[i][0], KORB_MUENZEN[i][1]);
      if (f > 0.8) m.teil('schein', 9, -73, { dreh: -0.5 });
      if (f > 0.6) m.teil('knopf', -13, -72);
    }
  },
  {
    id: 'liedtafel', name: 'Liedtafel', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 50, h: 20, hoehe: 30 },
    beschreibung: 'Holztafel auf einem Ständer mit Steckleisten und hellen Kärtchen. Ein Kärtchen steckt schief.',
    teile: {
      haupt(s) {
        stativ(s, -70, 4, 20);
        s.rund(-28, -136, 56, 72, 5).male(F.holzDunkel, { material: 'holz' });
        s.rund(-30, -142, 60, 10, 4).male(F.holzEdel, { breite: 3 });
        const reihen = [3, 2, 3, 1];
        for (let r = 0; r < 4; r++) {
          const y = -127 + r * 15;
          s.rund(-23, y, 46, 12, 2).male(dunkler(F.holzDunkel, 0.4), { breite: 1.6, volumen: 0 });
          for (let i = 0; i < reihen[r]; i++) {
            const x = -20 + i * 14;
            if (r === 2 && i === 2) s.in(x + 6, y + 5, 0.28, t => t.rund(-5.5, -4.5, 11, 9, 1.5).male(F.papier, { breite: 1.4, volumen: 0 }));
            else s.rund(x, y + 1.5, 11, 9, 1.5).male(r === 0 ? F.creme : F.papier, { breite: 1.4, volumen: 0 });
          }
        }
      }
    }
  },
  {
    id: 'kreuz', name: 'Stehendes Kreuz', kategorie: 'gottesdienst', groesse: [1, 1], varianten: { tuch: ['', 'weiss', 'lila', 'rot'] }, schatten: { b: 60, h: 22, hoehe: 40 },
    beschreibung: 'Großes Holzkreuz auf einem Steinsockel. Auf Wunsch liegt ein Tuch über dem Querbalken (v.tuch: weiss, lila oder rot), das sich kaum merklich bewegt.',
    teile: {
      haupt(s) {
        s.rund(-27, -10, 54, 16, 5).male(F.stein, { material: 'stein' });
        s.rund(-17, -21, 34, 13, 4).male(F.holzEdel, { material: 'holz' });
        s.rund(-8, -170, 16, 152, 3).rund(-40, -136, 80, 15, 3).male(F.holzDunkel, { material: 'holz' });
      },
      tuch(s, v) {
        const f = { weiss: F.papier, lila: F.stoffLila, rot: F.stoffRot }[v.tuch] || F.papier;
        s.pfad(p => {
          p.moveTo(-41, -3); p.lineTo(-25, -3); p.bezierCurveTo(-14, 9, 14, 9, 25, -3); p.lineTo(41, -3);
          p.lineTo(43, 34); p.lineTo(32, 44); p.lineTo(30, 11); p.bezierCurveTo(16, 40, -16, 40, -30, 11);
          p.lineTo(-31, 58); p.lineTo(-43, 48); p.closePath();
        }, [-43, -3, 43, 58]).male(f, { material: 'stoff', breite: 3 });
        s.pfad(p => { p.moveTo(-25, 6); p.bezierCurveTo(-12, 22, 12, 22, 25, 6); }).pfad(p => { p.moveTo(-22, 15); p.bezierCurveTo(-10, 30, 10, 30, 22, 15); }).ritze(dunkler(f, 0.5), 1.6, 0.3);
        s.zug([[-36, 4], [-37, 46]]).zug([[36, 4], [37, 32]]).ritze(dunkler(f, 0.5), 1.6, 0.3);
      }
    },
    aufbau(m, d, t) { m.teil('haupt'); if (d.v.tuch) m.teil('tuch', 0, -136, { dreh: Math.sin(t * 0.8 + phase(d)) * 0.008 }); }
  },
  {
    id: 'orgel', name: 'Orgel', kategorie: 'gottesdienst', groesse: [3, 1], zustand: { gespielt: false }, schatten: { b: 290, h: 46, hoehe: 70, eckig: true },
    beschreibung: 'Orgel mit Pfeifen in abgestufter Höhe und Spieltisch mit zwei Tastenreihen; daneben stehen die Orgelschuhe. Wird sie gespielt (d.z.gespielt), „atmen“ die Pfeifen und Noten steigen auf.',
    teile: {
      gehaeuse(s) {
        s.rund(-136, -262, 272, 160, [16, 16, 0, 0]).male(F.holzEdel, { material: 'holz' });
        s.rund(-127, -251, 254, 138, 9).male(dunkler(F.holzEdel, 0.5), { breite: 2.5, volumen: 0 });
        s.rund(-140, -112, 280, 118, 8).male(F.holzDunkel, { material: 'holz' });
        s.rund(-62, -86, 124, 42, 5).male(dunkler(F.holzDunkel, 0.45), { breite: 2.5, volumen: 0 });
        for (const y of [-80, -65]) {
          s.rund(-52, y, 104, 10, 2).male(F.papier, { breite: 2, volumen: 0 });
          for (let i = 0; i < 15; i++) { s.zug([[-52 + (i + 1) * 6.5, y], [-52 + (i + 1) * 6.5, y + 10]]).ritze(STIL.linie, 1, 0.4); if (i % 7 !== 2 && i % 7 !== 6) { s.c.fillStyle = F.schwarz; s.c.fillRect(-50 + i * 6.5 + 2.6, y, 3.8, 6); } }
        }
        for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) s.kreis(sx * (76 + (i % 2) * 13), -80 + Math.floor(i / 2) * 13, 3.6).male(F.creme, { breite: 1.8 });
        s.rund(-56, -14, 112, 16, 3).male(dunkler(F.holzDunkel, 0.3), { breite: 2.5 });
        for (let i = 0; i < 9; i++) s.rund(-48 + i * 11, -11, 6, 12, 2).male(i % 3 === 1 ? F.holzEdel : F.holzBlass, { breite: 1.4, volumen: 0 });
        s.ellipse(100, 2, 9, 4.5, -0.15).ellipse(116, 4, 9, 4.5, 0.1).male(F.schwarz, { breite: 2.5 });
      },
      pfeife(s) {
        s.vieleck([[-6.5, -100], [6.5, -100], [6.5, -11], [0, 0], [-6.5, -11]], 2).male(F.metallHell, { material: 'metall', breite: 3 });
        s.vieleck([[-4, -22], [4, -22], [0, -15]], 1).male(F.metallDunkel, { linie: false, volumen: 0 });
      },
      sims(s) {
        s.rund(-144, -122, 288, 14, 5).male(F.holz, { material: 'holz' });
        s.rund(-25, -124, 50, 28, 2).male(F.papier, { breite: 2.5 });
        s.zug([[0, -124], [0, -96]]).ritze(STIL.linie, 1.4, 0.5);
        for (let i = 0; i < 4; i++) s.zug([[-21, -118 + i * 5.5], [-4, -118 + i * 5.5]]).zug([[4, -118 + i * 5.5], [21, -118 + i * 5.5]]).ritze(STIL.linie, 1.1, 0.45);
      }
    },
    aufbau(m, d, t) {
      const an = d.z.gespielt, p = phase(d);
      m.teil('gehaeuse');
      ORGEL_PFEIFEN.forEach(([x, h], i) => m.teil('pfeife', x, -118, { sy: h / 100 * (1 + (an ? Math.sin(t * 5 + i * 1.3 + p) * 0.03 : 0)) }));
      m.teil('sims');
      if (an) m.partikel('noten', 0, -250, 1.3, { streuung: 1.6 });
    }
  },
  {
    id: 'kirchenbank', name: 'Kirchenbank', kategorie: 'gottesdienst', groesse: [2, 1], drehbar: true, sitzplatz: true,
    beschreibung: 'Lange Holzbank mit Rückenlehne und runden Wangen. Auf der Sitzfläche liegt ein vergessenes Gesangbuch. Drehbar (0 = Blick zur Kamera, 2 = Blick weg, 1/3 = seitlich).',
    teile: {
      sitz(s) {
        s.rund(-82, -38, 164, 19, 4).male(F.holz, { material: 'holz' });
        s.rund(-82, -21, 164, 9, 3).male(dunkler(F.holzDunkel, 0.1), { breite: 3 });
        for (const x of [-88, 88]) s.rund(x - 7, -42, 14, 48, 4).male(F.holzEdel, { material: 'holz' });
        gesangbuch(s, 50, -30, -0.14);
      },
      lehne(s) {
        s.rund(-84, -72, 168, 46, 5).male(F.holzDunkel, { material: 'holz' });
        for (const x of [-42, 0, 42]) s.zug([[x, -64], [x, -32]]).ritze(dunkler(F.holzDunkel, 0.5), 2, 0.4);
        s.rund(-90, -79, 180, 10, 4).male(F.holzEdel, { material: 'holz', breite: 3.5 });
        for (const x of [-88, 88]) s.rund(x - 7, -84, 14, 90, [7, 7, 3, 3]).male(F.holzEdel, { material: 'holz' });
      },
      seite(s) {
        s.rund(-31, -252, 14, 218, [7, 7, 3, 3]).male(F.holzDunkel, { material: 'holz' });
        s.rund(-17, -208, 48, 180, 4).male(F.holz, { material: 'holz' });
        s.in(8, -150, 1.4, t => gesangbuch(t, 0, 0, 0));
        s.rund(-33, -86, 17, 92, [8, 8, 3, 3]).male(F.holzEdel, { material: 'holz' });
        s.rund(-18, -40, 52, 15, 4).male(F.holzDunkel, { material: 'holz' });
        s.rund(24, -27, 10, 33, 3).male(F.holzEdel, { breite: 3.5 });
      }
    },
    aufbau(m, d) {
      const r = d.dreh | 0;
      if (r % 2) m.schatten(74, 196, 26, 0, -88, true); else m.schatten(184, 34, 26, 0, 0, true);    // der Schatten dreht sich mit, deshalb hier statt als Eintrag
      if (r === 0) { m.teil('lehne', 0, 0, { tiefe: -0.06 }); m.teil('sitz', 0, 0, { tiefe: -0.04 }); }
      else if (r === 2) { m.teil('sitz', 0, 0, { tiefe: -0.04 }); m.teil('lehne', 0, 14, { tiefe: 0.05 }); }
      else m.teil('seite', 0, 0, { tiefe: -1.9, sx: r === 1 ? 1 : -1 });
    }
  },
  {
    id: 'buehnenlicht', name: 'Scheinwerfer', kategorie: 'gottesdienst', groesse: [1, 1], zustand: { an: false }, varianten: { farbe: ['warm', 'blau', 'rosa'] }, schatten: { b: 50, h: 20, hoehe: 14 },
    beschreibung: 'Scheinwerfer auf einem Stativ, am Bein klebt ein Rest Gaffa-Band. Ist er an (d.z.an), schwenkt ein farbiger Lichtkegel langsam hin und her (v.farbe: warm, blau, rosa).',
    bereite(d) { if (d.v.farbe === undefined) d.v.farbe = ['warm', 'blau', 'rosa'][d.saat % 3]; },
    teile: {
      fuss(s) { stativ(s, -112, 6, 24); s.in(1, -52, 0.12, t => t.rund(-4.5, -5, 9, 10, 1.5).male(F.metallHell, { breite: 1.6, volumen: 0 })); s.rund(-9, -122, 18, 10, 3).male(F.metallDunkel, { breite: 3 }); },
      kopf(s) {
        s.vieleck([[-13, -8], [13, -8], [18, 24], [-18, 24]], 5).male(GERAET);
        s.rund(-10, -14, 20, 8, 3).male(GERAET_HELL, { breite: 2.5 });
        s.ellipse(0, 24, 16, 6).male(F.metallHell, { breite: 2.5 });
      },
      linse(s) { s.ellipse(0, 24, 12.5, 4).male('#fff', { linie: false, volumen: 0 }); },
      kegel(s) {
        const c = s.c, g = c.createLinearGradient(0, 24, 0, 150);
        g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.6, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(-12, 24); c.lineTo(12, 24); c.lineTo(54, 150); c.lineTo(-54, 150); c.closePath(); c.fill();
      }
    },
    aufbau(m, d, t) {
      const an = d.z.an, f = SCHEIN_FARBEN[d.v.farbe] || WARM, w = an ? Math.sin(t * 0.6 + phase(d)) * 0.38 : 0.15;
      m.teil('fuss');
      if (an) m.teil('kegel', 0, -122, { dreh: w, ebene: EBENE.leucht, ton: f, alpha: 0.5 });
      m.teil('kopf', 0, -122, { dreh: w });
      if (an) { m.teil('linse', 0, -122, { dreh: w, ebene: EBENE.leucht, ton: f }); m.licht(-Math.sin(w) * 110, -122 + Math.cos(w) * 110, 2.2, f, 0.8); }
    }
  },
  {
    id: 'nebelmaschine', name: 'Nebelmaschine', kategorie: 'gottesdienst', groesse: [1, 1], zustand: { an: false }, schatten: { b: 76, h: 26, hoehe: 12, eckig: true },
    beschreibung: 'Kleiner schwarzer Kasten mit Düse, daneben der halb leere Nebelfluid-Kanister. Läuft sie (d.z.an), quillt Nebel aus der Düse.',
    teile: {
      haupt(s) {
        s.zug([[20, -14], [30, -30], [36, -26]], true).ritze(STIL.linie, 2.2, 0.9);
        s.rund(28, -22, 17, 26, 4).male(F.kunststoff, { breite: 3 }); s.rund(30, -8, 13, 10, 2).male(F.wasser, { linie: false, volumen: 0 }); s.rund(32, -27, 8, 6, 2).male(F.blau, { breite: 2 });
        s.zug([[-14, -30], [-14, -39], [10, -39], [10, -30]]).ziehe(F.metallDunkel, 3.5);
        s.rund(-42, -22, 12, 12, 3).male(F.metall, { breite: 2.5, material: 'metall' });
        s.rund(-32, -32, 54, 34, 6).male(GERAET);
        for (let i = 0; i < 3; i++) s.zug([[-24, -12 + i * 4], [-4, -12 + i * 4]]).ritze(F.schwarz, 1.8, 0.7);
        beine(s, [-24, 14], 1, 6, F.gummi, 8);
      },
      lampe(s) { s.kreis(0, 0, 2.6).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      m.teil('haupt'); m.teil('lampe', 12, -23, { ton: d.z.an ? F.gruen : F.rot, alpha: d.z.an ? 0.6 + 0.4 * Math.sin(t * 5 + phase(d)) : 0.5 });
      if (d.z.an) m.partikel('dampf', -48, -14, 6, { vx: d.spiegel ? 0.3 : -0.3, vy: 0.27, skala: 1.5 });
    }
  },
  {
    id: 'monitorbox', name: 'Monitorbox', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 84, h: 28, hoehe: 14, eckig: true },
    beschreibung: 'Flache, schräge Bühnenbox. Vorn klebt die Setliste vom letzten Sonntag.',
    teile: {
      haupt(s) {
        s.vieleck([[-38, -30], [38, -30], [42, 4], [-42, 4]], 6).male(GERAET);
        s.vieleck([[-31, -54], [31, -54], [38, -28], [-38, -28]], 7).male(GERAET_HELL, { innen: g => { for (let x = -40; x <= 40; x += 6) g.zug([[x * 0.82, -54], [x, -28]]).ritze(F.schwarz, 1.7, 0.6); for (const y of [-46, -37]) g.zug([[-40, y], [40, y]]).ritze(F.schwarz, 1.4, 0.45); } });
        s.rund(-30, -18, 20, 8, 3).male(F.schwarz, { linie: false, volumen: 0 });
        s.in(18, -13, 0.1, t => { t.rund(-10, -10, 20, 20, 1.5).male(F.papier, { breite: 2 }); for (let i = 0; i < 4; i++) t.zug([[-6, -5 + i * 4.5], [6 - (i % 2) * 4, -5 + i * 4.5]]).ritze(STIL.linie, 1.2, 0.5); t.rund(-5, -13, 10, 5, 1).male(F.stoffGelb, { linie: false, volumen: 0 }); });
      }
    }
  },
  {
    id: 'notenstaender', name: 'Notenständer', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 50, h: 20, hoehe: 14 },
    beschreibung: 'Notenständer mit aufgeschlagenem Notenblatt. Ein zweites Blatt ist schon halb heruntergerutscht.',
    teile: {
      haupt(s) {
        stativ(s, -90, 6, 22);
        s.in(0, -104, -0.05, t => {
          t.rund(-27, -19, 54, 36, 3).male(F.metallDunkel, { breite: 3 });
          t.rund(-21, -17, 26, 31, 1.5).male(F.papier, { breite: 2 });
          for (let i = 0; i < 4; i++) t.zug([[-17, -11 + i * 6.5], [1, -11 + i * 6.5]]).ritze(STIL.linie, 1.1, 0.45);
          t.punkt(-12, -9, 1.8, STIL.linie).punkt(-5, -3, 1.8, STIL.linie).punkt(-10, 4, 1.8, STIL.linie);
        });
        s.in(17, -92, 0.55, t => { t.rund(-12, -16, 24, 31, 1.5).male(F.papier, { breite: 2 }); for (let i = 0; i < 4; i++) t.zug([[-8, -10 + i * 6.5], [8, -10 + i * 6.5]]).ritze(STIL.linie, 1.1, 0.45); });
        s.in(0, -104, -0.05, t => t.rund(-29, 15, 58, 6, 2).male(F.metallDunkel, { breite: 2.5 }));
      }
    }
  },
  {
    id: 'cajon', name: 'Cajón', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 56, h: 24, hoehe: 30, eckig: true },
    beschreibung: 'Trommelkiste aus Holz mit Schallloch. Obendrauf liegt ein rotes Sitzkissen.',
    teile: {
      haupt(s) {
        beine(s, [-17, 17], 0, 6, F.gummi, 8);
        s.rund(-25, -58, 50, 60, 5).male(F.holz, { material: 'holz' });
        s.rund(-20, -53, 40, 51, 3).male(F.holzBlass, { breite: 2.5, material: 'holz' });
        s.kreis(0, -34, 8.5).male(dunkler(F.holzEdel, 0.4), { breite: 2.5, volumen: 0 });
        for (const [x, y] of [[-16, -49], [16, -49], [-16, -6], [16, -6]]) s.punkt(x, y, 1.5, F.metallDunkel);
        s.rund(-23, -67, 46, 12, 5).male(F.stoffRot, { material: 'stoff', breite: 3.5 });
      }
    }
  },
  {
    id: 'geige', name: 'Geige', kategorie: 'gottesdienst', groesse: [1, 1], zustand: { gespielt: false }, schatten: { b: 44, h: 18, hoehe: 12 },
    beschreibung: 'Geige auf einem Ständer, der Bogen lehnt daneben. Wird sie gespielt (d.z.gespielt), ist der Ständer leer – die Figur hält sie (Teil hand).',
    teile: {
      staender(s) { s.zug([[-15, 4], [0, -30], [15, 4]]).ziehe(F.metallDunkel, 4); s.zug([[-8, -8], [8, -8]]).ziehe(F.metallDunkel, 3.5); },
      haupt(s) { s.in(0, 0, 0, t => geigeForm(t), 0.92); },
      bogen(s) { s.zug([[0, 0], [7, -70]]).ziehe(F.holzEdel, 2.2); s.zug([[3, -2], [9, -68]]).ritze(F.papier, 1.4, 0.9); s.rund(-1, -6, 6, 8, 1.5).male(F.schwarz, { breite: 1.5, volumen: 0 }); },
      hand(s) { s.in(0, 46, 0, t => geigeForm(t), 0.9); }
    },
    aufbau(m, d) { m.teil('staender'); if (!d.z.gespielt) { m.teil('bogen', 20, 3); m.teil('haupt', 1, -6, { dreh: 0.1 }); } }
  },
  {
    id: 'blaeser', name: 'Trompete', kategorie: 'gottesdienst', groesse: [1, 1], zustand: { gespielt: false }, schatten: { b: 44, h: 18, hoehe: 10 },
    beschreibung: 'Goldene Trompete, die mit dem Schalltrichter nach unten auf einem Ständer steckt; am Ständer hängt das Putztuch. Wird sie gespielt (d.z.gespielt), hält die Figur sie (Teil hand).',
    teile: {
      staender(s) {
        s.zug([[-17, 5], [0, -8], [17, 5]]).ziehe(F.metallDunkel, 4); s.zug([[0, -8], [0, -26]]).ziehe(F.metallDunkel, 4);
        s.vieleck([[-20, -2], [-10, -5], [-9, 9], [-14, 6], [-19, 11]], 2).male(F.stoffGelb, { breite: 2.2, material: 'stoff' });
      },
      haupt(s) { trompeteForm(s); },
      hand(s) { s.in(2, -2, -0.12, t => trompeteForm(t), 0.85); }
    },
    aufbau(m, d) { m.teil('staender'); if (!d.z.gespielt) m.teil('haupt', -8, -44, { dreh: 1.22 }); }
  },
  {
    id: 'chorpodest', name: 'Chorpodest', kategorie: 'gottesdienst', groesse: [2, 1], schatten: { b: 196, h: 40, hoehe: 30, eckig: true },
    beschreibung: 'Zwei breite Stufen aus Holz für den Chor. Auf der unteren klebt noch ein Kreuz aus Klebeband als Stehmarke.',
    teile: {
      haupt(s) {
        s.rund(-94, -50, 188, 56, 5).male(F.holz, { material: 'holz' });
        s.rund(-96, -64, 192, 19, 5).male(F.holzHell, { material: 'holz', saat: 2 });
        s.rund(-94, -22, 188, 28, 5).male(F.holz, { material: 'holz', saat: 3 });
        s.rund(-96, -36, 192, 19, 5).male(F.holzHell, { material: 'holz', saat: 4 });
        for (const y of [-46, -18]) s.zug([[-94, y], [94, y]]).ritze(F.metallDunkel, 2.4, 0.5);
        s.zug([[-58, -31], [-46, -23]]).zug([[-46, -31], [-58, -23]]).ritze(F.papier, 3, 0.95);
      }
    }
  },
  {
    id: 'banner', name: 'Banner', kategorie: 'gottesdienst', groesse: [1, 1], varianten: { motiv: [0, 1, 2] }, schatten: { b: 70, h: 16, hoehe: 30, eckig: true },
    beschreibung: 'Rollup-Aufsteller ohne Schrift, mit schlichtem Motiv (v.motiv: 0 Taube, 1 Kreuz, 2 Herz). Unten rollt sich eine Ecke leicht ein.',
    bereite(d) { if (d.v.motiv === undefined) d.v.motiv = d.saat % 3; },
    teile: {
      haupt(s, v) {
        const mo = v.motiv || 0, bg = [F.stoffBlau, F.stoffLila, F.creme][mo];
        s.rund(-34, -5, 68, 10, 4).male(F.metallHell, { material: 'metall' });
        s.rund(-30, -154, 60, 150, 3).male(bg, { innen: g => { g.rund(-34, -40, 68, 40, 0).male(dunkler(bg, 0.16), { linie: false, volumen: 0 }); g.ellipse(0, -100, 27, 27).male(heller(bg, 0.14), { linie: false, volumen: 0 }); } });
        s.rund(-33, -159, 66, 8, 3).male(F.metallHell, { breite: 2.5 });
        if (mo === 0) {
          s.ellipse(-2, -98, 14, 8.5, -0.3).kreis(11, -108, 6).vieleck([[-12, -96], [-25, -88], [-22, -100]], 2).vieleck([[-8, -102], [2, -124], [8, -104]], 3).male(F.papier, { breite: 2.5 });
          s.vieleck([[16, -109], [22, -107], [16, -105]], 1).male(F.orange, { breite: 1.5 });
          s.punkt(12, -109, 1.3, STIL.linie);
          s.zug([[21, -106], [27, -100]]).ritze(F.laubDunkel, 1.8, 1); s.ellipse(26, -103, 3.4, 1.8, 0.8).ellipse(24, -98, 3.4, 1.8, 2).male(F.laubHell, { breite: 1.4 });
        } else if (mo === 1) s.rund(-4.5, -126, 9, 50, 2).rund(-15, -113, 30, 9, 2).male(F.gold, { breite: 2.5 });
        else herzForm(s, 0, -98, 1.7, KRAEFTIG_ROT);
        s.vieleck([[30, -16], [30, -4], [18, -4]], 2).male(heller(bg, 0.45), { breite: 2 });
      }
    }
  },
  {
    id: 'abendmahl', name: 'Abendmahlstisch', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 80, h: 30, hoehe: 36, eckig: true },
    beschreibung: 'Kleiner Holztisch mit weißem Tuch, goldenem Kelch und einem Brot auf dem Teller. Daneben liegt ein sauber gefaltetes Leinentuch.',
    teile: {
      haupt(s) {
        beine(s, [-29, 29], -44, 6, F.holzDunkel, 7);
        s.rund(-39, -56, 78, 14, 5).male(F.holz, { material: 'holz' });
        s.rund(-25, -52, 50, 24, [0, 0, 6, 6]).male(F.papier, { material: 'stoff', breite: 3 });
        s.rund(-31, -60, 62, 11, 3).male(F.papier, { material: 'stoff', breite: 3 });
        s.ellipse(17, -61, 15, 4.5).male(F.metallHell, { breite: 2.5 }); s.ellipse(17, -66, 11, 7).male(BROT, { breite: 2.5 });
        s.zug([[13, -70], [16, -64]]).zug([[19, -70], [22, -64]]).ritze(dunkler(BROT, 0.5), 1.8, 0.6);
        s.rund(-5, -65, 10, 5, 1.5).male(F.creme, { breite: 2, volumen: 0 });
        s.ellipse(-16, -60, 8, 3).male(F.gold, { breite: 2.5 }); s.rund(-18, -76, 4, 16, 1.5).male(F.gold, { breite: 2.5 });
        s.vieleck([[-26, -93], [-6, -93], [-10, -75], [-22, -75]], 5).male(F.gold, { material: 'metall' });
        s.ellipse(-16, -93, 10, 3.2).male(F.messing, { breite: 2.2 });
      }
    }
  },
  {
    id: 'gesangbuchwagen', name: 'Gesangbuchwagen', kategorie: 'gottesdienst', groesse: [1, 1], zustand: { fuellung: 1 }, schatten: { b: 80, h: 28, hoehe: 40, eckig: true },
    beschreibung: 'Rollwagen mit zwei Böden voller Gesangbücher (d.z.fuellung 0–1: wie viele noch da sind). Ein Rad steht quer.',
    teile: {
      wagen(s) {
        s.kreis(-27, 2, 5.5).male(F.gummi, { breite: 2.5 }); s.ellipse(27, 2, 3, 5.5).male(F.gummi, { breite: 2.5 });
        s.zug([[36, -76], [45, -86], [45, -70]]).ziehe(F.metallDunkel, 3.5);
        for (const y of [-76, -40]) s.rund(-31, y, 62, 32, 2).male(dunkler(F.holz, 0.4), { breite: 2, volumen: 0 });
        for (const x of [-36, 29]) s.rund(x, -80, 7, 78, 3).male(F.holz, { material: 'holz', breite: 3.5 });
        for (const y of [-44, -8]) s.rund(-34, y, 68, 7, 2).male(F.holzHell, { material: 'holz', breite: 3 });
      },
      buch0(s) { buchRuecken(s, F.stoffBlau); }, buch1(s) { buchRuecken(s, F.stoffRot); }, buch2(s) { buchRuecken(s, F.stoffGruen); }
    },
    aufbau(m, d) {
      const n = Math.round(Math.max(0, Math.min(1, d.z.fuellung)) * 16);
      m.teil('wagen');
      for (let i = 0; i < n; i++) {
        const unten = i < 8, k = i % 8, schief = i === n - 1 && n % 8 !== 0;
        m.teil('buch' + (i * 5 + (d.saat + i) % 2) % 3, -26.5 + k * 7.5 + (schief ? 3 : 0), unten ? -8 : -44, { sy: 0.84 + ((i * 7 + d.saat) % 5) * 0.04, dreh: schief ? 0.22 : 0 });
      }
    }
  },
  {
    id: 'spendenbox', name: 'Spendenbox', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 54, h: 22, hoehe: 40, eckig: true },
    beschreibung: 'Holzkasten mit kleinem Vorhängeschloss auf einer Säule. Der Münzschlitz ist an einer Ecke mit einem Pflaster geflickt.',
    teile: {
      haupt(s) {
        s.rund(-21, -7, 42, 13, 4).male(F.holzDunkel, { material: 'holz' });
        s.rund(-9, -62, 18, 58, 3).male(F.holz, { material: 'holz' });
        s.rund(-26, -104, 52, 44, 5).male(F.holzDunkel, { material: 'holz' });
        s.rund(-28, -114, 56, 16, 5).male(F.holz, { material: 'holz', saat: 2 });
        s.rund(-11, -108.5, 22, 4.5, 2).male(F.schwarz, { linie: false, volumen: 0 });
        s.in(11, -105, 0.6, t => { t.rund(-9, -3.5, 18, 7, 3.5).male(HAUT, { breite: 1.6, volumen: 0 }); t.rund(-3, -3, 6, 6, 1).male(F.creme, { linie: false, volumen: 0 }); });
        s.pfad(p => p.arc(0, -85, 4.5, Math.PI, 0)).ritze(STIL.linie, 2.6, 1);
        s.rund(-6.5, -85, 13, 11, 2).male(F.messing, { breite: 2.5, material: 'metall' });
      }
    }
  }
];
function gesangbuch(s, x, y, dreh) { s.in(x, y, dreh, t => { t.rund(-12, -6, 24, 11, 2).male(F.stoffRot, { breite: 2.5 }); t.zug([[-10, 4.5], [10, 4.5]]).ritze(F.papier, 1.6, 0.9); t.zug([[0, -3], [0, 2]]).zug([[-2, -1.2], [2, -1.2]]).ritze(F.gold, 1.5, 1); }); }
function buchRuecken(s, f) { s.rund(-3.4, -24, 6.8, 24, 1.5).male(f, { breite: 2 }); s.c.fillStyle = F.gold; s.c.fillRect(-2.2, -19, 4.4, 2.2); }

// =====================================================================================================
// Feste: Kirchenjahr und Feiern (alles Deko)
// =====================================================================================================
const FEIERN = [
  {
    id: 'weihnachtsbaum', name: 'Weihnachtsbaum', kategorie: 'feste', groesse: [2, 2], feld: [-200, -420, 200, 100], fuss: 0.5, schatten: { b: 170, h: 66, hoehe: 60 },
    beschreibung: 'Große Tanne mit bunten Kugeln und Lichterkette, der Stern auf der Spitze sitzt ein wenig schief. Die Lichter funkeln durcheinander, nachts gibt der Baum warmes Licht.',
    teile: {
      staender(s) {
        s.rund(-8, -40, 16, 36, 4).male(F.stamm, { material: 'holz' });
        s.vieleck([[-22, -12], [22, -12], [30, 6], [-30, 6]], 5).male(FESTGRUEN, { material: 'metall' });
      },
      nadeln(s) {
        BAUM_STUFEN.forEach(([y, b], i) => s.vieleck([[0, y - 84], [b, y], [-b, y]], 12).male(F.tanne, { material: 'laub', saat: 5 + i }));
        for (const [y, b] of BAUM_STUFEN) s.zug([[-b * 0.6, y - 19], [0, y - 5], [b * 0.6, y - 19]], true).ritze(STIL.linie, 1.8, 0.6);
        const kugeln = [[-62, -30, F.rot], [-18, -24, F.gold], [34, -22, F.blau], [68, -32, F.rot], [-46, -80, F.gold], [6, -72, F.rot], [48, -82, F.papier], [-30, -128, F.blau], [22, -126, F.gold], [-14, -172, F.rot], [20, -176, F.papier], [-34, -52, F.papier], [30, -56, F.gold], [0, -106, F.rot], [-4, -152, F.gold]];
        for (const [x, y, f] of kugeln) { s.kreis(x, y, 6).male(f, { breite: 2.5 }); s.glanz(x - 2, y - 2, 4, 2, -0.6, 0.6); }
      },
      stern(s) { s.vieleck(sternPunkte(0, 0, 19, 8.5), 3).male(F.gold, { breite: 3.5 }); s.vieleck(sternPunkte(0, 0, 9, 4.5), 1).male(F.licht, { linie: false, volumen: 0 }); },
      licht(s) { s.kreis(0, 0, 3.8).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      const p = phase(d), n = Math.min(1, m.nacht * 1.6);
      m.teil('staender'); m.teil('nadeln', 0, 0, { tiefe: 0.01 }); m.teil('stern', 1, -262, { dreh: 0.17, tiefe: 0.02 });
      BAUM_LICHTER.forEach(([x, y], i) => {
        const a = 0.5 + 0.5 * Math.sin(t * (1.7 + (i % 3) * 0.8) + i * 2.1 + p), f = BAUM_LICHTFARBEN[i % BAUM_LICHTFARBEN.length];
        m.teil('licht', x, y, { ebene: EBENE.leucht, ton: f, alpha: 0.45 + 0.55 * a });
        if (n > 0.05) m.bild('sys/licht', x, y, { sx: 0.16, ebene: EBENE.leucht, ton: f, alpha: 0.4 * a * n });
      });
      if (n > 0.05) { m.teil('stern', 1, -262, { dreh: 0.17, ebene: EBENE.leucht, alpha: 0.7 * n }); m.licht(0, -120, 3.2, WARM, 0.85 * n); }
    }
  },
  {
    id: 'adventskranz', name: 'Adventskranz', kategorie: 'feste', groesse: [1, 1], zustand: { kerzen: 4 }, zustandMax: { kerzen: 4 }, schatten: { b: 70, h: 26, hoehe: 30 },
    beschreibung: 'Tannenkranz mit roter Schleife auf einem runden Tischchen. d.z.kerzen (0–4) Kerzen brennen; die erste ist schon am weitesten heruntergebrannt.',
    teile: {
      haupt(s) {
        s.ellipse(0, 1, 22, 7).male(F.holzDunkel); s.rund(-5, -44, 10, 46, 3).male(F.holzDunkel, { material: 'holz' });
        s.rund(-41, -48, 82, 9, 4).male(F.holzDunkel, { breite: 3.5 }); s.ellipse(0, -49, 41, 12).male(F.holz, { material: 'holz' });
        const ring = []; for (let i = 0; i < 14; i++) { const w = i / 14 * 6.2832; ring.push([Math.cos(w) * 29, -55 + Math.sin(w) * 9, 9.5]); }
        s.bausch(ring).male(F.tanne, { material: 'laub', saat: 8 });
        s.ellipse(0, -56, 15, 3.5).male(dunkler(F.tanne, 0.5), { linie: false, volumen: 0 });
        for (const [x, y, h] of KRANZ_KERZEN) { s.rund(x - 4.5, y - h, 9, h + 3, 2.5).male(F.stoffRot, { breite: 2.5 }); s.zug([[x, y - h], [x, y - h - 4]]).ritze(STIL.linie, 1.6, 1); s.bausch([[x - 5, y + 4, 4.5], [x + 5, y + 4, 4.5]]).male(F.tanne, { linie: false, volumen: 0 }); }
        s.vieleck([[0, -45], [-12, -50], [-11, -39]], 2).vieleck([[0, -45], [12, -50], [11, -39]], 2).male(KRAEFTIG_ROT, { breite: 2.2 });
        s.kreis(0, -45, 3.2).male(KRAEFTIG_ROT, { breite: 2 });
      },
      flamme: flammeForm
    },
    aufbau(m, d, t) { m.teil('haupt'); const p = phase(d), n = Math.max(0, Math.min(4, Math.round(d.z.kerzen))); for (let i = 0; i < n; i++) { const [x, y, h] = KRANZ_KERZEN[i]; brenne(m, x, y - h - 4, t, p + i * 1.9, 1.3, 0.8); } }
  },
  {
    id: 'krippe', name: 'Krippe', kategorie: 'feste', groesse: [2, 1], schatten: { b: 190, h: 40, hoehe: 50, eckig: true },
    beschreibung: 'Kleiner Holzstall mit Stern über dem Giebel; darin schlicht angedeutet Maria, Josef und das Kind in der Krippe, daneben ein Schaf. Nachts liegt ein sanftes Licht über dem Stall.',
    teile: {
      haupt(s) {
        s.rund(-90, -8, 180, 14, 5).male(F.holzDunkel, { material: 'holz' });
        s.rund(-72, -86, 144, 80, 4).male(dunkler(F.holz, 0.3), { material: 'holz' });
        s.klecks(0, -9, 66, 7, { saat: 4, beulen: 12, staerke: 0.2 }).male(STROH, { breite: 2.5 });
        for (const [x, y, w] of [[-40, -9, 0.3], [-12, -7, -0.4], [24, -10, 0.5], [46, -8, -0.2]]) s.zug([[x - 6, y + w * 4], [x + 6, y - w * 4]]).ritze(dunkler(STROH, 0.45), 1.5, 0.6);
        // Maria
        s.vieleck([[-46, -10], [-20, -10], [-24, -46], [-42, -46]], 8).male(F.stoffBlau, { material: 'stoff' });
        s.kreis(-33, -53, 10).male(F.stoffBlau, { breite: 3 }); s.kreis(-32, -51, 6.5).male(HAUT, { breite: 2 });
        // Josef mit Stab
        s.zug([[50, -8], [49, -70]]).ziehe(F.holzEdel, 2.6);
        s.vieleck([[20, -10], [46, -10], [42, -52], [24, -52]], 8).male(F.erde, { material: 'stoff' });
        s.kreis(33, -59, 8).male(HAUT, { breite: 2.5 }); s.pfad(p => p.arc(33, -60, 8, Math.PI * 1.05, Math.PI * 1.95)).ritze(F.holzEdel, 4, 1);
        // Krippe mit Kind
        s.zug([[-10, -8], [8, -24]]).zug([[10, -8], [-8, -24]]).ziehe(F.holzEdel, 3);
        s.vieleck([[-14, -30], [14, -30], [9, -18], [-9, -18]], 3).male(F.holzHell, { material: 'holz', breite: 3 });
        s.ellipse(-1, -32, 10, 5).male(F.papier, { breite: 2.5 }); s.kreis(8, -34, 4).male(HAUT, { breite: 2 });
        // Schaf
        s.bausch([[66, -17, 8], [74, -19, 7], [60, -19, 6]]).male(F.papier, { breite: 2.5 }); s.ellipse(57, -22, 4.5, 4).male(F.metallDunkel, { breite: 2 });
        s.zug([[63, -10], [63, -6]]).zug([[72, -10], [72, -6]]).ritze(STIL.linie, 2.4, 1);
        for (const x of [-74, 74]) s.rund(x - 5, -90, 10, 86, 3).male(F.holzDunkel, { material: 'holz' });
        s.vieleck([[-100, -82], [0, -130], [100, -82], [92, -74], [-92, -74]], 6).male(F.holzEdel, { material: 'holz' });
        s.vieleck([[-70, -84], [0, -117], [70, -84]], 4).male(dunkler(F.holz, 0.15), { breite: 2.5, material: 'holz' });
      },
      stern(s) { s.vieleck(sternPunkte(0, 0, 15, 6.5), 2.5).male(F.gold, { breite: 3 }); }
    },
    aufbau(m, d, t) {
      const n = Math.min(1, m.nacht * 1.6), f = 1 + Math.sin(t * 1.3 + phase(d)) * 0.05;
      m.teil('haupt'); m.teil('stern', 0, -142);
      if (n > 0.05) { m.teil('stern', 0, -142, { ebene: EBENE.leucht, alpha: 0.8 * n }); m.bild('sys/licht', 0, -142, { sx: 0.3 * f, ebene: EBENE.leucht, ton: F.licht, alpha: 0.5 * n }); m.bild('sys/licht', 0, -40, { sx: 0.9, ebene: EBENE.leucht, ton: WARM, alpha: 0.22 * n }); m.licht(0, -50, 2, WARM, 0.75 * n * f); }
    }
  },
  {
    id: 'geschenke', name: 'Geschenke', kategorie: 'feste', groesse: [1, 1], schatten: { b: 86, h: 30, hoehe: 24, eckig: true },
    beschreibung: 'Stapel bunter Pakete mit Schleifen. Eines ist sichtlich in letzter Minute eingepackt: zerknittert und mit viel zu viel Klebeband.',
    teile: {
      haupt(s) {
        paket(s, -40, -36, 46, 40, F.stoffRot, F.gold);
        s.in(-14, -36, -0.1, t => paket(t, -15, -24, 30, 24, F.stoffGruen, F.papier));
        paket(s, 2, -26, 38, 30, F.stoffBlau, F.gelb);
        s.in(22, -37, 0.18, t => {
          t.klecks(0, 0, 14, 10, { saat: 5, beulen: 7, staerke: 0.22 }).male(F.holzBlass, { breite: 3 });
          t.in(-3, -2, 0.5, u => u.rund(-9, -2, 18, 4.5, 1).male(F.creme, { linie: false, volumen: 0 })); t.in(4, 2, -0.7, u => u.rund(-8, -2, 16, 4.5, 1).male(F.creme, { linie: false, volumen: 0 }));
          t.in(0, 0, 1.5, u => u.rund(-7, -2, 14, 4.5, 1).male(F.creme, { linie: false, volumen: 0 }));
        });
      }
    }
  },
  {
    id: 'osterkerze', name: 'Osterkerze', kategorie: 'feste', groesse: [1, 1], zustand: { an: true }, schatten: { b: 48, h: 20, hoehe: 14 },
    beschreibung: 'Große weiße Kerze mit schlichtem rotem Kreuz und goldenen Bändern auf einem goldenen Ständer. Die Flamme flackert ruhig und gibt warmes Licht (d.z.an).',
    teile: {
      haupt(s) {
        s.ellipse(0, 0, 22, 8).male(F.gold, { material: 'metall' });
        s.rund(-5, -56, 10, 56, 3).male(F.gold, { material: 'metall' });
        s.ellipse(0, -30, 9.5, 6).male(F.messing, { breite: 2.5 });
        s.vieleck([[-19, -65], [19, -65], [10, -54], [-10, -54]], 3).male(F.gold, { material: 'metall' });
        s.rund(-11, -142, 22, 79, 4).male(F.papier, { breite: 3.5, innen: g => { for (const y of [-133, -72]) g.rund(-12, y, 24, 3.5, 0).male(F.gold, { linie: false, volumen: 0 }); } });
        s.rund(-2, -124, 4, 34, 1.5).rund(-8, -114, 16, 4, 1.5).male(F.stoffRot, { breite: 1.5, volumen: 0 });
        for (const [x, y] of [[0, -112], [0, -122], [0, -94], [-7, -112], [7, -112]]) s.punkt(x, y, 1.4, F.gold);
        s.zug([[0, -142], [0, -147]]).ritze(STIL.linie, 1.8, 1);
      },
      flamme: flammeForm
    },
    aufbau(m, d, t) { m.teil('haupt'); if (d.z.an) brenne(m, 0, -147, t, phase(d), 2, 1.2); }
  },
  {
    id: 'osternest', name: 'Osternest', kategorie: 'feste', groesse: [1, 1], schatten: { b: 76, h: 24, hoehe: 8 },
    beschreibung: 'Nest aus Stroh mit bunten Eiern. Ein Ei ist nur zur Hälfte bemalt – jemand ist nicht fertig geworden.',
    teile: {
      haupt(s) { s.in(0, 2, 0, t => osternestForm(t), 1.25); }
    }
  },
  {
    id: 'erntedank', name: 'Erntedank-Gaben', kategorie: 'feste', groesse: [2, 1], schatten: { b: 180, h: 36, hoehe: 24 },
    beschreibung: 'Körbe mit Äpfeln und Brot, ein großer Kürbis und eine Ährengarbe. Dazwischen steht ein Glas selbst gekochte Marmelade mit Stoffdeckel.',
    teile: {
      haupt(s) {
        for (let i = -4; i <= 4; i++) { const w = i * 0.1, x0 = -6, y0 = -18; s.zug([[x0 + i * 2, y0], [x0 + Math.sin(w) * 92, y0 - Math.cos(w) * 92]]).ziehe(STROH, 2.6); }
        for (let i = -4; i <= 4; i++) { const w = i * 0.1; s.ellipse(-6 + Math.sin(w) * 98, -18 - Math.cos(w) * 98, 4.5, 10, w).male(F.messing, { breite: 2.2 }); }
        s.rund(-16, -52, 20, 8, 3).male(F.stoffRot, { breite: 2.5 });
        korbForm(s, -58, 4, 27, 30, () => { for (const [x, y, f] of [[-70, -32, F.rot], [-46, -31, F.laubHell], [-58, -36, KRAEFTIG_ROT], [-64, -27, F.rot], [-50, -26, F.rot]]) { s.kreis(x, y, 8).male(f, { breite: 2.5 }); s.zug([[x, y - 7], [x + 1.5, y - 11]]).ritze(STIL.linie, 1.6, 0.9); } });
        korbForm(s, 62, 4, 26, 26, () => { s.kapsel(50, -26, 64, -52, 12).male(BROT, { breite: 2.5 }); s.zug([[52, -34], [58, -32]]).zug([[56, -42], [62, -40]]).ritze(dunkler(BROT, 0.5), 1.8, 0.6); brotForm(s, 68, -28, 16, 10, -0.15); });
        kuerbisForm(s, 2, 6, 1.35);
        s.rund(30, -18, 15, 20, 4).male(mische(F.rot, F.stoffRot, 0.5), { breite: 2.5, material: 'glas' });
        s.vieleck([[27, -19], [48, -19], [46, -27], [29, -27]], 3).male(F.papier, { breite: 2.2, innen: g => { for (let x = 26; x < 50; x += 5) g.zug([[x, -28], [x, -18]]).ritze(F.stoffRot, 1.6, 0.6); } });
      }
    }
  },
  {
    id: 'kuerbis', name: 'Kürbis', kategorie: 'feste', groesse: [1, 1], varianten: { groesse: [1, 2] }, schatten: { b: 62, h: 22, hoehe: 12 },
    beschreibung: 'Orangefarbener Kürbis mit Stiel und Ringelranke, klein oder groß (v.groesse 1 oder 2).',
    bereite(d) { if (d.v.groesse === undefined) d.v.groesse = 1 + d.saat % 2; },
    teile: { haupt(s, v) { kuerbisForm(s, 0, 5, v.groesse === 2 ? 1.75 : 1.15); } }
  },
  {
    id: 'strohballen', name: 'Strohballen', kategorie: 'feste', groesse: [1, 1], schatten: { b: 90, h: 30, hoehe: 30, eckig: true },
    beschreibung: 'Eckiger Strohballen mit zwei Schnüren, ein paar Halme stehen heraus. Obendrauf sitzt eine kleine Feldmaus.',
    teile: {
      haupt(s) {
        const halme = saat => (g, k) => { const z = zufall(saat); for (let i = 0; i < 46; i++) { const x = z.zwischen(k[0], k[2]), y = z.zwischen(k[1], k[3]); g.zug([[x, y], [x + z.zwischen(-9, 9), y + z.zwischen(-3, 3)]]).ritze(z.chance(0.5) ? dunkler(STROH, 0.4) : heller(STROH, 0.5), 1.5, 0.5); } };
        s.zug([[38, -34], [52, -40]]).zug([[40, -16], [51, -14]]).zug([[-40, -24], [-51, -29]]).ziehe(STROH, 2.2);
        s.rund(-42, -44, 84, 50, 8).male(STROH, { innen: halme(7) });
        s.rund(-42, -56, 84, 18, 8).male(heller(STROH, 0.25), { innen: halme(8) });
        for (const x of [-20, 20]) s.zug([[x, -55], [x, 5]]).ritze(F.blau, 2.6, 0.9);
        s.pfad(p => { p.moveTo(16, -58); p.quadraticCurveTo(28, -52, 30, -62); }).ritze(STIL.linie, 1.5, 0.9);
        s.ellipse(8, -60, 8, 5.5).male(F.stoffGrau, { breite: 2.2 }); s.kreis(2, -65, 3).male(F.rosa, { breite: 1.6 }); s.punkt(1, -60, 1.1, STIL.linie);
      }
    }
  },
  {
    id: 'luftballons', name: 'Luftballons', kategorie: 'feste', groesse: [1, 1], varianten: { farbe: ['bunt', 'weiss', 'gold'] }, schatten: { b: 36, h: 14, hoehe: 6 },
    beschreibung: 'Ein Bündel Luftballons an einem kleinen Gewicht, das sich sacht wiegt (v.farbe: bunt, weiss, gold). Ein Ballon ist schon etwas schlapp und hängt tiefer.',
    teile: {
      gewicht(s) { s.vieleck([[-9, -13], [9, -13], [13, 4], [-13, 4]], 4).male(F.stoffLila, { material: 'stoff' }); s.rund(-8, -17, 16, 6, 3).male(F.gold, { breite: 2.5 }); },
      schnur(s) { s.zug([[0, 0], [0, -100]]).ritze(STIL.linie, 1.7, 0.85); },
      ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['ballon' + i, (s, v) => {
        const f = (BALLON_FARBEN[v.farbe] || BALLON_FARBEN.bunt)[i];
        s.vieleck([[-3.5, 19], [3.5, 19], [0, 13]], 1).male(f, { breite: 2 });
        s.ellipse(0, 0, 13.5, 16).male(f, { breite: 3.5 }); s.glanz(-5, -7, 8, 3.6, -0.8, 0.6);
        if (i === 3) s.zug([[-6, 9], [-2, 12]]).zug([[5, 8], [2, 12]]).ritze(STIL.linie, 1.3, 0.5);
      }]))
    },
    aufbau(m, d, t) {
      const p = phase(d), wind = Math.sin(t * 0.45 + p) * 0.05, orte = [];
      for (let i = 0; i < 5; i++) {
        const [bx, by] = BALLON_ORTE[i], w = wind + Math.sin(t * 0.9 + p + i * 1.7) * 0.045, co = Math.cos(w), si = Math.sin(w), y0 = by + 15;
        const x = bx * co - y0 * si, y = bx * si + y0 * co - 15, wb = w * 1.6 + Math.sin(t * 1.3 + i * 2.3 + p) * 0.05, g = i === 3 ? 0.78 : 1;
        const kx = x - Math.sin(wb) * 19 * g, ky = y + Math.cos(wb) * 19 * g, dy = ky + 15;
        m.teil('schnur', 0, -15, { dreh: Math.atan2(kx, -dy), sy: Math.hypot(kx, dy) / 100 });
        orte.push([x, y, wb, g]);
      }
      m.teil('gewicht');
      for (const i of [3, 4, 0, 1, 2]) { const [x, y, wb, g] = orte[i]; m.teil('ballon' + i, x, y, { dreh: wb, sx: g, sy: i === 3 ? 0.86 : 1, tiefe: 0.01 }); }
    }
  },
  {
    id: 'girlande', name: 'Girlande', kategorie: 'feste', groesse: [2, 1], schatten: { b: 190, h: 14, hoehe: 8 },
    beschreibung: 'Bunte Wimpelkette zwischen zwei Stangen, die Wimpel flattern durcheinander. Einer hat sich um die Schnur gewickelt.',
    teile: {
      stangen: stangenPaar,
      ...Object.fromEntries(WIMPEL_FARBEN.map((f, i) => ['wimpel' + i, s => { s.vieleck([[-10, -1], [10, -1], [0, 24]], 2.5).male(f, { breite: 2.5 }); }]))
    },
    aufbau(m, d, t) {
      const p = phase(d); m.teil('stangen');
      for (let i = 0; i < 8; i++) {
        const u = (i + 1) / 9, [x, y] = seil(u), w = Math.sin(t * 3.1 + i * 1.9 + p) * 0.16 + Math.sin(t * 1.3 + i + p) * 0.1;
        m.teil('wimpel' + i % 4, x, y, { dreh: -seilSteigung(u) * 0.6 + w, sx: 1 - Math.abs(w) * 0.5, sy: i === 5 ? 0.42 : 1 });
      }
    }
  },
  {
    id: 'konfetti', name: 'Konfetti', kategorie: 'feste', groesse: [2, 2], fuss: 1, ebene: EBENE.boden,
    beschreibung: 'Buntes Konfetti flach auf dem Boden, dazwischen eine einzelne Luftschlange.',
    teile: {
      haupt(s) {
        const z = zufall(11);
        s.zug([[-40, 20], [-22, 6], [-30, -8], [-8, -14], [-14, -30], [8, -34]], true).ziehe(F.rosa, 3.4, { linie: STIL.linie });
        for (let i = 0; i < 90; i++) {
          const x = (z() + z() - 1) * 92, y = (z() + z() - 1) * 88, f = z.wahl(BUNTE), w = z() * 3.1;
          if (z.chance(0.45)) s.kreis(x, y, z.zwischen(2.4, 3.6)).male(f, { breite: 1.3, volumen: 0 });
          else s.in(x, y, w, t => t.rund(-3.6, -2.2, 7.2, 4.4, 1).male(f, { breite: 1.3, volumen: 0 }));
        }
      }
    }
  },
  {
    id: 'torte', name: 'Festtorte', kategorie: 'feste', groesse: [1, 1], zustand: { kerzen: true }, schatten: { b: 70, h: 28, hoehe: 36, eckig: true },
    beschreibung: 'Zweistöckige Torte mit Sahne und Erdbeeren auf einem kleinen Tisch. Ein Stück fehlt schon. Mit d.z.kerzen brennen drei kleine Kerzen.',
    teile: {
      haupt(s) {
        beine(s, [-23, 23], -40, 6, F.holzDunkel, 6);
        s.rund(-33, -51, 66, 12, 5).male(F.holzHell, { material: 'holz' });
        s.ellipse(0, -52, 28, 6).male(F.papier, { breite: 2 });
        s.rund(-23, -73, 46, 22, 5).male(F.creme);
        s.vieleck([[7, -73], [21, -73], [14, -53]], 1).male(BROT, { breite: 2, volumen: 0 }); s.zug([[10, -66], [18, -66]]).ritze(KRAEFTIG_ROT, 2, 0.8);
        s.rund(-24, -78, 48, 9, 4).kapsel(-15, -74, -15, -66, 5).kapsel(-2, -74, -2, -68, 5).male(F.rosa, { breite: 2.5 });
        for (const x of [-19, -9, 1]) s.kreis(x, -79, 3.6).male(KRAEFTIG_ROT, { breite: 1.8 });
        s.rund(-15, -93, 30, 16, 4).male(F.creme);
        s.rund(-16, -96, 32, 7, 3).male(F.rosa, { breite: 2.5 });
        for (const [x, f] of [[-8, F.blau], [0, F.gelb], [8, F.gruen]]) { s.rund(x - 1.6, -108, 3.2, 13, 1).male(f, { breite: 1.6, volumen: 0 }); }
      },
      flamme: flammeForm
    },
    aufbau(m, d, t) { m.teil('haupt'); if (d.z.kerzen) { const p = phase(d); for (let i = 0; i < 3; i++) brenne(m, -8 + i * 8, -110, t, p + i * 2.3, 0.9, 0.5); } }
  },
  {
    id: 'buffet', name: 'Buffet', kategorie: 'feste', groesse: [2, 1], zustand: { fuellung: 1 }, schatten: { b: 190, h: 40, hoehe: 40, eckig: true },
    beschreibung: 'Langer Tisch mit Schüsseln und einer Platte Brötchen (d.z.fuellung 0–1: je leerer, desto weniger ist übrig). Am Rand ein Tellerstapel mit verrutschter Serviette.',
    teile: {
      tisch(s) {
        beine(s, [-80, 80], -30, 6, F.metallDunkel, 6);
        s.rund(-92, -58, 184, 14, 5).male(F.holzHell, { material: 'holz' });
        s.rund(-88, -61, 176, 36, [4, 4, 9, 9]).male(F.papier, { material: 'stoff' });
        s.zug([[-88, -31], [88, -31]]).ritze(F.stoffRot, 2.6, 0.7);
        s.ellipse(-60, -62, 25, 6.5).male(F.metallHell, { breite: 2.5 });
        for (let i = 0; i < 4; i++) s.ellipse(72, -62 - i * 2.6, 13, 4).male(F.papier, { breite: 2 });
        s.in(76, -75, 0.35, t => t.vieleck([[-8, -5], [8, -5], [8, 5], [-8, 5]], 1.5).male(F.stoffRot, { breite: 2 }));
      },
      salat(s) { s.bausch([[-11, -2, 8], [0, -7, 10], [11, -2, 8], [0, 4, 9]]).male(F.laubHell, { breite: 2.5, material: 'laub' }); s.punkt(-6, -6, 2.6, F.rot).punkt(7, -4, 2.6, F.rot).punkt(1, -11, 2.2, F.gelb); },
      nudeln(s) { s.bausch([[-9, -1, 7], [0, -6, 9], [9, -1, 7], [0, 4, 8]]).male(F.gelb, { breite: 2.5 }); s.zug([[-9, -3], [-3, -7], [3, -3], [9, -6]], true).ritze(dunkler(F.gelb, 0.4), 1.6, 0.6); s.punkt(-2, -1, 2, F.laub).punkt(6, -2, 2, F.rot); },
      schuesseln(s) {
        s.vieleck([[-28, -76], [14, -76], [7, -59], [-21, -59]], 6).male(F.stoffBlau); s.rund(-30, -79, 46, 6, 3).male(heller(F.stoffBlau, 0.25), { breite: 2.5 });
        s.vieleck([[22, -76], [58, -76], [52, -59], [28, -59]], 6).male(F.ton); s.rund(20, -79, 40, 6, 3).male(heller(F.ton, 0.2), { breite: 2.5 });
        s.zug([[52, -80], [64, -94]]).ziehe(F.metallHell, 2.6);
      },
      broetchen(s) { s.ellipse(0, 0, 8.5, 5.8).male(BROT, { breite: 2.2 }); s.zug([[-3, -2], [3, 1]]).ritze(dunkler(BROT, 0.5), 1.6, 0.6); }
    },
    aufbau(m, d) {
      const f = Math.max(0, Math.min(1, d.z.fuellung)), n = Math.round(f * 7), orte = [[-74, -64], [-60, -66], [-47, -64], [-67, -71], [-54, -71], [-61, -77], [-66, -61]];
      m.teil('tisch');
      for (let i = 0; i < n; i++) m.teil('broetchen', orte[i][0], orte[i][1], { dreh: (i % 3 - 1) * 0.25 });
      if (f > 0.04) { m.teil('salat', -7, -77, { sy: 0.25 + 0.75 * f }); m.teil('nudeln', 40, -77, { sy: 0.25 + 0.75 * f }); }
      m.teil('schuesseln');
    }
  },
  {
    id: 'getraenkekiste', name: 'Getränkekisten', kategorie: 'feste', groesse: [1, 1], schatten: { b: 70, h: 28, hoehe: 40, eckig: true },
    beschreibung: 'Zwei gestapelte Getränkekisten, die obere steht etwas schief. In der oberen fehlt schon eine Flasche.',
    teile: {
      haupt(s) {
        kiste(s, 0, 5, F.stoffRot);
        for (let i = 0; i < 6; i++) { if (i === 3) continue; const x = -22 + i * 8.8; s.rund(x - 3.2, -82, 6.4, 20, 2.5).male(dunkler(F.laubDunkel, 0.2), { breite: 2, material: 'glas' }); s.rund(x - 3.8, -85, 7.6, 4.5, 1.5).male(F.gold, { breite: 1.6 }); }
        s.in(3, -30, -0.035, t => kiste(t, 0, 0, F.stoffBlau));
      }
    }
  },
  {
    id: 'bierbank', name: 'Festbank-Garnitur', kategorie: 'feste', groesse: [2, 2], schatten: { b: 190, h: 176, hoehe: 10, y: -88, eckig: true },
    beschreibung: 'Klapptisch mit zwei Bänken aus orange-braunem Holz. Unter einem Tischbein klemmt ein Bierdeckel gegen das Wackeln.',
    teile: {
      bank(s) {
        for (const x of [-64, 64]) s.zug([[x - 9, 6], [x, -22], [x + 9, 6]]).ziehe(FESTGRUEN, 3.5);
        s.rund(-92, -36, 184, 13, 3).male(FESTHOLZ, { material: 'holz' });
        s.rund(-92, -25, 184, 6, 2).male(dunkler(FESTHOLZ, 0.25), { breite: 3 });
      },
      tisch(s) {
        s.rund(-73, 3, 15, 4.5, 1.5).male(F.creme, { breite: 1.8 });
        for (const x of [-62, 62]) { s.zug([[x - 11, 5], [x, -44], [x + 11, 5]]).ziehe(FESTGRUEN, 4); s.zug([[x - 6, -18], [x + 6, -18]]).ziehe(FESTGRUEN, 3); }
        s.rund(-94, -72, 188, 24, 3).male(FESTHOLZ, { material: 'holz' });
        s.zug([[-94, -60], [94, -60]]).ritze(dunkler(FESTHOLZ, 0.5), 1.8, 0.45);
        s.rund(-94, -50, 188, 7, 2).male(dunkler(FESTHOLZ, 0.25), { breite: 3 });
      }
    },
    aufbau(m) { m.teil('bank', 0, -164, { tiefe: -1.68 }); m.teil('tisch', 0, -86, { tiefe: -0.88 }); m.teil('bank', 0, -12, { tiefe: -0.16 }); }
  },
  {
    id: 'pavillon', name: 'Pavillon', kategorie: 'feste', groesse: [3, 3], feld: [-200, -470, 200, 60], schatten: { b: 290, h: 270, hoehe: 6, y: -135, eckig: true },
    beschreibung: 'Faltzelt mit vier Stangen und weißem Dach mit rot-weißer Borte. Das Dach ist leicht durchsichtig, damit man Figuren darunter sieht, und wiegt sich minimal; an einer Stelle ist es geflickt.',
    teile: {
      stange(s) { s.rund(-10, -3, 20, 7, 2.5).male(F.metall, { breite: 2.5 }); s.rund(-3.5, -154, 7, 154, 2).male(F.metallHell, { material: 'metall', breite: 3 }); },
      dach(s) {
        const A = [0, -214];
        s.rund(-152, -272, 304, 274, 12).male(F.creme, { innen: g => {
          g.vieleck([[-152, -272], [152, -272], A]).male(dunkler(F.papier, 0.16), { linie: false, volumen: 0 });
          g.vieleck([[-152, 2], [-152, -272], A]).male(F.creme, { linie: false, volumen: 0 });
          g.vieleck([[152, 2], [152, -272], A]).male(dunkler(F.papier, 0.1), { linie: false, volumen: 0 });
          g.vieleck([[-152, 2], [152, 2], A]).male(F.papier, { linie: false, volumen: 0 });
          for (const [x, y] of [[-152, -272], [152, -272], [-152, 2], [152, 2]]) g.zug([[x, y], A]).ritze(STIL.linie, 2.2, 0.35);
        } });
        s.in(58, -84, 0.3, t => { t.rund(-10, -8, 20, 16, 2.5).male(F.stoffBlau, { breite: 2, material: 'stoff' }); t.rund(-7, -5, 14, 10, 1.5).ritze(F.papier, 1.2, 0.8); });
        s.rund(-154, -2, 308, 20, [0, 0, 7, 7]).male(F.papier, { breite: 3.5, innen: g => { for (let i = 0; i < 11; i += 2) g.rund(-154 + i * 28, -4, 28, 26, 0).male(F.stoffRot, { linie: false, volumen: 0 }); } });
      }
    },
    aufbau(m, d, t) {
      const p = phase(d);
      for (const x of [-138, 138]) { m.teil('stange', x, -268, { tiefe: -2.68 }); m.teil('stange', x, 0); }
      m.teil('dach', 0, -152, { tiefe: 0.3, alpha: 0.85, sy: 1 + Math.sin(t * 0.8 + p) * 0.006, dreh: Math.sin(t * 0.55 + p) * 0.003 });
    }
  },
  {
    id: 'lichterkette', name: 'Lichterkette', kategorie: 'feste', groesse: [2, 1], schatten: { b: 190, h: 14, hoehe: 8 },
    beschreibung: 'Bunte Lämpchen an einem Kabel zwischen zwei Stangen. Nachts leuchten sie reihum auf – bis auf eines, das kaputt ist.',
    teile: {
      stangen(s) {
        stangenPaar(s);
        for (let i = 0; i < 9; i++) { const [x, y] = seil((i + 0.5) / 9); s.rund(x - 2.5, y - 1, 5, 6, 1.5).male(F.metallDunkel, { breite: 1.6, volumen: 0 }); s.kreis(x, y + 10, 5).male(i === 6 ? F.metall : heller(KETTEN_FARBEN[i % 5], 0.45), { breite: 2.2 }); }
      },
      glut(s) { s.kreis(0, 0, 5).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      const n = Math.min(1, m.nacht * 1.6), p = phase(d); m.teil('stangen'); if (n < 0.05) return;
      for (let i = 0; i < 9; i++) {
        if (i === 6) continue;
        const [x, y] = seil((i + 0.5) / 9), a = n * (0.4 + 0.6 * Math.max(0, Math.sin(t * 2.4 - i * 0.75 + p))), f = KETTEN_FARBEN[i % 5];
        m.teil('glut', x, y + 10, { ebene: EBENE.leucht, ton: f, alpha: a });
        m.bild('sys/licht', x, y + 10, { sx: 0.2, ebene: EBENE.leucht, ton: f, alpha: 0.45 * a });
        if (i % 3 === 1) m.licht(x, y + 50, 1.9, WARM, 0.7 * a);
      }
    }
  },
  {
    id: 'lagerfeuer', name: 'Lagerfeuer', kategorie: 'feste', groesse: [1, 1], zustand: { an: true }, schatten: { b: 84, h: 28, hoehe: 6 },
    beschreibung: 'Holzscheite in einem Steinkreis, am Rand lehnt ein Stock mit Stockbrot. Brennt es (d.z.an), züngeln Flammen, Funken und Rauch steigen auf und es gibt weit reichendes warmes Licht.',
    teile: {
      hinten(s) { steinkreis(s, false); },
      holz(s) {
        s.kapsel(-22, -2, 5, -34, 10).male(F.stamm, { material: 'holz', breite: 3.5 });
        s.kapsel(22, -2, -5, -36, 10).male(dunkler(F.stamm, 0.15), { material: 'holz', breite: 3.5 });
        s.kapsel(-3, 2, 1, -30, 10).male(F.holzDunkel, { material: 'holz', breite: 3.5 });
        s.kreis(1, -30, 3.4).male(F.holzBlass, { linie: false, volumen: 0 });
      },
      feuer(s) {
        s.pfad(p => { p.moveTo(0, -46); p.bezierCurveTo(17, -24, 21, -6, 0, 4); p.bezierCurveTo(-21, -6, -13, -26, 0, -46); }, [-18, -46, 18, 4]).male(F.flamme, { breite: 3 });
        s.pfad(p => { p.moveTo(0, -28); p.bezierCurveTo(10, -14, 11, -3, 0, 2); p.bezierCurveTo(-11, -3, -7, -16, 0, -28); }, [-10, -28, 10, 2]).male(F.gelb, { linie: false, volumen: 0 });
        s.ellipse(0, -5, 4, 7).male(heller(F.licht, 0.3), { linie: false, volumen: 0 });
      },
      vorn(s) {
        steinkreis(s, true);
        s.zug([[40, 4], [18, -40]]).ziehe(F.holzHell, 2.4); s.ellipse(19, -38, 5, 9, -0.45).male(BROT, { breite: 2.2 });
      }
    },
    aufbau(m, d, t) {
      const p = phase(d);
      m.teil('hinten'); m.teil('holz');
      if (d.z.an) {
        const f = 1 + Math.sin(t * 8 + p) * 0.07 + Math.sin(t * 19 + p * 2) * 0.05;
        for (const [x, g, k] of [[-11, 0.7, 1.7], [11, 0.75, 3.1], [0, 1, 0]]) { const fi = 1 + Math.sin(t * (9 + k) + p + k) * 0.12 + Math.sin(t * 21 + k * 3) * 0.06; m.teil('feuer', x, -8, { sx: g * (2 - fi), sy: g * fi, dreh: Math.sin(t * 6 + k + p) * 0.1 }); }
        m.bild('sys/licht', 0, -26, { sx: 0.8 * f, ebene: EBENE.leucht, ton: F.flamme, alpha: 0.38 * f });
        m.licht(0, -20, 3.4, mische(F.flamme, F.licht, 0.3), 0.95 * f);
        m.partikel('funkeln', 0, -44, 1.6, { streuung: 0.25, skala: 0.6, vy: -0.3 }); m.partikel('rauch', 2, -62, 0.8, { skala: 0.8 });
      }
      m.teil('vorn', 0, 0, { tiefe: 0.01 });
    }
  },
  {
    id: 'laternenumzug', name: 'Papierlaterne', kategorie: 'feste', groesse: [1, 1], handStarr: true, schatten: { b: 40, h: 16, hoehe: 8 },
    beschreibung: 'Runde Papierlaterne mit Mond und Sternen am Stab (für Sankt Martin), ein Stern ist schief aufgeklebt. Sie pendelt leicht und leuchtet von innen; als Teil hand für den Umzug.',
    teile: {
      haupt(s) { s.rund(-17, -8, 34, 13, 5).male(F.holzDunkel, { material: 'holz' }); s.zug([[0, -6], [15, -116]]).ziehe(F.holzHell, 3.2); },
      laterne: laterneForm,
      schein(s) { s.ellipse(0, 27, 14, 15).male('#fff', { linie: false, volumen: 0 }); },
      hand(s) { s.zug([[-4, 6], [34, -34]]).ziehe(F.holzHell, 2.8); s.in(34, -34, 0.06, t => laterneForm(t), 0.82); }
    },
    aufbau(m, d, t) {
      const p = phase(d), w = Math.sin(t * 1.4 + p) * 0.07, n = Math.min(1, m.nacht * 1.6), f = 1 + Math.sin(t * 5 + p) * 0.04;
      m.teil('haupt'); m.teil('laterne', 15, -116, { dreh: w });
      m.teil('schein', 15, -116, { dreh: w, ebene: EBENE.leucht, ton: F.licht, alpha: (0.22 + 0.4 * n) * f });
      if (n > 0.05) m.bild('sys/licht', 15 - w * 27, -89, { sx: 0.5 * f, ebene: EBENE.leucht, ton: WARM, alpha: 0.4 * n });
      m.licht(15, -80, 2, WARM, 0.8 * f);
    }
  },
  {
    id: 'hochzeitsbogen', name: 'Blumenbogen', kategorie: 'feste', groesse: [2, 1], schatten: { b: 200, h: 18, hoehe: 8 },
    beschreibung: 'Bogen aus Grün und Blumen in Weiß und Rosa, unter dem Figuren hindurchlaufen. Oben sitzt eine weiße Schleife, deren Bänder leicht wehen.',
    teile: {
      hinten(s) { s.bausch(bogenKreise(86, 11, 21)).male(F.laubDunkel, { material: 'laub', saat: 3 }); },
      vorn(s) {
        const k = bogenKreise(88, 13.5, 4);
        s.bausch(k).male(F.laub, { material: 'laub', saat: 6 });
        s.bausch(k.filter((_, i) => i % 3 === 1).map(([x, y, r]) => [x - 3, y - 4, r * 0.45])).male(F.laubHell, { linie: false, volumen: 0 });
        k.forEach(([x, y], i) => { if (i % 2) return; const f = [F.papier, F.rosa, F.papier, KRAEFTIG_ROT][(i / 2) % 4], bx = x + (i % 4 ? 4 : -4), by = y + (i % 3 - 1) * 3; s.kreis(bx, by, 6.5).male(f, { breite: 2.5 }); s.punkt(bx, by, 2.2, F.gold); });
      },
      schleife(s) {
        s.vieleck([[0, 0], [-17, -9], [-15, 9]], 3).vieleck([[0, 0], [17, -9], [15, 9]], 3).male(F.papier, { breite: 2.5 });
        s.kreis(0, 0, 4.5).male(F.creme, { breite: 2.2 });
      },
      band(s) { s.vieleck([[-3.5, 0], [3.5, 0], [5, 36], [0, 31], [-5, 36]], 1.5).male(F.papier, { breite: 2.2 }); }
    },
    aufbau(m, d, t) {
      const p = phase(d);
      m.teil('hinten', 0, -13, { tiefe: -0.2 });
      m.teil('vorn', 0, 0, { tiefe: 0.12, dreh: Math.sin(t * 0.7 + p) * 0.004 });
      for (const [x, k] of [[-5, 0], [5, 1.4]]) m.teil('band', x, -186, { tiefe: 0.13, dreh: (k ? -0.14 : 0.14) + Math.sin(t * 1.7 + p + k) * 0.1 });
      m.teil('schleife', 0, -188, { tiefe: 0.14 });
    }
  },
  {
    id: 'sternsinger_stern', name: 'Stern am Stab', kategorie: 'feste', groesse: [1, 1], handStarr: true, schatten: { b: 40, h: 16, hoehe: 8 },
    beschreibung: 'Goldener Stern auf einem Holzstab, wie ihn die Sternsinger tragen; er steht in einem Holzklotz und funkelt ab und zu. Teil hand für die Hand einer Figur.',
    teile: {
      haupt(s) { s.rund(-17, -8, 34, 13, 5).male(F.holzDunkel, { material: 'holz' }); s.zug([[0, -6], [-5, -112]]).ziehe(F.holzHell, 3.2); s.in(-6, -128, -0.12, t => stabStern(t, 23)); },
      hand(s) { s.zug([[-2, 10], [12, -80]]).ziehe(F.holzHell, 2.8); s.in(13, -94, 0.1, t => stabStern(t, 17)); }
    },
    aufbau(m, d) { m.teil('haupt'); m.partikel('funkeln', -6, -128, 0.45, { streuung: 0.3, skala: 0.7 }); }
  },
  {
    id: 'palmzweige', name: 'Palmzweige', kategorie: 'feste', groesse: [1, 1], schatten: { b: 50, h: 20, hoehe: 20 },
    beschreibung: 'Tonvase mit grünen Zweigen für den Palmsonntag, mit einem roten Band zusammengebunden. Die Zweige wiegen sich ganz leicht.',
    teile: {
      vase(s) {
        s.vieleck([[-12, -36], [12, -36], [16, 2], [-16, 2]], 6).male(F.ton);
        s.rund(-14, -40, 28, 8, 4).male(dunkler(F.ton, 0.12), { breite: 3 });
        s.rund(-15, -22, 30, 5, 1).male(F.creme, { linie: false, volumen: 0 });
      },
      zweige(s) {
        for (const [w, l] of [[-0.78, 52], [0.72, 50], [-0.38, 68], [0.34, 66], [0, 78]]) s.in(0, 0, w, t => {
          t.zug([[0, 4], [0, -l]]).ziehe(F.laubDunkel, 2.6, { linie: false });
          for (let y = -14; y > -l + 4; y -= 9) t.ellipse(-7, y, 8, 3.2, 0.55).ellipse(7, y - 3, 8, 3.2, -0.55);
          t.ellipse(0, -l - 4, 3.4, 8).male(F.laub, { breite: 2.2 });
        });
        s.rund(-7, -6, 14, 7, 3).male(F.stoffRot, { breite: 2.2 });
      }
    },
    aufbau(m, d, t) { m.teil('zweige', 0, -38, { dreh: Math.sin(t * 1.0 + phase(d)) * 0.03 }); m.teil('vase'); }
  },
  {
    id: 'schneehaufen', name: 'Schneehaufen', kategorie: 'feste', groesse: [1, 1], schatten: { b: 96, h: 26, hoehe: 6 },
    beschreibung: 'Zusammengeschobener Schnee. Darin steckt eine einzelne Möhre – vom Schneemann ist sonst nichts mehr übrig.',
    teile: {
      haupt(s) {
        s.pfad(p => { p.moveTo(-47, 4); p.quadraticCurveTo(-50, -15, -31, -19); p.quadraticCurveTo(-25, -44, 0, -41); p.quadraticCurveTo(23, -46, 29, -23); p.quadraticCurveTo(50, -19, 47, 4); p.quadraticCurveTo(0, 9, -47, 4); p.closePath(); }, [-48, -44, 48, 7]).male(SCHNEE, { innen: g => {
          g.bausch([[26, -2, 18], [40, 2, 12], [-6, 6, 16]]).male(heller(F.glas, 0.25), { linie: false, volumen: 0 });
          g.bausch([[-10, -30, 9], [-30, -10, 6]]).male('#ffffff', { linie: false, volumen: 0 });
        } });
        s.in(8, -20, -0.35, t => { t.vieleck([[-11, -4], [10, 0], [-11, 4]], 2).male(F.orange, { breite: 2.2 }); t.zug([[-5, -2.5], [-5, 2]]).zug([[1, -1.5], [1, 1.5]]).ritze(dunkler(F.orange, 0.5), 1.2, 0.6); });
      }
    }
  },
  {
    id: 'gluehweinstand', name: 'Punschstand', kategorie: 'feste', groesse: [2, 1], schatten: { b: 200, h: 44, hoehe: 50, eckig: true },
    beschreibung: 'Kleine Holzbude mit rot-weißem Dach. Aus dem Topf steigt Dampf, daneben steht eine Reihe Tassen, von denen keine zur anderen passt. Nachts brennt die Lampe unter dem Dach.',
    teile: {
      bude(s) {
        for (const x of [-86, 86]) s.rund(x - 5, -178, 10, 182, 3).male(F.holzDunkel, { material: 'holz' });
        s.rund(-92, -60, 184, 66, 5).male(F.holz, { material: 'holz' });
        for (let x = -69; x < 80; x += 23) s.zug([[x, -56], [x, 2]]).ritze(dunkler(F.holz, 0.5), 2, 0.45);
        s.rund(-98, -71, 196, 14, 5).male(F.holzHell, { material: 'holz' });
        s.zug([[-28, -106], [-18, -122]]).ziehe(F.metallHell, 2.6);
        s.rund(-66, -80, 9, 6, 2).rund(-25, -80, 9, 6, 2).male(F.metallDunkel, { breite: 2 });
        s.rund(-60, -98, 38, 28, 6).male(F.stoffRot);
        s.ellipse(-41, -98, 19, 5.5).male(dunkler(F.stoffRot, 0.3), { breite: 2.5 }); s.ellipse(-41, -98, 14.5, 3.6).male(WEIN, { linie: false, volumen: 0 });
        [F.papier, F.rot, F.stoffBlau, F.gelb, F.papier, F.stoffGruen].forEach((f, i) => { const x = -4 + i * 15, h = [11, 13, 10, 12, 14, 11][i]; s.pfad(p => p.arc(x + 9, -71 - h / 2, 3.6, -1.3, 1.3)).ritze(STIL.linie, 2, 1); s.rund(x, -71 - h, 9.5, h, 2.5).male(f, { breite: 2 }); });
      },
      dach(s) {
        s.zug([[34, 2], [34, 14]]).ritze(STIL.linie, 2, 1); s.vieleck([[27, 14], [41, 14], [46, 24], [22, 24]], 2.5).male(F.metallDunkel, { breite: 2.5 }); s.kreis(34, 27, 5).male(F.licht, { breite: 2.2 });
        s.vieleck([[-104, 0], [104, 0], [92, -38], [-92, -38]], 6).male(F.papier, { innen: g => { for (let i = 0; i < 8; i += 2) g.vieleck([[-104 + i * 26, 2], [-78 + i * 26, 2], [-69 + i * 23, -40], [-92 + i * 23, -40]]).male(F.stoffRot, { linie: false, volumen: 0 }); } });
        s.rund(-106, -3, 212, 11, 5).male(F.papier, { breite: 3 });
      },
      glut(s) { s.kreis(0, 0, 5).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      const n = Math.min(1, m.nacht * 1.6);
      m.teil('bude'); m.teil('dach', 0, -176, { tiefe: 0.02 });
      m.partikel('dampf', -41, -102, 2.4);
      if (n > 0.05) { m.teil('glut', 34, -149, { ebene: EBENE.leucht, ton: F.licht, alpha: 0.9 * n }); m.bild('sys/licht', 34, -146, { sx: 0.6, ebene: EBENE.leucht, ton: WARM, alpha: 0.45 * n }); m.licht(34, -110, 2.8, WARM, n); }
    }
  },
  {
    id: 'flohmarkttisch', name: 'Flohmarkttisch', kategorie: 'feste', groesse: [2, 1], schatten: { b: 190, h: 40, hoehe: 40, eckig: true },
    beschreibung: 'Tapeziertisch voller Kleinkram: Lampe, Bücher, Vase, altes Radio – und ein Teddy, dem ein Ohr fehlt.',
    teile: {
      haupt(s) {
        for (const x of [-68, 68]) s.zug([[x - 11, 6], [x + 9, -48]]).zug([[x + 11, 6], [x - 9, -48]]).ziehe(F.holzHell, 4);
        s.rund(-94, -60, 188, 13, 4).male(F.holzBlass, { material: 'holz' });
        s.rund(-84, -63, 160, 13, 3).male(heller(F.stoffGruen, 0.2), { material: 'stoff', breite: 3 });
        // Lampe
        s.ellipse(-66, -64, 9, 3.2).male(F.messing, { breite: 2.2 }); s.zug([[-66, -66], [-66, -80]]).ziehe(F.messing, 2.6);
        s.vieleck([[-75, -98], [-57, -98], [-52, -80], [-80, -80]], 3).male(F.stoffGelb, { breite: 2.5, material: 'stoff' });
        // Bücher
        [[F.stoffRot, 26, 0], [F.stoffBlau, 22, 2], [F.creme, 24, -1]].forEach(([f, b, dx], i) => s.rund(-47 + dx, -70 - i * 6.5, b, 6.5, 1.5).male(f, { breite: 2 }));
        // Teddy mit nur einem Ohr
        s.ellipse(-11, -67, 4.5, 3.5).ellipse(7, -67, 4.5, 3.5).male(F.holzDunkel, { breite: 2 });
        s.ellipse(-2, -73, 10, 10).male(F.holz, { breite: 2.5 }); s.ellipse(-2, -72, 5.5, 6).male(F.holzBlass, { linie: false, volumen: 0 });
        s.kreis(-9, -95, 3.8).male(F.holz, { breite: 2.2 });
        s.kreis(-2, -88, 9).male(F.holz, { breite: 2.5 }); s.ellipse(-2, -85, 4.2, 3.2).male(F.holzBlass, { linie: false, volumen: 0 });
        s.punkt(-5.5, -90, 1.3, STIL.linie).punkt(1.5, -90, 1.3, STIL.linie).punkt(-2, -86, 1.3, STIL.linie);
        // Vase
        s.vieleck([[21, -88], [33, -88], [37, -64], [17, -64]], 5).male(heller(F.stoffLila, 0.25), { breite: 2.5, material: 'glas' }); s.rund(20, -92, 14, 5, 2).male(F.stoffLila, { breite: 2 });
        // Radio
        s.zug([[72, -84], [84, -104]]).ziehe(F.metallHell, 1.8);
        s.rund(46, -86, 36, 22, 5).male(F.holzDunkel, { material: 'holz', breite: 3 });
        s.kreis(57, -75, 7).male(F.holzBlass, { breite: 2, innen: g => { for (let y = -82; y < -68; y += 3) g.zug([[49, y], [65, y]]).ritze(STIL.linie, 1.1, 0.5); } });
        s.rund(68, -82, 10, 5, 1.5).male(F.creme, { breite: 1.4, volumen: 0 }); s.punkt(73, -71, 2.4, F.messing);
      }
    }
  },
  {
    id: 'tombola', name: 'Tombola-Trommel', kategorie: 'feste', groesse: [1, 1], schatten: { b: 76, h: 26, hoehe: 20 },
    beschreibung: 'Lostrommel mit bunten Losen auf einem Holzgestell, die sich langsam dreht. Ein Los ist herausgefallen und liegt daneben.',
    teile: {
      gestell(s) {
        s.in(33, 2, 0.4, t => t.rund(-6, -3.5, 12, 7, 1.5).male(F.rosa, { breite: 2 }));
        s.rund(-34, -3, 68, 9, 4).male(F.holzDunkel, { material: 'holz' });
        s.zug([[-27, 0], [0, -56], [27, 0]]).ziehe(F.holz, 5.5);
      },
      trommel(s) {
        const ecken = []; for (let i = 0; i < 8; i++) { const w = i / 8 * 6.2832 + 0.3927; ecken.push([Math.cos(w) * 33, Math.sin(w) * 33]); }
        s.vieleck(ecken, 5).male(F.creme, { breite: 4, innen: g => {
          const z = zufall(5);
          for (let i = 0; i < 22; i++) { const r = Math.sqrt(z()) * 26, w = z() * 6.2832; g.in(Math.cos(w) * r, Math.sin(w) * r, z() * 3.1, u => u.rund(-5, -3, 10, 6, 1).male(z.wahl([F.papier, F.gelb, F.rosa, F.gruen, F.blau]), { breite: 1.3, volumen: 0 })); }
          for (let i = 0; i < 4; i++) g.zug([[Math.cos(i * 0.7854) * 34, Math.sin(i * 0.7854) * 34], [-Math.cos(i * 0.7854) * 34, -Math.sin(i * 0.7854) * 34]]).ritze(F.messing, 1.6, 0.45);
        } });
        s.vieleck(ecken, 5).ritze(F.messing, 3, 1);
        s.rund(-10, -31, 20, 9, 2.5).male(F.holzHell, { breite: 2 });
      },
      kurbel(s) { s.zug([[0, 0], [15, 0]]).ziehe(F.metallDunkel, 3); s.kreis(0, 0, 5).male(F.metall, { breite: 2.5, material: 'metall' }); s.kreis(15, 0, 4).male(F.rot, { breite: 2 }); }
    },
    aufbau(m, d, t) { const w = t * 0.55 + phase(d); m.teil('gestell'); m.teil('trommel', 0, -58, { dreh: w }); m.teil('kurbel', 0, -58, { dreh: w * 2, tiefe: 0.01 }); }
  }
];
function osternestForm(s) {
  s.klecks(0, -10, 37, 14, { saat: 9, beulen: 12, staerke: 0.12 }).male(STROH, { breite: 3.5 });
  s.ellipse(0, -14, 26, 7).male(dunkler(STROH, 0.4), { linie: false, volumen: 0 });
  const ei = (x, y, w, f, muster) => s.in(x, y, w, t => t.ellipse(0, 0, 7.5, 9.5).male(f, { breite: 2.5, innen: muster }));
  ei(-15, -21, -0.25, F.rot, g => { for (const y of [-4, 1]) g.zug([[-9, y], [-3, y + 3], [3, y], [9, y + 3]]).ritze(F.papier, 1.8, 0.9); });
  ei(15, -20, 0.3, F.gelb, g => { for (const [x, y] of [[-3, -4], [3, -1], [-2, 3], [3, 6], [-5, 0]]) g.punkt(x, y, 1.5, F.orange); });
  ei(0, -25, 0.05, F.blau, g => { g.rund(-10, -3, 20, 4, 0).male(F.papier, { linie: false, volumen: 0 }); g.rund(-10, 3, 20, 2.5, 0).male(F.rosa, { linie: false, volumen: 0 }); });
  ei(-3, -14, 1.2, F.papier, g => { g.rund(-10, -12, 10, 24, 0).male(F.stoffLila, { linie: false, volumen: 0 }); });
  s.pfad(p => { p.moveTo(-36, -9); p.quadraticCurveTo(0, 4, 36, -9); p.quadraticCurveTo(34, 5, 0, 6); p.quadraticCurveTo(-34, 5, -36, -9); p.closePath(); }, [-36, -9, 36, 6]).male(STROH, { breite: 3 });
  const z = zufall(12); for (let i = 0; i < 12; i++) { const x = z.zwischen(-30, 30), y = z.zwischen(-4, 3); s.zug([[x - 6, y + z.zwischen(-2, 2)], [x + 6, y + z.zwischen(-2, 2)]]).ritze(dunkler(STROH, 0.45), 1.5, 0.55); }
  s.zug([[32, -8], [44, -13]]).zug([[-33, -6], [-45, -9]]).ziehe(STROH, 2, { linie: STIL.linie });
}
function kiste(s, x, y, f) {
  s.rund(x - 31, y - 34, 62, 36, 4).male(f);
  s.rund(x - 12, y - 28, 24, 7, 3).male(dunkler(f, 0.55), { linie: false, volumen: 0 });
  s.zug([[x - 31, y - 15], [x + 31, y - 15]]).ritze(dunkler(f, 0.55), 2, 0.5);
  for (const dx of [-20, 0, 20]) s.rund(x + dx - 6, y - 11, 12, 8, 2).male(dunkler(f, 0.3), { linie: false, volumen: 0 });
}
function steinkreis(s, vorn) {
  for (let i = 0; i < 12; i++) {
    const w = i / 12 * 6.2832 + 0.2, si = Math.sin(w); if ((si > 0.05) !== vorn) continue;
    s.klecks(Math.cos(w) * 36, -3 + si * 11, 8.5, 6.5, { saat: 3 + i, beulen: 6, staerke: 0.16 }).male(i % 3 ? F.stein : F.beton, { material: 'stein', breite: 3, saat: i });
  }
}
// Papierlaterne, Nullpunkt = Aufhängung oben
function laterneForm(s) {
  s.zug([[0, 0], [0, 8]]).ritze(STIL.linie, 1.8, 1);
  s.ellipse(0, 27, 17, 19).male(F.orange, { breite: 3, innen: g => { for (const y of [15, 21, 27, 33, 39]) g.zug([[-18, y], [18, y]]).ritze(dunkler(F.orange, 0.45), 1.3, 0.4); } });
  s.pfad(p => { p.arc(-5, 25, 7, 0.9, 5.4); p.arc(-1.5, 25, 5.4, 5.1, 1.2, true); p.closePath(); }, [-12, 18, 2, 32]).male(F.licht, { linie: false, volumen: 0 });
  s.vieleck(sternPunkte(8, 20, 4.2, 1.9), 0.5).male(F.licht, { linie: false, volumen: 0 });
  s.vieleck(sternPunkte(7, 35, 4.6, 2.1, 5, 0.5), 0.5).male(F.licht, { linie: false, volumen: 0 });
  s.rund(-9, 6, 18, 5, 2).male(F.metallDunkel, { breite: 2 }); s.rund(-7, 44, 14, 4.5, 2).male(F.metallDunkel, { breite: 2 });
}
function stabStern(s, r) {
  s.vieleck(sternPunkte(0, 0, r, r * 0.44), 3).male(F.gold, { breite: 3.5 });
  s.vieleck(sternPunkte(0, 0, r * 0.5, r * 0.24), 1).male(F.licht, { linie: false, volumen: 0 });
}
// Kreise entlang eines Bogens: zwei Beine und ein Halbkreis mit Mitte (0, -100)
function bogenKreise(r, dick, saat) {
  const z = zufall(saat), k = [];
  for (let y = 0; y > -100; y -= dick * 1.25) k.push([-r + z.zwischen(-3, 3), y, dick + z.zwischen(-1.5, 1.5)]);
  const n = Math.round(Math.PI * r / (dick * 1.25));
  for (let i = 0; i <= n; i++) { const w = Math.PI + i / n * Math.PI; k.push([Math.cos(w) * r + z.zwischen(-3, 3), -100 + Math.sin(w) * r + z.zwischen(-3, 3), dick + z.zwischen(-1.5, 1.5)]); }
  for (let y = -100 + dick * 1.25; y <= 0; y += dick * 1.25) k.push([r + z.zwischen(-3, 3), y, dick + z.zwischen(-1.5, 1.5)]);
  return k;
}

// =====================================================================================================
// Zeichen über dem Kopf (Nullpunkt = Mitte)
// =====================================================================================================
const ZEICHEN = [
  { id: 'zeichen_schlaf', name: 'Zeichen: müde', kategorie: 'zeichen', beschreibung: 'Mondsichel mit zwei kleinen Sternen auf nachtblauem Grund.', teile: { haupt(s) { blase(s, t => {
    t.pfad(p => { p.arc(-3, 0, 11, 0.75, 5.55); p.arc(2.5, 0, 8.6, 5.25, 1.05, true); p.closePath(); }, [-14, -11, 5, 11]).male(F.gelb, { breite: 2 });
    t.vieleck(sternPunkte(9, -7, 4.2, 1.9), 0.5).male(F.licht, { linie: false, volumen: 0 }); t.vieleck(sternPunkte(11, 5, 3, 1.4), 0.5).male(F.licht, { linie: false, volumen: 0 });
  }, NACHTBLAU); } } },
  { id: 'zeichen_hunger', name: 'Zeichen: Hunger', kategorie: 'zeichen', beschreibung: 'Gabel und Messer.', teile: { haupt(s) { blase(s, t => {
    t.zug([[-6, 12], [-6, -2]]).zug([[-10, -12], [-10, -5], [-2, -5], [-2, -12]]).zug([[-6, -12], [-6, -5]]).ziehe(F.metall, 2.6);
    t.pfad(p => { p.moveTo(5, -13); p.quadraticCurveTo(12, -8, 9, 1); p.lineTo(5, 1); p.closePath(); }, [5, -13, 11, 1]).male(F.metallHell, { breite: 2 }); t.zug([[7, 3], [7, 12]]).ziehe(F.metall, 2.6);
  }); } } },
  { id: 'zeichen_spass', name: 'Zeichen: Spaß', kategorie: 'zeichen', beschreibung: 'Roter Spielwürfel.', teile: { haupt(s) { blase(s, t => t.in(0, 0, -0.2, u => {
    u.rund(-11, -11, 22, 22, 5).male(KRAEFTIG_ROT, { breite: 2.5 });
    for (const [x, y] of [[-5.5, -5.5], [5.5, -5.5], [0, 0], [-5.5, 5.5], [5.5, 5.5]]) u.punkt(x, y, 2.2, F.papier);
  })); } } },
  { id: 'zeichen_lobpreis', name: 'Zeichen: Lobpreis', kategorie: 'zeichen', beschreibung: 'Zwei erhobene Hände, darüber goldene Strahlen.', teile: { haupt(s) { blase(s, t => {
    t.zug([[0, -14], [0, -9]]).zug([[-7, -12], [-5, -8]]).zug([[7, -12], [5, -8]]).ritze(F.messing, 2.4, 1);
    for (const k of [-1, 1]) { t.kapsel(k * 5, 13, k * 9, 2, 6).male(F.stoffBlau, { breite: 2 }); t.kreis(k * 10, -3, 4.6).male(HAUT, { breite: 2 }); }
  }, heller(F.licht, 0.35)); } } },
  { id: 'zeichen_gebet', name: 'Zeichen: Gebet', kategorie: 'zeichen', beschreibung: 'Schlichte gefaltete Hände.', teile: { haupt(s) { blase(s, t => {
    t.pfad(p => { p.moveTo(0, -14); p.bezierCurveTo(8, -6, 9, 2, 7, 8); p.lineTo(-7, 8); p.bezierCurveTo(-9, 2, -8, -6, 0, -14); p.closePath(); }, [-9, -14, 9, 8]).male(HAUT, { breite: 2.2 });
    t.zug([[0, -11], [0, 7]]).ritze(STIL.linie, 1.6, 0.7);
    t.rund(-9, 7, 18, 6, 2).male(F.stoffBlau, { breite: 2 });
  }); } } },
  { id: 'zeichen_wut', name: 'Zeichen: verärgert', kategorie: 'zeichen', beschreibung: 'Dunkles Gewitterwölkchen mit kleinem Blitz.', teile: { haupt(s) { blase(s, t => {
    t.vieleck([[1, 1], [-5, 9], [-1, 9], [-3, 15], [5, 6], [1, 6], [4, 1]], 0.8).male(F.gelb, { breite: 1.8 });
    t.bausch([[-7, -3, 6.5], [1, -7, 7.5], [8, -2, 6], [0, -1, 6.5]]).male(dunkler(F.stoffGrau, 0.25), { breite: 2.2 });
  }); } } },
  { id: 'zeichen_idee', name: 'Zeichen: Idee', kategorie: 'zeichen', beschreibung: 'Leuchtende Glühbirne.', teile: { haupt(s) { blase(s, t => {
    for (const w of [-1.1, -0.55, 0, 0.55, 1.1]) t.zug([[Math.sin(w) * 13, -4 - Math.cos(w) * 13], [Math.sin(w) * 16.5, -4 - Math.cos(w) * 16.5]]).ritze(F.messing, 2, 1);
    t.rund(-4, 5, 8, 7, 2).male(F.metall, { breite: 2 }); t.zug([[-4, 8.5], [4, 8.5]]).ritze(STIL.linie, 1.2, 0.6);
    t.kreis(0, -3, 8.5).male(F.gelb, { breite: 2.2 }); t.glanz(-3, -6, 5, 2.4, -0.7, 0.7);
  }); } } },
  { id: 'zeichen_uhr', name: 'Zeichen: wartet', kategorie: 'zeichen', beschreibung: 'Kleine Uhr.', teile: { haupt(s) { blase(s, t => {
    t.kreis(0, 0, 13).male(F.stoffBlau, { breite: 2.2 }); t.kreis(0, 0, 10).male(F.papier, { linie: false, volumen: 0 });
    for (let i = 0; i < 4; i++) t.punkt(Math.sin(i * 1.5708) * 7.6, -Math.cos(i * 1.5708) * 7.6, 1.1, STIL.linie);
    t.zug([[0, -6.5], [0, 0], [4.5, 2.5]]).ritze(STIL.linie, 2.2, 1); t.punkt(0, 0, 1.6, KRAEFTIG_ROT);
  }); } } },
  { id: 'zeichen_haken', name: 'Zeichen: erledigt', kategorie: 'zeichen', beschreibung: 'Weißer Haken auf Grün.', teile: { haupt(s) { blase(s, t => t.zug([[-9, 1], [-3, 8], [10, -8]]).ziehe(F.papier, 4.6, { linie: dunkler(F.laubDunkel, 0.3) }), mische(F.gruen, F.laubDunkel, 0.45)); } } },
  { id: 'zeichen_kreuz_rot', name: 'Zeichen: geht nicht', kategorie: 'zeichen', beschreibung: 'Rotes X.', teile: { haupt(s) { blase(s, t => t.zug([[-8, -8], [8, 8]]).zug([[8, -8], [-8, 8]]).ziehe(mische(F.rot, F.stoffRot, 0.6), 5, { linie: false })); } } },
  { id: 'zeichen_token', name: 'Zeichen: Orga-Token', kategorie: 'zeichen', beschreibung: 'Stempel mit Holzgriff über einem frischen Stempelabdruck.', teile: { haupt(s) { blase(s, t => {
    t.ellipse(0, 12, 10, 2.4).male(F.orange, { linie: false, volumen: 0 });
    t.in(0, 0, -0.12, u => { u.rund(-3, -6, 6, 9, 1.5).male(F.holz, { breite: 2 }); u.kreis(0, -9, 6).male(F.holzDunkel, { breite: 2.2 }); u.rund(-10, 2, 20, 7, 2.5).male(F.holzDunkel, { breite: 2.2 }); u.rund(-10, 7, 20, 3, 1).male(F.orange, { linie: false, volumen: 0 }); });
  }); } } },
  { id: 'zeichen_heiligkeit', name: 'Zeichen: Heiligkeit', kategorie: 'zeichen', beschreibung: 'Kleine, hell leuchtende Flamme mit Strahlenkranz – ohne Blase.', teile: { haupt(s) {
    s.schein(0, 0, 26, F.licht, 0.75);
    for (let i = 0; i < 7; i++) { const w = (i - 3) * 0.52; s.zug([[Math.sin(w) * 17, -2 - Math.cos(w) * 17], [Math.sin(w) * 23, -2 - Math.cos(w) * 23]]).ritze(F.gelb, 2.6, 0.95); }
    s.pfad(p => { p.moveTo(0, -17); p.bezierCurveTo(10, -6, 12, 4, 0, 11); p.bezierCurveTo(-12, 4, -8, -7, 0, -17); }, [-11, -17, 11, 11]).male(F.gelb, { breite: 2.6, linie: F.messing });
    s.pfad(p => { p.moveTo(0, -7); p.bezierCurveTo(5, -1, 6, 4, 0, 8); p.bezierCurveTo(-6, 4, -4, -2, 0, -7); }, [-6, -7, 6, 8]).male(heller(F.licht, 0.5), { linie: false, volumen: 0 });
  } } }
];

export const FESTE = [...GOTTESDIENST, ...FEIERN, ...ZEICHEN];
