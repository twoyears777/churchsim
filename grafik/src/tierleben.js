// Tierleben: Spatzen, Schmetterlinge und Glühwürmchen auf den Wiesen. Nur fürs Auge – nichts davon gehört zum Spielstand.
//
//   const tiere = tierleben(engine);          // sucht sich die Wiesen selbst (Beläge mit natur: true)
//   tiere.aus() / tiere.an()   ·   tiere.entferne()
//
// Was die Tiere tun:
//   - Spatzen sitzen in kleinen Gruppen auf der Wiese, picken und hüpfen. Kommt ihnen eine Figur oder ein Auto zu nah,
//     fliegt die ganze Gruppe auf und landet ein Stück weiter. Ab und zu fliegen sie auch von selbst. Nachts schlafen sie.
//   - Schmetterlinge gaukeln im Frühling und Sommer tagsüber um Blumen und Büsche (bei Regen nicht).
//   - In warmen Sommernächten glimmen Glühwürmchen über der Wiese.
import { zufall } from './basis.js';
import { BELAEGE } from './boden.js';

const BLUMEN = ['blumenbeet', 'busch', 'blumenwiese', 'blumenkuebel', 'blumen'];

export function tierleben(e, { spatzen = 9, schmetterlinge = 5, gluehwuermchen = true, saat = 77 } = {}) {
  const z = zufall(saat), dinge = [], gruppen = [], falter = [];
  let wiese = [], an = true, suche = 0;
  // Alle Wiesen-Kästchen ohne Wand (alle paar Sekunden neu, weil das Spiel umbauen kann)
  const wieseSuchen = () => {
    const b = e.boden, w = e.waende, l = [], belegt = new Set();
    // Kästchen unter Häusern, Bäumen, Bänken … zählen nicht (dort würde ein Tier hinter dem Ding verschwinden)
    for (const d of e.welt.dinge) {
      if (d.istFigur || d.weg || d.art.kategorie === 'tiere' || d.art.id === 'auto') continue; const g = d.art.groesse || [1, 1];
      for (let y = Math.floor(d.y - g[1] - 0.5); y <= Math.floor(d.y); y++) for (let x = Math.floor(d.x - g[0] / 2); x < Math.ceil(d.x + g[0] / 2); x++) belegt.add(y * b.b + x);
    }
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.b; x++) { const d = BELAEGE[b.belag(x, y).split(':')[0]]; if (d && d.natur && !w.typ(x, y) && !belegt.has(y * b.b + x)) l.push(y * b.b + x); }
    wiese = l;
  };
  const wiesenOrt = () => { if (!wiese.length) return null; const i = wiese[Math.floor(z() * wiese.length)], B = e.boden.b; return { x: (i % B) + 0.2 + z() * 0.6, y: Math.floor(i / B) + 0.3 + z() * 0.6 }; };
  const aufWiese = (x, y) => { const d = BELAEGE[e.boden.belag(Math.floor(x), Math.floor(y)).split(':')[0]]; return !!(d && d.natur) && !e.waende.typ(Math.floor(x), Math.floor(y)); };
  wieseSuchen();

  // Spatzen in Gruppen von 2–4
  for (let n = 0; n < spatzen;) {
    const ort = wiesenOrt(); if (!ort) break;
    const g = { voegel: [], x: ort.x, y: ort.y, ruhe: 8 + z() * 20 };
    const k = Math.min(spatzen - n, 2 + Math.floor(z() * 3));
    for (let i = 0; i < k; i++, n++) {
      const d = e.welt.ding('spatz', { x: g.x + (z() - 0.5) * 1.2, y: g.y + (z() - 0.5) * 0.8, spiegel: z() < 0.5 }); dinge.push(d);
      g.voegel.push({ d, flug: null, verzug: 0, hupf: 1 + z() * 3 });
    }
    gruppen.push(g);
  }
  // Schmetterlinge: jeder hat ein Zuhause (Blumen, Busch oder ein Stück Wiese), um das er herumgaukelt
  for (let i = 0; i < schmetterlinge; i++) { const d = e.welt.ding('schmetterling', { x: 0, y: 0 }); dinge.push(d); falter.push({ d, heim: null, ph: z() * 100, tempo: 0.6 + z() * 0.5 }); }
  const heimSuchen = f => {
    const bl = e.welt.dinge.filter(d => BLUMEN.includes(d.art.id) && !d.weg && aufWiese(d.x, d.y - 0.3));
    f.heim = bl.length && z() < 0.75 ? (b => ({ x: b.x, y: b.y - 0.2 }))(bl[Math.floor(z() * bl.length)]) : wiesenOrt();
  };

  // Gefahr in der Nähe? (Figuren und Autos)
  const stoerer = [];
  const gefahr = (x, y) => { for (const s of stoerer) if (Math.abs(s.x - x) < 1.8 && Math.abs(s.y - y) < 1.4) return true; return false; };
  const auffliegen = (g, weit) => {
    let ziel = null;
    for (let v = 0; v < 8 && !ziel; v++) { const o = wiesenOrt(); if (o && Math.hypot(o.x - g.x, o.y - g.y) > 4 && Math.hypot(o.x - g.x, o.y - g.y) < weit) ziel = o; }
    if (!ziel) ziel = wiesenOrt(); if (!ziel) return;
    g.x = ziel.x; g.y = ziel.y; g.ruhe = 10 + z() * 25;
    for (const v of g.voegel) {
      const d = v.d, zx = ziel.x + (z() - 0.5) * 1.2, zy = ziel.y + (z() - 0.5) * 0.8, l = Math.hypot(zx - d.x, zy - d.y);
      v.flug = { x0: d.x, y0: d.y, x1: zx, y1: zy, t: 0, dauer: Math.max(0.8, l / (3.2 + z())), hoch: Math.min(1.6, 0.5 + l * 0.08) }; v.verzug = z() * 0.25;
      d.z.fliegt = true; d.spiegel = zx < d.x;
    }
  };

  const schritt = dt => {
    const li = e.licht, w = e.wetter, regen = w.art === 'regen' ? w.staerke : 0, schnee = w.art === 'schnee' ? w.staerke : 0;
    if ((suche -= dt) < 0) { suche = 6; wieseSuchen(); }
    stoerer.length = 0; for (const d of e.welt.dinge) if (d.sichtbar && !d.weg && (d.istFigur || d.art.id === 'auto')) stoerer.push(d);
    // Spatzen: tagsüber und nicht bei starkem Regen
    const voegelDa = an && li.tag > 0.25 && regen < 0.6;
    for (const g of gruppen) {
      let alleSitzen = true;
      for (const v of g.voegel) {
        const d = v.d; d.sichtbar = voegelDa; if (!voegelDa) continue;
        if (v.flug) {
          alleSitzen = false; if ((v.verzug -= dt) > 0) continue;
          const f = v.flug; f.t += dt; const u = Math.min(1, f.t / f.dauer), s = u * u * (3 - 2 * u);
          d.x = f.x0 + (f.x1 - f.x0) * s; d.y = f.y0 + (f.y1 - f.y0) * s; d.z.hoehe = Math.sin(u * Math.PI) * f.hoch + (u < 0.15 ? u * 2 : 0) * (1 - u);
          if (u >= 1) { v.flug = null; d.z.fliegt = false; d.z.hoehe = 0; }
        } else if ((v.hupf -= dt) < 0) {   // kleine Hüpfer auf der Wiese
          v.hupf = 1.5 + z() * 4; const nx = d.x + (z() - 0.5) * 0.5, ny = d.y + (z() - 0.5) * 0.3;
          if (aufWiese(nx, ny) && Math.abs(nx - g.x) < 1.2 && Math.abs(ny - g.y) < 0.9) { d.spiegel = nx < d.x; d.x = nx; d.y = ny; }
        }
      }
      if (!voegelDa || !alleSitzen) continue;
      g.ruhe -= dt;
      if (g.voegel.some(v => gefahr(v.d.x, v.d.y))) auffliegen(g, 14); else if (g.ruhe < 0 || !aufWiese(g.x, g.y)) auffliegen(g, 20);
    }
    // Schmetterlinge
    const falterDa = an && li.tag > 0.55 && regen < 0.15 && schnee < 0.1 && e.boden.schnee < 0.1 && (e.jahreszeit === 'fruehling' || e.jahreszeit === 'sommer');
    for (const f of falter) {
      const d = f.d; d.sichtbar = falterDa; if (!falterDa) continue;
      if (!f.heim || z() < dt * 0.02) heimSuchen(f); if (!f.heim) { d.sichtbar = false; continue; }
      // Der Katalog-Schmetterling flattert von selbst in Schleifen; hier wandert nur sein Standpunkt langsam um das Zuhause
      f.ph += dt * f.tempo * 0.35; const t = f.ph;
      d.x = f.heim.x + Math.sin(t * 1.3) * 0.7; d.y = f.heim.y + 0.4 + Math.cos(t * 0.9) * 0.35;
    }
    // Glühwürmchen: in warmen, trockenen Nächten über der Wiese im Bild
    if (an && gluehwuermchen && li.nacht > 0.6 && regen < 0.1 && schnee < 0.05 && e.boden.schnee < 0.05 && e.jahreszeit === 'sommer' && e.kamera.zoom > 16) {
      const s = e.kamera.sicht(), flaeche = (s.x1 - s.x0) * (s.y1 - s.y0), n = flaeche * 0.0026 * dt * 6 * (li.nacht - 0.5) * 2;
      for (let i = 0; i < n || (i === 0 && z() < n); i++) { const x = s.x0 + z() * (s.x1 - s.x0), y = s.y0 + z() * (s.y1 - s.y0); if (aufWiese(x, y)) e.partikel.stoss('gluehwurm', x, y - 0.25 - z() * 0.4, 1); }
    }
  };
  e.vorBild.push(schritt);
  schritt(0);
  return {
    spatzen: gruppen, schmetterlinge: falter,
    an() { an = true; }, aus() { an = false; for (const d of dinge) d.sichtbar = false; },
    entferne() { const i = e.vorBild.indexOf(schritt); if (i >= 0) e.vorBild.splice(i, 1); for (const d of dinge) d.entferne(true); }
  };
}
