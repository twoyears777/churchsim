// Katalog: Gelände – Bäume, Büsche, Laternen, Bänke und andere Dinge für draußen.
import { F } from './farben.js';
import { dunkler, heller, zufall } from '../basis.js';
import { EBENE } from '../welt.js';
import { STIL } from '../stift.js';

// Jahreszeit und Schnee für Pflanzen: Die Engine kennt e.jahreszeit ('fruehling', 'sommer', 'herbst', 'winter') und e.boden.schnee.
// Pflanzen merken sich beides in ihrer Variante (v.jz, v.weiss), damit jede Jahreszeit einmal gerastert und dann wiederverwendet wird.
function jahreszeit(m, d, mitSchnee = true) {
  const jz = m.e.jahreszeit || 'sommer', weiss = mitSchnee && m.e.boden.schnee > 0.35;
  if (d.v.jz !== jz || !!d.v.weiss !== weiss) d.aendere({ jz, weiss });
  return jz;
}
// Wie stark der Wind gerade an Pflanzen zerrt: Grundwind plus langsame Böen (bei Regen mehr)
function windKraft(m, d, t) { const w = m.e.wind, r = m.e.wetter.art === 'regen' ? m.e.wetter.staerke : 0; return (0.6 + Math.hypot(w.x, w.y) * 1.4 + r * 0.8) * (1 + Math.max(0, Math.sin(t * 0.21 + d.saat * 0.01)) * 0.6); }
const HERBST = [['#d98a32', '#ecb04e'], ['#c8623a', '#e08a4e'], ['#d9b23f', '#efd06a']];

export const AUSSEN = [
  {
    id: 'baum', name: 'Baum', kategorie: 'aussen', groesse: [2, 2], varianten: { form: [0, 1, 2] }, feld: [-300, -420, 300, 120], fuss: 0.5,
    beschreibung: 'Laubbaum mit bauschiger Krone, die sich im Wind wiegt. Drei Formen (v.form). Folgt der Jahreszeit (e.jahreszeit): Blüten im Frühling, buntes Laub und Blätter am Boden im Herbst, kahle Äste im Winter, Schnee auf den Ästen.',
    bereite(d) { if (d.v.form === undefined) d.v.form = d.saat % 3; },
    schatten: { b: 190, h: 80, hoehe: 70 },
    teile: {
      stamm(s) { s.vieleck([[-12, -70], [12, -70], [16, 6], [-16, 6]], 5).male(F.stamm, { material: 'holz' }); s.zug([[-16, 4], [-26, 8]]).zug([[16, 4], [25, 9]]).ziehe(F.stamm, 6); },
      krone(s, v) {
        const z = zufall(31 + (v.form || 0) * 7), k = [];
        const grund = [[[-52, -20, 46], [52, -14, 48], [0, -70, 54], [-4, -10, 46], [34, -52, 36], [-38, -56, 34]], [[-40, -10, 44], [44, -8, 44], [-10, -64, 50], [24, -84, 40], [0, -20, 44]], [[-60, -6, 40], [60, -4, 40], [0, -40, 60], [-30, -70, 36], [34, -72, 38], [0, -96, 34]]][v.form || 0];
        for (const [x, y, r] of grund) k.push([x + z.zwischen(-4, 4), y + z.zwischen(-4, 4), r]);
        if (v.jz === 'winter') {   // kahle Äste, die sich verzweigen; bei Schnee liegt oben ein weißer Streifen darauf
          const aeste = [];
          const ast = (x, y, w, l, b, tiefe) => { const x2 = x + Math.sin(w) * l, y2 = y - Math.cos(w) * l; aeste.push([x, y, x2, y2, b]); if (tiefe > 0) { ast(x2, y2, w - 0.5 + z.zwischen(-0.15, 0.15), l * z.zwischen(0.62, 0.74), b * 0.64, tiefe - 1); ast(x2, y2, w + 0.5 + z.zwischen(-0.15, 0.15), l * z.zwischen(0.62, 0.74), b * 0.64, tiefe - 1); } };
          ast(0, 22, z.zwischen(-0.08, 0.08), 64, 22, 4);
          for (const [x1, y1, x2, y2, b] of aeste) s.zug([[x1, y1], [x2, y2]]).ziehe(F.stamm, Math.max(2.5, b));
          if (v.weiss) for (const [x1, y1, x2, y2, b] of aeste) if (b > 3 && Math.abs(x2 - x1) > Math.abs(y2 - y1) * 0.35) s.zug([[x1, y1 - b * 0.35], [x2, y2 - b * 0.35]]).ritze('#ffffff', Math.max(2, b * 0.45), 0.95);
          return;
        }
        const herbst = v.jz === 'herbst', [grundF, hellF] = herbst ? HERBST[(v.form || 0) % 3] : v.jz === 'fruehling' ? ['#7fb05c', '#a3d47a'] : [F.laub, F.laubHell];
        s.bausch(k).male(grundF, { material: 'laub', saat: 3 + (v.form || 0) });
        s.bausch(k.slice(2, 4).map(([x, y, r]) => [x - r * 0.25, y - r * 0.3, r * 0.45])).male(hellF, { linie: false, volumen: 0 });
        if (herbst) for (let i = 0; i < 22; i++) { const [x, y, r] = z.wahl(k), a = z.zwischen(0, 6.28), q = z.zwischen(0.2, 0.85) * r; s.kreis(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8, z.zwischen(4, 7)).male(z.wahl([dunkler(grundF, 0.12), hellF, hellF, dunkler(grundF, 0.22)]), { linie: false, volumen: 0 }); }
        if (v.jz === 'fruehling') for (let i = 0; i < 26; i++) { const [x, y, r] = z.wahl(k), a = z.zwischen(0, 6.28), q = z.zwischen(0.15, 0.9) * r; s.kreis(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8, z.zwischen(3.5, 5.5)).male(z.wahl(['#fbd3df', '#ffffff', '#f4a3b5']), { breite: 1.6 }); }
        if (v.weiss) s.bausch(k.filter(([, y]) => y < -30).map(([x, y, r]) => [x, y - r * 0.55, r * 0.55])).male('#f7fbff', { breite: 2.5, volumen: 0 });
      },
      // Herbstlaub unter dem Baum: liegt flach auf der Wiese
      laubboden(s) { const z = zufall(77); for (let i = 0; i < 64; i++) { const a = z.zwischen(0, 6.28), q = Math.sqrt(z()) ; s.ellipse(Math.cos(a) * q * 110, Math.sin(a) * q * 44, z.zwischen(3.5, 5.5), z.zwischen(2, 2.8), z.zwischen(0, 3.14)).male(z.wahl(['#c8623a', '#e0a020', '#b5452e', '#d98a32', '#a8743a']), { breite: 1.4, volumen: 0 }); } }
    },
    aufbau(m, d, t) {
      const jz = jahreszeit(m, d), wk = windKraft(m, d, t), w = (Math.sin(t * 0.8 + d.saat) * 0.02 + Math.sin(t * 1.9 + d.saat * 2) * 0.008) * wk;
      if (jz === 'herbst') m.teil('laubboden', 0, 4, { ebene: EBENE.boden, tiefe: -20, alpha: 0.85 });
      m.teil('stamm'); m.teil('krone', 0, -88, { dreh: jz === 'winter' ? w * 0.4 : w, sx: 1 + w, tiefe: 0.01 });
      if (m.tag > 0.3) { if (jz === 'herbst') m.partikel('laub', -20, -120, 0.22 * wk); else if (jz === 'fruehling') m.partikel('bluete', -20, -120, 0.08 * wk); else if (jz === 'sommer') m.partikel('blatt', -20, -120, 0.05, { ton: undefined }); }
    }
  },
  {
    id: 'tanne', name: 'Tanne', kategorie: 'aussen', groesse: [2, 2], feld: [-200, -420, 200, 100], fuss: 0.5, schatten: { b: 130, h: 60, hoehe: 70 },
    beschreibung: 'Nadelbaum aus drei Stufen, wiegt sich leicht.',
    teile: {
      stamm(s) { s.rund(-9, -30, 18, 36, 4).male(F.stamm, { material: 'holz' }); },
      nadeln(s, v) { for (const [y, b] of [[0, 70], [-48, 56], [-92, 40]]) { s.vieleck([[0, y - 78], [b, y], [-b, y]], 10).male(F.tanne, { material: 'laub', saat: 5 - y }); if (v.weiss) s.vieleck([[0, y - 76], [b * 0.55, y - 34], [b * 0.2, y - 30], [-b * 0.15, y - 36], [-b * 0.55, y - 32]], 8).male('#f7fbff', { breite: 2.5, volumen: 0 }); } }
    },
    aufbau(m, d, t) { jahreszeit(m, d); m.teil('stamm'); m.teil('nadeln', 0, -24, { dreh: Math.sin(t * 0.9 + d.saat) * 0.02 * windKraft(m, d, t), tiefe: 0.01 }); }
  },
  {
    id: 'busch', name: 'Busch', kategorie: 'aussen', groesse: [1, 1], varianten: { bluete: ['', 'rosa', 'gelb', 'weiss'] }, schatten: { b: 84, h: 32, hoehe: 24 },
    beschreibung: 'Runder Busch, auf Wunsch mit Blüten (v.bluete).',
    bereite(d) { if (d.v.bluete === undefined) d.v.bluete = ['', 'rosa', '', 'gelb'][d.saat % 4]; },
    teile: { haupt(s, v) { const k = [[-22, -18, 22], [20, -16, 21], [0, -34, 25], [0, -10, 22]]; s.bausch(k).male(v.jz === 'herbst' ? '#b98a3a' : v.jz === 'winter' ? '#6a8a5a' : F.laub, { material: 'laub', saat: 2 }); if (v.bluete && (v.jz === 'fruehling' || v.jz === 'sommer' || !v.jz)) for (const [x, y] of [[-20, -26], [14, -34], [24, -12], [-4, -12], [0, -46]]) { s.kreis(x, y, 4.5).male({ rosa: F.rosa, gelb: F.gelb, weiss: F.papier }[v.bluete], { breite: 2 }); } if (v.weiss) s.bausch(k.map(([x, y, r]) => [x, y - r * 0.5, r * 0.6]).slice(0, 3)).male('#f7fbff', { breite: 2.5, volumen: 0 }); } },
    aufbau(m, d, t) { jahreszeit(m, d); m.teil('haupt', 0, 0, { dreh: Math.sin(t * 1.2 + d.saat) * 0.025 * windKraft(m, d, t) }); }
  },
  {
    id: 'hecke', name: 'Hecke', kategorie: 'aussen', groesse: [1, 1], schatten: { b: 100, h: 34, hoehe: 30, eckig: true }, fuss: 0.2,
    beschreibung: 'Geschnittene Hecke, ein Kästchen breit. Mehrere nebeneinander ergeben eine durchgehende Hecke.',
    teile: { haupt(s, v) { s.rund(-52, -52, 104, 58, 14).male(F.laubDunkel, { material: 'laub', saat: 6 }); s.rund(-46, -50, 92, 14, 7).male(v.weiss ? '#f7fbff' : F.laub, { linie: false, volumen: 0 }); } },
    aufbau(m, d) { if (m.e.boden.schnee > 0.35 !== !!d.v.weiss) d.aendere({ weiss: m.e.boden.schnee > 0.35 }); m.teil('haupt'); }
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
  },
  {
    id: 'spatz', name: 'Spatz', kategorie: 'tiere', groesse: [1, 1], fuss: 0.5, feld: [-60, -80, 60, 30],
    beschreibung: 'Spatz für das Tierleben: pickt am Boden, hüpft, und kann auffliegen. Zustand: d.z.hoehe (Flughöhe in Kästchen), d.z.fliegt.',
    zustand: { hoehe: 0, fliegt: false },
    teile: {
      koerper(s) { s.vieleck([[-8, -9], [-21, -15], [-19, -4]], 2).male('#6f5a48', { breite: 2.5 }); s.ellipse(0, -8, 11, 8).male('#9a7f66', { breite: 3 }); s.ellipse(1, -5, 7, 4).male('#e6d6bd', { linie: false, volumen: 0 }); s.zug([[-2, 0], [-2, 5]]).zug([[3, 0], [3, 5]]).ritze(F.orange, 2, 1); },
      kopf(s) { s.vieleck([[5, -2], [12, 0], [5, 3]], 1).male('#c9a36a', { breite: 2 }); s.kreis(0, 0, 6.5).male('#8a6a52', { breite: 3 }); s.ellipse(-1, 3.5, 4, 2.4).male('#e6d6bd', { linie: false, volumen: 0 }); s.punkt(2, -1, 1.6, STIL.linie); },
      fluegel(s) { s.pfad(p => { p.moveTo(0, 0); p.quadraticCurveTo(-6, -20, -22, -22); p.quadraticCurveTo(-12, -6, 0, 0); p.closePath(); }, [-24, -24, 2, 2]).male('#7d6450', { breite: 2.5 }); }
    },
    aufbau(m, d, t) {
      const h = d.z.hoehe || 0, s = m.e.licht.sonne;
      // Schatten bleibt am Boden, wird mit der Höhe kleiner und blasser und wandert mit dem Sonnenstand
      m.bild('sys/schatten_rund', s.x * h * 60, s.y * h * 60, { sx: 0.24 * (1 - Math.min(0.5, h * 0.3)), sy: 0.1, ebene: EBENE.schatten });
      if (d.z.fliegt) {
        const y = -h * 100 - 10, f = Math.sin(t * 34 + d.saat), o = { tiefe: 2 + h };
        m.teil('fluegel', -2, y - 6, { sy: 0.35 + Math.abs(f) * 0.9, dreh: f * 0.25, tiefe: o.tiefe - 0.01, alpha: 0.95 });
        m.teil('koerper', 0, y + 8, o); m.teil('kopf', 10, y - 4, o);
        m.teil('fluegel', 2, y - 4, { sx: -1, sy: 0.35 + Math.abs(f) * 0.9, dreh: -f * 0.25, tiefe: o.tiefe + 0.01 });
      } else {
        const u = (t * 0.7 + d.saat * 0.37) % 3.2, pick = u < 1 ? Math.abs(Math.sin(u * 9.4)) : 0, hu = u > 2.7 ? Math.abs(Math.sin((u - 2.7) * 12.5)) * 7 : 0;
        m.teil('koerper', 0, -hu, { dreh: pick * 0.25 }); m.teil('kopf', 9 + pick * 3, -15 + pick * 9 - hu);
      }
    }
  }
];
