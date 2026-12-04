// Hauptmenü: erscheint beim Öffnen der App und über Escape bzw. den Knopf „Hauptmenü“ unten links.
// Solange es offen ist, steht die Zeit (start.js meldet dem Spiel dann keine Zeit).
// „Neues Spiel“ setzt über die Schalterwand (spiel.zuruecksetzen) neu auf – die Oberfläche ändert den Spielstand nicht selbst.
// Seit 0.1.42: drei Speicherplätze, Einstellungen und Credits. Das Menü hat dafür „Seiten“: die Startseite mit den
// großen Knöpfen, die Auswahl der Plätze (zum Laden oder für ein neues Spiel), die Rückfrage, Einstellungen und Credits.
import { ui, $, euro } from './ui.js';
import { TEXTE } from '../inhalte/texte.js';
import { VERSION } from '../version.js';
import { spielstandInfo } from '../kern/spiel.js';
import { PLAETZE, aktiverPlatz, platzSetzen, ladenText, hatSpielstand, irgendeinSpielstand, speichern } from './speicher.js';
import { einstellungen, einstellungSetzen, vollbildMoeglich, vollbildAn, vollbildUmschalten, LAUTSTAERKEN } from './einstellungen.js';
import { tippSetzen } from './tipp.js';

const T = TEXTE.hauptmenue;
// seite: 'start' | 'plaetze' | 'rueckfrage' | 'einstellungen' | 'credits'; modus der Plätze: 'neu' | 'laden'
let seite = 'start', modus = 'laden', zielPlatz = 1;
let neuesSpielFn = () => {};

// „Spiel beenden“ gibt es nur dort, wo sich das Fenster wirklich schließen lässt:
// in der installierten App auf dem PC (eigenes Fenster) und später in der Steam-Fassung.
// Die Steam-Hülle kann dafür eine Funktion window.churchsimBeenden bereitstellen.
// Im normalen Browser-Tab und auf dem iPad (dort kann sich eine Web-App nicht selbst schließen) bleibt der Knopf weg.
function beendenMoeglich() {
  if (typeof window.churchsimBeenden === 'function') return true;
  if (navigator.standalone !== undefined) return false;   // iPad/iPhone
  return ['standalone', 'fullscreen', 'window-controls-overlay'].some(m => matchMedia(`(display-mode: ${m})`).matches);
}

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const infoText = n => { const t = ladenText(n); if (t === null) return null; const i = spielstandInfo(t); return i ? T.platzInfo(i, euro(i.konto)) : T.platzKaputt; };

function zeigen() {
  const m = $('hauptmenue');
  m.hidden = !ui.menueOffen;
  document.body.classList.toggle('menue-offen', ui.menueOffen);
  $('menueKnoepfe').hidden = seite !== 'start';
  $('menueRueckfrage').hidden = seite !== 'rueckfrage';
  $('menueSeite').hidden = !['plaetze', 'einstellungen', 'credits'].includes(seite);
  if (!ui.menueOffen) return;
  if (seite === 'start') {
    const da = hatSpielstand();
    $('menueWeiter').disabled = !da;
    $('menueWeiterInfo').textContent = da ? `${T.platz(aktiverPlatz())} · ${infoText(aktiverPlatz()) || ''}` : '';
    $('menueLaden').disabled = !irgendeinSpielstand();
    ($('menueWeiter').disabled ? $('menueNeu') : $('menueWeiter')).focus();
  } else if (seite === 'rueckfrage') {
    $('menueFrage').textContent = T.rueckfragePlatz(zielPlatz);
    $('menueAbbrechen').focus();
  } else seiteBauen();
}

// Inhalt der Unterseiten (Plätze, Einstellungen, Credits) – Texte aus TEXTE, Zahlen aus der Kurzinfo des Spielstands
function seiteBauen() {
  const s = $('menueSeite'), E = einstellungen();
  const zurueck = `<button class="menue-knopf klein" data-menue="zurueck">${esc(T.zurueck)}</button>`;
  if (seite === 'plaetze') {
    let h = `<h2 class="menue-seitentitel">${esc(modus === 'neu' ? T.titelNeu : T.titelLaden)}</h2><div class="menue-plaetze">`;
    for (let n = 1; n <= PLAETZE; n++) {
      const info = infoText(n), leer = info === null, aktuell = n === aktiverPlatz() && !leer;
      const gesperrt = modus === 'laden' && (leer || info === T.platzKaputt);
      h += `<button class="menue-platz${aktuell ? ' aktuell' : ''}" data-platz="${n}"${gesperrt ? ' disabled' : ''}>`
        + `<b>${esc(T.platz(n))}${aktuell ? ` <em>${esc(T.platzAktuell)}</em>` : ''}</b><small>${esc(leer ? T.platzLeer : info)}</small></button>`;
    }
    s.innerHTML = h + `</div>${zurueck}`;
  } else if (seite === 'einstellungen') {
    const schalter = (id, an, gesperrt) => `<button class="menue-schalter${an ? ' an' : ''}" data-schalter="${id}" aria-pressed="${an}"${gesperrt ? ' disabled' : ''}>${esc(an ? T.an : T.aus)}</button>`;
    s.innerHTML = `<h2 class="menue-seitentitel">${esc(T.einstellungen)}</h2><div class="menue-einstellungen">`
      + `<label>${esc(T.vollbild)}</label>${schalter('vollbild', vollbildAn(), !vollbildMoeglich())}`
      + LAUTSTAERKEN.map(k => `<label for="menueLaut-${k}">${esc(T.lautstaerken[k])}</label><span class="menue-regler"><input id="menueLaut-${k}" data-laut="${k}" type="range" min="0" max="100" step="5" value="${E[k]}"><output>${E[k]} %</output></span>`).join('')
      + `<small class="menue-hinweis">${esc(T.lautstaerkeHinweis)}</small>`
      + `<label>${esc(T.startPause)}</label>${schalter('startPause', E.startPause)}`
      + `<label for="menueSprache">${esc(T.sprache)}</label><select id="menueSprache" disabled>${Object.entries(T.sprachen).map(([k, v]) => `<option value="${k}"${k === E.sprache ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>`
      + `<small class="menue-hinweis">${esc(T.spracheHinweis)}</small></div>${zurueck}`;
    for (const r of s.querySelectorAll('[data-laut]'))
      r.addEventListener('input', () => { r.nextElementSibling.textContent = `${r.value} %`; einstellungSetzen(r.dataset.laut, Number(r.value)); });
  } else if (seite === 'credits') {
    s.innerHTML = `<h2 class="menue-seitentitel">${esc(T.credits)}</h2><dl class="menue-credits">`
      + T.creditsListe.map(([rolle, name]) => `<dt>${esc(rolle)}</dt><dd>${esc(name)}</dd>`).join('')
      + `</dl><p class="menue-dank">${esc(T.creditsDank)}</p>${zurueck}`;
  }
  const erster = s.querySelector('button:not(:disabled)'); if (erster) erster.focus();
}

function seiteWechseln(neu) { seite = neu; zeigen(); }

// Spiel fortsetzen: Menü zu; wer „Nach dem Laden pausieren“ eingeschaltet hat, startet mit angehaltener Zeit
function losspielen() {
  if (einstellungen().startPause) ui.spiel.tempoSetzen(0);
  menueSchliessen();
}

function platzGewaehlt(n) {
  if (modus === 'laden') {
    if (n !== aktiverPlatz()) { ui.speichern(); platzSetzen(n); ui.spielWechseln(ladenText(n)); }
    losspielen();
  } else if (hatSpielstand(n)) { zielPlatz = n; seiteWechseln('rueckfrage'); }
  else neuAufPlatz(n);
}

function neuAufPlatz(n) {
  if (n !== aktiverPlatz()) ui.speichern();   // bisheriges Spiel auf seinem Platz sichern
  platzSetzen(n);
  neuesSpielFn();
  speichern(ui.spiel, n);
  menueSchliessen();
}

export function menueOeffnen(schliessenVorher) {
  if (schliessenVorher) schliessenVorher();
  if (ui.speichern) ui.speichern();   // damit die Spielstände im Menü den neuesten Stand zeigen
  ui.menueOffen = true; seite = 'start'; zeigen(); ui.malen();
}
export function menueSchliessen() { ui.menueOffen = false; seite = 'start'; zeigen(); }

// Escape im Menü: Unterseite → zurück zur Startseite, sonst weiterspielen (wenn es einen Spielstand gibt)
export function menueEscape() {
  if (seite === 'rueckfrage') { seiteWechseln('plaetze'); return; }
  if (seite !== 'start') { seiteWechseln('start'); return; }
  if (hatSpielstand()) menueSchliessen();
}

export function hauptmenueEinrichten(neuesSpiel, speichernFn) {
  neuesSpielFn = neuesSpiel;
  $('menueTitel').textContent = T.titel;
  $('menueUntertitel').textContent = T.untertitel;
  $('menueWeiterText').textContent = T.weiterspielen;
  $('menueNeu').textContent = T.neuesSpiel;
  $('menueLaden').textContent = T.laden;
  $('menueEinstellungen').textContent = T.einstellungen;
  $('menueCredits').textContent = T.credits;
  $('menueBeenden').textContent = T.beenden;
  $('menueStudio').textContent = T.studio;
  $('menueVersion').textContent = T.version(VERSION);
  $('menueBeenden').hidden = !beendenMoeglich();
  $('menueBeenden').addEventListener('click', () => {   // ohne Rückfrage – vorher wird gespeichert (Lukas)
    speichernFn();
    if (typeof window.churchsimBeenden === 'function') window.churchsimBeenden(); else window.close();
  });
  $('menueJa').textContent = T.neuStarten;
  $('menueAbbrechen').textContent = T.abbrechen;
  tippSetzen($('hauptmenueAuf'), T.knopf);   // nur Symbol, Name im Tooltip (0.1.39)

  $('menueWeiter').addEventListener('click', losspielen);
  // Neues Spiel: Gibt es noch gar keinen Spielstand, geht es sofort los; sonst zuerst den Platz wählen
  $('menueNeu').addEventListener('click', () => {
    if (!irgendeinSpielstand()) { neuAufPlatz(aktiverPlatz()); return; }
    modus = 'neu'; seiteWechseln('plaetze');
  });
  $('menueLaden').addEventListener('click', () => { modus = 'laden'; seiteWechseln('plaetze'); });
  $('menueEinstellungen').addEventListener('click', () => seiteWechseln('einstellungen'));
  $('menueCredits').addEventListener('click', () => seiteWechseln('credits'));
  $('menueJa').addEventListener('click', () => neuAufPlatz(zielPlatz));
  $('menueAbbrechen').addEventListener('click', () => seiteWechseln('plaetze'));
  $('menueSeite').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k || k.disabled) return;
    if (k.dataset.menue === 'zurueck') seiteWechseln('start');
    else if (k.dataset.platz) platzGewaehlt(Number(k.dataset.platz));
    else if (k.dataset.schalter === 'vollbild') vollbildUmschalten().then(zeigen);
    else if (k.dataset.schalter === 'startPause') { einstellungSetzen('startPause', !einstellungen().startPause); zeigen(); }
  });
  document.addEventListener('fullscreenchange', () => { if (ui.menueOffen && seite === 'einstellungen') zeigen(); });

  ui.menueOffen = true;   // beim Öffnen der App startet man im Hauptmenü
  zeigen();
}
