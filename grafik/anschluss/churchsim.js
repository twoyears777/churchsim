// Anschluss für Church-Sim: nimmt, was Church-Sim der Darstellung ohnehin liefert (spiel.karte()), und zeigt es mit der Engine.
// Church-Sim bleibt unverändert der Chef über alle Regeln; dieser Anschluss übersetzt nur.
//
//   const ansicht = churchsimAnsicht(engine, { feld: FELD, umgebung: { STRASSEN, GEHWEGE, NACHBARN, BAEUME, GRUNDSTUECK, LADEN }, ladenText: 'Laden', leben: true });
//   leben: Autos, Radfahrer und Laternen auf Straßen und Gehwegen (nur Deko; false schaltet es ab)
//   passanten: Fußgänger auf den Gehwegen – in Church-Sim aus, weil das Spiel eigene Figuren dort laufen lässt (Wunsch von Lukas)
//   tiere: Spatzen, Schmetterlinge und Glühwürmchen auf den Wiesen (nur Deko, Vorschlag; false schaltet es ab)
//   monat (1–12) in zeige(): Jahreszeit für Bäume, Tiere und Passanten; von Dezember bis Februar liegt etwas Schnee (Vorschlag)
//   in jedem Bild:  ansicht.zeige(spiel.karte(), { stunde: 10.5, monat: 11, markiert: id, getragen: id });
import { abgleich } from '../src/welt.js';
import { F } from '../src/katalog/farben.js';
import { dunkler } from '../src/basis.js';
import { STIL } from '../src/stift.js';
import { strassenleben } from '../src/strassenleben.js';
import { tierleben } from '../src/tierleben.js';

// Monat → Jahreszeit (Vorschlag, entscheidet Lukas) und wie viel Schnee dann liegt
export const JAHRESZEIT = [null, 'winter', 'winter', 'fruehling', 'fruehling', 'fruehling', 'sommer', 'sommer', 'sommer', 'herbst', 'herbst', 'herbst', 'winter'];
export const SCHNEE_IM_MONAT = { 12: 0.55, 1: 0.7, 2: 0.45 };

// Belag je Raumtyp (Vorschlag, entscheidet Lukas)
export const RAUM_BELAG = { gottesdienst: 'holzdielen', kirchkaffee: 'fliesen:#ead9bd', gemeindesaal: 'parkett', foyer: 'stein', toiletten: 'kacheln', lager: 'estrich', buero: 'teppich:#6f8fae', wohnung: 'teppich:#a0735f', '': 'roh' };
// Church-Sim-Möbel → Katalog-Kennung, wo die Namen abweichen
export const MOEBEL_ART = { wc: 'wc_kabine' };
// Stufe im Spiel → Stufe im Katalog: Church-Sims Stühle beginnen beim Holzstuhl (Katalog-Stufe 2; Stufe 1 dort ist der Klappstuhl)
export const STUFE_VERSATZ = { stuhl: 1 };
const stufeFuer = m => m.stufe ? m.stufe + (STUFE_VERSATZ[m.art] || 0) : 0;
const FLACH = { strasse: 'asphalt', weg: 'kies', parkplatz: 'asphalt' };
const OBERTEIL = { besucher: '#5b8a72', jugend: '#2fae3c', hauptamt: '#7a5aa6', ehrenamt: '#e08a3c' };
// Instrument → Bewegung des Musikers, und was er dabei in die Hand nimmt
const SPIEL = { gitarre: ['gitarre', 'gitarre'], egitarre: ['gitarre', 'egitarre'], bass: ['gitarre', 'bass'], keyboard: ['tasten'], klavier: ['tasten'], schlagzeug: ['trommeln'], mikrofon: ['singen', 'mikro'], tonpult: ['mischen'] };

// Eigene Grafiken des Anschlusses: Häuser in beliebiger Größe (von oben gesehen) und ein Platzhalter
const EIGENE = [
  { id: 'unbekannt', name: 'Platzhalter', kategorie: 'system', beschreibung: 'Steht für Möbel, die es im Katalog noch nicht gibt.', schatten: { b: 70, h: 30, hoehe: 30, eckig: true }, teile: { haupt: s => { s.rund(-30, -52, 60, 56, 8).male(F.holzBlass, { material: 'holz' }); s.zug([[-18, -40], [18, -8]]).zug([[18, -40], [-18, -8]]).ritze(F.holzDunkel, 3, 0.5); } } },
  {
    id: 'cs_haus', name: 'Haus der Nachbarschaft', kategorie: 'system', beschreibung: 'Dach eines Nachbarhauses von oben, in der Größe aus Church-Sim. Mit v.text wird es zum Laden mit Schild.',
    feld: [-800, -1100, 800, 120],
    schluessel: v => v.b + 'x' + v.h + v.dach + (v.text || ''),
    teile: {
      haupt(s, v) {
        const B = v.b * 100, H = v.h * 100, x0 = -B / 2 + 8, y0 = -H + 8, b = B - 16, h = H - 16, f = v.dach, quer = b >= h;
        s.rund(x0, y0, b, h, 10).male(f, { volumen: 0.1 });
        // Dachhälften: die untere bzw. rechte liegt im Schatten; dazu Ziegelreihen und der First
        const c = s.c; c.save(); c.beginPath(); c.roundRect(x0, y0, b, h, 10); c.clip();
        c.fillStyle = 'rgba(58,36,22,0.16)'; if (quer) c.fillRect(x0, y0 + h / 2, b, h / 2); else c.fillRect(x0 + b / 2, y0, b / 2, h);
        c.strokeStyle = 'rgba(58,36,22,0.22)'; c.lineWidth = 2; c.beginPath();
        if (quer) for (let y = y0 + 16; y < y0 + h; y += 16) { c.moveTo(x0, y); c.lineTo(x0 + b, y); } else for (let x = x0 + 16; x < x0 + b; x += 16) { c.moveTo(x, y0); c.lineTo(x, y0 + h); }
        c.stroke(); c.restore();
        if (v.text) { // Laden: flaches Dach mit Lüftung, vorn eine gestreifte Markise und das Schild
          s.rund(x0 + 14, y0 + 14, b - 28, h - 28, 6).ritze(STIL.linie, 2.4, 0.35); s.rund(x0 + b * 0.62, y0 + h * 0.2, 46, 40, 6).male(F.metall, { material: 'metall' });
          const mb = Math.min(b * 0.5, 260); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? F.papier : F.stoffRot; c.fillRect(-mb / 2 + i * mb / 8, y0 + h - 34, mb / 8 + 0.5, 30); } s.rund(-mb / 2, y0 + h - 34, mb, 30, 4).ritze(STIL.linie, 4, 1);
          if (v.text.trim()) { s.rund(-mb / 2 + 10, y0 + h - 86, mb - 20, 42, 8).male(F.papier); s.text(v.text, 0, y0 + h - 64, 30); }
        } else {
          if (quer) s.rund(x0 - 2, y0 + h / 2 - 5, b + 4, 10, 4).male(dunkler(f, 0.25), { breite: 3 }); else s.rund(x0 + b / 2 - 5, y0 - 2, 10, h + 4, 4).male(dunkler(f, 0.25), { breite: 3 });
          s.rund(x0 + b * 0.68, y0 + h * 0.18, 34, 34, 5).male('#b9695a', { material: 'stein' }); s.rund(x0 + b * 0.68 + 8, y0 + h * 0.18 + 8, 18, 18, 3).male('#3a2c26', { linie: false, volumen: 0 });
          if (b > 220 && h > 220) s.rund(x0 + b * 0.2, y0 + h * 0.66, 50, 36, 4).male(F.glas, { material: 'glas' });
        }
      }
    },
    aufbau(m, d) {
      const v = d.v; m.schatten(v.b * 104, v.h * 100, 70, 0, -v.h * 50, true); m.teil('haupt');
      if (!v.text && m.tag < 0.6) m.partikel('rauch', (v.b * 100 - 16) * 0.18 + 17, -v.h * 100 + 8 + (v.h * 100 - 16) * 0.18 + 8, 0.5);
      if (v.text && m.nacht > 0.3) m.licht(0, 10, 4, '#ffd98a', m.nacht);
      // Abends brennt in manchen Nachbarhäusern Licht (welche, hängt von der Größe ab – bleibt also immer gleich)
      if (!v.text && m.nacht > 0.3) { const an = (v.b * 7 + v.h * 3) % 5 !== 0; if (an) m.licht(-v.b * 18, 6, 2.4, '#ffc979', m.nacht * 0.7); }
    }
  }
];

export function churchsimAnsicht(e, { feld, umgebung = {}, oberteil = OBERTEIL, ladenText = '', leben = true, passanten = false, tiere = true } = {}) {
  for (const a of EIGENE) if (!e.katalog.has(a.id)) e.registriere(a);
  let gebaut = '', lichter = [], B = 0, H = 0, raumVon = new Map(), typVon = new Map();
  const zelle = (k, x, y) => x < 0 || y < 0 || x >= k.w || y >= k.h ? feld.LEER : k.zellen[y * k.w + x];

  // Boden, Wände und Raumlicht neu aufbauen – nur wenn sich am Bau etwas geändert hat
  function bau(k) {
    const schl = k.zellen.join('') + '|' + k.raeume.map(r => r.nr + (r.typ ? r.typ.id : '')).join(',') + '|' + (k.buehne || []).length + '|' + k.moebel.filter(m => FLACH[m.art]).map(m => m.art + m.x + ',' + m.y + (m.dreh ? 'd' : '')).join(';');
    if (schl === gebaut) return; gebaut = schl;
    // Außerhalb der Karte geht der Boden weiter wie am Rand: Straßen und Gehwege laufen bis zum Bildschirmrand
    e.boden.fortsetzen = true;
    if (B !== k.w || H !== k.h) { B = k.w; H = k.h; e.boden.groesse(B, H, 'gras'); e.waende.groesse(B, H); }
    // Erst den ganzen Boden als Liste planen, dann nur die geänderten Kästchen setzen – so wird bei einem Umbau
    // nur neu gemalt, was sich wirklich geändert hat.
    const soll = new Array(B * H).fill('gras'), setze = (x, y, b) => { if (x >= 0 && y >= 0 && x < B && y < H) soll[y * B + x] = b; }, ist = (x, y) => x < 0 || y < 0 || x >= B || y >= H ? null : soll[y * B + x];
    const fuelle = (r, b) => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) setze(x, y, b); };
    // Gehwege zuerst, Straßen darüber: An Kreuzungen läuft so kein Gehweg quer über die Fahrbahn
    for (const g of umgebung.GEHWEGE || []) fuelle(g, 'gehweg');
    for (const s of umgebung.STRASSEN || []) fuelle(s, 'asphalt');
    for (const l of lichter) e.licht.flaecheWeg(l); lichter = []; raumVon = new Map(); typVon = new Map();
    for (const r of k.raeume) {
      const typ = r.typ ? r.typ.id : '', belag = RAUM_BELAG[typ] || 'roh';
      for (const i of r.zellen) { setze(i % k.w, Math.floor(i / k.w), belag); raumVon.set(i, r.nr); }
      typVon.set(r.nr, typ);
      const b = r.box; lichter.push(e.licht.flaeche(b.minX, b.minY, b.maxX - b.minX + 1, b.maxY - b.minY + 1));
    }
    for (const b of k.buehne || []) setze(b.x, b.y, 'podest');
    for (const m of k.moebel) if (FLACH[m.art]) for (const f of m.felder || [{ x: m.x, y: m.y }]) setze(f.x, f.y, FLACH[m.art]);
    // Weg durchs Tor: Endet ein Weg im Tor, führt er über den Grünstreifen bis zum Gehweg
    const g = umgebung.GRUNDSTUECK;
    if (g && g.tor) for (let x = g.tor.x; x < g.tor.x + g.tor.breite; x++) if (ist(x, g.y + g.h - 1) === FLACH.weg) for (let y = g.y + g.h, n = 0; n < 3 && ist(x, y) === 'gras'; y++, n++) setze(x, y, FLACH.weg);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      const t = k.zellen[y * B + x]; e.waende.setze(x, y, t === feld.WAND ? 'wand' : t === feld.TUER ? 'tuer' : t === feld.FENSTER ? 'fenster' : null);
      // Unter Türen liegt der Boden des Raums daneben, damit keine Wiese durchscheint
      if (t !== feld.LEER) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (zelle(k, x + dx, y + dy) === feld.LEER && raumVon.has((y + dy) * B + x + dx)) { setze(x, y, ist(x + dx, y + dy)); break; }
      // Vor einer Außentür: Steinplatten als Eingang (drei breit), damit der Weg sauber am Haus ankommt
      if (t === feld.TUER) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const ax = x + dx, ay = y + dy; if (zelle(k, ax, ay) !== feld.LEER || raumVon.has(ay * B + ax) || !raumVon.has((y - dy) * B + x - dx)) continue;
        for (const q of [-1, 0, 1]) { const px = ax + q * Math.abs(dy), py = ay + q * Math.abs(dx); if (zelle(k, px, py) === feld.LEER && !raumVon.has(py * B + px) && (ist(px, py) === 'gras' || ist(px, py) === FLACH.weg)) setze(px, py, 'eingang'); }
      }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) e.boden.setze(x, y, soll[y * B + x]);
    // Straßenmarkierungen: Mittelstreifen (nicht auf Kreuzungen) und Zebrastreifen, wo ein Gehweg über die Straße führt
    const zeichen = new Map(), strassen = umgebung.STRASSEN || [], inStrasse = (x, y, ausser) => strassen.some(s => s !== ausser && x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h);
    for (const gw of umgebung.GEHWEGE || []) for (let y = gw.y; y < gw.y + gw.h; y++) for (let x = gw.x; x < gw.x + gw.w; x++) {
      const s = strassen.find(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h); if (!s || inStrasse(x, y, s)) continue;
      zeichen.set(y * B + x, (s.richtung || (s.w >= s.h ? 'waagrecht' : 'senkrecht')) === 'waagrecht' ? 'zebra_waagrecht' : 'zebra_senkrecht');
    }
    for (const s of strassen) {
      const waag = (s.richtung || (s.w >= s.h ? 'waagrecht' : 'senkrecht')) === 'waagrecht', mitte = waag ? s.y + Math.floor(s.h / 2) : s.x + Math.floor(s.w / 2);
      if ((waag ? s.h : s.w) < 2) continue;
      for (let i = waag ? s.x : s.y; i < (waag ? s.x + s.w : s.y + s.h); i++) {
        const x = waag ? i : mitte, y = waag ? mitte : i, vor = waag ? [x, y - 1] : [x - 1, y];
        if (inStrasse(x, y, s) || inStrasse(vor[0], vor[1], s) || zeichen.has(y * B + x) || zeichen.has(vor[1] * B + vor[0])) continue;
        zeichen.set(y * B + x, waag ? 'mitte_waagrecht' : 'mitte_senkrecht');
      }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) e.boden.markiere(x, y, zeichen.get(y * B + x) || null);
  }
  // Stühle schauen zur Kanzel oder zum Altar im selben Raum
  function blickZiel(k, m) { const nr = raumVon.get(m.y * k.w + m.x); let best = null, bd = 1e9; for (const o of k.moebel) if ((o.art === 'kanzel' || o.art === 'altar') && raumVon.get(o.y * k.w + o.x) === nr) { const d = Math.abs(o.x - m.x) + Math.abs(o.y - m.y); if (d < bd) { bd = d; best = o; } } if (!best) return 2; const dx = best.x - m.x, dy = best.y - m.y; return Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 2 : 0) : (dx > 0 ? 1 : 3); }
  const BLICK = [0, 90, 180, -90];
  const moebelDing = new Map();

  let strasse = null, tierchen = null, ersterMonat = true;
  function zeige(k, { stunde = 12, monat = null, markiert = null, getragen = null } = {}) {
    bau(k); e.licht.setze(stunde); zahlen(k);
    // Jahreszeit aus dem Spieldatum; im Winter liegt Schnee (das Spiel hat kein eigenes Wetter, darum bestimmt der Anschluss den Boden)
    if (monat && JAHRESZEIT[monat]) { e.jahreszeit = JAHRESZEIT[monat]; e.wetter.bodenAuto = false; const ziel = SCHNEE_IM_MONAT[monat] || 0; e.boden.schnee = ersterMonat ? ziel : e.boden.schnee + Math.max(-0.002, Math.min(0.002, ziel - e.boden.schnee)); ersterMonat = false; }   // beim Laden sofort, danach langsam schneien bzw. tauen
    // Straßenleben einmalig starten, sobald der Boden liegt (Laternen nicht vor Bushaltestelle, Tor und Laden)
    if (leben && !strasse && (umgebung.STRASSEN || []).length) {
      const frei = []; if (k.bus) frei.push({ x: k.bus.x, y: k.bus.y, w: k.bus.w || 3, h: k.bus.h || 1 });
      const g = umgebung.GRUNDSTUECK; if (g && g.tor) frei.push({ x: g.tor.x, y: g.y + g.h, w: g.tor.breite, h: 2 });
      if (umgebung.LADEN && umgebung.LADEN.eingang) frei.push({ x: umgebung.LADEN.eingang.x - 2, y: umgebung.LADEN.eingang.y - 1, w: 4, h: 3 });
      strasse = strassenleben(e, { strassen: umgebung.STRASSEN, gehwege: umgebung.GEHWEGE || [], frei, passanten });
    }
    if (tiere && !tierchen) tierchen = tierleben(e);
    const abend = stunde >= 5 && stunde < 23.5; for (const l of lichter) l.an = abend;
    // Laufende Veranstaltungen: Raum → Anteil der Zeit (0–1). Erstes Drittel Musik, danach Predigt.
    const lauf = new Map(); for (const L of k.laeufe || []) if (L.raum != null) lauf.set(L.raum, L);
    const musik = nr => { const L = lauf.get(nr); return !!L && (L.art === 'lobpreis' || L.art === 'jugendgottesdienst' || L.art === 'chorprobe' || L.anteil < 0.35); };
    const stuhlBlick = new Map(); moebelDing.clear();
    abgleich(e.welt, 'cs-moebel', k.moebel.filter(m => !FLACH[m.art] || m.art === 'parkplatz'), {
      id: m => m.art + '@' + m.x + ',' + m.y + (m.dreh ? 'd' : ''),
      art: m => { const id = MOEBEL_ART[m.art] || m.art; return e.katalog.has(id) ? id : 'unbekannt'; },
      neu: m => {
        const id = MOEBEL_ART[m.art] || m.art, art = e.katalog.get(id) || {}, g = art.groesse || [1, 1], v = m.stufe ? { stufe: stufeFuer(m) } : {};
        if (m.felder && m.felder.length > 1) { const xs = m.felder.map(f => f.x), ys = m.felder.map(f => f.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys); return { x: (x0 + x1 + 1) / 2, y: y1 + 1 - (art.fuss ?? 0.14), v, dreh: x1 > x0 && g[0] < g[1] ? 1 : 0, plopp: true }; }
        return { x: m.x + g[0] / 2, y: m.y + g[1] - (art.fuss ?? 0.14), v, dreh: m.art === 'stuhl' ? (m.blick ?? blickZiel(k, m)) : 0, plopp: true };   // Stuhl: Blickrichtung aus dem Spiel (0 unten, 1 rechts, 2 oben, 3 links), sonst zum Altar/zur Kanzel
      },
      aktualisiere: (d, m) => {
        if (m.stufe && d.v.stufe !== stufeFuer(m)) { d.aendere({ stufe: stufeFuer(m) }); d.effekt('plopp'); }
        if (m.art === 'stuhl' && m.blick != null && d.dreh !== m.blick) { d.dreh = m.blick; d.effekt('plopp'); }   // gedreht
        if (m.anteil != null && 'fuellung' in d.z) d.z.fuellung = m.anteil;
        if (m.art === 'stuhl') stuhlBlick.set(m.x + ',' + m.y, BLICK[d.dreh | 0]);
        const nr = raumVon.get(m.y * k.w + m.x), ton = musik(nr); if ('an' in d.z && (m.art === 'lautsprecher' || m.art === 'subwoofer' || m.art === 'tonpult' || m.art === 'tonrack')) d.z.an = ton; if ('gespielt' in d.z) d.z.gespielt = false;
        moebelDing.set(m.x + ',' + m.y, d); d._m = m;
      }
    });
    // Mitarbeiter: wer bei laufender Musik an einem Instrument steht, spielt; der Hauptamtliche predigt danach
    abgleich(e.welt, 'cs-personen', k.personen, {
      id: p => p.id, art: () => 'figur',
      neu: p => ({ x: p.x + 0.5, y: p.y + 0.8, name: p.name, nameImmer: true, aussehen: { saat: 'person-' + p.id, oberteil: oberteil[p.art] || '#8b8f98', extras: p.art === 'ehrenamt' ? ['schild'] : ['jackett'] } }),
      aktualisiere: (f, p) => {
        f.x = p.x + 0.5; f.y = p.y + 0.8; f.sichtbar = p.id !== getragen;
        const cx = Math.round(p.x), cy = Math.round(p.y), nr = raumVon.get(cy * k.w + cx), L = lauf.get(nr); let tun = null, hand = null;
        if (L && f.tempo < 0.1) {
          const d = moebelDing.get(cx + ',' + cy) || moebelDing.get(cx + ',' + (cy - 1)) || moebelDing.get(cx - 1 + ',' + cy), sp = d && SPIEL[d._m.art];
          if (sp && (musik(nr) || d._m.art === 'tonpult')) { tun = sp[0]; hand = sp[1] || null; if ('gespielt' in d.z) d.z.gespielt = true; f.schau(d._m.art === 'tonpult' ? 180 : 0); }
          else if (p.art === 'hauptamt') { tun = musik(nr) ? 'klatschen' : 'predigen'; f.schau(0); }
        }
        if (f._tun !== tun) { f._tun = tun; f.tu(tun); f.halte(e.katalog.has(hand) ? hand : null); }
      }
    });
    abgleich(e.welt, 'cs-besucher', k.besucher, {
      id: b => b.id, art: () => 'figur',
      neu: b => ({ x: b.x + 0.5, y: b.y + 0.8, name: b.name, aussehen: { saat: 'mensch-' + b.id, oberteil: b.jugend ? oberteil.jugend : oberteil.besucher, art: b.jugend ? 'jugend' : undefined, extras: b.jugend ? ['kapuze'] : [] } }),
      aktualisiere: (f, b) => {
        f.x = b.x + 0.5; f.y = b.y + (b.sitzt ? 0.86 : 0.8); f.setz(!!b.sitzt); f.zeige(b.wc ? 'zeichen_wc' : null); f.markiert = b.id === markiert ? '#fff3a8' : null;
        const cx = Math.round(b.x), cy = Math.round(b.y), nr = raumVon.get(cy * k.w + cx), typ = typVon.get(nr); let tun = null, hand = null;
        if (b.sitzt) {
          const bl = stuhlBlick.get(cx + ',' + cy); if (bl !== undefined) f.schau(bl);
          if (typ === 'kirchkaffee') { tun = 'trinken'; hand = 'tasse'; }
          else if (lauf.has(nr)) tun = musik(nr) ? ['singen', 'haendeHoch', 'singen', 'klatschen', 'singen'][f.saat % 5] : (f.saat % 17 === 0 ? 'schlafen' : 'zuhoeren');
        } else if (b.wc && f.tempo < 0.1) tun = 'zappeln';
        else if (typ === 'kirchkaffee' && f.tempo < 0.1) { tun = 'trinken'; hand = 'becher'; }
        if (f._tun !== tun) { f._tun = tun; f.tu(tun); f.halte(hand); }
      }
    });
    // Einzelstücke der Karte: Bushaltestelle, Infostand vor dem Laden, Plakat am Tor
    const einzel = [];
    if (k.bus && k.bus.stufe) einzel.push({ id: 'bus', art: 'bushaltestelle', x: k.bus.x + (k.bus.w || 3) / 2, y: k.bus.y + (k.bus.h || 1) - 0.2, v: { stufe: Math.min(3, k.bus.stufe) } });
    if (k.evangelisation) einzel.push({ id: 'stand', art: 'evangelisationsstand', x: k.evangelisation.x + (k.evangelisation.w || 2) / 2, y: k.evangelisation.y + (k.evangelisation.h || 1) - 0.1 });
    if (k.plakat && umgebung.GRUNDSTUECK) { const g = umgebung.GRUNDSTUECK; einzel.push({ id: 'plakat', art: 'plakat', x: g.tor.x - 1.4, y: g.y + g.h + 0.9 }); }
    abgleich(e.welt, 'cs-einzel', einzel.filter(x => e.katalog.has(x.art)), { id: x => x.id + (x.v ? x.v.stufe : ''), art: x => x.art, neu: x => ({ x: x.x, y: x.y, v: x.v || {}, plopp: true }) });
  }
  // Beträge über Kunden und Mitarbeitern ("+1 €"): jede Nummer nur einmal aufsteigen lassen
  const gezeigt = new Set();
  function zahlen(k) { for (const zl of k.zahlen || []) { const id = zl.nr + '|' + zl.x + '|' + zl.y; if (gezeigt.has(id)) continue; gezeigt.add(id); const b = zl.betrag; e.partikel.text((b > 0 ? '+' : '−') + Math.abs(b).toLocaleString('de-DE') + ' €', zl.x + 0.5, zl.y - 0.9, b < 0 ? '#c0392b' : '#3f8f4a'); } if (gezeigt.size > 500) gezeigt.clear(); }

  // Einmalig: Bäume, Nachbarhäuser, Laden und der Zaun um das Grundstück
  for (const b of umgebung.BAEUME || []) e.welt.ding('baum', { x: b.x, y: b.y + 0.6 });
  const DACH = { '#b0644a': '#b9695a', '#7c7f86': '#7f858e', '#8c5a42': '#96644a', '#a36b5a': '#a9705c', '#6f7378': '#727880' };
  (umgebung.NACHBARN || []).forEach((n, i) => { if (!n.haus) return; const laden = umgebung.LADEN && umgebung.LADEN.nachbar === i; e.welt.ding('cs_haus', { x: n.haus.x + n.haus.w / 2, y: n.haus.y + n.haus.h, v: { b: n.haus.w, h: n.haus.h, dach: laden ? '#b9b4ab' : (DACH[n.haus.dach] || n.haus.dach), text: laden ? ladenText || ' ' : '' } }); });
  const g = umgebung.GRUNDSTUECK;
  if (g && e.katalog.has('zaun')) {
    for (let x = g.x; x < g.x + g.w; x++) { e.welt.ding('zaun', { x: x + 0.5, y: g.y + 0.12, v: { art: 'quer' } }); if (x < g.tor.x || x >= g.tor.x + g.tor.breite) e.welt.ding('zaun', { x: x + 0.5, y: g.y + g.h + 0.12, v: { art: 'quer' } }); }
    for (let y = g.y; y < g.y + g.h; y++) for (const x of [g.x, g.x + g.w]) e.welt.ding('zaun', { x, y: y + 1.12, v: { art: 'laengs' } });
    for (const x of [g.tor.x, g.tor.x + g.tor.breite]) e.welt.ding('zaun', { x, y: g.y + g.h + 0.14, v: { art: 'pfosten' } });
  }
  return { zeige, leben: () => strasse, tiere: () => tierchen };
}
