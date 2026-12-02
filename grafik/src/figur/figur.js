// Figuren-Baukasten, Teil 3: die Figur selbst. Sie hat ein Skelett mit Gelenken (Hüfte, Knie, Schulter, Ellbogen, Kopf).
// Die Gelenke werden in einem kleinen 3D-Raum berechnet und dann schräg von vorn auf den Bildschirm gebracht –
// deshalb funktioniert jede Bewegung in jeder Blickrichtung, und Arme liegen von selbst richtig vor oder hinter dem Körper.
import { Ding, EBENE } from '../welt.js';
import { zufall, streuwert, rgb, GRAD, klemme, naehern, winkelDiff, abtasten, KURVE } from '../basis.js';
import { KOERPER, MASS, haar, AUGEN, MUENDER, ZUBEHOER, FRISUREN } from './teile.js';
import { BEWEGUNGEN, KANAELE, KI } from './bewegungen.js';

const KZ = 0.32;                   // wie stark "nach vorn" auf dem Bildschirm nach unten wandert
const N = KANAELE.length;
export const HAUT = ['#f6d2ae', '#eebd93', '#d9a273', '#b97a4e', '#8d5a3b', '#6a4129'];
export const HAAR = ['#2b1e16', '#4a3020', '#6b4423', '#8a5a2b', '#b07a3a', '#d9b46a', '#a33a1e', '#c9c4bc', '#8f8a84'];
const HOSE = ['#4a4860', '#3f5873', '#5b5048', '#6b5a3e', '#39424e', '#7a4a44'];
const SCHUH = ['#3a2c26', '#5b4636', '#2f3238', '#7a5a3c', '#b04a3a', '#e8e2d6'];
const OBERTEIL = ['#5b8a72', '#c96f4a', '#5a8fc4', '#d9a441', '#8b6fb0', '#c9566a', '#6b8f4a', '#8b8f98', '#3f6f8f', '#e8dcc8'];
const BUNT = ['#c94f4f', '#3f6f8f', '#e0a020', '#5fa35a', '#7a5aa6', '#45434b'];
const GROESSE = { erwachsen: 1, senior: 0.96, jugend: 0.86, kind: 0.68 };

// Macht aus wenigen Angaben ein vollständiges Aussehen. Alles, was nicht angegeben ist, wird aus der Saat gewürfelt –
// dieselbe Saat ergibt immer denselben Menschen.  Beispiel: aussehen({ saat: 'besucher-17', oberteil: '#5b8a72', art: 'jugend' })
export function aussehen(a = {}) {
  const z = zufall(streuwert('mensch:' + (a.saat ?? Math.random())));
  const art = a.art || 'erwachsen', alt = art === 'senior', klein = art === 'kind' || art === 'jugend';
  const w = [z(), z(), z(), z(), z(), z(), z(), z(), z(), z(), z(), z(), z(), z()];
  const frisur = a.frisur || (alt && w[0] < 0.3 ? 'glatze' : FRISUREN[Math.floor(w[1] * FRISUREN.length)]);
  const langesHaar = ['lang', 'bob', 'dutt', 'zopf', 'locken'].includes(frisur);
  const extras = a.extras ? [...a.extras] : [];
  if (!a.schlicht) {
    if (w[2] < (alt ? 0.55 : 0.2)) extras.push('brille');
    if (!klein && !langesHaar) { if (w[3] < 0.16) extras.push('bart'); else if (w[3] < 0.21) extras.push('schnurrbart'); }
    if (w[4] < 0.06) extras.push('schal'); if (w[5] < 0.07 && !klein) extras.push('tasche'); if (w[6] < 0.06 && langesHaar) extras.push('kette');
  }
  const f = {
    art, frisur, extras: [...new Set(extras)],
    haut: a.haut || HAUT[Math.floor(w[7] * HAUT.length)],
    haar: a.haar || (alt ? HAAR[7 + Math.floor(w[8] * 2)] : HAAR[Math.floor(w[8] * 7)]),
    oberteil: a.oberteil || OBERTEIL[Math.floor(w[9] * OBERTEIL.length)],
    hose: a.hose || HOSE[Math.floor(w[10] * HOSE.length)], schuhe: a.schuhe || SCHUH[Math.floor(w[11] * SCHUH.length)],
    aermel: a.aermel || (w[12] < 0.3 ? 'kurz' : 'lang'), rock: a.rock ?? (langesHaar && w[13] < 0.3),
    groesse: (a.groesse ?? 1) * GROESSE[art] * (0.95 + z() * 0.1), breite: a.breite ?? 0.92 + z() * 0.2, kopf: a.kopf ?? (art === 'kind' ? 1.12 : art === 'jugend' ? 1.05 : 1),
    farben: { muetze: BUNT[Math.floor(z() * BUNT.length)], schal: BUNT[Math.floor(z() * BUNT.length)], rucksack: BUNT[Math.floor(z() * BUNT.length)], ...(a.farben || {}) }
  };
  f.t = { haut: rgb(f.haut), haar: rgb(f.haar), oberteil: rgb(f.oberteil), hose: rgb(f.hose), schuhe: rgb(f.schuhe), muetze: rgb(f.farben.muetze), schal: rgb(f.farben.schal), rucksack: rgb(f.farben.rucksack) };
  return f;
}

// Zwischenspeicher für die Teile einer Figur während des Zeichnens (wird für jede Figur wiederverwendet)
const TEILE = []; let nt = 0;
function T() { let o = TEILE[nt]; if (!o) { o = {}; TEILE.push(o); } nt++; o.ton = undefined; o.dreh = 0; o.sx = 1; o.sy = 1; o.span = false; o.alpha = 1; return o; }
const O = {}; const P = new Float32Array(N), Q = new Float32Array(N);
const J = { x: 0, y: 0, z: 0 };

export class Figur extends Ding {
  constructor(welt, art, werte = {}) {
    super(welt, art, werte); this.istFigur = true;
    this.aus = werte.aussehen && werte.aussehen.t ? werte.aussehen : aussehen({ saat: this.saat, ...(werte.aussehen || {}) });
    this.blick = werte.blick ?? 0; this.zielBlick = this.blick; this.sicht = 'v'; this.spiegelS = false;
    this.grund = 'stehen'; this.phase = (this.saat % 1000) / 1000; this.sitzt = false;
    this.aktion = null; this.aktT = 0; this.aktGewicht = 0; this.aktDann = null; this.aktAlt = null;
    this.pose = new Float32Array(N); this.alt = new Float32Array(N); this.misch = 1;
    this.mund = 'neutral'; this.augen = 'offen'; this.blinzel = 1 + (this.saat % 300) / 100;
    this.hand = null; this.zeichen = null; this.markiert = null; this.name = werte.name || null; this.nameImmer = !!werte.nameImmer;
    this.lx = this.x; this.ly = this.y; this.tempo = 0; this.ziel = null; this.eigen = 0.9 + (this.saat % 97) / 97 * 0.25;
    this.kopfhoehe = 0;
  }
  // ---------- Befehle ----------
  // Bewegung darüberlegen: figur.tu('winken') · figur.tu(null) beendet · einmalige Gesten enden von selbst (dann = Funktion danach)
  tu(name, dann) { if (name === (this.aktion && this.aktion.name)) return this; if (name && !BEWEGUNGEN[name]) throw new Error('Unbekannte Bewegung: ' + name); this.aktAlt = this.aktion; this.aktion = name ? { name, c: BEWEGUNGEN[name] } : null; this.aktT = 0; this.aktDann = dann || null; if (name) this.aktGewicht = Math.min(this.aktGewicht, 0.2); return this; }
  setz(an = true) { this.sitzt = an; return this; }
  // In eine Richtung schauen: Grad (0 = zur Kamera, 90 = nach rechts, 180 = weg, -90 = nach links) oder auf einen Punkt
  schau(grad, y) { this.zielBlick = y === undefined ? grad : Math.atan2(grad - this.x, y - this.y) / GRAD; return this; }
  // Selbst zu einem Punkt laufen (Kästchen pro Sekunde). Spiele mit eigener Wegberechnung setzen stattdessen einfach x und y.
  gehe(x, y, tempo = 1.6, dann) { this.ziel = { x, y, tempo, dann }; return this; }
  // Gegenstand in die Hand: Katalog-Art mit Teil "hand" – z. B. figur.halte('tasse') · figur.halte(null) legt ab
  halte(artId, hand = 'R') { this.hand = artId ? { artId, hand } : null; return this; }
  gefuehl(mund = 'neutral', augen = 'offen') { this.mund = mund; this.augen = augen; return this; }
  // Zeichen über dem Kopf (Katalog-Art, Teil "haupt"), z. B. 'zeichen_wc'
  zeige(artId) { this.zeichen = artId || null; return this; }

  schritt(dt) {
    super.schritt(dt);
    if (this.ziel) { const z = this.ziel, dx = z.x - this.x, dy = z.y - this.y, l = Math.hypot(dx, dy), s = z.tempo * dt; if (l <= s) { this.x = z.x; this.y = z.y; this.ziel = null; if (z.dann) z.dann(this); } else { this.x += dx / l * s; this.y += dy / l * s; } }
    const vx = (this.x - this.lx) / Math.max(dt, 1e-4), vy = (this.y - this.ly) / Math.max(dt, 1e-4), v = Math.hypot(vx, vy); this.lx = this.x; this.ly = this.y;
    const laeuft = v > 0.08 && v < 14;                     // sehr große Sprünge sind Versetzen, kein Laufen
    this.tempo = naehern(this.tempo, laeuft ? v : 0, 10, dt);
    let grund = this.sitzt ? 'sitzen' : this.tempo > 0.12 ? (this.tempo > 2.6 ? 'rennen' : 'gehen') : 'stehen';
    if (laeuft) this.zielBlick = Math.atan2(vx, vy) / GRAD;
    if (grund !== this.grund) { this.alt.set(this.pose); this.misch = 0; this.grund = grund; }
    const c = BEWEGUNGEN[this.grund], t = this.welt.e.figurenTempo;
    this.phase += dt * t * (c.schritt ? Math.min(3.2, this.tempo / c.schritt) : this.eigen / c.dauer); this.phase -= Math.floor(this.phase);
    this.blick += winkelDiff(this.blick, this.zielBlick) * (1 - Math.exp(-11 * dt));
    this.misch = Math.min(1, this.misch + dt / 0.18);
    if (this.aktion) {
      this.aktT += dt * t * this.eigen / this.aktion.c.dauer; this.aktGewicht = Math.min(1, this.aktGewicht + dt / 0.16);
      if (!this.aktion.c.schleife && this.aktT >= 1) { const d = this.aktDann; this.aktion = null; this.aktDann = null; if (d) d(this); }
      else if (this.aktion.c.teilchen && this.welt.e.kamera.zoom > 24) { const p = this.aktion.c.teilchen, g = this.aus.groesse; this.welt.e.partikel.spende(this, p[0], this.x + p[2] * g / 100, this.y + (p[3] - this.kopfhoehe) / 100, p[1]); }
    } else this.aktGewicht = Math.max(0, this.aktGewicht - dt / 0.2);
    this.blinzel -= dt; if (this.blinzel < -0.12) this.blinzel = 2 + ((this.saat * 7 + Math.floor(this.alter * 3)) % 40) / 10;
  }

  // Aktuelle Haltung aller Gelenke berechnen
  _haltung() {
    const p = this.pose, c = BEWEGUNGEN[this.grund]; p.fill(0); taste(c, this.phase, p);
    if (this.misch < 1) { const u = KURVE.weich(this.misch), a = this.alt; for (let i = 0; i < N; i++) p[i] = a[i] + (p[i] - a[i]) * u; }
    if (this.grund === 'stehen' && !this.aktion) { const t = this.alter, ph = this.saat % 6.28; p[KI.kd] += Math.sin(t * 0.37 + ph) * Math.sin(t * 0.11 + ph * 2) * 16; p[KI.rs] += Math.sin(t * 0.5 + ph) * 1.3; p[KI.hx] += Math.sin(t * 0.23 + ph * 3) * 1.6; }
    if (this.aktion && this.aktGewicht > 0) {
      const ac = this.aktion.c, u = KURVE.weich(this.aktGewicht), ph = ac.schleife ? this.aktT - Math.floor(this.aktT) : Math.min(1, this.aktT);
      Q.fill(NaN); taste(ac, ph, Q); for (let i = 0; i < N; i++) if (Q[i] === Q[i]) p[i] += (Q[i] - p[i]) * u;
    }
    return p;
  }
  // Welcher Mund / welche Augen gelten gerade
  _gesicht() {
    let mund = this.mund, augen = this.augen;
    if (this.aktion && this.aktGewicht > 0.5) { const c = this.aktion.c; if (c.augen) augen = c.augen; if (c.mund) { if (typeof c.mund === 'string') mund = c.mund; else { const ph = this.aktT - Math.floor(this.aktT); for (const [t, n] of c.mund) if (ph >= t) mund = n; } } }
    if (this.blinzel < 0 && augen === 'offen') augen = 'zu';
    return [mund, augen];
  }
}
function taste(c, ph, ziel) { const s = c.spuren; for (const k in s) { const sp = s[k]; ziel[KI[k]] = sp.length === 1 ? sp[0][1] : abtasten(sp, ph); } }

// Der Katalog-Eintrag "figur": setzt die Figur aus ihren Teilen zusammen.
export const FIGUR = {
  id: 'figur', name: 'Mensch', kategorie: 'figuren', klasse: Figur,
  aufbau(m, d) {
    const a = d.aus, g = a.groesse, p = d._haltung(), M = MASS, B = m.e.bilder, klein = m.e.kamera.zoom < 15;
    // ---- Blickrichtung → Sicht (mit etwas Trägheit, damit die Sicht an der Grenze nicht flackert) ----
    let th = ((d.blick + 180) % 360 + 360) % 360 - 180; const ab = Math.abs(th);
    if (d.sicht === 'v' ? ab > 56 : d.sicht === 'h' ? ab < 124 : (ab < 44 || ab > 136)) d.sicht = ab <= 50 ? 'v' : ab >= 130 ? 'h' : 's';
    const sicht = d.sicht, links = th < 0, fl = sicht === 's' && links ? -1 : 1;
    const co = Math.cos(th * GRAD), si = Math.sin(th * GRAD);
    // ---- Skelett: Rumpf-Achsen ----
    const rv = p[KI.rv] * GRAD, rs = p[KI.rs] * GRAD, crs = Math.cos(rs), srs = Math.sin(rs), crv = Math.cos(rv), srv = Math.sin(rv);
    const ux = -srs, uy = crs * crv, uz = crs * srv, rx = crs, ry = srs * crv, rz = srs * srv, fx = ry * uz - rz * uy, fy = rz * ux - rx * uz, fz = rx * uy - ry * ux;
    // ---- Beine (hängen nicht am geneigten Rumpf) ----
    const sitz = BEWEGUNGEN[d.grund].sitz && d.misch > 0.5;
    const bein = (v, k, sx, out) => { const a1 = v * GRAD, a2 = (v - k) * GRAD; out[0] = sx; out[1] = -Math.cos(a1) * M.schenkel; out[2] = Math.sin(a1) * M.schenkel; out[3] = sx; out[4] = out[1] - Math.cos(a2) * M.schenkel; out[5] = out[2] + Math.sin(a2) * M.schenkel; };
    bein(p[KI.bLv], p[KI.bLk], M.hueftX, BL); bein(p[KI.bRv], p[KI.bRk], -M.hueftX, BR);
    let hy = sitz ? 27 : -Math.min(BL[4], BR[4]); hy += p[KI.hy] + p[KI.luft]; const hx = p[KI.hx];
    nt = 0;
    const pr = (x, y, z) => { const X = x * co + z * si, Z = -x * si + z * co; J.x = X * g; J.y = (-y + Z * KZ) * g; J.z = Z; };
    // Hüftmitte, Hals, Kopf
    pr(hx, hy, 0); const hX = J.x, hY = J.y, hZ = J.z;
    pr(hx + ux * M.rumpf, hy + uy * M.rumpf, uz * M.rumpf); const nX = J.x, nY = J.y;
    const rumpfDreh = Math.atan2(nX - hX, -(nY - hY)), rumpfLen = Math.hypot(nX - hX, nY - hY) / (M.rumpf * g);
    const kn = p[KI.kn] * GRAD, ks = p[KI.ks] * GRAD, kd = p[KI.kd] * GRAD, kA = M.kopfAb * a.kopf;
    pr(hx + ux * (M.rumpf + kA) + Math.sin(ks) * 4, hy + uy * (M.rumpf + kA) - (1 - Math.cos(kn)) * kA * 0.3, uz * (M.rumpf + kA) + Math.sin(kn) * kA * 0.5); const kX = J.x, kY = J.y, kZ = J.z;
    d.kopfhoehe = -kY / g + 34;
    const tO = a.t.oberteil, tH = a.t.haut, tB = a.t.hose;
    // ---- Beine zeichnen ----
    for (let i = 0; i < 2; i++) {
      const b = i ? BR : BL; pr(hx + b[0], hy, 0); const ax = J.x, ay = J.y, az = J.z; pr(hx + b[0], hy + b[1], b[2]); const kx = J.x, ky = J.y, kz = J.z; pr(hx + b[3], hy + b[4], b[5]); const fx2 = J.x, fy2 = J.y, fz2 = J.z;
      let t = T(); t.schl = 'fig/bein'; t.span = true; t.x = ax; t.y = ay; t.x2 = kx; t.y2 = ky; t.len = M.schenkel; t.sx = g; t.ton = tB; t.z = (az + kz) / 2 - 3;
      t = T(); t.schl = 'fig/bein'; t.span = true; t.x = kx; t.y = ky; t.x2 = fx2; t.y2 = fy2; t.len = M.schenkel; t.sx = g * 0.94; t.ton = tB; t.z = (kz + fz2) / 2 - 3.2;
      t = T(); t.schl = sicht === 's' ? 'fig/schuh_s' : 'fig/schuh_v'; t.x = fx2; t.y = fy2 + 1 * g; t.sx = g * fl; t.sy = g; t.ton = a.t.schuhe; t.z = fz2 - 2.8 + (sicht === 'h' ? -1 : 0.4);
    }
    // ---- Rumpf ----
    let t = T(); t.schl = 'fig/rumpf_' + sicht; t.x = hX; t.y = hY; t.dreh = rumpfDreh; t.sx = g * a.breite * fl; t.sy = g * klemme(rumpfLen, 0.7, 1.08); t.ton = tO; t.z = hZ;
    if (a.rock && sicht !== 'x') { t = T(); t.schl = sicht === 's' ? 'fig/rock_s' : 'fig/rock_v'; t.x = hX; t.y = hY; t.dreh = rumpfDreh * 0.5; t.sx = g * a.breite; t.sy = g; t.ton = tB; t.z = hZ + 0.2; }
    if (!klein) for (const name of a.extras) { const zb = ZUBEHOER[name]; if (!zb || zb.wo !== 'rumpf' || !zb[sicht]) continue; t = T(); t.schl = zub(B, name, sicht); t.x = hX; t.y = hY; t.dreh = rumpfDreh; t.sx = g * a.breite * fl; t.sy = g * klemme(rumpfLen, 0.7, 1.08); t.ton = zb.ton ? a.t[zb.ton] : undefined; t.z = hZ + (zb.hinten && sicht === 'v' ? 0.3 : zb.hinten ? 1.2 : 0.5); }
    // Gegenstand vor dem Körper (z. B. Gitarre am Gurt): hängt am Rumpf, nicht an der Hand
    if (d.hand && !klein) { const art = m.e.katalog.get(d.hand.artId); if (art && art.amKoerper) { const schl = 'hand/' + art.id; if (!B.hat(schl)) B.definiere(schl, s2 => (art.teile.hand || art.teile.haupt)(s2, {}), { feld: art.feld }); t = T(); t.schl = schl; t.x = hX; t.y = hY - 30 * g; t.sx = g * (sicht === 's' && links ? -1 : 1); t.sy = g; t.dreh = rumpfDreh; t.z = hZ + (sicht === 'h' ? -1 : 1.4); } }
    // ---- Arme ----
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, h = p[i ? KI.aRh : KI.aLh] * GRAD * s, v = p[i ? KI.aRv : KI.aLv] * GRAD, bg = p[i ? KI.aRb : KI.aLb] * GRAD;
      let dx = Math.sin(h), dy = -Math.cos(h) * Math.cos(v), dz = Math.cos(h) * Math.sin(v);
      // Unterarm: um die Achse quer zu Arm und "vorn" gebeugt
      let ax = dy, ay = -dx; const al = Math.hypot(ax, ay); if (al < 1e-3) { ax = -1; ay = 0; } else { ax /= al; ay /= al; }
      const cb = Math.cos(bg), sb = Math.sin(bg), ex = dx * cb + ay * dz * sb, ey = dy * cb - ax * dz * sb, ez = dz * cb + (ax * dy - ay * dx) * sb;
      const sX = hx + ux * M.schulterH + rx * M.schulterX * s * a.breite, sY = hy + uy * M.schulterH + ry * M.schulterX * s, sZ = uz * M.schulterH + rz * M.schulterX * s;
      const w = (x, y, z, l) => pr(sX + (rx * x + ux * y + fx * z) * l, sY + (ry * x + uy * y + fy * z) * l, sZ + (rz * x + uz * y + fz * z) * l);
      pr(sX, sY, sZ); const x0 = J.x, y0 = J.y, z0 = J.z; w(dx, dy, dz, M.ober); const x1 = J.x, y1 = J.y, z1 = J.z;
      const eX = dx * M.ober + ex * M.unter, eY = dy * M.ober + ey * M.unter, eZ = dz * M.ober + ez * M.unter; w(eX, eY, eZ, 1); const x2 = J.x, y2 = J.y, z2 = J.z;
      const vorn = 2 + (sicht === 's' ? 0 : 0);
      t = T(); t.schl = 'fig/arm'; t.span = true; t.x = x0; t.y = y0; t.x2 = x1; t.y2 = y1; t.len = M.ober; t.sx = g; t.ton = tO; t.z = (z0 + z1) / 2 + vorn;
      t = T(); t.schl = 'fig/arm'; t.span = true; t.x = x1; t.y = y1; t.x2 = x2; t.y2 = y2; t.len = M.ober; t.sx = g * 0.9; t.ton = a.aermel === 'kurz' ? tH : tO; t.z = (z1 + z2) / 2 + vorn + 0.2;
      t = T(); t.schl = 'fig/hand'; t.x = x2; t.y = y2; t.sx = g; t.sy = g; t.ton = tH; t.z = z2 + vorn + 0.4;
      if (d.hand && !klein && (d.hand.hand === (i ? 'R' : 'L') || d.hand.hand === 'beide')) {
        const art = m.e.katalog.get(d.hand.artId);
        if (art && !art.amKoerper && (d.hand.hand !== 'beide' || i === 1)) { const schl = 'hand/' + art.id; if (!B.hat(schl)) B.definiere(schl, s2 => (art.teile.hand || art.teile.haupt)(s2, {}), { feld: art.feld }); t = T(); t.schl = schl; t.sx = g; t.sy = g;
          if (d.hand.hand === 'beide') { t.x = (x2 + HL[0]) / 2; t.y = (y2 + HL[1]) / 2 - 6 * g; t.z = Math.max(z2, HL[2]) + vorn + 0.6; } else { t.x = x2; t.y = y2; t.dreh = art.handStarr ? 0 : (Math.atan2(y2 - y1, x2 - x1) - 1.5708) * 0.5; t.z = z2 + vorn + (art.handHinten ? 0.3 : 0.6); } }
      }
      if (!i) { HL[0] = x2; HL[1] = y2; HL[2] = z2; }
    }
    // ---- Kopf, Haare, Gesicht ----
    const kopfDreh = rumpfDreh * 0.5 + (sicht === 'h' ? -ks : sicht === 's' ? kn * fl * 0.8 : ks), kS = g * a.kopf, kz = hZ + 6;
    const teil = (schl, ton, z, ox = 0, oy = 0) => { const q = T(); q.schl = schl; q.x = kX + ox * kS * fl; q.y = kY + oy * kS; q.dreh = kopfDreh; q.sx = kS * fl; q.sy = kS; q.ton = ton; q.z = z; return q; };
    const hu = haar(a.frisur, 'u'); if (hu && sicht === 'v' && !klein) teil(hBild(B, a.frisur, 'u'), a.t.haar, hZ - 1);
    teil('fig/kopf_' + sicht, tH, kz);
    const fX = sicht === 'v' ? Math.sin(kd) * 10 : 0, fY = sicht === 'v' ? Math.sin(kn) * 8 : 0;
    if (!klein && sicht !== 'h') {
      for (const name of a.extras) { const zb = ZUBEHOER[name]; if (zb && zb.wo === 'kopf' && !zb.vor && !zb.ueberHaar && zb[sicht]) teil(zub(B, name, sicht), zb.ton ? a.t[zb.ton] : undefined, kz + 0.1, fX * 0.5, fY * 0.5); }
      const [mund, augen] = d._gesicht(), sv = sicht === 'v' ? 'v' : 's';
      teil(gBild(B, 'augen', augen, sv), undefined, kz + 0.2, fX, fY); teil(gBild(B, 'mund', mund, sv), undefined, kz + 0.25, fX, fY);
    }
    if (haar(a.frisur, sicht)) teil(hBild(B, a.frisur, sicht), a.t.haar, kz + 0.3);
    if (!klein) for (const name of a.extras) { const zb = ZUBEHOER[name]; if (zb && zb.wo === 'kopf' && (zb.vor || zb.ueberHaar) && zb[sicht]) teil(zub(B, name, sicht), zb.ton ? a.t[zb.ton] : undefined, kz + 0.4, zb.vor ? fX : 0, zb.vor ? fY : 0); }

    // ---- In der richtigen Reihenfolge an den Maler geben ----
    m.schatten(54 * g, 22 * g, 8);
    if (d.markiert) m.bild('sys/ring', 0, 0, { ebene: EBENE.boden, ton: d.markiert, sx: g, sy: g });
    const l = TEILE; for (let i = 1; i < nt; i++) { const e = l[i]; let j = i - 1; while (j >= 0 && l[j].z > e.z) { l[j + 1] = l[j]; j--; } l[j + 1] = e; }
    for (let i = 0; i < nt; i++) {
      const q = l[i]; O.ton = q.ton; O.tiefe = i * 0.0004; O.alpha = 1; O.ebene = undefined;
      if (q.span) { O.sx = q.sx; m.spanne(q.schl, q.x, q.y, q.x2, q.y2, q.len, O); }
      else { O.dreh = q.dreh; O.sx = q.sx; O.sy = q.sy; m.bild(q.schl, q.x, q.y, O); }
    }
    if (d.name && (d.nameImmer || d.markiert) && !klein) m.schrift(d.name, 0, 30 * g, { groesse: 14, feld: 'rgba(255,250,240,0.9)' });
    if (d.zeichen) { const art = m.e.katalog.get(d.zeichen); if (art) { const schl = 'zeichen/' + art.id; if (!B.hat(schl)) B.definiere(schl, s2 => art.teile.haupt(s2, {})); m.bild(schl, 0, kY - 52 * g + Math.sin(m.zeit * 3 + d.saat) * 3, { ebene: EBENE.oben }); } }
  }
};
const BL = new Float32Array(6), BR = new Float32Array(6), HL = [0, 0, 0];
function hBild(B, stil, sicht) { const k = 'fig/haar/' + stil + '_' + sicht; if (!B.hat(k)) B.definiere(k, haar(stil, sicht), { feld: [-80, -90, 80, 90] }); return k; }
function gBild(B, was, art, sicht) { const k = 'fig/' + was + '/' + art + '_' + sicht; if (!B.hat(k)) B.definiere(k, (was === 'augen' ? AUGEN : MUENDER)[art][sicht], { feld: [-50, -50, 50, 50] }); return k; }
function zub(B, name, sicht) { const k = 'fig/zub/' + name + '_' + sicht; if (!B.hat(k)) B.definiere(k, ZUBEHOER[name][sicht], { feld: [-90, -100, 90, 60] }); return k; }

// Beim Start der Engine aufrufen: meldet die Körperteile als Bilder an und die Figur im Katalog
export function figurenAnmelden(engine) {
  for (const k in KOERPER) engine.bilder.definiere('fig/' + k, KOERPER[k], { feld: [-70, -80, 70, 60] });
  engine.registriere(FIGUR);
}
export { BEWEGUNGEN, FRISUREN };
