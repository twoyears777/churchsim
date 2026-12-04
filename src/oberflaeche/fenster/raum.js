// Fenster rund um Räume (0.1.30 aus fenster.js herausgelöst): Raumfunktion, Raum-Fenster mit Bausteintabelle,
// Mitarbeiter-Karte, Stuhl, Foyer und Büro. Nur HTML aus den Antworten des Spiels – Knöpfe behandelt fenster.js.
import { TEXTE } from '../../inhalte/texte.js';
import { ui, euro, zahl1, esc } from '../ui.js';
import { ART_TEXT, faktor } from './hilfen.js';

// Raumfunktion festlegen (Editor)
export function raumTypFenster(f) {
  const w = ui.spiel.raumtypWahl(f.nr);
  if (!w) return null;
  const zeilen = w.typen.map(t => {
    const groesse = `${t.minGroesse[0]} × ${t.minGroesse[1]}`;
    return `<button class="typ${t.aktiv ? ' aktiv' : ''}" data-typ="${t.id}" ${t.zuKlein ? 'disabled' : ''}>
      <span class="farbe" style="background:${t.farbe}"></span><span><b>${t.name}</b><small>${t.zuKlein ? TEXTE.raumFunktion.zuKlein(groesse) : TEXTE.raumFunktion.mind(groesse)}</small></span></button>`;
  }).join('');
  return `<h2>${TEXTE.raumFunktion.titel}</h2>
    ${w.tueren === 0 ? `<p class="warnung">${TEXTE.raumFunktion.keineTuer}</p>` : ''}
    <div class="typen">${zeilen}</div>
    <div class="zeile">${w.hatTyp ? `<button data-typ="">${TEXTE.raumFunktion.entfernen}</button>` : ''}</div>`;
}

// Charakter-Karte eines Mitarbeiters
export function personenKarte(f) {
  const p = ui.spiel.personInfo(f.id);
  if (!p) return null;
  let skills = `<p class="leer">${TEXTE.personKarte.skillsSpaeter}</p>`;
  if (p.musik) {
    // Musik-Level des Ehrenamtlichen mit Fortschrittsbalken bis zum nächsten Level
    skills = `<p class="unter staerker">${TEXTE.ausstattung.musikLevel(p.musik.level)}</p>
      <div class="balken"><span style="width:${Math.round(p.musik.fortschritt * 100)}%"></span></div>`;
  }
  if (p.evangelisation) {
    // Evangelisation-Level (26.11. abends) mit Fortschrittsbalken – Learning by Doing vor dem Laden
    skills += `<p class="unter staerker">${TEXTE.evangelisation.karte(p.evangelisation.level)}</p>
      <div class="balken"><span style="width:${Math.round(p.evangelisation.fortschritt * 100)}%"></span></div>`;
  }
  if (p.tontechnik) {
    // Tontechnik-Level (27.11.) mit Fortschrittsbalken – Erfahrung durch Einsätze am Tontechnikpult
    skills += `<p class="unter staerker">${TEXTE.ausstattung.tontechnikLevel(p.tontechnik.level)}</p>
      <div class="balken"><span style="width:${Math.round(p.tontechnik.fortschritt * 100)}%"></span></div>`;
  }
  if (p.seelsorge) {
    const s = p.seelsorge, T = TEXTE.seelsorge.karte;
    skills = `<p class="unter staerker">${T.titel(s.stufe, s.maxStufe)}</p>
      <div class="balken"><span style="width:${s.bis === null ? 100 : Math.round((s.punkte - s.von) / (s.bis - s.von) * 100)}%"></span></div>
      <p class="unter">${s.bis === null ? T.hoechste : T.fortschritt(s.punkte, s.bis, s.stufe + 1)}</p>
      ${s.bonus > 0 ? `<p class="unter">${T.bonus(s.bonus)}</p>` : ''}
      ${s.freigeschaltet && T.kann[s.freigeschaltet] ? `<p class="unter">${T.jetzt(T.kann[s.freigeschaltet])}</p>` : ''}
      ${s.naechsteFreischaltung && T.kann[s.naechsteFreischaltung] ? `<p class="unter">${T.ab(s.naechsteFreischaltung, T.kann[s.naechsteFreischaltung])}</p>` : ''}`;
  }
  if (p.multiplikator) skills = (p.seelsorge || p.musik ? skills : '') + multiplikatorSkill(p.multiplikator, p.id);
  return `<h2>${esc(p.name)}</h2>
    <p class="unter">${TEXTE.personKarte.art[p.art]} · ${p.einsatz ? TEXTE.personKarte.imEinsatz(p.einsatz) : TEXTE.personKarte.verfuegbar}</p>
    <h3>${TEXTE.personKarte.skills}</h3>${skills}`;
}

// Haltungs-Multiplikator des Hauptamtlichen (26.11.): Stufe, geleitete Gottesdienste, Kauf der nächsten Stufe mit Heiligkeit
export function multiplikatorSkill(m, id) {
  const T = TEXTE.multiplikatorKarte, n = m.naechste;
  const unten = !n ? `<p class="ok">${T.fertig}</p>`
    : !n.freigeschaltet ? `<p class="fehlt">${T.fehlen(n.fehlen)}</p>`
    : `${n.leistbar ? '' : `<p class="fehlt">${T.zuWenig}</p>`}
      <div class="zeile"><button class="haupt" data-multiplikator="${esc(id)}" ${n.leistbar ? '' : 'disabled'}>${T.kaufen(n.stufe, n.preis)}</button></div>`;
  return `<p class="unter staerker">${T.titel(m.stufe, m.maxStufe, m.faktor)}</p>
    <p class="unter">${T.erklaerung}</p>
    <p class="unter">${T.geleitet(m.geleitet, n ? n.ab : null)}</p>
    ${unten}`;
}

// Raum-Fenster in der Spielansicht (Gottesdienstraum): Veranstaltung 1, 2, Mitarbeiter, Prognosen.
// f.platz gesetzt → Menü „Veranstaltung n einstellen“ mit Art (Kacheln) und Zeit (Wochenplan).
export function raumFenster(f) {
  const r = ui.spiel.raumInfo(f.nr);
  if (!r) return null;
  const T = TEXTE.raum, A = TEXTE.ausstattung, au = r.ausstattung;
  const p = f.platz !== undefined ? r.programm[f.platz] : null;
  if (p && !p.nutzbar) { delete f.platz; return raumFenster(f); }
  const uhr = slot => `${String(r.slots.find(s => s.id === slot).stunde).padStart(2, '0')}:00`;
  const terminText = e => T.termin(TEXTE.tage[e.tag], T.slots[e.slot], uhr(e.slot));
  const artName = id => id ? (r.moeglich.find(v => v.id === id) || {}).name : TEXTE.keineVeranstaltung;
  const saal = r.typId === 'gemeindesaal';

  if (p) {
    // ---- Menü: Art und Zeit einer Veranstaltung ----
    // Eventtyp als Knöpfe, darunter die Bausteintabelle (Spielprinzip vom 25.11.): bei jedem Event gleich aufgebaut
    const knoepfe = [...r.moeglich, { id: '', name: TEXTE.keineVeranstaltung }].map(v =>
      `<button class="${(p.art || '') === v.id ? 'aktiv' : ''}" data-veranstaltung="${v.id}">${esc(v.name)}</button>`).join('');
    const tabelle = p.art && r.bausteine[p.art] ? bausteinTabelle(r.bausteine[p.art]) : keineInfo(TEXTE.veranstaltungKacheln[saal ? 'keineSaal' : 'keine']);
    // Zeiten, zu denen im Raum schon eine andere Veranstaltung ist, sind gesperrt
    const erlaubt = ((r.moeglich.find(v => v.id === p.art) || {}).slots) || null;   // Spielenachmittag: nur nachmittags oder abends
    const belegt = (tag, slot) => (erlaubt && !erlaubt.includes(slot)) || r.programm.some(e => e.platz !== p.platz && e.art && e.tag === tag && e.slot === slot);
    const kopf = TEXTE.tageKurz.map(t => `<th>${t}</th>`).join('');
    const reihen = r.slots.map(s => `<tr><th class="slot">${T.slots[s.id]}<small>${uhr(s.id)}</small></th>${
      TEXTE.tageKurz.map((t, tag) => `<td><button class="planfeld${p.tag === tag && p.slot === s.id ? ' aktiv' : ''}" data-plan="${tag}:${s.id}" ${belegt(tag, s.id) ? 'disabled' : ''} aria-label="${TEXTE.tage[tag]} ${T.slots[s.id]}"></button></td>`).join('')}</tr>`).join('');
    return `<h2>${T.platzEinstellen(p.platz + 1)}</h2><p class="unter">${r.typName}</p>
      <h3>${T.art}</h3><div class="eventtypen">${knoepfe}</div>${tabelle}
      <h3>${T.zeit}</h3><p class="unter">${p.art === 'spiele' ? T.wochenplanInfoSpiele : saal ? T.wochenplanInfoSaal : T.wochenplanInfo}</p><table class="wochenplan"><tr><th></th>${kopf}</tr>${reihen}</table>
      <div class="zeile"><button data-zurueck>${T.zurueck}</button></div>`;
  }

  // ---- Übersicht: Veranstaltung 1, 2 ----
  const warnung = e => saal ? (e.art && e.fehlt && ((TEXTE.fehltArt[e.art] || {})[e.fehlt] || TEXTE.fehltSaal[e.fehlt])) || ''
    : e.fehlt === 'gesperrt' && e.art ? TEXTE.fehltGesperrt(e.platz + 1)
    : e.art && e.fehlt === 'gitarre' ? TEXTE.fehltGitarre : e.art && e.fehlt === 'gitarrist' ? TEXTE.fehltGitarrist : e.art && e.fehlt === 'musiker' ? TEXTE.fehltMusiker
    : e.art && e.fehlt === 'leitung' ? T.keinMitarbeiter : '';
  const plaetze = r.programm.map(e => {
    if (!e.nutzbar) return `<button class="kachel" disabled><b>${T.platz(e.platz + 1)}</b><small class="unter">${e.sperre === 'forschung' ? T.gesperrtForschung(esc(e.forschung)) : T.gesperrt}</small></button>`;
    const w = warnung(e);
    return `<button class="kachel${e.art ? ' aktiv' : ''}" data-platz="${e.platz}"><b>${T.platz(e.platz + 1)}</b>
      <span class="klein">${artName(e.art)}</span>${e.art ? `<span>${terminText(e)}</span>` : ''}
      ${w ? `<p class="fehlt">${w}</p>` : ''}</button>`;
  }).join('');
  const mitarbeiter = r.imRaum.length
    ? r.imRaum.map(m => `<div class="kachel klein-kachel"><b>${esc(m.name)}</b><small>${ART_TEXT[m.art]} · ${
      m.art === 'ehrenamt' ? (saal ? A.musikLevel(m.musikLevel) : m.musiker ? A.musiker : A.ohneGitarre) : T.skillsSpaeter}</small></div>`).join('')
    : `<p class="warnung">${saal ? T.keinMitarbeiterSaal : T.keinMitarbeiter}</p>`;
  const vorschau = r.programm.filter(e => e.prognose && (e.art || e.platz === 0)).map(e => {
    const v = e.prognose;
    return `<h3>${T.platz(e.platz + 1)} · ${v.dieseWoche ? T.prognose : T.prognoseNaechste}</h3>
      ${v.bereit ? '' : `<p class="warnung">${v.wegenFest ? TEXTE.faelltAusWegen(e.platz, esc(v.wegenFest)) : warnung(e) || T.prognoseFaelltAus}</p>`}
      <table class="finanzen hell">
        <tr><td>${T.prognoseBesucher}</td><td class="zahl">${T.ca(zahl1(v.erwartet))}</td></tr>
        <tr><td>${T.prognosePlaetze}</td><td class="zahl">${v.plaetze === null ? T.plaetzeEgal : v.plaetze}</td></tr>
        <tr><td>${T.prognoseGeld}</td><td class="zahl">${T.ca(euro(Math.round(v.geld)))}</td></tr>
        <tr><td>${T.prognoseEhrenamt}</td><td class="zahl">${T.ca(zahl1(v.ehrenamt))}</td></tr>
        ${v.sonntag ? `<tr><td colspan="2">${T.prognoseSonntag}</td></tr>` : ''}
        ${kirchenjahrZeile(v.kirchenjahr)}
        <tr><td>${T.prognosePlakat}</td><td class="zahl">${v.plakat ? T.plakatJa : T.plakatNein}</td></tr></table>`;
  }).join('');
  return `<h2>${r.typName}</h2>
    <h3>${T.veranstaltung}</h3><div class="kacheln">${plaetze}</div>
    <h3>${T.mitarbeiter}</h3>${mitarbeiter}
    ${vorschau}`;
}

// Bausteintabelle: eine Zeile pro Baustein (Pflicht grau hinterlegt), unten „Zusammen“. Spalte Ehrenamt: bisher nur beim Konfirmandenunterricht.
export function bausteinTabelle({ zeilen, summe }) {
  const B = TEXTE.bausteine, S = B.spalten;
  const zelle = t => t ? `<td>${t}</td>` : '<td class="strich">–</td>';
  const reihen = zeilen.map(b => {
    const t = B.zeilen[b.id](b);
    return `<tr class="${b.pflicht ? 'pflicht' : ''}"><td>${t.name}</td><td class="mitte">${b.imRaum ? '<span class="haken">✓</span>' : '<span class="nein">–</span>'}</td>
      ${zelle(t.besucher)}${zelle(t.haltung)}${zelle(t.geld)}${zelle(t.ehrenamt)}</tr>`;
  }).join('');
  const s = B.summe(summe);
  const zusammen = summe.bereit
    ? `<tr class="summe"><td>${B.zusammen}</td><td></td>${zelle(s.besucher)}${zelle(s.haltung)}${zelle(s.geld)}${zelle(s.ehrenamt)}</tr>`
    : `<tr class="summe"><td>${B.zusammen}</td><td></td><td colspan="4" class="fehlt">${B.faelltAus}</td></tr>`;
  return `<table class="baustein"><colgroup><col style="width:27%"><col style="width:8%"><col style="width:18%"><col style="width:19%"><col style="width:16%"><col style="width:12%"></colgroup>
    <tr><th>${S.baustein}</th><th>${S.imRaum}</th><th>${S.besucher}</th><th>${S.haltung}</th><th>${S.geld}</th><th>${S.ehrenamt}</th></tr>${reihen}${zusammen}</table>`;
}
// „Keine“ gewählt: was das bedeutet (z. B. Stammgäste werden unzufrieden)
export function keineInfo(k) {
  const liste = [...k.bringt, ...k.bedingungen.map(b => typeof b === 'string' ? b : b.text)];
  return `<ul class="keine-info">${liste.map(t => `<li>${t}</li>`).join('')}</ul>`;
}

// Prognose: Zeile für Fest oder Zeit im Kirchenjahr (z. B. „Heiligabend: sehr viele Besucher, sehr hohe Kollekte“)
export function kirchenjahrZeile(k) {
  if (!k) return '';
  const wort = faktorWorte(k.besucher, k.kollekte);
  return wort ? `<tr><td colspan="2">${TEXTE.festPrognose(esc(k.festName || k.zeitName), wort)}</td></tr>` : '';
}
export const faktorWorte = (b, k) => [TEXTE.besucherWort(b), TEXTE.kollekteWort(k)].filter(Boolean).join(', ');

// Foyer (25.11.): was es jedem bringt, der hindurchläuft, und wer dort steht
export function foyerFenster(f) {
  const r = ui.spiel.foyerInfo(f.nr);
  if (!r) return null;
  const T = TEXTE.foyerFenster;
  const zeilen = [T.begruessung(r.begruessung.da, r.begruessung.haltung), ...r.teile.map(t => T.teil(esc(t.name), t.anzahl, t.haltung))];
  // Kein Hinweis, wenn niemand da ist – wie man Ehrenamtliche einteilt, steht im EA-Menü (Lukas, 27.11.)
  const leute = r.imRaum.map(m => `<div class="kachel klein-kachel"><b>${esc(m.name)}</b><small>${ART_TEXT[m.art]}</small></div>`).join('');
  return `<h2>${esc(r.typName)}</h2>
    <p class="unter">${T.info}</p>
    ${r.fertig ? '' : `<p class="warnung">${T.nichtFertig}</p>`}
    <p class="unter staerker">${T.zusammen(r.haltung)}</p>
    <ul class="quellen">${zeilen.map(z => `<li>${z}</li>`).join('')}</ul>
    ${leute ? `<h3>${T.mitarbeiter}</h3>${leute}` : ''}`;   // ohne Leute auch keine Überschrift (27.11., 0.1.22)
}

// Büro-Fenster (27.11.): Orga-Tokens (nur hier zu sehen), wer gerade im Büro arbeitet, Boni zum Freischalten
export function bueroFenster(f) {
  const r = ui.spiel.bueroInfo(f.nr);
  if (!r) return null;
  const T = TEXTE.buero;
  const leute = r.imRaum.length ? r.imRaum.map(m => `<div class="kachel klein-kachel"><b>${esc(m.name)}</b><small>${ART_TEXT[m.art]}</small></div>`).join('')
    : `<p class="unter">${T.niemand}</p>`;
  const boni = r.boni.map(b => {
    const t = T.bonus[b.id] || { name: b.id, wirkung: () => '' };
    const knopf = b.aktiv ? `<p class="unter staerker">${T.aktivBis(b.bisDatum)}</p>`
      : `<div class="typen"><button data-bonus="${esc(b.id)}" ${b.leistbar ? '' : 'disabled'}>${T.freischalten} · ${T.preis(b.preis)}</button></div>${b.leistbar ? '' : `<p class="unter">${T.zuWenig}</p>`}`;
    const hinweis = b.id === 'einladungKonfi' && !r.konfiGeplant && t.ohneKonfi ? `<p class="warnung">${t.ohneKonfi}</p>` : '';
    return `<div class="kachel${b.aktiv ? ' aktiv' : ''}"><b>${t.name}</b><span>${t.wirkung(b.proWoche, Math.round(b.ersterKonfi * 100))}</span>${hinweis}${knopf}</div>`;
  }).join('');
  return `<h2>${esc(r.typName)}</h2>
    <p class="unter staerker">${T.tokens(r.tokens)}</p>
    <p class="unter">${T.info(r.proSchicht)}</p>
    ${r.fertig ? '' : `<p class="warnung">${T.nichtFertig}</p>`}
    ${r.fertig && !r.schreibtische ? `<p class="warnung">${T.keinTisch}</p>` : ''}
    <h3>${T.mitarbeiter}</h3>${leute}
    <h3>${T.boni}</h3><div class="kacheln">${boni}</div>`;
}

// Stuhl verbessern (Editor): Stufe, Wirkung, nächste Stufe, alle Stühle im Raum
export function stuhlFenster(f) {
  const s = ui.spiel.stuhlInfo(f.x, f.y);
  if (!s) return null;
  const T = TEXTE.stuhl, n = s.naechste, a = s.alle;
  const naechste = n
    ? `<h3>${T.naechste(n.name)}</h3><p class="unter">${T.wirkung(n.haltung, faktor(n.kollekte))}</p><p class="unter">${T.trinkgeld(faktor(n.trinkgeld))}</p>
       <div class="typen"><button data-verbessern ${n.leistbar ? '' : 'disabled'}>${T.verbessern(euro(n.preis))}</button></div>
       ${n.leistbar ? '' : `<p class="unter">${T.keinGeld}</p>`}`
    : `<p class="unter">${T.hoechste}</p>`;
  const alle = !a ? '' : a.anzahl
    ? `<div class="typen"><button data-alle-verbessern ${a.leistbar ? '' : 'disabled'}>${T.alle(a.anzahl, euro(a.preis))}</button></div>
       <p class="unter">${T.alleInfo}${a.leistbar ? '' : ' ' + T.keinGeld}</p>`
    : `<p class="unter">${T.alleHoechste}</p>`;
  return `<h2>${s.name}</h2>
    <p class="unter staerker">${T.stufe(s.stufe, s.maxStufe)}</p>
    <p class="unter">${T.richtung(T.richtungen[s.blick])}</p>
    <div class="typen"><button data-stuhl-drehen>${T.drehen}</button>${a ? `<button data-stuhl-ausrichten>${T.ausrichten}</button>` : ''}</div>
    <p class="unter">${T.wirkung(s.haltung, faktor(s.kollekte))}</p>
    <p class="unter">${T.trinkgeld(faktor(s.trinkgeld))}</p>
    ${naechste}${alle}`;
}
