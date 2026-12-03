// Pastoren-Wohnung (0.1.28): Boni der Einrichtung für die Seelsorge. Wer in der Wohnung wohnt und ob sie fertig ist,
// steht in dienst.js (wohnungVon, wohntInWohnung). Kennt keine Texte.
import { WOHNUNG } from '../inhalte/wohnung.js';
import { moebelImRaum } from './moebel.js';
import { wohnungVon } from './dienst.js';
import { daten } from './personen.js';

const OHNE = { chance: 0, haltungGut: 0, erfahrung: 0, moebel: [] };
// Boni für ein Gespräch mit `wer` → { chance, haltungGut, erfahrung, moebel: [ids] } (alles 0 ohne Wohnung oder bei anderen Seelsorgern)
export function wohnungBoni(z, raeume, wer) {
  const w = wer && (daten(wer) || {}).heimgehen ? wohnungVon(z, raeume) : null;   // nur Pastor Harder (der Hausherr)
  if (!w) return { ...OHNE, moebel: [] };
  const aus = { chance: 0, haltungGut: 0, erfahrung: 0, moebel: [] };
  for (const [art, b] of Object.entries(WOHNUNG.moebel)) {
    if (!moebelImRaum(z, w, art).length) continue;
    aus.moebel.push(art);
    for (const k of ['chance', 'haltungGut', 'erfahrung']) aus[k] += b[k] || 0;
  }
  return aus;
}
