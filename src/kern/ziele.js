// Spiellogik der Etappenziele (0.1.25). Ziele und Zahlen in src/inhalte/ziele.js.
// Ziele geben nur eine Richtung vor – sie verändern nichts am Spiel (kein Geld, keine Boni).
// Geprüft wird alle ZIELE_PRUEFEN Spielminuten. Einmal erreicht bleibt erreicht (auch wenn der Wert später wieder sinkt).
// Gespeichert in z.ziele: erreicht (Ziel → Spielminute), rekord (meiste Besucher einer Veranstaltung), gottesdienste (hat schon einer stattgefunden?).
// Alte Spielstände: Was beim ersten Prüfen schon erreicht ist, wird still abgehakt (ohne Einblendung).
import { ZIELE, ZIELE_PRUEFEN, GROSSE_ANSCHAFFUNGEN } from '../inhalte/ziele.js';
import { HEILIGKEIT } from '../inhalte/forschung.js';
import { MELDUNG_DAUER } from '../inhalte/zeit.js';
import { daten } from './personen.js';
import { mitgliederVon } from './mitglieder.js';

export function zieleAnlegen(z) {
  if (z.ziele && typeof z.ziele === 'object' && z.ziele.erreicht) return;
  z.ziele = { erreicht: {}, rekord: 0, gottesdienste: 0, naechste: typeof z.minuten === 'number' ? z.minuten : 0, still: true };
}

// Rekord und „schon ein Gottesdienst gefeiert“ aus den Berichten der Veranstaltungen nachtragen (die Zettel bleiben mindestens eine Woche liegen)
function berichteLesen(z) {
  for (const b of Object.values(z.berichte || {})) {
    if (b.ausgefallen || !(b.besucher > 0)) continue;
    z.ziele.rekord = Math.max(z.ziele.rekord, b.besucher);
    if (HEILIGKEIT.veranstaltungen.includes(b.art)) z.ziele.gottesdienste = 1;
  }
  const lg = z.letzterGottesdienst;   // alte Spielstände: der letzte Gottesdienst zählt auch
  if (lg && !lg.ausgefallen && lg.besucher > 0) { z.ziele.rekord = Math.max(z.ziele.rekord, lg.besucher); z.ziele.gottesdienste = 1; }
}

// Die Maße: aktueller Stand jeder Zahl, an der Ziele hängen
export function zielStaende(z, raeume) {
  zieleAnlegen(z);
  berichteLesen(z);
  const fertigeRaeume = ((raeume && raeume.liste) || []).filter(r => r.typ && !(r.probleme || []).length);
  return {
    gottesdienste: z.ziele.gottesdienste,
    besucherRekord: z.ziele.rekord,
    menschen: (z.besucher || []).length,
    ehrenamt: (z.personen || []).filter(p => (daten(p) || {}).art === 'ehrenamt').length,
    mitglieder: mitgliederVon(z).length,
    dauerspender: Object.keys((z.dauerspende && z.dauerspende.spender) || {}).length,
    bekanntheit: z.bekanntheit || 0,
    raumtypen: new Set(fertigeRaeume.map(r => r.typ.id)).size,
    forschungen: ((z.forschung && z.forschung.fertig) || []).length,
    anschaffungen: GROSSE_ANSCHAFFUNGEN.filter(id => (z.moebel || []).some(m => m.art === id)).length
  };
}

function pruefen(z, raeume) {
  const s = zielStaende(z, raeume), still = !!z.ziele.still;
  for (const ziel of ZIELE) {
    if (ziel.id in z.ziele.erreicht || !((s[ziel.mass] || 0) >= ziel.ab)) continue;
    z.ziele.erreicht[ziel.id] = z.minuten;
    if (!still) z.ziele.meldung = { code: 'zielErreicht', name: ziel.id, zeit: z.minuten };
  }
  // Abschluss-Ziel (0.1.34): alle Ziele erreicht → die Gemeinde ist fertig aufgebaut (einmalig, mit Einblendung)
  if (!z.ziele.abschluss && ZIELE.every(x => x.id in z.ziele.erreicht)) {
    z.ziele.abschluss = z.minuten;
    if (!still) z.ziele.meldung = { code: 'alleZiele', zeit: z.minuten };
  }
  delete z.ziele.still;
  z.ziele.naechste = z.minuten + ZIELE_PRUEFEN;
}

// Schritt fürs Tick-System (ablauf.js)
export function zieleSchritt(z) {
  zieleAnlegen(z);
  return { zeit: Math.max(z.ziele.naechste, z.minuten), tun: (zz, raeume) => pruefen(zz, raeume) };
}

// Einblendung „Ziel erreicht“ noch aktuell? → { code, name (= id des Ziels), zeit } oder null
export function zielMeldung(z) {
  const m = z.ziele && z.ziele.meldung;
  return m && z.minuten - m.zeit < MELDUNG_DAUER ? m : null;
}

// Abfrage fürs Ziele-Fenster: Etappen mit ihren Zielen, Stand und ob erreicht. „aktuell“ = erste Etappe, in der noch etwas offen ist.
export function zieleInfo(z, raeume) {
  const s = zielStaende(z, raeume), etappen = [];
  for (const ziel of ZIELE) {
    let e = etappen.find(x => x.nr === ziel.etappe);
    if (!e) etappen.push(e = { nr: ziel.etappe, ziele: [] });
    const erreicht = ziel.id in z.ziele.erreicht;
    e.ziele.push({ id: ziel.id, mass: ziel.mass, ab: ziel.ab, stand: erreicht ? ziel.ab : Math.min(ziel.ab, Math.floor(s[ziel.mass] || 0)), erreicht });
  }
  etappen.sort((a, b) => a.nr - b.nr);
  for (const e of etappen) e.fertig = e.ziele.every(x => x.erreicht);
  const offen = etappen.find(e => !e.fertig);
  return { etappen, aktuell: offen ? offen.nr : null, abschluss: typeof z.ziele.abschluss === 'number' ? z.ziele.abschluss : null, erreicht: Object.keys(z.ziele.erreicht).filter(id => ZIELE.some(x => x.id === id)).length, gesamt: ZIELE.length };
}
