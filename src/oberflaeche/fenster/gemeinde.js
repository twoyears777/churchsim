// Fenster rund um Menschen und Gelände (0.1.30 aus fenster.js herausgelöst): Tor, Evangelisation, Besucherkarte,
// Menschen im Ort, Bekanntheit, Gelände, Schaukasten, Einzugsgebiet, Bus, Seelsorge. Nur HTML – Knöpfe behandelt fenster.js.
import { TEXTE } from '../../inhalte/texte.js';
import { ui, euro, esc } from '../ui.js';
import { dez, plus, prozent, terminKurz } from './hilfen.js';

// Pforte (Tor): Plakat aufhängen
export function torFenster() {
  const t = ui.spiel.torInfo(), T = TEXTE.tor;
  const inhalt = t.plakat
    ? `<p class="ok">${T.haengt(t.chance)}</p>`
    : `<p class="unter">${T.chance(t.chanceOhne, t.chanceMit)}</p>
       <div class="typen"><button data-plakat ${t.leistbar ? '' : 'disabled'}>${T.kaufen(euro(t.preis))}</button></div>
       ${t.leistbar ? '' : `<p class="unter">${T.keinGeld}</p>`}`;
  return `<h2>${T.titel}</h2><h3>${T.plakat}</h3><p>${T.info}</p>${inhalt}`;
}

// Feld „Evangelisation!“ vor dem Laden (26.11., abends ausführlicher): wer vor Ort ist mit Evangelisation-Level und Beitrag,
// die Chance pro Passant, wer frei/unterwegs ist und was es heute und diese Woche gebracht hat
export function evangelisationFenster() {
  const e = ui.spiel.evangelisationInfo(), T = TEXTE.evangelisation;
  const zeile = p => {
    const ev = p.evangelisation;
    return `<tr><td><span class="staerker">${esc(p.name)}</span><br><span class="unter">${p.laedtEin ? T.wohin[p.wohin] : T.keinJugo(esc(p.name))}</span></td>
      <td>${T.level(ev.level, ev.maxLevel)}<div class="balken mini"><span style="width:${Math.round(ev.fortschritt * 100)}%"></span></div>
        <span class="unter">${ev.stundenBisNaechstes === null ? T.hoechstes : T.naechstes(ev.stundenBisNaechstes)}</span></td>
      <td class="zahl">${T.beitrag(p.beitrag)}</td></tr>`;
  };
  const leute = e.leute.length
    ? `<table class="finanzen hell"><tr><td class="unter">${T.spalten.name}</td><td class="unter">${T.spalten.level}</td><td class="zahl unter">${T.spalten.beitrag}</td></tr>
        ${e.leute.map(zeile).join('')}</table>`
    : `<p class="unter">${T.niemand}${!e.zeiten || e.zeiten.jetzt ? '' : ' ' + T.zeiten(e.zeiten.von, e.zeiten.bis)}</p>`;   // Schichtbetrieb: keine Uhrzeit (27.11.)
  const jugend = e.leute.some(p => p.jugend && p.laedtEin) ? `<p class="unter">${T.chanceJugend(e.chanceJugend)}</p>` : '';
  const S = e.statistik, stat = k => `<tr><td>${T.statZeilen[k]}</td><td class="zahl">${S.heute[k]}</td><td class="zahl">${S.dieseWoche[k]}</td></tr>`;
  const S0 = TEXTE.schichtbetrieb, dienst = !e.zeiten;   // Schichtbetrieb (27.11.): eingeteilt über den Dienstplan
  return `<h2>${T.titel}</h2><p>${dienst ? S0.evangelisationInfo : T.info}</p>
    <p class="unter staerker">${T.vorOrt(e.leute.length, e.max)}</p>${leute}
    <p class="staerker">${T.chance(e.chance)} ${e.gedeckelt ? `<span class="unter">${T.obergrenze(e.maxChance)}</span>` : ''}</p>${jugend}
    <p class="unter">${T.rechnung}</p>
    <p class="unter">${dienst ? S0.daheim(e.frei) : T.frei(e.frei)}${e.unterwegs ? ' · ' + T.unterwegs(e.unterwegs) : ''}</p>
    <h3>${T.statistik}</h3>
    <table class="finanzen hell"><tr><td></td><td class="zahl unter">${T.statSpalten.heute}</td><td class="zahl unter">${T.statSpalten.woche}</td></tr>
      ${['vorbei', 'angesprochen', 'gekommen'].map(stat).join('')}</table>`;
}

// Besucher-Kärtchen: Bedürfnisse und Zufriedenheit
export function besucherKarte(f) {
  const b = ui.spiel.besucherInfo(f.id);
  if (!b) return null;
  const T = TEXTE.karte, n = b.beduerfnisse;
  const status = s => `<td class="zahl ${s === true ? 'ok' : s === false ? 'fehlt' : ''}">${s === true ? T.erfuellt : s === false ? T.nichtErfuellt : T.offen}</td>`;
  const kopf = `<h2>${esc(b.voll)}</h2>
    <p class="unter">${b.jugend ? `${T.jugendlich} · ` : ''}${b.status === 'passant' ? T.passant : b.status === 'neugierig' ? T.neugierig : b.besuche ? T.besuche(b.besuche) : T.neu}</p>
    ${b.konfi ? `<p class="unter">${T.konfi(b.konfi.anzahl, b.konfi.von)}</p>` : ''}
    ${b.mitglied ? `<p class="unter">${T.mitglied(b.mitglied)}</p>` : ''}
    <h3>${T.zufriedenheit} · ${T.level(b.level, b.levelMax)}</h3>
    <div class="balken"><span style="width:${b.zufriedenheit}%"></span></div><p class="unter">${b.zufriedenheit} / 100</p>
    <p class="unter">${T.levelInfo}</p>
    <p class="unter">${T.lobpreis(Math.round(b.lobpreis * 100))}</p>
    <p class="unter">${T.kaffeeWert(Math.round(b.kaffee * 100))}</p>
    ${b.toilette === null ? '' : `<h3>${T.toilette}</h3><div class="balken"><span style="width:${b.toilette}%"></span></div><p class="unter">${b.toilette} %</p>`}`;
  if (!n) return `${kopf}`;   // Passant: keine Bedürfnisse
  // Letzte Besuche (27.11.): Veranstaltung, Wochentag und Uhrzeit, Haltungsänderung; Heimgeschickte als eigene Zeile
  const lb = b.letzteBesuche || [];
  const plus = x => `${x > 0 ? '+' : ''}${x}`;
  const besuche = `<h3>${T.letzteBesuche}</h3>
    ${lb.length ? `<table class="finanzen hell">${lb.map(e => `<tr><td>${esc(e.festName || e.artName || '')}${e.keinPlatz ? ` <small>${T.keinPlatz}</small>` : ''}${e.level ? ` <small>${T.levelErreicht(e.level)}</small>` : ''}</td>
      <td>${T.zeit(e.tag, e.stunde, e.minute)}</td><td class="zahl ${e.haltung > 0 ? 'ok' : e.haltung < 0 ? 'fehlt' : ''}">${plus(e.haltung)}</td></tr>`).join('')}</table>`
      : `<p class="unter">${T.keineBesuche}</p>`}`;
  // Bedürfnisse am Ende der Woche (25.11.): entwickeln sich mit dem Level
  const wb = b.wochenBeduerfnisse || [];
  const woche = `<h3>${T.wochenBeduerfnisse}</h3>
    ${wb.length ? `<table class="finanzen hell">${wb.map(x => `<tr><td>${T.wochenBeduerfnis[x.id]}</td><td class="zahl ${x.erfuellt ? 'ok' : ''}">${x.erfuellt ? T.erfuelltWoche : T.offenWoche}</td></tr>`).join('')}</table>
      <p class="unter">${T.wochenInfo}</p>` : `<p class="unter">${T.keineWochenBeduerfnisse}</p>`}`;
  return `${kopf}${besuche}${woche}
    <h3>${T.beduerfnisse}</h3>
    <table class="finanzen hell">
      <tr><td>${T.sitzplatz}</td>${status(n.sitzplatz)}</tr>
      <tr><td>${T.kaffee}</td>${n.kaffee === 'keinWunsch' ? `<td class="zahl">${T.keinKaffee}</td>` : status(n.kaffee)}</tr>
      <tr><td>${T.gottesdienst}</td>${status(n.gottesdienst)}</tr>
    </table>`;
}

// Menschen im Ort: oben gesammelte Statistiken, darunter die Gruppen (Status) zum Aufklappen.
// Aufklappen und Sortieren sind nur Anzeige, keine Spielregel; die Zahlen rechnet das Spiel (menschenStatistik).
export const STATUS_REIHE = ['passant', 'neugierig', 'besucher', 'stammgast', 'ehrenamtlich'];
export function menschenFenster(f) {
  const T = TEXTE.menschen, liste = ui.spiel.menschen(), stat = ui.spiel.menschenStatistik(), sort = f.sort || { spalte: 'name', ab: false };
  const offen = f.offen || [];
  const wert = (m, sp) => sp === 'name' ? m.voll : sp === 'status' ? STATUS_REIHE.indexOf(m.status) : sp === 'kaffee' ? (m.kaffee === null ? -1 : m.kaffee)
    : sp === 'haltung' ? (m.haltung === null ? -1 : ((m.level || 1) - 1) * 100 + m.haltung) : m[sp] ?? -1;   // Haltung: erst Level, dann Haltung
  liste.sort((a, b) => {
    const x = wert(a, sort.spalte), y = wert(b, sort.spalte);
    const v = typeof x === 'string' ? x.localeCompare(y, 'de') : x - y;
    return (sort.ab ? -v : v) || a.voll.localeCompare(b.voll, 'de');
  });
  // Besucherzahlen (0.1.38): standen früher in der Seitenleiste links
  const l = ui.letzteLage || ui.spiel.lage(), lg = l.letzterGottesdienst;
  const besucher = `<table class="finanzen hell besucher-kurz"><tr><td>${TEXTE.besucherLetzter}</td><td class="zahl">${lg ? lg.besucher : '–'}</td></tr>
    <tr><td>${TEXTE.besucherHeim}</td><td class="zahl">${lg ? lg.heim : '–'}</td></tr><tr><td>${TEXTE.besucherStamm}</td><td class="zahl">${l.bekannteBesucher}</td></tr></table>`;
  if (!liste.length) return `<h2>${T.titel}</h2>${besucher}<p class="leer">${T.leer}</p>`;
  const rund = n => n === null ? T.unbekannt : Math.round(n).toLocaleString('de-DE');
  const eineStelle = n => n === null ? T.unbekannt : n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
  const statZeile = (name, g, klasse = '') => `<tr class="${klasse}"><td>${name}</td><td class="zahl">${g.anzahl}</td><td class="zahl">${rund(g.haltung)}</td>
    <td class="zahl">${eineStelle(g.besuche)}</td><td class="zahl">${g.kaffee === null ? T.unbekannt : T.prozent(Math.round(g.kaffee * 100))}</td>
    <td class="zahl">${g.dieseWoche}</td><td class="zahl">${g.jugend}</td><td class="zahl">${g.konfirmanden}</td></tr>`;
  const ueberblick = `<h3>${T.ueberblick}</h3>
    <table class="menschen statistik"><tr>${Object.values(T.statSpalten).map((n, i) => `<th${i ? ' class="zahl"' : ''}>${n}</th>`).join('')}</tr>
      ${stat.gruppen.map(g => statZeile(T.gruppen[g.status], g)).join('')}${statZeile(T.alle, stat.alle, 'summe')}</table>
    <p class="unter">${T.levelZeile}: ${stat.alle.level.map((a, i) => T.levelAnzahl(i + 1, a)).join(' · ')}</p>`;
  const spalten = Object.entries(T.spalten).filter(([id]) => id !== 'status');   // Status steckt schon in der Gruppe
  const kopf = spalten.map(([id, name]) =>
    `<th><button class="sortieren${sort.spalte === id ? ' aktiv' : ''}" data-sort="${id}">${name}${sort.spalte === id ? (sort.ab ? ' ▼' : ' ▲') : ''}</button></th>`).join('');
  const zeile = m => `<tr data-mensch="${m.id}" data-mart="${m.art}">
      <td>${esc(m.voll)}${m.mitglied ? ` <small>${T.mitglied}</small>` : ''}</td>
      <td>${m.haltung === null ? T.unbekannt : `${m.level ? `<small>${T.level(m.level)}</small> ` : ''}<div class="balken mini"><span style="width:${m.haltung}%"></span></div>`}</td>
      <td class="zahl">${m.besuche ?? T.unbekannt}</td>
      <td>${m.zuletzt === null ? T.unbekannt : T.woche(m.zuletzt)}</td>
      <td>${m.kaffee === null ? T.unbekannt : T.prozent(Math.round(m.kaffee * 100))}</td></tr>`;
  const gruppen = stat.gruppen.map(g => {
    const auf = offen.includes(g.status), leute = liste.filter(m => m.status === g.status);
    const inhalt = !auf ? '' : leute.length ? `<table class="menschen"><tr>${kopf}</tr>${leute.map(zeile).join('')}</table>` : `<p class="leer">${T.gruppeLeer}</p>`;
    return `<div class="menschengruppe${auf ? ' offen' : ''}">
      <button class="gruppenkopf" data-gruppe="${g.status}"><span>${auf ? '▾' : '▸'} ${T.gruppeKopf(T.gruppen[g.status], g.anzahl)}</span>
        <small>${g.haltung === null ? '' : T.gruppeHaltung(Math.round(g.haltung))}</small></button>${inhalt}</div>`;
  }).join('');
  return `<h2>${T.titel}</h2>${besucher}${ueberblick}${gruppen}`;
}

// Bekanntheit: woher, Verlauf (Kurve + letzte Änderungen), was sie bewirkt. Alle Zahlen kommen vom Spiel.
export function bekanntheitFenster() {
  const T = TEXTE.bekanntheitFenster, b = ui.spiel.bekanntheitInfo(), q = b.quellen, w = b.wirkung;
  // Kurve: x = Woche, y = Bekanntheit; die y-Achse passt sich an (mindestens bis 10), damit kleine Werte sichtbar sind
  const V = b.verlauf, W = 300, H = 110, oben = Math.max(10, Math.ceil(Math.max(...V.map(p => p.wert)) / 5) * 5);
  const px = i => V.length < 2 ? W / 2 : 24 + i * (W - 34) / (V.length - 1), py = v => 8 + (H - 26) * (1 - v / oben);
  const linie = V.map((p, i) => `${px(i).toFixed(1)},${py(p.wert).toFixed(1)}`).join(' ');
  const schritt = Math.max(1, Math.ceil(V.length / 8));
  const kurve = `<svg class="kurve" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.verlaufInfo}">
    <line x1="24" y1="${py(0)}" x2="${W - 10}" y2="${py(0)}" stroke="#cfc9bb"/><line x1="24" y1="${py(oben)}" x2="${W - 10}" y2="${py(oben)}" stroke="#e2dccf"/>
    <text x="20" y="${py(0) + 4}" font-size="10" text-anchor="end" fill="#6b665b">0</text><text x="20" y="${py(oben) + 4}" font-size="10" text-anchor="end" fill="#6b665b">${oben}</text>
    <polyline points="${linie}" fill="none" stroke="#2d69be" stroke-width="2"/>
    ${V.map((p, i) => `<circle cx="${px(i).toFixed(1)}" cy="${py(p.wert).toFixed(1)}" r="${p.jetzt ? 4 : 2.5}" fill="#2d69be"><title>${T.woche(p.woche)}: ${dez(p.wert)}</title></circle>`).join('')}
    ${V.map((p, i) => i % schritt && i !== V.length - 1 ? '' : `<text x="${px(i).toFixed(1)}" y="${H - 4}" font-size="10" text-anchor="middle" fill="#6b665b">${p.woche}</text>`).join('')}
  </svg>`;
  const protokoll = b.protokoll.length
    ? `<ul class="protokoll">${b.protokoll.map(e => `<li><span>${T.woche(e.woche)} · ${TEXTE.tageKurz[e.tag]} · ${T.eintrag[e.quelle](e.anzahl)}</span><b>${e.wert > 0 ? '+' : '−'}${dez(Math.abs(e.wert))}</b></li>`).join('')}</ul>`
    : `<p class="leer">${T.keine}</p>`;
  return `<h2>${T.titel}</h2><p class="unter staerker">${T.stand(dez(b.wert), b.max)}</p>
    <h3>${T.woher}</h3><ul class="quellen"><li>${T.quellen.gottesdienst(dez(q.gottesdienst))}</li><li>${T.quellen.zufrieden(dez(q.zufrieden), q.zufriedenAb)}</li><li>${T.quellen.seelsorge(dez(q.seelsorge))}</li></ul>
    <h3>${T.verlauf}</h3><p class="unter">${T.verlaufInfo}</p>${kurve}
    <h3>${T.letzte}</h3>${protokoll}
    <h3>${T.wirkung}</h3><ul class="quellen"><li>${T.neue(w.teiler, dez(w.neueProWoche))}</li>
      <li>${T.neugier(prozent(w.neugierGrund), prozent(w.neugier), w.plakatFaktor)}</li>
      ${w.teile.gelaende || w.teile.schaukasten ? `<li>${T.neugierDazu(prozent(w.teile.gelaende), prozent(w.teile.schaukasten))}</li>` : ''}</ul>
    ${gelaendeAbschnitt()}
    ${einzugsgebietAbschnitt()}`;
}

// Gelände: Wert, woraus er besteht, Wirkung auf die Neugier, Aushänge der Schaukästen (ENTWURF 25.11.)
export function gelaendeAbschnitt() {
  const G = TEXTE.gelaende, g = ui.spiel.gelaendeInfo();
  const teile = g.teile.length ? `<ul class="quellen">${g.teile.map(t => `<li>${G.teil(t.anzahl, esc(t.name), dez(t.punkte))}</li>`).join('')}</ul>
      ${g.summe > g.max ? `<p class="unter">${G.gekappt(dez(g.summe), g.max)}</p>` : ''}` : `<p class="leer">${G.keine}</p>`;
  const aushaenge = g.aushaenge.length
    ? `<ul class="quellen">${g.aushaenge.map(a => `<li>${G.aushang(esc(a.artName || ''), esc(a.raumName || ''), terminKurz(a.tag, a.slot, g.slots), prozent(g.schaukastenNeugier))}</li>`).join('')}</ul>`
    : `<p class="leer">${G.keinAushang}</p>`;
  return `<h3>${G.titel}</h3>
    <p class="unter staerker">${G.stand(dez(g.wert), g.max)}</p>
    <div class="balken"><span style="width:${Math.min(100, Math.round(g.wert / g.max * 100))}%"></span></div>
    <p class="unter">${G.info}</p>${teile}
    <p class="unter">${G.wirkung(prozent(g.neugier))}</p>
    ${g.schaukaesten ? `<h3>${G.schaukasten}</h3>${aushaenge}` : ''}`;
}

// Schaukasten: regelmäßige Veranstaltung wählen, für die er wirbt (ENTWURF 25.11.)
export function schaukastenFenster(f) {
  const S = TEXTE.schaukasten, s = ui.spiel.schaukastenInfo(f.x, f.y);
  if (!s) return null;
  const liste = s.auswahl.length
    ? `<div class="typen">${s.auswahl.map(a => `<button class="typ${a.aktiv ? ' aktiv' : ''}" data-aushang="${a.raumNr}:${a.platz}">
        <span><b>${esc(a.artName || '')}</b><small>${esc(a.raumName)} · ${terminKurz(a.tag, a.slot, s.slots)}${a.aktiv ? ` · ${S.jetzt}` : ''}</small></span></button>`).join('')}</div>`
    : `<p class="leer">${S.keine}</p>`;
  return `<h2>${S.titel}</h2><p>${S.info(prozent(s.neugier))}</p>
    ${s.aushang ? '' : `<p class="unter">${S.leer}</p>`}
    ${liste}
    <p class="unter">${S.doppelt}</p>
    <div class="zeile">${s.aushang ? `<button data-aushang-weg>${S.abnehmen}</button>` : ''}</div>`;
}

// Einzugsgebiet: Stand, woraus die Grenze besteht, Maßnahmen (Parkplatz, Bushaltestelle, Werbekampagne)
export function einzugsgebietAbschnitt() {
  const E = TEXTE.einzugsgebiet, e = ui.spiel.einzugsgebietInfo(), t = e.teile;
  const teile = [E.teile.start(t.start), t.parkplatz || e.parkplatz.anzahl ? E.teile.parkplatz(t.parkplatz, e.parkplatz.verbunden) : null,
    e.bus.stufe ? E.teile.bus(t.bus, e.bus.name) : null, t.werbekampagne ? E.teile.werbekampagne(t.werbekampagne) : null].filter(Boolean);
  const frei = (ok, ab) => ok ? '' : `<p class="fehlt">${E.frei(ab)}</p>`;
  const n = e.bus.naechste, k = e.werbekampagne;
  const busKachel = `<div class="kachel"><b>${E.bushaltestelle}</b>
      ${e.bus.stufe ? `<span>${TEXTE.bus.stufe(e.bus.stufe, e.bus.maxStufe, esc(e.bus.name))}</span>` : ''}
      ${n ? `<span>${n.stufe > 1 ? TEXTE.bus.naechste(esc(n.name)) + ' · ' : ''}${E.plusPreis(n.plus, euro(n.preis))}</span>${frei(n.frei, n.abBekanntheit)}
        <div class="zeile links"><button data-bus-ausbauen ${n.frei && n.leistbar ? '' : 'disabled'}>${n.stufe === 1 ? E.kaufen : E.ausbauen(esc(n.name))}</button></div>
        ${n.frei && !n.leistbar ? `<p class="unter">${E.keinGeld}</p>` : ''}` : `<span>${TEXTE.bus.hoechste}</span>`}</div>`;
  const kampagne = `<div class="kachel"><b>${E.werbekampagne}</b>
      ${k.gekauft ? `<span class="ok">${E.gekauft}</span>` : `<span>${E.plusPreis(k.plus, euro(k.preis))}</span>${frei(k.frei, k.abBekanntheit)}
        <div class="zeile links"><button data-werbekampagne ${k.frei && k.leistbar ? '' : 'disabled'}>${E.kaufen}</button></div>
        ${k.frei && !k.leistbar ? `<p class="unter">${E.keinGeld}</p>` : ''}`}</div>`;
  return `<h3>${E.titel}</h3>
    <p class="unter staerker">${E.stand(e.erreicht, e.grenze)}</p>
    <div class="balken"><span style="width:${Math.min(100, Math.round(e.erreicht / e.grenze * 100))}%"></span></div>
    ${e.voll ? `<p class="warnung">${E.voll}</p>` : ''}
    <p class="unter">${E.info}</p>
    <ul class="quellen">${teile.map(x => `<li>${x}</li>`).join('')}</ul>
    <h3>${E.massnahmen}</h3>
    <div class="kacheln">
      <div class="kachel"><b>${E.parkplatz}</b><span>${E.parkplatzInfo(e.parkplatz.plus, euro(ui.spiel.moebelArten().find(m => m.id === 'parkplatz').kosten))}</span>${frei(e.parkplatz.frei, e.parkplatz.abBekanntheit)}</div>
      ${busKachel}${kampagne}
    </div>`;
}

// Bushaltestelle: Stufe, was sie bringt, nächste Stufe kaufen
export function busFenster() {
  const E = TEXTE.einzugsgebiet, B = TEXTE.bus, b = ui.spiel.einzugsgebietInfo().bus, n = b.naechste;
  const jetzt = b.stufe ? `<p class="unter staerker">${B.stufe(b.stufe, b.maxStufe, esc(b.name))}</p><p class="unter">${B.bringt(b.plus)}</p>` : `<p>${B.keine}</p>`;
  const weiter = n ? `<h3>${n.stufe > 1 ? B.naechste(esc(n.name)) : esc(n.name)}</h3><p class="unter">${E.plusPreis(n.plus, euro(n.preis))}</p>
      ${n.frei ? '' : `<p class="fehlt">${E.frei(n.abBekanntheit)}</p>`}
      <div class="typen"><button data-bus-ausbauen ${n.frei && n.leistbar ? '' : 'disabled'}>${n.stufe === 1 ? E.kaufen : E.ausbauen(esc(n.name))}</button></div>
      ${n.frei && !n.leistbar ? `<p class="unter">${E.keinGeld}</p>` : ''}` : `<p class="ok">${B.hoechste}</p>`;
  return `<h2>${B.titel}</h2>${jetzt}${weiter}`;
}

// Seelsorge: Anfrage → annehmen (3 Ratschläge) oder ablehnen → Ergebnis
export function seelsorgeFenster(f) {
  const a = ui.spiel.lage().seelsorge;
  if (!a) return null;
  const T = TEXTE.seelsorge, sit = T.situationen[a.situation], name = esc(a.vorname);
  const wer = `<p class="unter">${T.person(TEXTE.menschen.status[a.status] || '', a.besuche, a.haltung)}</p>`;
  // Einschätzung des Pastors zu einem Rat (je nach Stufe: nichts, „passt“-Markierung, Einschätzung, Prozent)
  const urteil = k => {
    const teile = [k.beste && T.beste, k.einschaetzung && T.einschaetzung[k.einschaetzung], k.prozent !== null && T.prozent(k.prozent)].filter(Boolean);
    return teile.length ? `<em class="urteil ${k.einschaetzung || (k.beste ? 'gut' : '')}">${teile.join(' · ')}</em>` : '';
  };
  // Pastoren-Wohnung (0.1.28): welche Einrichtung beim Gespräch hilft
  const W = a.wohnung, wohnungZeile = W ? `<p class="hinweis">${esc(T.wohnung([W.chance && T.wohnungBonus.chance(W.chance), W.haltungGut && T.wohnungBonus.haltungGut(W.haltungGut), W.erfahrung && T.wohnungBonus.erfahrung(W.erfahrung)].filter(Boolean).join(' · ')))}</p>` : '';
  let inhalt;
  if (a.phase === 'frage' && !f.angenommen) {
    inhalt = `<p class="unter staerker">${T.anfrage(esc(a.voll), esc(a.seelsorger ? a.seelsorger.name : ''))}</p>${wer}<p>${sit.anfrage(name)}</p>${wohnungZeile}
      <div class="zeile"><button data-ablehnen>${T.ablehnen}</button><button class="haupt" data-annehmen>${T.annehmen}</button></div>`;
  } else if (a.phase === 'frage') {
    inhalt = `${wer}<p>${sit.anfrage(name)}</p><div class="typen">${sit.raete.map((r, i) => {
      const k = a.raete[i];
      return `<button class="typ rat" data-rat="${i}" ${k.leistbar ? '' : 'disabled'}><span>„${r.text}“${urteil(k)}${k.kosten ? `<small>${T.folgen.kosten(euro(k.kosten))}${k.leistbar ? '' : ' · ' + T.keinGeld}</small>` : ''}</span></button>`;
    }).join('')}</div>`;
  } else if (a.phase === 'abgelehnt') {
    inhalt = `<p>${T.abgelehnt(name)}</p><div class="zeile"><button data-seelsorge-zu>${T.schliessen}</button></div>`;
  } else {
    const e = a.ergebnis, F = T.folgen, rat = sit.raete[e.rat];
    const haltung = e.haltungVorher !== null && e.haltungVorher !== undefined ? T.haltungVorherNachher(e.haltungVorher, e.haltungNachher) : e.haltung && F.haltung(e.haltung);
    const folgen = [haltung, e.kommChance !== null && e.kommChance !== undefined && T.kommt(e.kommChance), e.bekanntheit && F.bekanntheit(e.bekanntheit),
      e.spende && F.spende(euro(e.spende)), e.kosten && F.kosten(euro(e.kosten)), e.neugierig && F.neugierig].filter(Boolean);
    inhalt = `<p class="unter">„${rat.text}“</p>
      <p class="${e.gut ? 'ok' : 'fehlt'}">${(e.gut ? rat.gut : rat.schlecht)(name)}</p>
      <p class="unter">${folgen.join(' · ')}</p>
      ${e.neueStufe ? `<p class="unter staerker">${T.neueStufe(e.neueStufe, esc(a.seelsorger ? a.seelsorger.name : ''))}</p>
        <p class="unter">${T.stufeBonus(e.stufeBonus)}${e.freischaltung && T.karte.kann[e.freischaltung] ? ' ' + T.neuFreigeschaltet(T.karte.kann[e.freischaltung]) : ''}</p>` : ''}
      <div class="zeile"><button class="haupt" data-seelsorge-zu>${T.weiter}</button></div>`;
  }
  return `<h2>${T.titel}</h2>${inhalt}`;
}
