// Katalog: Gelände – Bäume, Büsche, Laternen, Bänke und andere Dinge für draußen.
import { F } from './farben.js';
import { dunkler, heller, zufall } from '../basis.js';
import { EBENE } from '../welt.js';
import { STIL } from '../stift.js';

export const AUSSEN = [
  {
    id: 'baum', name: 'Baum', kategorie: 'aussen', groesse: [2, 2], varianten: { form: [0, 1, 2] }, feld: [-300, -420, 300, 120], fuss: 0.5,
    beschreibung: 'Laubbaum mit bauschiger Krone, die sich im Wind wiegt. Drei Formen (v.form). Manchmal fällt ein Blatt.',
    bereite(d) { if (d.v.form === undefined) d.v.form = d.saat % 3; },
    schatten: { b: 190, h: 80, hoehe: 70 },
    teile: {
      stamm(s) { s.vieleck([[-12, -70], [12, -70], [16, 6], [-16, 6]], 5).male(F.stamm, { material: 'holz' }); s.zug([[-16, 4], [-26, 8]]).zug([[16, 4], [25, 9]]).ziehe(F.stamm, 6); },
      krone(s, v) {
        const z = zufall(31 + (v.form || 0) * 7), k = [];
        const grund = [[[-52, -20, 46], [52, -14, 48], [0, -70, 54], [-4, -10, 46], [34, -52, 36], [-38, -56, 34]], [[-40, -10, 44], [44, -8, 44], [-10, -64, 50], [24, -84, 40], [0, -20, 44]], [[-60, -6, 40], [60, -4, 40], [0, -40, 60], [-30, -70, 36], [34, -72, 38], [0, -96, 34]]][v.form || 0];
        for (const [x, y, r] of grund) k.push([x + z.zwischen(-4, 4), y + z.zwischen(-4, 4), r]);
        s.bausch(k).male(F.laub, { material: 'laub', saat: 3 + (v.form || 0) });
        s.bausch(k.slice(2, 4).map(([x, y, r]) => [x - r * 0.25, y - r * 0.3, r * 0.45])).male(F.laubHell, { linie: false, volumen: 0 });
      }
    },
    aufbau(m, d, t) { const w = Math.sin(t * 0.8 + d.saat) * 0.02 + Math.sin(t * 1.9 + d.saat * 2) * 0.008; m.teil('stamm'); m.teil('krone', 0, -88, { dreh: w, sx: 1 + w, tiefe: 0.01 }); if (m.tag > 0.3) m.partikel('blatt', -20, -120, 0.05, { ton: undefined }); }
  },
  {
    id: 'tanne', name: 'Tanne', kategorie: 'aussen', groesse: [2, 2], feld: [-200, -420, 200, 100], fuss: 0.5, schatten: { b: 130, h: 60, hoehe: 70 },
    beschreibung: 'Nadelbaum aus drei Stufen, wiegt sich leicht.',
    teile: {
      stamm(s) { s.rund(-9, -30, 18, 36, 4).male(F.stamm, { material: 'holz' }); },
      nadeln(s) { for (const [y, b] of [[0, 70], [-48, 56], [-92, 40]]) s.vieleck([[0, y - 78], [b, y], [-b, y]], 10).male(F.tanne, { material: 'laub', saat: 5 - y }); }
    },
    aufbau(m, d, t) { m.teil('stamm'); m.teil('nadeln', 0, -24, { dreh: Math.sin(t * 0.9 + d.saat) * 0.02, tiefe: 0.01 }); }
  },
  {
    id: 'busch', name: 'Busch', kategorie: 'aussen', groesse: [1, 1], varianten: { bluete: ['', 'rosa', 'gelb', 'weiss'] }, schatten: { b: 84, h: 32, hoehe: 24 },
    beschreibung: 'Runder Busch, auf Wunsch mit Blüten (v.bluete).',
    bereite(d) { if (d.v.bluete === undefined) d.v.bluete = ['', 'rosa', '', 'gelb'][d.saat % 4]; },
    teile: { haupt(s, v) { s.bausch([[-22, -18, 22], [20, -16, 21], [0, -34, 25], [0, -10, 22]]).male(F.laub, { material: 'laub', saat: 2 }); if (v.bluete) for (const [x, y] of [[-20, -26], [14, -34], [24, -12], [-4, -12], [0, -46]]) { s.kreis(x, y, 4.5).male({ rosa: F.rosa, gelb: F.gelb, weiss: F.papier }[v.bluete], { breite: 2 }); } } },
    aufbau(m, d, t) { m.teil('haupt', 0, 0, { dreh: Math.sin(t * 1.2 + d.saat) * 0.025 }); }
  },
  {
    id: 'hecke', name: 'Hecke', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 100, h: 34, hoehe: 30, eckig: true }, fuss: 0.2,
    beschreibung: 'Geschnittene Hecke, ein Kästchen breit. Mehrere nebeneinander ergeben eine durchgehende Hecke.',
    teile: { haupt(s) { s.rund(-52, -52, 104, 58, 14).male(F.laubDunkel, { material: 'laub', saat: 6 }); s.rund(-46, -50, 92, 14, 7).male(F.laub, { linie: false, volumen: 0 }); } }
  },
  {
    id: 'laterne', name: 'Laterne', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 30, h: 12, hoehe: 10 },
    beschreibung: 'Gartenlaterne. Geht bei Dämmerung von selbst an und wirft einen warmen Lichtkreis.',
    teile: {
      haupt(s) { s.ellipse(0, 0, 11, 4.5).male(F.metallDunkel); s.rund(-4, -98, 8, 98, 3).male(F.metallDunkel, { material: 'metall' }); s.rund(-15, -132, 30, 34, 7).male('#f1e2b0'); s.zug([[0, -130], [0, -100]]).ritze(F.metallDunkel, 2.4, 0.7); s.vieleck([[-19, -130], [19, -130], [10, -146], [-10, -146]], 4).male(F.metallDunkel); },
      glas(s) { s.rund(-13, -15, 26, 30, 6).male('#fff', { linie: false, volumen: 0 }); }
    },
    aufbau(m, d, t) { m.teil('haupt'); const n = Math.min(1, m.nacht * 1.6); if (n > 0.05) { const f = 1 + Math.sin(t * 3 + d.saat) * 0.02; m.teil('glas', 0, -116, { ebene: EBENE.leucht, ton: '#ffd98a', alpha: 0.7 * n }); m.bild('sys/licht', 0, -116, { sx: 0.75 * f, ebene: EBENE.leucht, ton: '#ffd98a', alpha: 0.45 * n }); m.licht(0, -70, 3.4, '#ffd98a', n); } }
  },
  {
    id: 'bank', name: 'Bank', kategorie: 'aussen', groesse: [2, 1], sitzplatz: true, schatten: { b: 170, h: 34, hoehe: 22, eckig: true },
    beschreibung: 'Holzbank mit Metallfüßen.',
    teile: {
      lehne(s) { for (const y of [-66, -50]) s.rund(-80, y, 160, 12, 4).male(F.holz, { material: 'holz' }); for (const x of [-66, 66]) s.rund(x - 4, -70, 8, 44, 3).male(F.metallDunkel, { breite: 3 }); },
      sitz(s) { for (const x of [-68, 68]) s.rund(x - 5, -18, 10, 24, 3).male(F.metallDunkel, { breite: 3 }); s.rund(-82, -36, 164, 12, 4).male(F.holzHell, { material: 'holz' }); s.rund(-82, -24, 164, 10, 4).male(F.holz, { material: 'holz' }); }
    },
    aufbau(m) { m.teil('lehne', 0, 0, { tiefe: -0.06 }); m.teil('sitz', 0, 0, { tiefe: -0.04 }); }
  },
  {
    id: 'blumenbeet', name: 'Blumenbeet', kategorie: 'aussen', groesse: [1, 1], ebene: EBENE.objekt, fuss: 0.5,
    beschreibung: 'Blumen für ein Beet (Belag "erde" darunter legen). Wiegen sich im Wind.',
    teile: { haupt(s, v) { const z = zufall(v.saat || 3); for (let i = 0; i < 7; i++) { const x = z.zwischen(-36, 36), y = z.zwischen(-30, 30); s.zug([[x, y + 8], [x, y]]).ziehe(F.laubDunkel, 2.4, { linie: false }); s.ellipse(x + 5, y + 6, 5, 2.6, -0.5).male(F.laub, { breite: 1.8 }); s.kreis(x, y - 2, 6.5).male(z.wahl([F.rot, F.gelb, F.papier, F.rosa, F.stoffLila]), { breite: 2.5 }); s.punkt(x, y - 2, 2.2, '#b5651d'); } } },
    bereite(d) { if (d.v.saat === undefined) d.v.saat = d.saat % 5; },
    aufbau(m, d, t) { m.teil('haupt', 0, 0, { dreh: Math.sin(t * 1.4 + d.saat) * 0.03, tiefe: -0.3 }); }
  },
  {
    id: 'holzschild', name: 'Holzschild', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 80, h: 16, hoehe: 12, eckig: true },
    beschreibung: 'Handgemaltes Schild auf zwei Pfosten. Texte über v.zeile1 und v.zeile2.',
    teile: { haupt(s, v) { for (const x of [-50, 50]) s.rund(x - 4, -30, 8, 34, 2).male(F.stamm, { breite: 3 }); s.in(0, -58, -0.04, t => { t.rund(-76, -32, 152, 62, 7).male('#fbf2dc', { material: 'holz' }); t.text(v.zeile1 || '', 0, -10, 17); t.text(v.zeile2 || '', 0, 13, 14, STIL.linie, { fett: 600 }); }); } }
  },
  {
    id: 'vogel', name: 'Vogel', kategorie: 'tiere', groesse: [1, 1], schatten: { b: 22, h: 9, hoehe: 4 }, fuss: 0.5,
    beschreibung: 'Kleiner Vogel, der auf dem Boden pickt und zwischendurch hüpft.',
    teile: { koerper(s) { s.ellipse(0, -8, 11, 8).male('#8a7a6c', { breite: 3 }); s.vieleck([[-9, -9], [-20, -14], [-18, -5]], 2).male('#75665a', { breite: 2.5 }); s.zug([[-2, 0], [-2, 5]]).zug([[3, 0], [3, 5]]).ritze(F.orange, 2, 1); }, kopf(s) { s.vieleck([[5, -2], [13, 0], [5, 3]], 1).male(F.orange, { breite: 2 }); s.kreis(0, 0, 6.5).male('#8a7a6c', { breite: 3 }); s.punkt(2, -1, 1.6, STIL.linie); } },
    aufbau(m, d, t) { const u = (t * 0.6 + d.saat * 0.37) % 4, pick = u < 1 ? Math.abs(Math.sin(u * 9.4)) : 0, h = u > 3.4 ? Math.abs(Math.sin((u - 3.4) * 10.5)) * 8 : 0; m.teil('koerper', 0, -h, { dreh: pick * 0.25 }); m.teil('kopf', 9 + pick * 3, -15 + pick * 9 - h); }
  }
];
