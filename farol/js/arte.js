/* Desenho em pixel art numa tela pequena, ampliada em múltiplos inteiros, e a iluminação da noite. */
const $ = id => document.getElementById(id);
const Tela = { el: $('tela'), w: 320, h: 200, k: 3, dpr: 1 };
const ctx = Tela.el.getContext('2d', { willReadFrequently: true });
function ajusta() {
  const d = Math.min(devicePixelRatio || 1, 3), W = innerWidth * d, H = innerHeight * d;
  const k = Math.max(1, Math.round(Math.min(W, H) / 205));
  Object.assign(Tela, { w: Math.ceil(W / k), h: Math.ceil(H / k), k, dpr: d });
  Tela.el.width = Tela.w; Tela.el.height = Tela.h; Tela.el.style.width = Tela.w * k / d + 'px'; Tela.el.style.height = Tela.h * k / d + 'px';
}
addEventListener('resize', ajusta); ajusta();

const cam = { x: 0, y: 0 };
const R = (cor, x, y, w = 1, h = 1) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const disco = (cor, x, y, r, ry = r) => { ctx.fillStyle = cor; x = Math.round(x); y = Math.round(y); for (let j = -Math.floor(ry); j <= ry; j++) { const l = Math.round(r * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry + ry * .6)))); if (l) ctx.fillRect(x - l, y + j, l * 2, 1); } };
const acaso = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
const COR = { k: '#101530', w: '#f3e9cf', W: '#ffffff', r: '#d8423f', R: '#962c3f', m: '#9a5b36', M: '#6b3a2a', n: '#c98a52', y: '#ffd75e', o: '#ef8a3c', g: '#8f97b0', G: '#5a6180', p: '#e9b48a', b: '#2f6f9f', t: '#3aa38c', v: '#4b2f63', V: '#2c1c45', e: '#4f8a4a', E: '#2f5f43', a: '#b9c4d6' };
const feitos = new Map();
/** Desenha um mapa de letras; (x, y) é o meio da base. */
function sprite(mapa, x, y, vira = false) {
  let c = feitos.get(mapa);
  if (!c) {
    c = [0, 1].map(v => { const q = document.createElement('canvas'), l = mapa.trim().split('\n').map(s => s.trim()); q.width = Math.max(...l.map(s => s.length)); q.height = l.length; const g = q.getContext('2d'); l.forEach((s, j) => [...s].forEach((ch, i) => { if (COR[ch]) { g.fillStyle = COR[ch]; g.fillRect(v ? q.width - 1 - i : i, j, 1, 1); } })); return q; });
    feitos.set(mapa, c);
  }
  const q = c[vira ? 1 : 0]; ctx.drawImage(q, Math.round(x - q.width / 2), Math.round(y - q.height));
}
const S = {
  barco: `
.........k..........
.........kk.........
.........kwk........
.........kwwk.......
...kkk...kwwwk......
..kyyyk..kwwwwk.....
.kyyyyyk.krrrrrk....
..kppkp..kwwwwwwk...
..kpppk..kwwwwwwwk..
.kkbbkk..krrrrrrrrk.
.kbbbbkk.kkkkkkkkkk.
kkkbbkkkkkkkkkkkkkkk
knnnnnnnnnnnnnnnnnnk
.kmmmmmmmmmmmmmmmmk.
.kMmmmmmmmmmmmmmMk..
..kMMMMMMMMMMMMMk...
...kkkkkkkkkkkkk....`,
  tabua: `
..kkkkkkkk..
.knnnnnnnnk.
kmmnnnmmmmmk
.kMMMMMMMMk.
..kkkkkkkk..`,
  barril: `
.kkkkkk.
koooooyk
kkkkkkkk
koooookk
kooookkk
kkkkkkkk
kRoooork
.kkkkkk.`,
  garrafa: `
....kk
...knk
.kkkk.
ktwtk.
ktwtk.
.kkk..`,
  destroco: `
......................k.......
.............k.......kMk......
............kMk.....kMk.......
............kMk....kMk........
.......kkkkkkMkkkkkMkk........
...kkkkmmmmmkMkmmmkMkmkkkk....
..kmmmmMMMMMMMMMMMMMMmmmmkk...
..kMMkkMMkkMMMkkMMMkkMMMmmmk..
...kMMMMMMMMMMMMMMMMMMMMMMk...
....kkkkkkkkkkkkkkkkkkkkkk....`,
  pedra: `
.....kkkkk....
...kkaagggk...
..kaagggggGk..
.kaggggggGGGk.
.kgggggGGGGGk.
kgggGGGGGGGGGk
kkkkkkkkkkkkkk`,
  casa: `
......kkkkkkkkkk......
....kkrrrrrrrrrrkk....
...krrrrrrrrrrrrrrk...
..kRRrrrrrrrrrrrrRRk..
.kRRRRRRRRRRRRRRRRRRk.
kkkkkkkkkkkkkkkkkkkkkk
..kwwwwwwwwwwwwwwwwk..
..kwwkkkkwwwkkkkkwwk..
..kwwkyykwwwkmmmkwwk..
..kwwkkkkwwwkmmmkwwk..
..kwwkyykwwwkmmykwwk..
..kaakkkkaaakmmmkaak..
..kaaaaaaaaakmmmkaak..
..kkkkkkkkkkkkkkkkkk..`,
  cao: `
.kk......kk
knk.....knnk
.knk...knnkkk
.knnkkknnnnkk
.knnnnnnnnkk.
.knnnnnnwwk..
.kmmnnnmmk...
.kmkkkkkmk...
.kk.....kk...`,
  arvore: `
....kkkkkk....
..kkeeeeeekk..
.keeeeeeeeeek.
keeeeEeeeeeeEk
keeEeeeeeeEeEk
kEeeeeeEeeeEEk
.kEEeeeeeEEEk.
..kkEEEEEEkk..
....kkMMkk....
.....kMMk.....
.....kMMk.....
....kkkkkk....`,
  sombra: `
k...........k
kk.kkkkkkk.kk
.kkvvvvvvvkk.
.kvvvvvvvvvk.
kvvvvvvvvvvvk
kvVwVwVwVwVvk
.kVVVVVVVVVk.
k.kkkkkkkkk.k
.k.k.k.k.k.k.`,
  casco: `
......kkkkkk......
....kkggaaggkk....
...kgGggaagGggk...
..kggGGggggGGggk..
.kgGggGGggGGggGgk.
.kGGgggGGGGgggGGk.
kGgGGggGGGGggGGgGk
kkkkkkkkkkkkkkkkkk
.kVvvvvvvvvvvvvVk.
..kVVVkkkkkkVVVk..
..kkk........kkk..`,
};
const peixinho = (x, y, v) => { R('#7fc7d9', x, y, 4, 2); R('#7fc7d9', x + (v ? 5 : -2), y - 1, 1, 4); };

/* Ilha: calculada uma vez */
const RX = 47, RY = 33, borda = a => 1 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 7);
const ilha = (() => {
  const q = document.createElement('canvas'); q.width = 130; q.height = 100; const g = q.getContext('2d');
  for (let y = 0; y < 100; y++) for (let x = 0; x < 130; x++) {
    const dx = x - 65, dy = y - 50, a = Math.atan2(dy / RY, dx / RX), d = Math.hypot(dx / RX, dy / RY) / borda(a), xad = (x + y) % 2; let c;
    if (d < .66 || (d < .72 && xad)) c = acaso(x * 7 + y * 131) > .93 ? '#6fa653' : acaso(x * 3 + y * 57) > .94 ? '#35694a' : '#4f8a4a';
    else if (d < .93 || (d < .98 && xad)) c = acaso(x * 5 + y * 91) > .94 ? '#c99c62' : '#e8c98c';
    else if (d < 1) c = '#c99c62'; else if (d < 1.05) c = '#a86f4a'; else if (d < 1.17 || (d < 1.24 && xad)) c = '#4fa7b5'; else continue;
    g.fillStyle = c; g.fillRect(x, y, 1, 1);
  }
  return q;
})();
function mar(t) {
  R('#23698a', 0, 0, Tela.w, Tela.h);
  const P = 26, x0 = Math.floor((cam.x - Tela.w / 2) / P) - 1, y0 = Math.floor((cam.y - Tela.h / 2) / P) - 1;
  for (let j = y0; j < y0 + Tela.h / P + 3; j++) for (let i = x0; i < x0 + Tela.w / P + 3; i++) {
    const s = acaso(i * 57 + j * 131), f = Math.floor(t * 2.5 + s * 9) % 9, x = X(i * P + s * 17), y = Y(j * P + acaso(i * 7 + j * 3) * 17);
    if (s > .6) disco('#1f5f80', x, y, 13, 4);
    if (f < 5) { const l = [3, 6, 9, 6, 3][f]; R('#57a3b8', x - l / 2, y, l, 1); if (f === 2) R('#c4e6e3', x - 2, y - 1, 4, 1); }
  }
}
const X = x => Math.round(x - cam.x + Tela.w / 2), Y = y => Math.round(y - cam.y + Tela.h / 2);
function desenhaIlha(t, e) {
  const x = X(0), y = Y(0), f = Math.sin(t * 1.6) * 1.5;
  for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, b = borda(a) * 1.13; if ((i + Math.floor(t * 3)) % 7) R('#d9f1e8', x + Math.cos(a) * (RX * b + f), y + Math.sin(a) * (RY * b + f), 3, 1); }
  ctx.drawImage(ilha, x - 65, y - 50);
  // píer
  for (let i = 0; i < 5; i++) { R('#101530', x + 38 + i * 6, y + 9, 6, 10); R(i % 2 ? '#9a5b36' : '#c98a52', x + 38 + i * 6, y + 10, 5, 7); } R('#6b3a2a', x + 65, y + 6, 3, 14); R('#ffd75e', x + 65, y + 4, 3, 3);
  sprite(S.arvore, x - 34, y + 3); sprite(S.casa, x + 25, y + 4); sprite(S.arvore, x - 24, y + 17); sprite(S.pedra, x + 14, y + 27);
}
function desenhaFarol(t, vida, aceso) {
  const x = X(0), y = Y(8);
  disco('#35694a', x + 2, y, 17, 5); disco('#101530', x, y - 1, 15, 5); disco('#8f97b0', x, y - 2, 14, 4);
  for (let j = 0; j < 40; j++) {
    const l = Math.round(10 - j * .1), vermelho = Math.floor(j / 8) % 2 === 1, yy = y - 4 - j;
    R('#101530', x - l - 1, yy, l * 2 + 2); R(vermelho ? '#d8423f' : '#f3e9cf', x - l, yy, l * 2); R(vermelho ? '#962c3f' : '#b9b3bd', x + Math.round(l * .35), yy, l - Math.round(l * .35)); if (!vermelho) R('#ffffff', x - l + 1, yy, 2);
  }
  R('#101530', x - 3, y - 13, 7, 10); R('#6b3a2a', x - 2, y - 12, 5, 9); R('#ffd75e', x + 1, y - 8);
  R('#101530', x - 2, y - 30, 5, 6); R('#ffd75e', x - 1, y - 29, 3, 4);
  R('#101530', x - 12, y - 47, 25, 4); R('#8f97b0', x - 11, y - 46, 23, 1);
  for (let i = -11; i < 13; i += 4) R('#101530', x + i, y - 51, 1, 4); R('#101530', x - 12, y - 52, 25);
  R('#101530', x - 7, y - 60, 15, 13); R(aceso ? '#fff6c8' : '#6d6f86', x - 6, y - 59, 13, 12); R(aceso ? '#ffd75e' : '#5a6180', x - 6, y - 50, 13, 3); R('#101530', x - 3, y - 60, 1, 13); R('#101530', x + 3, y - 60, 1, 13);
  for (let j = 0; j < 7; j++) { R('#101530', x - 9 + j, y - 61 - j, 19 - j * 2); if (j < 6) R(j < 3 ? '#962c3f' : '#d8423f', x - 8 + j, y - 61 - j, 17 - j * 2); } R('#101530', x, y - 72, 1, 5);
  // rachaduras
  if (vida < 4) { R('#101530', x - 6, y - 25, 1, 6); R('#101530', x - 5, y - 20, 3); R('#101530', x - 3, y - 19, 1, 4); }
  if (vida < 3) { R('#101530', x + 4, y - 38, 1, 5); R('#101530', x + 2, y - 34, 3); R('#101530', x + 5, y - 18, 1, 8); }
  if (vida < 2) { R('#101530', x - 8, y - 40, 4, 3); R('#101530', x + 6, y - 24, 3, 4); }
}
const LAMPADA = { x: 0, y: -46 };
function texto(txt, x, y, cor) {
  ctx.font = '8px "Press Start 2P",monospace'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; const l = ctx.measureText(txt).width;
  x = Math.round(Math.max(3, Math.min(Tela.w - l - 3, x - l / 2))); y = Math.round(y); ctx.fillStyle = COR.k; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) ctx.fillText(txt, x + a, y + b); ctx.fillStyle = cor; ctx.fillText(txt, x, y);
}

/* Luz: cada pixel recebe um de 7 níveis, com pontilhado entre eles. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5), NIV = 6;
const lut = [0, 1, 2].map(() => new Uint8ClampedArray((NIV + 1) * 256));
/** escuro 0..1; facho {ang, meia, alc, forca} ou null; luzes [{x,y,r}] em coordenadas do mundo. */
function ilumina(escuro, facho, luzes) {
  if (escuro <= 0) return;
  const noite = [.17, .2, .4], tarde = [1.08, .72, .62], cheio = [1.12, 1.04, .84], soma = facho ? [62, 44, 0] : [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const base = escuro < .5 ? 1 + (tarde[c] - 1) * escuro * 2 : tarde[c] + (noite[c] - tarde[c]) * (escuro * 2 - 1);
    for (let n = 0; n <= NIV; n++) { const l = n / NIV, m = base + (Math.max(base, cheio[c]) - base) * l; for (let v = 0; v < 256; v++) lut[c][n * 256 + v] = v * m + soma[c] * l * escuro; }
  }
  const w = Tela.w, h = Tela.h, img = ctx.getImageData(0, 0, w, h), d = img.data, lx = X(LAMPADA.x), ly = Y(LAMPADA.y);
  const cs = facho ? Math.cos(facho.ang) : 0, sn = facho ? Math.sin(facho.ang) : 0, tg = facho ? Math.tan(facho.meia) : 1, L = luzes.map(q => [X(q.x), Y(q.y), q.r]);
  for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) {
    let l = 0;
    if (facho) { const dx = x - lx, dy = y - ly, fr = dx * cs + dy * sn; if (fr > 0 && fr < facho.alc) { const lado = Math.abs(dy * cs - dx * sn) / (fr * tg + 2); if (lado < 1) l = facho.forca * Math.min(1, (1 - lado) * 2.4) * Math.min(1, (1 - fr / facho.alc) * 3 + .1); } }
    for (const q of L) { const dx = x - q[0], dy = (y - q[1]) * 1.2, r2 = dx * dx + dy * dy; if (r2 < q[2] * q[2]) l = Math.max(l, 1 - Math.sqrt(r2) / q[2]); }
    const n = l <= 0 ? 0 : Math.max(0, Math.min(NIV, Math.round(l * NIV + BAYER[(y & 3) * 4 + (x & 3)] * .9))) * 256;
    d[p] = lut[0][n + d[p]]; d[p + 1] = lut[1][n + d[p + 1]]; d[p + 2] = lut[2][n + d[p + 2]];
  }
  ctx.putImageData(img, 0, 0);
}
