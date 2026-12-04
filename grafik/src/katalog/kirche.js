// Katalog: Gottesdienstraum – Stühle, Kanzel, Altar, Deko, Instrumente, Ton-Technik.
// Aufbau eines Eintrags siehe docs/katalog.md. Kurz:
//   teile:   Zeichen-Anleitungen (s = Stift, v = Variante). 100 Punkte = 1 Kästchen, (0,0) = Standpunkt unten Mitte.
//   aufbau:  optional – setzt Teile zusammen und bewegt sie (m = Maler, d = Ding, t = Zeit in Sekunden).
//   schatten:{ b, h, hoehe } Bodenschatten.   zustand: Startwerte für d.z.   stufen: Anzahl Verbesserungsstufen (v.stufe).
import { F, BUNT } from './farben.js';
import { dunkler, heller } from '../basis.js';
import { EBENE } from '../welt.js';
import { STIL } from '../stift.js';

const stufeFarbe = (v, liste) => liste[Math.min(liste.length, v.stufe || 1) - 1];
function beine(s, xs, y0, y1, farbe, b = 7) { for (const x of xs) s.rund(x - b / 2, y0, b, y1 - y0, 2).male(farbe, { breite: 3 }); }
function stativ(s, y0, y1, breite = 22) { s.zug([[0, y0], [0, y1 - 8]]).ziehe(F.metallDunkel, 4); s.zug([[-breite, y1], [0, y1 - 12], [breite, y1]]).ziehe(F.metallDunkel, 4); }

export const KIRCHE = [
  {
    id: 'stuhl', name: 'Stuhl', kategorie: 'gottesdienst', groesse: [1, 1], stufen: 5, drehbar: true, sitzplatz: true,
    beschreibung: 'Ein Modell je Stufe, alle Stühle einer Stufe sehen gleich aus: 1 Klappstuhl, 2 Holzstuhl, 3 Polsterstuhl, 4 Komfortstuhl (dickes Polster, Armlehnen), 5 Ehrenstuhl (edel, Gold). Blickrichtung über d.dreh: 0 zur Kamera (unten), 1 rechts, 2 weg (oben), 3 links. v.farbe färbt den Klappstuhl (Stufe 1) auf Wunsch um.',
    schatten: { b: 64, h: 30, hoehe: 22, eckig: true },
    teile: {
      sitz(s, v) {
        const [f, pol] = stuhlFarben(v);
        beine(s, [-21, 21], -16, 6, dunkler(f, 0.3)); beine(s, [-17, 17], -26, -6, dunkler(f, 0.4), 6);
        s.rund(-26, -36, 52, 24, 7).male(f, { material: (v.stufe || 1) >= 2 ? 'holz' : undefined });
        if (pol) s.rund(-21, -34, 42, 18, 6).male(pol, { breite: 2.5, material: 'stoff' });
        s.rund(-26, -17, 52, 7, 3).male(dunkler(f, 0.22), { breite: 3 });
        if ((v.stufe || 1) >= 4) for (const x of [-32, 24]) s.rund(x, -48, 8, 32, 4).male(dunkler(f, 0.08), { breite: 2.5, material: 'holz' });   // Armlehnen
      },
      lehne(s, v) {
        const [f, pol] = stuhlFarben(v), st = v.stufe || 1;
        s.rund(-24, -62, 48, 34, st >= 4 ? 12 : 8).male(f, { material: st >= 2 ? 'holz' : undefined });
        if (st === 1) { s.rund(-17, -55, 34, 8, 3).rund(-17, -42, 34, 8, 3).ritze(dunkler(f, 0.5), 2.4, 0.6); }
        else if (pol) s.rund(-18, -57, 36, 24, 7).male(pol, { breite: 2.5, material: 'stoff' });
        else { s.rund(-15, -56, 7, 22, 3).rund(-3.5, -56, 7, 22, 3).rund(8, -56, 7, 22, 3).male(dunkler(f, 0.35), { breite: 2, volumen: 0 }); }
        if (st >= 5) s.rund(-24, -66, 48, 8, 4).male(F.gold, { breite: 2.5, material: 'metall' });
      },
      seite(s, v) {
        const [f, pol] = stuhlFarben(v);
        beine(s, [-16, 18], -16, 6, dunkler(f, 0.3)); s.rund(-22, -74, 10, 62, 4).male(f);
        s.rund(-22, -36, 46, 22, 7).male(f); if (pol) s.rund(-10, -35, 30, 15, 5).male(pol, { breite: 2.5 });
        if ((v.stufe || 1) >= 4) s.rund(-18, -52, 40, 7, 3).male(dunkler(f, 0.08), { breite: 2.5 });   // Armlehne
      }
    },
    aufbau(m, d) {
      const r = d.dreh | 0;
      if (r === 0) { m.teil('lehne', 0, 0, { tiefe: -0.06 }); m.teil('sitz', 0, 0, { tiefe: -0.04 }); }        // Blick zur Kamera: Lehne hinten
      else if (r === 2) { m.teil('sitz', 0, 0, { tiefe: -0.04 }); m.teil('lehne', 0, 14, { tiefe: 0.05 }); }      // Blick weg: Lehne verdeckt den Rücken
      else m.teil('seite', 0, 0, { tiefe: -0.04, sx: r === 1 ? 1 : -1 });
    }
  },
  {
    id: 'kanzel', name: 'Kanzel', kategorie: 'gottesdienst', groesse: [1, 1], schatten: { b: 80, h: 34, hoehe: 40, eckig: true },
    beschreibung: 'Holzpult mit Leselampe, Zettelstapel und Wasserglas.',
    teile: {
      haupt(s) {
        s.rund(-30, -62, 60, 68, 8).male(F.holzDunkel, { material: 'holz' }); s.rund(-20, -50, 40, 44, 5).ritze(F.holzEdel, 2.6, 0.7);
        s.zug([[0, -44], [0, -20]]).zug([[-9, -35], [9, -35]]).ziehe(F.gold, 3.5, { linie: false });
        s.rund(-37, -76, 74, 18, 6).male(F.holz, { material: 'holz' });
        s.in(-10, -80, -0.08, t => t.rund(-13, -7, 26, 13, 2).male(F.papier, { breite: 2.5 })); s.zug([[-18, -82], [-4, -83]]).zug([[-18, -79], [-8, -80]]).ritze(STIL.linie, 1.4, 0.5);
        s.rund(17, -88, 10, 14, 3).male(F.glas, { breite: 2.5, material: 'glas' });
        s.zug([[-30, -76], [-34, -96], [-24, -100]], true).ziehe(F.metallDunkel, 3); s.rund(-28, -104, 14, 8, 3).male(F.licht, { breite: 2.5 });
      }
    },
    aufbau(m, d) { m.teil('haupt'); if (m.nacht > 0.3) m.licht(-20, -80, 1.1, F.licht, 0.8); }
  },
  {
    id: 'altar', name: 'Altar', kategorie: 'gottesdienst', groesse: [2, 1], zustand: { kerzen: true }, schatten: { b: 170, h: 40, hoehe: 40, eckig: true },
    beschreibung: 'Holztisch mit weißem Tuch, Kreuz und zwei Kerzen. Die Kerzen brennen, solange d.z.kerzen wahr ist.',
    teile: {
      haupt(s) {
        s.rund(-78, -46, 156, 52, 7).male(F.holz, { material: 'holz' });
        s.rund(-84, -58, 168, 30, 7).male(F.papier, { material: 'stoff' });
        s.vieleck([[-34, -30], [34, -30], [0, -6]], 3).male(F.papier, { breite: 3 }); s.zug([[0, -27], [0, -14]]).zug([[-5, -22], [5, -22]]).ziehe(F.gold, 2.6, { linie: false });
        s.rund(-6, -112, 12, 58, 3).rund(-20, -98, 40, 11, 3).male(F.holzDunkel, { material: 'holz' });
        for (const x of [-58, 58]) { s.rund(x - 9, -62, 18, 7, 3).male(F.gold, { breite: 2.5 }); s.rund(x - 5.5, -88, 11, 27, 3).male(F.papier, { breite: 3 }); }
      },
      flamme(s) { s.pfad(p => { p.moveTo(0, -14); p.quadraticCurveTo(8, -2, 0, 4); p.quadraticCurveTo(-8, -2, 0, -14); }, [-6, -14, 6, 4]).male(F.flamme, { breite: 2.2 }); s.ellipse(0, -1, 2.4, 4).male('#fff3b0', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) {
      m.teil('haupt');
      if (d.z.kerzen) for (const x of [-58, 58]) { const f = 1 + Math.sin(t * 9 + x + d.saat) * 0.08 + Math.sin(t * 23 + x) * 0.05; m.teil('flamme', x, -92, { sx: 2 - f, sy: f, dreh: Math.sin(t * 7 + x) * 0.08 }); m.bild('sys/licht', x, -96, { sx: 0.3, ebene: EBENE.leucht, ton: F.flamme, alpha: 0.35 * f }); m.licht(x, -80, 1.6, '#ffc873', 0.75 * f); }
    }
  },
  {
    id: 'blumen', name: 'Blumen', kategorie: 'deko', groesse: [1, 1], schatten: { b: 44, h: 20, hoehe: 20 },
    beschreibung: 'Vase mit buntem Strauß, wiegt sich ganz leicht.',
    teile: {
      vase(s) { s.vieleck([[-12, -30], [12, -30], [15, 2], [-15, 2]], 5).male('#7fb6c9', { material: 'glas' }); },
      strauss(s) {
        s.zug([[-2, 0], [-12, -22]]).zug([[0, 0], [2, -30]]).zug([[2, 0], [14, -20]]).ziehe(F.laubDunkel, 3, { linie: false });
        for (const [x, y, f] of [[-14, -26, F.rot], [14, -24, F.gelb], [2, -38, F.rosa], [-3, -18, F.papier], [10, -36, F.orange]]) { s.kreis(x, y, 9).male(f, { breite: 3 }); s.punkt(x, y, 3, '#b5651d'); }
        s.ellipse(-16, -8, 8, 4, 0.5).ellipse(17, -6, 8, 4, -0.5).male(F.laub, { breite: 2.5 });
      }
    },
    aufbau(m, d, t) { m.teil('strauss', 0, -30, { dreh: Math.sin(t * 1.1 + d.saat) * 0.04 }); m.teil('vase'); }
  },
  {
    id: 'gruenpflanze', name: 'Grünpflanze', kategorie: 'deko', groesse: [1, 1], schatten: { b: 60, h: 26, hoehe: 30 },
    beschreibung: 'Große Topfpflanze. Ein Blatt hängt herunter.',
    teile: {
      topf(s) { s.vieleck([[-20, -28], [20, -28], [15, 4], [-15, 4]], 4).male(F.ton); s.rund(-23, -33, 46, 10, 4).male(dunkler(F.ton, 0.12)); },
      laub(s) {
        s.zug([[22, 2], [34, 12], [38, 26]], true).ziehe(F.laubDunkel, 3, { linie: false }); s.ellipse(38, 26, 12, 6.5, 1.1).male(F.laub, { breite: 3 });
        s.bausch([[-20, -22, 19], [18, -26, 20], [0, -46, 22], [-4, -18, 18], [24, -6, 13], [-22, -2, 12]]).male(F.laub, { material: 'laub' });
        s.bausch([[-6, -48, 9], [14, -32, 8]]).male(F.laubHell, { linie: false, volumen: 0 });
      }
    },
    aufbau(m, d, t) { m.teil('laub', 0, -34, { dreh: Math.sin(t * 0.9 + d.saat) * 0.025 }); m.teil('topf'); }
  },
  {
    id: 'gitarre', name: 'Gitarre', kategorie: 'instrumente', groesse: [1, 1], stufen: 3, zustand: { gespielt: false }, schatten: { b: 46, h: 20, hoehe: 12 },
    beschreibung: 'Steht auf einem Ständer. Wird sie gespielt (d.z.gespielt), verschwindet sie vom Ständer – die Figur hält sie.',
    teile: {
      staender(s) { s.zug([[-16, 4], [0, -34], [16, 4]]).ziehe(F.metallDunkel, 4); s.zug([[-8, -8], [8, -8]]).ziehe(F.metallDunkel, 3.5); },
      haupt(s, v) { gitarreZeichnen(s, stufeFarbe(v, ['#d9953f', '#c97a34', '#8f4a2a']), false); },
      hand(s, v) { s.in(-14, 20, -1.05, t => gitarreZeichnen(t, '#d9953f', false, 0)); }
    },
    amKoerper: true,
    aufbau(m, d) { m.teil('staender'); if (!d.z.gespielt) m.teil('haupt', 2, -6, { dreh: 0.12 }); }
  },
  {
    id: 'egitarre', name: 'E-Gitarre', kategorie: 'instrumente', groesse: [1, 1], stufen: 3, zustand: { gespielt: false }, schatten: { b: 46, h: 20, hoehe: 12 },
    beschreibung: 'Rote E-Gitarre auf Ständer, daneben ein kleiner Verstärker.',
    teile: {
      staender(s) { s.zug([[-16, 4], [0, -34], [16, 4]]).ziehe(F.metallDunkel, 4); s.rund(18, -26, 26, 30, 5).male(F.metallDunkel); s.kreis(31, -10, 8).male('#5c5a62', { breite: 2.5 }); s.punkt(24, -21, 2, F.rot); },
      haupt(s, v) { gitarreZeichnen(s, stufeFarbe(v, ['#c23b5a', '#3b6fc2', '#e8e2d6']), true); },
      hand(s) { s.in(-14, 20, -1.05, t => gitarreZeichnen(t, '#c23b5a', true, 0)); }
    },
    amKoerper: true,
    aufbau(m, d) { m.teil('staender'); if (!d.z.gespielt) m.teil('haupt', 2, -6, { dreh: 0.12 }); }
  },
  {
    id: 'bass', name: 'Bass', kategorie: 'instrumente', groesse: [1, 1], stufen: 3, zustand: { gespielt: false }, schatten: { b: 46, h: 20, hoehe: 12 },
    beschreibung: 'Blauer E-Bass mit langem Hals auf Ständer.',
    teile: {
      staender(s) { s.zug([[-16, 4], [0, -34], [16, 4]]).ziehe(F.metallDunkel, 4); },
      haupt(s, v) { gitarreZeichnen(s, stufeFarbe(v, ['#3d5f8a', '#2f8a6a', '#2b2b33']), true, 0, 12); },
      hand(s) { s.in(-14, 20, -1.05, t => gitarreZeichnen(t, '#3d5f8a', true, 0, 12)); }
    },
    amKoerper: true,
    aufbau(m, d) { m.teil('staender'); if (!d.z.gespielt) m.teil('haupt', 2, -6, { dreh: 0.12 }); }
  },
  {
    id: 'keyboard', name: 'Keyboard', kategorie: 'instrumente', groesse: [2, 1], stufen: 3, schatten: { b: 120, h: 26, hoehe: 30, eckig: true },
    beschreibung: 'Keyboard auf Kreuzständer. Die Lämpchen blinken, wenn gespielt wird.', zustand: { gespielt: false },
    teile: {
      haupt(s, v) {
        s.zug([[-38, -40], [34, 4]]).zug([[38, -40], [-34, 4]]).ziehe(F.metallDunkel, 5);
        s.rund(-64, -62, 128, 30, 6).male(stufeFarbe(v, [F.metallDunkel, '#3a3f55', '#2b2b33']));
        s.rund(-57, -50, 114, 14, 2).male(F.papier, { breite: 2.5, volumen: 0 });
        for (let i = 0; i < 15; i++) { s.zug([[-57 + (i + 1) * 7.1, -50], [-57 + (i + 1) * 7.1, -36]]).ritze(STIL.linie, 1, 0.4); if (i % 7 !== 2 && i % 7 !== 6) s.c.fillStyle = F.schwarz, s.c.fillRect(-54 + i * 7.1 + 2.6, -50, 4.4, 8); }
        if ((v.stufe || 1) >= 2) s.rund(-20, -60, 40, 7, 2).male(F.bildschirm, { breite: 1.6 });
      },
      lampe(s) { s.kreis(0, 0, 2.6).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { m.teil('haupt'); const an = d.z.gespielt; for (let i = 0; i < 3; i++) m.teil('lampe', -54 + i * 8, -57, { ton: [F.gruen, F.gelb, F.rot][i], alpha: an ? 0.5 + 0.5 * Math.sin(t * (6 + i * 3) + i) : 0.35 }); }
  },
  {
    id: 'schlagzeug', name: 'Schlagzeug', kategorie: 'instrumente', groesse: [2, 2], stufen: 3, zustand: { gespielt: false }, schatten: { b: 170, h: 60, hoehe: 30 }, fuss: 0.3,
    beschreibung: 'Kleines Set: Bassdrum, zwei Toms, Snare, zwei Becken. Becken und Trommeln wippen beim Spielen.',
    teile: {
      toms(s, v) { const f = stufeFarbe(v, ['#b6463f', '#3b6fc2', '#2b2b33']); for (const x of [-30, 30]) { s.rund(x - 24, -80, 48, 30, 6).male(f, { material: 'metall' }); s.ellipse(x, -80, 24, 10).male(F.papier, { breite: 3 }); } },
      bass(s, v) { const f = stufeFarbe(v, ['#b6463f', '#3b6fc2', '#2b2b33']); s.kreis(0, -34, 40).male(f, { material: 'metall' }); s.kreis(0, -34, 30).male(F.papier, { breite: 3 }); s.kreis(0, -34, 9).ritze(STIL.linie, 2, 0.5); beine(s, [-34, 34], -8, 6, F.metallDunkel, 5); },
      becken(s) { s.ellipse(0, 0, 34, 12).male(F.gold, { material: 'metall' }); s.ellipse(0, -1, 7, 3).male(F.messing, { breite: 2 }); },
      stange(s) { s.zug([[0, 0], [0, 70]]).ziehe(F.metallDunkel, 3.5); s.zug([[-14, 78], [0, 62], [14, 78]]).ziehe(F.metallDunkel, 3.5); },
      snare(s) { s.rund(-22, -14, 44, 20, 5).male(F.metallHell, { material: 'metall' }); s.ellipse(0, -14, 22, 9).male(F.papier, { breite: 3 }); beine(s, [-12, 12], 4, 22, F.metallDunkel, 4); }
    },
    aufbau(m, d, t) {
      const an = d.z.gespielt, w = an ? Math.sin(t * 14) : 0, w2 = an ? Math.sin(t * 14 + 1.6) : 0;
      m.teil('stange', -78, -92); m.teil('stange', 80, -100);
      m.teil('toms', 0, -6 + (an ? Math.abs(w) * 1.5 : 0)); m.teil('bass', 0, 0, { sx: 1 + (an ? Math.max(0, w2) * 0.03 : 0) });
      m.teil('snare', -52, -22, { tiefe: 0.01 });
      m.teil('becken', -78, -94, { dreh: w * 0.1 }); m.teil('becken', 80, -102, { dreh: w2 * 0.12 });
      if (an) m.partikel('noten', 0, -120, 1.1);
    }
  },
  {
    id: 'mikrofon', name: 'Mikrofon', kategorie: 'instrumente', groesse: [1, 1], stufen: 3, schatten: { b: 34, h: 14, hoehe: 8 },
    beschreibung: 'Mikrofonständer mit rundem Fuß und Kabel.',
    teile: { haupt(s, v) { s.zug([[6, 2], [24, 8], [44, 2], [58, 10]], true).ziehe(F.gummi, 3, { linie: false }); s.ellipse(0, 0, 15, 6).male(F.metallDunkel); s.zug([[0, -2], [0, -96]]).ziehe(F.metallDunkel, 4); s.zug([[0, -96], [-13, -108]]).ziehe(F.metallDunkel, 4); s.kreis(-16, -112, 8).male(stufeFarbe(v, [F.metall, F.metallHell, F.gold]), { material: 'metall' }); } }
  },
  {
    id: 'klavier', name: 'Klavier', kategorie: 'instrumente', groesse: [2, 1], schatten: { b: 180, h: 46, hoehe: 60, eckig: true },
    beschreibung: 'Dunkles Holzklavier mit Notenheft und einer vergessenen Kaffeetasse obendrauf.',
    teile: {
      haupt(s) {
        s.rund(-86, -104, 172, 110, 8).male('#3b2a20', { material: 'holz' }); s.rund(-92, -112, 184, 14, 5).male('#4a362a', { material: 'holz' });
        s.rund(-86, -52, 172, 16, 4).male('#4a362a'); s.rund(-80, -50, 160, 11, 2).male(F.papier, { breite: 2, volumen: 0 });
        for (let i = 0; i < 22; i++) { s.zug([[-80 + (i + 1) * 7.1, -50], [-80 + (i + 1) * 7.1, -39]]).ritze(STIL.linie, 1, 0.4); if (i % 7 !== 2 && i % 7 !== 6) s.c.fillStyle = F.schwarz, s.c.fillRect(-77 + i * 7.1 + 2.4, -50, 4.4, 6.5); }
        s.in(0, -76, 0, t => { t.rund(-22, -14, 44, 26, 2).male(F.papier, { breite: 2.5 }); t.zug([[0, -14], [0, 12]]).ritze(STIL.linie, 1.4, 0.5); for (let i = 0; i < 3; i++) t.zug([[-18, -8 + i * 6], [-4, -8 + i * 6]]).zug([[4, -8 + i * 6], [18, -8 + i * 6]]).ritze(STIL.linie, 1.2, 0.45); });
        s.rund(52, -124, 13, 13, 3).male(F.papier, { breite: 2.5 }); s.pfad(p => p.arc(66, -117, 5, -1.3, 1.3)).ritze(STIL.linie, 2.2, 1); s.ellipse(58.5, -122, 4.5, 1.8).male(F.kaffee, { linie: false, volumen: 0 });
        beine(s, [-78, 78], 0, 8, '#2b1e16', 10);
      }
    }
  },
  {
    id: 'lautsprecher', name: 'Lautsprecher', kategorie: 'tontechnik', groesse: [1, 1], stufen: 3, zustand: { an: false }, schatten: { b: 50, h: 22, hoehe: 60 },
    beschreibung: 'Box auf Stativ. Stufe 1 steht auf einem Getränkekasten. Spielt Musik (d.z.an), pulsiert die Membran und Schallwellen gehen ab.',
    teile: {
      fuss(s, v) { if ((v.stufe || 1) === 1) { s.rund(-22, -28, 44, 32, 4).male('#c9a15a'); for (let i = 0; i < 3; i++) s.rund(-17 + i * 12, -24, 9, 12, 2).male(dunkler('#c9a15a', 0.4), { breite: 2, volumen: 0 }); } else stativ(s, -60, 6); },
      box(s, v) { const f = stufeFarbe(v, ['#3c3a40', '#2f3238', '#26262b']); s.rund(-25, -72, 50, 76, 8).male(f); s.kreis(0, -52, 9).male('#5c5a62', { breite: 2.5 }); if ((v.stufe || 1) >= 3) s.rund(-18, -8, 36, 5, 2).male(F.blau, { linie: false, volumen: 0 }); },
      membran(s) { s.kreis(0, 0, 16).male('#5c5a62', { breite: 2.5 }); s.kreis(0, 0, 6).male('#2a282d', { linie: false }); }
    },
    aufbau(m, d, t) {
      const st = d.v.stufe || 1, y = st === 1 ? -26 : -54, an = d.z.an, puls = an ? 1 + Math.max(0, Math.sin(t * 12 + d.saat)) * 0.12 : 1;
      m.teil('fuss'); m.teil('box', 0, y, { sx: an ? 1 + (puls - 1) * 0.25 : 1 }); m.teil('membran', 0, y - 22, { sx: puls });
      if (an) m.partikel('schall', d.spiegel ? -30 : 30, y - 30, 2.4, { vx: d.spiegel ? -1 : 0 });
    }
  },
  {
    id: 'subwoofer', name: 'Subwoofer', kategorie: 'tontechnik', groesse: [1, 1], stufen: 3, zustand: { an: false }, schatten: { b: 76, h: 30, hoehe: 30, eckig: true },
    beschreibung: 'Niedriger schwarzer Würfel mit großer Membran. Wummert sichtbar, wenn Musik läuft.',
    teile: { box(s, v) { s.rund(-34, -56, 68, 60, 8).male(stufeFarbe(v, ['#3c3a40', '#2f3238', '#26262b'])); s.rund(-28, -8, 56, 6, 2).ritze('#000', 2, 0.3); }, membran(s) { s.kreis(0, 0, 22).male('#5c5a62', { breite: 2.5 }); s.kreis(0, 0, 13).ritze('#2a282d', 3, 0.6); s.kreis(0, 0, 7).male('#2a282d', { linie: false }); } },
    aufbau(m, d, t) { const an = d.z.an, p = an ? Math.max(0, Math.sin(t * 12 + d.saat)) : 0; m.teil('box', 0, 0, { sx: 1 + p * 0.03, sy: 1 - p * 0.02 }); m.teil('membran', 0, -30, { sx: 1 + p * 0.14 }); }
  },
  {
    id: 'tonpult', name: 'Tontechnikpult', kategorie: 'tontechnik', groesse: [2, 1], stufen: 3, zustand: { an: false }, schatten: { b: 150, h: 40, hoehe: 40, eckig: true },
    beschreibung: 'Mischpult auf einem Tisch, viele Regler und Lämpchen, daneben ein Notizzettel. Lämpchen flackern, wenn es an ist.',
    teile: {
      haupt(s, v) {
        beine(s, [-62, 62], -30, 6, F.holzDunkel, 8); s.rund(-72, -40, 144, 16, 5).male(F.holz, { material: 'holz' });
        s.rund(-58, -74, 116, 40, 6).male(stufeFarbe(v, [F.metallDunkel, '#3a3f55', '#26262b']));
        for (let i = 0; i < 10; i++) { s.c.fillStyle = '#26262b'; s.c.fillRect(-50 + i * 11, -66, 2.6, 26); s.rund(-53 + i * 11, -62 + ((i * 7) % 15), 8.6, 6, 1.5).male(F.creme, { breite: 1.4, volumen: 0 }); }
        s.in(62, -50, 0.14, t => { t.rund(-11, -13, 22, 26, 2).male('#fff3a8', { breite: 2.2 }); for (let i = 0; i < 4; i++) t.zug([[-7, -7 + i * 5.5], [7 - i * 2, -7 + i * 5.5]]).ritze(STIL.linie, 1.3, 0.55); });
      },
      lampe(s) { s.kreis(0, 0, 2.2).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { m.teil('haupt'); for (let i = 0; i < 10; i++) { const a = d.z.an ? 0.35 + 0.65 * Math.max(0, Math.sin(t * (5 + (i * 3) % 7) + i * 1.7)) : 0.25; m.teil('lampe', -48.7 + i * 11, -70, { ton: i % 4 === 3 ? F.rot : i % 4 === 2 ? F.gelb : F.gruen, alpha: a }); } }
  },
  {
    id: 'tonrack', name: 'Tontechnikrack', kategorie: 'tontechnik', groesse: [1, 1], zustand: { an: false, teile: 3 }, schatten: { b: 66, h: 28, hoehe: 70, eckig: true },
    beschreibung: 'Schrank mit eingebauten Geräten. d.z.teile (0–3) zeigt, wie viele Geräte eingebaut sind.',
    teile: { haupt(s) { s.rund(-30, -96, 60, 100, 6).male('#2f3238'); s.rund(-24, -90, 48, 86, 3).male('#1f2126', { breite: 2, volumen: 0 }); }, geraet(s) { s.rund(-22, -9, 44, 18, 2).male('#45434b', { breite: 2 }); s.punkt(-15, 0, 3, F.metall).punkt(-6, 0, 3, F.metall); s.rund(4, -4, 14, 8, 1).male(F.bildschirm, { linie: false, volumen: 0 }); }, lampe(s) { s.kreis(0, 0, 2).male('#fff', { linie: false, volumen: 0 }); } },
    aufbau(m, d, t) { m.teil('haupt'); for (let i = 0; i < Math.min(4, d.z.teile); i++) { m.teil('geraet', 0, -78 + i * 21); m.teil('lampe', 16, -84 + i * 21, { ton: F.gruen, alpha: d.z.an ? 0.5 + 0.5 * Math.sin(t * 4 + i * 2) : 0.3 }); } }
  }
];

function stuhlFarben(v) {
  const st = v.stufe || 1;
  if (st === 1) return [v.farbe !== undefined ? BUNT[v.farbe % BUNT.length] : '#7f93a6', null];   // Klappstuhl: ein Modell, graublau
  if (st === 2) return [F.holz, null];                // Holzstuhl
  if (st === 3) return [F.holz, F.stoffRot];          // Polsterstuhl
  if (st === 4) return [F.holzHell, '#3f6f8f'];       // Komfortstuhl: helles Holz, dickes blaues Polster
  return [F.holzEdel, '#7a2f3a'];                     // Ehrenstuhl
}
function gitarreZeichnen(s, farbe, elektrisch, vy = 0, hals = 0) {
  s.rund(-3.5, -78 - hals + vy, 7, 46 + hals, 2).male(F.holzEdel, { breite: 2.5 }); s.rund(-6, -90 - hals + vy, 12, 14, 3).male(elektrisch ? farbe : F.holzDunkel, { breite: 2.5 });
  if (elektrisch) s.vieleck([[-17, -40 + vy], [-6, -34 + vy], [6, -34 + vy], [17, -42 + vy], [15, -6 + vy], [0, 0 + vy], [-15, -6 + vy]], 9).male(farbe);
  else { s.ellipse(0, -30 + vy, 13, 11).ellipse(0, -12 + vy, 17, 14).male(farbe, { material: 'holz' }); s.kreis(0, -22 + vy, 5).male('#3a2c26', { linie: false, volumen: 0 }); }
  s.rund(-7, -9 + vy, 14, 4, 1).male(elektrisch ? F.metallHell : F.holzEdel, { breite: 1.6, volumen: 0 });
  s.zug([[-1.4, -76 - hals + vy], [-1.4, -8 + vy]]).zug([[1.4, -76 - hals + vy], [1.4, -8 + vy]]).ritze(F.papier, 0.9, 0.7);
}
export { stuhlFarben, gitarreZeichnen, beine, stativ, stufeFarbe };
