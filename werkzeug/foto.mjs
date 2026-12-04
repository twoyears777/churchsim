// Foto-Werkzeug (04.12.2026, von Lukas freigegeben): startet das Spiel auf einem kleinen Webserver nur auf diesem Rechner,
// öffnet es in einem unsichtbaren Browser und macht Bildschirmfotos der Spielansicht und der Bereiche der Hauptleiste.
// Ändert nichts am Spiel. Fotos landen im Ordner `fotos/` (wird nicht ins Repo übernommen).
// Starten mit: node werkzeug/foto.mjs            (alle Fotos)
//              node werkzeug/foto.mjs gemeinde   (nur Spielansicht + dieser Bereich)
//              --stand=datei.json   lädt vorher diesen Spielstand (z. B. aus `SPIELSTAND=… node tests/jahreslauf.test.mjs`)
//              --groesse=1280x720   andere Fenstergröße (Standard 1440x900)
//              --meldungen        zeigt Beispiel-Benachrichtigungen und fotografiert sie (meldungen.png)
//              --menue            fotografiert zusätzlich die Seiten des Hauptmenüs (Spielstände, Einstellungen, Credits)
//              --musik            meldet, ob die Hintergrundmusik nach dem ersten Klick startet (0.1.43)
//              --klick=x,y          klickt nach den Bereichen an diese Stelle der Karte und fotografiert (mehrfach möglich)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ziel = path.join(wurzel, 'fotos');
const ARTEN = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/markdown', '.webmanifest': 'application/manifest+json' };

// Webserver: liefert nur Dateien aus dem Spielordner aus, nur für 127.0.0.1
const server = http.createServer((anfrage, antwort) => {
  const teil = decodeURIComponent(new URL(anfrage.url, 'http://x').pathname);
  const datei = path.join(wurzel, teil === '/' ? 'index.html' : teil);
  if (!datei.startsWith(wurzel) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { antwort.writeHead(404); return antwort.end(); }
  antwort.writeHead(200, { 'Content-Type': ARTEN[path.extname(datei)] || 'application/octet-stream' });
  fs.createReadStream(datei).pipe(antwort);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${server.address().port}/index.html`;

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch();
const fehler = [];
try {
  const groesse = (process.argv.find(a => a.startsWith('--groesse=')) || '--groesse=1440x900').slice(10).split('x').map(Number);
  const seite = await browser.newPage({ viewport: { width: groesse[0], height: groesse[1] } });
  seite.on('pageerror', e => fehler.push(e.message));
  seite.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  const arg = n => process.argv.slice(2).filter(a => a.startsWith(`--${n}=`)).map(a => a.slice(n.length + 3));
  const stand = arg('stand')[0];
  if (stand) await seite.addInitScript(t => { if (!sessionStorage.getItem('foto')) { localStorage.setItem('churchsim-editor', t); sessionStorage.setItem('foto', '1'); } },
    fs.readFileSync(stand, 'utf8'));
  if (process.argv.includes('--musik')) await seite.addInitScript(() => {   // merkt sich, welche Lieder abgespielt werden
    const play = HTMLMediaElement.prototype.play; window.__lieder = [];
    HTMLMediaElement.prototype.play = function () { window.__lieder.push(this.src.split('/').pop()); return play.call(this); };
  });
  await seite.goto(adresse);
  await seite.waitForTimeout(3000);
  if (await seite.isVisible('#intro:not(.weg)')) await seite.click('#intro', { force: true }).catch(() => {});   // Intro überspringen
  await seite.waitForTimeout(500);
  fs.mkdirSync(ziel, { recursive: true });
  for (const id of stand ? ['#menueWeiter'] : ['#menueWeiter', '#menueNeu', '#menueJa']) {   // Startmenü: Weiterspielen bzw. neues Spiel
    const k = await seite.$(id);
    if (k && await k.isVisible() && await k.isEnabled()) { await k.click(); await seite.waitForTimeout(400); if (id === '#menueWeiter') break; }
  }
  await seite.waitForTimeout(1500);
  fs.mkdirSync(ziel, { recursive: true });
  const foto = async name => { const d = path.join(ziel, name + '.png'); await seite.screenshot({ path: d }); console.log('Foto:', path.relative(wurzel, d)); };
  await foto('spiel');
  if (process.argv.includes('--musik')) console.log('Musik gestartet:', JSON.stringify(await seite.evaluate(() => window.__lieder)));
  if (process.argv.includes('--meldungen')) {   // Benachrichtigungs-Stapel (0.1.41): je Art ein Beispiel
    await seite.evaluate(async () => {
      const { meldungenZeigen } = await import('/src/oberflaeche/meldungen.js'), { ZIELE } = await import('/src/inhalte/ziele.js');
      const t = Date.now();
      meldungenZeigen([{ code: 'neugierig', name: 'Anna', zeit: t }, { code: 'neuerDauerspender', name: 'Karla K', zeit: t + 1 },
        { code: 'keinGeldKaffee', name: 'Helfer 1', zeit: t + 2 }, { code: 'zielErreicht', name: ZIELE[3].id, zeit: t + 3 }]);
    });
    await seite.waitForTimeout(900);
    await foto('meldungen');
  }
  const nur = process.argv.slice(2).find(a => !a.startsWith('--'));
  const bereiche = await seite.$$eval('[data-bereich]', ks => ks.map(k => k.dataset.bereich));
  for (const b of bereiche.filter(b => !nur || b === nur)) {
    await seite.click(`[data-bereich="${b}"]`); await seite.waitForTimeout(700);
    await foto('bereich-' + b);
    for (const r of await seite.$$eval('[data-reiter]', ks => ks.map(k => k.dataset.reiter).slice(1))) {
      await seite.click(`[data-reiter="${r}"]`); await seite.waitForTimeout(700); await foto(`bereich-${b}-${r}`);
    }
    await seite.keyboard.press('Escape'); await seite.waitForTimeout(300);
  }
  let n = 0;
  for (const k of arg('klick')) {
    const [x, y] = k.split(',').map(Number);
    await seite.mouse.click(x, y); await seite.waitForTimeout(700); await foto('klick-' + (++n));
    await seite.keyboard.press('Escape'); await seite.waitForTimeout(300);
  }
  await seite.click('#hauptmenueAuf'); await seite.waitForTimeout(900); await foto('hauptmenue');
  if (process.argv.includes('--menue')) {   // Seiten des Hauptmenüs (0.1.42); für das Foto liegt der Spielstand zusätzlich auf Platz 2
    await seite.evaluate(() => localStorage.setItem('churchsim-editor-platz2', localStorage.getItem('churchsim-editor')));
    for (const [knopf, name] of [['#menueLaden', 'menue-spielstaende'], ['#menueEinstellungen', 'menue-einstellungen'], ['#menueCredits', 'menue-credits']]) {
      await seite.click(knopf); await seite.waitForTimeout(400); await foto(name);
      await seite.click('[data-menue="zurueck"]'); await seite.waitForTimeout(300);
    }
    await seite.click('#menueNeu'); await seite.waitForTimeout(400); await foto('menue-neu');
    await seite.click('[data-platz="2"]'); await seite.waitForTimeout(300); await foto('menue-rueckfrage');
    await seite.click('#menueAbbrechen'); await seite.waitForTimeout(200); await seite.click('[data-menue="zurueck"]'); await seite.waitForTimeout(200);
    await seite.evaluate(() => localStorage.removeItem('churchsim-editor-platz2'));
  }
  await seite.keyboard.press('Escape'); await seite.waitForTimeout(300);
  await seite.click('#editorAuf'); await seite.waitForTimeout(700); await foto('bauen');
} finally {
  await browser.close(); server.close();
}
console.log(fehler.length ? 'Fehler im Browser:\n' + fehler.join('\n') : 'Keine Fehler im Browser.');
process.exitCode = fehler.length ? 1 : 0;
