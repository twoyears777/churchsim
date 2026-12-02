// Zeichnen über die Grafikkarte (WebGL). Die Engine schickt nur "Bildchen" (Sprites) als Vierecke hierher;
// tausende davon werden zu einem einzigen Auftrag gebündelt – deshalb bleibt es auch mit vielen Figuren flüssig.
// Farben sind "vormultipliziert" (Farbe × Deckkraft), das gibt saubere Kanten ohne helle Säume.

const VS = `attribute vec2 aOrt; attribute vec2 aUV; attribute vec4 aFarbe; uniform vec2 uGroesse; varying vec2 vUV; varying vec4 vFarbe;
void main(){ vUV=aUV; vFarbe=aFarbe; vec2 p=aOrt/uGroesse*2.0-1.0; gl_Position=vec4(p.x,-p.y,0.0,1.0); }`;
const FS = `precision mediump float; uniform sampler2D uBild; varying vec2 vUV; varying vec4 vFarbe;
void main(){ gl_FragColor=texture2D(uBild,vUV)*vFarbe; }`;

const MAX = 8192;            // Vierecke pro Auftrag
const WORTE = 5;             // x, y, u, v, Farbe (4 Bytes) je Ecke

export class Zeichner {
  constructor(canvas) {
    const opt = { alpha: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    const gl = canvas.getContext('webgl2', opt) || canvas.getContext('webgl', opt);
    if (!gl) throw new Error('WebGL ist auf diesem Gerät nicht verfügbar.');
    this.gl = gl; this.canvas = canvas;
    const prog = gl.createProgram();
    for (const [typ, quelle] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(typ); gl.shaderSource(s, quelle); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'aOrt'); gl.bindAttribLocation(prog, 1, 'aUV'); gl.bindAttribLocation(prog, 2, 'aFarbe');
    gl.linkProgram(prog); gl.useProgram(prog);
    this.uGroesse = gl.getUniformLocation(prog, 'uGroesse');
    gl.uniform1i(gl.getUniformLocation(prog, 'uBild'), 0);

    this.puffer = new ArrayBuffer(MAX * 4 * WORTE * 4);
    this.f32 = new Float32Array(this.puffer); this.u32 = new Uint32Array(this.puffer);
    this.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, this.puffer.byteLength, gl.DYNAMIC_DRAW);
    const idx = new Uint16Array(MAX * 6);
    for (let i = 0; i < MAX; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    this.ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.n = 0; this.bild = null; this.misch = ''; this.auftraege = 0; this.vierecke = 0;
    this.weiss = this.bildAus(einPixel()); this.ziel = null; this.b = canvas.width; this.h = canvas.height;
    this.mischung('normal');
  }

  // Ein Bild (Canvas) auf die Grafikkarte laden.
  bildAus(quelle, glatt = true) {
    this.schicke(); const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, quelle);
    this._filter(glatt);
    return { t, b: quelle.width, h: quelle.height };
  }
  leeresBild(b, h) {
    this.schicke(); const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, b, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    this._filter(true);
    return { t, b, h };
  }
  // Einen Ausschnitt eines Bildes ersetzen (so wächst der Atlas Stück für Stück, ohne alles neu zu laden).
  teilLaden(bild, x, y, quelle) {
    const gl = this.gl; this.schicke();
    gl.bindTexture(gl.TEXTURE_2D, bild.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, quelle); this.bild = null;
  }
  bildWeg(bild) { this.schicke(); this.gl.deleteTexture(bild.t); if (this.bild === bild) this.bild = null; }
  _filter(glatt) {
    const gl = this.gl, f = glatt ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // Zwischenbild: Darauf wird gezeichnet statt auf den Bildschirm (für Schatten und Licht).
  zwischenbild(b, h) {
    const gl = this.gl, bild = this.leeresBild(b, h), fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bild.t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo, bild, b, h };
  }
  zwischenbildWeg(z) { this.schicke(); this.gl.deleteFramebuffer(z.fbo); this.gl.deleteTexture(z.bild.t); }

  // Ab jetzt auf "ziel" zeichnen (null = Bildschirm). masstab: Zeichen-Koordinaten × masstab = Pixel im Ziel.
  beginne(ziel, klar, masstab = 1) {
    const gl = this.gl; this.schicke(); this.ziel = ziel;
    gl.bindFramebuffer(gl.FRAMEBUFFER, ziel ? ziel.fbo : null);
    const b = ziel ? ziel.b : this.canvas.width, h = ziel ? ziel.h : this.canvas.height;
    gl.viewport(0, 0, b, h); this.b = b / masstab; this.h = h / masstab;
    gl.uniform2f(this.uGroesse, this.b, this.h);
    if (klar) { gl.clearColor(klar[0], klar[1], klar[2], klar[3] ?? 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  }

  mischung(art) {
    if (art === this.misch) return; this.schicke(); this.misch = art; const gl = this.gl;
    if (art === 'addiere') gl.blendFunc(gl.ONE, gl.ONE);
    else if (art === 'multipliziere') gl.blendFunc(gl.DST_COLOR, gl.ZERO);
    else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Ein Viereck mit vier frei gesetzten Ecken (oben links, oben rechts, unten rechts, unten links).
  viereck(bild, u0, v0, u1, v1, x0, y0, x1, y1, x2, y2, x3, y3, farbe) {
    if (bild !== this.bild) { this.schicke(); this.bild = bild; }
    if (this.n === MAX) this.schicke();
    const f = this.f32, u = this.u32; let i = this.n * 20;
    f[i] = x0; f[i + 1] = y0; f[i + 2] = u0; f[i + 3] = v0; u[i + 4] = farbe; i += 5;
    f[i] = x1; f[i + 1] = y1; f[i + 2] = u1; f[i + 3] = v0; u[i + 4] = farbe; i += 5;
    f[i] = x2; f[i + 1] = y2; f[i + 2] = u1; f[i + 3] = v1; u[i + 4] = farbe; i += 5;
    f[i] = x3; f[i + 1] = y3; f[i + 2] = u0; f[i + 3] = v1; u[i + 4] = farbe;
    this.n++;
  }
  // Achsenparalleles Rechteck
  rechteck(bild, u0, v0, u1, v1, x, y, b, h, farbe) { this.viereck(bild, u0, v0, u1, v1, x, y, x + b, y, x + b, y + h, x, y + h, farbe); }
  flaeche(x, y, b, h, farbe) { this.rechteck(this.weiss, 0, 0, 1, 1, x, y, b, h, farbe); }
  // Ein ganzes Zwischenbild über die volle Fläche legen (im Speicher steht es auf dem Kopf, daher v von 1 nach 0)
  ganz(z, farbe = 0xffffffff) { this.viereck(z.bild, 0, 1, 1, 0, 0, 0, this.b, 0, this.b, this.h, 0, this.h, farbe); }

  schicke() {
    if (!this.n) return; const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.bild.t);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.f32.subarray(0, this.n * 20));
    gl.drawElements(gl.TRIANGLES, this.n * 6, gl.UNSIGNED_SHORT, 0);
    this.auftraege++; this.vierecke += this.n; this.n = 0;
  }
  zaehlerNull() { this.auftraege = 0; this.vierecke = 0; }
}

function einPixel() { const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); return c; }

// Farbe für viereck(): Tönung (0..1 je Kanal) und Deckkraft zu einer Zahl verpackt, vormultipliziert.
export function packe(r, g, b, a) {
  return ((a * 255 + 0.5) << 24 | (b * a * 255 + 0.5) << 16 | (g * a * 255 + 0.5) << 8 | (r * a * 255 + 0.5)) >>> 0;
}
export const WEISS = 0xffffffff;
