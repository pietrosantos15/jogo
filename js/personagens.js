/* Elenco e desenho dos personagens. Para mudar roupa ou cabelo, mexa em ELENCO. */
const ELENCO = {
  matheus: { nome: 'Matheus', pele: '#f3c49b', cabelo: '#2b2230', corte: 'franja', roupa: '#3d3a4c', camisa: '#f4f1ea', calca: '#5b78b8', tenis: '#f2543d', tom: 210, fundo: '#ffc62e' },
  julia: { nome: 'Júlia', pele: '#f0bd94', cabelo: '#33222e', corte: 'longo', roupa: '#ffc62e', camisa: '#ffffff', calca: '#3c5590', tenis: '#ffffff', tom: 350, fundo: '#f2836f' },
  laura: { nome: 'Laura', pele: '#c98a5e', cabelo: '#5a2f1f', corte: 'cacheado', roupa: '#f2543d', camisa: '#ffe9c4', calca: '#3a3a5e', tenis: '#ffc62e', tom: 400, fundo: '#7fd3e6' },
  maria: { nome: 'Maria', pele: '#f7d0ae', cabelo: '#b8692e', corte: 'coques', roupa: '#8c5cc4', camisa: '#ffffff', calca: '#51699c', tenis: '#f28ab0', tom: 450, fundo: '#ffd98a' },
  pietro: { nome: 'Pietro', pele: '#eab78c', cabelo: '#6b4027', corte: 'topete', roupa: '#1d95a3', camisa: '#ffc62e', calca: '#4a4f63', tenis: '#ffffff', tom: 180, fundo: '#ffa98f' },
};

// Tons de sombra e luz de cada personagem entram na paleta.
for (const p of Object.values(ELENCO)) {
  p.peleS = mistura(p.pele, '#a8324a', .28); p.cabeloL = mistura(p.cabelo, '#ffd9c0', .3); p.roupaS = mistura(p.roupa, TINTA, .32); p.bochecha = mistura(p.pele, '#f2543d', .42);
  for (const k in p) if (/^#\w{6}$/.test(p[k])) PALETA.add(p[k]);
}

function forma(c, cor, traco, borda = 3) {
  c.beginPath(); traco();
  if (cor) { c.fillStyle = cor; c.fill(); }
  if (borda) { c.strokeStyle = TINTA; c.lineWidth = Math.max(PX, borda); c.lineJoin = 'round'; c.stroke(); }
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
  const p = ELENCO[o.id], t = Math.floor((o.t || 0) * 12) / 12, dir = o.dir || 1, pose = o.pose || 'parado', rosto = o.rosto || 'feliz';
  const corre = pose === 'correndo', anda = pose === 'andando' || corre, ri = pose === 'rindo', galinha = pose === 'galinha';
  const ritmo = t * (corre ? 13 : 8), s = Math.sin(ritmo);
  let baixa = pose === 'agachado' ? 17 : ri ? 5 + Math.abs(Math.sin(t * 14)) * 5 : galinha ? 5 + Math.abs(Math.sin(t * 9)) * 6 : anda ? Math.abs(s) * 3 : Math.sin(t * 2.4) * 1.2 + 1.5;
  const inclina = corre ? 0.16 : ri ? 0.13 + Math.sin(t * 14) * 0.05 : galinha ? Math.sin(t * 9) * 0.07 : 0;
  c.save(); c.translate(grade(o.x), grade(o.y));
  if (!o.semSombra) { c.fillStyle = 'rgb(43 27 61/.3)'; c.beginPath(); c.ellipse(0, 7 + (o.alto || 0), 34, 7, 0, 0, 7); c.fill(); }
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
  c.fillStyle = p.roupaS; c.fillRect(-19.5, q - 38, 6, 38);
  forma(c, p.camisa, () => { c.moveTo(-5, q - 47); c.lineTo(15, q - 47); c.lineTo(11, q + 3); c.lineTo(-1, q + 3); c.closePath(); }, 2);
  if (o.id === 'matheus') { c.strokeStyle = '#a9b3c4'; c.lineWidth = 3; c.beginPath(); c.arc(5, q - 44, 9, 0.2, 2.9); c.stroke(); }
  braco(frente);
  if (pose === 'come' && !o.semLanche) coxinha(c, frente[2][0] + 3, frente[2][1] - 9);
  // a cabeça não gira: fica encaixada na grade para o rosto sair nítido
  const T = c.getTransform(), topo = q - 78, hx = T.c * topo + T.e, hy = T.d * topo + T.f;
  c.setTransform(dir, 0, 0, 1, grade(hx), grade(hy));
  cabeca(c, p, rosto, t, o.falando);
  c.restore();
}

function coxinha(c, x, y) {
  forma(c, '#e08a2c', () => { c.moveTo(x, y - 15); c.quadraticCurveTo(x + 3, y - 5, x + 11, y + 2); c.quadraticCurveTo(x + 12, y + 13, x, y + 13); c.quadraticCurveTo(x - 12, y + 13, x - 11, y + 2); c.quadraticCurveTo(x - 3, y - 5, x, y - 15); }, 2.5);
}

function cabeca(c, p, rosto, t, falando) {
  const cb = p.cabelo, corte = p.corte;
  if (corte === 'coques') { bola(c, cb, -24, -30, 15); bola(c, cb, 21, -33, 15); }
  if (corte === 'cacheado') for (const [x, y, r] of [[-31, 15, 14], [-37, -3, 15], [-30, -21, 16], [-12, -34, 16], [10, -34, 15], [27, -23, 13]]) bola(c, cb, x, y, r);
  if (corte === 'longo') bola(c, cb, -3, -4, 39, 36);
  bola(c, p.peleS, 0, 0, 34, 31);
  bola(c, p.pele, 3, -4, 30, 27, 0);
  bola(c, p.pele, -18, 8, 6, 8);
  // cabelo da frente
  if (corte === 'franja') forma(c, cb, () => { c.moveTo(-21, 12); c.quadraticCurveTo(-42, 0, -34, -20); c.quadraticCurveTo(-22, -46, 8, -40); c.quadraticCurveTo(38, -36, 37, -6); c.lineTo(31, -14); c.lineTo(24, -7); c.lineTo(18, -16); c.lineTo(9, -7); c.lineTo(3, -16); c.lineTo(-9, -6); c.quadraticCurveTo(-13, 2, -21, 12); });
  if (corte === 'longo') forma(c, cb, () => { c.moveTo(-23, 27); c.quadraticCurveTo(-46, 4, -37, -18); c.quadraticCurveTo(-22, -45, 8, -40); c.quadraticCurveTo(37, -34, 37, -4); c.quadraticCurveTo(24, -12, 14, -25); c.quadraticCurveTo(4, -9, -10, -8); c.quadraticCurveTo(-13, 12, -23, 27); });
  if (corte === 'coques') forma(c, cb, () => { c.moveTo(-19, 6); c.quadraticCurveTo(-40, 4, -36, -14); c.quadraticCurveTo(-24, -41, 4, -38); c.quadraticCurveTo(34, -35, 36, -8); c.quadraticCurveTo(14, -12, 2, -25); c.quadraticCurveTo(-6, -9, -19, 6); });
  if (corte === 'topete') forma(c, cb, () => { c.moveTo(-19, 8); c.quadraticCurveTo(-39, 6, -35, -14); c.quadraticCurveTo(-35, -32, -16, -36); c.quadraticCurveTo(-6, -54, 12, -46); c.quadraticCurveTo(26, -52, 35, -36); c.quadraticCurveTo(41, -24, 34, -13); c.quadraticCurveTo(16, -12, 4, -20); c.quadraticCurveTo(-8, -14, -13, -4); c.closePath(); });
  if (corte === 'cacheado') { const k = [[-21, -15, 11], [-8, -25, 12], [8, -27, 11], [23, -21, 9]]; for (const [x, y, r] of k) bola(c, cb, x, y, r); for (const [x, y, r] of k) bola(c, cb, x, y, r - 1, r - 1, 0); }
  // luz no cabelo
  const P = (cor, ...r) => px(c, cor, ...r), L = p.cabeloL;
  if (corte === 'cacheado') { P(L, -11, -8, 2); P(L, -5, -13, 3); P(L, 2, -13, 2); P(L, -13, -3, 1, 2); P(L, 7, -10, 2); }
  else { P(L, -7, -10, 5); P(L, -9, -9, 3); P(L, -10, -8, 2); P(L, 0, -11, 2); if (corte === 'coques') { P(L, -10, -13, 2); P(L, 5, -14, 2); } if (corte === 'topete') P(L, 3, -14, 4); }
  if (corte === 'longo') { P(L, -11, 1, 1, 4); P('#f2543d', -9, -5, 3, 2); }

  // rosto, pixel por pixel (x cresce para onde a pessoa olha)
  const T = TINTA, W = '#ffffff';
  P(p.bochecha, -2, 4, 3); P(p.bochecha, 9, 4, 2);
  const pisca = t % 3.7 > 3.5;
  for (const x of [1, 7]) {
    if (rosto === 'rindo') { P(T, x - 1, 1); P(T, x, 0, 2); P(T, x + 2, 1); }
    else if (rosto === 'surpreso') { P(T, x - 1, -3, 4, 6); P(W, x - 1, -2, 3, 4); P(T, x + 1, -1, 1, 2); }
    else if (pisca) P(T, x, 1, 2);
    else { P(T, x, -1, 2, 4); P(W, x + 1, -1); }
  }
  if (rosto === 'sapeca') { P(T, 0, -4, 2); P(T, 2, -3, 2); P(T, 6, -3, 2); P(T, 8, -4, 2); }
  if (rosto === 'nervoso') { P(T, 0, -3, 2); P(T, 2, -4); P(T, 7, -4); P(T, 8, -3, 2); P('#4fbde0', -4, -2, 2, 3); P(W, -4, -2); }
  if (rosto === 'rindo') { P(T, 1, 3, 8); P(T, 1, 4, 1, 3); P(T, 8, 4, 1, 3); P(T, 2, 7, 6); P('#8d1f2c', 2, 4, 6, 3); P(W, 2, 4, 6); P('#ff8b83', 3, 6, 4); }
  else if (rosto === 'surpreso' || (falando && Math.floor(t * 8) % 2)) { P(T, 3, 4, 4, 4); P('#8d1f2c', 4, 5, 2, 2); }
  else if (rosto === 'nervoso') { P(T, 2, 5); P(T, 3, 4, 2); P(T, 5, 5, 2); P(T, 7, 4); }
  else if (rosto === 'sapeca') { P(T, 3, 5, 4); P(T, 7, 4); P(T, 8, 3); }
  else { P(T, 2, 4); P(T, 3, 5, 4); P(T, 7, 4); }
}
