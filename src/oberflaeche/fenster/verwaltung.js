// Fenster für Überblick und Planung (0.1.30 aus fenster.js herausgelöst): Finanzen, Ziele, Hilfe, Kirchenjahr, Fest,
// Forschung, Gemeindekalender, Jugendpastor, Zeitung, Wochenzusammenfassung. Nur HTML – Knöpfe behandelt fenster.js.
import { TEXTE } from '../../inhalte/texte.js';
import { HILFE } from '../../inhalte/hilfe.js';
import { ui, euro, zahl1, esc } from '../ui.js';
import { faktorWorte } from './raum.js';
import { geld, minus, mitVorzeichen, plus, vorzeichenKlasse } from './hilfen.js';

// Finanzen: diese Woche nach Kategorien, Kirchkaffee im Detail, Verlauf früherer Wochen, Kassenbuch. Alle Zahlen kommen vom Spiel.
export function finanzFenster() {
  const T = TEXTE.finanzFenster, f = ui.spiel.finanzInfo(), w = f.woche, k = w.kaffee, { einnahmen: EINNAHMEN, ausgaben: AUSGABEN } = f.namen;
  const teil = (posten, namen, vz) => {
    const ids = Object.keys(posten).filter(id => posten[id]);
    return ids.length ? ids.map(id => `<tr><td>${namen[id] || id}</td><td class="zahl">${vz(posten[id])}</td></tr>`).join('')
      : `<tr><td colspan="2" class="leer">${T.keine}</td></tr>`;
  };
  const woche = `<div class="spalten">
      <div><h4>${T.einnahmen}</h4><table class="finanzen hell">${teil(w.einnahmen, EINNAHMEN, plus)}
        <tr class="summe"><td>${T.summe}</td><td class="zahl">${plus(w.summeEinnahmen)}</td></tr></table></div>
      <div><h4>${T.ausgaben}</h4><table class="finanzen hell">${teil(w.ausgaben, AUSGABEN, minus)}
        <tr class="summe"><td>${T.summe}</td><td class="zahl">${minus(w.summeAusgaben)}</td></tr></table></div>
    </div>
    <table class="finanzen hell abstand"><tr class="summe"><td>${T.saldo}</td><td class="zahl ${vorzeichenKlasse(w.saldo)}">${mitVorzeichen(w.saldo)}</td></tr></table>
    <p class="unter">${T.voraussichtlich(euro(f.prognose.einnahmen), euro(f.prognose.ausgaben))}</p>`;
  const kz = (text, x, vz) => `<tr><td>${text}</td><td class="zahl">${T.tassen(x.tassen)}</td><td class="zahl">${vz(x.euro)}</td></tr>`;
  const kaffee = `<table class="finanzen hell drei">
      ${kz(T.kaffeeGottesdienst, k.gottesdienst, plus)}${kz(T.kaffeeOeffnungszeit, k.oeffnungszeit, plus)}
      <tr class="summe">${kz(T.kaffeeVerkauft, k.verkauft, plus).slice(4)}
      ${kz(T.kaffeeEinkauf, k.einkauf, minus)}
      <tr class="summe"><td>${T.kaffeeGewinn}</td><td></td><td class="zahl ${vorzeichenKlasse(k.gewinn)}">${mitVorzeichen(k.gewinn)}</td></tr></table>
    <p class="unter">${T.kaffeeGewinnInfo}</p>`;
  const S = T.spalten;
  const zeile = (x, jetzt) => `<tr${jetzt ? ' class="jetzt"' : ''}><td>${x.woche}${jetzt ? ` <small>(${T.laeuft})</small>` : ''}</td>
    <td class="zahl">${plus(x.summeEinnahmen)}</td><td class="zahl">${minus(x.summeAusgaben)}</td>
    <td class="zahl ${vorzeichenKlasse(x.saldo)}">${mitVorzeichen(x.saldo)}</td>
    <td class="zahl">${T.tassen(x.kaffee.verkauft.tassen)}</td><td class="zahl ${vorzeichenKlasse(x.kaffee.gewinn)}">${mitVorzeichen(x.kaffee.gewinn)}</td>
    <td class="zahl">${geld(x.konto)}</td></tr>`;
  const verlauf = `<table class="finanzen hell verlauf"><tr><th>${S.woche}</th><th>${S.einnahmen}</th><th>${S.ausgaben}</th><th>${S.saldo}</th><th>${S.kaffee}</th><th>${S.kaffeeGewinn}</th><th>${S.konto}</th></tr>
      ${zeile({ ...w, konto: f.konto }, true)}${f.verlauf.map(x => zeile(x, false)).join('')}</table>
    ${f.verlauf.length ? '' : `<p class="leer">${T.verlaufLeer}</p>`}`;
  const DS = T.dauerspenderSpalten, ds = f.dauerspender;
  // Dauerspender (27.11.): nur eine Zeile, aufklappbar für Erklärung und Liste
  const dsAuf = ((ui.fenster && ui.fenster.offen) || []).includes('dauerspender');
  const dauerspenderInhalt = `<p class="unter">${T.dauerspenderInfo(f.dauerspendeRegeln)}</p>` + (ds.length
    ? `<table class="finanzen hell verlauf"><tr><th>${DS.name}</th><th>${DS.betrag}</th><th>${DS.naechster}</th><th>${DS.seit}</th><th>${DS.haltung}</th></tr>
        ${ds.map(d => `<tr><td>${esc(d.name || '–')}</td><td class="zahl">${plus(d.betrag)}</td><td class="zahl">${plus(d.naechster)}</td><td class="zahl">${d.seit}</td><td class="zahl">${d.haltung === null ? '–' : T.dauerspenderHaltung(d.level, d.haltung)}</td></tr>`).join('')}
        <tr class="summe"><td>${T.dauerspenderSumme}</td><td class="zahl">${plus(ds.reduce((a, d) => a + d.betrag, 0))}</td><td class="zahl">${plus(ds.reduce((a, d) => a + d.naechster, 0))}</td><td></td><td></td></tr></table>`
    : `<p class="leer">${T.dauerspenderLeer}</p>`);
  const dauerspender = `<div class="menschengruppe${dsAuf ? ' offen' : ''}"><button class="gruppenkopf" data-gruppe="dauerspender"><span>${dsAuf ? '▾' : '▸'} ${T.dauerspenderZeile(ds.length, plus(ds.reduce((a, d) => a + d.betrag, 0)))}</span></button>${dsAuf ? `<div class="wb-inhalt">${dauerspenderInhalt}</div>` : ''}</div>`;
  const zusatz = b => b.spenderName ? esc(b.spenderName) : b.anlass ? T.anlass[b.anlass] : b.moebelName ? b.moebelName + (b.was === 'verbessern' ? ' ' + T.was.verbessern : '')
    : b.veranstaltungName || (b.was ? T.was[b.was] : '');
  const uhr = b => b.tag === null ? '' : `${TEXTE.tageKurz[b.tag]} ${String(b.stunde).padStart(2, '0')}:${String(b.minute).padStart(2, '0')} · `;
  const kassenbuch = f.buchungen.length
    ? `<ul class="protokoll kassenbuch">${f.buchungen.map(b => {
        const name = (b.seite === 'einnahmen' ? EINNAHMEN : AUSGABEN)[b.kategorie] || b.kategorie, z = zusatz(b);
        const tassen = b.tassen && b.anlass === 'einkauf' ? ` (${T.tassen(b.tassen)})` : '';
        return `<li><span>${uhr(b)}${name}${z ? ' · ' + z : ''}${tassen}</span><b class="${b.seite === 'einnahmen' ? 'ok' : 'fehlt'}">${b.seite === 'einnahmen' ? '+' : '−'}${geld(b.betrag)}</b></li>`;
      }).join('')}</ul>`
    : `<p class="leer">${T.kassenbuchLeer}</p>`;
  return `<h2>${T.titel}</h2><p class="unter staerker">${T.kontostand(geld(f.konto))}</p>
    <h3>${T.dieseWoche(w.woche)}</h3>${woche}
    <h3>${T.kaffee}</h3>${kaffee}
    <h3>${T.dauerspender}</h3>${dauerspender}
    <h3>${T.verlauf}</h3><p class="unter">${T.verlaufInfo(f.verlaufWochen)}</p>${verlauf}
    <h3>${T.kassenbuch}</h3>${kassenbuch}`;
}

// Etappenziele (0.1.25): Etappen mit ihren Zielen; erreichte sind abgehakt, offene zeigen den Stand mit Balken.
export function zieleFenster() {
  const T = TEXTE.ziele, z = ui.spiel.zieleInfo();
  const zeile = x => `<li class="${x.erreicht ? 'ziel-erreicht' : ''}"><span>${x.erreicht ? '✓' : '○'} ${esc(T.ziel[x.mass](x.ab))}</span>${x.erreicht ? `<b>${T.erreicht}</b>`
    : `<span class="ziel-stand"><span class="balken mini"><span style="width:${Math.round(100 * x.stand / x.ab)}%"></span></span><b>${T.stand(x.stand, x.ab)}</b></span>`}</li>`;
  const etappe = e => `<h3 class="${z.aktuell !== null && e.nr > z.aktuell ? 'ziel-spaeter' : ''}">${T.etappe(e.nr, esc(T.etappen[e.nr] || ''))}${e.fertig ? ' ✓' : ''}</h3>
    <ul class="protokoll ziele${z.aktuell !== null && e.nr > z.aktuell ? ' ziel-spaeter' : ''}">${e.ziele.map(zeile).join('')}</ul>`;
  return `<h2>${T.titel}</h2><p class="unter staerker">${T.knopf(z.erreicht, z.gesamt)}</p><p class="unter">${z.aktuell === null ? (z.abschluss !== null ? T.abschluss(Math.max(1, Math.ceil(z.abschluss / 10080))) : T.alleErreicht) : T.info}</p>${z.etappen.map(etappe).join('')}`;
}

// Hilfe: Themenliste → ein Thema (Texte aus inhalte/hilfe.js). Solange sie offen ist, steht die Zeit (start.js).
export const fett = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export function hilfeFenster(f) {
  const H = HILFE, thema = f.thema !== undefined ? H.themen.find(t => t.id === f.thema) : null;
  if (!thema) {
    const liste = H.themen.map(t => `<button class="hilfe-thema" data-hilfe="${t.id}">${esc(t.titel)}</button>`).join('');
    const wieder = ui.spiel.einfuehrungInfo().aus ? `<div class="zeile"><button data-einfuehrung-an>${TEXTE.einfuehrung.einblenden}</button></div>` : '';   // 0.1.33
    return `<h2>${H.titel}</h2><p class="unter">${H.info}</p><div class="hilfe-themen">${liste}</div>${wieder}`;
  }
  const inhalt = thema.inhalt.map(b => typeof b === 'string' ? `<p class="hilfe-text">${fett(b)}</p>`
    : `<ul class="hilfe-punkte">${b.punkte.map(pk => `<li>${fett(pk)}</li>`).join('')}</ul>`).join('');
  return `<h2>${esc(thema.titel)}</h2>${inhalt}
    <div class="zeile"><button data-hilfe-zurueck>${H.zurueck}</button></div>`;
}

// Kirchenjahr: jetzt (Zeit, Farbe, Erklärung, nächster Sonntag), kommende Feste in Worten, alle Zeiten. Alles vom Spiel.
export function kirchenjahrFenster() {
  const K = TEXTE.kirchenjahr, k = ui.spiel.kirchenjahrInfo(), jetzt = k.zeiten.find(t => t.aktuell) || k.zeiten[0];
  const farbe = t => `<span class="farbe" style="background:${t.farbe}"></span>`;
  const feste = k.feste.map(f => {
    const wort = faktorWorte(f.besucher, f.kollekte), p = f.plan;
    const art = p ? (ui.spiel.festMenueInfo(f.schluessel).arten.find(a => a.id === p.art) || {}).name : '';
    // Konfirmation ohne Konfirmanden: kein Planen-Knopf; „fällt aus“ erst nach der Prüfung 7 Tage vorher
    const knopf = f.gross && f.planbar ? `<div class="zeile links"><button data-kj-planen="${f.schluessel}">${p ? K.aendern : K.planen}</button></div>` : '';
    const konfi = f.konfirmanden === null ? '' : `<small class="unter">${K.konfirmation}</small>${f.faelltAus ? `<span class="fehlt">${K.keineKonfirmanden}</span>` : ''}`;
    return `<div class="kachel"><b>${esc(f.konfirmanden !== null ? TEXTE.festMenue.konfirmanden(f.name, f.konfirmanden) : f.name)}</b>
      <span class="klein">${TEXTE.tage[f.wochentag]}, ${f.datum} · ${K.inTagen(f.tageBis)}</span>
      ${wort ? `<span>${wort}</span>` : ''}${f.feiertag ? `<span class="feiertag">${K.feiertag}</span>` : ''}${konfi}
      ${p ? `<span class="ok">${K.geplant(esc(art || ''), esc(p.raumName || '–'), esc(p.leitung || '–'))}</span>` : ''}${knopf}</div>`;
  }).join('');
  const gesperrt = k.gesperrt.map(f => `<button class="kachel" disabled><b>${esc(f.name)}</b><small class="unter">${K.gesperrt}</small></button>`).join('');
  const zeiten = k.zeiten.map(t => `<li${t.aktuell ? ' class="staerker"' : ''}>${farbe(t)} <b>${esc(t.name)}</b> (${K.farben[t.id]}) · ${faktorWorte(t.besucher, t.kollekte) || K.normal}<br><small>${K.erklaerung[t.id]}</small></li>`).join('');
  const heute = [k.heute.fest && K.heute(esc(k.heute.fest)), k.heute.feiertag && K.feiertag].filter(Boolean).join(' · ');
  return `<h2>${K.titel}</h2>
    <h3>${K.jetzt}</h3>
    <p class="unter staerker">${farbe(jetzt)} ${esc(jetzt.name)} (${K.farben[jetzt.id]})${faktorWorte(jetzt.besucher, jetzt.kollekte) ? ' · ' + faktorWorte(jetzt.besucher, jetzt.kollekte) : ''}</p>
    <p class="unter">${K.erklaerung[jetzt.id]}</p>
    <p class="unter">${K.naechsterSonntag(esc(k.sonntag.name), k.sonntag.datum)}${heute ? ' · ' + heute : ''}</p>
    <h3>${K.kommend}</h3><div class="kacheln">${feste}${gesperrt}</div>
    <h3>${K.zeiten}</h3><ul class="quellen kirchenjahr-zeiten">${zeiten}</ul>`;
}

// Fest-Menü: Zeit, Raum, Leitung, Art, Ehrenamtliche wählen → „Fest planen“ oder „Diesmal nicht“.
// Die Auswahl merkt sich das Fenster (f.auswahl), bis „Fest planen“ sie ans Spiel schickt.
export function festFenster(f) {
  const M = TEXTE.festMenue, m = ui.spiel.festMenueInfo(f.schluessel);
  if (!m) return null;
  if (!f.auswahl) f.auswahl = m.auswahl;
  const a = f.auswahl, R = TEXTE.raum;
  const wahl = (feld, wert, aktiv, text, aus = false) => `<button class="kachel klein-kachel${aktiv ? ' aktiv' : ''}" data-fest-feld="${feld}" data-fest-wert="${esc(wert)}" ${aus ? 'disabled' : ''}><b>${text}</b></button>`;
  const uhr = s => `${String(s.stunde).padStart(2, '0')}:00`;
  const gleich = m.raeume.filter(r => m.raeume.filter(x => x.name === r.name).length > 1);
  const raumName = r => gleich.includes(r) ? `${esc(r.name)} ${gleich.filter(x => x.name === r.name).indexOf(r) + 1}` : esc(r.name);
  const wort = faktorWorte(m.besucher, m.kollekte);
  const faellt = m.faellt.map(x => `<li>${M.faellt(x.platz, x.raumName ? esc(x.raumName) : '')}</li>`).join('');
  const ea = m.ehrenamtliche.length
    ? m.ehrenamtliche.map(p => wahl('ehrenamt', p.id, a.ehrenamt.includes(p.id), esc(p.name))).join('')
    : `<p class="leer">${M.keineEA}</p>`;
  const kannPlanen = a.raumNr !== null && a.leitung && a.art;
  const unten = m.offen
    ? `<button data-fest-nicht>${M.nicht}</button><button class="haupt" data-fest-planen ${kannPlanen ? '' : 'disabled'}>${M.planen}</button>`
    : `${m.geplant ? `<button data-fest-nicht>${M.absagen}</button>` : ''}${f.vonKirchenjahr ? `<button data-fest-zurueck>${M.zurueck}</button>` : ''}<button class="haupt" data-fest-planen ${kannPlanen ? '' : 'disabled'}>${M.planen}</button>`;
  return `<h2>${M.titel}</h2>
    <p class="unter staerker">${M.zeile(m.konfirmanden !== null ? M.konfirmanden(esc(m.name), m.konfirmanden) : esc(m.name), TEXTE.tage[m.wochentag], m.datum, TEXTE.kirchenjahr.inTagen(m.tageBis))}</p>
    ${wort ? `<p class="unter">${M.erwartet(wort)}</p>` : ''}
    <h3>${M.zeit}</h3><div class="kacheln">${m.slots.map(s => wahl('slot', s.id, a.slot === s.id, `${R.slots[s.id]} · ${uhr(s)}`)).join('')}</div>
    <h3>${M.raum}</h3>${m.raeume.length ? `<div class="kacheln">${m.raeume.map(r => wahl('raumNr', r.nr, a.raumNr === r.nr, raumName(r))).join('')}</div>` : `<p class="warnung">${M.keinRaum}</p>`}
    <h3>${M.leitung}</h3><div class="kacheln">${m.hauptamtliche.map(p => wahl('leitung', p.id, a.leitung === p.id, esc(p.name))).join('')}</div>
    <p class="unter">${M.imRaum}</p>
    <h3>${M.art}</h3><div class="kacheln">${m.arten.map(x => wahl('art', x.id, a.art === x.id, esc(x.name))).join('')}</div>
    <h3>${M.ehrenamtliche}</h3><div class="kacheln">${ea}</div><p class="unter">${M.eaSpaeter}</p>
    <p class="unter">${M.hinweis}</p>${faellt ? `<ul class="quellen">${faellt}</ul>` : ''}
    <div class="zeile">${unten}</div>`;
}

// Forschung: vorerst ein schlichter Platzhalter-Baum (eine Reihe Knoten). Das Design im Stil eines mittelalterlichen
// Lebensbaums legt Lukas später fest. Abbrechen fragt im Fenster nach (keine Browser-Dialoge).
export function forschungFenster(f) {
  const T = TEXTE.forschung, info = ui.spiel.forschungInfo();
  const knoten = info.forschungen.map(fo => {
    let unten;
    if (fo.zustand === 'erforscht') unten = `<p class="ok">${T.erforscht}</p>`;
    else if (fo.zustand === 'laeuft') {
      unten = `<div class="balken"><span style="width:${Math.round(fo.anteil * 100)}%"></span></div><p class="unter">${T.rest(fo.restSekunden)}</p>`
        + (f.abbrechenFragen
          ? `<p class="warnung">${T.abbrechenFrage}</p><div class="zeile"><button data-forschung-abbrechen-ja>${T.abbrechenJa}</button><button data-forschung-abbrechen-nein>${T.abbrechenNein}</button></div>`
          : `<div class="zeile"><button data-forschung-abbrechen>${T.abbrechen}</button></div>`);
    } else {
      const grund = T.zustand[fo.zustand];
      unten = `${grund ? `<p class="fehlt">${grund}</p>` : ''}<div class="zeile"><button class="haupt" data-forschung="${esc(fo.id)}" ${fo.zustand === 'bereit' ? '' : 'disabled'}>${T.starten}</button></div>`;
    }
    return `<div class="forschung-knoten ${fo.zustand}">
      <b>${esc(fo.name)}</b>
      ${T.beschreibung[fo.id] ? `<p class="unter">${T.beschreibung[fo.id]}</p>` : ''}
      <p class="unter">${T.kosten(euro(fo.kosten.geld), fo.kosten.heiligkeit)}</p>
      <p class="unter" title="${T.dauerInfo}">${T.dauer(fo.dauer)}</p>
      ${unten}</div>`;
  }).join('');
  return `<h2>${T.titel}</h2>
    <p class="unter">${T.vorrat(Math.floor(info.heiligkeit), euro(info.konto))}</p>
    <div class="forschung-baum">${knoten}</div>`;
}
// Gemeindekalender (Lukas, 26.11.): Wochenüberblick über alle Veranstaltungen in allen Räumen, dazu Feste und Kirchkaffee.
// Diese und nächste Woche zum Umschalten. Spalten = Wochentage, Zeilen = Vormittag/Nachmittag/Abend (wie der Wochenplan).
export function kalenderFenster(f) {
  const T = TEXTE.kalender, k = ui.spiel.kalenderInfo(f.versatz || 0);
  const raum = e => e.nummer ? `${esc(e.name)} ${e.nummer}` : esc(e.name || '');
  const uhr = s => `${String(s.stunde).padStart(2, '0')}:00`;
  const kopf = k.tage.map(t => `<th class="${t.heute ? 'heute' : ''}">${TEXTE.tageKurz[t.tag]}<small>${t.datum}</small>${
    t.fest ? `<small class="fest">${esc(t.fest)}</small>` : ''}</th>`).join('');
  const eintrag = e => {
    const name = e.festName ? T.fest(esc(e.festName), esc(e.artName || '')) : esc(e.artName || TEXTE.keineVeranstaltung);
    const grund = e.zustand === 'faelltAus' || e.zustand === 'ausgefallen' ? `<small class="fehlt">${T.zustand[e.zustand]}${T.grund[e.fehlt] ? ` – ${T.grund[e.fehlt]}` : ''}</small>`
      : T.zustand[e.zustand] ? `<small>${T.zustand[e.zustand]}</small>` : '';
    // Bericht (27.11.): vergangene Veranstaltung zeigt Besucher und Geld; Klick öffnet alle Werte unter dem Kalender
    if (e.bericht) {
      const kurz = [`${e.bericht.besucher} ${T.bericht.besucher}`, ...(e.bericht.geld ? [geld(e.bericht.geld)] : [])].join(' · ');
      return `<button class="termin ${e.zustand}${f.bericht === e.id ? ' gewaehlt' : ''}" data-bericht="${esc(e.id)}"><b>${name}</b><small>${raum(e)}</small><small class="werte">${kurz}</small></button>`;
    }
    return `<div class="termin ${e.zustand}"><b>${name}</b><small>${raum(e)}</small>${grund}</div>`;
  };
  // Alle Werte der angeklickten Veranstaltung; was 0 ist, wird nicht gezeigt
  const plus = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 1 })}`;
  const gewaehlt = k.termine.find(e => e.bericht && e.id === f.bericht);
  const berichtZeilen = b => [['besucher', String(b.besucher)], ['keinPlatz', String(b.keinPlatz)], ['kollekte', geld(b.kollekte)], ['spende', geld(b.spende)],
    ['haltung', plus(b.haltung)], ['heiligkeit', plus(b.heiligkeit)], ['bekanntheit', plus(b.bekanntheit)]]
    .filter(([w]) => b[w]).map(([w, text]) => `<tr><td>${T.bericht[w]}</td><td class="zahl">${text}</td></tr>`).join('');
  const bericht = gewaehlt ? `<div class="kalender-bericht"><b>${gewaehlt.festName ? T.fest(esc(gewaehlt.festName), esc(gewaehlt.artName || '')) : esc(gewaehlt.artName || '')}</b>
      <small>${TEXTE.tageKurz[gewaehlt.tag]} ${k.tage[gewaehlt.tag].datum} · ${raum(gewaehlt)}</small><table>${berichtZeilen(gewaehlt.bericht)}</table></div>` : '';
  const reihen = k.slots.map(s => `<tr><th class="slot">${TEXTE.raum.slots[s.id]}<small>${uhr(s)}</small></th>${k.tage.map(t => {
    const hier = k.termine.filter(e => e.tag === t.tag && e.slot === s.id).map(eintrag).join('');
    const kaffee = k.kaffee.filter(e => e.tag === t.tag && e.slot === s.id).map(e => `<div class="termin kaffee"><b>${T.kaffee}</b><small>${raum(e)} · ${T.bis(e.ende)}</small></div>`).join('');
    return `<td class="${t.heute ? 'heute' : ''}">${hier}${kaffee}</td>`;
  }).join('')}</tr>`).join('');
  return `<h2>${T.titel}</h2>
    <div class="eventtypen"><button class="${k.versatz === -1 ? 'aktiv' : ''}" data-kalender="-1">${T.vorherige}</button><button class="${k.versatz === 0 ? 'aktiv' : ''}" data-kalender="0">${T.diese}</button><button class="${k.versatz === 1 ? 'aktiv' : ''}" data-kalender="1">${T.naechste}</button></div>
    <p class="unter">${T.woche(k.woche)}</p>
    <table class="wochenplan kalender"><tr><th></th>${kopf}</tr>${reihen}</table>
    ${bericht}
    ${k.termine.length || k.kaffee.length ? '' : `<p class="unter">${k.versatz === -1 ? T.leerVorher : T.leer}</p>`}`;
}
// Zeitungsartikel vor dem ersten Gottesdienst (Text von Lukas, 26.11.): Schlagzeile, Text, „Weiter“
// Pop-up „Jugendpastor ist da“ (27.11.): Zeit steht, bis man „Weiter“ klickt
export function jugendpastorFenster() {
  if (!ui.spiel.lage().jugendpastor) return null;
  const T = TEXTE.jugendpastor;
  return `<h2>${T.titel}</h2><p>${T.text}</p>
    <div class="zeile"><button class="haupt" data-jugendpastor-weiter>${T.weiter}</button></div>`;
}
export function zeitungFenster() {
  if (!ui.spiel.lage().zeitung) return null;
  const T = TEXTE.zeitung;
  return `<div class="zeitungsartikel"><h2>${T.schlagzeile}</h2><p>${T.text}</p></div>
    <div class="zeile"><button data-zeitung-weiter>${T.weiter}</button></div>`;
}
// Wochenzusammenfassung (27.11.): Kopf mit 4 Kennzahlen (mit Vorwoche), darunter Bereiche zum Aufklappen (alle zu), unten „Weiter“.
// Alle Zahlen kommen fertig vom Spiel (wochenberichtInfo); hier wird nur HTML daraus.
export function wochenberichtFenster(f) {
  const b = ui.spiel.wochenberichtInfo();
  if (!b) return null;
  const T = TEXTE.wochenbericht, K = TEXTE.kalender, offen = f.offen || [], k = b.kennzahlen, v = b.vergleich;
  const zahlVz = n => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 1 })}`;
  const geldVz = n => n === 0 ? geld(0) : mitVorzeichen(n);
  // Kopf: Ergebnis und Besucher mit Veränderung zur Vorwoche, Bekanntheit und Heiligkeit mit Stand und Veränderung der Vorwoche
  const kachel = (titel, wert, klasse, klein) => `<div class="wb-kachel"><small>${titel}</small><b class="${klasse}">${wert}</b><small>${klein}</small></div>`;
  const kacheln = `<div class="wb-kacheln">
    ${kachel(T.kacheln.ergebnis, geldVz(k.ergebnis), vorzeichenKlasse(k.ergebnis), v ? T.zurVorwoche(geldVz(Math.round((k.ergebnis - v.ergebnis) * 100) / 100)) : T.ersteWoche)}
    ${kachel(T.kacheln.besucher, String(k.besucher), '', v ? T.zurVorwoche(zahlVz(k.besucher - v.besucher)) : T.ersteWoche)}
    ${kachel(T.kacheln.bekanntheit, zahlVz(k.bekanntheit), vorzeichenKlasse(k.bekanntheit), `${T.jetzt(zahl1(b.bekanntheit.ende))}${v ? ` · ${T.vorwoche(zahlVz(v.bekanntheit))}` : ''}`)}
    ${kachel(T.kacheln.heiligkeit, zahlVz(k.heiligkeit), vorzeichenKlasse(k.heiligkeit), `${T.jetzt(Math.floor(b.heiligkeit.ende))}${v ? ` · ${T.vorwoche(zahlVz(v.heiligkeit))}` : ''}`)}
  </div>`;
  const bereich = (id, kurz, inhalt) => {
    const auf = offen.includes(id);
    return `<div class="menschengruppe${auf ? ' offen' : ''}"><button class="gruppenkopf" data-gruppe="${id}"><span>${auf ? '▾' : '▸'} ${T.bereiche[id]}</span><small>${kurz}</small></button>${auf ? `<div class="wb-inhalt">${inhalt}</div>` : ''}</div>`;
  };

  // Geld: Kategorien der letzten Woche neben der Vorwoche, Kirchkaffee, Ergebnis; was heute früh schon eingegangen ist
  const g = b.geld, gv = g.vorher, N = b.namen, S = T.spalten;
  const posten = (seite, vz) => {
    const ids = [...new Set([...Object.keys(g[seite]), ...Object.keys(gv ? gv[seite] : {})])].filter(id => g[seite][id] || (gv && gv[seite][id]));
    if (!ids.length) return `<tr><td colspan="${gv ? 3 : 2}" class="leer">${T.keine}</td></tr>`;
    return ids.map(id => `<tr><td>${esc(N[seite][id] || id)}</td><td class="zahl">${vz(g[seite][id] || 0)}</td>${gv ? `<td class="zahl ausgegraut">${vz(gv[seite][id] || 0)}</td>` : ''}</tr>`).join('');
  };
  const zeile = (text, jetzt, vorher, klasse = '') => `<tr class="${klasse}"><td>${text}</td><td class="zahl">${jetzt}</td>${gv ? `<td class="zahl ausgegraut">${vorher}</td>` : ''}</tr>`;
  const kopfZeile = titel => `<tr><th>${titel}</th><th>${S.woche}</th>${gv ? `<th>${S.vorwoche}</th>` : ''}</tr>`;
  const heute = [g.heuteDauerspende ? `<tr><td>${T.heuteDauerspende}</td><td class="zahl">${plus(g.heuteDauerspende)}</td></tr>` : '',
    g.heuteMitglied ? `<tr><td>${T.heuteMitglied}</td><td class="zahl">${plus(g.heuteMitglied)}</td></tr>` : ''].join('');
  const geldInhalt = `<table class="finanzen hell">${kopfZeile(T.einnahmen)}${posten('einnahmen', plus)}${zeile(T.summe, plus(g.summeEinnahmen), gv ? plus(gv.summeEinnahmen) : '', 'summe')}</table>
    <table class="finanzen hell abstand">${kopfZeile(T.ausgaben)}${posten('ausgaben', minus)}${zeile(T.summe, minus(g.summeAusgaben), gv ? minus(gv.summeAusgaben) : '', 'summe')}</table>
    <table class="finanzen hell abstand">${zeile(T.kaffeeTassen, String(g.kaffee.tassen), gv ? String(gv.kaffee.tassen) : '')}${zeile(T.kaffeeGewinn, geldVz(g.kaffee.gewinn), gv ? geldVz(gv.kaffee.gewinn) : '')}
      ${zeile(T.ergebnis, `<span class="${vorzeichenKlasse(g.saldo)}">${geldVz(g.saldo)}</span>`, gv ? geldVz(gv.saldo) : '', 'summe')}</table>
    ${heute ? `<h4>${T.heute}</h4><table class="finanzen hell">${heute}</table>` : ''}`;

  // Veranstaltungen: eine Zeile je Veranstaltung, Ausgefallene mit Grund
  const VS = T.vSpalten, ve = b.veranstaltungen, aus = ve.filter(x => x.ausgefallen).length;
  const raum = x => x.name ? (x.nummer ? `${esc(x.name)} ${x.nummer}` : esc(x.name)) : '';
  const vName = x => x.festName ? K.fest(esc(x.festName), esc(x.artName || '')) : esc(x.artName || TEXTE.keineVeranstaltung);
  const vZeile = x => `<tr><td>${TEXTE.tageKurz[x.tag]} · ${TEXTE.raum.slots[x.slot] || ''}</td><td><b>${vName(x)}</b>${raum(x) ? `<br><small>${raum(x)}</small>` : ''}</td>${x.ausgefallen
    ? `<td colspan="4" class="fehlt">${T.ausgefallen(K.grund[x.grund] || '')}</td>`
    : `<td class="zahl">${x.besucher}</td><td class="zahl">${plus(Math.round((x.kollekte + x.spende) * 100) / 100)}</td><td class="zahl">${zahlVz(x.haltung)}</td><td class="zahl">${zahlVz(x.bekanntheit)}</td>`}</tr>`;
  const vInhalt = ve.length ? `<table class="finanzen hell verlauf"><tr><th>${VS.tag}</th><th>${VS.was}</th><th>${VS.besucher}</th><th>${VS.geld}</th><th>${VS.haltung}</th><th>${VS.bekanntheit}</th></tr>${ve.map(vZeile).join('')}</table>`
    : `<p class="leer">${T.keineVeranstaltungen}</p>`;

  // Gemeinde: nur Listen, in denen jemand steht
  const G = b.gemeinde, nm = x => esc(x.name || T.unbekannt);
  const liste = (titel, leute, text = nm) => leute.length ? `<p class="unter"><b>${titel}:</b> ${leute.map(text).join(', ')}</p>` : '';
  const gInhalt = [liste(T.neueMitglieder, G.neueMitglieder), liste(T.ehemaligeMitglieder, G.ehemaligeMitglieder), liste(T.neueSpender, G.neueSpender), liste(T.ehemaligeSpender, G.ehemaligeSpender),
    liste(T.aufgestiegen, G.aufgestiegen, x => T.levelWechsel(nm(x), x.vorher, x.jetzt)), liste(T.abgestiegen, G.abgestiegen, x => T.levelWechsel(nm(x), x.vorher, x.jetzt))].join('')
    || `<p class="leer">${T.keineAenderung}</p>`;
  const dz = (jetzt, vorher) => jetzt === vorher ? '' : ` (${zahlVz(jetzt - vorher)})`;

  // Bekanntheit & Heiligkeit: Stand vor einer Woche, jetzt, Veränderung
  const WS = T.wSpalten, wz = (titel, w, fmt) => `<tr><td>${titel}</td><td class="zahl">${fmt(w.start)}</td><td class="zahl">${fmt(w.ende)}</td><td class="zahl ${vorzeichenKlasse(w.ende - w.start)}">${zahlVz(Math.round((w.ende - w.start) * 10) / 10)}</td></tr>`;
  const wInhalt = `<table class="finanzen hell verlauf"><tr><th>${WS.wert}</th><th>${WS.start}</th><th>${WS.ende}</th><th>${WS.aenderung}</th></tr>
    ${wz(T.kacheln.bekanntheit, b.bekanntheit, zahl1)}${wz(T.kacheln.heiligkeit, b.heiligkeit, n => String(Math.floor(n)))}</table>`;

  // Monatsblick: nur nach einem Monatsersten
  const mo = b.monat, MZ = T.monatZeilen, monatName = m => `${T.monate[m.monat - 1]} ${m.jahr}`;
  const mInhalt = mo ? `<table class="finanzen hell"><tr><td>${MZ.anzahl}</td><td class="zahl">${mo.anzahl}</td></tr><tr><td>${MZ.beitrag}</td><td class="zahl">${geld(mo.beitrag)}</td></tr>
      <tr class="summe"><td>${MZ.summe}</td><td class="zahl">${plus(mo.summe)}</td></tr>
      ${mo.vorher ? `<tr><td>${MZ.vormonat} (${monatName(mo.vorher)})</td><td class="zahl ausgegraut">${plus(mo.vorher.summe)}</td></tr>` : ''}</table>` : '';

  return `<h2>${T.titel(b.woche)}</h2><p class="unter">${T.unter}</p>${kacheln}
    ${bereich('geld', T.geldKurz(geldVz(g.saldo), geld(g.konto)), geldInhalt)}
    ${bereich('veranstaltungen', T.veranstaltungenKurz(ve.length, aus), vInhalt)}
    ${bereich('gemeinde', T.gemeindeKurz(G.mitglieder, dz(G.mitglieder, G.mitgliederVorher), G.spender, dz(G.spender, G.spenderVorher)), gInhalt)}
    ${bereich('werte', T.werteKurz(zahlVz(k.bekanntheit), zahlVz(k.heiligkeit)), wInhalt)}
    ${mo ? bereich('monat', T.monatKurz(monatName(mo), plus(mo.summe)), mInhalt) : ''}
    ${b.offen ? `<div class="zeile wb-weiter"><button data-wochenbericht-weiter>${T.weiter}</button></div>` : ''}`;
}
