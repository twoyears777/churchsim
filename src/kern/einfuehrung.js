// Einführung „Erste Schritte“ (0.1.33, Etappe D – Entwurf von Claude, Lukas legt Schritte und Texte fest).
// Eine kleine Liste führt neue Spieler durch die erste Spielstunde. Jeder Schritt wird am Spielstand abgelesen
// (nichts muss extra gemerkt werden) und hakt sich von selbst ab, sobald er erledigt ist.
// Gespeichert wird nur, ob der Spieler die Liste ausgeblendet hat: z.einfuehrung = { aus }.
// Alte Spielstände, in denen schon ein Gottesdienst war, starten mit ausgeblendeter Liste.
// Schritte, Mindestzahlen und Reihenfolge stehen in EINFUEHRUNG (src/inhalte/einfuehrung.js), die Texte in TEXTE.einfuehrung.
import { EINFUEHRUNG } from '../inhalte/einfuehrung.js';
import { gottesdienstRaeume } from './ablauf.js';
import { moebelImRaum } from './moebel.js';
import { zielStaende } from './ziele.js';
import { daten } from './personen.js';

export function einfuehrungAnlegen(z) {
  if (z.einfuehrung && typeof z.einfuehrung === 'object') return;
  const schonGespielt = !!z.letzterGottesdienst || Object.keys(z.berichte || {}).length > 0;
  z.einfuehrung = { aus: schonGespielt };
}

// Was jeder Schritt am Spielstand prüft (true = erledigt)
const PRUEFUNG = {
  raum: (z, raeume) => raeume.liste.some(r => r.typ && r.typ.id === 'gottesdienst'),
  fertig: (z, raeume) => raeume.liste.some(r => r.typ && r.typ.id === 'gottesdienst' && !(r.probleme || []).length),
  stuehle: (z, raeume) => raeume.liste.some(r => r.typ && r.typ.id === 'gottesdienst' && moebelImRaum(z, r, 'stuhl').length >= EINFUEHRUNG.stuehle),
  veranstaltung: (z, raeume) => gdProgramm(z, raeume).some(p => p.art),
  leitung: (z, raeume) => gdProgramm(z, raeume).some(p => p.art && p.bereit),
  gottesdienst: (z, raeume) => zielStaende(z, raeume).gottesdienste > 0,
  kirchkaffee: (z, raeume) => raeume.liste.some(r => r.typ && r.typ.id === 'kirchkaffee' && !(r.probleme || []).length
    && moebelImRaum(z, r, 'kaffeemaschine').length && moebelImRaum(z, r, 'theke').length),
  ehrenamt: z => Object.values((z.dienst && z.dienst.plan) || {}).some(stellen => Object.values(stellen || {})
    .some(id => (daten((z.personen || []).find(p => p.id === id)) || {}).art === 'ehrenamt'))
};
const gdProgramm = (z, raeume) => gottesdienstRaeume(z, raeume).filter(b => b.typ.id === 'gottesdienst').flatMap(b => b.programm);

// Abfrage: { aus, schritte: [{ id, erledigt }], aktuell (id des ersten offenen Schritts oder null), fertig, zahl, gesamt }
// Schritte bis zum ersten Gottesdienst: Hat schon einer stattgefunden, gelten alle Schritte davor als erledigt
// (auch wenn man später z. B. Stühle umstellt).
export function einfuehrungInfo(z, raeume) {
  einfuehrungAnlegen(z);
  const ids = EINFUEHRUNG.schritte, bisGd = ids.indexOf('gottesdienst');
  const gdWar = bisGd >= 0 && PRUEFUNG.gottesdienst(z, raeume);
  const schritte = ids.map((id, i) => ({ id, erledigt: (gdWar && i <= bisGd) || !!(PRUEFUNG[id] && PRUEFUNG[id](z, raeume)) }));
  const offen = schritte.find(s => !s.erledigt);
  return { aus: !!z.einfuehrung.aus, schritte, aktuell: offen ? offen.id : null, fertig: !offen,
    zahl: schritte.filter(s => s.erledigt).length, gesamt: schritte.length };
}

// Befehl: Liste aus- oder wieder einblenden → 'ok'
export function einfuehrungZeigen(z, an) {
  einfuehrungAnlegen(z);
  z.einfuehrung.aus = !an;
  return 'ok';
}
