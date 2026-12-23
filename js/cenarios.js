/* Cenários. Todos usam: parede termina em y=350, personagens pisam em y≈395.
   v = {x0, x1, y0, y1}: parte do mundo visível. */
const caixa = (c, cor, x, y, w, h, r = 0, borda = 3) => forma(c, cor, () => c.roundRect(grade(x) + 1.5, grade(y) + 1.5, grade(w), grade(h), r), borda);
const vezes = (v, passo, fn) => { for (let i = Math.floor(v.x0 / passo) - 1; i * passo < v.x1 + passo; i++) fn(i * passo, i); };
const sorte = i => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s); };

function ceu(c, v, t) {
  const faixas = ['#1f8fc4', '#2ba6d4', '#4fbde0', '#7fd3e6', '#a3e3e8', '#c4f0ec'], y0 = grade(v.y0), alt = grade((330 - y0) / faixas.length);
  faixas.forEach((cor, i) => {
    const y = y0 + i * alt; c.fillStyle = cor; c.fillRect(v.x0, y, v.x1 - v.x0, 360 - y);
    if (i) { c.fillStyle = trama(c, cor); c.fillRect(v.x0, y - 12, v.x1 - v.x0, 12); }
  });
  const meio = (v.x0 + v.x1) / 2;
  c.fillStyle = '#ffffff';
  for (const [k, y, e] of [[-330, 60, 1], [60, 24, .8], [380, 82, 1.1], [-120, -150, 1.2], [170, -300, 1]]) {
    const x = grade(meio + k + Math.sin(t * .05 + k) * 26);
    c.beginPath(); c.ellipse(x, y, 58 * e, 17 * e, 0, 0, 7); c.ellipse(x - 16 * e, y - 14 * e, 26 * e, 20 * e, 0, 0, 7); c.ellipse(x + 17 * e, y - 9 * e, 21 * e, 16 * e, 0, 0, 7); c.fill();
  }
  // morro com casinhas
  c.fillStyle = '#74c6c0'; c.beginPath(); c.moveTo(v.x0, 360);
  for (let i = 0; i <= 20; i++) c.lineTo(v.x0 + (v.x1 - v.x0) * i / 20, 190 - Math.sin(i * .5 + v.x0 * .0008) * 38);
  c.lineTo(v.x1, 360); c.fill();
}
function chao(c, v, cor, cor2) {
  c.fillStyle = cor; c.fillRect(v.x0, 350, v.x1 - v.x0, v.y1 - 350);
  c.fillStyle = cor2; c.fillRect(v.x0, 350, v.x1 - v.x0, 9);
  c.fillStyle = TINTA; c.fillRect(v.x0, 348, v.x1 - v.x0, 3);
}
function tufo(c, x, y) { c.save(); c.translate(grade(x), grade(y)); px(c, '#1f6b43', -3, -2, 7, 2); px(c, '#57b562', -3, -4, 1, 3); px(c, '#2f8f4e', -1, -6, 1, 5); px(c, '#57b562', 1, -5, 1, 4); px(c, '#2f8f4e', 3, -4, 1, 3); c.restore(); }
function arbusto(c, x, y = 402, e = 1) {
  c.save(); c.translate(grade(x), grade(y)); c.scale(e, e);
  forma(c, '#2f8f4e', () => { c.moveTo(-66, 0); c.quadraticCurveTo(-82, -34, -52, -46); c.quadraticCurveTo(-44, -82, -10, -74); c.quadraticCurveTo(26, -92, 40, -58); c.quadraticCurveTo(76, -50, 66, 0); c.closePath(); });
  c.fillStyle = trama(c, '#1f6b43'); c.fillRect(-60, -18, 120, 15);
  c.fillStyle = '#57b562'; c.beginPath(); c.ellipse(-26, -54, 20, 11, -.4, 0, 7); c.ellipse(18, -62, 19, 10, .2, 0, 7); c.ellipse(-50, -26, 9, 7, 0, 0, 7); c.fill();
  for (const [a, b] of [[-34, -26], [4, -40], [38, -24], [-6, -12]]) bola(c, '#ff9bb4', a, b, 5, 5, 2);
  c.restore();
}
function arvore(c, x, t) {
  forma(c, '#8a5232', () => { c.moveTo(x - 22, 356); c.quadraticCurveTo(x - 8, 260, x - 20, 150); c.lineTo(x + 20, 150); c.quadraticCurveTo(x + 10, 260, x + 26, 356); c.closePath(); });
  const s = grade(Math.sin(t * .8) * 3);
  forma(c, '#2f8f4e', () => { c.moveTo(x - 100 + s, 170); c.bezierCurveTo(x - 160 + s, 120, x - 118 + s, 50, x - 70 + s, 60); c.bezierCurveTo(x - 60 + s, -10, x + 40 + s, -20, x + 58 + s, 44); c.bezierCurveTo(x + 130 + s, 40, x + 150 + s, 130, x + 92 + s, 168); c.bezierCurveTo(x + 50 + s, 204, x - 50 + s, 204, x - 100 + s, 170); });
  c.fillStyle = '#6a3c26'; c.fillRect(x + 3, 204, 6, 140);
  c.fillStyle = '#1f6b43'; c.beginPath(); c.ellipse(x - 20 + s, 176, 74, 12, 0, 0, 7); c.fill();
  c.fillStyle = '#57b562'; c.beginPath(); c.ellipse(x - 48 + s, 88, 44, 24, -.4, 0, 7); c.ellipse(x + 34 + s, 60, 40, 20, .3, 0, 7); c.fill();
  for (const [a, b] of [[-74, 150], [-20, 168], [50, 158], [90, 120], [0, 112]]) bola(c, '#ffb02e', x + a + s, b, 9, 11, 2.5);
}
function janela(c, x, y, w = 92, h = 74) {
  caixa(c, '#fff8e6', x, y, w, h, 5); caixa(c, '#2d7f9d', x + 8, y + 8, w - 16, h - 16, 2, 2.5);
  c.fillStyle = '#7fd3e6'; c.beginPath(); c.moveTo(x + 20, y + h - 10); c.lineTo(x + 46, y + 10); c.lineTo(x + 62, y + 10); c.lineTo(x + 36, y + h - 10); c.fill();
  c.fillStyle = TINTA; c.fillRect(x + w / 2 - 1.5, y + 8, 3, h - 16); caixa(c, '#fff8e6', x - 6, y + h - 2, w + 12, 9, 3);
}

const Cenarios = {
  fundos(c, v, t) {
    ceu(c, v, t);
    c.fillStyle = '#ffbe3d'; c.fillRect(v.x0, 118, v.x1 - v.x0, 232);
    vezes(v, 58, (x, i) => { if (sorte(i) > .45) { c.fillStyle = '#eda52c'; c.fillRect(grade(x), grade(132 + sorte(i + 20) * 140), 18, 3); c.fillRect(grade(x) + 9, grade(132 + sorte(i + 20) * 140) + 6, 15, 3); } });
    c.fillStyle = '#f2543d'; c.fillRect(v.x0, 286, v.x1 - v.x0, 64);
    c.fillStyle = '#d3412c'; vezes(v, 46, (x, i) => { c.fillRect(x, 306, 30, 3); c.fillRect(x + 22, 328, 30, 3); });
    c.fillStyle = TINTA; c.fillRect(v.x0, 284, v.x1 - v.x0, 3);
    caixa(c, '#fff8e6', v.x0 - 9, 106, v.x1 - v.x0 + 18, 15);
    vezes(v, 330, (x, i) => {
      janela(c, x + 40, 166);
      if (i % 2) { caixa(c, '#1d95a3', x + 190, 192, 76, 158, 5); bola(c, '#ffc62e', x + 252, 276, 5, 5, 2); }
      else { caixa(c, '#c9d3d6', x + 206, 121, 13, 229); caixa(c, '#c9d3d6', x + 200, 210, 25, 8, 2, 2.5); }
    });
    chao(c, v, '#e9b98a', '#d39d6c');
    c.fillStyle = '#d9a573'; vezes(v, 74, (x, i) => { c.beginPath(); c.ellipse(x + sorte(i) * 60, 420 + sorte(i + 9) * 90, 13, 4, 0, 0, 7); c.fill(); });
    vezes(v, 120, (x, i) => tufo(c, x + sorte(i + 3) * 90, 354 + sorte(i + 5) * 6));
    vezes(v, 990, x => arvore(c, x + 860, t));
  },
  corredor(c, v) {
    c.fillStyle = '#fbe6bd'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, 360 - v.y0);
    c.fillStyle = '#2aa3b3'; c.fillRect(v.x0, 236, v.x1 - v.x0, 114);
    c.fillStyle = TINTA; c.fillRect(v.x0, 234, v.x1 - v.x0, 3);
    caixa(c, '#fff8e6', v.x0 - 9, 40, v.x1 - v.x0 + 18, 12, 0, 2.5);
    vezes(v, 620, (x, i) => {
      caixa(c, '#f2543d', x + 30, 138, 100, 212, 5); caixa(c, '#b9ecea', x + 54, 160, 52, 44, 4); bola(c, '#ffc62e', x + 116, 254, 6, 6, 2.5);
      caixa(c, '#fff8e6', x + 44, 100, 72, 28, 5, 2.5); letreiro(c, String(((i % 9) + 9) % 9 + 1), x + 80, 126, TINTA, 1, false);
      caixa(c, '#c98a4b', x + 190, 118, 150, 92, 4);
      for (let k = 0; k < 5; k++) caixa(c, ['#fff8e6', '#ff9bb4', '#ffc62e', '#7fd3e6', '#ffffff'][k], x + 202 + (k % 3) * 44, 128 + (k > 2 ? 40 : 0), 34, 30, 2, 2);
      for (let k = 0; k < 5; k++) { caixa(c, k % 2 ? '#ffc62e' : '#ffd86b', x + 390 + k * 40, 150, 40, 200, 3); c.fillStyle = TINTA; c.fillRect(x + 401 + k * 40, 170, 18, 3); c.fillRect(x + 401 + k * 40, 178, 18, 3); bola(c, '#ffffff', x + 420 + k * 40, 254, 3, 3, 2); }
    });
    chao(c, v, '#efe2cf', '#c5b59d');
    c.strokeStyle = '#d6c6ac'; c.lineWidth = 3; vezes(v, 96, x => { c.beginPath(); c.moveTo(x, 360); c.lineTo(x - 80, v.y1); c.stroke(); });
  },
  patio(c, v, t) {
    ceu(c, v, t);
    const m = grade((v.x0 + v.x1) / 2);
    c.fillStyle = '#ff9d7d'; c.fillRect(v.x0, 150, v.x1 - v.x0, 200);
    c.fillStyle = '#e97c5e'; c.fillRect(v.x0, 300, v.x1 - v.x0, 50);
    caixa(c, '#fff8e6', v.x0 - 9, 138, v.x1 - v.x0 + 18, 15);
    vezes(v, 190, x => janela(c, x + 50, 186));
    caixa(c, '#ffc62e', m - 125, 100, 250, 250, 8);
    forma(c, '#f2543d', () => { c.moveTo(m - 146, 106); c.lineTo(m, 38); c.lineTo(m + 146, 106); c.closePath(); });
    bola(c, '#fff8e6', m, 82, 17); c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(m, 71); c.lineTo(m, 82); c.lineTo(m + 8, 86); c.stroke();
    if (!v.semPlaca) { caixa(c, '#fff8e6', m - 92, 120, 184, 40, 8); letreiro(c, 'ESCOLA', m, 153, TINTA, 1, false); }
    caixa(c, '#1d95a3', m - 62, 190, 124, 160, 5); c.fillStyle = TINTA; c.fillRect(m - 1.5, 190, 3, 160);
    for (const k of [-46, 14]) caixa(c, '#b9ecea', m + k, 208, 32, 56, 4, 2.5);
    chao(c, v, '#f3cd97', '#dcae72');
    arvore(c, m - 350, t); arvore(c, m + 370, t + 2);
  },
};

function amarelinha(c, x, y = 420) {
  c.save(); c.translate(grade(x), grade(y)); c.transform(1, 0, -.5, .42, 0, 0); c.strokeStyle = '#fff8e6'; c.lineWidth = 8;
  [[0, 0], [1, 0], [2, -.5], [2, .5], [3, 0], [4, -.5], [4, .5]].forEach(([a, b]) => { c.strokeRect(a * 54, b * 54, 54, 54); }); c.restore();
}
function peteca(c, x, y, giro = 0) {
  c.save(); c.translate(grade(x), grade(y)); c.rotate(giro);
  for (const [a, cor] of [[-.4, '#36b5d8'], [.4, '#ffc62e'], [0, '#fff8e6']]) { c.save(); c.rotate(a); forma(c, cor, () => { c.moveTo(-3, 0); c.quadraticCurveTo(-11, -20, 0, -34); c.quadraticCurveTo(11, -20, 3, 0); }, 2.5); c.restore(); }
  bola(c, '#f2543d', 0, 4, 11, 9); c.restore();
}
function obstaculo(c, tipo, x, y) {
  c.save(); c.translate(grade(x), grade(y));
  if (tipo === 'mochila') { caixa(c, '#8c5cc4', -20, -44, 40, 46, 13); caixa(c, '#a97fdb', -14, -24, 28, 20, 6, 2.5); c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.arc(0, -44, 8, 3.1, 6.3); c.stroke(); }
  if (tipo === 'balde') { c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(12, -34); c.lineTo(34, -96); c.stroke(); forma(c, '#36b5d8', () => { c.moveTo(-21, -36); c.lineTo(21, -36); c.lineTo(15, 2); c.lineTo(-15, 2); c.closePath(); }); bola(c, '#dff6fb', 0, -36, 21, 6); }
  if (tipo === 'livros') { caixa(c, '#f2543d', -25, -13, 50, 14, 3); caixa(c, '#ffc62e', -20, -27, 44, 14, 3); caixa(c, '#57b562', -23, -40, 42, 13, 3); }
  c.restore();
}
