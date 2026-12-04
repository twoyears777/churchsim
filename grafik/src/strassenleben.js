// Straßenleben: Autos fahren auf den Straßen, Passanten laufen über die Gehwege, Laternen stehen am Rand.
// Nur fürs Auge – nichts davon gehört zum Spielstand. Ein Spiel gibt nur an, wo Straßen und Gehwege liegen:
//
//   const leben = strassenleben(engine, { strassen: [{ x, y, w, h, richtung: 'waagrecht' }], gehwege: [{ x, y, w, h }], frei: [{ x, y, w, h }] });
//   leben.aus() / leben.an()   ·   leben.entferne()
//   passanten: false lässt die Fußgänger weg (z. B. wenn das Spiel eigene Figuren auf die Gehwege schickt); radAnteil: wie viele Fahrzeuge Fahrräder sind
//
// Regeln, damit es echt wirkt:
//   - Rechtsverkehr: wer nach rechts fährt, fährt unten; wer nach unten fährt, fährt links.
//   - Autos halten Abstand, warten vor einem Zebrastreifen, auf dem jemand geht, und fahren nicht in eine Kreuzung,
//     in der gerade ein Auto quer fährt.
//   - Passanten warten am Zebrastreifen, solange ein Auto darauf steht.
//   - Nachts sind weniger unterwegs; Autos fahren dann mit Licht (macht der Katalog-Eintrag "auto" von selbst).
// frei: Bereiche, in die keine Laterne gestellt wird (z. B. Bushaltestelle, Tor, Ladeneingang).
import { zufall } from './basis.js';

const FARBEN = ['rot', 'blau', 'weiss', 'gruen', 'gelb', 'grau'];
const SCHIRME = ['schirm_rot', 'schirm_blau', 'schirm_gelb', 'schirm_dunkel', 'schirm_dunkel'];
const DINGE_IN_DER_HAND = [null, null, null, 'einkaufstuete', 'becher', null, 'regenschirm'];

export function strassenleben(e, { strassen = [], gehwege = [], frei = [], autosJe = 13, passanten: mitPassanten = true, passantenJe = 9, radAnteil = 0.25, laternenAbstand = 8, saat = 31 } = {}) {
  const z = zufall(saat), dinge = [], autos = [], passanten = [];
  const waag = s => (s.richtung || (s.w >= s.h ? 'waagrecht' : 'senkrecht')) === 'waagrecht';
  const inR = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  const inStrasse = (x, y, ausser) => strassen.some(s => s !== ausser && inR(s, x, y));
  // Kreuzungen = Überschneidung zweier Straßen
  const kreuzungen = [];
  for (let i = 0; i < strassen.length; i++) for (let j = i + 1; j < strassen.length; j++) {
    const a = strassen[i], b = strassen[j], x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y), x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h);
    if (x1 > x0 && y1 > y0) kreuzungen.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }
  // Zebrastreifen = Gehweg-Kästchen auf einer Straße; je Straße gesammelt als Rechteck quer über die Fahrbahn
  const zebras = [];
  for (const s of strassen) for (const g of gehwege) {
    const x0 = Math.max(s.x, g.x), y0 = Math.max(s.y, g.y), x1 = Math.min(s.x + s.w, g.x + g.w), y1 = Math.min(s.y + s.h, g.y + g.h);
    if (x1 <= x0 || y1 <= y0) continue;
    // nur das Stück, das nicht in einer anderen Straße (der Kreuzung) liegt
    const r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0, strasse: s };
    if (waag(s)) { if (!inStrasse(x0, y0, s)) zebras.push(r); } else if (!inStrasse(x0, y0, s)) zebras.push(r);
  }

  // ---- Autos ----
  const spuren = [];
  for (const s of strassen) {
    const wg = waag(s), breite = wg ? s.h : s.w, laenge = wg ? s.w : s.h; if (breite < 2) continue;
    for (const vor of [1, -1]) {
      // Spurmitte quer zur Straße; Rechtsverkehr
      const quer = wg ? s.y + breite * (vor > 0 ? 0.75 : 0.25) : s.x + breite * (vor > 0 ? 0.25 : 0.75);
      spuren.push({ s, wg, vor, quer, von: (wg ? s.x : s.y) - 6, bis: (wg ? s.x : s.y) + laenge + 6, autos: [] });
    }
  }
  for (const sp of spuren) {
    const n = Math.max(1, Math.round((sp.bis - sp.von) / autosJe));
    for (let i = 0; i < n; i++) {
      const art = z() < radAnteil && e.katalog.has('radfahrer') ? 'radfahrer' : sp.wg && z() < 0.15 ? 'kleinbus' : 'auto', lang = art === 'kleinbus' ? 3 : art === 'radfahrer' ? 1 : 2;
      const v = { farbe: z.wahl(FARBEN) }; if (!sp.wg) v.sicht = sp.vor > 0 ? 'vorn' : 'hinten';
      const d = e.welt.ding(art, { v, spiegel: sp.wg && sp.vor < 0 }); d.z.faehrt = true;
      const a = { d, sp, lang: sp.wg || art === 'radfahrer' ? lang : 2, pos: sp.von + (sp.bis - sp.von) * (i + z() * 0.5) / n, tempo: 0, ziel: art === 'radfahrer' ? 1.2 + z() * 0.5 : 2.4 + z() * 1.2, pause: 0, nachts: z() < 0.35 };
      sp.autos.push(a); autos.push(a); dinge.push(d);
    }
  }
  // Vorne und hinten eines Autos entlang seiner Spur
  const front = a => a.pos + a.sp.vor * a.lang / 2, heck = a => a.pos - a.sp.vor * a.lang / 2;
  const kasten = a => { const lo = Math.min(front(a), heck(a)), hi = Math.max(front(a), heck(a)), q = a.sp.quer; return a.sp.wg ? { x: lo, y: q - 0.4, w: hi - lo, h: 0.8 } : { x: q - 0.45, y: lo, w: 0.9, h: hi - lo }; };
  const ueber = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  // Wie weit darf das Auto noch vorfahren, bis es vor r halten muss? (Infinity = r liegt nicht voraus)
  const bisVor = (a, r) => {
    const sp = a.sp, lo = sp.wg ? r.x : r.y, hi = sp.wg ? r.x + r.w : r.y + r.h, q0 = sp.wg ? r.y : r.x, q1 = sp.wg ? r.y + r.h : r.x + r.w;
    if (sp.quer < q0 || sp.quer > q1) return Infinity;
    const f = front(a), rand = sp.vor > 0 ? lo : hi, d = (rand - f) * sp.vor;
    return d < -0.05 ? Infinity : d;   // schon drin oder vorbei: nicht mehr halten
  };

  // ---- Passanten ----
  const wege = gehwege.map(g => ({ g, wg: g.w >= g.h, von: (g.w >= g.h ? g.x : g.y) - 3, bis: (g.w >= g.h ? g.x + g.w : g.y + g.h) + 3 }));
  for (const w of mitPassanten ? wege : []) {
    const n = Math.max(1, Math.round((w.bis - w.von) / passantenJe));
    for (let i = 0; i < n; i++) {
      const art = z() < 0.12 ? 'kind' : z() < 0.25 ? 'senior' : z() < 0.4 ? 'jugend' : 'erwachsen';
      const d = e.welt.ding('figur', { aussehen: { saat: 'passant-' + saat + '-' + dinge.length, art } });
      const hand = z.wahl(DINGE_IN_DER_HAND); if (hand && e.katalog.has(hand)) d.halte(hand);
      // Wetterkleidung: wer bei Regen einen Schirm aufspannt und wer im Winter Mütze und Schal trägt, steht von Anfang an fest
      const schirm = art !== 'kind' && art !== 'jugend' && z() < 0.75 ? z.wahl(SCHIRME) : null, warm = z() < 0.7, grundExtras = [...d.aus.extras];
      const p = { d, hand, schirm, warm, grundExtras, regen: false, winter: false, w, pos: w.von + (w.bis - w.von) * z(), vor: z() < 0.5 ? 1 : -1, tempo: (art === 'kind' ? 1.6 : art === 'senior' ? 0.75 : 1.05) * (0.85 + z() * 0.3), quer: 0.3 + z() * 0.3, nachts: z() < 0.3 };
      passanten.push(p); dinge.push(d);
    }
  }
  const aufZebra = p => { const x = p.w.wg ? p.pos : p.w.g.x + p.quer, y = p.w.wg ? p.w.g.y + p.quer : p.pos; return zebras.find(r => inR(r, x, y)); };

  // ---- Laternen ----
  const belag = (x, y) => e.boden.belag(Math.floor(x), Math.floor(y)).split(':')[0];
  if (laternenAbstand > 0 && e.katalog.has('strassenlaterne')) for (const g of gehwege) {
    const wg = g.w >= g.h, lang = wg ? g.w : g.h;
    for (let i = Math.floor(laternenAbstand / 2); i < lang; i += laternenAbstand) {
      const cx = wg ? g.x + i : g.x, cy = wg ? g.y : g.y + i;
      if (inStrasse(cx, cy) || frei.some(r => cx >= r.x - 1 && cx < r.x + r.w + 1 && cy >= r.y - 1 && cy < r.y + r.h + 1)) continue;
      // Laterne an die Seite, die von der Straße weg liegt; der Arm zeigt zur Straße
      let x, y, spiegel = false;
      if (wg) { if (belag(cx + 0.5, cy + 1.5) !== 'asphalt') continue; x = cx + 0.5; y = cy + 0.22; }   // nur oberhalb der Fahrbahn: unten würde der hohe Mast in die Straße ragen
      else { const rechts = belag(cx + 1.5, cy + 0.5) === 'asphalt'; x = rechts ? cx + 0.18 : cx + 0.82; y = cy + 0.6; spiegel = !rechts; }
      dinge.push(e.welt.ding('strassenlaterne', { x, y, spiegel }));
    }
  }

  let an = true;
  const schritt = dt => {
    const nacht = e.licht.nacht, wt = e.wetter, regen = wt.art === 'regen' && wt.staerke > 0.15, winter = e.jahreszeit === 'winter' || e.boden.schnee > 0.3;
    // Passanten
    for (const p of passanten) {
      const d = p.d, sichtbar = an && (nacht < 0.6 || p.nachts); d.sichtbar = sichtbar; if (!sichtbar) continue;
      // Bei Regen Schirm auf, danach wieder das alte Ding in die Hand; im Winter Mütze und Schal
      if (p.regen !== regen) { p.regen = regen; if (p.schirm && e.katalog.has(p.schirm)) d.halte(regen ? p.schirm : (p.hand && e.katalog.has(p.hand) ? p.hand : null)); }
      if (p.winter !== winter) { p.winter = winter; d.aus.extras = winter && p.warm ? [...new Set([...p.grundExtras.filter(x => x !== 'kappe'), 'muetze', 'schal'])] : [...p.grundExtras]; }
      let v = p.tempo * (regen ? 1.25 : 1);   // im Regen geht man schneller
      // Vor dem Zebrastreifen warten, wenn ein Auto darauf steht
      const naechst = { w: p.w, quer: p.quer, pos: p.pos + p.vor * 0.5 }, zb = !aufZebra(p) && aufZebra(naechst);
      if (zb && autos.some(a => a.d.sichtbar && ueber(kasten(a), zb))) v = 0;
      p.pos += p.vor * v * dt;
      if (p.pos > p.w.bis) { p.pos = p.w.bis; p.vor = -1; } else if (p.pos < p.w.von) { p.pos = p.w.von; p.vor = 1; }
      const g = p.w.g; d.x = p.w.wg ? p.pos : g.x + p.quer; d.y = p.w.wg ? g.y + p.quer + 0.25 : p.pos + 0.3;
    }
    // Autos
    for (const a of autos) {
      const sichtbar = an && (nacht < 0.6 || a.nachts); a.d.sichtbar = sichtbar; if (!sichtbar) continue;
      const sp = a.sp; let frei = Infinity;
      // Abstand zum Vordermann
      for (const b of sp.autos) if (b !== a && b.d.sichtbar) { const d = (heck(b) - front(a)) * sp.vor; if (d > -0.2 && d < frei) frei = d - 0.7; }
      // Zebrastreifen mit Fußgänger darauf oder kurz davor
      for (const r of zebras) if (r.strasse === sp.s) { const d = bisVor(a, r); if (d < 3 && passanten.some(p => p.d.sichtbar && (aufZebra(p) === r || aufZebra({ w: p.w, quer: p.quer, pos: p.pos + p.vor * 0.7 }) === r))) frei = Math.min(frei, d - 0.25); }
      // Kreuzung: nicht hineinfahren, solange ein Auto quer darin ist
      for (const k of kreuzungen) { const d = bisVor(a, sp.wg ? { x: k.x - 1, y: k.y, w: k.w + 2, h: k.h } : { x: k.x, y: k.y - 1, w: k.w, h: k.h + 2 });   /* schon vor dem Zebrastreifen warten, nicht darauf */ if (d < 2 && autos.some(b => b.d.sichtbar && b.sp.wg !== sp.wg && ueber(kasten(b), k))) frei = Math.min(frei, d - 0.15); }
      const soll = frei < 0.05 ? 0 : Math.min(a.ziel, frei * 1.6);
      a.tempo += Math.max(-6 * dt, Math.min(2.2 * dt, soll - a.tempo)); if (a.tempo < 0) a.tempo = 0;
      a.pos += sp.vor * a.tempo * dt;
      if ((a.pos - sp.bis) * sp.vor > 0 && !sp.autos.some(b => b !== a && Math.abs(b.pos - (sp.vor > 0 ? sp.von : sp.bis)) < (a.lang + b.lang) / 2 + 1.5)) { a.pos = sp.vor > 0 ? sp.von : sp.bis;   // nur neu einsetzen, wenn der Anfang frei ist (sonst wartet es unsichtbar)
        a.d.v.farbe = z.wahl(FARBEN); a.d.aendere && a.d.aendere({ farbe: a.d.v.farbe }); }
      a.d.z.faehrt = a.tempo > 0.15;
      if (sp.wg) { a.d.x = a.pos; a.d.y = sp.quer + 0.38; } else { a.d.x = sp.quer; a.d.y = a.pos + a.lang / 2; /* Fuß des senkrecht fahrenden Fahrzeugs liegt unten */ }
    }
  };
  e.vorBild.push(schritt);
  schritt(0);
  return {
    autos, passanten, zebras, kreuzungen,
    an() { an = true; }, aus() { an = false; for (const d of dinge) d.sichtbar = false; },
    entferne() { const i = e.vorBild.indexOf(schritt); if (i >= 0) e.vorBild.splice(i, 1); for (const d of dinge) d.entferne(true); }
  };
}
