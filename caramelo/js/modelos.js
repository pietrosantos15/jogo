/* Modelos 3D montados por código. Cada peça: [forma, cor, [larg, alt, prof], [x, y, z], [giros], raio] 
   formas: c caixa, r caixa arredondada, l cilindro, e esfera, o cone. A frente dos bichos é -z. */
const T = THREE, CURVA = { value: new T.Vector2(0, .0011) };
const matMundo = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
matMundo.onBeforeCompile = s => {
  s.uniforms.curva = CURVA;
  s.vertexShader = 'uniform vec2 curva;\n' + s.vertexShader.replace('#include <project_vertex>', T.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', 'float zz = mvPosition.z * mvPosition.z; mvPosition.y -= zz * curva.y; mvPosition.x += zz * curva.x; gl_Position = projectionMatrix * mvPosition;'));
};
const matLonge = new T.MeshLambertMaterial({ vertexColors: true, fog: false });
function redonda(w, h, d, r) {
  const g = new T.BoxGeometry(w, h, d, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal, a = new T.Vector3(), b = new T.Vector3(), L = [w, h, d].map(v => v / 2 - Math.min(r, v / 2 - .001));
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); b.set(Math.max(-L[0], Math.min(L[0], a.x)), Math.max(-L[1], Math.min(L[1], a.y)), Math.max(-L[2], Math.min(L[2], a.z))); const q = a.clone().sub(b); if (q.lengthSq() < 1e-9) continue; q.normalize(); n.setXYZ(i, q.x, q.y, q.z); p.setXYZ(i, b.x + q.x * r, b.y + q.y * r, b.z + q.z * r); }
  return g;
}
function geo(lista) {
  const P = [], N = [], C = [], m = new T.Matrix4(), cor = new T.Color();
  for (const [f, c, t, pos = [0, 0, 0], gira = [0, 0, 0], r = .12] of lista) {
    let g = f === 'r' ? redonda(...t, r) : f === 'c' ? new T.BoxGeometry(...t) : f === 'l' ? new T.CylinderGeometry(.5, .5, 1, 12).scale(...t) : f === 'o' ? new T.ConeGeometry(.5, 1, 10).scale(...t) : new T.SphereGeometry(.5, 12, 9).scale(...t);
    g = g.toNonIndexed(); m.compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...gira)), new T.Vector3(1, 1, 1)); g.applyMatrix4(m); cor.set(c);
    const a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(b[i]); } for (let i = 0; i < a.length; i += 3) C.push(cor.r, cor.g, cor.b);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
const malha = (lista, mat = matMundo) => { const m = new T.Mesh(geo(lista), mat); m.frustumCulled = false; return m; };
const sombra = (w, d, x = 0, z = 0) => ['l', '#565a68', [w, .012, d], [x, .025, z]], sombraC = (w, d, z = 0) => ['c', '#565a68', [w, .012, d], [.25, .025, z]];

/* ---------- cachorros ---------- */
const CAES = [
  { id: 'caramelo', nome: 'Caramelo', preco: 0, pelo: '#e09236', claro: '#f7cf8d', escuro: '#a8601f', lenco: '#e5402f' },
  { id: 'pipoca', nome: 'Pipoca', preco: 150, pelo: '#fbf3e4', claro: '#ffffff', escuro: '#8a5533', lenco: '#1677b8', mancha: '#8a5533' },
  { id: 'cafe', nome: 'Café', preco: 350, pelo: '#6b4028', claro: '#c08a58', escuro: '#432414', lenco: '#ffc83d' },
  { id: 'fumaca', nome: 'Fumaça', preco: 700, pelo: '#7d8798', claro: '#e8edf2', escuro: '#474f60', lenco: '#d94f9b', mancha: '#474f60' },
];
function fazCao(k) {
  const g = new T.Group(), corpo = new T.Group(); g.add(corpo);
  const tronco = [['r', k.pelo, [.72, .68, 1.35], [0, .82, .05], [0, 0, 0], .3], ['r', k.claro, [.5, .3, 1.05], [0, .6, -.02], [0, 0, 0], .14], ['e', k.pelo, [.78, .74, .7], [0, .84, .5]], ['r', k.lenco, [.66, .2, .34], [0, .98, -.56], [.5, 0, 0], .08], ['o', k.lenco, [.42, .4, .12], [0, .78, -.74], [Math.PI + .2, 0, 0]]];
  if (k.mancha) tronco.push(['e', k.mancha, [.5, .3, .55], [.14, 1.08, .3]], ['e', k.mancha, [.3, .4, .4], [-.3, .9, -.15]]);
  corpo.add(malha(tronco));
  const cab = malha([['r', k.pelo, [.72, .66, .64], [0, 0, 0], [0, 0, 0], .28], ['r', k.claro, [.42, .32, .44], [0, -.12, -.42], [0, 0, 0], .14], ['e', '#2a1712', [.17, .13, .13], [0, -.02, -.64]], ['c', '#f07f8d', [.15, .03, .24], [.05, -.29, -.52], [.35, 0, 0]],
    ['e', '#ffffff', [.2, .24, .1], [-.19, .1, -.3]], ['e', '#ffffff', [.2, .24, .1], [.19, .1, -.3]], ['e', '#2a1712', [.12, .16, .08], [-.18, .1, -.35]], ['e', '#2a1712', [.12, .16, .08], [.18, .1, -.35]], ['c', k.escuro, [.17, .045, .05], [-.19, .27, -.31], [0, 0, .25]], ['c', k.escuro, [.17, .045, .05], [.19, .27, -.31], [0, 0, -.25]]]);
  cab.position.set(0, 1.28, -.78); corpo.add(cab);
  const orelhas = [-1, 1].map(s => { const o = malha([['r', k.escuro, [.13, .44, .28], [s * .04, -.18, 0], [0, 0, s * .15], .06]]); o.position.set(s * .36, .27, .04); cab.add(o); return o; });
  const pernas = [[-.23, -.42], [.23, -.42], [-.23, .5], [.23, .5]].map(([x, z]) => { const p = malha([['r', k.pelo, [.21, .52, .24], [0, -.2, 0], [0, 0, 0], .09], ['r', k.claro, [.23, .15, .32], [0, -.45, -.05], [0, 0, 0], .07]]); p.position.set(x, .54, z); corpo.add(p); return p; });
  const rabo = malha([['r', k.pelo, [.15, .56, .16], [0, .23, 0], [0, 0, 0], .07], ['e', k.claro, [.19, .24, .19], [0, .5, 0]]]); rabo.position.set(0, 1.05, .74); corpo.add(rabo);
  const gomos = Array.from({ length: 6 }, () => { const m = malha([['r', '#b8362a', [.19, .19, .42], [0, 0, 0], [0, 0, 0], .09], ['e', '#e8806a', [.07, .05, .2], [.03, .08, 0]], ['l', '#f4dcc0', [.05, .1, .05], [0, 0, .24], [1.57, 0, 0]]]); corpo.add(m); return m; });
  const skate = malha([['r', '#e5402f', [.8, .1, 2.1], [0, .22, 0], [0, 0, 0], .05], ['c', '#ffc83d', [.3, .02, 1.8], [0, .28, 0]], ...[[-.3, -.7], [.3, -.7], [-.3, .7], [.3, .7]].map(([x, z]) => ['l', '#fff6e3', [.2, .12, .2], [x, .1, z], [0, 0, 1.57]])]); skate.visible = false; g.add(skate);
  const pipa = new T.Group(), pano = malha([['c', '#e5402f', [1.5, 1.5, .05], [0, 0, 0], [0, 0, .785]], ['c', '#ffc83d', [.74, .74, .07], [0, .53, 0], [0, 0, .785]], ['c', '#1677b8', [.74, .74, .07], [0, -.53, 0], [0, 0, .785]], ['c', '#6b4028', [.05, 2.1, .1]], ['c', '#6b4028', [2.1, .05, .1]], ['c', '#fff6e3', [.3, .12, .03], [0, -1.35, 0], [0, 0, .4]], ['c', '#e5402f', [.3, .12, .03], [.1, -1.65, 0], [0, 0, -.4]], ['c', '#ffc83d', [.3, .12, .03], [0, -1.95, 0], [0, 0, .4]]]); pano.position.set(0, 3.3, -.8); pano.rotation.x = -.5; pipa.add(pano, malha([['c', '#fff6e3', [.03, 2.2, .03], [0, 2.2, -.4], [-.3, 0, 0]]])); pipa.visible = false; g.add(pipa);
  const chao = malha([sombra(1, 1.9)]); g.add(chao);
  return { g, corpo, cab, orelhas, pernas, rabo, gomos, skate, pipa, pano, chao };
}
/** Pose do cachorro no instante t. */
function moveCao(c, t, o) {
  const r = o.ritmo, s = Math.sin(t * r), ar = o.ar;
  c.pernas.forEach((p, i) => { p.rotation.x = o.skate ? (i < 2 ? .25 : -.25) : ar ? (i < 2 ? 1.15 : -1.05) : (i < 2 ? 1 : -1) * Math.sin(t * r + (i % 2) * .5) * .95; });
  c.corpo.position.y = o.skate ? .28 : ar ? .05 : Math.abs(s) * .1; c.corpo.rotation.set(ar ? .12 : s * .08, 0, -o.lado * .22); c.corpo.scale.setScalar(1);
  if (o.rola > 0) { c.corpo.scale.set(.95, .62, .7); c.corpo.position.y = .02; c.corpo.rotation.x = -.05; c.cab.position.y = 1.02; for (const p of c.pernas) p.rotation.x = p.position.z < 0 ? 1.4 : -1.4; } else c.cab.position.y = 1.28;
  c.cab.rotation.set(-s * .08, Math.sin(t * 2.1) * .1, 0); c.orelhas.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * (.35 + Math.abs(s) * .5); }); c.rabo.rotation.set(.7, 0, Math.sin(t * 17) * .55);
  c.gomos.forEach((m, i) => { const k = i * .37; m.position.set(.42 + Math.sin(t * 7 - i * .7) * .05 * i, 1.13 - k * .1 + Math.sin(t * r - i * .8) * .05 * i, -1 + k); m.rotation.set(Math.cos(t * r - i * .8) * .16, Math.cos(t * 7 - i * .7) * .16, 0); });
}
/* ---------- Dona Neide ---------- */
function fazNeide() {
  const g = new T.Group(), pele = '#c98a5e';
  g.add(malha([['r', '#d94f9b', [1.05, 1.25, .8], [0, 1.35, 0], [0, 0, 0], .32], ['r', '#fff6e3', [.78, 1, .14], [0, 1.18, -.38], [0, 0, 0], .06], ['r', '#d94f9b', [1.15, .5, .92], [0, .78, 0], [0, 0, 0], .18], ...[[-.3, 1.55], [.25, 1.7], [.36, 1.1], [-.36, 1.05], [0, 1.3], [-.1, 1.75]].map(([x, y]) => ['e', '#ffd96b', [.15, .15, .06], [x, y, .39]]), sombra(1.2, 1.2)]));
  const cab = malha([['e', pele, [.74, .8, .72], [0, 0, 0]], ['e', '#d9dbe2', [.84, .62, .8], [0, .18, .08]], ['e', '#d9dbe2', [.42, .4, .4], [0, .52, .18]], ['l', '#e5402f', [.12, .5, .12], [0, .5, .2], [0, 0, 1.3]], ['e', '#ffffff', [.17, .2, .08], [-.16, .02, -.33]], ['e', '#ffffff', [.17, .2, .08], [.16, .02, -.33]], ['e', '#2a1712', [.09, .11, .06], [-.15, .01, -.37]], ['e', '#2a1712', [.09, .11, .06], [.15, .01, -.37]], ['c', '#8a8d99', [.22, .06, .06], [-.17, .17, -.35], [0, 0, -.4]], ['c', '#8a8d99', [.22, .06, .06], [.17, .17, -.35], [0, 0, .4]], ['e', '#7d2a20', [.26, .18, .08], [0, -.2, -.32]]]); cab.position.set(0, 2.3, 0); g.add(cab);
  const membro = (l, x, y) => { const m = malha(l); m.position.set(x, y, 0); g.add(m); return m; };
  const pe = [-1, 1].map(s => membro([['l', pele, [.26, .6, .26], [0, -.28, 0]], ['r', '#1677b8', [.3, .12, .5], [0, -.6, -.08], [0, 0, 0], .05]], s * .27, .66));
  const b1 = membro([['l', pele, [.22, .75, .22], [0, .32, 0]], ['r', '#ffc83d', [.3, .72, .1], [0, .98, 0], [0, 0, 0], .05], ['c', '#e5402f', [.05, .3, .12], [-.06, 1.08, -.04], [0, 0, -.4]], ['c', '#e5402f', [.05, .3, .12], [.06, 1.08, -.04], [0, 0, .4]]], .58, 1.72), b2 = membro([['l', pele, [.22, .72, .22], [0, -.3, 0]]], -.58, 1.74);
  return { g, cab, pe, b1, b2 };
}
function moveNeide(n, t) { const s = Math.sin(t * 12); n.pe[0].rotation.x = s; n.pe[1].rotation.x = -s; n.g.children[0].position.y = Math.abs(s) * .08; n.cab.position.y = 2.3 + Math.abs(s) * .08; n.b1.rotation.set(-.3 + Math.sin(t * 9) * .5, 0, -.25); n.b2.rotation.x = -s; }

/* ---------- obstáculos (o ponto zero é o começo; crescem para -z) ---------- */
const rodas = (x, zs, r = .8) => zs.flatMap(z => [-x, x].flatMap(k => [['l', '#2b2b36', [r, .3, r], [k, r / 2, z], [0, 0, 1.57]], ['l', '#dfe3ea', [r * .5, .32, r * .5], [k, r / 2, z], [0, 0, 1.57]]]));
function kombi(cor) {
  return [sombraC(2.3, 5, -2.4), ['r', '#fff6e3', [2.05, 1.15, 4.7], [0, 1.75, -2.4], [0, 0, 0], .35], ['r', cor, [2.12, 1.1, 4.8], [0, .92, -2.4], [0, 0, 0], .25], ['c', '#5fb7d8', [1.6, .55, .08], [0, 1.78, -.04]], ['c', '#fff6e3', [.08, .6, .1], [0, 1.78, -.02]], ['l', '#ffe9a0', [.34, .1, .34], [-.68, .98, 0], [1.57, 0, 0]], ['l', '#ffe9a0', [.34, .1, .34], [.68, .98, 0], [1.57, 0, 0]], ['o', '#fff6e3', [1, .7, .1], [0, 1.12, .02], [3.14, 0, 0]], ['r', '#dfe3ea', [2.2, .2, .2], [0, .48, .03], [0, 0, 0], .08],
    ...[-.95, -2.1, -3.25, -4.2].flatMap(z => [-1.04, 1.04].map(x => ['c', '#5fb7d8', [.05, .5, .85], [x, 1.8, z]])), ...rodas(.95, [-1, -3.8]), ['c', '#8a5533', [1.7, .08, 3.4], [0, 2.36, -2.5]]];
}
function onibus(cor, faixa) {
  const l = [sombraC(2.5, 12, -6), ['r', cor, [2.25, 2.7, 12], [0, 1.65, -6], [0, 0, 0], .22], ['c', faixa, [2.29, .4, 11.7], [0, 1.15, -6]], ['c', '#dfe3ea', [1.9, .06, 11.3], [0, 3.01, -6]], ['c', '#2f5d78', [1.9, 1.05, .08], [0, 2.02, .01]], ['c', '#ffd96b', [1.3, .28, .1], [0, 2.75, .01]], ['c', '#3a1d12', [.9, .1, .12], [0, 2.75, .02]], ['r', '#dfe3ea', [2.3, .28, .2], [0, .52, .03], [0, 0, 0], .08], ['l', '#ffe9a0', [.36, .1, .36], [-.8, .92, .02], [1.57, 0, 0]], ['l', '#ffe9a0', [.36, .1, .36], [.8, .92, .02], [1.57, 0, 0]], ...rodas(1, [-2, -9.6], .95)];
  for (let i = 0; i < 7; i++) for (const x of [-1.12, 1.12]) l.push(['c', '#4e90ae', [.05, .8, 1.25], [x, 2.05, -1.3 - i * 1.56]]);
  l.push(['r', '#fff6e3', [1.1, .22, 1.6], [0, 3.05, -3.5], [0, 0, 0], .08], ['r', '#fff6e3', [1.1, .22, 1.6], [0, 3.05, -8.5], [0, 0, 0], .08]); return l;
}
const roupa = (x, c, w, h) => ['r', c, [w, h, .07], [x, 2.35 - h / 2, 0], [0, 0, 0], .03];
const MODELOS = {
  kombi1: kombi('#1677b8'), kombi2: kombi('#e5402f'), kombi3: kombi('#3a9a5b'), onibus1: onibus('#ffb52e', '#e5402f'), onibus2: onibus('#eef2f5', '#1677b8'), onibus3: onibus('#d94f9b', '#fff6e3'),
  rampa: [sombraC(2.3, 5, -2.5), ['c', '#b9793f', [2.05, .16, 5.85], [0, 1.45, -2.5], [Math.atan2(3, 5), 0, 0]], ...[0, 1, 2, 3, 4].map(i => ['c', '#fff6e3', [1.7, .06, .22], [0, .48 + i * .54, -.7 - i * .9], [Math.atan2(3, 5), 0, 0]]), ['c', '#8a5533', [1.9, 1.4, .2], [0, .75, -2.9]], ['c', '#8a5533', [1.9, 2.6, .2], [0, 1.35, -4.8]]],
  caixotes: [sombraC(2.1, 1.1), ['c', '#c98a4b', [1, .55, .8], [-.52, .28, 0]], ['c', '#c98a4b', [1, .55, .8], [.52, .28, 0]], ['c', '#8a5533', [1.02, .07, .84], [-.52, .4, 0]], ['c', '#8a5533', [1.02, .07, .84], [.52, .4, 0]], ...[[-.8, 0], [-.5, .15], [-.25, -.1], [-.6, -.2]].map(([x, z]) => ['e', '#ff8a2b', [.34, .34, .34], [x, .64, z]]), ...[[.25, 0], [.55, .15], [.8, -.1], [.5, -.2]].map(([x, z]) => ['e', '#e5402f', [.34, .34, .34], [x, .64, z]])],
  cavalete: [sombraC(2.1, .7), ['c', '#fff6e3', [2.1, .42, .12], [0, .74, 0]], ...[-.8, -.27, .27, .8].map(x => ['c', '#e5402f', [.26, .44, .14], [x, .74, 0], [0, 0, 0]]), ...[-.85, .85].flatMap(x => [['c', '#ffb52e', [.12, .95, .12], [x, .46, .2], [.35, 0, 0]], ['c', '#ffb52e', [.12, .95, .12], [x, .46, -.2], [-.35, 0, 0]]]), ['e', '#ffb52e', [.24, .24, .24], [.85, 1.04, 0]]],
  varal: [sombraC(2.3, .5), ['l', '#8a5533', [.15, 2.75, .15], [-1.12, 1.37, 0]], ['l', '#8a5533', [.15, 2.75, .15], [1.12, 1.37, 0]], ['c', '#fff6e3', [2.3, .05, .05], [0, 2.38, 0]], roupa(-.72, '#1677b8', .55, 1.05), roupa(-.08, '#fff6e3', .62, 1.2), roupa(.62, '#ffb52e', .6, 1), ['c', '#e5402f', [.62, .16, .09], [-.08, 1.75, 0]], roupa(-1.0, '#1677b8', .2, .4), roupa(-.42, '#1677b8', .2, .4)],
  osso: [['l', '#fffaf0', [.17, .62, .17], [0, 0, 0], [0, 0, .7]], ...[[-.27, .16], [-.14, .3], [.27, -.16], [.14, -.3]].map(([x, y]) => ['e', '#fffaf0', [.28, .28, .24], [x, y, 0]])],
  ima: [['l', '#ffc83d', [1.1, .06, 1.1], [0, 0, -.12], [1.57, 0, 0]], ['r', '#e5402f', [.24, .62, .24], [-.26, .06, 0], [0, 0, 0], .05], ['r', '#e5402f', [.24, .62, .24], [.26, .06, 0], [0, 0, 0], .05], ['r', '#e5402f', [.76, .26, .24], [0, -.24, 0], [0, 0, 0], .1], ['c', '#eef2f5', [.25, .18, .26], [-.26, .36, 0]], ['c', '#eef2f5', [.25, .18, .26], [.26, .36, 0]]],
  skate: [['l', '#ffc83d', [1.1, .06, 1.1], [0, 0, -.14], [1.57, 0, 0]], ['r', '#1677b8', [1, .14, .3], [0, .05, .05], [0, 0, .5], .06], ['l', '#fff6e3', [.2, .2, .2], [-.22, -.2, .05], [1.57, 0, 0]], ['l', '#fff6e3', [.2, .2, .2], [.32, .08, .05], [1.57, 0, 0]]],
  pipa: [['l', '#ffc83d', [1.1, .06, 1.1], [0, 0, -.12], [1.57, 0, 0]], ['c', '#e5402f', [.55, .55, .1], [0, .08, 0], [0, 0, .785]], ['c', '#1677b8', [.27, .27, .12], [0, -.11, 0], [0, 0, .785]], ['c', '#fff6e3', [.2, .07, .08], [.04, -.4, .02], [0, 0, .5]]],
  dobro: [['l', '#ffc83d', [1.1, .06, 1.1], [0, 0, -.12], [1.57, 0, 0]], ['c', '#3a9a5b', [.42, .12, .14], [-.22, 0, 0], [0, 0, .785]], ['c', '#3a9a5b', [.42, .12, .14], [-.22, 0, 0], [0, 0, -.785]], ...[[.24, .24, .32, 0], [.36, .13, .1, 1], [.24, 0, .32, 0], [.12, -.13, .1, 1], [.24, -.25, .32, 0]].map(([x, y, w, v]) => ['c', '#3a9a5b', v ? [.1, .3, .14] : [w, .1, .14], [x, y, 0]])],
};
/* ---------- cenário (lado esquerdo; o direito é girado) ---------- */
function casa(cor, cor2, h, tipo) {
  const F = 3.02, l = [['c', cor, [6, h, 8.6], [0, h / 2, 0]], ['c', '#fff6e3', [6.3, .3, 8.9], [0, h, 0]], ['c', cor2, [6.04, 1, 8.64], [0, .5, 0]]], jan = (y, z) => [['c', '#fff6e3', [.14, 1.6, 1.7], [F, y, z]], ['c', '#3f7f9d', [.16, 1.25, 1.35], [F + .02, y, z]], ['c', '#fff6e3', [.18, 1.3, .1], [F + .03, y, z]], ['c', cor2, [.12, 1.6, .7], [F + .02, y, z - 1.2]], ['c', cor2, [.12, 1.6, .7], [F + .02, y, z + 1.2]]];
  l.push(['c', '#8a5533', [.14, 2.7, 1.5], [F, 1.35, 2.6]], ['e', '#ffc83d', [.16, .16, .16], [F + .1, 1.35, 2.1]]);
  if (tipo === 'venda') { l.push(['c', '#3a1d12', [.12, 2.2, 3.8], [F, 1.5, -1.6]], ['c', '#c98a4b', [.8, .9, 3.8], [F + .3, .45, -1.6]]); for (let i = 0; i < 7; i++) l.push(['c', i % 2 ? '#fff6e3' : '#e5402f', [1.7, .1, .62], [F + .7, 2.95, -3.46 + i * .62], [0, 0, -.35]]); for (let i = 0; i < 9; i++) l.push(['e', ['#ff8a2b', '#3a9a5b', '#ffc83d'][i % 3], [.4, .4, .4], [F + .35, 1.05, -3.2 + i * .4]]); } else l.push(...jan(1.9, -1.5));
  if (h > 5.5) { l.push(...jan(4.9, -2), ...jan(4.9, 2)); l.push(['c', '#fff6e3', [.9, .14, 3.8], [F + .4, 3.75, 2]]); for (let i = 0; i < 8; i++) l.push(['c', '#3a1d12', [.07, .85, .07], [F + .8, 4.2, .25 + i * .5]]); l.push(['c', '#3a1d12', [.1, .1, 3.8], [F + .8, 4.62, 2]]); }
  if (tipo === 'telhado') l.push(['c', '#c4552f', [4.4, .25, 9.3], [1.5, h + .85, 0], [0, 0, -.42]], ['c', '#a8432a', [4.4, .25, 9.3], [-2.1, h + .85, 0], [0, 0, .42]]); else l.push(['l', '#1677b8', [1.9, 1.3, 1.9], [-.4, h + .8, -2]], ['l', '#0f5c94', [2, .2, 2], [-.4, h + 1.5, -2]], ['c', '#5a5f6e', [.07, 2, .07], [1.6, h + 1, 2.4]], ['c', '#5a5f6e', [.05, .05, 1.2], [1.6, h + 1.8, 2.4]]);
  return l;
}
const CENARIO = {
  casa1: casa('#ff7a59', '#c4472f', 7.2), casa2: casa('#ffc94d', '#1677b8', 4.2, 'telhado'), casa3: casa('#59b9c6', '#fff6e3', 7.2, 'venda'), casa4: casa('#f58fb4', '#8c3f7a', 4.2, 'telhado'), casa5: casa('#8cc96b', '#3a7d4b', 7.2), casa6: casa('#b79ae0', '#5b3f94', 4.6, 'venda'),
  ipe: [['l', '#7a4a2c', [.45, 3.4, .45], [0, 1.7, 0]], ['e', '#ffcf33', [3.2, 2.5, 3.2], [0, 4.3, 0]], ['e', '#ffdf66', [2.2, 1.7, 2.2], [.6, 5.1, .4]], ['e', '#f0b51f', [2, 1.6, 2], [-.9, 3.9, -.6]], ['l', '#f0cf6a', [2.6, .02, 2.6], [0, .2, 0]]],
  poste: [['l', '#a8a39a', [.3, 9.6, .3], [0, 4.8, 0]], ['c', '#8a5533', [1.8, .16, .16], [0, 9, 0]], ['l', '#8b929f', [.7, 1, .7], [-.4, 7.7, 0]], ['c', '#5a5f6e', [2, .09, .09], [1, 6.7, 0]], ['r', '#ffe9a0', [.7, .16, .3], [2, 6.62, 0], [0, 0, 0], .06], ...[-.7, 0, .7].map(x => ['c', '#3a3a46', [.05, .05, 30], [x, 9.12, -15]])],
  bandeiras: [['c', '#fff6e3', [15, .05, .05], [0, 9.2, 0]], ...Array.from({ length: 17 }, (_, i) => ['o', ['#e5402f', '#ffc83d', '#1677b8', '#3a9a5b', '#d94f9b'][i % 5], [.72, .85, .05], [-6.9 + i * .86, 8.78, 0], [Math.PI, 0, 0]])],
};
