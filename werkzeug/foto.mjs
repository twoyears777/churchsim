// Foto-Werkzeug (04.12.2026, von Lukas freigegeben): startet das Spiel auf einem kleinen Webserver nur auf diesem Rechner,
// öffnet es in einem unsichtbaren Browser und macht Bildschirmfotos der Spielansicht und der Bereiche der Hauptleiste.
// Ändert nichts am Spiel. Fotos landen im Ordner `fotos/` (wird nicht ins Repo übernommen).
// Starten mit: node werkzeug/foto.mjs            (alle Fotos)
//              node werkzeug/foto.mjs gemeinde   (nur Spielansicht + dieser Bereich)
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
  const seite = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  seite.on('pageerror', e => fehler.push(e.message));
  seite.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  await seite.goto(adresse);
  await seite.waitForTimeout(3000);
  await seite.mouse.click(720, 450);   // Intro überspringen
  await seite.waitForTimeout(500);
  for (const id of ['#menueWeiter', '#menueNeu', '#menueJa']) {   // Startmenü: Weiterspielen bzw. neues Spiel
    const k = await seite.$(id);
    if (k && await k.isVisible() && await k.isEnabled()) { await k.click(); await seite.waitForTimeout(400); if (id === '#menueWeiter') break; }
  }
  await seite.waitForTimeout(1500);
  fs.mkdirSync(ziel, { recursive: true });
  const foto = async name => { const d = path.join(ziel, name + '.png'); await seite.screenshot({ path: d }); console.log('Foto:', path.relative(wurzel, d)); };
  await foto('spiel');
  const nur = process.argv[2];
  const bereiche = await seite.$$eval('[data-bereich]', ks => ks.map(k => k.dataset.bereich));
  for (const b of bereiche.filter(b => !nur || b === nur)) {
    await seite.click(`[data-bereich="${b}"]`); await seite.waitForTimeout(700);
    await foto('bereich-' + b);
    for (const r of await seite.$$eval('[data-reiter]', ks => ks.map(k => k.dataset.reiter).slice(1))) {
      await seite.click(`[data-reiter="${r}"]`); await seite.waitForTimeout(700); await foto(`bereich-${b}-${r}`);
    }
    await seite.keyboard.press('Escape'); await seite.waitForTimeout(300);
  }
  await seite.click('#editorAuf'); await seite.waitForTimeout(700); await foto('bauen');
} finally {
  await browser.close(); server.close();
}
console.log(fehler.length ? 'Fehler im Browser:\n' + fehler.join('\n') : 'Keine Fehler im Browser.');
process.exitCode = fehler.length ? 1 : 0;
