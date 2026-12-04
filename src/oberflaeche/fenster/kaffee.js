// Fenster rund ums Kirchkaffee (0.1.30 aus fenster.js herausgelöst): Kaffeemaschine, Verbessern, Tontechnikrack,
// Automat, Kirchkaffee-Raum und Lager. Nur HTML aus den Antworten des Spiels – Knöpfe behandelt fenster.js.
import { TEXTE } from '../../inhalte/texte.js';
import { ui, euro, zahl1, esc } from '../ui.js';
import { pz, uhrText } from './hilfen.js';

// Kaffeemaschine: Füllstand (aufgefüllt wird vom Ehrenamtlichen im Laden)
export function maschinenFenster(f) {
  const m = ui.spiel.maschineInfo(f.x, f.y);
  if (!m) return null;
  if (m.art === 'sandwichmaker') {   // Sandwichmaker (27.11.)
    const S = TEXTE.sandwichmaker;
    return `<h2>${S.titel}</h2>
      <div class="balken"><span style="width:${Math.round(m.fuellung / m.fassung * 100)}%"></span></div>
      <p class="unter">${S.fuellstand(m.fuellung, m.fassung)}</p>
      ${m.fuellung === 0 ? `<p class="warnung">${S.leer}</p>` : ''}
      ${m.imKirchkaffee ? `<p class="unter">${S.erklaerung(euro(m.preis), m.chance, zahl1(m.laden), euro(m.einkaufPreis))}</p>` : `<p class="warnung">${S.nichtImKaffee}</p>`}`;
  }
  const T = TEXTE.maschine;
  return `<h2>${T.titel}</h2>
    <div class="balken"><span style="width:${Math.round(m.fuellung / m.fassung * 100)}%"></span></div>
    <p class="unter">${T.fuellstand(m.fuellung, m.fassung)}</p>
    ${m.fuellung === 0 ? `<p class="warnung">${T.leer}</p>` : ''}
    ${m.imKirchkaffee ? `<p class="unter">${T.auffuellen}</p>` : `<p class="warnung">${T.nichtImKaffee}</p>`}
    ${verbessernTeil(f)}`;
}

// ---- Stufen (27.11.): Teil „Verbessern“ – im eigenen Fenster und unter Kaffeemaschine/Automat ----
export function werteText(art, w) {
  const W = TEXTE.verbessern.wert;
  return Object.entries(w).map(([k, v]) => W[k] ? W[k](v, art) : '').filter(Boolean).join(' · ');
}
export function verbessernTeil(f, mitKopf = false) {
  const v = ui.spiel.moebelStufeInfo(f.x, f.y);
  if (!v) return '';
  const T = TEXTE.verbessern, n = v.naechste, a = v.alle;
  const naechste = n
    ? `<h3>${T.naechste(esc(n.name))}</h3><p class="unter">${werteText(v.art, n.werte)}</p>
       <div class="typen"><button data-moebel-verbessern ${n.leistbar ? '' : 'disabled'}>${T.knopf(euro(n.preis))}</button></div>
       ${n.leistbar ? '' : `<p class="unter">${T.keinGeld}</p>`}`
    : `<p class="unter">${T.hoechste}</p>`;
  const alle = !a ? '' : a.anzahl
    ? `<div class="typen"><button data-moebel-alle ${a.leistbar ? '' : 'disabled'}>${T.alle(esc(v.name), a.anzahl, euro(a.preis))}</button></div>`
    : `<p class="unter">${T.alleHoechste}</p>`;
  return `${mitKopf ? '' : `<h3>${T.titel}</h3>`}
    <p class="unter staerker">${T.stufe(esc(v.stufenName), v.stufe, v.maxStufe)}</p>
    <p class="unter">${werteText(v.art, v.werte)}</p>
    ${naechste}${alle}`;
}
export function verbessernFenster(f) {
  const v = ui.spiel.moebelStufeInfo(f.x, f.y);
  if (!v) return null;
  return `<h2>${esc(v.name)}</h2>${verbessernTeil(f, true)}`;
}

// ---- Tontechnikrack (27.11.): verbaute Ton-Technik, Leistung jetzt / höchstens, Ausbau ----
export function rackFenster(f) {
  const r = ui.spiel.rackInfo(f.x, f.y);
  if (!r) return null;
  const T = TEXTE.tonrack, V = r.verbaut, L = r.leistung, M = r.module;
  const zeile = (name, wert) => `<tr><td>${name}</td><td>${wert}</td></tr>`;
  const gruppen = (liste, fmt) => liste.length ? liste.map(g => `${g.anzahl} × ${esc(g.name)} (${fmt(g.wert)})`).join('<br>') : T.keine;
  const verbaut = `<table class="baustein rack">
    ${zeile(T.lautsprecher(V.lautsprecherAnzahl, V.lautsprecherMax), gruppen(V.lautsprecher, n => T.personen(n)))}
    ${zeile(T.abdeckung, T.abdeckungWert(V.lautsprecherPlaetze, V.abdeckung > 1 ? pz(V.abdeckung - 1) : null, V.plaetze, r.sitzplaetze))}
    ${zeile(T.subwoofer(V.subwoofer.reduce((a, g) => a + g.anzahl, 0), V.subwooferMax), gruppen(V.subwoofer, b => `+${pz(b)} %`))}
    ${zeile(T.pult, V.pult ? `${esc(V.pult.name)} · ${T.stufe(V.pult.stufe, V.pult.maxStufe)}` : T.keine)}
    ${zeile(T.techniker, V.techniker ? T.technikerWert(esc(V.techniker.name), V.techniker.level) : T.keinTechniker)}
    ${zeile(T.musiker, T.musikerWert(V.musiker, V.mikrofon))}
  </table>`;
  const teil = k => L.teile ? `+${pz(L.teile[k])} %` : '–';
  const leistung = `<table class="baustein rack"><tr><th></th><th>${T.jetzt}</th><th>${T.hoechstens}</th></tr>
    ${['grund', 'level', 'subwoofer', 'pult', 'inear', 'plugins'].map(k => `<tr><td>${T.teile[k]}</td><td>${teil(k)}</td><td>+${pz(L.maxTeile[k])} %</td></tr>`).join('')}
    <tr class="summe"><td>${T.zusammen}</td><td>+${pz(L.moeglichJetzt)} %</td><td>+${pz(L.maxBonus)} %</td></tr>
    <tr><td>${T.plaetze}</td><td>${L.plaetze}</td><td>${L.maxPlaetze}</td></tr></table>
    <p class="${L.aktiv ? 'unter' : 'warnung'}">${L.aktiv ? T.laeuft(pz(L.bonus)) : T.fehlt[L.fehlt] || ''}</p>`;
  const stufenModul = (art, wert) => {
    const m = M[art], n = m.naechste;
    const jetzt = m.stufe ? `${esc(m.name)} · ${T.stufe(m.stufe, m.maxStufe)} · ${wert(m.werte)}` : T.nichtEingebaut;
    const knopf = n ? `<div class="typen"><button data-rack="${art}" ${n.leistbar && !n.fehltPult ? '' : 'disabled'}>${T.einbauen(esc(n.name), euro(n.preis))}</button></div>
      <p class="unter">${wert(n)}${n.fehltPult ? ' · ' + T.brauchtPult(n.pult) : !n.leistbar ? ' · ' + TEXTE.verbessern.keinGeld : ''}</p>` : `<p class="unter">${T.voll}</p>`;
    return `<h3>${T.modul[art]}</h3><p class="unter">${T.modulInfo[art]}</p><p class="unter staerker">${jetzt}</p>${knopf}`;
  };
  const plugins = `<h3>${T.modul.plugins}</h3><p class="unter">${T.modulInfo.plugins(M.pluginsAbPult)}</p>
    ${M.pultStufe < M.pluginsAbPult ? `<p class="warnung">${T.brauchtPult(M.pluginsAbPult)}</p>` : ''}
    <div class="typen rack-plugins">${M.plugins.map(p => `<button data-rack="plugin" data-rack-id="${p.id}" ${p.gekauft || !p.leistbar || p.fehltPult ? 'disabled' : ''}>${esc(p.name)}<br><small>${p.gekauft ? T.eingebaut : euro(p.preis)} · +${pz(p.bonus)} %${p.mikrofon ? ' · ' + T.mitMikrofon : ''}</small></button>`).join('')}</div>`;
  return `<h2>${T.titel}</h2>${r.imRaum ? '' : `<p class="warnung">${T.nichtImRaum}</p>`}
    <h3>${T.verbautTitel}</h3>${verbaut}
    <h3>${T.leistungTitel}</h3>${leistung}
    ${stufenModul('inear', w => T.inearWert(w.musiker, pz(w.plus)))}
    ${stufenModul('controller', w => T.controllerWert(pz(w.abdeckung - 1)))}
    ${plugins}`;
}

// Automat (26.11.): Füllstand (aufgefüllt wird vom Kirchkaffee-Ehrenamtlichen im Laden). Texte je Automat in TEXTE.automat.
export function automatFenster(f) {
  const a = ui.spiel.automatInfo(f.x, f.y);
  if (!a) return null;
  const T = TEXTE.automat, eigen = T[a.art] || {};
  return `<h2>${esc(a.name)}</h2>
    <div class="balken"><span style="width:${Math.round(a.fuellung / a.lager * 100)}%"></span></div>
    <p class="unter">${(eigen.fuellstand || T.fuellstand)(a.fuellung, a.lager)}</p>
    ${a.fuellung === 0 ? `<p class="warnung">${T.leer}</p>` : ''}
    ${a.imRaum ? `<p class="unter">${(eigen.erklaerung || (() => ''))(a.preis, a.einkauf)}</p>` : `<p class="warnung">${T.nichtImKaffee}</p>`}
    ${verbessernTeil(f)}`;
}

// Kirchkaffee: Zustand und eigene Öffnungszeiten (höchstens 3 Schichten pro Woche).
// f.waehlen gesetzt → Wochenplan, in dem man eine Öffnungszeit hinzufügt.
export function kaffeeZustandText(zustand, naechste) {
  const K = TEXTE.kirchkaffee;
  if (zustand === 'zu') return naechste ? K.zuBis(TEXTE.tageKurz[naechste.tag], uhrText(naechste.stunde, naechste.minute)) : K.zu;
  return K[zustand] || '';
}
export function kaffeeFenster(f) {
  const r = ui.spiel.kaffeeRaumInfo(f.nr);
  if (!r) return null;
  const T = TEXTE.kaffeeFenster, voll = r.schichten.length >= r.max;
  const zustand = `<p class="unter staerker">${kaffeeZustandText(r.zustand, r.naechste)}</p>`;
  if (f.waehlen && !voll) {
    const kopf = TEXTE.tageKurz.map(t => `<th>${t}</th>`).join('');
    const gesetzt = (tag, slot) => r.schichten.some(s => s.tag === tag && s.slot === slot);
    const reihen = r.slots.map(s => `<tr><th class="slot">${T.slot[s.id]}</th>${
      TEXTE.tageKurz.map((t, tag) => `<td><button class="planfeld${gesetzt(tag, s.id) ? ' aktiv' : ''}" data-schicht="${tag}:${s.id}" ${gesetzt(tag, s.id) ? 'disabled' : ''} aria-label="${TEXTE.tage[tag]} ${T.slot[s.id]}"></button></td>`).join('')}</tr>`).join('');
    return `<h2>${T.hinzufuegen}</h2><p class="unter">${r.typName}</p>
      <p class="unter">${r.schichtbetrieb ? TEXTE.schichtbetrieb.kaffeeInfo : T.info}</p><table class="wochenplan"><tr><th></th>${kopf}</tr>${reihen}</table>
      <div class="zeile"><button data-zurueck>${TEXTE.raum.zurueck}</button></div>`;
  }
  const liste = r.schichten.map((s, i) => `<div class="kachel klein-kachel schicht"><b>${TEXTE.tage[s.tag]}</b><small>${T.slot[s.slot]}</small>
      <button class="klein-knopf" data-schicht-weg="${i}">${T.entfernen}</button></div>`).join('');
  return `<h2>${r.typName}</h2>${zustand}
    <h3>${T.oeffnungszeiten}</h3><p class="unter">${r.schichtbetrieb ? TEXTE.schichtbetrieb.kaffeeInfo : T.info}</p>
    ${liste ? `<div class="kacheln">${liste}</div>` : ''}
    <div class="typen"><button data-schicht-neu ${voll ? 'disabled' : ''}>${T.hinzufuegen}</button></div>
    ${voll ? `<p class="unter">${T.voll}</p>` : ''}
    <p class="unter staerker">${T.sitzplaetze(r.sitzplaetze.anzahl, r.sitzplaetze.amTisch)}</p>
    <p class="unter">${T.sitzInfo(r.sitzChance)}</p>
    <p class="unter staerker">${T.mindestgaeste(r.mindestgaeste.summe)} (${Object.entries(r.mindestgaeste.teile).filter(([k, n]) => n || k === 'grund').map(([k, n]) => T.mindestTeile[k](n)).join(', ')})</p>
    <p class="unter">${T.mindestInfo}</p>`;
}

// Lager (27.11.): Logistik-Zeiten wie die Öffnungszeiten des Kirchkaffees. f.waehlen gesetzt → Wochenplan zum Hinzufügen.
export function lagerFenster(f) {
  const r = ui.spiel.lagerInfo(f.nr);
  if (!r) return null;
  const T = TEXTE.lagerFenster, slotText = TEXTE.kaffeeFenster.slot;
  const hinweise = r.regale ? '' : `<p class="warnung">${T.keinRegal}</p>`;
  if (f.waehlen) {
    const kopf = TEXTE.tageKurz.map(t => `<th>${t}</th>`).join('');
    const gesetzt = (tag, slot) => r.zeiten.some(s => s.tag === tag && s.slot === slot);
    const reihen = r.slots.map(s => `<tr><th class="slot">${slotText[s.id]}</th>${
      TEXTE.tageKurz.map((t, tag) => `<td><button class="planfeld${gesetzt(tag, s.id) ? ' aktiv' : ''}" data-schicht="${tag}:${s.id}" ${gesetzt(tag, s.id) ? 'disabled' : ''} aria-label="${TEXTE.tage[tag]} ${slotText[s.id]}"></button></td>`).join('')}</tr>`).join('');
    return `<h2>${T.hinzufuegen}</h2><p class="unter">${esc(r.typName)}</p>
      <p class="unter">${T.info}</p><table class="wochenplan"><tr><th></th>${kopf}</tr>${reihen}</table>
      <div class="zeile"><button data-zurueck>${TEXTE.raum.zurueck}</button></div>`;
  }
  const liste = r.zeiten.map((s, i) => `<div class="kachel klein-kachel schicht"><b>${TEXTE.tage[s.tag]}</b><small>${slotText[s.slot]}</small>
      <button class="klein-knopf" data-schicht-weg="${i}">${T.entfernen}</button></div>`).join('');
  return `<h2>${esc(r.typName)}</h2>${hinweise}
    <h3>${T.titel}</h3><p class="unter">${T.info}</p>
    ${liste ? `<div class="kacheln">${liste}</div>` : `<p class="warnung">${T.keineZeiten}</p>`}
    <div class="typen"><button data-schicht-neu>${T.hinzufuegen}</button></div>
    ${r.regale ? `<p class="unter staerker">${T.regale(r.regale)}</p>` : ''}`;
}
