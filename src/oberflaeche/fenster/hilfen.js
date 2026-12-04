// Kleine Helfer für die Fenster (0.1.30 aus fenster.js herausgelöst): Zahlen und Termine als Text.
import { TEXTE } from '../../inhalte/texte.js';
export const ART_TEXT = TEXTE.personKarte.art;   // „Hauptamtlich“ / „Ehrenamtlich“ für die Mitarbeiter-Kacheln im Raum- und Foyer-Fenster (fehlte in 0.1.17: Raum-Fenster ging nicht mehr auf)
export const faktor = f => f.toLocaleString('de-DE', { maximumFractionDigits: 2 });

export const pz = v => (Math.round(v * 1000) / 10).toLocaleString('de-DE', { maximumFractionDigits: 1 });   // 0.045 → „4,5“
export const uhrText = (stunde, minute = 0) => minute ? `${stunde}:${String(minute).padStart(2, '0')}` : `${stunde}`;
export const geld = n => `${n.toLocaleString('de-DE', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} €`;
export const mitVorzeichen = n => (n > 0 ? '+' : n < 0 ? '−' : '') + geld(Math.abs(n));
export const vorzeichenKlasse = n => n > 0 ? 'ok' : n < 0 ? 'fehlt' : '';
export const plus = n => (n ? '+' : '') + geld(n), minus = n => (n ? '−' : '') + geld(n);   // bei 0 ohne Vorzeichen
export const dez = n => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
export const prozent = n => (Math.round(n * 1000) / 10).toLocaleString('de-DE') + ' %';
export const terminKurz = (tag, slot, slots) => TEXTE.raum.termin(TEXTE.tage[tag], TEXTE.raum.slots[slot], `${String(slots.find(x => x.id === slot).stunde).padStart(2, '0')}:00`);
