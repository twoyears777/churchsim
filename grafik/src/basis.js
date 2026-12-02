// Grundwerkzeuge ohne Grafik: Zufall, Farben, Kurven, kleine Mathematik.
// Alles hier ist "rein": gleiche Eingabe, gleiches Ergebnis. Wird mit Tests geprüft.

// ---- Zufall mit Saat: dieselbe Saat liefert immer dieselbe Zahlenfolge ----
export function streuwert(text) {
  const s = String(text ?? '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return h >>> 0;
}
export function zufall(saat) {
  let a = (typeof saat === 'number' ? saat : streuwert(saat)) >>> 0 || 1;
  const z = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  z.zwischen = (a0, b0) => a0 + z() * (b0 - a0);
  z.ganz = (a0, b0) => Math.floor(a0 + z() * (b0 - a0 + 1));
  z.wahl = liste => liste[Math.floor(z() * liste.length)];
  z.chance = p => z() < p;
  return z;
}
// Fester Wert 0..1 für zwei ganze Zahlen (für Muster, die über Kachelgrenzen hinweg stimmen müssen)
export function gitterwert(x, y, saat = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(saat | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---- Farben ----
export function rgb(farbe) {
  if (Array.isArray(farbe)) return farbe;
  let h = farbe.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
export function hex([r, g, b]) {
  const k = v => Math.round(klemme(v, 0, 1) * 255).toString(16).padStart(2, '0');
  return '#' + k(r) + k(g) + k(b);
}
export function mische(a, b, t) { const A = rgb(a), B = rgb(b); return hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); }
export const heller = (f, t = 0.2) => mische(f, '#ffffff', t);
// Abdunkeln zieht leicht ins warme Braun statt ins Grau – das hält das Bild gemütlich.
export const dunkler = (f, t = 0.2) => mische(f, '#3a2416', t);
export function durchsichtig(f, a) { const [r, g, b] = rgb(f); return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`; }

// ---- Zahlen und Kurven ----
export const klemme = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const GRAD = Math.PI / 180;
export function winkelDiff(a, b) { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; }
export const KURVE = {
  linear: t => t,
  weich: t => t * t * (3 - 2 * t),
  rein: t => t * t,
  raus: t => 1 - (1 - t) * (1 - t),
  // schießt kurz über das Ziel hinaus und federt zurück (für "hinstellen", "aufploppen")
  feder: t => { const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  huepf: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; }
};
// Nähert einen Wert weich einem Ziel an, unabhängig von der Bildrate.
export function naehern(wert, ziel, tempo, dt) { return ziel + (wert - ziel) * Math.exp(-tempo * dt); }

// Werte über die Zeit: stuetzen = [[t, wert, kurve?], ...], t aufsteigend
export function abtasten(stuetzen, t) {
  const n = stuetzen.length;
  if (t <= stuetzen[0][0]) return stuetzen[0][1];
  if (t >= stuetzen[n - 1][0]) return stuetzen[n - 1][1];
  for (let i = 1; i < n; i++) {
    const b = stuetzen[i];
    if (t <= b[0]) { const a = stuetzen[i - 1]; const u = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (KURVE[b[2]] || KURVE.weich)(u); }
  }
  return stuetzen[n - 1][1];
}
