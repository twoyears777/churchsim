// Figuren-Baukasten, Teil 1: die Einzelteile. Jede Figur wird aus denselben Teilen zusammengesetzt
// (Rumpf, Arme, Beine, Kopf, Haare, Gesicht, Zubehör). Fast alle Teile sind weiß gemalt und werden erst beim
// Zeichnen eingefärbt (Haut, Haare, Oberteil, Hose) – so reichen wenige Bilder für beliebig viele verschiedene Menschen.
// Sichten: v = von vorn, h = von hinten, s = von der Seite (Blick nach rechts; links wird gespiegelt).
import { STIL } from '../stift.js';

const W = '#ffffff', LB = 4;                       // Weiß zum Einfärben, Linienbreite der Figuren
const weiss = (s, opt = {}) => s.male(W, { breite: LB, ...opt });
export const MASS = { huefte: 36, rumpf: 46, schulterH: 40, schulterX: 21, hueftX: 10, ober: 22, unter: 20, schenkel: 18, kopfAb: 24, kopfR: 31 };

// ---------- Körper ----------
export const KOERPER = {
  rumpf_v: s => weiss(s.rund(-25, -51, 50, 59, [19, 19, 13, 13])),
  rumpf_h: s => weiss(s.rund(-25, -51, 50, 59, [19, 19, 13, 13])),
  rumpf_s: s => weiss(s.rund(-19, -51, 39, 59, [16, 17, 13, 12])),
  arm: s => weiss(s.kapsel(0, 0, 0, 22, 15)),
  bein: s => weiss(s.kapsel(0, 0, 0, 18, 17)),
  hand: s => weiss(s.kreis(0, 0, 8)),
  schuh_v: s => weiss(s.rund(-10, -7, 20, 15, 7)),
  schuh_s: s => weiss(s.rund(-9, -7, 27, 15, [7, 9, 7, 7])),
  kopf_v: s => weiss(s.kreis(-30, 3, 6.5).kreis(30, 3, 6.5).kreis(0, 0, 31)),
  kopf_h: s => weiss(s.kreis(-30, 3, 6.5).kreis(30, 3, 6.5).kreis(0, 0, 31)),
  kopf_s: s => weiss(s.kreis(31, 6, 4.5).kreis(0, 0, 31)),
  rock_v: s => weiss(s.vieleck([[-22, -6], [22, -6], [30, 26], [-30, 26]], 8)),
  rock_s: s => weiss(s.vieleck([[-15, -6], [15, -6], [22, 26], [-22, 26]], 8))
};

// ---------- Haare ----------
function kuppelV(p, ys, ystirn, bogen = 4) { p.moveTo(-34, ys); p.bezierCurveTo(-37, -50, 37, -50, 34, ys); p.quadraticCurveTo(27, ystirn, 0, ystirn + bogen); p.quadraticCurveTo(-27, ystirn, -34, ys); p.closePath(); }
function kuppelH(p, nacken) { p.moveTo(-34, 4); p.bezierCurveTo(-37, -50, 37, -50, 34, 4); p.quadraticCurveTo(30, nacken, 0, nacken + 3); p.quadraticCurveTo(-30, nacken, -34, 4); p.closePath(); }
function kuppelS(p, hinten = 16) { p.moveTo(-34, hinten); p.bezierCurveTo(-40, -48, 28, -54, 33, -12); p.quadraticCurveTo(18, -15, 8, -8); p.quadraticCurveTo(4, 6, -6, 16); p.quadraticCurveTo(-20, hinten + 8, -34, hinten); p.closePath(); }
const K = [-34, -40, 34, 30];
export const FRISUREN = ['kurz', 'scheitel', 'lang', 'bob', 'dutt', 'zopf', 'locken', 'glatze', 'igel', 'wuschel'];
// Liefert die Zeichen-Anleitung für eine Frisur. lage 'u' = Teil, der hinter dem Kopf liegt (lange Haare von vorn).
export function haar(stil, sicht) {
  const A = {
    kurz: { v: s => weiss(s.pfad(p => kuppelV(p, -4, -15), K)), h: s => weiss(s.pfad(p => kuppelH(p, 25), K)), s: s => weiss(s.pfad(p => kuppelS(p), K)) },
    scheitel: {
      v: s => weiss(s.pfad(p => { p.moveTo(-34, 0); p.bezierCurveTo(-37, -50, 37, -50, 34, 2); p.quadraticCurveTo(30, -12, 10, -20); p.quadraticCurveTo(-14, -4, -34, 0); p.closePath(); }, K)),
      h: s => weiss(s.pfad(p => kuppelH(p, 27), K)), s: s => weiss(s.pfad(p => kuppelS(p, 18), K))
    },
    lang: {
      u: s => weiss(s.rund(-37, -14, 74, 70, [20, 20, 26, 26])), v: s => weiss(s.pfad(p => kuppelV(p, 8, -16, 6), K)),
      h: s => weiss(s.rund(-36, -34, 72, 92, [34, 34, 24, 24])), s: s => weiss(s.rund(-40, -18, 32, 74, 15).pfad(p => kuppelS(p, 20), K))
    },
    bob: {
      u: s => weiss(s.rund(-38, -16, 76, 50, [20, 20, 22, 22])), v: s => weiss(s.pfad(p => kuppelV(p, 10, -13, 2), K)),
      h: s => weiss(s.rund(-37, -34, 74, 70, [34, 34, 22, 22])), s: s => weiss(s.rund(-40, -18, 34, 52, 16).pfad(p => kuppelS(p, 20), K))
    },
    dutt: {
      v: s => weiss(s.kreis(0, -40, 13).pfad(p => kuppelV(p, -2, -16), K)), h: s => weiss(s.kreis(0, -38, 14).pfad(p => kuppelH(p, 25), K)),
      s: s => weiss(s.kreis(-16, -38, 13).pfad(p => kuppelS(p), K))
    },
    zopf: {
      u: s => weiss(s.kapsel(26, -6, 33, 34, 13)), v: s => weiss(s.pfad(p => kuppelV(p, -2, -14), K)),
      h: s => { weiss(s.pfad(p => kuppelH(p, 22), K)); weiss(s.kapsel(0, 6, 2, 50, 14)); s.rund(-6, 4, 12, 7, 3).male('#e9636a', { breite: 2.5 }); },
      s: s => { weiss(s.kapsel(-36, -6, -46, 34, 13)); weiss(s.pfad(p => kuppelS(p), K)); }
    },
    locken: {
      u: s => weiss(s.bausch([[-33, 2, 11], [33, 2, 11], [-36, -12, 10], [36, -12, 10]])),
      v: s => weiss(s.bausch([[-27, -20, 13], [-12, -30, 14], [6, -31, 14], [24, -22, 13], [33, -8, 9], [-34, -8, 9], [0, -24, 12]])),
      h: s => weiss(s.bausch([[-25, -18, 15], [0, -28, 16], [25, -18, 15], [-30, 4, 13], [30, 4, 13], [-14, 16, 14], [14, 16, 14], [0, 0, 20]])),
      s: s => weiss(s.bausch([[-28, -14, 14], [-10, -30, 14], [10, -30, 13], [26, -20, 10], [-34, 4, 12], [-22, 16, 11], [-8, -6, 14]]))
    },
    glatze: {
      v: s => weiss(s.rund(-36, -8, 9, 20, 4).rund(27, -8, 9, 20, 4)), h: s => weiss(s.pfad(p => { p.moveTo(-34, -2); p.quadraticCurveTo(0, 8, 34, -2); p.quadraticCurveTo(30, 26, 0, 29); p.quadraticCurveTo(-30, 26, -34, -2); p.closePath(); }, K)),
      s: s => weiss(s.pfad(p => { p.moveTo(-33, -6); p.quadraticCurveTo(-20, -6, -10, 2); p.quadraticCurveTo(-8, 14, -14, 24); p.quadraticCurveTo(-30, 22, -33, -6); p.closePath(); }, K))
    },
    igel: {
      v: s => weiss(s.vieleck([[-34, -2], [-36, -24], [-25, -27], [-22, -42], [-10, -36], [-2, -48], [8, -37], [20, -43], [24, -28], [36, -26], [34, -2], [20, -16], [0, -12], [-20, -16]], 3)),
      h: s => weiss(s.vieleck([[-34, 6], [-36, -24], [-25, -27], [-22, -42], [-10, -36], [-2, -48], [8, -37], [20, -43], [24, -28], [36, -26], [34, 6], [24, 24], [0, 28], [-24, 24]], 3)),
      s: s => weiss(s.vieleck([[-34, 14], [-39, -12], [-30, -24], [-30, -38], [-16, -37], [-8, -49], [2, -39], [16, -44], [20, -30], [33, -24], [30, -12], [10, -10], [2, 6], [-10, 16]], 3))
    },
    wuschel: {
      v: s => weiss(s.klecks(0, -20, 37, 22, { saat: 4, beulen: 9, staerke: 0.2 })), h: s => weiss(s.klecks(0, -6, 37, 36, { saat: 6, beulen: 10, staerke: 0.14 })),
      s: s => weiss(s.klecks(-8, -14, 33, 28, { saat: 8, beulen: 9, staerke: 0.18 }))
    }
  };
  const f = A[stil] || A.kurz; return f[sicht] || null;
}

// ---------- Gesicht (nicht eingefärbt) ----------
const AUGE = STIL.linie;
export const AUGEN = {
  offen: { v: s => { wangen(s); s.punkt(-11, 4, 3.6, AUGE).punkt(11, 4, 3.6, AUGE); }, s: s => { s.punkt(20, 12, 4.5, 'rgba(230,110,100,0.3)').punkt(15, 4, 3.6, AUGE); } },
  gross: { v: s => { wangen(s); s.punkt(-11, 4, 4.8, AUGE).punkt(11, 4, 4.8, AUGE).punkt(-12.2, 2.6, 1.5, '#fff').punkt(9.8, 2.6, 1.5, '#fff'); }, s: s => { s.punkt(15, 4, 4.8, AUGE).punkt(14, 2.6, 1.5, '#fff'); } },
  zu: { v: s => { wangen(s); s.zug([[-15, 4], [-11, 6.5], [-7, 4]], true).zug([[7, 4], [11, 6.5], [15, 4]], true).ritze(AUGE, 2.6, 1); }, s: s => s.zug([[11, 4], [15, 6.5], [19, 4]], true).ritze(AUGE, 2.6, 1) },
  froh: { v: s => { wangen(s, 0.45); s.zug([[-15, 6], [-11, 2], [-7, 6]], true).zug([[7, 6], [11, 2], [15, 6]], true).ritze(AUGE, 2.8, 1); }, s: s => s.zug([[11, 6], [15, 2], [19, 6]], true).ritze(AUGE, 2.8, 1) },
  traurig: { v: s => { s.punkt(-11, 5, 3.4, AUGE).punkt(11, 5, 3.4, AUGE); s.zug([[-17, -3], [-7, -6]]).zug([[7, -6], [17, -3]]).ritze(AUGE, 2.4, 0.9); }, s: s => { s.punkt(15, 5, 3.4, AUGE); s.zug([[9, -6], [19, -3]]).ritze(AUGE, 2.4, 0.9); } }
};
function wangen(s, a = 0.3) { s.punkt(-19, 12, 5, `rgba(230,110,100,${a})`).punkt(19, 12, 5, `rgba(230,110,100,${a})`); }
const MUNDF = '#6b2f2a';
export const MUENDER = {
  neutral: { v: s => s.zug([[-5, 15], [0, 17], [5, 15]], true).ritze(AUGE, 2.4, 0.9), s: s => s.zug([[17, 16], [23, 16]]).ritze(AUGE, 2.4, 0.9) },
  laecheln: { v: s => s.zug([[-8, 13], [0, 19], [8, 13]], true).ritze(AUGE, 2.6, 1), s: s => s.zug([[14, 14], [20, 18], [25, 15]], true).ritze(AUGE, 2.6, 1) },
  o: { v: s => s.ellipse(0, 16, 4.2, 5.4).male(MUNDF, { breite: 1.6, volumen: 0 }), s: s => s.ellipse(22, 16, 3.4, 5).male(MUNDF, { breite: 1.6, volumen: 0 }) },
  offen: { v: s => s.pfad(p => { p.moveTo(-8, 13); p.quadraticCurveTo(0, 26, 8, 13); p.closePath(); }).male(MUNDF, { breite: 1.6, volumen: 0 }), s: s => s.pfad(p => { p.moveTo(15, 13); p.quadraticCurveTo(21, 25, 26, 13); p.closePath(); }).male(MUNDF, { breite: 1.6, volumen: 0 }) },
  traurig: { v: s => s.zug([[-6, 18], [0, 14], [6, 18]], true).ritze(AUGE, 2.4, 1), s: s => s.zug([[16, 18], [21, 15], [25, 18]], true).ritze(AUGE, 2.4, 1) },
  strich: { v: s => s.zug([[-5, 16], [5, 16]]).ritze(AUGE, 2.4, 0.9), s: s => s.zug([[17, 16], [23, 16]]).ritze(AUGE, 2.4, 0.9) }
};

// ---------- Zubehör ----------
// wo: 'kopf' (dreht sich mit dem Kopf) oder 'rumpf' (sitzt am Oberkörper, Nullpunkt = Hüftmitte).
// ton: 'haar' | 'oberteil' | eine Farbe im Aussehen | nichts (eigene feste Farben).  vor: true = liegt über dem Gesicht
export const ZUBEHOER = {
  brille: { wo: 'kopf', vor: true, v: s => { s.kreis(-11, 4, 8.5).kreis(11, 4, 8.5).ritze(AUGE, 2.6, 1); s.zug([[-2.5, 3], [2.5, 3]]).zug([[-19.5, 3], [-29, 1]]).zug([[19.5, 3], [29, 1]]).ritze(AUGE, 2.2, 1); }, s: s => { s.kreis(15, 4, 8.5).ritze(AUGE, 2.6, 1); s.zug([[6.5, 3], [-12, 1]]).ritze(AUGE, 2.2, 1); } },
  bart: { wo: 'kopf', ton: 'haar', v: s => weiss(s.pfad(p => { p.moveTo(-29, 6); p.quadraticCurveTo(-26, 34, 0, 35); p.quadraticCurveTo(26, 34, 29, 6); p.quadraticCurveTo(20, 12, 10, 10); p.quadraticCurveTo(0, 6, -10, 10); p.quadraticCurveTo(-20, 12, -29, 6); p.closePath(); }, [-29, 6, 29, 35])), s: s => weiss(s.pfad(p => { p.moveTo(-4, 10); p.quadraticCurveTo(2, 34, 22, 33); p.quadraticCurveTo(33, 28, 31, 12); p.quadraticCurveTo(22, 8, 14, 12); p.quadraticCurveTo(6, 14, -4, 10); p.closePath(); }, [-4, 8, 33, 34])) },
  schnurrbart: { wo: 'kopf', ton: 'haar', v: s => weiss(s.pfad(p => { p.moveTo(-12, 12); p.quadraticCurveTo(0, 6, 12, 12); p.quadraticCurveTo(6, 15, 0, 12); p.quadraticCurveTo(-6, 15, -12, 12); p.closePath(); }, [-12, 8, 12, 15]), { breite: 2.5 }), s: s => weiss(s.ellipse(22, 12, 8, 3.5, 0.2), { breite: 2.5 }) },
  muetze: { wo: 'kopf', ton: 'muetze', ueberHaar: true,
    v: s => { weiss(s.pfad(p => { p.moveTo(-35, -8); p.bezierCurveTo(-38, -54, 38, -54, 35, -8); p.closePath(); }, [-35, -44, 35, -8])); weiss(s.rund(-37, -17, 74, 13, 6)); weiss(s.kreis(0, -46, 7)); },
    h: s => { weiss(s.pfad(p => { p.moveTo(-35, -6); p.bezierCurveTo(-38, -54, 38, -54, 35, -6); p.closePath(); }, [-35, -44, 35, -6])); weiss(s.rund(-37, -15, 74, 13, 6)); weiss(s.kreis(0, -46, 7)); },
    s: s => { weiss(s.pfad(p => { p.moveTo(-35, -6); p.bezierCurveTo(-40, -54, 36, -56, 34, -10); p.closePath(); }, [-35, -44, 35, -6])); weiss(s.rund(-37, -17, 73, 13, 6)); weiss(s.kreis(-4, -47, 7)); } },
  kappe: { wo: 'kopf', ton: 'muetze', ueberHaar: true,
    v: s => { weiss(s.pfad(p => { p.moveTo(-34, -10); p.bezierCurveTo(-36, -50, 36, -50, 34, -10); p.closePath(); }, [-34, -42, 34, -10])); weiss(s.rund(-30, -16, 60, 10, 5)); },
    h: s => { weiss(s.pfad(p => { p.moveTo(-34, -8); p.bezierCurveTo(-36, -50, 36, -50, 34, -8); p.closePath(); }, [-34, -42, 34, -8])); s.rund(-8, -14, 16, 6, 3).ritze(AUGE, 2, 0.6); },
    s: s => { weiss(s.rund(24, -19, 30, 9, 4)); weiss(s.pfad(p => { p.moveTo(-34, -8); p.bezierCurveTo(-38, -50, 34, -54, 33, -12); p.closePath(); }, [-34, -42, 34, -8])); } },
  kopfhoerer: { wo: 'kopf', ueberHaar: true,
    v: s => { s.pfad(p => p.arc(0, 0, 35, Math.PI * 1.08, Math.PI * 1.92)).ziehe('#45434b', 5); s.rund(-41, -9, 12, 24, 5).male('#45434b'); s.rund(29, -9, 12, 24, 5).male('#45434b'); },
    h: s => { s.pfad(p => p.arc(0, 0, 35, Math.PI * 1.08, Math.PI * 1.92)).ziehe('#45434b', 5); s.rund(-41, -9, 12, 24, 5).male('#45434b'); s.rund(29, -9, 12, 24, 5).male('#45434b'); },
    s: s => { s.pfad(p => p.arc(-4, 0, 35, Math.PI * 1.25, Math.PI * 1.6)).ziehe('#45434b', 5); s.rund(-17, -10, 22, 26, 9).male('#45434b'); s.kreis(-6, 3, 5).ritze('#8d9096', 2, 1); } },
  kapuze: { wo: 'rumpf', ton: 'oberteil',
    v: s => { weiss(s.ellipse(0, -47, 19, 8)); s.zug([[-6, -42], [-6, -30]]).zug([[6, -42], [6, -30]]).ritze(STIL.papier, 2.4, 1); },
    h: s => weiss(s.pfad(p => { p.moveTo(-20, -50); p.quadraticCurveTo(0, -58, 20, -50); p.quadraticCurveTo(18, -24, 0, -22); p.quadraticCurveTo(-18, -24, -20, -50); p.closePath(); }, [-20, -56, 20, -22])),
    s: s => weiss(s.pfad(p => { p.moveTo(-6, -52); p.quadraticCurveTo(-26, -50, -22, -30); p.quadraticCurveTo(-10, -26, -4, -40); p.closePath(); }, [-24, -52, -4, -28])) },
  jackett: { wo: 'rumpf',
    v: s => { s.vieleck([[-9, -51], [9, -51], [3, -14], [0, -8], [-3, -14]], 2).male(STIL.papier, { breite: 2.5 }); s.zug([[-9, -50], [-5, -22], [0, -8]]).zug([[9, -50], [5, -22], [0, -8]]).ritze(AUGE, 2.4, 0.8); s.punkt(0, 0, 2, AUGE); },
    s: s => { s.vieleck([[8, -50], [17, -48], [17, -20], [12, -16]], 2).male(STIL.papier, { breite: 2.5 }); } },
  krawatte: { wo: 'rumpf', v: s => { s.vieleck([[-4, -50], [4, -50], [5, -22], [0, -15], [-5, -22]], 1).male('#b6463f', { breite: 2.2 }); }, s: s => { s.rund(13, -48, 5, 30, 2).male('#b6463f', { breite: 2.2 }); } },
  schuerze: { wo: 'rumpf', v: s => { s.rund(-18, -38, 36, 46, 5).male(STIL.papier, { breite: 2.5, material: 'stoff' }); s.zug([[-12, -38], [-16, -50]]).zug([[12, -38], [16, -50]]).ritze(STIL.papier, 3, 1); s.rund(-8, -14, 16, 10, 2).ritze(AUGE, 2, 0.5); }, h: s => { s.zug([[-25, -22], [25, -22]]).ritze(STIL.papier, 3, 1); s.kreis(0, -22, 4).male(STIL.papier, { breite: 2 }); }, s: s => { s.rund(8, -38, 10, 46, 4).male(STIL.papier, { breite: 2.5 }); } },
  schild: { wo: 'rumpf', v: s => { s.rund(8, -40, 13, 9, 2).male(STIL.papier, { breite: 2 }); s.zug([[10.5, -35.5], [18.5, -35.5]]).ritze(AUGE, 1.6, 0.6); }, s: s => { s.rund(12, -40, 6, 9, 2).male(STIL.papier, { breite: 2 }); } },
  schal: { wo: 'rumpf', ton: 'schal', v: s => { weiss(s.rund(-19, -54, 38, 13, 6)); weiss(s.rund(4, -46, 12, 30, 4)); }, h: s => weiss(s.rund(-19, -54, 38, 13, 6)), s: s => { weiss(s.rund(-15, -54, 30, 13, 6)); weiss(s.rund(6, -46, 11, 28, 4)); } },
  kette: { wo: 'rumpf', v: s => { s.zug([[-10, -48], [0, -36], [10, -48]], true).ritze('#e2b54e', 2.4, 1); s.punkt(0, -37, 3.4, '#e2b54e'); } },
  rucksack: { wo: 'rumpf', ton: 'rucksack', hinten: true,
    v: s => { s.zug([[-15, -50], [-17, -20]]).zug([[15, -50], [17, -20]]).ritze('#4a4860', 5, 1); },
    h: s => { weiss(s.rund(-19, -48, 38, 44, 11)); s.rund(-11, -24, 22, 15, 5).ritze(AUGE, 2.2, 0.6); s.zug([[-10, -40], [10, -40]]).ritze(AUGE, 2.2, 0.6); },
    s: s => weiss(s.rund(-32, -46, 20, 42, 9)) },
  tasche: { wo: 'rumpf', v: s => { s.zug([[14, -50], [-20, -6]]).ritze('#8a5a34', 4, 1); s.rund(-30, -10, 20, 18, 5).male('#b9824c', { breite: 2.5 }); }, h: s => { s.zug([[-14, -50], [20, -6]]).ritze('#8a5a34', 4, 1); s.rund(12, -10, 20, 18, 5).male('#b9824c', { breite: 2.5 }); }, s: s => { s.rund(-8, -10, 20, 18, 5).male('#b9824c', { breite: 2.5 }); } }
};
