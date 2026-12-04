// Tooltips (0.1.39, Spiel-Design – Entwurf von Claude): fährt man mit der Maus über ein Element mit `data-tipp`,
// erscheint nach kurzer Zeit ein kleines Schild mit diesem Text – unter dem Element, so verschoben, dass es ganz sichtbar bleibt.
// Ersetzt die grauen Browser-Hinweise (title). Der Text darf mehrere Zeilen haben (\n); die erste Zeile ist fett.
import { $ } from './ui.js';

let ziel = null, uhr = null;

function zeigen() {
  const t = $('tipp'), text = ziel && ziel.dataset.tipp;
  if (!text) return verstecken();
  const [kopf, ...rest] = text.split('\n');
  t.replaceChildren();
  const b = document.createElement('b'); b.textContent = kopf; t.append(b);
  for (const z of rest) { const p = document.createElement('span'); p.textContent = z; t.append(p); }
  t.hidden = false;
  const r = ziel.getBoundingClientRect(), rand = 8;
  let x = r.left + r.width / 2 - t.offsetWidth / 2, y = r.bottom + 8;
  if (y + t.offsetHeight > innerHeight - rand) y = r.top - t.offsetHeight - 8;   // unten kein Platz: darüber
  x = Math.min(Math.max(rand, x), innerWidth - rand - t.offsetWidth);
  t.style.left = x + 'px'; t.style.top = Math.max(rand, y) + 'px';
}
function verstecken() { clearTimeout(uhr); uhr = null; const t = $('tipp'); if (t) t.hidden = true; }

export function tippsEinrichten() {
  document.addEventListener('pointerover', e => {
    const el = e.target.closest && e.target.closest('[data-tipp]');
    if (el === ziel) return;
    ziel = el; verstecken();
    if (el && e.pointerType === 'mouse') uhr = setTimeout(zeigen, 350);
  });
  document.addEventListener('pointerdown', () => { ziel = null; verstecken(); });
  document.addEventListener('keydown', verstecken);
}
// Text eines Tooltips ändern; ist er gerade sichtbar, wird er sofort mit erneuert
export function tippSetzen(el, text) {
  if (!el || el.dataset.tipp === text) return;
  el.dataset.tipp = text;
  el.setAttribute('aria-label', text.split('\n')[0]);
  if (el === ziel && !$('tipp').hidden) zeigen();
}
