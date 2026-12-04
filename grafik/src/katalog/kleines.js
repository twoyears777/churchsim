// Katalog: Kleines – Gegenstände für die Hand und Zeichen über dem Kopf.
// Hand-Gegenstände: Nullpunkt (0,0) ist die Hand. Zeichen: Nullpunkt ist die Mitte der Sprechblase.
import { F } from './farben.js';
import { STIL } from '../stift.js';

function blase(s, fn, farbe = F.papier) { s.vieleck([[-6, 16], [6, 16], [0, 26]], 2).kreis(0, 0, 20).male(farbe, { breite: 3.5 }); fn(s); }
// Aufgespannter Regenschirm: wird am Körper getragen (amKoerper), das Dach schwebt über dem Kopf, der Griff liegt seitlich in der Hand.
function schirmAuf(id, name, farbe) {
  return { id, name, kategorie: 'hand', amKoerper: true, feld: [-90, -170, 90, 40], beschreibung: 'Aufgespannter Regenschirm über dem Kopf (Passanten bei Regen).',
    teile: { haupt(s) {
      s.zug([[18, 22], [4, -100]]).ziehe('#4a3a30', 3.5);                                   // Stock
      s.pfad(p => p.arc(23, 22, 5, 0, Math.PI)).ritze(STIL.linie, 3, 1);                  // Griff-Bogen
      const y = -100, b = 66, h = 38;
      s.pfad(p => { p.moveTo(-b, y); p.bezierCurveTo(-b, y - h * 1.3, b, y - h * 1.3, b, y); for (let i = 0; i < 6; i++) { const x0 = b - i * b / 3; p.quadraticCurveTo(x0 - b / 6, y - 12, x0 - b / 3, y); } p.closePath(); }, [-b, y - h, b, y]).male(farbe, { breite: 3.5 });
      for (const x of [-b / 3, b / 3]) s.zug([[x * 0.35, y - h * 0.95], [x, y - 2]]).ritze(STIL.linie, 2, 0.35);   // Speichen-Nähte
      s.pfad(p => { p.moveTo(-b * 0.6, y - h * 0.45); p.quadraticCurveTo(-b * 0.3, y - h * 0.95, b * 0.05, y - h * 0.98); }).ritze('#ffffff', 5, 0.35);   // Glanz
      s.kreis(0, y - h * 0.98, 4).male('#4a3a30', { breite: 2 });                          // Spitze
    } } };
}
export const KLEINES = [
  schirmAuf('schirm_rot', 'Regenschirm (rot, offen)', F.stoffRot), schirmAuf('schirm_blau', 'Regenschirm (blau, offen)', F.stoffBlau), schirmAuf('schirm_gelb', 'Regenschirm (gelb, offen)', F.stoffGelb), schirmAuf('schirm_dunkel', 'Regenschirm (dunkel, offen)', '#3d4552'),
  { id: 'tasse', name: 'Kaffeetasse', kategorie: 'hand', beschreibung: 'Weiße Tasse mit Kaffee.', teile: { haupt(s) { s.pfad(p => p.arc(9, -3, 5, -1.3, 1.3)).ritze(STIL.linie, 2.6, 1); s.rund(-8, -11, 16, 15, 4).male(F.papier, { breite: 3 }); s.ellipse(0, -10, 6, 2.4).male(F.kaffee, { linie: false, volumen: 0 }); } } },
  { id: 'becher', name: 'Pappbecher', kategorie: 'hand', beschreibung: 'Pappbecher mit Deckel.', teile: { haupt(s) { s.vieleck([[-7, -14], [7, -14], [5.5, 4], [-5.5, 4]], 2).male('#d9b98a', { breite: 3 }); s.rund(-8.5, -17, 17, 5, 2).male(F.papier, { breite: 2.5 }); } } },
  { id: 'bibel', name: 'Bibel', kategorie: 'hand', beschreibung: 'Dunkles Buch mit goldenem Kreuz.', teile: { haupt(s) { s.rund(-10, -16, 20, 26, 3).male('#5b3a29', { breite: 3 }); s.zug([[0, -10], [0, 4]]).zug([[-4, -5], [4, -5]]).ritze(F.gold, 2.2, 1); s.zug([[8, -14], [8, 8]]).ritze(F.papier, 2, 0.9); } } },
  { id: 'liederheft', name: 'Liederheft', kategorie: 'hand', beschreibung: 'Blaues Heft.', teile: { haupt(s) { s.rund(-9, -13, 18, 22, 2).male(F.stoffBlau, { breite: 3 }); s.rund(-5, -8, 10, 3.5, 1).male(F.papier, { linie: false, volumen: 0 }); } } },
  { id: 'flyer', name: 'Flyer', kategorie: 'hand', beschreibung: 'Ein kleiner Stapel bunter Zettel.', teile: { haupt(s) { s.in(2, -2, 0.2, t => t.rund(-8, -12, 16, 20, 2).male('#fff3a8', { breite: 2.5 })); s.rund(-8, -13, 16, 20, 2).male(F.papier, { breite: 2.5 }); s.rund(-5, -10, 10, 5, 1).male(F.rot, { linie: false, volumen: 0 }); s.zug([[-5, -1], [5, -1]]).zug([[-5, 3], [3, 3]]).ritze(STIL.linie, 1.3, 0.5); } } },
  { id: 'karton', name: 'Karton', kategorie: 'hand', beschreibung: 'Pappkarton, mit beiden Händen getragen: figur.halte("karton", "beide").', teile: { haupt(s) { s.rund(-22, -22, 44, 34, 4).male('#c9a15a', { breite: 3.5 }); s.rund(-25, -27, 50, 9, 3).male('#d9b46a', { breite: 3 }); s.rund(-5, -27, 10, 16, 1).male('#e8d7a8', { linie: false, volumen: 0 }); } } },
  { id: 'mikro', name: 'Handmikrofon', kategorie: 'hand', beschreibung: 'Mikrofon für die Hand.', teile: { haupt(s) { s.rund(-3, -10, 6, 18, 2).male(F.metallDunkel, { breite: 2.5 }); s.kreis(0, -14, 6).male(F.metall, { breite: 2.5, material: 'metall' }); } } },
  { id: 'trommelstoecke', name: 'Trommelstöcke', kategorie: 'hand', beschreibung: 'Ein Trommelstock.', teile: { haupt(s) { s.zug([[0, 2], [6, -30]]).ziehe(F.holzHell, 3.2); } } },
  { id: 'einkaufstuete', name: 'Einkaufstüte', kategorie: 'hand', beschreibung: 'Volle Papiertüte.', teile: { haupt(s) { s.pfad(p => p.arc(0, 2, 7, Math.PI, 0)).ritze(STIL.linie, 2.4, 1); s.vieleck([[-12, 2], [12, 2], [10, 28], [-10, 28]], 3).male('#d9b98a', { breite: 3 }); s.kreis(-4, 2, 5).male(F.gruen, { breite: 2 }); s.kreis(5, 1, 4.5).male(F.rot, { breite: 2 }); } } },
  { id: 'regenschirm', name: 'Regenschirm', kategorie: 'hand', beschreibung: 'Zugeklappter Schirm.', teile: { haupt(s) { s.zug([[0, -8], [0, 30]]).ziehe(F.stoffLila, 6); s.pfad(p => p.arc(4, -8, 4, Math.PI, 0)).ritze(STIL.linie, 2.6, 1); } } },

  { id: 'zeichen_wc', name: 'Zeichen: Toilette', kategorie: 'zeichen', beschreibung: 'Rotes WC-Zeichen (dringend).', teile: { haupt(s) { blase(s, t => t.text('WC', 0, 1, 17, F.papier), '#d2463f'); } } },
  { id: 'zeichen_ausruf', name: 'Zeichen: Achtung', kategorie: 'zeichen', beschreibung: 'Gelbes Ausrufezeichen.', teile: { haupt(s) { blase(s, t => t.text('!', 0, 1, 26), F.gelb); } } },
  { id: 'zeichen_frage', name: 'Zeichen: Frage', kategorie: 'zeichen', beschreibung: 'Fragezeichen.', teile: { haupt(s) { blase(s, t => t.text('?', 0, 1, 24)); } } },
  { id: 'zeichen_herz', name: 'Zeichen: Herz', kategorie: 'zeichen', beschreibung: 'Herz in einer Blase.', teile: { haupt(s) { blase(s, t => t.pfad(p => { p.moveTo(0, 9); p.bezierCurveTo(-17, -3, -7, -15, 0, -5); p.bezierCurveTo(7, -15, 17, -3, 0, 9); p.closePath(); }, [-12, -12, 12, 9]).male(F.rot, { breite: 2 })); } } },
  { id: 'zeichen_kaffee', name: 'Zeichen: Kaffee', kategorie: 'zeichen', beschreibung: 'Wunsch nach Kaffee.', teile: { haupt(s) { blase(s, t => { t.pfad(p => p.arc(8, 2, 4.5, -1.3, 1.3)).ritze(STIL.linie, 2.2, 1); t.rund(-8, -5, 15, 13, 3).male(F.papier, { breite: 2.5 }); t.zug([[-3, -9], [-1, -13]]).zug([[3, -9], [5, -13]]).ritze(STIL.linie, 1.6, 0.6); }, '#f2e3c4'); } } },
  { id: 'zeichen_geld', name: 'Zeichen: Geld', kategorie: 'zeichen', beschreibung: 'Münze.', teile: { haupt(s) { s.kreis(0, 0, 16).male(F.gelb, { breite: 3.5, material: 'metall' }); s.text('€', 0, 1, 20, '#8a6520'); } } },
  { id: 'zeichen_punkte', name: 'Zeichen: Gespräch', kategorie: 'zeichen', beschreibung: 'Drei Punkte (redet).', teile: { haupt(s) { blase(s, t => t.punkt(-9, 0, 3, STIL.linie).punkt(0, 0, 3, STIL.linie).punkt(9, 0, 3, STIL.linie)); } } },
  { id: 'zeichen_note', name: 'Zeichen: Musik', kategorie: 'zeichen', beschreibung: 'Note in einer Blase.', teile: { haupt(s) { blase(s, t => t.text('♪', 0, 1, 24, F.stoffLila)); } } },
  { id: 'zeichen_stern', name: 'Zeichen: Aufstieg', kategorie: 'zeichen', beschreibung: 'Stern für einen Level-Aufstieg.', teile: { haupt(s) { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 20, w = i / 10 * 6.2832 - 1.5708; p.push([Math.cos(w) * r, Math.sin(w) * r]); } s.vieleck(p, 3).male(F.gelb, { breite: 3.5 }); } } }
];
