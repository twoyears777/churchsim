// Hörprobe (0.1.43): schreibt jedes Geräusch aus src/oberflaeche/ton.js als WAV-Datei nach `fotos/ton/`
// (nicht im Repo) – zum Anhören ohne das Spiel. Dazu eine Datei `alle.wav` mit allen nacheinander.
// Starten mit: node werkzeug/hoerprobe.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { TOENE, tonBerechnen } = await import('../src/oberflaeche/ton.js');

const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ziel = path.join(wurzel, 'fotos', 'ton');
fs.mkdirSync(ziel, { recursive: true });
const RATE = 44100;
function wav(w) {
  const b = Buffer.alloc(44 + w.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + w.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(w.length * 2, 40);
  w.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
}
const alle = [];
for (const name of Object.keys(TOENE)) {
  const w = tonBerechnen(name, RATE);
  fs.writeFileSync(path.join(ziel, name + '.wav'), wav(w));
  alle.push(w, new Float32Array(Math.round(RATE * 0.6)));
  console.log('Ton:', `fotos/ton/${name}.wav`, `${(w.length / RATE).toFixed(2)} s`);
}
fs.writeFileSync(path.join(ziel, 'alle.wav'), wav(Float32Array.from(alle.flatMap(a => Array.from(a)))));
console.log('Ton: fotos/ton/alle.wav');
