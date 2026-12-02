// Figuren-Baukasten, Teil 2: die Bewegungen. Eine Bewegung beschreibt, wie sich Gelenke über die Zeit drehen.
// Sie wird EINMAL beschrieben und gilt für jede Figur und jede Blickrichtung (vorn, hinten, Seite).
//
// Kanäle (Winkel in Grad, 0 = entspannt stehen):
//   hy, hx     Hüfte hoch/runter und seitlich (in Punkten)      luft   ganze Figur hebt ab (Punkte)
//   rv, rs     Rumpf nach vorn / zur Seite geneigt
//   kn, ks, kd Kopf nicken / zur Seite legen / drehen
//   aLh, aLv, aLb   linker Arm: seitlich heben / nach vorn schwingen / Ellbogen beugen   (aR… = rechter Arm)
//   bLv, bLk        linkes Bein: nach vorn schwingen / Knie beugen                        (bR… = rechtes Bein)
// Eine Spur ist eine Liste [Zeitanteil 0..1, Wert, Kurve?]. Fehlt ein Kanal, bleibt er bei 0.
//   schleife: läuft im Kreis        dauer: Sekunden für einen Durchlauf
//   oben: true → betrifft nur Arme, Kopf und Rumpf und kann über Stehen, Gehen oder Sitzen gelegt werden
//   mund / augen: Gesichtsausdruck während der Bewegung; mund kann eine Spur aus Namen sein: [[0,'o'],[0.5,'offen']]
//   teilchen: [Art, Rate, x, y] stößt dabei Teilchen aus (Punkte relativ zum Kopf)
export const KANAELE = ['hy', 'hx', 'rv', 'rs', 'kn', 'ks', 'kd', 'aLh', 'aLv', 'aLb', 'aRh', 'aRv', 'aRb', 'bLv', 'bLk', 'bRv', 'bRk', 'luft'];
export const KI = Object.fromEntries(KANAELE.map((k, i) => [k, i]));

const welle = (a, b, n = 1) => { const l = []; for (let i = 0; i <= n * 2; i++) l.push([i / (n * 2), i % 2 ? b : a]); return l; };
const fest = v => [[0, v]];

export const BEWEGUNGEN = {
  // ---- Grundhaltungen (ganzer Körper) ----
  stehen: { dauer: 3.2, schleife: true, spuren: { hy: welle(0, -1.2), aLh: fest(7), aRh: fest(7), aLb: fest(6), aRb: fest(6) } },
  gehen: { dauer: 1, schleife: true, schritt: 1.25, spuren: {
    bLv: [[0, 30], [0.5, -24], [1, 30]], bLk: [[0, 4], [0.25, 6], [0.5, 18], [0.75, 62], [1, 4]],
    bRv: [[0, -24], [0.5, 30], [1, -24]], bRk: [[0, 18], [0.25, 62], [0.5, 4], [0.75, 6], [1, 18]],
    aLv: [[0, -24], [0.5, 26], [1, -24]], aRv: [[0, 26], [0.5, -24], [1, 26]], aLb: [[0, 8], [0.5, 30], [1, 8]], aRb: [[0, 30], [0.5, 8], [1, 30]],
    aLh: fest(6), aRh: fest(6), rs: [[0, 2.5], [0.5, -2.5], [1, 2.5]], rv: fest(4), hx: [[0, 1.5], [0.5, -1.5], [1, 1.5]]
  } },
  rennen: { dauer: 0.62, schleife: true, schritt: 2.0, spuren: {
    bLv: [[0, 48], [0.5, -34], [1, 48]], bLk: [[0, 10], [0.25, 20], [0.5, 40], [0.75, 95], [1, 10]],
    bRv: [[0, -34], [0.5, 48], [1, -34]], bRk: [[0, 40], [0.25, 95], [0.5, 10], [0.75, 20], [1, 40]],
    aLv: [[0, -40], [0.5, 45], [1, -40]], aRv: [[0, 45], [0.5, -40], [1, 45]], aLb: fest(85), aRb: fest(85), aLh: fest(8), aRh: fest(8),
    rv: fest(14), luft: [[0, 0], [0.25, 5], [0.5, 0], [0.75, 5], [1, 0]]
  } },
  sitzen: { dauer: 3.6, schleife: true, sitz: true, spuren: { bLv: fest(86), bRv: fest(86), bLk: fest(84), bRk: fest(84), aLv: fest(28), aRv: fest(28), aLb: fest(52), aRb: fest(52), aLh: fest(4), aRh: fest(4), hy: welle(0, -1) } },

  // ---- Darüber gelegte Bewegungen (Arme, Kopf, Rumpf) ----
  winken: { dauer: 0.7, schleife: true, oben: true, mund: 'laecheln', augen: 'froh', spuren: { aRh: welle(138, 162), aRb: welle(28, 8), aRv: fest(8), ks: welle(-4, 4) } },
  haendeHoch: { dauer: 2.4, schleife: true, oben: true, mund: 'o', augen: 'zu', spuren: { aLh: welle(146, 158), aRh: welle(158, 146), aLb: fest(18), aRb: fest(18), aLv: fest(10), aRv: fest(10), rs: welle(-4, 4), kn: fest(-10) } },
  singen: { dauer: 2.2, schleife: true, oben: true, mund: [[0, 'o'], [0.3, 'offen'], [0.55, 'o'], [0.8, 'laecheln']], spuren: { rs: welle(-3, 3), kn: welle(-5, 3, 2), aLh: fest(8), aRh: fest(8) } },
  klatschen: { dauer: 0.5, schleife: true, oben: true, mund: 'laecheln', augen: 'froh', spuren: { aLv: fest(62), aRv: fest(62), aLb: fest(58), aRb: fest(58), aLh: welle(14, -12), aRh: welle(14, -12) } },
  predigen: { dauer: 5, schleife: true, oben: true, mund: [[0, 'offen'], [0.12, 'neutral'], [0.25, 'o'], [0.4, 'offen'], [0.55, 'laecheln'], [0.7, 'o'], [0.85, 'offen']], spuren: {
    aRv: [[0, 40], [0.2, 70], [0.35, 55], [0.6, 30], [0.8, 64], [1, 40]], aRb: [[0, 60], [0.2, 30], [0.35, 70], [0.6, 80], [0.8, 20], [1, 60]], aRh: [[0, 10], [0.2, 40], [0.5, 12], [0.8, 55], [1, 10]],
    aLv: [[0, 30], [0.5, 48], [1, 30]], aLb: [[0, 70], [0.5, 50], [1, 70]], aLh: [[0, 8], [0.45, 30], [0.6, 10], [1, 8]], kd: [[0, -22], [0.3, 18], [0.55, -6], [0.8, 24], [1, -22]], kn: welle(0, 5, 3), rs: welle(-2, 2)
  } },
  reden: { dauer: 2.6, schleife: true, oben: true, mund: [[0, 'offen'], [0.15, 'neutral'], [0.3, 'o'], [0.5, 'laecheln'], [0.65, 'offen'], [0.85, 'neutral']], spuren: { aRv: [[0, 25], [0.4, 48], [0.7, 30], [1, 25]], aRb: [[0, 55], [0.4, 40], [0.7, 62], [1, 55]], aRh: [[0, 8], [0.4, 22], [1, 8]], kn: welle(0, 5, 2), ks: welle(-3, 3) } },
  zuhoeren: { dauer: 4, schleife: true, oben: true, spuren: { kn: [[0, 0], [0.42, 0], [0.5, 9], [0.58, 0], [0.66, 8], [0.74, 0], [1, 0]], ks: welle(-2, 2) } },
  trinken: { dauer: 3.4, schleife: true, oben: true, hand: 'R', spuren: { aRv: [[0, 38], [0.25, 78], [0.55, 78], [0.75, 38], [1, 38]], aRb: [[0, 62], [0.25, 112], [0.55, 112], [0.75, 62], [1, 62]], aRh: fest(6), kn: [[0, 0], [0.3, -9], [0.55, -9], [0.75, 0], [1, 0]] }, mund: [[0, 'laecheln'], [0.25, 'o'], [0.6, 'laecheln']] },
  halten: { dauer: 3, schleife: true, oben: true, spuren: { aRv: fest(40), aRb: fest(64), aRh: fest(6) } },
  tippen: { dauer: 0.36, schleife: true, oben: true, spuren: { aLv: fest(50), aRv: fest(50), aLb: welle(52, 60), aRb: welle(60, 52), aLh: fest(2), aRh: fest(2), kn: fest(10) } },
  tragen: { dauer: 2, schleife: true, oben: true, zweihand: true, spuren: { aLv: fest(46), aRv: fest(46), aLb: fest(58), aRb: fest(58), aLh: fest(-6), aRh: fest(-6), rv: fest(-4) } },
  gitarre: { dauer: 0.5, schleife: true, oben: true, spuren: { aLh: fest(34), aLv: fest(34), aLb: fest(66), aRv: welle(38, 46), aRb: welle(74, 56), aRh: fest(4), rs: welle(-2, 2), kn: welle(0, 4) } },
  tasten: { dauer: 0.6, schleife: true, oben: true, spuren: { aLv: fest(54), aRv: fest(54), aLb: welle(40, 50), aRb: welle(50, 40), aLh: welle(4, 12), aRh: welle(12, 4), rs: welle(-3, 3), kn: welle(2, 8) } },
  trommeln: { dauer: 0.44, schleife: true, oben: true, augen: 'froh', mund: 'laecheln', spuren: { aLv: welle(44, 76), aRv: welle(76, 44), aLb: welle(84, 40), aRb: welle(40, 84), aLh: fest(16), aRh: fest(16), kn: welle(0, 8), rs: welle(-2, 2) } },
  mischen: { dauer: 2.2, schleife: true, oben: true, spuren: { aLv: fest(52), aRv: fest(52), aLb: [[0, 44], [0.3, 58], [0.6, 44], [1, 44]], aRb: [[0, 56], [0.5, 40], [0.8, 56], [1, 56]], aLh: [[0, 2], [0.4, 14], [1, 2]], aRh: [[0, 12], [0.6, 0], [1, 12]], kn: fest(8), kd: welle(-10, 10) } },
  beten: { dauer: 4, schleife: true, oben: true, augen: 'zu', spuren: { aLv: fest(46), aRv: fest(46), aLb: fest(104), aRb: fest(104), aLh: fest(-16), aRh: fest(-16), kn: fest(20), hy: welle(0, -1) } },
  schlafen: { dauer: 4.4, schleife: true, oben: true, augen: 'zu', mund: 'o', teilchen: ['zzz', 0.7, 20, -30], spuren: { kn: [[0, 26], [0.5, 32], [1, 26]], ks: fest(14), rv: fest(8), rs: fest(-4) } },
  jubeln: { dauer: 0.6, schleife: true, oben: true, augen: 'froh', mund: 'offen', spuren: { aLh: welle(150, 165), aRh: welle(165, 150), aLb: fest(10), aRb: fest(10), luft: [[0, 0], [0.5, 14, 'raus'], [1, 0, 'rein']] } },
  zappeln: { dauer: 0.36, schleife: true, oben: true, augen: 'gross', mund: 'strich', spuren: { hx: welle(-3, 3), aLv: fest(20), aRv: fest(20), aLb: fest(80), aRb: fest(80), aLh: fest(-10), aRh: fest(-10), rs: welle(-3, 3), rv: fest(8) } },
  haendeschuetteln: { dauer: 0.4, schleife: true, oben: true, mund: 'laecheln', spuren: { aRv: welle(54, 62), aRb: welle(30, 20), aRh: fest(0), kn: fest(4) } },
  reichen: { dauer: 2.4, schleife: true, oben: true, hand: 'R', mund: 'laecheln', spuren: { aRv: [[0, 40], [0.3, 76], [0.7, 76], [1, 40]], aRb: [[0, 60], [0.3, 14], [0.7, 14], [1, 60]], rv: [[0, 0], [0.3, 6], [0.7, 6], [1, 0]] } },
  umsehen: { dauer: 3, schleife: true, oben: true, augen: 'gross', spuren: { kd: [[0, 0], [0.25, -45], [0.5, 0], [0.75, 45], [1, 0]] } },

  // ---- Einmalige Gesten (laufen einmal durch und enden) ----
  nicken: { dauer: 0.8, oben: true, spuren: { kn: [[0, 0], [0.25, 16], [0.5, 0], [0.75, 12], [1, 0]] } },
  kopfschuetteln: { dauer: 1.0, oben: true, mund: 'traurig', spuren: { kd: [[0, 0], [0.2, -28], [0.45, 28], [0.7, -22], [1, 0]] } },
  schulterzucken: { dauer: 1.1, oben: true, mund: 'strich', spuren: { aLh: [[0, 7], [0.35, 34], [0.7, 34], [1, 7]], aRh: [[0, 7], [0.35, 34], [0.7, 34], [1, 7]], aLb: [[0, 6], [0.35, 70], [0.7, 70], [1, 6]], aRb: [[0, 6], [0.35, 70], [0.7, 70], [1, 6]], hy: [[0, 0], [0.35, 3], [0.7, 3], [1, 0]], ks: [[0, 0], [0.35, 8], [0.7, 8], [1, 0]] } },
  buecken: { dauer: 1.2, oben: true, spuren: { rv: [[0, 0], [0.4, 52], [0.6, 52], [1, 0]], aRv: [[0, 0], [0.4, 60], [0.6, 60], [1, 0]], kn: [[0, 0], [0.4, 14], [1, 0]] } },
  druecken: { dauer: 0.6, oben: true, spuren: { aRv: [[0, 20], [0.4, 74], [0.6, 74], [1, 20]], aRb: [[0, 60], [0.4, 26], [0.6, 26], [1, 60]] } },
  erschrecken: { dauer: 0.7, oben: true, augen: 'gross', mund: 'o', spuren: { aLh: [[0, 7], [0.2, 60], [1, 7]], aRh: [[0, 7], [0.2, 60], [1, 7]], luft: [[0, 0], [0.2, 9, 'raus'], [0.5, 0, 'rein'], [1, 0]], rv: [[0, 0], [0.2, -8], [1, 0]] } },
  huepfen: { dauer: 0.5, oben: true, augen: 'froh', mund: 'offen', spuren: { luft: [[0, 0], [0.45, 16, 'raus'], [1, 0, 'rein']], aLh: [[0, 7], [0.45, 50], [1, 7]], aRh: [[0, 7], [0.45, 50], [1, 7]] } },
  gaehnen: { dauer: 2.2, oben: true, augen: 'zu', mund: 'offen', spuren: { aRv: [[0, 20], [0.3, 70], [0.7, 70], [1, 20]], aRb: [[0, 40], [0.3, 128], [0.7, 128], [1, 40]], kn: [[0, 0], [0.3, -12], [0.7, -12], [1, 0]] } }
};
