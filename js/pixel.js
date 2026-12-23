/* Pixel art: tudo é desenhado numa grade onde 1 pixel = 3 unidades do mundo, com paleta fechada.
   Cor usada em cenário novo deve entrar em PALETA; senão vira a cor mais próxima da lista. */
const PX = 3, TINTA = '#2b1b3d';
const PALETA = new Set(`#2b1b3d #fff8e6 #ffffff #1f8fc4 #2ba6d4 #4fbde0 #7fd3e6 #a3e3e8 #c4f0ec #74c6c0 #5fb0b0
#ffbe3d #eda52c #f2543d #d3412c #a82f1e #c93c28 #7d1f12 #c9d3d6 #9aa8b0 #1d95a3 #147583 #ffc62e #ffd86b #2d7f9d
#e9b98a #d39d6c #d9a573 #b9855a #f3cd97 #dcae72 #c39660 #efe2cf #c5b59d #d6c6ac #fbe6bd #2aa3b3 #c98a4b #ff9bb4
#ff9d7d #e97c5e #2f8f4e #57b562 #1f6b43 #8a5232 #6a3c26 #ffb02e #36b5d8 #dff6fb #8c5cc4 #a97fdb #d99a55 #e08a2c #ffb85c
#8d1f2c #ff8b83 #57d36a #8b7d99 #8df09a #8fe3f2 #f2836f #ffd98a #ffa98f #a9b3c4`.split(/\s+/));

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mistura = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

const Pixel = (() => {
  const grande = document.createElement('canvas'), g = grande.getContext('2d', { willReadFrequently: true });
  const mini = document.createElement('canvas'), m = mini.getContext('2d', { willReadFrequently: true });
  let cores, tabela;
  const LE = 5, corDe = new Uint32Array(32768);
  function perto(k) {
    const r = (k >> 10) * 8 + 4, v = (k >> 5 & 31) * 8 + 4, b = (k & 31) * 8 + 4; let melhor = 1e9, c = cores[0];
    for (const q of cores) { const d = 3 * (q[0] - r) ** 2 + 4 * (q[1] - v) ** 2 + 2 * (q[2] - b) ** 2; if (d < melhor) { melhor = d; c = q; } }
    return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
  }
  /** Desenha com fn(ctx) e entrega em `destino` já reduzido: larg × alt em pixels do jogo. */
  function pinta(destino, larg, alt, fn) {
    if (!cores) { cores = [...PALETA].map(h => rgb(h)); tabela = new Uint8Array(32768); }
    const w = larg * PX, h = alt * PX;
    if (grande.width !== w || grande.height !== h) { grande.width = w; grande.height = h; }
    if (mini.width !== larg || mini.height !== alt) { mini.width = larg; mini.height = alt; }
    if (destino.width !== larg || destino.height !== alt) { destino.width = larg; destino.height = alt; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.save(); fn(g); g.restore();
    m.imageSmoothingEnabled = false; m.drawImage(grande, 0, 0, larg, alt);
    const img = m.getImageData(0, 0, larg, alt), d = new Uint32Array(img.data.buffer);
    for (let i = 0; i < d.length; i++) {
      const p = d[i], k = (p & 255) >> 3 << 10 | (p >> 8 & 255) >> 3 << LE | (p >> 16 & 255) >> 3;
      if (!tabela[k]) { tabela[k] = 1; corDe[k] = perto(k); }
      d[i] = corDe[k];
    }
    destino.getContext('2d').putImageData(img, 0, 0);
  }
  return { pinta };
})();

const grade = v => Math.round(v / PX) * PX;
/** Retângulo em pixels do jogo. */
const px = (c, cor, x, y, w = 1, h = 1) => { c.fillStyle = cor; c.fillRect(x * PX, y * PX, w * PX, h * PX); };
/** Texto com contorno, centrado em x, em letra de 8 pixels (vezes `n`). */
function letreiro(c, txt, x, y, cor, n = 1, contorno = true) {
  const t = 8 * PX * n; c.font = `400 ${t}px "Press Start 2P",monospace`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  x = grade(x - c.measureText(txt).width / 2); y = grade(y);
  if (contorno) { c.fillStyle = TINTA; for (let a = -1; a < 2; a++) for (let b = -1; b < 3; b++) c.fillText(txt, x + a * PX, y + b * PX); }
  c.fillStyle = cor; c.fillText(txt, x, y);
}
const tramas = {};
/** Xadrez de pixels, para passar de uma cor a outra. */
function trama(c, cor) {
  if (!tramas[cor]) { const q = document.createElement('canvas'); q.width = q.height = PX * 2; const x = q.getContext('2d'); px(x, cor, 0, 0); px(x, cor, 1, 1); tramas[cor] = c.createPattern(q, 'repeat'); }
  return tramas[cor];
}
