// Katalog: Gelände und Nachbarschaft – Zäune, Spielgeräte, Fahrzeuge, Tiere und die Häuser nebenan.
// Aufbau eines Eintrags siehe docs/katalog.md. Kurz:
//   teile:   Zeichen-Anleitungen (s = Stift, v = Variante). 100 Punkte = 1 Kästchen, (0,0) = Standpunkt unten Mitte.
//   aufbau:  optional – setzt Teile zusammen und bewegt sie (m = Maler, d = Ding, t = Zeit in Sekunden).
//   schatten:{ b, h, hoehe } Bodenschatten. Wo der Schatten von der Variante abhängt (Zaun, Auto …), legt ihn der aufbau selbst.
import { F } from './farben.js';
import { dunkler, heller, mische, zufall, naehern } from '../basis.js';
import { EBENE } from '../welt.js';
import { STIL } from '../stift.js';

// ---------- Farben, die es in der Farbtabelle nicht gibt: aus ihr abgeleitet ----------
const WARM = '#ffd98a';                                  // Lampenlicht wie bei der Laterne
const KUEHL = mische(F.glas, F.papier, 0.5);             // kühleres Licht der Straßenlaterne
const FEUER = mische(F.flamme, F.orange, 0.4), STUBE = mische(WARM, F.orange, 0.3);   // Feuerschein, Licht hinter Fenstern
const SAND = heller(F.holzBlass, 0.3), SCHNEE = mische(F.papier, F.glas, 0.16), SCHWARZ = mische(F.schwarz, F.metallDunkel, 0.5);
const LACK = { rot: F.rot, blau: F.blau, weiss: F.kunststoff, gruen: F.stoffGruen, gelb: F.gelb, grau: F.stoffGrau, orange: F.orange };
// Fahrrad mit Fahrer: Die Beine treten in 6 Bildern (Kurbel einmal herum), die einmal gerastert und dann der Reihe nach gezeigt werden.
const HEMD = ['#5a8fc4', '#e08a3c', '#6f9f52', '#b6463f', '#7a5aa6', '#e0a020', '#3d4552'], HAUT_RAD = ['#f1c7a5', '#d9a07a', '#a8714f', '#7a4e34'];
// Knie zwischen Hüfte h und Fuß f finden (zwei gleich lange Beinteile, Knie nach vorn)
function knie(h, f, l, vorn) { const dx = f[0] - h[0], dy = f[1] - h[1], d = Math.min(Math.hypot(dx, dy), l * 1.98), m = [(h[0] + f[0]) / 2, (h[1] + f[1]) / 2], q = Math.sqrt(Math.max(0, l * l - d * d / 4)) / (Math.hypot(dx, dy) || 1); return [m[0] - dy * q * vorn, m[1] + dx * q * vorn]; }
function radSeite(s, v, k) {
  const rahmen = LACK[v.farbe || 'blau'], hemd = HEMD[v.hemd || 0], haut = HAUT_RAD[v.haut || 0], hose = '#3d4552';
  const a = k / 6 * 6.2832, C = [0, -18], H = [-9, -60], P1 = [C[0] + Math.cos(a) * 8, C[1] + Math.sin(a) * 8], P2 = [C[0] - Math.cos(a) * 8, C[1] - Math.sin(a) * 8];
  const bein = (P, f) => { const K = knie(H, P, 26, -1); s.zug([H, K, P]).ziehe(f, 9); s.rund(P[0] - 5, P[1] - 3, 13, 6, 3).male('#4a3a30', { breite: 1.8 }); };
  bein(P2, dunkler(hose, 0.25));
  s.zug([[-30, -17], [0, -18], [-9, -50], [-30, -17]]).zug([[0, -18], [22, -50], [-9, -50]]).zug([[22, -50], [30, -17]]).ziehe(rahmen, 4.5);
  s.zug([[22, -50], [25, -60], [18, -63]]).ziehe(STIL.linie, 3.5); s.rund(-17, -55, 16, 5, 2.5).male('#4a3a30', { breite: 1.8 });
  s.kreis(0, -18, 4).male(F.metallHell, { breite: 1.5 });
  bein(P1, hose);
  s.zug([H, [6, -90]]).ziehe(hemd, 16); s.zug([[5, -86], [19, -63]]).ziehe(hemd, 7); s.kreis(19, -63, 3.5).male(haut, { breite: 1.6 });
  s.kreis(13, -104, 11).male(haut, { breite: 2.2 }); s.punkt(19, -105, 1.6, STIL.linie);
  s.pfad(p => { p.moveTo(1, -104); p.bezierCurveTo(1, -122, 26, -122, 26, -106); p.closePath(); }, [1, -118, 26, -104]).male(v.helm || '#e9636a', { breite: 2 });
}
function radVorn(s, v, k, hinten) {
  const rahmen = LACK[v.farbe || 'blau'], hemd = HEMD[v.hemd || 0], haut = HAUT_RAD[v.haut || 0], hose = '#3d4552', u = Math.sin(k / 6 * 6.2832) * 7;
  s.rund(-4, -38, 8, 38, 4).male(F.gummi, { breite: 2 });                                         // Reifen (von vorn ganz schmal)
  for (const [x, dy] of [[-8, u], [8, -u]]) { s.zug([[x * 0.8, -58], [x * 1.3, -36 + dy], [x * 0.9, -14 + dy]]).ziehe(hose, 9); s.rund(x * 0.9 - 5, -16 + dy, 10, 6, 3).male('#4a3a30', { breite: 1.8 }); }
  s.zug([[0, -36], [0, -60]]).ziehe(rahmen, 5); s.zug([[-21, -64], [21, -64]]).ziehe(STIL.linie, 3.5);
  s.rund(-13, -94, 26, 38, 10).male(hemd, { breite: 2.4 }); for (const x of [-1, 1]) { s.zug([[x * 11, -88], [x * 19, -66]]).ziehe(hemd, 7); s.kreis(x * 20, -64, 3.5).male(haut, { breite: 1.6 }); }
  s.kreis(0, -104, 11).male(haut, { breite: 2.2 });
  if (!hinten) { s.punkt(-4, -104, 1.6, STIL.linie); s.punkt(4, -104, 1.6, STIL.linie); s.ellipse(0, -36, 3.5, 2.5).male(F.licht, { breite: 1.5 }); }
  else s.rund(-3, -30, 6, 5, 2).male(F.stoffRot, { breite: 1.5 });
  s.pfad(p => { p.moveTo(-12, hinten ? -100 : -106); p.bezierCurveTo(-12, -124, 12, -124, 12, hinten ? -100 : -106); p.closePath(); }, [-12, -120, 12, -100]).male(v.helm || '#e9636a', { breite: 2 });
}
const RAD_TEILE = { speichen(s) { s.kreis(0, 0, 17).male('#5a5f68', { breite: 3, volumen: 0, linie: true }); s.kreis(0, 0, 13).male('#e9e5dc', { breite: 1.5, volumen: 0 }); for (let i = 0; i < 3; i++) s.zug([[Math.cos(i * 1.047) * 13, Math.sin(i * 1.047) * 13], [-Math.cos(i * 1.047) * 13, -Math.sin(i * 1.047) * 13]]).ritze(STIL.linie, 1.4, 0.6); s.punkt(0, 0, 2.5, F.metallDunkel); }, schein(s) { s.ellipse(0, 0, 7, 8).male('#fff', { linie: false, volumen: 0 }); } };
for (let k = 0; k < 6; k++) { RAD_TEILE['seite' + k] = (s, v) => radSeite(s, v, k); RAD_TEILE['vorn' + k] = (s, v) => radVorn(s, v, k, false); RAD_TEILE['hinten' + k] = (s, v) => radVorn(s, v, k, true); }
const STOFF = { rot: F.stoffRot, blau: F.stoffBlau, gelb: F.stoffGelb, gruen: F.stoffGruen, weiss: F.papier };
const TONNE = { grau: [mische(F.metallDunkel, F.stoffGrau, 0.45), F.metallDunkel], braun: [mische(F.erde, F.holzDunkel, 0.5), dunkler(F.erde, 0.3)], gelb: [mische(F.metallDunkel, F.stoffGrau, 0.45), F.gelb] };

// ---------- kleine Zeichen-Helfer ----------
const nachts = m => Math.min(1, m.nacht * 1.6);          // 0 … 1: wie stark Lampen leuchten
function pfosten(s, x, y, h, f = F.holz, b = 14) { s.rund(x - b / 2, y - h, b, h + 4, 3).male(f, { material: 'holz' }); s.rund(x - b / 2 - 2, y - h - 5, b + 4, 8, 3).male(dunkler(f, 0.25), { breite: 3.5 }); }
function latte(s, x, y, h, dreh = 0) { s.in(x, y, dreh, t => t.vieleck([[-6, 0], [-6, -h + 7], [0, -h], [6, -h + 7], [6, 0]], 2).male(F.holzHell, { material: 'holz', breite: 3.5 })); }
function rad(s, x, y, r, felge = F.metallHell) { s.kreis(x, y, r).male(F.gummi, { breite: 3.5 }); s.kreis(x, y, r * 0.5).male(felge, { breite: 2 }); s.punkt(x, y, r * 0.16, F.metallDunkel); }
function herzForm(s, x, y, g) { return s.pfad(p => { p.moveTo(x, y + 8 * g); p.bezierCurveTo(x - 18 * g, y - 4 * g, x - 8 * g, y - 17 * g, x, y - 6 * g); p.bezierCurveTo(x + 8 * g, y - 17 * g, x + 18 * g, y - 4 * g, x, y + 8 * g); p.closePath(); }, [x - 14 * g, y - 14 * g, x + 14 * g, y + 8 * g]); }
function flammeForm(s, b, h) { return s.pfad(p => { p.moveTo(0, -h); p.bezierCurveTo(b * 0.9, -h * 0.5, b, -h * 0.1, 0, 0); p.bezierCurveTo(-b, -h * 0.1, -b * 0.9, -h * 0.5, 0, -h); p.closePath(); }, [-b, -h, b, 0]); }
function seil(s, punkte, f = F.holzBlass) { s.zug(punkte).ritze(STIL.linie, 3.6, 1); s.zug(punkte).ritze(f, 1.7, 1); }
// Linie auf dem Boden, stellenweise ausgeblichen
function bodenlinie(s, xa, ya, xb, yb, breite, saat) { const z = zufall(saat), n = Math.max(2, Math.round(Math.hypot(xb - xa, yb - ya) / 22)); for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n + 0.01; s.zug([[xa + (xb - xa) * u0, ya + (yb - ya) * u0], [xa + (xb - xa) * u1, ya + (yb - ya) * u1]]); s.c.lineCap = 'butt'; s.ritze(F.papier, breite, z.zwischen(0.5, 0.92)); s.c.lineCap = 'round'; } }
function fahrrad(s, f, korb) {
  for (const x of [-27, 27]) { s.kreis(x, -17, 17).ziehe(F.gummi, 4, { linie: false }); s.kreis(x, -17, 13.5).ritze(F.metallHell, 1.5, 0.9); for (let i = 0; i < 4; i++) { const w = i * 0.785 + 0.3; s.zug([[x - Math.cos(w) * 13, -17 - Math.sin(w) * 13], [x + Math.cos(w) * 13, -17 + Math.sin(w) * 13]]).ritze(F.metallHell, 1.1, 0.8); } s.punkt(x, -17, 2.6, F.metallDunkel); }
  s.zug([[19, -46], [22, -55], [14, -58]]).ziehe(F.metallDunkel, 3);
  s.zug([[-27, -17], [-3, -17], [-9, -45], [19, -45], [-3, -17]]).zug([[-27, -17], [-9, -45], [-10, -51]]).zug([[19, -45], [27, -17]]).ziehe(f, 3.6);
  s.rund(-19, -56, 18, 7, 3).male(F.gummi, { breite: 2.5 }); s.zug([[-3, -17], [3, -9]]).ritze(F.metallDunkel, 3, 1); s.kreis(-3, -17, 4).male(F.metallHell, { breite: 2 });
  if (korb) { s.vieleck([[20, -52], [40, -52], [37, -36], [23, -36]], 2).male(F.holzBlass, { breite: 2.5 }); s.zug([[21, -47], [39, -47]]).zug([[22, -42], [38, -42]]).zug([[27, -52], [28, -36]]).zug([[33, -52], [32, -36]]).ritze(F.holzDunkel, 1.2, 0.6); }
}
function bankKlein(s, x, b, f = F.holz) { for (const dx of [-b / 2 + 12, b / 2 - 12]) s.rund(x + dx - 4, -20, 8, 24, 2).male(F.metallDunkel, { breite: 3 }); s.rund(x - b / 2, -62, b, 11, 4).male(f, { material: 'holz' }); s.rund(x - b / 2, -36, b, 11, 4).male(heller(f, 0.15), { material: 'holz' }); s.rund(x - b / 2, -25, b, 8, 3).male(f, { breite: 3 }); }

export const GELAENDE = [
  // ======================================================================= Auf dem eigenen Gelände
  {
    id: 'zaun', name: 'Zaun', kategorie: 'aussen', groesse: [1, 1], varianten: { art: ['quer', 'laengs', 'ecke', 'pfosten'] },
    beschreibung: 'Holzzaun zum Aneinanderreihen: quer (waagrecht), laengs (nach hinten), ecke (kommt von links, läuft nach hinten weiter – gespiegelt für rechts) und einzelner Pfosten. Eine Latte sitzt schief.',
    teile: {
      quer(s) { for (const y of [-40, -18]) s.rund(-50, y, 100, 7, 2).male(F.holzDunkel, { breite: 3 }); latte(s, -31, 2, 46); latte(s, -11, 2, 48); latte(s, 10, 2, 43, 0.08); latte(s, 31, 2, 47); pfosten(s, -50, 2, 52); pfosten(s, 50, 2, 52); },
      laengs(s) { pfosten(s, 0, -98, 52); s.rund(-4, -144, 8, 146, 2).male(F.holzHell, { material: 'holz', breite: 3.5 }); for (let y = -130; y < -56; y += 17) s.zug([[-4, y], [4, y]]).ritze(STIL.linie, 1.6, 0.5); pfosten(s, 0, 2, 52); },
      ecke(s) { pfosten(s, 0, -98, 52); s.rund(-4, -144, 8, 146, 2).male(F.holzHell, { material: 'holz', breite: 3.5 }); for (let y = -130; y < -56; y += 17) s.zug([[-4, y], [4, y]]).ritze(STIL.linie, 1.6, 0.5); for (const y of [-40, -18]) s.rund(-50, y, 52, 7, 2).male(F.holzDunkel, { breite: 3 }); latte(s, -31, 2, 46); latte(s, -12, 2, 48); pfosten(s, -50, 2, 52); pfosten(s, 0, 2, 56); },
      pfosten(s) { pfosten(s, 0, 2, 56); }
    },
    aufbau(m, d) { const a = d.v.art || 'quer'; if (a === 'quer') m.schatten(100, 14, 14, 0, 0, true); else if (a === 'pfosten') m.schatten(18, 12, 14); else { m.schatten(14, 100, 14, 0, -50, true); if (a === 'ecke') m.schatten(52, 14, 14, -25, 0, true); } m.teil(a); }
  },
  {
    id: 'tor', name: 'Tor', kategorie: 'aussen', groesse: [2, 1], zustand: { offen: true }, schatten: { b: 190, h: 14, hoehe: 14, eckig: true },
    beschreibung: 'Gartentor mit zwei Pfosten. Die Flügel schwingen weich auf und zu (d.z.offen). Am linken Flügel hängt ein handgemaltes Schildchen mit Herz.',
    teile: {
      pfosten(s) { for (const x of [-90, 90]) { pfosten(s, x, 2, 70, F.holz, 18); s.kreis(x, -81, 7).male(F.holzDunkel, { breite: 3.5 }); } },
      fluegelL(s) { torFluegel(s); s.in(44, -40, -0.1, t => { t.zug([[0, -6], [0, 2]]).ritze(STIL.linie, 1.8, 0.9); t.rund(-14, 0, 28, 24, 5).male(F.papier, { breite: 3 }); herzForm(t, 0, 13, 0.62).male(F.rot, { breite: 2 }); }); },
      fluegelR(s) { torFluegel(s); s.rund(72, -34, 9, 5, 2).male(F.metallDunkel, { breite: 2 }); }
    },
    schritt(d, dt) { d._offen = naehern(d._offen ?? (d.z.offen ? 1 : 0), d.z.offen ? 1 : 0, 4.5, dt); },
    aufbau(m, d) { const o = d._offen ?? (d.z.offen ? 1 : 0), sx = 1 - 0.52 * o, w = 0.5 * o; m.teil('fluegelL', -82, 0, { dreh: -w, sx, sy: 1 }); m.teil('fluegelR', 82, 0, { dreh: w, sx: -sx, sy: 1 }); m.teil('pfosten'); }
  },
  {
    id: 'schaukasten', name: 'Schaukasten', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 80, h: 16, hoehe: 20, eckig: true },
    beschreibung: 'Glaskasten auf zwei Pfosten mit bunten Zetteln – einer hängt schief. Nachts brennt innen ein kleines Licht.',
    teile: {
      haupt(s) {
        for (const x of [-30, 30]) s.rund(x - 4, -46, 8, 50, 3).male(F.metallDunkel, { breite: 3, material: 'metall' });
        s.rund(-42, -108, 84, 68, 7).male(F.holzDunkel, { material: 'holz' }); s.rund(-35, -101, 70, 54, 3).male(F.holzBlass, { breite: 2.5, volumen: 0 });
        s.rund(-31, -97, 24, 30, 2).male(F.papier, { breite: 2 }); for (let i = 0; i < 4; i++) s.zug([[-27, -91 + i * 6], [-11 - (i % 2) * 5, -91 + i * 6]]).ritze(STIL.linie, 1.3, 0.45);
        s.rund(-1, -98, 30, 20, 2).male(heller(F.gelb, 0.3), { breite: 2 }); s.kreis(14, -88, 5).male(F.orange, { breite: 1.6 });
        s.rund(-30, -62, 22, 12, 2).male(heller(F.blau, 0.45), { breite: 2 });
        s.in(15, -62, 0.24, t => { t.rund(-12, -12, 24, 22, 2).male(F.rosa, { breite: 2 }); t.zug([[-7, -4], [7, -4]]).zug([[-7, 2], [3, 2]]).ritze(STIL.linie, 1.3, 0.45); });
        for (const [x, y] of [[-19, -95], [14, -96], [-19, -60], [8, -72]]) s.punkt(x, y, 2, F.rot);
        s.glanz(-18, -88, 30, 5, -0.7, 0.3); s.glanz(-6, -80, 16, 4, -0.7, 0.25);
        s.rund(-47, -115, 94, 11, 4).male(F.holzEdel, { breite: 3.5 });
      },
      schein(s) { s.rund(-35, -27, 70, 54, 3).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d) { m.teil('haupt'); const n = nachts(m); if (n > 0.05) { m.teil('schein', 0, -74, { ebene: EBENE.leucht, ton: WARM, alpha: 0.3 * n }); m.licht(0, -64, 1.5, WARM, 0.75 * n); } }
  },
  {
    id: 'plakat', name: 'Plakatständer', kategorie: 'aussen', groesse: [1, 1], varianten: { motiv: [0, 1, 2] }, schatten: { b: 70, h: 24, hoehe: 16, eckig: true },
    beschreibung: 'Aufsteller in A-Form mit buntem Plakat ohne Schrift (v.motiv: Sonne, Herz, Tasse). Eine Ecke ist mit Klebeband geflickt.',
    teile: {
      haupt(s, v) {
        const mo = v.motiv || 0;
        s.zug([[25, -76], [41, 2]]).ziehe(F.holzDunkel, 5); s.vieleck([[-28, -82], [28, -82], [34, 3], [-34, 3]], 4).male(F.holz, { material: 'holz' });
        s.vieleck([[-22, -76], [22, -76], [26, -12], [-26, -12]], 3).male([F.stoffBlau, F.creme, F.stoffGelb][mo], { breite: 2.5, innen: t => {
          if (mo === 0) { t.ellipse(-10, -10, 26, 14).ellipse(20, -8, 22, 12).male(F.laub, { linie: false, volumen: 0 }); }
          if (mo === 2) { t.rund(-30, -24, 60, 14, 0).male(F.orange, { linie: false, volumen: 0 }); }
        } });
        if (mo === 0) { for (let i = 0; i < 8; i++) { const w = i * 0.785; s.zug([[Math.cos(w) * 15, -50 + Math.sin(w) * 15], [Math.cos(w) * 20, -50 + Math.sin(w) * 20]]).ritze(F.gelb, 3, 1); } s.kreis(0, -50, 11).male(F.gelb, { breite: 2.2 }); }
        if (mo === 1) herzForm(s, 0, -44, 1.25).male(F.rot, { breite: 2.5 });
        if (mo === 2) { s.pfad(p => p.arc(11, -42, 7, -1.4, 1.4)).ritze(F.papier, 3.4, 1); s.rund(-11, -52, 22, 20, [2, 2, 8, 8]).male(F.papier, { breite: 2.2 }); s.zug([[-5, -58], [-2, -63], [-5, -68]], true).zug([[4, -58], [7, -63], [4, -68]], true).ritze(F.papier, 2.2, 0.9); }
        s.in(-19, -73, -0.6, t => t.rund(-8, -3, 16, 6, 1).male(heller(F.gelb, 0.55), { breite: 1.5, volumen: 0 }));
      }
    }
  },
  {
    id: 'blumenkuebel', name: 'Blumenkübel', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 64, h: 26, hoehe: 20 },
    beschreibung: 'Großer Tontopf mit bunten Blumen, die sich im Wind wiegen. Eine Blüte hängt über den Rand.',
    teile: {
      topf(s) { s.vieleck([[-29, -40], [29, -40], [22, 4], [-22, 4]], 5).male(F.ton); s.zug([[-25, -18], [25, -18]]).ritze(dunkler(F.ton, 0.4), 2.4, 0.5); s.rund(-33, -47, 66, 12, 5).male(dunkler(F.ton, 0.12)); },
      blumen(s) {
        s.zug([[24, 0], [35, 10], [38, 22]], true).ziehe(F.laubDunkel, 2.6, { linie: false }); s.kreis(38, 25, 7).male(F.rosa, { breite: 2.5 }); s.punkt(38, 25, 2.4, F.messing);
        s.zug([[-14, 2], [-20, -24]]).zug([[-2, 2], [-4, -36]]).zug([[10, 2], [16, -28]]).zug([[2, 2], [26, -10]]).ziehe(F.laubDunkel, 2.6, { linie: false });
        s.bausch([[-20, -4, 13], [0, -8, 14], [20, -4, 13]]).male(F.laub, { material: 'laub', saat: 4 });
        for (const [x, y, f] of [[-21, -27, F.rot], [-4, -40, F.gelb], [17, -31, F.stoffLila], [28, -12, F.papier], [-30, -8, F.orange]]) { s.kreis(x, y, 8).male(f, { breite: 2.6 }); s.punkt(x, y, 2.6, F.messing); }
      }
    },
    aufbau(m, d, t) { m.teil('blumen', 0, -46, { dreh: Math.sin(t * 1.2 + d.saat) * 0.035 }); m.teil('topf'); }
  },
  {
    id: 'brunnen', name: 'Brunnen', kategorie: 'aussen', groesse: [2, 2], fuss: 0.4, schatten: { b: 190, h: 100, hoehe: 24, y: -54 },
    beschreibung: 'Runder Steinbrunnen. In der Mitte sprudelt Wasser aus einer Schale, die Wasserfläche schimmert und zieht Ringe. Am Grund glänzt eine Münze.',
    teile: {
      becken(s) {
        s.ellipse(0, -54, 90, 48).rund(-90, -84, 180, 30, 0).male(F.stein, { material: 'stein' });
        for (const x of [-66, -34, 0, 34, 66]) { const y = -84 + 48 * Math.sqrt(1 - x * x / 8100); s.zug([[x, y], [x, y + 27]]).ritze(STIL.linie, 1.8, 0.4); }
        s.ellipse(0, -84, 90, 48).male(heller(F.stein, 0.2), { breite: 3.5, material: 'stein', saat: 3 }); s.ellipse(0, -83, 75, 37).male(F.wasser, { breite: 3, volumen: 0.1 });
        s.ellipse(0, -76, 60, 22).male(heller(F.wasser, 0.14), { linie: false, volumen: 0 }); s.ellipse(40, -70, 5, 3).male(F.gold, { breite: 1.5 });
      },
      welle(s) { s.pfad(p => p.ellipse(0, 0, 26, 9, 0, 0.3, 2.4)).pfad(p => { p.moveTo(26, -6); p.ellipse(14, -6, 12, 4, 0, 0, 1.8); }).ritze('#ffffff', 3, 0.9); },
      ring(s) { s.ellipse(0, 0, 40, 18).ritze('#ffffff', 2.6, 0.9); },
      saeule(s) { s.rund(-9, -48, 18, 50, 4).male(F.stein, { material: 'stein' }); s.ellipse(0, -50, 29, 11).male(heller(F.stein, 0.12), { breite: 3.5 }); s.ellipse(0, -52, 21, 7).male(F.wasser, { breite: 2.5 }); s.ellipse(0, -55, 6, 5).male(heller(F.wasser, 0.4), { breite: 2 }); }
    },
    aufbau(m, d, t) {
      m.teil('becken', 0, 0, { tiefe: -0.3 });
      for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i * 0.5 + d.saat * 0.13) % 1; m.teil('ring', 0, -82, { sx: 0.35 + u * 1.25, sy: 0.35 + u * 1.25, alpha: 0.5 * (1 - u), tiefe: -0.29 }); }
      m.teil('welle', -36 + Math.sin(t * 0.7 + d.saat) * 7, -70, { alpha: 0.4 + 0.3 * Math.sin(t * 2.1 + d.saat), tiefe: -0.28 }); m.teil('welle', 34 + Math.sin(t * 0.6 + d.saat * 2) * 6, -98, { sx: -0.8, sy: 0.8, alpha: 0.4 + 0.3 * Math.sin(t * 1.7 + 2 + d.saat), tiefe: -0.28 });
      m.teil('saeule', 0, -84, { tiefe: -0.2 }); m.partikel('tropfen', 0, -146, 7);
    }
  },
  {
    id: 'fahrradstaender', name: 'Fahrradständer', kategorie: 'aussen', groesse: [2, 1], zustand: { raeder: 2 }, zustandMax: { raeder: 3 }, schatten: { b: 180, h: 24, hoehe: 12, eckig: true },
    beschreibung: 'Drei Anlehnbügel aus Metall. Je nach d.z.raeder stehen 0 bis 3 Fahrräder daran – eines hat einen platten Hinterreifen.',
    teile: {
      buegel(s) { s.rund(-88, -3, 176, 7, 3).male(F.metallDunkel, { breite: 3 }); for (const x of [-60, 0, 60]) s.pfad(p => { p.moveTo(x - 13, 0); p.lineTo(x - 13, -32); p.arc(x, -32, 13, Math.PI, 0); p.lineTo(x + 13, 0); }, [x - 13, -45, x + 13, 0]).ziehe(F.metallHell, 4.5); },
      rad0(s) { fahrrad(s, F.rot); },
      rad1(s) { fahrrad(s, F.blau, true); },
      rad2(s) { fahrrad(s, F.stoffGruen); s.ellipse(-27, -1, 12, 3.5).male(F.gummi, { breite: 1.5, volumen: 0 }); }
    },
    aufbau(m, d) { const n = Math.round(d.z.raeder || 0); if (n > 2) m.teil('rad2', 6, -8, { sx: -1, sy: 1, dreh: 0.05, tiefe: -0.05 }); m.teil('buegel'); if (n > 0) m.teil('rad0', -50, 3, { dreh: -0.06 }); if (n > 1) m.teil('rad1', 52, 4, { dreh: 0.05 }); }
  },
  {
    id: 'fahrrad', name: 'Fahrrad', kategorie: 'aussen', groesse: [1, 1], varianten: { farbe: ['rot', 'blau', 'gruen'] }, schatten: { b: 84, h: 14, hoehe: 10 },
    beschreibung: 'Einzelnes abgestelltes Fahrrad auf dem Seitenständer, leicht geneigt. Vorn ein Körbchen.',
    teile: { haupt(s, v) { s.zug([[-6, -14], [-14, 3]]).ziehe(F.metallDunkel, 2.6); fahrrad(s, LACK[v.farbe || 'rot'], true); } },
    aufbau(m) { m.teil('haupt', 0, 2, { dreh: -0.05 }); }
  },
  {
    id: 'muelltonne', name: 'Mülltonne', kategorie: 'aussen', groesse: [1, 1], varianten: { farbe: ['grau', 'braun', 'gelb'] }, schatten: { b: 54, h: 26, hoehe: 30, eckig: true },
    beschreibung: 'Mülltonne auf zwei Rädern (grau, braun, gelber Deckel). Bei manchen steht der Deckel einen Spalt offen (v.offen) – die gelbe ist immer zu voll.',
    bereite(d) { if (d.v.offen === undefined) d.v.offen = d.v.farbe === 'gelb' || d.saat % 4 === 0; },
    teile: {
      haupt(s, v) {
        const [k, dk] = TONNE[v.farbe || 'grau'];
        for (const x of [-18, 18]) s.kreis(x, -2, 7).male(F.gummi, { breite: 3 });
        s.vieleck([[-24, -64], [24, -64], [19, 1], [-19, 1]], 5).male(k); s.zug([[-9, -52], [-7, -6]]).zug([[9, -52], [7, -6]]).ritze(dunkler(k, 0.5), 2.2, 0.5); s.rund(-12, -58, 24, 5, 2).male(dunkler(k, 0.25), { breite: 2 });
        if (v.offen) { s.rund(-23, -72, 46, 10, 3).male(F.schwarz, { breite: 2.5, volumen: 0 }); s.ellipse(6, -69, 13, 6).male(heller(F.gelb, 0.25), { breite: 2 }); s.in(-27, -66, -0.2, t => t.rund(0, -12, 56, 11, 5).male(dk)); }
        else s.rund(-28, -73, 56, 11, 5).male(dk);
        s.rund(-31, -68, 8, 6, 2).male(F.metallDunkel, { breite: 2 });
      }
    }
  },
  {
    id: 'briefkasten', name: 'Briefkasten', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 44, h: 18, hoehe: 24 },
    beschreibung: 'Gelber Briefkasten auf einem Holzpfosten. Aus dem Schlitz schaut ein Brief heraus.',
    teile: {
      haupt(s) {
        s.rund(-5, -54, 10, 58, 3).male(F.holzDunkel, { material: 'holz' });
        s.rund(-27, -96, 54, 44, [16, 16, 5, 5]).male(F.gelb); s.rund(-18, -82, 36, 7, 3).male(F.schwarz, { breite: 2.2, volumen: 0 });
        s.in(5, -84, -0.16, t => { t.rund(-14, -10, 28, 14, 2).male(F.papier, { breite: 2.2 }); t.rund(6, -8, 5, 5, 1).male(F.rot, { breite: 1.2, volumen: 0 }); });
        s.rund(-21, -77, 42, 6, 2).male(dunkler(F.gelb, 0.14), { breite: 2.2 }); s.rund(-9, -66, 18, 9, 2).ritze(dunkler(F.gelb, 0.6), 2, 0.6); s.rund(27, -92, 5, 18, 2).male(F.rot, { breite: 2.5 });
      }
    }
  },
  {
    id: 'picknicktisch', name: 'Picknicktisch', kategorie: 'aussen', groesse: [2, 2], fuss: 0.3, schatten: { b: 180, h: 160, hoehe: 26, y: -70, eckig: true },
    beschreibung: 'Holztisch mit zwei Bänken. In die Tischplatte hat jemand ein Herz geritzt.',
    teile: {
      hinten(s) { picknickBank(s, -152); },
      tisch(s) {
        for (const x of [-64, 64]) { s.zug([[x - 12, -32], [x, -80]]).zug([[x + 12, -32], [x, -80]]).ziehe(F.holzDunkel, 7); }
        s.rund(-92, -146, 184, 62, 6).male(F.holzHell, { material: 'holz' }); s.zug([[-90, -126], [90, -126]]).zug([[-90, -106], [90, -106]]).ritze(STIL.linie, 1.8, 0.4);
        s.rund(-92, -87, 184, 10, 3).male(F.holz, { breite: 3.5 }); herzForm(s, 52, -114, 0.55).ritze(STIL.linie, 2, 0.6);
      },
      vorn(s) { picknickBank(s, -5); }
    },
    aufbau(m) { m.teil('hinten', 0, 0, { tiefe: -1.3 }); m.teil('tisch', 0, 0, { tiefe: -0.6 }); m.teil('vorn'); }
  },
  {
    id: 'sonnenschirm', name: 'Sonnenschirm', kategorie: 'aussen', groesse: [2, 2], fuss: 0.5, varianten: { farbe: ['rot', 'blau', 'gelb'] }, schatten: { b: 180, h: 90, hoehe: 46 },
    beschreibung: 'Großer gestreifter Sonnenschirm auf einem Betonfuß, wiegt leicht im Wind. Ein Feld ist geflickt.',
    teile: {
      fuss(s) { s.ellipse(0, 0, 23, 9).male(F.beton, { material: 'stein' }); s.rund(-4, -150, 8, 150, 3).male(F.metallHell, { material: 'metall', breite: 3.5 }); },
      schirm(s, v) {
        const f = STOFF[v.farbe || 'rot'], rand = x => 13 * (1 - x * x / 9216);
        s.pfad(p => { p.moveTo(-96, 0); p.quadraticCurveTo(-78, -60, 0, -68); p.quadraticCurveTo(78, -60, 96, 0); for (let i = 5; i >= 0; i--) { const x0 = -96 + i * 32; p.quadraticCurveTo(x0 + 16, rand(x0 + 16) + 13, x0, rand(x0)); } p.closePath(); }, [-96, -68, 96, 26]).male(F.papier, { material: 'stoff', innen: t => {
          for (let i = 0; i < 6; i += 2) t.vieleck([[0, -72], [-96 + i * 32, 40], [-64 + i * 32, 40]]).male(f, { linie: false, volumen: 0 });
          for (let i = 1; i < 6; i++) t.zug([[0, -72], [-96 + i * 32, 40]]).ritze(STIL.linie, 1.8, 0.45);
        } });
        s.in(-46, -22, 0.35, t => { t.rund(-7, -6, 14, 12, 2).male(F.stoffGruen, { breite: 1.8 }); }); s.kreis(0, -70, 5.5).male(F.holz, { breite: 3 });
      }
    },
    aufbau(m, d, t) { const w = Math.sin(t * 0.9 + d.saat) * 0.02 + Math.sin(t * 2.3 + d.saat * 3) * 0.006; m.teil('fuss'); m.teil('schirm', 0, -136, { dreh: w, tiefe: 0.02 }); }
  },
  {
    id: 'feuerschale', name: 'Feuerschale', kategorie: 'aussen', groesse: [1, 1], zustand: { an: true }, schatten: { b: 70, h: 28, hoehe: 12 },
    beschreibung: 'Eiserne Schale auf drei Beinen mit Holzscheiten. Brennt sie (d.z.an), flackern die Flammen, Funken und Rauch steigen auf, nachts leuchtet sie stark und warm. Daneben lehnt ein Stockbrot.',
    teile: {
      schale(s) {
        s.zug([[38, 3], [29, -54]]).ziehe(F.holzBlass, 2.6); s.kapsel(28, -60, 30, -47, 9).male(heller(F.holzHell, 0.25), { breite: 2.5 });
        s.zug([[-22, -12], [-29, 4]]).zug([[22, -12], [29, 4]]).zug([[0, -8], [0, 6]]).ziehe(F.metallDunkel, 4);
        s.pfad(p => { p.moveTo(-37, -27); p.quadraticCurveTo(-30, -3, 0, -3); p.quadraticCurveTo(30, -3, 37, -27); p.closePath(); }, [-37, -27, 37, -3]).male(mische(F.metallDunkel, F.erde, 0.3), { material: 'metall' });
        s.ellipse(0, -27, 37, 9).male(F.metallDunkel, { breite: 3.5 }); s.ellipse(0, -27, 30, 6).male(F.schwarz, { breite: 2, volumen: 0 });
        s.kapsel(-19, -25, 15, -35, 10).male(F.stamm, { breite: 3 }); s.kapsel(19, -25, -12, -38, 10).male(F.holzDunkel, { breite: 3 }); s.kreis(-12, -38, 3).ritze(F.holzBlass, 1.6, 0.8);
      },
      flamme(s) { flammeForm(s, 15, 44).male(F.orange, { breite: 2.6 }); flammeForm(s, 9.5, 28).male(F.flamme, { linie: false, volumen: 0 }); flammeForm(s, 5, 15).male(heller(F.licht, 0.3), { linie: false, volumen: 0 }); },
      glut(s) { s.ellipse(0, 0, 26, 6).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      m.teil('schale'); if (!d.z.an) return;
      const fl = 1 + Math.sin(t * 9 + d.saat) * 0.07 + Math.sin(t * 23 + d.saat * 2) * 0.05;
      for (const [x, g, ph] of [[-13, 0.7, 1], [12, 0.8, 2.3], [0, 1.05, 0]]) { const f = 1 + Math.sin(t * 10 + ph * 3 + d.saat) * 0.12 + Math.sin(t * 27 + ph) * 0.07; m.teil('flamme', x, -31, { sx: g * (2 - f), sy: g * f, dreh: Math.sin(t * 6 + ph * 2 + d.saat) * 0.1 }); }
      m.teil('glut', 0, -30, { ebene: EBENE.leucht, ton: FEUER, alpha: 0.5 }); m.bild('sys/licht', 0, -48, { sx: 0.85 * fl, ebene: EBENE.leucht, ton: FEUER, alpha: 0.22 + 0.25 * m.nacht });
      m.licht(0, -34, 6, '#ffb866', fl); m.licht(0, -34, 2.6, '#ffb866', 0.8 * fl); m.partikel('funkeln', 0, -64, 1.6, { skala: 0.5, ton: F.flamme }); m.partikel('rauch', 0, -84, 0.9);
    }
  },
  {
    id: 'grill', name: 'Grill', kategorie: 'aussen', groesse: [1, 1], zustand: { an: false }, schatten: { b: 60, h: 26, hoehe: 24 },
    beschreibung: 'Schwarzer Kugelgrill auf drei Beinen. Ist er an (d.z.an), raucht er aus dem Deckel und die Glut schimmert. An der Seite hängt die Grillzange.',
    teile: {
      haupt(s) {
        s.zug([[-15, -28], [-25, -2]]).zug([[15, -28], [25, 3]]).zug([[0, -26], [0, 2]]).ziehe(F.metallHell, 3.6); s.kreis(-25, -1, 6.5).male(F.gummi, { breite: 3 }); s.zug([[-17, -14], [17, -14]]).ziehe(F.metallHell, 2.6);
        s.zug([[30, -50], [40, -50]]).ziehe(F.metallDunkel, 3); s.zug([[38, -47], [36, -24]]).zug([[41, -47], [43, -24]]).ritze(STIL.linie, 4.4, 1); s.zug([[38, -47], [36, -24]]).zug([[41, -47], [43, -24]]).ritze(F.metallHell, 2, 1);
        s.ellipse(0, -46, 31, 27).male(SCHWARZ, { material: 'metall' }); s.zug([[-31, -48], [31, -48]]).ritze(F.metallHell, 2.4, 0.7);
        s.rund(-9, -81, 18, 8, 3).male(F.holz, { breite: 3 }); s.ellipse(12, -66, 5, 2.5, -0.5).male(F.metallHell, { breite: 1.6 });
      },
      glut(s) { for (const x of [-12, 0, 12]) s.rund(x - 3.5, -2, 7, 4, 2).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { m.teil('haupt'); if (d.z.an) { m.teil('glut', 0, -30, { ebene: EBENE.leucht, ton: FEUER, alpha: 0.6 + 0.3 * Math.sin(t * 5 + d.saat) }); m.partikel('rauch', 8, -78, 1.3, { skala: 0.8 }); m.licht(0, -30, 1.2, '#ffb866', 0.5); } }
  },
  {
    id: 'sandkasten', name: 'Sandkasten', kategorie: 'aussen', groesse: [2, 2], fuss: 0.3, schatten: { b: 196, h: 196, hoehe: 8, y: -70, eckig: true },
    beschreibung: 'Holzrahmen voller Sand mit rotem Eimer und blauer Schaufel. Daneben steht ein frisch gestürzter Sandkuchen.',
    teile: {
      haupt(s) {
        s.rund(-95, 6, 190, 17, 4).male(F.holzDunkel, { material: 'holz', breite: 3.5 }); s.rund(-95, -166, 190, 178, 6).male(F.holz, { material: 'holz' });
        s.rund(-80, -152, 160, 150, 4).male(SAND, { breite: 3, material: 'stein', saat: 8, innen: t => { t.klecks(-36, -118, 30, 14, { saat: 4 }).klecks(38, -34, 34, 13, { saat: 9 }).male(dunkler(SAND, 0.1), { linie: false, volumen: 0 }); t.klecks(30, -122, 26, 12, { saat: 6 }).male(heller(SAND, 0.4), { linie: false, volumen: 0 }); } });
        s.vieleck([[-52, -66], [-28, -66], [-24, -46], [-56, -46]], 3).male(dunkler(SAND, 0.14), { breite: 2.6 }); s.zug([[-50, -60], [-30, -60]]).ritze(STIL.linie, 1.4, 0.35);
        s.pfad(p => p.arc(18, -82, 14, Math.PI, 0)).ritze(STIL.linie, 2.6, 0.9); s.vieleck([[2, -84], [34, -84], [29, -52], [7, -52]], 4).male(F.rot); s.ellipse(18, -84, 16, 5).male(dunkler(SAND, 0.05), { breite: 2.5 });
        s.in(-22, -100, 0.7, t => { t.rund(-3, -2, 6, 30, 3).male(F.blau, { breite: 2.5 }); t.rund(-9, -22, 18, 22, [4, 4, 9, 9]).male(F.blau, { breite: 2.5 }); });
      }
    },
    aufbau(m) { m.teil('haupt', 0, 0, { tiefe: -1.65 }); }
  },
  {
    id: 'schaukel', name: 'Schaukel', kategorie: 'aussen', groesse: [2, 1], schatten: { b: 196, h: 36, hoehe: 30, eckig: true },
    beschreibung: 'Holzgestell mit einer Schaukel, deren Sitz vor und zurück schwingt. Auf dem Balken sitzt ein kleiner Spatz.',
    teile: {
      gestell(s) {
        for (const g of [-1, 1]) { s.zug([[g * 78, -16], [g * 84, -152]]).ziehe(F.holzDunkel, 7); s.zug([[g * 96, 3], [g * 84, -152]]).ziehe(F.holz, 8); }
        s.rund(-94, -162, 188, 13, 5).male(F.holzDunkel, { material: 'holz' });
        s.ellipse(52, -170, 9, 7).male(mische(F.stamm, F.stoffGrau, 0.4), { breite: 2.6 }); s.kreis(59, -176, 5).male(mische(F.stamm, F.stoffGrau, 0.4), { breite: 2.6 }); s.vieleck([[63, -177], [69, -175], [63, -173]], 1).male(F.orange, { breite: 1.6 }); s.punkt(60, -177, 1.3, STIL.linie);
      },
      seile(s) { seil(s, [[-21, 0], [-21, 100]]); seil(s, [[21, 0], [21, 100]]); },
      sitz(s) { s.rund(-27, -3, 54, 10, 4).male(F.stoffRot, { breite: 3.5 }); }
    },
    aufbau(m, d, t) { const w = Math.sin(t * 1.9 + d.saat), y = -36 + w * 15 - w * w * 7, g = 1 + w * 0.06; m.teil('gestell', 0, 0, { tiefe: -0.3 }); m.teil('seile', 0, -150, { sx: g, sy: (y + 150) / 100, tiefe: w * 0.2 }); m.teil('sitz', 0, y, { sx: g, sy: g, tiefe: w * 0.2 }); }
  },
  {
    id: 'wippe', name: 'Wippe', kategorie: 'aussen', groesse: [2, 1], schatten: { b: 180, h: 20, hoehe: 12 },
    beschreibung: 'Wippe, die langsam auf und ab wippt. Auf einem Sitz hat jemand seinen Teddy vergessen.',
    teile: {
      staender(s) { s.vieleck([[-15, 4], [15, 4], [6, -28], [-6, -28]], 3).male(F.metallDunkel, { material: 'metall' }); },
      brett(s) {
        for (const x of [-58, 58]) { s.zug([[x, -4], [x, -20]]).zug([[x - 7, -20], [x + 7, -20]]).ziehe(F.metallDunkel, 3); }
        s.rund(-94, -5, 188, 10, 4).male(F.stoffGelb, { material: 'holz' }); s.rund(-94, -9, 30, 7, 3).male(F.stoffRot, { breite: 3 }); s.rund(64, -9, 30, 7, 3).male(F.stoffBlau, { breite: 3 });
        const tf = mische(F.holz, F.holzHell, 0.5); s.kreis(-86, -30, 3).kreis(-76, -30, 3).male(tf, { breite: 2.2 }); s.ellipse(-81, -16, 7, 8).male(tf, { breite: 2.5 }); s.kreis(-81, -27, 6).male(tf, { breite: 2.5 }); s.punkt(-83, -28, 1, STIL.linie); s.punkt(-79, -28, 1, STIL.linie); s.punkt(-81, -25, 1.6, F.holzBlass);
      },
      mitte(s) { s.kreis(0, 0, 5).male(F.metallHell, { breite: 2.5 }); }
    },
    aufbau(m, d, t) { const w = Math.sin(t * 1.1 + d.saat) * 0.16; m.teil('staender'); m.teil('brett', 0, -29, { dreh: w }); m.teil('mitte', 0, -29); }
  },
  {
    id: 'fahnenmast', name: 'Fahnenmast', kategorie: 'aussen', groesse: [1, 1], varianten: { farbe: ['weiss', 'rot', 'blau', 'gelb'] }, schatten: { b: 28, h: 12, hoehe: 12 },
    beschreibung: 'Hoher Mast mit goldener Kugel. Die Fahne weht in Wellen: weiß mit schlichtem violettem Kreuz oder einfarbig (v.farbe).',
    teile: {
      mast(s) { s.ellipse(0, 0, 13, 5.5).male(F.beton); s.rund(-3.5, -330, 7, 330, 3).male(F.metallHell, { material: 'metall', breite: 3.5 }); s.kreis(0, -335, 6.5).male(F.gold, { breite: 3 }); },
      ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => ['s' + i, (s, v) => fahnenStreifen(s, v, i)]))   // die Fahne besteht aus 8 schmalen Streifen, die versetzt auf und ab gehen
    },
    aufbau(m, d, t) { m.teil('mast'); for (let i = 0; i < 8; i++) { const w = Math.sin(t * 4.2 - i * 0.62 + d.saat); m.teil('s' + i, 4, -324 + w * (0.6 + i * 0.75) + i * i * 0.22, { ton: w > 0.25 ? '#e6e0d6' : undefined, tiefe: 0.01 }); } }
  },
  {
    id: 'stein', name: 'Stein', kategorie: 'aussen', groesse: [1, 1], varianten: { form: [0, 1, 2] }, schatten: { b: 74, h: 26, hoehe: 8 },
    beschreibung: 'Findling in drei Formen (v.form). An einer Seite wächst etwas Moos.',
    bereite(d) { if (d.v.form === undefined) d.v.form = d.saat % 3; },
    teile: {
      haupt(s, v) {
        const fo = v.form || 0;
        if (fo === 0) { s.klecks(0, -19, 33, 22, { saat: 11, staerke: 0.12 }).male(F.stein, { material: 'stein' }); s.klecks(-8, -27, 13, 6, { saat: 3 }).male(heller(F.stein, 0.35), { linie: false, volumen: 0 }); }
        else if (fo === 1) { s.klecks(22, -10, 17, 12, { saat: 9, staerke: 0.1 }).male(dunkler(F.stein, 0.08), { material: 'stein', saat: 2 }); s.klecks(-8, -23, 26, 26, { saat: 5, staerke: 0.1 }).male(F.stein, { material: 'stein' }); s.klecks(-14, -34, 10, 6, { saat: 3 }).male(heller(F.stein, 0.35), { linie: false, volumen: 0 }); }
        else { s.klecks(0, -12, 41, 15, { saat: 21, staerke: 0.1, beulen: 8 }).male(F.stein, { material: 'stein' }); s.klecks(-10, -17, 16, 5, { saat: 3 }).male(heller(F.stein, 0.35), { linie: false, volumen: 0 }); }
        s.bausch([[-26, -3, 7], [-17, -1, 6], [-33, 0, 5]]).male(F.laub, { breite: 2.5 });
      }
    }
  },
  {
    id: 'baumstumpf', name: 'Baumstumpf', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 76, h: 28, hoehe: 12 },
    beschreibung: 'Abgesägter Stamm mit Jahresringen. An der Seite wächst ein roter Pilz.',
    teile: {
      haupt(s) {
        s.vieleck([[-26, -32], [26, -32], [36, 5], [14, 0], [0, 6], [-16, 0], [-36, 5]], 6).male(F.stamm, { material: 'holz' }); s.zug([[-12, -20], [-14, -4]]).zug([[10, -22], [12, -8]]).ritze(STIL.linie, 2, 0.4);
        s.ellipse(0, -32, 27, 11).male(F.holzBlass, { breite: 3.5 }); s.ellipse(0, -32, 19, 7.5).ellipse(0, -32, 11, 4.3).ellipse(0, -32, 4, 1.6).ritze(F.holzDunkel, 1.6, 0.7); s.zug([[4, -32], [22, -29]]).ritze(F.holzDunkel, 1.6, 0.7);
        s.rund(31, -11, 7, 14, 2).male(F.papier, { breite: 2.5 }); s.pfad(p => { p.moveTo(22, -10); p.quadraticCurveTo(34.5, -32, 47, -10); p.closePath(); }, [22, -26, 47, -10]).male(F.rot, { breite: 2.6 }); s.punkt(31, -15, 1.8, F.papier); s.punkt(38, -17, 1.6, F.papier); s.punkt(35, -12, 1.3, F.papier);
      }
    }
  },
  {
    id: 'blumenwiese', name: 'Wildblumen', kategorie: 'aussen', groesse: [1, 1], fuss: 0.5, schatten: { b: 64, h: 22, hoehe: 4 },
    beschreibung: 'Hohe Wildblumen und Gräser, die sich in zwei Lagen im Wind wiegen. Dazwischen steht eine Pusteblume.',
    teile: {
      hinten(s) {
        for (const [x, h, k] of [[-30, 44, -8], [-12, 58, 6], [8, 50, -5], [26, 60, 8], [36, 40, 10]]) s.zug([[x, 6], [x + k * 0.4, -h * 0.5], [x + k, -h]], true).ziehe(F.laubDunkel, 3, { linie: false });
        for (const [x, y, f] of [[-12, -62, F.stoffLila], [30, -64, F.rot]]) { s.zug([[x - 4, 6], [x, y]]).ziehe(F.laubDunkel, 2.4, { linie: false }); s.kreis(x, y, 7.5).male(f, { breite: 2.5 }); s.punkt(x, y, 2.6, F.gelb); }
      },
      vorn(s) {
        for (const [x, h, k] of [[-36, 34, -10], [-20, 46, -4], [0, 38, 5], [16, 48, 4], [30, 30, 9]]) s.zug([[x, 8], [x + k * 0.4, -h * 0.5], [x + k, -h]], true).ziehe(F.laub, 3.2, { linie: false });
        for (const [x, y, f] of [[-24, -40, F.gelb], [18, -50, F.papier], [38, -26, F.rosa]]) { s.zug([[x + 3, 8], [x, y]]).ziehe(F.laubDunkel, 2.4, { linie: false }); s.kreis(x, y, 7).male(f, { breite: 2.5 }); s.punkt(x, y, 2.4, F.messing); }
        s.zug([[2, 8], [-2, -54]]).ziehe(F.laubDunkel, 2.2, { linie: false }); s.kreis(-2, -56, 8).male(F.papier, { breite: 1.2, linie: mische(STIL.linie, F.papier, 0.5), volumen: 0.05 }); for (let i = 0; i < 8; i++) { const w = i * 0.785; s.zug([[-2, -56], [-2 + Math.cos(w) * 7, -56 + Math.sin(w) * 7]]).ritze(STIL.linie, 0.9, 0.35); }
      }
    },
    aufbau(m, d, t) { m.teil('hinten', 0, 0, { dreh: Math.sin(t * 1.1 + d.saat) * 0.05, tiefe: -0.05 }); m.teil('vorn', 0, 4, { dreh: Math.sin(t * 1.5 + d.saat * 1.7 + 1) * 0.06 }); }
  },
  {
    id: 'laubhaufen', name: 'Laubhaufen', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 84, h: 28, hoehe: 8 },
    beschreibung: 'Zusammengerechter Haufen aus buntem Herbstlaub. Unten schaut ein Igel heraus.',
    teile: {
      haupt(s) {
        const z = zufall(77), bunt = [F.orange, F.gelb, F.ton, F.holz, F.stoffGelb, F.stoffRot];
        s.bausch([[-24, -11, 17], [20, -11, 18], [-2, -24, 21], [0, -8, 16]]).male(F.orange, { innen: t => { for (let i = 0; i < 46; i++) { const x = z.zwischen(-42, 40), y = z.zwischen(-46, 8); t.ellipse(x, y, 7, 3.6, z() * 3.1).male(z.wahl(bunt), { breite: 1.1, volumen: 0 }); } } });
        for (const [x, y, w, f] of [[-44, 2, 0.4, F.gelb], [46, 4, -0.5, F.ton], [-30, 8, -0.2, F.orange]]) s.ellipse(x, y, 7, 3.6, w).male(f, { breite: 2 });
        s.pfad(p => { p.moveTo(14, 4); for (let i = 0; i < 5; i++) { p.lineTo(17 + i * 5, -12 - (i % 2) * 2 + Math.abs(i - 2)); p.lineTo(19.5 + i * 5, -6); } p.lineTo(40, 4); p.closePath(); }, [14, -14, 40, 4]).male(F.holzDunkel, { breite: 2.2 });
        s.ellipse(38, -1, 9, 6).male(F.holzBlass, { breite: 2.4 }); s.punkt(46, -1, 2.2, STIL.linie); s.punkt(38, -3, 1.4, STIL.linie);
      }
    }
  },
  {
    id: 'schneemann', name: 'Schneemann', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 62, h: 26, hoehe: 20 },
    beschreibung: 'Schneemann aus drei Kugeln mit Möhrennase und Ästen als Armen (für den Winter). Er trägt einen roten Schal.',
    teile: {
      haupt(s) {
        s.zug([[-15, -56], [-36, -70], [-44, -82]]).zug([[-36, -70], [-46, -68]]).zug([[15, -56], [36, -66], [40, -80]]).zug([[36, -66], [47, -66]]).ziehe(F.stamm, 3);
        s.kreis(0, -20, 25).male(SCHNEE, { volumen: 0.26 }); s.kreis(0, -53, 19).male(SCHNEE, { volumen: 0.26 }); s.kreis(0, -82, 15).male(SCHNEE, { volumen: 0.26 });
        for (const y of [-58, -48, -24]) s.punkt(0, y, 2.6, F.schwarz); s.punkt(-5, -86, 2.2, F.schwarz); s.punkt(6, -86, 2.2, F.schwarz); for (let i = 0; i < 4; i++) s.punkt(-5 + i * 3.6, -75 + Math.sin(i * 1.05) * 2, 1.1, F.schwarz);
        s.vieleck([[1, -83], [21, -79], [1, -77]], 1.5).male(F.orange, { breite: 2.2 });
        s.in(9, -68, 0.2, t => { t.rund(-1, 0, 10, 24, 3).male(F.stoffRot, { material: 'stoff', breite: 3 }); t.zug([[1, 20], [1, 24]]).zug([[4, 20], [4, 24]]).zug([[7, 20], [7, 24]]).ritze(STIL.linie, 1.2, 0.6); }); s.rund(-15, -72, 30, 9, 4).male(F.stoffRot, { material: 'stoff', breite: 3 });
      }
    }
  },
  {
    id: 'wegweiser', name: 'Wegweiser', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 30, h: 12, hoehe: 12 },
    beschreibung: 'Holzpfosten mit zwei Pfeil-Schildern ohne Schrift, nur mit Wanderzeichen. Das untere Schild hängt etwas schief.',
    teile: {
      haupt(s) {
        s.rund(-5, -124, 10, 128, 3).male(F.holzDunkel, { material: 'holz' }); s.rund(-7, -129, 14, 8, 3).male(F.holzEdel, { breite: 3.5 });
        s.vieleck([[-26, -118], [30, -118], [46, -106], [30, -94], [-26, -94]], 3).male(F.holzHell, { material: 'holz' }); s.rund(-18, -111, 15, 10, 2).male(F.papier, { breite: 1.8, volumen: 0 }); s.rund(-18, -108, 15, 4, 0).male(F.rot, { linie: false, volumen: 0 }); s.punkt(4, -106, 1.8, F.metallDunkel);
        s.in(0, -72, -0.09, t => { t.vieleck([[26, -12], [-30, -12], [-46, 0], [-30, 12], [26, 12]], 3).male(F.holzBlass, { material: 'holz', saat: 3 }); t.kreis(12, 0, 5.5).male(F.gelb, { breite: 1.8, volumen: 0 }); t.punkt(-4, 0, 1.8, F.metallDunkel); });
      }
    }
  },
  {
    id: 'bushaltestelle', name: 'Bushaltestelle', kategorie: 'aussen', groesse: [3, 1], stufen: 3,
    beschreibung: 'Stufe 1: nur Haltestellenschild und Bank. Stufe 2: hölzernes Wartehäuschen. Stufe 3: Wartehäuschen aus Metall und Glas mit Anzeige. Ab Stufe 2 brennt nachts Licht. An der Bank lehnt ein vergessener Regenschirm.',
    teile: {
      hinten(s, v) {
        const st = v.stufe || 1;
        if (st === 2) { s.rund(-96, -134, 232, 132, 5).male(F.holzBlass, { material: 'holz' }); for (let x = -67; x < 130; x += 29) s.zug([[x, -132], [x, -4]]).ritze(STIL.linie, 1.8, 0.4); }
        if (st === 3) { s.rund(-96, -134, 232, 132, 5).male(F.glas, { material: 'glas' }); for (const x of [-20, 58]) s.rund(x - 3, -134, 6, 132, 0).male(F.metallDunkel, { breite: 2.5 }); s.rund(-96, -22, 232, 8, 2).male(F.metallDunkel, { breite: 2.5 }); s.rund(-88, -122, 40, 56, 4).male(F.metallDunkel, { breite: 3 }); s.rund(-83, -117, 30, 46, 2).male(F.bildschirm, { breite: 2, volumen: 0.06 }); }
        s.rund(-131, -152, 6, 156, 2).male(F.metall, { material: 'metall', breite: 3.5 }); s.rund(-139, -112, 22, 30, 2).male(F.papier, { breite: 2.5 }); for (let i = 0; i < 4; i++) s.zug([[-135, -105 + i * 6], [-121, -105 + i * 6]]).ritze(STIL.linie, 1.2, 0.45);
        s.kreis(-128, -164, 18).male(F.gelb); s.kreis(-128, -164, 11).ritze(F.stoffGruen, 4.5, 1);
        if (st === 3) { for (const dx of [-36, 36]) s.rund(18 + dx - 3, -22, 6, 26, 2).male(F.metallDunkel, { breite: 3 }); s.rund(-40, -60, 116, 6, 3).male(F.metallHell, { breite: 3 }); for (let i = 0; i < 3; i++) s.rund(-36 + i * 38, -36, 32, 14, 5).male(F.stoffBlau, { breite: 3 }); }
        else bankKlein(s, 18, st === 1 ? 104 : 116, st === 1 ? F.holz : F.holzHell);
        s.zug([[84, 2], [70, -58]]).ziehe(F.stoffLila, 5); s.pfad(p => p.arc(65, -62, 5.5, 0.2, Math.PI + 0.6, true)).ritze(STIL.linie, 5, 1); s.pfad(p => p.arc(65, -62, 5.5, 0.2, Math.PI + 0.6, true)).ritze(F.holzBlass, 2.4, 1);
      },
      vorn(s, v) {
        const st = v.stufe || 1, f = st === 3 ? F.metallDunkel : F.holzDunkel;
        if (st < 2) { s.punkt(0, 0, 1, 'rgba(0,0,0,0.01)'); return; }
        for (const x of [-100, 140]) s.rund(x - 5, -146, 10, 150, 3).male(f, st === 3 ? { material: 'metall', breite: 3.5 } : { material: 'holz' });
        if (st === 2) { s.vieleck([[-112, -172], [152, -172], [162, -142], [-122, -142]], 5).male(F.holzEdel, { material: 'holz' }); s.zug([[-116, -151], [156, -151]]).ritze(STIL.linie, 2, 0.45); s.rund(10, -142, 16, 9, [0, 0, 5, 5]).male(F.licht, { breite: 2.5 }); }
        else { s.rund(-118, -170, 276, 26, 12).male(F.metall, { material: 'metall' }); s.rund(-108, -150, 256, 6, 3).male(F.metallDunkel, { breite: 2 }); s.rund(-40, -145, 116, 7, 3).male(F.licht, { breite: 2.2 }); }
      },
      lampe(s, v) { if ((v.stufe || 1) === 3) s.rund(-40, -3, 116, 7, 3).male('#fff', { linie: false, volumen: 0 }); else s.rund(-8, -4, 16, 9, [0, 0, 5, 5]).male('#fff', { linie: false, volumen: 0 }); },
      anzeige(s) { s.rund(-15, -23, 30, 46, 2).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d) {
      const st = d.v.stufe || 1, n = nachts(m);
      if (st === 1) { m.schatten(24, 12, 14, -128, 0); m.schatten(110, 30, 22, 18, 0, true); m.teil('hinten', 0, 0, { tiefe: -0.3 }); return; }
      m.schatten(270, 60, 50, 20, -20, true); m.teil('hinten', 0, 0, { tiefe: -0.8 }); m.teil('vorn');
      if (n > 0.05) { const f = st === 3 ? KUEHL : WARM; m.teil('lampe', st === 3 ? 0 : 18, st === 3 ? -142 : -138, { ebene: EBENE.leucht, ton: f, alpha: 0.75 * n }); m.bild('sys/licht', 18, -120, { sx: st === 3 ? 0.9 : 0.6, ebene: EBENE.leucht, ton: f, alpha: 0.3 * n }); m.licht(18, -60, st === 3 ? 3.6 : 2.6, f, n); if (st === 3) m.teil('anzeige', -68, -94, { ebene: EBENE.leucht, ton: F.bildschirm, alpha: 0.5 * n }); }
    }
  },
  {
    id: 'evangelisationsstand', name: 'Infostand', kategorie: 'aussen', groesse: [2, 1], schatten: { b: 170, h: 26, hoehe: 26 },
    beschreibung: 'Stehtisch mit weißer Decke und aufgefächerten Flyern, daneben ein bunter Aufsteller ohne Schrift. Auf dem Tisch steht eine rote Thermoskanne.',
    teile: {
      haupt(s) {
        s.rund(-86, -3, 56, 7, 3).male(F.metallDunkel, { breite: 3 }); s.rund(-60, -158, 4, 156, 1).male(F.metall, { breite: 2.5 });
        s.rund(-82, -152, 48, 148, 4).male(F.stoffBlau, { material: 'stoff', innen: t => { t.ellipse(-58, -34, 44, 26).male(F.stoffGruen, { linie: false, volumen: 0 }); t.ellipse(-36, -22, 30, 20).male(F.laubHell, { linie: false, volumen: 0 }); t.zug([[-84, -84], [-66, -90], [-50, -82], [-32, -88]], true).ritze(F.papier, 5, 0.9); } }); s.kreis(-58, -122, 13).male(F.gelb, { breite: 2.5 }); s.rund(-84, -157, 52, 8, 3).male(F.metallHell, { breite: 3 });
        s.ellipse(38, 0, 21, 7.5).male(F.metallDunkel); s.rund(34.5, -76, 7, 76, 2).male(F.metallHell, { material: 'metall', breite: 3.5 });
        s.pfad(p => { p.moveTo(-3, -82); p.lineTo(79, -82); p.quadraticCurveTo(74, -62, 70, -52); p.quadraticCurveTo(58, -46, 48, -54); p.quadraticCurveTo(38, -46, 28, -54); p.quadraticCurveTo(16, -46, 6, -52); p.quadraticCurveTo(2, -62, -3, -82); p.closePath(); }, [-3, -82, 79, -48]).male(F.papier, { material: 'stoff' });
        s.ellipse(38, -83, 42, 13).male(F.papier, { breite: 3.5 });
        for (const [x, w, f] of [[8, -0.3, F.rosa], [18, -0.12, F.gelb], [28, 0.06, heller(F.blau, 0.3)]]) s.in(x, -83, w, t => t.rund(-8, -6, 16, 11, 1.5).male(f, { breite: 1.8, volumen: 0.06 }));
        s.rund(52, -113, 13, 28, 4).male(F.stoffRot, { material: 'metall', breite: 3 }); s.rund(53.5, -119, 10, 8, 3).male(F.metallHell, { breite: 2.5 }); s.pfad(p => p.arc(66, -99, 6, -1.3, 1.3)).ritze(STIL.linie, 2.4, 1);
      }
    }
  },
  {
    id: 'parkplatz', name: 'Parkplatz-Markierung', kategorie: 'aussen', groesse: [1, 2], drehbar: true, fuss: 0, ebene: EBENE.boden,
    beschreibung: 'Weiße, leicht ausgeblichene Linien eines Stellplatzes, flach auf dem Boden. Drehbar (d.dreh 1 oder 3 = quer). In der Mitte ein kleiner Ölfleck.',
    teile: {
      haupt(s) { bodenlinie(s, -46, -3, -46, -196, 6, 3); bodenlinie(s, 46, -3, 46, -196, 6, 5); bodenlinie(s, -46, -196, 46, -196, 6, 7); s.klecks(6, -92, 11, 7, { saat: 4 }).male('rgba(47,42,42,0.28)', { linie: false, volumen: 0 }); s.klecks(-3, -80, 4, 3, { saat: 2 }).male('rgba(47,42,42,0.22)', { linie: false, volumen: 0 }); },
      quer(s) { bodenlinie(s, -97, -4, 96, -4, 6, 3); bodenlinie(s, -97, -96, 96, -96, 6, 5); bodenlinie(s, 96, -4, 96, -96, 6, 7); s.klecks(-6, -52, 11, 7, { saat: 4 }).male('rgba(47,42,42,0.28)', { linie: false, volumen: 0 }); s.klecks(6, -42, 4, 3, { saat: 2 }).male('rgba(47,42,42,0.22)', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d) { const r = (d.dreh | 0) % 4; if (r % 2) m.teil('quer', 0, 0, { sx: r === 3 ? -1 : 1, sy: 1, ebene: EBENE.boden }); else m.teil('haupt', 0, r === 2 ? -200 : 0, { sx: 1, sy: r === 2 ? -1 : 1, ebene: EBENE.boden }); }
  },
  {
    id: 'strassenmarkierung', name: 'Mittelstreifen', kategorie: 'aussen', groesse: [1, 1], varianten: { art: ['quer', 'laengs', 'zebra'] }, fuss: 0, ebene: EBENE.boden,
    beschreibung: 'Straßenmarkierung flach auf dem Boden: Mittelstreifen quer oder längs, oder ein Stück Zebrastreifen. Die Farbe ist stellenweise abgefahren.',
    teile: {
      quer(s) { bodenlinie(s, -31, -50, 31, -50, 9, 3); },
      laengs(s) { bodenlinie(s, 0, -19, 0, -81, 9, 5); },
      zebra(s) { for (let i = 0; i < 4; i++) bodenlinie(s, -44, -12 - i * 25, 44, -12 - i * 25, 13, 7 + i); }
    },
    aufbau(m, d) { m.teil(d.v.art || 'quer', 0, 0, { ebene: EBENE.boden }); }
  },
  {
    id: 'gully', name: 'Gullydeckel', kategorie: 'aussen', groesse: [1, 1], fuss: 0, ebene: EBENE.boden,
    beschreibung: 'Runder Gullydeckel aus Eisen, flach im Boden. Im Gitter klemmt ein Herbstblatt.',
    teile: {
      haupt(s) {
        s.kreis(0, -50, 27).male(mische(F.metallDunkel, F.stoffGrau, 0.3), { breite: 3, volumen: 0.1 }); s.kreis(0, -50, 21).male(F.metallDunkel, { breite: 2, volumen: 0.08, innen: t => { for (let i = -3; i <= 3; i++) t.rund(i * 7 - 2, -72, 4, 44, 2).male(F.schwarz, { linie: false, volumen: 0 }); t.rund(-24, -52.5, 48, 5, 0).male(F.metallDunkel, { linie: false, volumen: 0 }); } });
        s.ellipse(8, -43, 8, 4, -0.6).male(F.orange, { breite: 2 }); s.zug([[2, -39], [14, -47]]).ritze(STIL.linie, 1, 0.5);
      }
    }
  },

  // ======================================================================= Fahrzeuge
  {
    id: 'auto', name: 'Auto', kategorie: 'fahrzeuge', groesse: [2, 1], varianten: { farbe: ['rot', 'blau', 'weiss', 'gruen', 'gelb', 'grau'], sicht: ['seite', 'vorn', 'hinten'] }, zustand: { licht: false, faehrt: false },
    beschreibung: 'Rundliches Auto von der Seite (d.spiegel dreht die Fahrtrichtung); v.sicht vorn/hinten zeigt es senkrecht fahrend (dann 1 × 2 Kästchen). Fährt es, wippt die Karosserie, die Räder drehen sich und es staubt; Scheinwerfer leuchten bei d.z.licht und nachts beim Fahren. Auf der Antenne steckt ein rotes Bällchen.',
    teile: {
      haupt(s, v) { autoSeite(s, LACK[v.farbe || 'rot']); },
      rad(s) { radMitMuttern(s, 15); },
      vorn(s, v) { autoVorn(s, LACK[v.farbe || 'rot']); },
      hinten(s, v) { autoHinten(s, LACK[v.farbe || 'rot']); },
      schein(s) { s.ellipse(0, 0, 7, 8).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      const si = d.v.sicht || 'seite', f = d.z.faehrt, wip = f ? Math.sin(t * 11 + d.saat) * 1.1 : 0, an = d.z.licht || (f && m.nacht > 0.5);
      if (si === 'seite') {
        m.schatten(192, 40, 20, 0, 0, true); m.teil('haupt', 0, wip); for (const x of [-58, 58]) m.teil('rad', x, -14, { dreh: f ? t * 9 : 0 }); if (f) m.partikel('staub', -104, -6, 5);
        if (an) fahrlicht(m, [[90, -40 + wip]], [[-95, -40 + wip]], 175, -16);
      } else {
        const v = si === 'vorn'; m.schatten(98, 190, 20, 0, -92, true); m.teil(si, 0, wip * 0.7); if (f) m.partikel('staub', 0, v ? -186 : 2, 5);
        if (an) { if (v) fahrlicht(m, [[-33, -31], [33, -31]], [], 0, 70); else fahrlicht(m, [], [[-35, -38], [35, -38]], 0, -250); }
      }
    }
  },
  {
    id: 'radfahrer', name: 'Radfahrer', kategorie: 'fahrzeuge', groesse: [1, 1], varianten: { farbe: ['rot', 'blau', 'weiss', 'gruen', 'gelb', 'grau'], sicht: ['seite', 'vorn', 'hinten'] }, zustand: { faehrt: false },
    beschreibung: 'Radfahrer mit Helm von der Seite (d.spiegel dreht die Fahrtrichtung) oder von vorn/hinten (v.sicht). Fährt er, treten die Beine und die Räder drehen sich; nachts brennt vorn ein kleines Licht. Hemd, Haut und Helm wechseln mit der Saat.',
    bereite(d) { const z = zufall(d.saat); if (d.v.hemd === undefined) d.v.hemd = Math.floor(z() * HEMD.length); if (d.v.haut === undefined) d.v.haut = Math.floor(z() * HAUT_RAD.length); if (d.v.helm === undefined) d.v.helm = z.wahl(['#e9636a', '#f2c14e', '#fffaf0', '#5a8fc4', '#3d4552']); },
    teile: RAD_TEILE,
    aufbau(m, d, t) {
      const si = d.v.sicht || 'seite', f = d.z.faehrt, k = f ? Math.floor(t * 9 + d.saat) % 6 : 0, wip = f ? Math.sin(t * 18 + d.saat) * 0.6 : 0, g = 1.4;   // g: so groß wie die Fußgänger-Figuren
      if (si === 'seite') { m.schatten(86 * g, 20 * g, 30, 0, 0); for (const x of [-30, 30]) m.teil('speichen', x * g, -17 * g, { dreh: f ? t * 10 : 0, sx: g }); m.teil('seite' + k, 0, wip, { tiefe: 0.01, sx: g }); if (m.nacht > 0.5) { m.teil('schein', 30 * g, -46 * g, { sx: 0.45, ebene: EBENE.leucht, ton: F.licht, alpha: 0.9 }); m.licht(70, -8, 1.1, F.licht, 0.7); } }
      else { m.schatten(40 * g, 60 * g, 30, 0, -20 * g); m.teil(si + k, 0, wip, { sx: g }); if (m.nacht > 0.5) { if (si === 'vorn') { m.teil('schein', 0, -36 * g, { sx: 0.45, ebene: EBENE.leucht, ton: F.licht, alpha: 0.9 }); m.licht(0, 40, 1.1, F.licht, 0.7); } else m.teil('schein', 0, -28 * g, { sx: 0.35, ebene: EBENE.leucht, ton: F.rot, alpha: 0.8 }); } }
    }
  },
  {
    id: 'kleinbus', name: 'Gemeindebus', kategorie: 'fahrzeuge', groesse: [3, 1], varianten: { farbe: ['weiss', 'blau', 'rot', 'gruen', 'gelb', 'grau'] }, zustand: { licht: false, faehrt: false }, schatten: { b: 286, h: 44, hoehe: 26, eckig: true },
    beschreibung: 'Kleinbus der Gemeinde von der Seite (d.spiegel dreht die Fahrtrichtung). Wippt, staubt und leuchtet wie das Auto. Am Heck klebt ein kleiner Fisch-Aufkleber.',
    teile: {
      haupt(s, v) {
        const f = LACK[v.farbe || 'weiss'], band = (v.farbe || 'weiss') === 'blau' ? F.papier : F.stoffBlau;
        s.vieleck([[-140, -16], [-142, -112], [-130, -124], [66, -124], [98, -114], [126, -72], [141, -62], [142, -16]], 10).male(f, { innen: t => { t.rund(-150, -64, 300, 9, 0).male(band, { linie: false, volumen: 0 }); t.rund(-150, -28, 300, 20, 0).male(dunkler(f, 0.12), { linie: false, volumen: 0 }); } });
        s.rund(-126, -121, 190, 5, 2).male(heller(f, 0.35), { linie: false, volumen: 0 });
        for (const x of [-128, -78, -28]) s.rund(x, -110, 43, 36, 6).male(F.glas, { breite: 2.5, material: 'glas' }); s.vieleck([[26, -110], [84, -110], [108, -74], [26, -74]], 5).male(F.glas, { breite: 2.5, material: 'glas' });
        s.zug([[-33, -114], [-33, -22]]).zug([[20, -114], [20, -22]]).zug([[112, -70], [110, -22]]).ritze(STIL.linie, 1.8, 0.45); s.rund(-22, -56, 12, 4, 2).male(F.metallHell, { breite: 1.5 }); s.rund(32, -66, 12, 4, 2).male(F.metallHell, { breite: 1.5 }); s.rund(108, -82, 8, 8, 2).male(f, { breite: 2.2 });
        for (const x of [-90, 86]) s.pfad(p => { p.moveTo(x - 21, -15); p.arc(x, -15, 21, Math.PI, 0); p.closePath(); }, [x - 21, -36, x + 21, -15]).male(dunkler(f, 0.5), { breite: 2, volumen: 0 });
        s.rund(-145, -26, 16, 9, 3).male(F.metallHell, { breite: 2.5 }); s.rund(130, -26, 16, 9, 3).male(F.metallHell, { breite: 2.5 }); s.ellipse(137, -50, 4.5, 6.5).male(F.licht, { breite: 2.2 }); s.rund(-144, -58, 5, 12, 2).male(F.stoffRot, { breite: 2 });
        s.pfad(p => { p.moveTo(-132, -41); p.quadraticCurveTo(-120, -56, -106, -45); p.moveTo(-132, -49); p.quadraticCurveTo(-120, -34, -106, -45); }, [-132, -52, -106, -38]).ritze(band === F.papier ? F.papier : F.stoffBlau, 2, 1);
      },
      rad(s) { radMitMuttern(s, 16); },
      schein(s) { s.ellipse(0, 0, 7, 8).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { const f = d.z.faehrt, wip = f ? Math.sin(t * 10 + d.saat) * 1.1 : 0; m.teil('haupt', 0, wip); for (const x of [-90, 86]) m.teil('rad', x, -15, { dreh: f ? t * 8 : 0 }); if (f) m.partikel('staub', -150, -6, 5); if (d.z.licht || (f && m.nacht > 0.5)) fahrlicht(m, [[137, -50 + wip]], [[-143, -52 + wip]], 222, -16); }
  },
  {
    id: 'bus', name: 'Linienbus', kategorie: 'fahrzeuge', groesse: [4, 1], zustand: { licht: false, faehrt: false, tuer: false }, schatten: { b: 396, h: 48, hoehe: 30, eckig: true }, feld: [-240, -200, 240, 40],
    beschreibung: 'Gelber Linienbus von der Seite mit leerer Zielanzeige. Die Falttür geht auf (d.z.tuer), beim Fahren wippt und staubt er, mit Licht leuchten Scheinwerfer und Innenraum. Am Fahrerfenster steht ein Blümchen.',
    teile: {
      haupt(s) {
        s.rund(-196, -142, 392, 128, [14, 26, 8, 8]).male(F.gelb, { innen: t => { t.rund(-200, -146, 400, 14, 0).male(F.papier, { linie: false, volumen: 0 }); t.rund(-200, -62, 400, 9, 0).male(F.stoffRot, { linie: false, volumen: 0 }); t.rund(-200, -30, 400, 20, 0).male(dunkler(F.gelb, 0.14), { linie: false, volumen: 0 }); } });
        for (let i = 0; i < 5; i++) s.rund(-184 + i * 52, -124, 46, 46, 5).male(F.glas, { breite: 2.5, material: 'glas' });
        s.vieleck([[136, -124], [172, -124], [189, -80], [136, -80]], 5).male(F.glas, { breite: 2.5, material: 'glas' });
        s.rund(141, -90, 9, 8, 2).male(F.ton, { breite: 1.6 }); s.zug([[145, -90], [145, -98]]).ritze(F.laubDunkel, 1.8, 1); s.kreis(145, -101, 4).male(F.rosa, { breite: 1.6 }); s.punkt(145, -101, 1.4, F.gelb);
        s.rund(80, -128, 50, 108, 4).male(SCHWARZ, { breite: 3, volumen: 0 }); s.rund(84, -30, 42, 8, 2).male(F.metall, { breite: 2 });
        s.rund(78, -141, 54, 11, 3).male(F.metallDunkel, { breite: 2.5 }); s.rund(82, -138.5, 46, 6, 2).male(F.bildschirm, { linie: false, volumen: 0 });
        for (const x of [-120, 118]) s.pfad(p => { p.moveTo(x - 23, -14); p.arc(x, -14, 23, Math.PI, 0); p.closePath(); }, [x - 23, -37, x + 23, -14]).male(dunkler(F.gelb, 0.55), { breite: 2, volumen: 0 });
        s.rund(-200, -26, 14, 10, 3).male(F.metallHell, { breite: 2.5 }); s.rund(186, -26, 14, 10, 3).male(F.metallHell, { breite: 2.5 }); s.ellipse(191, -48, 4.5, 7).male(F.licht, { breite: 2.2 }); s.rund(-198, -60, 5, 14, 2).male(F.stoffRot, { breite: 2 });
      },
      tuer(s) { s.rund(0, 0, 25, 104, 3).male(F.gelb, { breite: 2.5 }); s.rund(4, 6, 17, 64, 3).male(F.glas, { breite: 2, material: 'glas' }); s.rund(19, 74, 3, 16, 1).male(F.metallDunkel, { linie: false, volumen: 0 }); },
      rad(s) { radMitMuttern(s, 17); },
      innen(s) { for (let i = 0; i < 5; i++) s.rund(-184 + i * 52, -124, 46, 46, 5); s.vieleck([[136, -124], [172, -124], [189, -80], [136, -80]], 5).male('#fff', { linie: false, volumen: 0 }); },
      schein(s) { s.ellipse(0, 0, 7, 8).male('#fff', { linie: false, volumen: 0 }); }
    },
    schritt(d, dt) { d._tuer = naehern(d._tuer ?? 0, d.z.tuer ? 1 : 0, 5, dt); },
    aufbau(m, d, t) {
      const f = d.z.faehrt, wip = f ? Math.sin(t * 9 + d.saat) * 1 : 0, o = d._tuer ?? (d.z.tuer ? 1 : 0), sx = 1 - 0.78 * o, an = d.z.licht || (f && m.nacht > 0.5);
      m.teil('haupt', 0, wip); m.teil('tuer', 80, -128 + wip, { sx, sy: 1 }); m.teil('tuer', 130, -128 + wip, { sx: -sx, sy: 1 });
      for (const x of [-120, 118]) m.teil('rad', x, -14, { dreh: f ? t * 7 : 0 }); if (f) m.partikel('staub', -204, -6, 6);
      if (an) { m.teil('innen', 0, wip, { ebene: EBENE.leucht, ton: WARM, alpha: 0.06 + 0.28 * m.nacht }); fahrlicht(m, [[191, -48 + wip]], [[-197, -53 + wip]], 276, -16); m.licht(0, -40, 2.4, WARM, 0.45); }
    }
  },
  {
    id: 'roller', name: 'Roller', kategorie: 'fahrzeuge', groesse: [1, 1], schatten: { b: 78, h: 18, hoehe: 12 },
    beschreibung: 'Mintgrüner Motorroller auf dem Ständer. Auf dem Sitz liegt ein roter Helm.',
    teile: {
      haupt(s) {
        const c = F.bildschirm;
        s.zug([[-6, -14], [-12, 3]]).ziehe(F.metallDunkel, 2.6); rad(s, -25, -11, 11); rad(s, 27, -11, 11);
        s.zug([[25, -56], [20, -72]]).ziehe(F.metallDunkel, 3.2); s.zug([[21, -74], [15, -84]]).ritze(STIL.linie, 2, 1); s.kreis(14, -86, 4.5).male(F.metallHell, { breite: 2 });
        s.vieleck([[-40, -20], [-38, -42], [-10, -46], [2, -30], [2, -16], [-32, -15]], 7).male(c); s.rund(-2, -22, 24, 7, 3).male(dunkler(c, 0.25), { breite: 3 });
        s.vieleck([[13, -17], [19, -60], [29, -60], [32, -17]], 5).male(c); s.pfad(p => { p.moveTo(14, -18); p.quadraticCurveTo(27, -34, 41, -16); p.closePath(); }, [14, -30, 41, -16]).male(c, { breite: 3 });
        s.rund(-38, -52, 32, 9, 4).male(F.holzDunkel, { breite: 3 }); s.rund(-43, -38, 5, 7, 2).male(F.stoffRot, { breite: 1.8 }); s.kreis(29, -63, 5.5).male(F.licht, { breite: 2.4 }); s.zug([[12, -73], [28, -73]]).ziehe(F.gummi, 3.4, { linie: false });
        s.pfad(p => { p.moveTo(-33, -52); p.arc(-22, -52, 11, Math.PI, 0); p.closePath(); }, [-33, -63, -11, -52]).male(F.rot, { breite: 2.6 }); s.rund(-20, -58, 10, 5, 2).male(F.metallDunkel, { linie: false, volumen: 0 });
      }
    }
  },
  {
    id: 'kinderwagen', name: 'Kinderwagen', kategorie: 'fahrzeuge', groesse: [1, 1], schatten: { b: 70, h: 22, hoehe: 14 },
    beschreibung: 'Blauer Kinderwagen mit Verdeck. Über den Rand hängt eine gelbe Schmusedecke.',
    teile: {
      haupt(s) {
        const c = F.stoffBlau;
        s.zug([[-20, -10], [14, -40]]).zug([[22, -10], [-16, -40]]).ziehe(F.metallHell, 2.6); s.zug([[26, -56], [42, -80], [50, -79]], true).ziehe(F.metallDunkel, 3);
        for (const x of [-20, 22]) { s.kreis(x, -10, 9).ziehe(F.gummi, 3.4, { linie: false }); s.kreis(x, -10, 3).male(F.metallHell, { breite: 1.8 }); }
        s.pfad(p => { p.moveTo(-28, -62); p.arc(-2, -62, 26, Math.PI, Math.PI * 1.5); p.lineTo(-2, -62); p.closePath(); }, [-28, -88, -2, -62]).male(dunkler(c, 0.18), { material: 'stoff' }); s.zug([[-2, -62], [-20, -80]]).zug([[-2, -62], [-10, -86]]).ritze(STIL.linie, 1.6, 0.45);
        s.vieleck([[-29, -63], [31, -63], [25, -36], [-22, -36]], 8).male(c, { material: 'stoff' });
        s.rund(6, -68, 22, 17, [3, 3, 8, 8]).male(F.gelb, { breite: 2.5 }); s.punkt(12, -60, 1.8, F.papier); s.punkt(20, -62, 1.8, F.papier); s.punkt(16, -55, 1.8, F.papier);
      }
    }
  },
  {
    id: 'einkaufswagen', name: 'Einkaufswagen', kategorie: 'fahrzeuge', groesse: [1, 1], schatten: { b: 66, h: 22, hoehe: 12, eckig: true },
    beschreibung: 'Einkaufswagen aus Drahtgitter mit rotem Griff. Oben schaut eine Lauchstange heraus.',
    teile: {
      haupt(s) {
        s.zug([[4, -40], [16, -80]]).ziehe(F.papier, 4.5); s.zug([[14, -72], [22, -90]]).zug([[15, -74], [12, -92]]).ziehe(F.laub, 4);
        s.zug([[-30, -64], [-22, -15], [24, -15]]).ziehe(F.metall, 3); for (const x of [-18, 21]) s.kreis(x, -5, 5).male(F.gummi, { breite: 2.5 });
        s.vieleck([[-26, -60], [35, -60], [27, -27], [-20, -27]], 3).male(F.metallHell, { breite: 3, innen: t => { for (let i = 0; i < 8; i++) t.zug([[-22 + i * 8, -62], [-18 + i * 6.6, -25]]).ritze(F.metallDunkel, 1.5, 0.6); for (const y of [-49, -38]) t.zug([[-30, y], [38, y]]).ritze(F.metallDunkel, 1.5, 0.6); } });
        s.rund(-40, -68, 14, 7, 3).male(F.rot, { breite: 2.5 });
      }
    }
  },

  // ======================================================================= Tiere
  {
    id: 'katze', name: 'Katze', kategorie: 'tiere', groesse: [1, 1], varianten: { fell: ['getigert', 'schwarz', 'rot'] }, zustand: { schlaeft: false }, schatten: { b: 44, h: 16, hoehe: 4 }, fuss: 0.4,
    beschreibung: 'Katze in drei Fellfarben. Wach sitzt sie, putzt sich zwischendurch die Pfote und bewegt den Schwanz; schläft sie (d.z.schlaeft), liegt sie eingerollt und atmet. An einer Pfote trägt sie ein weißes Söckchen.',
    bereite(d) { if (d.v.fell === undefined) d.v.fell = ['getigert', 'schwarz', 'rot'][d.saat % 3]; },
    teile: {
      schwanz(s, v) { s.zug([[0, 0], [-13, 3], [-23, -6], [-21, -19]], true).ziehe(FELL[v.fell || 'getigert'], 6); },
      koerper(s, v) {
        const f = FELL[v.fell || 'getigert'];
        s.ellipse(-2, -17, 15, 17).rund(2, -13, 8, 17, 3.5).rund(11, -13, 8, 17, 3.5).male(f); s.ellipse(8, -22, 6, 9).male(heller(f, 0.45), { linie: false, volumen: 0 }); s.zug([[10.5, -12], [10.5, 2]]).ritze(STIL.linie, 1.6, 0.5);
        s.rund(11.5, -2, 7, 6, 3).male(F.papier, { linie: false, volumen: 0 });
        if ((v.fell || 'getigert') === 'getigert') s.zug([[-15, -22], [-8, -19]]).zug([[-16, -15], [-9, -13]]).zug([[-13, -29], [-7, -25]]).ritze(STIL.linie, 2, 0.5);
      },
      kopf(s, v) {
        const f = FELL[v.fell || 'getigert'];
        s.vieleck([[-12, -3], [-10, -18], [0, -9]], 2).vieleck([[12, -3], [10, -18], [0, -9]], 2).kreis(0, 0, 12).male(f); s.vieleck([[-9, -8], [-8.5, -13], [-5, -9]], 1).vieleck([[9, -8], [8.5, -13], [5, -9]], 1).male(F.rosa, { linie: false, volumen: 0 });
        s.ellipse(0, 4, 6, 4.5).male(heller(f, 0.5), { linie: false, volumen: 0 }); s.punkt(-4.5, -1, 1.9, v.fell === 'schwarz' ? F.gelb : STIL.linie); s.punkt(5, -1, 1.9, v.fell === 'schwarz' ? F.gelb : STIL.linie); s.punkt(0.3, 3, 1.5, F.rosa);
        s.zug([[-6, 4], [-17, 2]]).zug([[-6, 6], [-16, 8]]).zug([[7, 4], [18, 2]]).zug([[7, 6], [17, 8]]).ritze(F.papier, 1, 0.8);
        if ((v.fell || 'getigert') === 'getigert') s.zug([[-3, -11], [-3, -6]]).zug([[0, -12], [0, -6]]).zug([[3, -11], [3, -6]]).ritze(STIL.linie, 1.6, 0.5);
      },
      pfote(s, v) { const f = FELL[v.fell || 'getigert']; s.kapsel(0, 0, 5, -15, 7.5).male(f, { breite: 3 }); s.kreis(5, -15, 3.4).male(F.papier, { linie: false, volumen: 0 }); },
      liegt(s, v) {
        const f = FELL[v.fell || 'getigert'];
        s.ellipse(2, -12, 25, 13).male(f); if ((v.fell || 'getigert') === 'getigert') s.zug([[2, -24], [4, -17]]).zug([[10, -23], [12, -16]]).zug([[18, -20], [19, -14]]).ritze(STIL.linie, 2, 0.5);
        s.vieleck([[-24, -12], [-23, -25], [-14, -18]], 2).vieleck([[-4, -13], [-6, -26], [-13, -18]], 2).kreis(-14, -9, 11).male(f); s.ellipse(-14, -5, 5.5, 4).male(heller(f, 0.5), { linie: false, volumen: 0 });
        s.pfad(p => { p.arc(-18.5, -10, 2.6, 0.2, Math.PI - 0.2); p.moveTo(-6.8, -10); p.arc(-9.5, -10, 2.6, 0.2, Math.PI - 0.2); }, [-21, -10, -7, -7]).ritze(v.fell === 'schwarz' ? F.papier : STIL.linie, 1.5, 0.9); s.punkt(-14, -6, 1.4, F.rosa);
      },
      schwanzL(s, v) { const f = FELL[v.fell || 'getigert']; s.zug([[0, 0], [-8, 9], [-26, 10], [-36, 5]], true).ziehe(f, 6); s.kreis(-36, 5, 3.2).male(F.papier, { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      if (d.z.schlaeft) { const a = Math.sin(t * 1.5 + d.saat) * 0.04; m.teil('liegt', 0, 0, { sx: 1 - a * 0.4, sy: 1 + a }); m.teil('schwanzL', 24, -8, { dreh: Math.pow(Math.max(0, Math.sin(t * 0.6 + d.saat)), 6) * 0.25 }); m.partikel('zzz', -12, -30, 0.3, { skala: 0.7 }); return; }
      const u = (t * 0.5 + d.saat * 0.37) % 5, putzt = u < 2.2, k = putzt ? Math.sin(u * 10) : 0;
      m.teil('schwanz', -13, -5, { dreh: Math.sin(t * 1.6 + d.saat) * 0.25 + Math.sin(t * 3.7 + d.saat) * 0.1 }); m.teil('koerper');
      if (putzt) m.teil('pfote', 11, -24, { dreh: -0.15 + k * 0.22 });
      m.teil('kopf', 7, -41 + (putzt ? 4 + k * 1.2 : 0), { dreh: putzt ? 0.32 + k * 0.07 : Math.sin(t * 0.6 + d.saat) * 0.06 });
    }
  },
  {
    id: 'hund', name: 'Hund', kategorie: 'tiere', groesse: [1, 1], varianten: { fell: ['braun', 'weiss', 'schwarz'] }, zustand: { laeuft: false }, schatten: { b: 60, h: 18, hoehe: 6 }, fuss: 0.4,
    beschreibung: 'Kleiner Hund in drei Fellfarben. Er steht und wedelt mit dem Schwanz oder läuft (d.z.laeuft) mit schwingenden Beinen. Am roten Halsband baumelt eine goldene Marke.',
    bereite(d) { if (d.v.fell === undefined) d.v.fell = ['braun', 'weiss', 'schwarz'][d.saat % 3]; },
    teile: {
      bein(s, v) { const f = HUNDEFELL[v.fell || 'braun']; s.rund(-4.5, -2, 9, 23, 4).male(f, { breite: 3 }); s.rund(-4.5, 16, 11, 6, 3).male(heller(f, 0.3), { breite: 2.5 }); },
      schwanz(s, v) { s.kapsel(0, 0, -9, -15, 6).male(HUNDEFELL[v.fell || 'braun'], { breite: 3 }); },
      koerper(s, v) {
        const f = HUNDEFELL[v.fell || 'braun'];
        s.rund(-25, -44, 50, 23, 11).vieleck([[10, -40], [18, -56], [30, -52], [25, -30]], 5).male(f); s.ellipse(2, -24, 16, 4).male(heller(f, 0.3), { linie: false, volumen: 0 });
        s.in(21, -46, 0.45, t => t.rund(-8, -3, 16, 6, 2.5).male(F.stoffRot, { breite: 2.2 })); s.kreis(20, -38, 3).male(F.gold, { breite: 1.6 });
      },
      kopf(s, v) {
        const f = HUNDEFELL[v.fell || 'braun'];
        s.kreis(0, 0, 11.5).rund(3, -2, 17, 11, 5.5).male(f); s.ellipse(-6, 3, 5.5, 11, 0.35).male(dunkler(f, v.fell === 'schwarz' ? -0.25 : 0.35), { breite: 2.6 });
        s.punkt(19, 0.5, 2.6, STIL.linie); s.punkt(4, -3.5, 1.9, v.fell === 'schwarz' ? F.papier : STIL.linie); s.zug([[9, 7], [15, 8], [19, 5]], true).ritze(STIL.linie, 1.5, 0.7);
      }
    },
    aufbau(m, d, t) {
      const l = d.z.laeuft, ph = t * 11 + d.saat, hop = l ? Math.abs(Math.sin(ph)) * 2.4 : 0, sw = k => l ? Math.sin(ph + k) * 0.55 : 0, fern = '#d2cbc4';
      m.teil('bein', -12, -24, { dreh: sw(3.1), ton: fern }); m.teil('bein', 17, -24, { dreh: sw(0), ton: fern });
      m.teil('schwanz', -23, -40 - hop, { dreh: l ? 0.25 + Math.sin(ph) * 0.2 : Math.sin(t * 14 + d.saat) * 0.5 }); m.teil('koerper', 0, -hop);
      m.teil('bein', -19, -24, { dreh: sw(0) }); m.teil('bein', 10, -24, { dreh: sw(3.1) });
      m.teil('kopf', 25, -52 - hop + (l ? 0 : Math.sin(t * 2 + d.saat) * 0.8), { dreh: l ? Math.sin(ph * 0.5) * 0.05 : -0.06 });
    }
  },
  {
    id: 'taube', name: 'Taube', kategorie: 'tiere', groesse: [1, 1], schatten: { b: 30, h: 11, hoehe: 4 }, fuss: 0.5,
    beschreibung: 'Dicke graue Stadttaube. Sie nickt beim Trippeln mit dem Kopf und pickt zwischendurch am Boden. Am Hals schimmert es grün.',
    teile: {
      koerper(s) {
        const g = mische(F.stoffGrau, F.metallHell, 0.4);
        s.zug([[-3, -1], [-3, 5], [1, 6]]).zug([[5, -1], [5, 5], [9, 6]]).ritze(F.rot, 2.2, 1); s.vieleck([[-11, -14], [-28, -17], [-25, -6]], 2.5).male(dunkler(g, 0.3), { breite: 2.6 });
        s.ellipse(0, -13, 17, 12).ellipse(11, -21, 7.5, 9, 0.3).male(g, { breite: 3 }); s.ellipse(12, -22, 5, 5.5, 0.3).male(mische(F.stoffGruen, F.stoffLila, 0.35), { linie: false, volumen: 0 });
        s.ellipse(-4, -14, 11, 7, 0.2).male(dunkler(g, 0.14), { breite: 2.2 }); s.zug([[-10, -11], [-2, -9]]).zug([[-12, -15], [-3, -13]]).ritze(STIL.linie, 2, 0.55);
      },
      kopf(s) { const g = mische(F.stoffGrau, F.metallHell, 0.4); s.vieleck([[5, -1], [13, 1.5], [5, 3.5]], 1).male(F.metallDunkel, { breite: 2 }); s.kreis(0, 0, 7.5).male(g, { breite: 3 }); s.punkt(6, -0.5, 1.5, F.papier); s.punkt(2, -1.5, 2, F.orange); s.punkt(2, -1.5, 1, STIL.linie); }
    },
    aufbau(m, d, t) { const u = (t * 0.55 + d.saat * 0.37) % 5, pick = u < 1.2 ? Math.abs(Math.sin(u * 7.9)) : 0, nick = u >= 1.2 ? Math.max(0, Math.sin(t * 6 + d.saat)) * 3 : 0; m.teil('koerper', 0, 0, { dreh: pick * 0.22 }); m.teil('kopf', 14 + pick * 5 + nick, -30 + pick * 15); }
  },
  {
    id: 'ente', name: 'Ente', kategorie: 'tiere', groesse: [1, 1], schatten: { b: 40, h: 14, hoehe: 4 }, fuss: 0.5,
    beschreibung: 'Weiße Ente, die auf der Stelle watschelt: Sie schaukelt hin und her und hebt abwechselnd die Füße. Am Schwanz kringelt sich eine Feder.',
    teile: {
      fuss(s) { s.zug([[0, -6], [0, 2]]).ritze(STIL.linie, 4.6, 1); s.zug([[0, -6], [0, 2]]).ritze(F.orange, 2.2, 1); s.vieleck([[-3, 1], [9, 1], [10, 5], [-3, 5]], 2).male(F.orange, { breite: 2.2 }); },
      koerper(s) {
        s.pfad(p => { p.moveTo(-22, -27); p.quadraticCurveTo(-31, -34, -25, -39); }, [-31, -39, -22, -27]).ritze(STIL.linie, 2.4, 1);
        s.vieleck([[-14, -24], [-28, -31], [-22, -16]], 3).ellipse(0, -18, 20, 13).rund(7, -42, 11, 26, 5.5).male(F.papier, { volumen: 0.2 }); s.pfad(p => { p.moveTo(-12, -20); p.quadraticCurveTo(-2, -8, 10, -16); }, [-12, -20, 10, -10]).ritze(STIL.linie, 2, 0.5);
      },
      kopf(s) { s.rund(5, -1, 15, 7, 3.5).male(F.orange, { breite: 2.4 }); s.kreis(0, 0, 9.5).male(F.papier, { volumen: 0.2, breite: 3.5 }); s.punkt(3, -2.5, 1.9, STIL.linie); }
    },
    aufbau(m, d, t) { const ph = t * 5.5 + d.saat, w = Math.sin(ph); m.teil('fuss', -5, -4 - Math.max(0, w) * 3.5); m.teil('fuss', 5, -4 - Math.max(0, -w) * 3.5); m.teil('koerper', 0, -Math.abs(w) * 1.5, { dreh: w * 0.09 }); m.teil('kopf', 13 + w * 2.5, -43 - Math.abs(w) * 1.5, { dreh: w * 0.06 }); }
  },
  {
    id: 'eichhoernchen', name: 'Eichhörnchen', kategorie: 'tiere', groesse: [1, 1], schatten: { b: 36, h: 14, hoehe: 4 }, fuss: 0.5,
    beschreibung: 'Rotbraunes Eichhörnchen, das aufrecht sitzt und knabbert; der buschige Schwanz zuckt ab und zu. In den Pfoten hält es eine Haselnuss.',
    teile: {
      schwanz(s) { const f = EICH; s.bausch([[-5, -9, 10], [-13, -23, 11.5], [-10, -38, 10.5], [-1, -46, 8]]).male(f, { breite: 3.5 }); s.bausch([[-9, -22, 5.5], [-8, -35, 5]]).male(heller(f, 0.3), { linie: false, volumen: 0 }); },
      koerper(s) { s.ellipse(1, -16, 11, 15).ellipse(-3, -8, 11, 9).male(EICH, { breite: 3.5 }); s.ellipse(6, -16, 5, 10).male(F.creme, { linie: false, volumen: 0 }); s.rund(2, -3, 14, 6, 3).male(EICH, { breite: 2.5 }); },
      kopf(s) { s.vieleck([[-6, -6], [-7, -18], [-1, -9]], 1.5).vieleck([[3, -8], [5, -19], [8, -7]], 1.5).ellipse(1, 0, 10, 9).male(EICH, { breite: 3.5 }); s.ellipse(6, 3, 5, 4).male(F.creme, { linie: false, volumen: 0 }); s.punkt(3, -2, 2.2, STIL.linie); s.punkt(3.6, -2.6, 0.8, F.papier); s.punkt(11, 1, 1.4, STIL.linie); },
      nuss(s) { s.kapsel(-6, 4, 2, 0, 5.5).male(EICH, { breite: 2.5 }); s.ellipse(4, -2, 4.5, 5).male(F.holzHell, { breite: 2.2 }); s.pfad(p => { p.moveTo(-0.5, -3); p.quadraticCurveTo(4, -9, 8.5, -3); p.closePath(); }, [0, -7, 8, -3]).male(F.holzDunkel, { breite: 1.6, volumen: 0 }); }
    },
    aufbau(m, d, t) { const u = (t * 0.6 + d.saat * 0.41) % 4, knab = u < 2.6 ? Math.sin(t * 19) : 0, zuck = Math.pow(Math.max(0, Math.sin(t * 2.1 + d.saat)), 10) * 0.3; m.teil('schwanz', -10, -3, { dreh: -zuck + Math.sin(t * 1.1 + d.saat) * 0.03 }); m.teil('koerper'); m.teil('kopf', 5, -35 + knab * 0.7, { dreh: u < 2.6 ? 0.08 : -0.12 }); m.teil('nuss', 11, -24 + knab * 0.5); }
  },
  {
    id: 'schmetterling', name: 'Schmetterling', kategorie: 'tiere', groesse: [1, 1], varianten: { farbe: ['gelb', 'blau', 'orange', 'weiss'] }, fuss: 0.5,
    beschreibung: 'Kleiner Schmetterling, der in Schleifen über dem Standpunkt flattert (v.farbe). Auf jedem Flügel sitzt ein Tupfen.',
    bereite(d) { if (d.v.farbe === undefined) d.v.farbe = ['gelb', 'blau', 'orange', 'weiss'][d.saat % 4]; },
    teile: {
      fluegel(s, v) { const f = { gelb: F.gelb, blau: F.blau, orange: F.orange, weiss: F.papier }[v.farbe || 'gelb']; s.ellipse(7, 5, 7, 6, 0.5).male(dunkler(f, 0.12), { breite: 2.2 }); s.ellipse(9, -5, 10.5, 8, -0.4).male(f, { breite: 2.2 }); s.punkt(11, -6, 2.4, (v.farbe || 'gelb') === 'weiss' ? F.metallDunkel : F.papier); },
      koerper(s) { s.zug([[0, -6], [-4, -13]]).zug([[0, -6], [4, -13]]).ritze(STIL.linie, 1.3, 0.9); s.kapsel(0, -6, 0, 6, 3.6).male(F.schwarz, { breite: 1.4 }); }
    },
    aufbau(m, d, t) {
      const a = t * 0.9 + d.saat, x = Math.sin(a) * 30 + Math.sin(a * 2.3) * 8, y = -54 + Math.sin(a * 1.7) * 16 + Math.sin(t * 9 + d.saat) * 2, b = 0.22 + 0.78 * Math.abs(Math.cos(t * 15 + d.saat)), ne = Math.cos(a) * 0.35;
      m.schatten(12, 5, 0, x, 0); for (const g of [1, -1]) m.teil('fluegel', x, y, { sx: g * b, sy: 1, dreh: ne, tiefe: 0.5 }); m.teil('koerper', x, y, { dreh: ne, tiefe: 0.5 });
    }
  },

  // ======================================================================= Nachbarschaft
  {
    id: 'hausdach', name: 'Nachbarhaus', kategorie: 'umgebung', groesse: [4, 3], fuss: 0.2, varianten: { dach: ['rot', 'grau', 'braun'] }, feld: [-260, -480, 260, 60], schatten: { b: 412, h: 300, hoehe: 70, y: -130, eckig: true },
    beschreibung: 'Wohnhaus von oben-schräg: Ziegeldach mit First, Schornstein und Dachfenster, unten die Vorderwand mit Tür und zwei Fenstern. Abends raucht der Schornstein, nachts leuchten die Fenster warm. Unter einem Fenster hängt ein Blumenkasten.',
    bereite(d) { if (d.v.dach === undefined) d.v.dach = ['rot', 'grau', 'braun'][d.saat % 3]; },
    teile: {
      haupt(s, v) {
        const da = DACH[v.dach || 'rot'];
        s.rund(-207, -414, 414, 98, 6).male(dunkler(da, 0.24));
        s.rund(96, -400, 32, 62, 3).male(mische(F.ton, F.stein, 0.25), { material: 'stein' }); for (const y of [-384, -368, -352]) s.zug([[97, y], [127, y]]).ritze(STIL.linie, 1.5, 0.4); s.rund(91, -407, 42, 11, 3).male(F.metallDunkel, { breite: 3.5 });
        s.rund(-192, -142, 384, 156, 4).male(F.creme, { material: 'putz' }); s.rund(-192, -4, 384, 18, 3).male(F.beton, { breite: 3, material: 'stein' });
        s.rund(-44, -4, 82, 12, 3).male(F.stein, { breite: 3 }); s.rund(-36, -112, 66, 110, [8, 8, 2, 2]).male(F.holzEdel, { material: 'holz' }); s.rund(-27, -103, 48, 40, 4).rund(-27, -54, 48, 42, 4).ritze(STIL.linie, 2.2, 0.5); s.kreis(20, -52, 3.4).male(F.gold, { breite: 1.8 });
        hausFenster(s, -160, -108, 78, 62); hausFenster(s, 76, -108, 78, 62);
        s.rund(70, -40, 90, 15, 4).male(F.holz, { material: 'holz', breite: 3.5 }); s.bausch([[84, -44, 8], [100, -47, 9], [116, -45, 8], [132, -47, 9], [147, -44, 8]]).male(F.laub, { breite: 2.6 }); for (const [x, y, f] of [[86, -50, F.rot], [103, -54, F.gelb], [119, -50, F.rosa], [135, -54, F.rot], [148, -49, F.papier]]) s.kreis(x, y, 4.6).male(f, { breite: 1.8 });
        s.rund(-209, -326, 418, 198, 6).male(da, { innen: t => { for (let r = 0; r < 12; r++) { const y = -326 + r * 17; t.zug([[-210, y], [210, y]]).ritze(dunkler(da, 0.55), 1.8, 0.4); for (let x = -204 + (r % 2) * 12; x < 210; x += 24) t.zug([[x, y], [x, y + 17]]).ritze(dunkler(da, 0.55), 1.5, 0.3); } } });
        s.rund(-211, -333, 422, 13, 6).male(dunkler(da, 0.14), { breite: 3.5 }); s.rund(-213, -134, 426, 10, 5).male(F.metall, { breite: 3, material: 'metall' });
        s.rund(-122, -262, 66, 54, 5).male(F.metallDunkel, { breite: 3.5 }); s.rund(-115, -255, 52, 40, 3).male(mische(F.glas, F.stoffBlau, 0.25), { breite: 2, material: 'glas' });
      },
      licht(s) { s.rund(0, 0, 78, 62, 2).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      m.teil('haupt'); const n = nachts(m); if (m.nacht > 0.2) m.partikel('rauch', 112, -412, 0.8);
      if (n > 0.05) { const wer = d.saat % 3; for (const [i, x] of [[0, -160], [1, 76]]) if (wer === 2 || wer === i) { m.teil('licht', x, -108, { ebene: EBENE.leucht, ton: STUBE, alpha: 0.42 * n }); m.licht(x + 39, 30, 1.9, WARM, 0.7 * n); } if (d.saat % 5 < 2) m.teil('licht', -115, -255, { sx: 52 / 78, sy: 40 / 62, ebene: EBENE.leucht, ton: STUBE, alpha: 0.36 * n }); }
    }
  },
  {
    id: 'laden', name: 'Laden', kategorie: 'umgebung', groesse: [5, 3], fuss: 0.2, feld: [-300, -500, 300, 60], schatten: { b: 512, h: 300, hoehe: 70, y: -130, eckig: true },
    beschreibung: 'Flachdach-Laden mit rot-weiß gestreifter Markise über dem Eingang, zwei Schaufenstern und einem leeren Schild-Feld über der Tür. Nachts sind die Schaufenster hell. Davor stehen Obstkisten.',
    teile: {
      haupt(s) {
        s.rund(-246, -142, 492, 156, 4).male(heller(F.creme, 0.25), { material: 'putz' }); s.rund(-246, -14, 492, 28, 3).male(F.stoffGruen, { breite: 3 });
        s.rund(-252, -440, 504, 306, 7).male(F.beton, { material: 'stein' }); s.rund(-238, -426, 476, 276, 4).male(dunkler(F.beton, 0.16), { breite: 2.5, material: 'stein', saat: 5 });
        s.rund(118, -396, 78, 56, 6).male(F.metallHell, { material: 'metall' }); s.kreis(157, -368, 18).male(F.metallDunkel, { breite: 2.5 }); s.zug([[144, -368], [170, -368]]).zug([[157, -381], [157, -355]]).ritze(F.metallHell, 3, 0.8); s.rund(-196, -390, 54, 44, 4).male(F.metall, { breite: 3.5 }); s.rund(-176, -372, 14, 6, 2).male(F.metallDunkel, { linie: false, volumen: 0 });
        for (const x of [-228, 78]) { s.rund(x, -108, 150, 92, 4).male(F.metallDunkel, { breite: 3.5 }); s.rund(x + 6, -102, 138, 80, 2).male(F.glas, { breite: 2, material: 'glas' }); s.rund(x + 6, -40, 138, 18, 0).male(F.holzBlass, { breite: 2 }); for (let i = 0; i < 6; i++) s.rund(x + 14 + i * 21, -54 - (i % 3) * 5, 15, 14 + (i % 3) * 5, 3).male([F.rot, F.gelb, F.stoffBlau, F.orange, F.laubHell, F.rosa][(i + (x > 0 ? 2 : 0)) % 6], { breite: 2 }); }
        s.rund(-38, -116, 76, 118, 4).male(F.metallDunkel, { breite: 3.5 }); for (const x of [-32, 3]) s.rund(x, -110, 29, 108, 2).male(F.glas, { breite: 2, material: 'glas' }); s.rund(-7, -62, 4, 18, 2).male(F.metallHell, { linie: false, volumen: 0 }); s.rund(3, -62, 4, 18, 2).male(F.metallHell, { linie: false, volumen: 0 });
        s.rund(-92, -184, 184, 44, 7).male(F.stoffGruen); s.rund(-84, -177, 168, 30, 4).male(F.creme, { breite: 2.2 });
        s.pfad(p => { p.moveTo(-70, -138); p.lineTo(70, -138); p.lineTo(82, -100); for (let i = 5; i >= 0; i--) p.quadraticCurveTo(-82 + i * 27.33 + 13.67, -88, -82 + i * 27.33, -100); p.closePath(); }, [-82, -138, 82, -94]).male(F.papier, { material: 'stoff', innen: t => { for (let i = 0; i < 6; i += 2) t.vieleck([[-70 + i * 23.33, -140], [-46.67 + i * 23.33, -140], [-54.67 + i * 27.33, -86], [-82 + i * 27.33, -86]]).male(F.stoffRot, { linie: false, volumen: 0 }); } });
        for (const [x, fr] of [[104, [F.rot, F.rot, F.laubHell]], [158, [F.orange, F.gelb, F.orange]]]) { s.rund(x, -14, 48, 26, 3).male(F.holzHell, { material: 'holz', breite: 3.5 }); s.zug([[x, -1], [x + 48, -1]]).ritze(STIL.linie, 1.8, 0.5); for (let i = 0; i < 4; i++) s.kreis(x + 8 + i * 10.6, -17 - (i % 2) * 3, 6.5).male(fr[i % 3], { breite: 2.2 }); }
      },
      licht(s) { s.rund(0, 0, 138, 80, 2).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d) { m.teil('haupt'); const n = nachts(m); if (n > 0.05) { for (const x of [-222, 84]) { m.teil('licht', x, -102, { ebene: EBENE.leucht, ton: STUBE, alpha: 0.4 * n }); m.licht(x + 69, 40, 2.8, WARM, 0.9 * n); } m.teil('licht', -32, -110, { sx: 64 / 138, sy: 108 / 80, ebene: EBENE.leucht, ton: STUBE, alpha: 0.3 * n }); m.licht(0, 40, 2, WARM, 0.7 * n); } }
  },
  {
    id: 'garage', name: 'Garage', kategorie: 'umgebung', groesse: [2, 2], fuss: 0.2, schatten: { b: 208, h: 200, hoehe: 56, y: -80, eckig: true },
    beschreibung: 'Garage mit Flachdach und hellem Sektionaltor. Über dem Tor hängt ein Basketballkorb.',
    teile: {
      haupt(s) {
        s.rund(-98, -122, 196, 136, 4).male(F.creme, { material: 'putz' });
        s.rund(-103, -322, 206, 208, 6).male(F.beton, { material: 'stein' }); s.rund(-91, -310, 182, 180, 4).male(mische(F.metallDunkel, F.beton, 0.45), { breite: 2.5, material: 'stein', saat: 4 });
        s.rund(-82, -98, 164, 110, [5, 5, 0, 0]).male(F.kunststoff); for (let y = -80; y < 8; y += 18) s.zug([[-82, y], [82, y]]).ritze(STIL.linie, 2, 0.4); s.rund(-9, -10, 18, 5, 2).male(F.metallDunkel, { breite: 1.8 });
        s.rund(-22, -150, 44, 34, 3).male(F.papier, { breite: 3 }); s.rund(-10, -136, 20, 14, 1).ritze(F.rot, 2.2, 1); s.ellipse(0, -114, 13, 4.5).ritze(STIL.linie, 5.6, 1); s.ellipse(0, -114, 13, 4.5).ritze(F.orange, 3, 1);
        s.zug([[-11, -112], [-6, -100]]).zug([[0, -110], [0, -99]]).zug([[11, -112], [6, -100]]).ritze(F.papier, 1.5, 0.9);
      }
    }
  },
  {
    id: 'gartenhaus', name: 'Gartenhaus', kategorie: 'umgebung', groesse: [2, 2], fuss: 0.2, schatten: { b: 208, h: 200, hoehe: 56, y: -80, eckig: true },
    beschreibung: 'Kleine Holzhütte mit grünem Dach, Brettertür und Fenster. Neben der Tür steht eine Gießkanne.',
    teile: {
      haupt(s) {
        const da = mische(F.tanne, F.metallDunkel, 0.25);
        s.rund(-104, -312, 208, 86, 5).male(dunkler(da, 0.25));
        s.rund(-94, -118, 188, 132, 4).male(F.holzHell, { material: 'holz' }); for (let x = -72; x < 90; x += 22) s.zug([[x, -116], [x, 12]]).ritze(STIL.linie, 1.8, 0.4);
        s.rund(-72, -96, 56, 108, [5, 5, 0, 0]).male(F.holzDunkel, { material: 'holz' }); s.zug([[-68, -86], [-20, -86]]).zug([[-68, -86], [-20, 2]]).zug([[-68, 2], [-20, 2]]).ritze(STIL.linie, 3, 0.5); s.kreis(-24, -44, 3.2).male(F.metallDunkel, { breite: 1.8 });
        hausFenster(s, 14, -92, 54, 46);
        s.rund(-106, -234, 212, 126, 5).male(da, { innen: t => { for (let r = 1; r < 7; r++) t.zug([[-110, -234 + r * 19], [110, -234 + r * 19]]).ritze(STIL.linie, 1.8, 0.35); } }); s.rund(-108, -240, 216, 11, 5).male(dunkler(da, 0.15), { breite: 3.5 });
        s.zug([[56, -14], [74, -26]]).ziehe(F.stoffGruen, 4); s.rund(32, -22, 26, 30, 5).male(F.stoffGruen, { material: 'metall', breite: 3 }); s.pfad(p => p.arc(31, -8, 9, Math.PI * 0.5, Math.PI * 1.5)).ritze(STIL.linie, 5, 1); s.pfad(p => p.arc(31, -8, 9, Math.PI * 0.5, Math.PI * 1.5)).ritze(F.stoffGruen, 2.4, 1); s.ellipse(76, -27, 4, 5.5, 0.6).male(F.metallHell, { breite: 1.8 });
      }
    }
  },
  {
    id: 'waescheleine', name: 'Wäscheleine', kategorie: 'umgebung', groesse: [2, 1], schatten: { b: 190, h: 16, hoehe: 30 },
    beschreibung: 'Zwei Pfosten mit einer Leine voller Wäsche, die im Wind schwingt. Zwischen den Sachen hängt eine einzelne Ringelsocke.',
    teile: {
      gestell(s) { for (const x of [-90, 90]) { s.rund(x - 4, -134, 8, 138, 3).male(F.metall, { material: 'metall', breite: 3.5 }); s.rund(x - 14, -138, 28, 7, 3).male(F.metallDunkel, { breite: 3 }); } const pk = []; for (let i = 0; i <= 12; i++) { const x = -90 + i * 15; pk.push([x, leineY(x)]); } seil(s, pk, F.papier); },
      hemd(s) { s.vieleck([[-17, 0], [17, 0], [27, 14], [20, 20], [15, 14], [15, 46], [-15, 46], [-15, 14], [-20, 20], [-27, 14]], 3).male(F.stoffBlau, { material: 'stoff' }); s.pfad(p => { p.moveTo(-6, 0); p.quadraticCurveTo(0, 8, 6, 0); }, [-6, 0, 6, 5]).ritze(STIL.linie, 2, 0.7); klammer(s, -12); klammer(s, 12); },
      tuch(s) { s.rund(-14, 0, 28, 44, 3).male(F.stoffGelb, { material: 'stoff', innen: t => { for (const y of [8, 32]) t.rund(-16, y, 32, 5, 0).male(F.papier, { linie: false, volumen: 0 }); } }); klammer(s, -9); klammer(s, 9); },
      socke(s) { s.pfad(p => { p.moveTo(-5, 0); p.lineTo(5, 0); p.lineTo(5, 18); p.quadraticCurveTo(16, 20, 15, 27); p.quadraticCurveTo(12, 32, 0, 30); p.quadraticCurveTo(-6, 28, -5, 20); p.closePath(); }, [-6, 0, 16, 32]).male(F.papier, { breite: 3, innen: t => { for (const y of [4, 12, 20]) t.rund(-8, y, 26, 4, 0).male(F.stoffRot, { linie: false, volumen: 0 }); } }); klammer(s, 0); },
      laken(s) { s.pfad(p => { p.moveTo(-26, 0); p.lineTo(26, 0); p.lineTo(26, 56); p.quadraticCurveTo(13, 62, 0, 56); p.quadraticCurveTo(-13, 50, -26, 56); p.closePath(); }, [-26, 0, 26, 60]).male(F.papier, { material: 'stoff' }); s.zug([[-10, 4], [-12, 52]]).zug([[9, 4], [11, 54]]).ritze(STIL.linie, 1.6, 0.3); klammer(s, -20); klammer(s, 0); klammer(s, 20); }
    },
    aufbau(m, d, t) { m.teil('gestell'); const boe = Math.sin(t * 0.5 + d.saat) * 0.05; [['hemd', -52], ['tuch', -12], ['socke', 18], ['laken', 54]].forEach(([n, x], i) => m.teil(n, x, leineY(x) - 1, { dreh: boe + Math.sin(t * 1.7 + d.saat + i * 1.3) * (n === 'socke' ? 0.16 : 0.07), tiefe: 0.01 })); }
  },
  {
    id: 'gartenzwerg', name: 'Gartenzwerg', kategorie: 'umgebung', groesse: [1, 1], schatten: { b: 34, h: 14, hoehe: 6 }, fuss: 0.4,
    beschreibung: 'Gartenzwerg mit roter Zipfelmütze, weißem Bart und blauer Jacke. Er hält eine kleine Blume in der Hand.',
    teile: {
      haupt(s) {
        const haut = mische(F.rosa, F.holzBlass, 0.6);
        s.rund(-12, -4, 11, 8, 3.5).rund(1, -4, 11, 8, 3.5).male(F.holzEdel, { breite: 2.6 });
        s.zug([[15, -18], [16, -34]]).ritze(F.laubDunkel, 2, 1); s.kreis(16, -36, 4.5).male(F.gelb, { breite: 1.8 }); s.punkt(16, -36, 1.6, F.orange);
        s.vieleck([[-13, -26], [13, -26], [15, -3], [-15, -3]], 6).male(F.stoffBlau); s.rund(-14, -11, 28, 5, 2).male(F.holzEdel, { breite: 2 }); s.rund(-3, -12, 6, 7, 1.5).male(F.gold, { breite: 1.5 });
        s.kapsel(11, -22, 15, -15, 6.5).male(F.stoffBlau, { breite: 2.6 }); s.kapsel(-11, -22, -15, -13, 6.5).male(F.stoffBlau, { breite: 2.6 }); s.kreis(15.5, -15, 3).male(haut, { breite: 1.8 });
        s.kreis(0, -32, 10).male(haut, { breite: 3 }); s.pfad(p => { p.moveTo(-10, -32); p.quadraticCurveTo(-11, -16, 0, -11); p.quadraticCurveTo(11, -16, 10, -32); p.quadraticCurveTo(0, -24, -10, -32); p.closePath(); }, [-11, -32, 11, -11]).male(F.papier, { breite: 2.6 });
        s.kreis(0, -31, 3).male(mische(F.rosa, F.rot, 0.3), { breite: 1.8 }); s.punkt(-4.5, -35, 1.4, STIL.linie); s.punkt(4.5, -35, 1.4, STIL.linie);
        s.pfad(p => { p.moveTo(-12, -37); p.quadraticCurveTo(-4, -56, 7, -63); p.quadraticCurveTo(8, -48, 12, -37); p.quadraticCurveTo(0, -42, -12, -37); p.closePath(); }, [-12, -63, 12, -37]).male(F.stoffRot, { breite: 3 });
      }
    }
  },
  {
    id: 'strassenlaterne', name: 'Straßenlaterne', kategorie: 'umgebung', groesse: [1, 1], schatten: { b: 30, h: 12, hoehe: 12 },
    beschreibung: 'Hoher Mast mit Ausleger. Geht bei Dämmerung an und wirft ein großes, kühleres Licht auf die Straße. Nachts schwirrt eine Motte um die Lampe.',
    teile: {
      haupt(s) {
        s.rund(-8, -16, 16, 18, 3).male(F.metallDunkel); s.ellipse(0, 1, 12, 5).male(F.metallDunkel, { breite: 3.5 });
        s.pfad(p => { p.moveTo(0, -14); p.lineTo(0, -228); p.quadraticCurveTo(0, -256, 28, -256); p.lineTo(46, -256); }, [0, -256, 46, -14]).ziehe(F.metall, 5.5);
        s.rund(36, -263, 40, 13, [6, 6, 3, 3]).male(F.metallDunkel); s.rund(41, -251, 30, 6, [0, 0, 4, 4]).male(heller(F.glas, 0.4), { breite: 2.5 });
      },
      glas(s) { s.rund(-15, -3, 30, 6, [0, 0, 4, 4]).male('#fff', { linie: false, volumen: 0 }); },
      motte(s) { s.ellipse(-3, 0, 3.4, 2.4).ellipse(3, 0, 3.4, 2.4).male(F.creme, { breite: 1.2 }); }
    },
    aufbau(m, d, t) {
      m.teil('haupt'); const n = nachts(m); if (n < 0.05) return;
      m.teil('glas', 56, -248, { ebene: EBENE.leucht, ton: KUEHL, alpha: 0.9 * n }); m.bild('sys/licht', 56, -240, { sx: 0.8, ebene: EBENE.leucht, ton: KUEHL, alpha: 0.4 * n }); m.licht(52, -70, 5.6, KUEHL, n);
      if (n > 0.6) { const a = t * 3.1 + d.saat; m.teil('motte', 56 + Math.cos(a) * 20 + Math.sin(a * 2.7) * 5, -236 + Math.sin(a * 1.3) * 10, { sx: 0.6 + 0.4 * Math.abs(Math.sin(t * 22)), sy: 1, tiefe: 0.02 }); }
    }
  },
  {
    id: 'hydrant', name: 'Hydrant', kategorie: 'umgebung', groesse: [1, 1], schatten: { b: 40, h: 16, hoehe: 12 },
    beschreibung: 'Roter Hydrant mit zwei Anschlüssen. An seinem Fuß wächst ein Löwenzahn.',
    teile: {
      haupt(s) {
        s.rund(-17, -5, 34, 8, 3).male(dunkler(F.rot, 0.25), { breite: 3.5 }); s.rund(-20, -32, 9, 12, 3).rund(11, -32, 9, 12, 3).male(F.metallHell, { breite: 2.6 });
        s.rund(-12, -44, 24, 42, 5).male(F.rot); s.rund(-14, -24, 28, 5, 2).male(dunkler(F.rot, 0.2), { breite: 2.4 });
        s.pfad(p => { p.moveTo(-14, -42); p.quadraticCurveTo(0, -62, 14, -42); p.closePath(); }, [-14, -56, 14, -42]).male(F.rot); s.rund(-4, -59, 8, 8, 2.5).male(F.metallHell, { breite: 2.4 }); s.kreis(0, -33, 4).male(F.metallHell, { breite: 2 });
        s.zug([[20, 3], [22, -12]]).ritze(F.laubDunkel, 2, 1); s.ellipse(16, 1, 6, 2.6, -0.3).ellipse(27, 1, 6, 2.6, 0.3).male(F.laub, { breite: 1.8 }); s.kreis(22, -14, 5).male(F.gelb, { breite: 2 });
      }
    }
  },
  {
    id: 'stromkasten', name: 'Stromkasten', kategorie: 'umgebung', groesse: [1, 1], schatten: { b: 80, h: 24, hoehe: 30, eckig: true },
    beschreibung: 'Grauer Verteilerkasten mit zwei Türen und Lüftungsschlitzen. Jemand hat einen bunten Smiley-Aufkleber schief daraufgeklebt.',
    teile: {
      haupt(s) {
        const g = mische(F.stoffGrau, F.beton, 0.5);
        s.rund(-38, -4, 76, 9, 2).male(F.beton, { breite: 3, material: 'stein' }); s.rund(-36, -78, 72, 76, 5).male(g); s.rund(-39, -83, 78, 9, 4).male(dunkler(g, 0.2), { breite: 3.5 });
        s.zug([[0, -72], [0, -4]]).ritze(STIL.linie, 2.2, 0.55); for (const x of [-29, 8]) for (let i = 0; i < 3; i++) s.zug([[x, -66 + i * 5], [x + 21, -66 + i * 5]]).ritze(STIL.linie, 2, 0.45); s.rund(-7, -42, 4, 10, 2).male(F.metallDunkel, { linie: false, volumen: 0 });
        s.vieleck([[-18, -40], [-9, -24], [-27, -24]], 2).male(F.gelb, { breite: 2 }); s.zug([[-17, -35], [-20, -30], [-16, -30], [-19, -26]]).ritze(STIL.linie, 1.6, 0.9);
        s.in(19, -28, 0.3, t => { t.kreis(0, 0, 9.5).male(F.rosa, { breite: 2 }); t.punkt(-3, -2, 1.4, STIL.linie); t.punkt(3, -2, 1.4, STIL.linie); t.pfad(p => p.arc(0, 0.5, 5, 0.3, Math.PI - 0.3)).ritze(STIL.linie, 1.5, 0.9); });
      }
    }
  },
  {
    id: 'baustellenhuetchen', name: 'Leitkegel', kategorie: 'umgebung', groesse: [1, 1], schatten: { b: 40, h: 16, hoehe: 8, eckig: true },
    beschreibung: 'Orange-weißer Leitkegel. Er steht ein bisschen schief und hat eine Delle.',
    teile: {
      haupt(s) {
        s.rund(-19, -5, 38, 9, 3).male(dunkler(F.orange, 0.15), { breite: 3.5 });
        s.in(0, -3, 0.07, t => t.vieleck([[-13, 0], [-5, -46], [5, -46], [13, 0]], 4).male(F.orange, { innen: u => { u.rund(-16, -34, 32, 9, 0).rund(-16, -17, 32, 8, 0).male(F.papier, { linie: false, volumen: 0 }); u.ellipse(-10, -22, 4, 6).male(dunkler(F.orange, 0.3), { linie: false, volumen: 0 }); } }));
      }
    }
  },
  {
    id: 'papiercontainer', name: 'Altpapiercontainer', kategorie: 'umgebung', groesse: [2, 1], schatten: { b: 180, h: 44, hoehe: 40, eckig: true },
    beschreibung: 'Großer blauer Container mit zwei Einwurfklappen. Daneben lehnt ein Karton, der nicht mehr hineingepasst hat.',
    teile: {
      haupt(s) {
        const c = F.stoffBlau;
        for (const x of [-62, 40]) s.kreis(x, -3, 6.5).male(F.gummi, { breite: 3 });
        s.in(72, 4, 0.14, t => { t.rund(-6, -58, 34, 58, 3).male(F.holzBlass, { breite: 3.5 }); t.zug([[11, -58], [11, 0]]).ritze(STIL.linie, 1.8, 0.45); t.rund(5, -34, 12, 7, 1).male(heller(F.holzBlass, 0.3), { breite: 1.4, volumen: 0 }); });
        s.vieleck([[-90, -6], [-90, -86], [-78, -102], [56, -102], [68, -86], [68, -6]], 8).male(c); s.zug([[-90, -84], [68, -84]]).ritze(STIL.linie, 2.2, 0.5); s.zug([[-11, -82], [-11, -8]]).ritze(STIL.linie, 2, 0.4);
        for (const x of [-74, 6]) { s.rund(x, -72, 48, 20, 5).male(SCHWARZ, { breite: 2.6, volumen: 0 }); s.rund(x, -74, 48, 9, 3).male(dunkler(c, 0.2), { breite: 2.4 }); }
        s.rund(-23, -42, 24, 26, 2).male(F.papier, { breite: 2 }); s.vieleck([[-9, -42], [1, -42], [1, -32]], 0).male(dunkler(F.papier, 0.2), { linie: false, volumen: 0 }); for (const y of [-28, -23]) s.zug([[-19, y], [-3, y]]).ritze(STIL.linie, 1.3, 0.45);
      }
    }
  }
];

// ---------- Helfer, die nur ein Eintrag braucht ----------
function torFluegel(s) { for (const y of [-44, -16]) s.rund(0, y, 84, 7, 2).male(F.holzDunkel, { breite: 3 }); for (let i = 0; i < 5; i++) latte(s, 9 + i * 16.5, 0, 46 + i * 4); }
function picknickBank(s, y) { for (const x of [-66, 66]) s.rund(x - 5, y, 10, 22, 2).male(F.holzDunkel, { breite: 3 }); s.rund(-84, y - 25, 168, 25, 5).male(F.holzHell, { material: 'holz' }); s.zug([[-82, y - 13], [82, y - 13]]).ritze(STIL.linie, 1.8, 0.4); s.rund(-84, y - 2, 168, 8, 3).male(F.holz, { breite: 3 }); }
const FAHNE = { weiss: F.papier, rot: F.stoffRot, blau: F.stoffBlau, gelb: F.gelb };
function fahnenStreifen(s, v, i) {
  const x = i * 12, f = FAHNE[v.farbe || 'weiss'];
  s.rund(x - 0.4, 0, 12.8, 58, 0).male(f, { linie: false, volumen: 0 });
  if ((v.farbe || 'weiss') === 'weiss') { s.rund(x - 0.4, 23, 12.8, 11, 0).male(F.stoffLila, { linie: false, volumen: 0 }); if (i === 2) s.rund(x + 0.5, 7, 11, 44, 0).male(F.stoffLila, { linie: false, volumen: 0 }); }
  s.c.lineCap = 'butt'; s.zug([[x - 0.4, 0], [x + 12.4, 0]]).zug([[x - 0.4, 58], [x + 12.4, 58]]).ritze(STIL.linie, 4, 1); s.c.lineCap = 'round';
  if (i === 0) s.zug([[0, 0], [0, 58]]).ritze(STIL.linie, 4, 1); if (i === 7) s.zug([[96, 0], [96, 58]]).ritze(STIL.linie, 4, 1);
}
// Fahrzeuge
function radMitMuttern(s, r) { s.kreis(0, 0, r).male(F.gummi, { breite: 3.5 }); s.kreis(0, 0, r * 0.54).male(F.metallHell, { breite: 2 }); for (let i = 0; i < 5; i++) s.punkt(Math.cos(i * 1.2566) * r * 0.32, Math.sin(i * 1.2566) * r * 0.32, r * 0.09, F.metallDunkel); s.punkt(0, 0, r * 0.12, F.metallDunkel); }
// Scheinwerfer (vorn, hell) und Rücklichter (rot) als Leuchtpunkte, dazu ein Lichtfleck auf der Straße bei (lx, ly)
function fahrlicht(m, vorn, hinten, lx, ly) {
  for (const [x, y] of vorn) { m.teil('schein', x, y, { ebene: EBENE.leucht, ton: F.licht, alpha: 0.9 }); m.bild('sys/licht', x, y, { sx: 0.34, ebene: EBENE.leucht, ton: F.licht, alpha: 0.5 }); }
  for (const [x, y] of hinten) { m.teil('schein', x, y, { sx: 0.7, ebene: EBENE.leucht, ton: F.rot, alpha: 0.8 }); m.bild('sys/licht', x, y, { sx: 0.2, ebene: EBENE.leucht, ton: F.rot, alpha: 0.4 }); }
  if (vorn.length) m.licht(lx, ly, 2.4, F.licht, 1); else m.licht(lx, ly, 2.4, F.licht, 0.8);
}
function autoSeite(s, f) {
  s.zug([[-34, -88], [-39, -105]]).ritze(STIL.linie, 2.2, 1); s.kreis(-39.5, -107, 3.4).male(F.rot, { breite: 1.8 });
  s.vieleck([[-94, -16], [-96, -44], [-85, -55], [-62, -58], [-46, -89], [24, -89], [54, -57], [86, -51], [96, -37], [95, -16]], 10).male(f, { innen: t => t.rund(-100, -27, 200, 14, 0).male(dunkler(f, 0.12), { linie: false, volumen: 0 }) });
  s.rund(-42, -86.5, 62, 4.5, 2).male(heller(f, 0.4), { linie: false, volumen: 0 });
  s.vieleck([[-57, -58], [-42, -82], [-12, -82], [-12, -58]], 4).male(F.glas, { breite: 2.5, material: 'glas' }); s.vieleck([[-5, -58], [-5, -82], [20, -82], [43, -58]], 4).male(F.glas, { breite: 2.5, material: 'glas' });
  s.zug([[-8.5, -56], [-8.5, -22]]).zug([[49, -55], [47, -22]]).ritze(STIL.linie, 1.8, 0.45); s.rund(-2, -50, 11, 3.6, 1.8).male(F.metallHell, { breite: 1.5 }); s.rund(44, -64, 8, 7, 2).male(f, { breite: 2.2 });
  for (const x of [-58, 58]) s.pfad(p => { p.moveTo(x - 20, -15); p.arc(x, -15, 20, Math.PI, 0); p.closePath(); }, [x - 20, -35, x + 20, -15]).male(dunkler(f, 0.5), { breite: 2, volumen: 0 });
  s.rund(-99, -25, 15, 8, 3).male(F.metallHell, { breite: 2.5 }); s.rund(84, -25, 15, 8, 3).male(F.metallHell, { breite: 2.5 }); s.ellipse(90, -40, 4.5, 6).male(F.licht, { breite: 2.2 }); s.rund(-97, -45, 5, 10, 2).male(F.stoffRot, { breite: 2 });
}
function autoVorn(s, f) {
  for (const x of [-38, 38]) s.rund(x - 8, -14, 16, 18, 5).male(F.gummi, { breite: 3 });
  s.zug([[26, -150], [30, -168]]).ritze(STIL.linie, 2.2, 1); s.kreis(30.5, -170, 3.4).male(F.rot, { breite: 1.8 });
  s.rund(-40, -190, 80, 34, [14, 14, 4, 4]).male(dunkler(f, 0.1)); s.vieleck([[-35, -168], [35, -168], [38, -151], [-38, -151]], 3).male(F.glas, { breite: 2.5 });
  s.rund(-40, -156, 80, 56, 9).male(f); s.rund(-30, -151, 60, 5, 2).male(heller(f, 0.4), { linie: false, volumen: 0 });
  for (const g of [-1, 1]) s.rund(g * 46 - 5, -86, 10, 8, 3).male(f, { breite: 2.2 });
  s.vieleck([[-38, -106], [38, -106], [43, -76], [-43, -76]], 4).male(F.glas, { breite: 2.5, material: 'glas' });
  s.vieleck([[-43, -79], [43, -79], [46, -42], [-46, -42]], 6).male(heller(f, 0.08)); s.zug([[-18, -74], [-20, -46]]).zug([[18, -74], [20, -46]]).ritze(STIL.linie, 1.6, 0.3);
  s.rund(-47, -46, 94, 36, [8, 8, 12, 12]).male(f); s.rund(-19, -37, 38, 12, 4).male(F.metallDunkel, { breite: 2.5 }); for (const x of [-33, 33]) s.ellipse(x, -31, 8, 7).male(F.licht, { breite: 2.5 });
  s.rund(-49, -18, 98, 10, 4).male(F.metallHell, { breite: 3 }); s.rund(-13, -17, 26, 8, 2).male(F.papier, { breite: 1.6, volumen: 0 });
}
function autoHinten(s, f) {
  for (const x of [-38, 38]) s.rund(x - 8, -14, 16, 18, 5).male(F.gummi, { breite: 3 });
  s.rund(-40, -192, 80, 40, [14, 14, 4, 4]).male(heller(f, 0.08)); s.vieleck([[-36, -164], [36, -164], [39, -148], [-39, -148]], 3).male(F.glas, { breite: 2.5 });
  for (const g of [-1, 1]) s.rund(g * 45 - 5, -152, 10, 8, 3).male(f, { breite: 2.2 });
  s.rund(-40, -152, 80, 54, 9).male(f); s.rund(-30, -147, 60, 5, 2).male(heller(f, 0.4), { linie: false, volumen: 0 }); s.zug([[-24, -104], [-28, -121]]).ritze(STIL.linie, 2.2, 1); s.kreis(-28.5, -123, 3.4).male(F.rot, { breite: 1.8 });
  s.vieleck([[-38, -102], [38, -102], [42, -76], [-42, -76]], 4).male(F.glas, { breite: 2.5, material: 'glas' });
  s.vieleck([[-42, -79], [42, -79], [46, -50], [-46, -50]], 6).male(dunkler(f, 0.06));
  s.rund(-47, -54, 94, 44, [8, 8, 12, 12]).male(f); for (const x of [-35, 35]) s.rund(x - 8, -44, 16, 11, 4).male(F.stoffRot, { breite: 2.5 }); s.rund(-14, -40, 28, 10, 2).male(F.papier, { breite: 1.8, volumen: 0 }); s.zug([[-40, -26], [40, -26]]).ritze(STIL.linie, 1.6, 0.4);
  s.rund(-49, -18, 98, 10, 4).male(F.metallHell, { breite: 3 });
}
// Tiere
const FELL = { getigert: mische(F.stoffGrau, F.holz, 0.45), schwarz: SCHWARZ, rot: F.orange };
const HUNDEFELL = { braun: F.holz, weiss: F.creme, schwarz: SCHWARZ };
const EICH = mische(F.orange, F.holzDunkel, 0.4);
// Nachbarschaft
const DACH = { rot: F.ton, grau: mische(F.metallDunkel, F.stoffGrau, 0.55), braun: mische(F.holzDunkel, F.erde, 0.4) };
function hausFenster(s, x, y, b, h) { s.rund(x - 5, y - 5, b + 10, h + 10, 4).male(F.papier, { breite: 3 }); s.rund(x, y, b, h, 2).male(mische(F.glas, F.stoffBlau, 0.25), { breite: 2.2, material: 'glas' }); s.zug([[x + b / 2, y], [x + b / 2, y + h]]).zug([[x, y + h / 2], [x + b, y + h / 2]]).ritze(F.papier, 3.6, 1); s.rund(x - 8, y + h + 3, b + 16, 6, 2).male(F.stein, { breite: 2.5 }); }
const leineY = x => -130 + 11 * (1 - x * x / 8100);
function klammer(s, x) { s.rund(x - 2, -4, 4, 9, 1.5).male(F.holzHell, { breite: 1.5, volumen: 0 }); }
