// Symbole der Bedienoberfläche (0.1.39, Spiel-Design – ENTWURF von Claude, Lukas legt Aussehen fest).
// Kleine gezeichnete Bildchen im Comic-Stil: kräftige Farbe, dunkler Umriss. Jedes Symbol ist eine SVG-Zeichnung
// in einem 24×24-Raster. Farben und Umriss stehen oben an einer Stelle.
const U = '#3b2a1e';          // Umrissfarbe
const S = `stroke="${U}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;

const ZEICHNUNG = {
  // Geld: Goldmünze mit Glanz
  geld: `<circle cx="12" cy="12" r="8.5" fill="#f2c230" ${S}/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#c98f12" stroke-width="1.4"/>
    <path d="M12 8.6v6.8M10.2 10.2c0-1 3.6-1.2 3.6.2s-3.6.9-3.6 2.4 3.6 1.3 3.6.2" fill="none" stroke="#a8730c" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M7.4 9.2a5.6 5.6 0 0 1 2.4-2.6" fill="none" stroke="#fff6c8" stroke-width="1.4" stroke-linecap="round"/>`,
  // Ehrenamtliche: Herz in offener Hand
  ehrenamt: `<path d="M3.5 15.5c2.2-.6 4.2-.2 6 1.2h3.6c1 0 1 1.6 0 1.6H9.8M3.5 20.5l3-1.2 5.8 1.3c1 .2 1.8 0 2.6-.5l5.3-3.6c.9-.7 0-2-1-1.5l-4 2.1" fill="#f6c9a0" ${S}/>
    <path d="M14 11.8s-4.2-2.6-4.2-5.2c0-1.4 1-2.4 2.2-2.4.9 0 1.6.5 2 1.2.4-.7 1.1-1.2 2-1.2 1.2 0 2.2 1 2.2 2.4 0 2.6-4.2 5.2-4.2 5.2z" fill="#e8913a" ${S}/>`,
  // Hauptamtliche: Person mit Kragen
  hauptamt: `<circle cx="12" cy="7.6" r="3.6" fill="#f6c9a0" ${S}/><path d="M4.8 20.5c0-4.2 3.2-6.8 7.2-6.8s7.2 2.6 7.2 6.8z" fill="#5a4fa3" ${S}/>
    <path d="M10.4 13.9h3.2v2.2h-3.2z" fill="#fff" ${S}/>`,
  // Besucher: zwei Personen
  besucher: `<circle cx="15.6" cy="7.8" r="3" fill="#f6c9a0" ${S}/><path d="M10.4 19.8c0-3.6 2.3-5.8 5.2-5.8s5.2 2.2 5.2 5.8z" fill="#2f8f8b" ${S}/>
    <circle cx="8.4" cy="8.8" r="3.2" fill="#f6c9a0" ${S}/><path d="M2.8 20.5c0-3.9 2.5-6.2 5.6-6.2s5.6 2.3 5.6 6.2z" fill="#e8913a" ${S}/>`,
  // Mitglieder: Ausweis mit Kreuz
  mitglieder: `<rect x="3" y="5.5" width="18" height="13" rx="2" fill="#fbf3e2" ${S}/><rect x="5.6" y="8.4" width="5.2" height="6.6" rx="1" fill="#2f8f8b" ${S}/>
    <path d="M13.2 9.6h5M13.2 12h5M13.2 14.4h3" stroke="${U}" stroke-width="1.4" stroke-linecap="round"/>`,
  // Bekanntheit: Megafon
  bekanntheit: `<path d="M4 10h3.4l7.6-4.4v12.8L7.4 14H4z" fill="#e05a47" ${S}/><path d="M6.4 14l1.2 4.6h2.4L9.4 14" fill="#e05a47" ${S}/>
    <path d="M17.6 9.2c.9.7 1.4 1.7 1.4 2.8s-.5 2.1-1.4 2.8M19.6 7c1.5 1.3 2.4 3 2.4 5s-.9 3.7-2.4 5" fill="none" stroke="${U}" stroke-width="1.5" stroke-linecap="round"/>`,
  // Heiligkeit: leuchtender Stern
  heiligkeit: `<path d="M12 3.2l2.3 5.4 5.8.5-4.4 3.8 1.3 5.7L12 15.6l-5 3 1.3-5.7L3.9 9.1l5.8-.5z" fill="#ffe27a" ${S}/>
    <path d="M12 7.6l.9 2.2 2.3.2" fill="none" stroke="#fff8d6" stroke-width="1.3" stroke-linecap="round"/>`,
  // Bauen: Hammer
  bauen: `<path d="M13.2 10.6l-8.4 8.4a1.6 1.6 0 0 0 2.2 2.2l8.4-8.4z" fill="#c98a4b" ${S}/>
    <path d="M10.8 6.4l3.4-3.2c1.6-.6 3.6-.2 4.8 1l-1.4.6 2.8 2.8 1.2-.8.6 2.2-2.4 2.4-1.2-.6-3.2 3z" fill="#9aa7b4" ${S}/>`,
  // Mitarbeiter: Namensschild mit Person
  mitarbeiter: `<circle cx="12" cy="8" r="3.8" fill="#f6c9a0" ${S}/><path d="M4.4 20.6c0-4.4 3.4-7.2 7.6-7.2s7.6 2.8 7.6 7.2z" fill="#e8913a" ${S}/>
    <rect x="13.6" y="15.6" width="4.4" height="3" rx=".6" fill="#fff" ${S}/>`,
  // Gemeinde: Kirche
  gemeinde: `<path d="M5 21v-8.4l7-5.6 7 5.6V21z" fill="#fbf3e2" ${S}/><path d="M3.6 13.4L12 6.6l8.4 6.8" fill="none" stroke="#c0503e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 1.8v4M10.4 3.4h3.2" stroke="${U}" stroke-width="1.6" stroke-linecap="round"/><path d="M10 21v-4a2 2 0 0 1 4 0v4z" fill="#8a5a2b" ${S}/>`,
  // Finanzen: Münzstapel
  finanzen: `<ellipse cx="9" cy="17.6" rx="5.6" ry="2.2" fill="#f2c230" ${S}/><path d="M3.4 14.6v3c0 1.2 2.5 2.2 5.6 2.2s5.6-1 5.6-2.2v-3" fill="#e0ad22" ${S}/>
    <ellipse cx="9" cy="14.6" rx="5.6" ry="2.2" fill="#f2c230" ${S}/><path d="M3.4 11.4v3.2c0 1.2 2.5 2.2 5.6 2.2s5.6-1 5.6-2.2v-3.2" fill="#e0ad22" ${S}/>
    <ellipse cx="9" cy="11.4" rx="5.6" ry="2.2" fill="#f2c230" ${S}/><circle cx="17.4" cy="8" r="4.2" fill="#9fd36a" ${S}/><path d="M17.4 5.8v4.4M15.6 8h3.6" stroke="${U}" stroke-width="1.4" stroke-linecap="round"/>`,
  // Forschung: aufgeschlagenes Buch mit Lesezeichen
  forschung: `<path d="M12 6.4C9.8 4.8 6.6 4.4 3 5v13.4c3.6-.6 6.8-.2 9 1.4 2.2-1.6 5.4-2 9-1.4V5c-3.6-.6-6.8-.2-9 1.4z" fill="#fbf3e2" ${S}/>
    <path d="M12 6.4v13.4" stroke="${U}" stroke-width="1.6"/><path d="M15.6 5.2v6l1.6-1.2 1.6 1.2V4.8" fill="#2f8f8b" ${S}/>`,
  // Ziele: Fahne
  ziele: `<path d="M6 21.2V3" stroke="${U}" stroke-width="1.8" stroke-linecap="round"/><path d="M6 4h12.4l-2.6 4 2.6 4H6z" fill="#e05a47" ${S}/>
    <path d="M3.6 21.2h5" stroke="${U}" stroke-width="1.8" stroke-linecap="round"/>`,
  // Zeit: Pause und Abspielen
  pause: `<rect x="6" y="5" width="4" height="14" rx="1" fill="#fbf3e2" ${S}/><rect x="14" y="5" width="4" height="14" rx="1" fill="#fbf3e2" ${S}/>`,
  spielen: `<path d="M7 4.6l12 7.4-12 7.4z" fill="#fbf3e2" ${S}/>`,
  // Hilfe und Hauptmenü
  hilfe: `<circle cx="12" cy="12" r="9" fill="#2f8f8b" ${S}/><path d="M9.4 9.4a2.7 2.7 0 1 1 3.8 2.4c-.8.4-1.2 1-1.2 1.8v.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="#fff"/>`,
  // Benachrichtigungen (0.1.41): Warnschild und Glocke
  warnung: `<path d="M12 3.4l9.2 16.2H2.8z" fill="#f2c230" ${S}/><path d="M12 9.4v5" stroke="${U}" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="${U}"/>`,
  glocke: `<path d="M6 16.6V11a6 6 0 0 1 12 0v5.6l1.6 1.8H4.4z" fill="#f2c230" ${S}/><path d="M10 19.6a2 2 0 0 0 4 0" fill="#f2c230" ${S}/><path d="M9 8.6a3.6 3.6 0 0 1 2-1.8" fill="none" stroke="#fff6c8" stroke-width="1.4" stroke-linecap="round"/>`,
  menue: `<rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="#fbf3e2" ${S}/><path d="M7.4 9h9.2M7.4 12h9.2M7.4 15h9.2" stroke="${U}" stroke-width="1.8" stroke-linecap="round"/>`
};

// Symbol als SVG-Text (für innerHTML). groesse in Pixeln.
export function svgSymbol(name, groesse = 24) {
  const z = ZEICHNUNG[name];
  return z ? `<svg class="sym" viewBox="0 0 24 24" width="${groesse}" height="${groesse}" aria-hidden="true">${z}</svg>` : '';
}
export const SYMBOL_NAMEN = Object.keys(ZEICHNUNG);
