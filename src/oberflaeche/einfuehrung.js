// Einführung „Erste Schritte“ (0.1.33): kleine Liste oben links unter der Leiste. Zeigt alle Schritte mit Haken,
// beim aktuellen Schritt den Tipp. Die Schritte und ob sie erledigt sind, kommen aus spiel.einfuehrungInfo();
// die Oberfläche macht daraus nur Text. „Ausblenden“ schickt den Befehl einfuehrungZeigen(false),
// wieder einblenden geht über die Hilfe.
import { TEXTE } from '../inhalte/texte.js';
import { ui, $ } from './ui.js';

let letzte = 0, letzterText = '';

export function einfuehrungEinrichten() {
  $('einfuehrung').addEventListener('click', e => {
    if (!e.target.closest('[data-einfuehrung-aus]')) return;
    ui.spiel.einfuehrungZeigen(false); ui.speichern(); einfuehrungAktualisieren(true);
  });
}

// höchstens zweimal pro Sekunde neu ablesen (die Prüfung schaut sich alle Räume an)
export function einfuehrungAktualisieren(sofort = false) {
  const jetzt = performance.now();
  if (!sofort && jetzt - letzte < 500) return;
  letzte = jetzt;
  const T = TEXTE.einfuehrung, info = ui.spiel.einfuehrungInfo(), feld = $('einfuehrung');
  const html = info.aus ? '' : `<div class="einfuehrung-kopf"><b>${T.titel}</b><span>${T.stand(info.zahl, info.gesamt)}</span>
      <button class="klein-knopf" data-einfuehrung-aus>${T.ausblenden}</button></div>
    <ol>${info.schritte.map(s => `<li class="${s.erledigt ? 'erledigt' : s.id === info.aktuell ? 'aktuell' : ''}">${T.schritte[s.id].titel}${
      s.id === info.aktuell ? `<small>${T.schritte[s.id].tipp}</small>` : ''}</li>`).join('')}</ol>
    ${info.fertig ? `<p class="einfuehrung-fertig">${T.fertig}</p>` : ''}`;
  const leiste = document.querySelector('.oben');   // die Leiste oben kann umbrechen – die Liste rutscht darunter
  if (leiste && leiste.offsetHeight) feld.style.top = `${leiste.offsetTop + leiste.offsetHeight + 8}px`;
  if (html === letzterText) return;
  letzterText = html;
  feld.innerHTML = html;
  feld.hidden = info.aus;
}
