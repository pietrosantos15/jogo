/* Elenco e desenho dos personagens. Para mudar roupa ou cabelo, mexa em ELENCO. */
const TINTA = '#2b1b3d';
const ELENCO = {
  matheus: { nome: 'Matheus', pele: '#f3c49b', cabelo: '#2b2230', corte: 'franja', roupa: '#3d3a4c', camisa: '#f4f1ea', calca: '#5b78b8', tenis: '#f2543d', tom: 210, fundo: '#ffc62e' },
  julia: { nome: 'Júlia', pele: '#f0bd94', cabelo: '#33222e', corte: 'longo', roupa: '#ffc62e', camisa: '#fff', calca: '#3c5590', tenis: '#fff', tom: 350, fundo: '#f2836f' },
  laura: { nome: 'Laura', pele: '#c98a5e', cabelo: '#5a2f1f', corte: 'cacheado', roupa: '#f2543d', camisa: '#ffe9c4', calca: '#3a3a5e', tenis: '#ffc62e', tom: 400, fundo: '#7fd3e6' },
  maria: { nome: 'Maria', pele: '#f7d0ae', cabelo: '#b8692e', corte: 'coques', roupa: '#8c5cc4', camisa: '#fff', calca: '#51699c', tenis: '#f28ab0', tom: 450, fundo: '#ffd98a' },
  pietro: { nome: 'Pietro', pele: '#eab78c', cabelo: '#6b4027', corte: 'topete', roupa: '#1d95a3', camisa: '#ffc62e', calca: '#4a4f63', tenis: '#fff', tom: 180, fundo: '#ffa98f' },
};

function forma(c, cor, traco, borda = 3) {
  c.beginPath(); traco();
  if (cor) { c.fillStyle = cor; c.fill(); }
  if (borda) { c.strokeStyle = TINTA; c.lineWidth = borda; c.lineJoin = 'round'; c.stroke(); }
}
const bola = (c, cor, x, y, rx, ry = rx, borda = 3) => forma(c, cor, () => c.ellipse(x, y, rx, ry, 0, 0, 7), borda);
function membro(c, pts, cor, w) {
  c.lineCap = c.lineJoin = 'round';
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = TINTA; c.lineWidth = w + 6; c.stroke();
  c.strokeStyle = cor; c.lineWidth = w; c.stroke();
}
function perna(c, qx, qy, px, py, cor, tenis) {
  const dx = px - qx, dy = py - qy, d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, 19 * 19 - d * d / 4));
  membro(c, [[qx, qy], [qx + dx / 2 + dy / d * h, qy + dy / 2 - dx / d * h], [px, py]], cor, 13);
  forma(c, tenis, () => c.roundRect(px - 9, py - 3, 24, 12, 6));
}

/** o: {id, x, y, dir, pose, rosto, t, tam, falando} — y é o chão. */
function boneco(c, o) {
  const p = ELENCO[o.id], t = o.t || 0, dir = o.dir || 1, pose = o.pose || 'parado', rosto = o.rosto || 'feliz';
  const corre = pose === 'correndo', anda = pose === 'andando' || corre, ri = pose === 'rindo', galinha = pose === 'galinha';
  const ritmo = t * (corre ? 13 : 8), s = Math.sin(ritmo);
  let baixa = pose === 'agachado' ? 17 : ri ? 5 + Math.abs(Math.sin(t * 14)) * 5 : galinha ? 5 + Math.abs(Math.sin(t * 9)) * 6 : anda ? Math.abs(s) * 3 : Math.sin(t * 2.4) * 1.2 + 1.5;
  const inclina = corre ? 0.16 : ri ? 0.13 + Math.sin(t * 14) * 0.05 : galinha ? Math.sin(t * 9) * 0.07 : 0;
  c.save(); c.translate(o.x, o.y);
  if (!o.semSombra) { c.fillStyle = 'rgb(43 27 61/.22)'; c.beginPath(); c.ellipse(0, 7 + (o.alto || 0), 34, 7, 0, 0, 7); c.fill(); }
  c.scale(dir * (o.tam || 1), o.tam || 1);
  const q = -38 + baixa;
  const passo = corre ? 22 : 13;
  const pes = pose === 'pulo' ? [[14, -14], [-14, -6]] : anda ? [[s * passo, -Math.max(0, Math.cos(ritmo)) * 11], [-s * passo, -Math.max(0, -Math.cos(ritmo)) * 11]] : [[9, 0], [-10, 0]];
  c.translate(0, q); c.rotate(inclina); c.translate(0, -q);
  if (p.corte === 'longo') forma(c, p.cabelo, () => { c.moveTo(-34, q - 82); c.quadraticCurveTo(-46, q - 20, -34, q - 4); c.lineTo(20, q - 10); c.lineTo(28, q - 80); });
  // braços: [ombro, cotovelo, mão]
  const o1 = [15, q - 38], o2 = [-15, q - 38], v = Math.sin(t * 18) * 9;
  const ang = (o, a, b) => [o, [o[0] + Math.sin(a) * 17, o[1] + Math.cos(a) * 17], [o[0] + Math.sin(a) * 17 + Math.sin(b) * 16, o[1] + Math.cos(a) * 17 + Math.cos(b) * 16]];
  let frente, tras;
  if (galinha) { frente = [o1, [40, q - 42 + v], [17, q - 24]]; tras = [o2, [-40, q - 42 + v], [-17, q - 24]]; }
  else if (ri) { frente = [o1, [33, q - 22], [6, q - 16]]; tras = [o2, [-33, q - 22], [-6, q - 13]]; }
  else if (pose === 'rebate') { frente = ang(o1, 2.3, 2.9); tras = ang(o2, -1.3, -0.4); }
  else if (pose === 'aponta') { frente = ang(o1, 1.6, 1.7); tras = ang(o2, -0.3, -0.1); }
  else if (pose === 'pulo' || pose === 'bracos') { frente = ang(o1, 2.2, 2.7); tras = ang(o2, -2.2, -2.7); }
  else if (pose === 'come') { frente = ang(o1, 0.7, 2.4); tras = ang(o2, -0.2, 0); }
  else if (anda) { frente = ang(o1, -s, -s + (corre ? 1.3 : 0.4)); tras = ang(o2, s, s + (corre ? 1.3 : 0.4)); }
  else if (pose === 'agachado') { frente = ang(o1, 0.5, 1.5); tras = ang(o2, 0.1, 0.9); }
  else { frente = ang(o1, 0.2, 0.3); tras = ang(o2, -0.25, -0.05); }
  const braco = b => { bola(c, p.pele, ...b[2], 7); membro(c, b, p.roupa, 11); bola(c, p.pele, ...b[2], 6.5, 6.5, 0); };
  braco(tras);
  perna(c, -8, q, ...pes[1], p.calca, p.tenis); perna(c, 8, q, ...pes[0], p.calca, p.tenis);
  // tronco
  forma(c, p.roupa, () => c.roundRect(-21, q - 48, 42, 52, 13));
  forma(c, p.camisa, () => { c.moveTo(-5, q - 47); c.lineTo(15, q - 47); c.lineTo(11, q + 3); c.lineTo(-1, q + 3); c.closePath(); }, 2);
  if (o.id === 'matheus') { c.strokeStyle = '#a9b3c4'; c.lineWidth = 2.5; c.beginPath(); c.arc(5, q - 44, 9, 0.2, 2.9); c.stroke(); }
  braco(frente);
  if (pose === 'come' && !o.semLanche) coxinha(c, frente[2][0] + 3, frente[2][1] - 9);
  cabeca(c, p, q - 78, rosto, t, o.falando);
  c.restore();
}

function coxinha(c, x, y) {
  forma(c, '#e08a2c', () => { c.moveTo(x, y - 15); c.quadraticCurveTo(x + 3, y - 5, x + 11, y + 2); c.quadraticCurveTo(x + 12, y + 13, x, y + 13); c.quadraticCurveTo(x - 12, y + 13, x - 11, y + 2); c.quadraticCurveTo(x - 3, y - 5, x, y - 15); }, 2.5);
}

function cabeca(c, p, y, rosto, t, falando) {
  c.save(); c.translate(0, y);
  const cb = p.cabelo;
  if (p.corte === 'coques') { bola(c, cb, -24, -29, 14); bola(c, cb, 19, -32, 14); }
  if (p.corte === 'cacheado') for (const [x, yy, r] of [[-31, 14, 13], [-36, -3, 14], [-30, -20, 15], [-13, -33, 15], [9, -34, 14], [26, -23, 12], [27, 16, 9]]) bola(c, cb, x, yy, r);
  if (p.corte === 'longo') bola(c, cb, -3, -4, 38, 35);
  bola(c, p.pele, 0, 0, 34, 31);
  bola(c, p.pele, -17, 7, 6, 8, 2.5);
  // bochecha
  c.fillStyle = 'rgb(242 84 61/.3)'; c.beginPath(); c.ellipse(27, 11, 6, 4, 0, 0, 7); c.ellipse(-3, 12, 6, 4, 0, 0, 7); c.fill();
  // cabelo da frente
  if (p.corte === 'franja') forma(c, cb, () => { c.moveTo(-20, 12); c.quadraticCurveTo(-42, 0, -34, -20); c.quadraticCurveTo(-22, -46, 8, -40); c.quadraticCurveTo(38, -36, 36, -6); c.lineTo(29, -13); c.lineTo(24, -4); c.lineTo(16, -14); c.lineTo(8, -5); c.lineTo(1, -14); c.lineTo(-9, -5); c.quadraticCurveTo(-13, 2, -20, 12); });
  if (p.corte === 'longo') forma(c, cb, () => { c.moveTo(-22, 26); c.quadraticCurveTo(-44, 4, -36, -18); c.quadraticCurveTo(-22, -44, 8, -39); c.quadraticCurveTo(36, -34, 36, -4); c.quadraticCurveTo(24, -10, 14, -24); c.quadraticCurveTo(4, -8, -10, -7); c.quadraticCurveTo(-13, 12, -22, 26); });
  if (p.corte === 'coques') { forma(c, cb, () => { c.moveTo(-18, 6); c.quadraticCurveTo(-40, 4, -35, -14); c.quadraticCurveTo(-24, -40, 4, -37); c.quadraticCurveTo(34, -34, 35, -6); c.quadraticCurveTo(14, -10, 2, -24); c.quadraticCurveTo(-6, -8, -18, 6); }); }
  if (p.corte === 'topete') forma(c, cb, () => { c.moveTo(-18, 8); c.quadraticCurveTo(-38, 6, -34, -14); c.quadraticCurveTo(-34, -32, -16, -36); c.quadraticCurveTo(-6, -54, 12, -46); c.quadraticCurveTo(26, -52, 34, -36); c.quadraticCurveTo(40, -24, 33, -11); c.quadraticCurveTo(16, -10, 4, -19); c.quadraticCurveTo(-8, -14, -12, -4); c.closePath(); });
  if (p.corte === 'cacheado') { for (const [x, yy, r] of [[-21, -13, 11], [-9, -23, 12], [7, -26, 11], [22, -20, 9]]) bola(c, cb, x, yy, r); for (const [x, yy, r] of [[-22, -14, 10], [-9, -24, 11], [7, -27, 10]]) bola(c, cb, x, yy, r, r, 0); }
  // brilho do cabelo
  c.strokeStyle = 'rgb(255 255 255/.28)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(-2, -4, 28, 3.7, 4.4); c.stroke();
  // rosto
  c.strokeStyle = c.fillStyle = TINTA; c.lineWidth = 3.2;
  const pisca = t % 3.7 > 3.56, L = [4, 23];
  for (const x of L) {
    c.beginPath();
    if (rosto === 'rindo') { c.moveTo(x - 6, 3); c.quadraticCurveTo(x, -6, x + 6, 3); c.stroke(); }
    else if (pisca) { c.moveTo(x - 5, 1); c.lineTo(x + 5, 1); c.stroke(); }
    else {
      const g = rosto === 'surpreso' ? 1.35 : 1;
      if (g > 1) { c.ellipse(x, 0, 8, 10, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.stroke(); c.fillStyle = TINTA; c.lineWidth = 3.2; c.beginPath(); c.arc(x + 1, 1, 3.4, 0, 7); c.fill(); }
      else { c.ellipse(x, 1, 4.4, 6.4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 1.5, -1.5, 1.7, 0, 7); c.fill(); c.fillStyle = TINTA; }
    }
  }
  c.beginPath();
  if (rosto === 'sapeca') { c.moveTo(-3, -10); c.lineTo(9, -7); c.moveTo(18, -7); c.lineTo(29, -12); c.stroke(); }
  if (rosto === 'nervoso') { c.moveTo(-3, -8); c.lineTo(8, -12); c.moveTo(19, -12); c.lineTo(29, -8); c.stroke(); c.fillStyle = '#7fd3f0'; c.beginPath(); c.ellipse(-11, -2, 3.5, 6, 0, 0, 7); c.fill(); }
  const abre = falando && Math.sin(t * 22) > 0;
  c.beginPath();
  if (rosto === 'rindo') { c.moveTo(3, 10); c.lineTo(25, 10); c.quadraticCurveTo(24, 26, 14, 26); c.quadraticCurveTo(4, 26, 3, 10); c.fillStyle = '#8d1f2c'; c.fill(); c.stroke(); c.fillStyle = '#ff8b83'; c.beginPath(); c.ellipse(14, 22, 6, 3, 0, 0, 7); c.fill(); }
  else if (abre || rosto === 'surpreso') { c.ellipse(14, 16, rosto === 'surpreso' ? 5 : 6, rosto === 'surpreso' ? 7 : 5, 0, 0, 7); c.fillStyle = '#8d1f2c'; c.fill(); c.lineWidth = 2.5; c.stroke(); }
  else if (rosto === 'nervoso') { c.moveTo(6, 16); c.quadraticCurveTo(10, 11, 14, 16); c.quadraticCurveTo(18, 20, 22, 15); c.stroke(); }
  else if (rosto === 'sapeca') { c.moveTo(7, 15); c.quadraticCurveTo(18, 20, 25, 9); c.stroke(); }
  else { c.moveTo(5, 12); c.quadraticCurveTo(14, 22, 23, 12); c.stroke(); }
  c.restore();
}
