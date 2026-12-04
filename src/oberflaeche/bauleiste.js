// Bauleiste unten im Bau-Modus – Redesign Baumenü (04.12.2026, Auftrag von Lukas: „intuitiver und schön anzusehen“).
// Ideen aus vielen Aufbauspielen:
// - Reiter immer sichtbar, in Gruppen „Bauen · Räume einrichten · Deko & Gelände“ (Cities: Skylines, Die Sims): man sieht
//   jederzeit, wo man ist, und wechselt mit einem Klick – vorher verschwanden die Menüpunkte im Untermenü.
// - Raum-Reiter in der Farbe ihres Raumtyps (Two Point Hospital), dazu leuchtet im Spicker die passende Zeile.
// - Karten mit echten Vorschaubildern (wie im Spiel gemalt), Preis-Schild, Schloss bei gesperrten Möbeln.
// - Karten nach Gruppen geordnet (Ausstattung, Musik, Ton-Technik …) wie bei Planet Coaster.
// - Info-Karte beim Darüberfahren (RimWorld, Die Sims): großes Bild, Preis und was das Möbel bewirkt.
// - Hinweis-Schild über der Leiste mit den Maus- und Tastenbefehlen; Tastenkürzel auf den Karten.
// Rechts immer: Abriss, Rückgängig, Hilfe, Fertig. Was es gibt und was es kostet, kommt vom Spiel (Abfragen).
// Die Ordnung selbst (welche Karte in welche Gruppe) steht ohne Bildschirm in baukatalog.js.
import { TEXTE } from '../inhalte/texte.js';
import { ui, $, euro, esc } from './ui.js';
import { symbolZeichnen } from '../ansicht/zeichnen.js';
import { vorschaubildMalen } from '../ansicht/vorschaubilder.js';
import { REITER_GRUPPEN, REITER_BILD, RAUMTYP_VON, TASTEN, bauGruppen, kategorieVon, infoZeilen, preisVon } from './baukatalog.js';

const T = TEXTE.bauleiste, M = TEXTE.bauMenue;
let kategorie = 'bauen', aufWahl = () => {}, aufBus = () => {}, aufMenue = () => {};
let raumtypen = [];

// Bild einer Karte: Vorschaubild aus dem Katalog der Grafik-Engine, sonst das alte Symbol
const bild = (id, px, klasse = 'bild') => `<canvas class="${klasse}" data-bild="${id}" width="${px}" height="${px}"></canvas>`;
function bilderMalen(wurzel) {
  for (const c of wurzel.querySelectorAll('canvas[data-bild]')) {
    if (c.dataset.gemalt) continue;
    if (!vorschaubildMalen(c, c.dataset.bild)) symbolZeichnen(c.getContext('2d'), c.dataset.bild, c.width);
    c.dataset.gemalt = '1';
  }
}
const arten = () => ui.spiel.moebelArten();
const raumtyp = kat => raumtypen.find(t => t.id === RAUMTYP_VON[kat]);

// ---- Reiter oben ----
function reiterBauen() {
  $('bauReiter').innerHTML = REITER_GRUPPEN.map(g => `<div class="reiter-gruppe" role="presentation"><small>${esc(M.gruppen[g.id])}</small><div>`
    + g.reiter.map(k => {
      const t = raumtyp(k), tipp = t ? `${t.name}\n${M.mindestgroesse(t.minGroesse[0], t.minGroesse[1])}` : `${T.kategorien[k].replace(/­/g, '')}\n${M.reiterTipp[k] || ''}`;
      return `<button role="tab" data-kategorie="${k}" aria-selected="${k === kategorie}" data-tipp="${esc(tipp)}"${t ? ` style="--raumfarbe:${esc(t.farbe)}"` : ''} class="${t ? 'raum-reiter' : ''}">`
        + `${bild(REITER_BILD[k], 64, 'reiter-bild')}<span>${T.kategorien[k]}</span></button>`;
    }).join('') + '</div></div>').join('');
  bilderMalen($('bauReiter'));
}

// ---- Karten in der Ablage ----
function kartenBauen() {
  const gruppen = bauGruppen(kategorie, arten()), t = raumtyp(kategorie);
  $('bauKarten').innerHTML = gruppen.map(g => `<div class="karten-gruppe">${gruppen.length > 1 || t ? `<small class="gruppen-name">${esc(M.untergruppen[g.gruppe])}</small>` : ''}<div class="karten">`
    + g.eintraege.map(e => `<button class="bau-karte" ${e.fenster ? 'data-bus' : `data-werkzeug="${e.id}"`} data-info="${e.id}" aria-pressed="false" aria-label="${esc(e.name)}">
        ${TASTEN[e.id] ? `<kbd>${TASTEN[e.id]}</kbd>` : ''}<span class="schloss" aria-hidden="true"></span>${bild(e.id, 128)}<span class="name">${esc(e.name)}</span><small class="preis" data-preis="${e.id}"></small></button>`).join('')
    + '</div></div>').join('');
  $('bauKarten').scrollLeft = 0;
  $('bauKarten').style.setProperty('--raumfarbe', t ? t.farbe : 'transparent');
  bilderMalen($('bauKarten'));
  letzterStand = '';
  bauleisteAktualisieren();
  pfeileAuffrischen();
}

// Reiter wechseln: nichts mehr gewählt (wie vorher beim Öffnen eines Untermenüs)
function reiterWechseln(k) {
  if (k !== kategorie) { kategorie = k; reiterMarkieren(); kartenBauen(); }
  if (ui.werkzeug) werkzeugWaehlen(null); else aufMenue();
  spickerReiter();
}
function reiterMarkieren() { for (const b of document.querySelectorAll('#bauReiter [data-kategorie]')) b.setAttribute('aria-selected', b.dataset.kategorie === kategorie); }

// Beim Öffnen des Bau-Modus: Reiter „Bauen“, nichts gewählt
export function bauleisteZuruecksetzen() { reiterWechseln('bauen'); }
export const werkzeugGewaehlt = () => !!ui.werkzeug;

// Werkzeug wählen (auch von außen, z. B. Tastenkürzel); null = nichts gewählt (Reiter bleibt)
export function werkzeugWaehlen(id) {
  ui.werkzeug = id;
  const k = id === 'abriss' ? null : kategorieVon(id, arten(), kategorie);
  if (k && k !== kategorie) { kategorie = k; reiterMarkieren(); kartenBauen(); spickerReiter(); }
  for (const b of document.querySelectorAll('.bauleiste [data-werkzeug]')) b.setAttribute('aria-pressed', b.dataset.werkzeug === id);
  const karte = id && document.querySelector(`#bauKarten [data-werkzeug="${id}"]`);
  if (karte) karte.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  tastenHilfe();
  aufWahl(id);
}

// Preise, „zu teuer“ und „gesperrt“ auffrischen (nach jedem Kauf und wenn sich das Geld ändert)
let letzterStand = '';
export function bauleisteAktualisieren() {
  const a = arten(), bk = ui.spiel.baukosten();
  const stand = JSON.stringify([kategorie, ui.werkzeug, a.map(m => [m.leistbar, m.gesperrt, m.forschung]), bk.wandLeistbar, bk.tuerLeistbar, bk.fensterLeistbar, bk.buehneLeistbar]);
  if (stand === letzterStand) return;
  letzterStand = stand;
  for (const el of document.querySelectorAll('.bauleiste [data-preis]')) {
    const p = preisVon(el.dataset.preis, a, bk, euro), karte = el.closest('button');
    el.textContent = p.text;
    karte.classList.toggle('zu-teuer', p.zuTeuer);
    karte.classList.toggle('gesperrt', p.gesperrt);
  }
  for (const b of document.querySelectorAll('.bauleiste [data-werkzeug]')) b.setAttribute('aria-pressed', b.dataset.werkzeug === ui.werkzeug);
  if (infoFuer) infoZeigen(infoFuer.id, infoFuer.karte);   // offene Info-Karte mitziehen
}

// ---- Info-Karte beim Darüberfahren ----
let infoFuer = null;
function infoZeigen(id, karte) {
  const a = arten(), bk = ui.spiel.baukosten(), m = a.find(x => x.id === id), p = preisVon(id, a, bk, euro);
  const name = m ? m.name : T.werkzeuge[id];
  const hinweis = (TEXTE.hinweise[id] || TEXTE.hinweiseAussen[id] || '');
  const zeilen = infoZeilen(id, a, bk);
  const status = p.gesperrt ? `<p class="status gesperrt">${esc(M.gesperrt)} · ${esc(p.text)}</p>` : p.zuTeuer ? `<p class="status zu-teuer">${esc(M.zuTeuer)}</p>` : '';
  const el = $('bauInfo');
  el.innerHTML = `<div class="info-kopf">${bild(id, 192, 'info-bild')}<div><b>${esc(name)}</b>${p.text && !p.gesperrt ? `<span class="info-preis${p.zuTeuer ? ' zu-teuer' : ''}">${esc(p.text)}</span>` : ''}${TASTEN[id] ? `<small class="info-taste">${esc(M.taste(TASTEN[id]))}</small>` : ''}</div></div>`
    + status + (zeilen.length ? `<ul>${zeilen.map(z => `<li class="${z.sym}">${esc(z.text)}</li>`).join('')}</ul>` : '')
    + (hinweis && !zeilen.length ? `<p class="info-text">${esc(hinweis)}</p>` : '');
  bilderMalen(el);
  el.hidden = false;
  infoFuer = { id, karte };
  // über der Karte, so verschoben, dass sie ganz sichtbar bleibt
  const r = karte.getBoundingClientRect(), leiste = document.querySelector('.bauleiste').getBoundingClientRect();
  const x = Math.min(Math.max(8, r.left + r.width / 2 - el.offsetWidth / 2), innerWidth - el.offsetWidth - 8);
  el.style.left = x + 'px'; el.style.bottom = (innerHeight - leiste.top + 10) + 'px';
}
function infoVerstecken() { infoFuer = null; $('bauInfo').hidden = true; }

// ---- Hinweis-Schild: Maus- und Tastenbefehle zum gewählten Werkzeug ----
const ZIEHEN = ['wand', 'abriss', 'strasse', 'weg', 'buehne'];
function tastenHilfe() {
  const id = ui.werkzeug, K = M.tasten, teile = [];
  if (id === 'raum') teile.push(K.raum);
  else if (id && ZIEHEN.includes(id)) teile.push(K.ziehen);
  else if (id) teile.push(K.klick);
  if (id === 'stuhl' || (arten().find(m => m.id === id) || {}).drehbar) teile.push(K.drehen);
  if (id) teile.push(K.rechts);
  $('tastenHilfe').innerHTML = teile.map(t => `<span>${esc(t)}</span>`).join('');
}

// ---- Pfeile links/rechts, wenn nicht alle Karten in die Ablage passen ----
function pfeileAuffrischen() {
  const k = $('bauKarten'), mehr = k.scrollWidth > k.clientWidth + 2;
  $('kartenLinks').hidden = !mehr || k.scrollLeft < 4;
  $('kartenRechts').hidden = !mehr || k.scrollLeft + k.clientWidth > k.scrollWidth - 4;
}

// ---- Spicker oben rechts: Mindestgröße je Raum (Lukas, 27.11.); die Zeile des offenen Raum-Reiters ist hervorgehoben ----
function spickerBauen() {
  const S = TEXTE.raumSpicker;
  $('raumSpicker').innerHTML = `<b>${esc(S.titel)}</b>` + raumtypen.map(t =>
    `<span class="zeile" data-raumtyp="${esc(t.id)}"><i style="background:${t.farbe}"></i><span class="name">${esc(t.name)}</span><span class="mass">${esc(S.groesse(t.minGroesse[0], t.minGroesse[1]))}</span></span>`).join('');
}
function spickerReiter() {
  for (const el of document.querySelectorAll('#raumSpicker [data-raumtyp]')) el.classList.toggle('aktiv', el.dataset.raumtyp === RAUMTYP_VON[kategorie]);
}
// Beim Ziehen einer Wand (03.12., Lukas): Zeilen, deren Mindestgröße erreicht ist, leuchten grün. ids kommen aus wandVorschau.
export function spickerMarkieren(ids) {
  const an = new Set(ids || []);
  for (const el of document.querySelectorAll('#raumSpicker [data-raumtyp]')) el.classList.toggle('erreicht', an.has(el.dataset.raumtyp));
}

export function bauleisteEinrichten({ beiWahl, beiBus, beiMenue }) {
  aufWahl = beiWahl; aufBus = beiBus; aufMenue = beiMenue || (() => {});
  raumtypen = ui.spiel.raumtypen();
  spickerBauen();
  $('textAbriss').textContent = T.werkzeuge.abriss;
  for (const [id, tipp] of [['abrissKnopf', M.abrissTipp], ['zurueck', M.rueckgaengigTipp], ['editorZu', M.fertigTipp], ['hilfeEditor', M.hilfeTipp]]) $(id).dataset.tipp = tipp;
  bilderMalen(document.querySelector('.bau-rechts'));
  reiterBauen(); kartenBauen(); spickerReiter(); tastenHilfe();
  const leiste = document.querySelector('.bauleiste');
  leiste.addEventListener('click', e => {
    const r = e.target.closest('[data-kategorie]');
    if (r) return reiterWechseln(r.dataset.kategorie);
    if (e.target.closest('[data-bus]')) return aufBus();
    const w = e.target.closest('[data-werkzeug]');
    if (w) werkzeugWaehlen(w.dataset.werkzeug === ui.werkzeug ? null : w.dataset.werkzeug);   // nochmal klicken = abwählen
  });
  // Info-Karte: beim Darüberfahren mit der Maus (am iPad nicht – dort zeigt der Hinweis, was das Werkzeug tut)
  leiste.addEventListener('pointerover', e => {
    const k = e.pointerType === 'mouse' && e.target.closest('[data-info]');
    if (k && (!infoFuer || infoFuer.karte !== k)) infoZeigen(k.dataset.info, k);
    else if (!k && infoFuer && !e.target.closest('#bauInfo')) infoVerstecken();
  });
  leiste.addEventListener('pointerleave', infoVerstecken);
  // Mausrad über der Ablage blättert seitwärts; Pfeile blättern um eine Seite
  const k = $('bauKarten');
  k.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { k.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  k.addEventListener('scroll', () => { pfeileAuffrischen(); infoVerstecken(); });
  $('kartenLinks').addEventListener('click', () => k.scrollBy({ left: -k.clientWidth * 0.8, behavior: 'smooth' }));
  $('kartenRechts').addEventListener('click', () => k.scrollBy({ left: k.clientWidth * 0.8, behavior: 'smooth' }));
  addEventListener('resize', pfeileAuffrischen);
}
