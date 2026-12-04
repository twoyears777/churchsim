// Bereich „Mitarbeiter“, Reiter „Übersicht“ (0.1.38, HUD-Schritt 2 – Entwurf von Claude):
// was früher in der Seitenleiste links stand – Haupt- und Ehrenamtliche mit ihrem Einsatz. Klick auf eine Zeile öffnet die Karte der Person.
import { TEXTE } from '../../inhalte/texte.js';
import { ui, esc } from '../ui.js';

export function mitarbeiterFenster() {
  const T = TEXTE.seite, H = TEXTE.hud, l = ui.letzteLage || ui.spiel.lage();
  const gruppe = (art, titel, leer) => {
    const v = l.verfuegbarkeit[art], eigene = l.personen.filter(x => x.art === art);
    // Hauptamtliche gehen nicht heim: ohne Einsatz „verfügbar“ statt „unterwegs“ (wie früher in der Seitenleiste)
    const einsatz = x => x.schichten ? TEXTE.schichtbetrieb.seiteEA(x.einsatz || (x.art === 'hauptamt' ? 'verfügbar' : null), x.daheim, x.schichten.belegt, x.schichten.max, x.schulung) : x.einsatz || 'verfügbar';
    const zeilen = eigene.length ? eigene.map(x => `<tr data-mensch="${esc(x.id)}" data-mart="person"><td>${esc(x.name)}</td><td>${esc(einsatz(x))}</td></tr>`).join('')
      : `<tr><td colspan="2" class="leer">${leer}</td></tr>`;
    return `<h3><span class="punkt ${art}"></span> ${titel} <small>${v.frei}/${v.gesamt} ${T.verfuegbar}</small></h3>
      ${art === 'ehrenamt' ? `<p class="unter">${l.schichtbetrieb ? TEXTE.schichtbetrieb.daheim(l.ehrenamtFrei) : TEXTE.evangelisation.frei(l.ehrenamtFrei)}</p>` : ''}
      <table class="menschen">${zeilen}</table>`;
  };
  return `<h2>${T.mitarbeiter}</h2><p class="unter">${H.mitarbeiterInfo}</p>
    ${gruppe('hauptamt', T.hauptamtliche, T.keineHauptamtlichen)}${gruppe('ehrenamt', T.ehrenamtliche, T.keineEhrenamtlichen)}`;
}
