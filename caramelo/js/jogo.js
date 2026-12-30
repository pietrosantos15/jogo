/* Regras, geração da rua e controles. */
{
const $ = id => document.getElementById(id), PISTA = 2.4, ALT_ONIBUS = 3;
const TEMPO = { ima: 9, skate: 16, pipa: 7, dobro: 12 }, NOME = { ima: 'Ímã de osso', skate: 'Skate protetor', pipa: 'Pipa', dobro: 'Pontos em dobro' };
let salvo = { ossos: 0, recorde: 0, cao: 'caramelo', tem: ['caramelo'], viu: false };
try { Object.assign(salvo, JSON.parse(localStorage.getItem('caramelo-salvo')) || {}); } catch {}
const grava = () => { try { localStorage.setItem('caramelo-salvo', JSON.stringify(salvo)); } catch {} };

// ---------- cena ----------
const rend = new T.WebGLRenderer({ canvas: $('tela'), antialias: true, alpha: true }), cena = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 420);
cena.fog = new T.Fog('#c9ecf0', 60, 150); cena.add(new T.HemisphereLight('#ffffff', '#e8b48a', .78)); const sol = new T.DirectionalLight('#fff0cf', .55); sol.position.set(-6, 12, 9); cena.add(sol);
function tamanho() { rend.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rend.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', tamanho); tamanho();
// chão em fatias (para acompanhar a curva), com desenho que se repete a cada 6 m
const chao = malha((() => { const l = []; for (let z = 18; z > -186; z -= 6) { const m = z - 3; l.push(['c', '#7c8194', [7.9, .02, 6], [0, 0, m]], ['c', '#c9b9a6', [3.4, .2, 6], [-5.65, .1, m]], ['c', '#c9b9a6', [3.4, .2, 6], [5.65, .1, m]], ['c', '#f2e6d3', [.3, .24, 6], [-4.05, .12, m]], ['c', '#f2e6d3', [.3, .24, 6], [4.05, .12, m]], ['c', '#8fbf72', [60, .1, 6], [-37, 0, m]], ['c', '#8fbf72', [60, .1, 6], [37, 0, m]], ['c', '#f7e7bd', [.16, .02, 2.6], [-PISTA / 2, .015, m]], ['c', '#f7e7bd', [.16, .02, 2.6], [PISTA / 2, .015, m]]); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) l.push(['c', '#b3a08c', [3.4, .01, .08], [s * 5.65, .205, m - 1.5 + i * 3]]); } return l; })()); cena.add(chao);
const longe = new T.Group(); cena.add(longe);
longe.add(malha((() => { const l = [['e', '#fff3c4', [34, 34, 4], [62, 78, -290]]]; for (const [x, y, w, h, c] of [[-120, -30, 170, 130, '#6fb58a'], [30, -45, 200, 120, '#83c49a'], [150, -30, 160, 150, '#62a880'], [-30, -40, 120, 150, '#74b98f']]) l.push(['e', c, [w, h, 40], [x, y, -270 - w * .05]]); const cs = ['#ff7a59', '#ffc94d', '#59b9c6', '#f58fb4', '#fff6e3', '#b79ae0']; for (let i = 0; i < 70; i++) { const s = Math.sin(i * 91.7) * 999, a = s - Math.floor(s), b = (s * 7.3) % 1; l.push(['c', cs[i % 6], [5 + a * 4, 5 + a * 4, 4], [-105 + i * 3.4, -2 + Math.abs(b) * 22, -243]]); } for (const [x, y, w] of [[-90, 95, 50], [-60, 101, 34], [110, 100, 46], [10, 118, 40]]) l.push(['e', '#ffffff', [w, w * .26, 6], [x, y, -280]], ['e', '#ffffff', [w * .5, w * .32, 6], [x + 4, y + 5, -280]]); return l; })(), matLonge));

// ---------- reaproveitamento de malhas ----------
const geos = {}, livres = {};
function pega(tipo) { const v = livres[tipo] ||= []; let m = v.pop(); if (!m) { geos[tipo] ||= geo(MODELOS[tipo] || CENARIO[tipo]); m = new T.Mesh(geos[tipo], matMundo); m.frustumCulled = false; m.tipo = tipo; cena.add(m); } m.visible = true; m.rotation.set(0, 0, 0); return m; }
function solta(m) { m.visible = false; livres[m.tipo].push(m); }
const MAXO = 170, ossosM = new T.InstancedMesh(geo(MODELOS.osso), matMundo, MAXO); ossosM.frustumCulled = false; cena.add(ossosM); const aux = new T.Object3D();
const poeira = new T.InstancedMesh(geo([['e', '#fff6e3', [1, 1, 1]]]), matMundo, 40); poeira.frustumCulled = false; cena.add(poeira); let graos = [];

let cao, neide = fazNeide(); cena.add(neide.g);
const veste = id => { if (cao) { cena.remove(cao.g); cao.g.traverse(o => o.geometry?.dispose()); } cao = fazCao(CAES.find(c => c.id === id) || CAES[0]); cena.add(cao.g); }; veste(salvo.cao);

// ---------- estado ----------
const J = { fase: 'menu', t: 0, dist: 0, vel: 9, obs: [], pega: [], cen: [], prox: 0, proxCen: 0, x: 0, y: 0, vy: 0, pista: 0, antes: 0, rola: 0, noChao: true, perigo: 0, folga: 0, imune: 0, poder: {}, pts: 0, ossos: 0, voo: 0, usouChance: false, neideZ: 3.4, treme: 0, fila: null };
window.J = J;
function limpa() { for (const o of J.obs) solta(o.m); for (const p of J.pega) if (p.m) solta(p.m); J.obs = []; J.pega = []; graos = []; }
function zera() { limpa(); Object.assign(J, { dist: 0, vel: 14, prox: 38, x: 0, y: 0, vy: 0, pista: 0, antes: 0, rola: 0, noChao: true, perigo: 2.2, folga: 0, imune: 0, poder: {}, pts: 0, ossos: 0, voo: 0, usouChance: false, neideZ: 2.6, treme: 0, fila: null, queda: 0, ultPoder: 0, linha: 0, licao: salvo.viu ? 9 : 0 }); for (const c of J.cen) solta(c.m); J.cen = []; J.proxCen = -14; }

// ---------- rua ----------
const sorteia = v => v[Math.random() * v.length | 0], embaralha = v => { for (let i = v.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [v[i], v[k]] = [v[k], v[i]]; } return v; };
function poe(cl, p, d, extra = {}) {
  const tipo = { baixo: () => sorteia(['caixotes', 'cavalete']), alto: () => 'varal', kombi: () => 'kombi' + (1 + Math.random() * 3 | 0), onibus: () => 'onibus' + (1 + Math.random() * 3 | 0), rampa: () => 'rampa' }[cl]();
  const o = { cl, p, x: p * PISTA, ini: d, len: { baixo: .5, alto: .4, kombi: 4.8, onibus: 12, rampa: 5 }[cl], h: { baixo: .85, alto: 2.4, kombi: 2.4, onibus: ALT_ONIBUS, rampa: ALT_ONIBUS }[cl], m: pega(tipo), ...extra }; J.obs.push(o); return o;
}
const osso = (p, d, y = .9) => J.pega.push({ tipo: 'osso', x: p * PISTA, d, y });
const fileira = (p, d, n = 6, y = .9, e = 1.7) => { for (let i = 0; i < n; i++) osso(p, d + i * e, y); };
const arco = (p, d) => { for (let i = -3; i <= 3; i++) osso(p, d + i * J.vel * .1, 1 + 1.75 * (1 - (i / 3) ** 2)); };
function premio(p, d, y = 1.2) { if (d - J.ultPoder < 190) return false; J.ultPoder = d; const t = sorteia(['ima', 'skate', 'pipa', 'dobro']); J.pega.push({ tipo: t, x: p * PISTA, d, y, m: pega(t) }); return true; }
/** Cria o próximo trecho. Sempre sobra pelo menos uma pista possível. */
function trecho() {
  const d = J.prox, v = J.vel, espaco = Math.max(15, v * 1.02), P = embaralha([-1, 0, 1]), dif = Math.min(1, d / 1800); J.linha++;
  if (J.licao < 3) { // aula da primeira corrida
    const cl = ['kombi', 'baixo', 'alto'][J.licao]; for (const p of [-1, 0, 1]) if (cl !== 'kombi' || p === 0) poe(cl, p, d); if (cl === 'kombi') { fileira(-1, d - 3); fileira(1, d - 3); }
    J.avisos = (J.avisos || []).concat({ d: d - v * 1.35, txt: ['Deslize para o lado', 'Deslize para cima: pula', 'Deslize para baixo: rola'][J.licao] }); J.licao++; J.prox += 34; return;
  }
  const r = Math.random();
  if (r < .3 + dif * .08) { // fila de ônibus com rampa
    const [a, b, c] = P, n = 2 + (Math.random() * 2 | 0), total = 5 + n * 12.4; poe('rampa', a, d); for (let i = 0; i < n; i++) poe('onibus', a, d + 5 + i * 12.4);
    fileira(a, d + 7, Math.floor((total - 9) / 1.9), ALT_ONIBUS + .9, 1.9); if (Math.random() < .7) for (let i = 0; i < n; i++) poe('onibus', b, d + 5 + i * 12.4); else premio(b, d + 12) || fileira(b, d + 8);
    for (let q = d + 7; q < d + total - 4; q += espaco) poe(sorteia(['baixo', 'alto']), c, q); J.prox = d + total + espaco * .8;
  } else if (r < .48 + dif * .1 && d > 220) { // ônibus na contramão
    const [a, b, c] = P, q = d + 26; poe('onibus', a, q, { anda: 9 }); if (dif > .35 && Math.random() < .6) poe(sorteia(['baixo', 'alto']), b, q + 4); fileira(c, d + 6, 9); premio(b, d + 14); J.prox = q + 12 + espaco * .9;
  } else if (r < .72) { // uma linha de coisas variadas
    const livre = P[0]; for (const p of P) { const k = p === livre ? sorteia(['', 'baixo', 'alto']) : sorteia(['kombi', 'kombi', 'baixo', 'alto', dif > .3 ? 'kombi' : '']); if (!k) { premio(p, d + 1) || fileira(p, d - 3, 5); continue; } poe(k, p, d); if (k === 'baixo') arco(p, d); else if (k === 'alto') fileira(p, d - 2.4, 4, .5, 1.5); } J.prox = d + 5 + espaco;
  } else { // zigue-zague de kombis
    let livre = P[0]; const n = 2 + (Math.random() * 2 | 0); let q = d; for (let i = 0; i < n; i++) { for (const p of [-1, 0, 1]) if (p !== livre) poe('kombi', p, q); fileira(livre, q - 1, 4, .9, 1.7); q += 5 + espaco * .85; livre = livre === 0 ? sorteia([-1, 1]) : 0; } J.prox = q + 3;
  }
}
const CASAS = ['casa1', 'casa2', 'casa3', 'casa4', 'casa5', 'casa6']; let quadra = 0;
function cenario() { const d = J.proxCen; quadra++; for (const s of [-1, 1]) { const m = pega(CASAS[(quadra * (s > 0 ? 5 : 1) + (s > 0 ? 3 : 0)) % 6]); m.position.set(s * 10.6, 0, 0); m.rotation.y = s > 0 ? Math.PI : 0; J.cen.push({ m, d: d + 4.5 }); if ((quadra + (s > 0 ? 1 : 0)) % 2) { const a = pega('ipe'); a.position.set(s * 6.3, .15, 0); J.cen.push({ m: a, d: d + 9 }); } } if (quadra % 3 === 0) { for (const s of [-1, 1]) { const p = pega('poste'); p.position.set(s * 4.9, 0, 0); if (s > 0) p.scale.x = -1; else p.scale.x = 1; J.cen.push({ m: p, d }); } const b = pega('bandeiras'); b.position.set(0, 0, 0); J.cen.push({ m: b, d: d + .1 }); } J.proxCen += 9.2; }

// ---------- ações ----------
function vai(l) { if (J.fase !== 'jogo') return; const n = Math.max(-1, Math.min(1, J.pista + l)); if (n === J.pista) return; J.antes = J.pista; J.pista = n; Som.troca(); }
function pula() { if (J.fase !== 'jogo' || J.voo > 0) return; if (J.noChao) { J.vy = 11.4; J.noChao = false; J.rola = 0; J.fila = null; Som.pulo(); fumaca(4); } else J.fila = J.t; }
function rola() { if (J.fase !== 'jogo' || J.voo > 0) return; J.rola = .62; if (!J.noChao) J.vy = -17; Som.rola(); }
function fumaca(n, cor) { for (let i = 0; i < n; i++) graos.push({ x: J.x + (Math.random() - .5) * .8, y: J.y + .15, z: Math.random() * .8, vx: (Math.random() - .5) * 2, vy: 1 + Math.random() * 1.6, v: .45, r: .1 + Math.random() * .12 }); }
let avisoT = 0; const avisa = (txt, s = 1.5) => { $('aviso').textContent = txt; $('aviso').classList.add('on'); avisoT = s; };
function limpaFrente(m) { J.obs = J.obs.filter(o => { if (o.ini < J.dist + m && o.ini + o.len > J.dist - 2) { solta(o.m); return false; } return true; }); }
function ganha(tipo) {
  Som.poder(); avisa(NOME[tipo] + '!', 1.1); J.poder[tipo] = TEMPO[tipo];
  if (tipo === 'pipa') { J.voo = TEMPO.pipa; J.rola = 0; J.noChao = false; let p = J.pista; const v = J.vel; for (let i = 0, d = J.dist + v * .9; d < J.dist + v * TEMPO.pipa * .96; i++, d += 2) { if (i % 9 === 8) p = p === 0 ? sorteia([-1, 1]) : 0; osso(p, d, 8.3); } }
}
function tropeca() { if (J.imune > 0) return; if (J.poder.skate > 0) return salvaSkate(); J.treme = .5; Som.tropeca(); if (J.perigo > 0 && J.dist > 60) return fim(); J.perigo = 5.5; J.imune = .7; avisa('Cuidado!', .8); }
function salvaSkate() { J.poder.skate = 0; J.imune = 1.4; J.treme = .7; limpaFrente(26); fumaca(16); Som.bate(); avisa('O skate salvou!', 1); }
function bate() { if (J.imune > 0) return limpaFrente(9); if (J.poder.skate > 0) return salvaSkate(); fim(); }
function fim() {
  J.fase = 'pego'; J.pegoT = 0; J.treme = 1; Som.bate(); Som.musica(false); fumaca(12); $('poderes').textContent = '';
}
function fimPainel() {
  J.fase = 'fim'; const pts = Math.floor(J.pts), novo = pts > salvo.recorde; const c = document.createElement('div'); c.className = 'placar'; for (const [v, t] of [[pts, 'pontos'], [J.ossos, 'ossos'], [Math.floor(J.dist) + ' m', 'corridos']]) { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = v; d.append(b, t); c.append(d); }
  const total = salvo.ossos + J.ossos, bt = []; bt.push(['Correr de novo', () => { fecha(); comeca(); }]);
  if (!J.usouChance && total >= 40) bt.push(['Fugir dela (40 ossos)', () => { J.usouChance = true; let falta = 40; const usa = Math.min(J.ossos, falta); J.ossos -= usa; falta -= usa; salvo.ossos -= falta; grava(); limpaFrente(45); Object.assign(J, { fase: 'jogo', imune: 2.2, perigo: 0, y: 0, vy: 0, noChao: true, neideZ: 9, x: J.pista * PISTA }); Som.musica(true); Som.late(); }]);
  bt.push(['Menu', () => { fecha(); menu(); }]); painel(novo ? 'Novo recorde!' : 'Te peguei!', [c, novo ? 'A Dona Neide pegou a linguiça de volta, mas você nunca foi tão longe.' : `A Dona Neide pegou a linguiça de volta. Seu recorde é ${salvo.recorde}.`], bt);
}
const fecha = () => { salvo.ossos += J.ossos; salvo.recorde = Math.max(salvo.recorde, Math.floor(J.pts)); J.ossos = 0; J.pts = 0; grava(); };

// ---------- telas ----------
function painel(titulo, corpo, botoes) {
  $('p-titulo').textContent = titulo; $('p-corpo').replaceChildren(...[].concat(corpo).map(c => { if (typeof c !== 'string') return c; const p = document.createElement('p'); p.textContent = c; return p; }));
  $('p-botoes').replaceChildren(...botoes.map(([t, f], i) => { const b = document.createElement('button'); b.textContent = t; if (!i) b.className = 'forte'; b.onclick = () => { Som.clique(); $('painel').hidden = true; b.blur(); f?.(); }; return b; })); $('painel').hidden = false; $('p-botoes').firstChild.focus({ focusVisible: false });
}
function menu() { zera(); J.fase = 'menu'; J.vel = 9; J.perigo = 0; $('menu').hidden = false; $('hud').hidden = true; $('poderes').textContent = ''; $('aviso').classList.remove('on'); document.body.classList.remove('jogando'); $('recorde').textContent = salvo.recorde ? `Recorde: ${salvo.recorde}   Ossos: ${salvo.ossos}` : ''; Som.musica(true); }
function comeca() { zera(); J.fase = 'jogo'; J.avisos = []; $('menu').hidden = true; $('hud').hidden = false; document.body.classList.add('jogando'); document.activeElement?.blur(); Som.musica(true); Som.late(); if (salvo.viu) avisa('Corre!', 1); }
function pausa() { if (J.fase !== 'jogo') return; J.fase = 'pausa'; Som.musica(false); const volta = () => { J.fase = 'jogo'; Som.musica(true); }; painel('Pausa', 'Deslize o dedo ou use as setas: lados trocam de pista, cima pula, baixo rola. Rampas levam para cima dos ônibus.', [['Continuar', volta], [Som.on ? 'Desligar o som' : 'Ligar o som', () => { Som.alterna(); textoSom(); J.fase = 'jogo'; pausa(); }], ['Sair', () => { fecha(); menu(); }]]); }
let fotos;
function tiraFotos() { // retrato de cada cachorro, uma vez só
  if (fotos) return; fotos = {}; const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c = new T.PerspectiveCamera(30, 1, .1, 50); r.setSize(220, 220, false); c.position.set(-2.6, 2.3, -4.6); c.lookAt(0, .95, -.25);
  for (const k of CAES) { const s = new T.Scene(), g = fazCao(k); s.add(new T.HemisphereLight('#ffffff', '#e8b48a', .85), (() => { const l = new T.DirectionalLight('#fff', .5); l.position.set(-4, 6, -5); return l; })()); moveCao(g, .12, { ritmo: 6, lado: 0, rola: 0 }); g.gomos.forEach(m => { m.visible = false; }); g.chao.visible = false; s.add(g.g); r.render(s, c); const q = document.createElement('canvas'); q.width = q.height = 220; q.getContext('2d').drawImage(r.domElement, 0, 0); fotos[k.id] = q; g.g.traverse(o => o.geometry?.dispose()); } r.dispose(); r.forceContextLoss();
}
function loja() {
  tiraFotos(); const l = document.createElement('div'); l.className = 'caes';
  for (const k of CAES) { const b = document.createElement('button'), n = document.createElement('span'), s = document.createElement('small'), meu = salvo.tem.includes(k.id), usa = salvo.cao === k.id; n.textContent = k.nome; s.textContent = usa ? 'Correndo' : meu ? 'Escolher' : `${k.preco} ossos`; b.className = usa ? 'usa' : ''; b.disabled = !meu && salvo.ossos < k.preco; b.append(fotos[k.id], n, s); b.onclick = () => { if (!meu) { salvo.ossos -= k.preco; salvo.tem.push(k.id); Som.poder(); } else Som.late(); salvo.cao = k.id; grava(); veste(k.id); loja(); }; l.append(b); }
  painel('Cachorros', [`Você tem ${salvo.ossos} ossos.`, l], [['Voltar', menu]]);
}

// ---------- passo ----------
function fisica(dt) {
  const alvo = J.pista * PISTA, vx = 15 + J.vel * .25, ax = J.x; J.x += Math.sign(alvo - J.x) * Math.min(Math.abs(alvo - J.x), vx * dt); J.lado = (J.x - ax) / dt / vx; J.dist += J.vel * dt;
  if (J.rola > 0) J.rola -= dt; J.imune = Math.max(0, J.imune - dt); J.folga = Math.max(0, J.folga - dt);
  if (J.voo > 0) { J.voo -= dt; J.y += (7.4 - J.y) * Math.min(1, dt * 3.2); J.vy = 0; if (J.voo <= 0) { limpaFrente(J.vel * 1.5); J.imune = Math.max(J.imune, 1.1); } return; }
  let piso = 0; J.vy -= 33 * dt; const ny = J.y + J.vy * dt;
  for (const o of J.obs) {
    const dx = Math.abs(J.x - o.x), dentro = J.dist + .55 > o.ini && J.dist - .55 < o.ini + o.len; if (!dentro || dx > 1.45) continue;
    if (o.cl === 'baixo') { if (ny < o.h - .1 && dx < 1.2 && !o.foi) { o.foi = 1; tropeca(); if (J.fase !== 'jogo') return; } continue; }
    if (o.cl === 'alto') { if (J.rola <= 0 && ny < o.h && dx < 1.2 && !o.foi) { o.foi = 1; tropeca(); if (J.fase !== 'jogo') return; } continue; }
    const fundo = J.dist + .55 - o.ini, topo = o.cl === 'rampa' ? Math.min(1, Math.max(0, fundo / o.len)) * o.h : o.h;
    if (J.y >= topo - .75) { piso = Math.max(piso, topo); continue; }
    if (o.cl === 'rampa' && fundo < 1.8) { piso = Math.max(piso, topo); continue; }
    if (J.folga > 0) continue;
    if (Math.abs(alvo - J.x) > .05 && fundo > 1.1 || dx > 1.15) { const volta = o.p === J.pista ? J.antes : J.pista; J.antes = J.pista; J.pista = volta; J.folga = .4; tropeca(); if (J.fase !== 'jogo') return; continue; }
    bate(); return;
  }
  if (ny <= piso && J.vy <= 0) { if (!J.noChao && J.vy < -6) fumaca(4); J.y = piso; J.vy = 0; J.noChao = true; if (J.fila && J.t - J.fila < .16) pula(); } else { if (ny < piso) J.y = piso; else J.y = ny; if (J.y - piso > .12) J.noChao = false; }
}
function passo(dt) {
  if (J.fase === 'pausa' || J.fase === 'fim') return; J.t += dt; J.treme = Math.max(0, J.treme - dt * 2);
  if (J.fase === 'menu') J.dist += J.vel * dt;
  if (J.fase === 'pego') { J.pegoT += dt; J.neideZ += (1.7 - J.neideZ) * Math.min(1, dt * 5); if (J.y > 0) J.y = Math.max(0, J.y - dt * 9); if (J.pegoT > 1.25) fimPainel(); }
  if (J.fase === 'jogo') {
    J.vel = Math.min(31, 14 + J.dist * .0072) ; const n = Math.ceil(J.vel * dt / .4); for (let i = 0; i < n && J.fase === 'jogo'; i++) fisica(dt / n); if (J.fase !== 'jogo') return;
    J.pts += J.vel * dt * (J.poder.dobro > 0 ? 2 : 1); J.perigo = Math.max(0, J.perigo - dt); J.neideZ += ((J.perigo > 0 ? 2.4 : 12) - J.neideZ) * Math.min(1, dt * (J.perigo > 0 ? 5 : 1.1));
    for (const k in J.poder) if ((J.poder[k] -= dt) <= 0) delete J.poder[k];
    if (!salvo.viu && J.dist > 112) { salvo.viu = true; grava(); }
    while (J.prox < J.dist + 165) trecho(); if (J.avisos[0] && J.dist > J.avisos[0].d) avisa(J.avisos.shift().txt, 1.6);
    for (const o of J.obs) if (o.anda && o.ini - J.dist < 70 && o.ini - J.dist > -14) { o.ini -= o.anda * dt; if (!o.buz && o.ini - J.dist < 48) { o.buz = 1; Som.buzina(); } }
    J.obs = J.obs.filter(o => o.ini + o.len > J.dist - 10 || (solta(o.m), false));
    const ima = J.poder.ima > 0;
    J.pega = J.pega.filter(p => { const dz = p.d - J.dist, dx = p.x - J.x, dy = p.y - (J.y + .8); if (ima && p.tipo === 'osso' && dz < 13 && dz > -2 && Math.abs(dy) < 6) { const k = Math.min(1, dt * 12); p.x -= dx * k; p.y -= dy * k; p.d -= (dz - .3) * k * .6; } if (Math.abs(dz) < 1 && Math.abs(dx) < 1.1 && Math.abs(dy) < 1.25) { if (p.tipo === 'osso') { J.ossos++; J.pts += 5 * (J.poder.dobro > 0 ? 2 : 1); Som.osso(); } else { solta(p.m); ganha(p.tipo); } return false; } if (dz < -6) { if (p.m) solta(p.m); return false; } return true; });
    if (J.noChao && Math.random() < dt * 9) fumaca(1);
  }
  if (avisoT > 0 && (avisoT -= dt) <= 0) $('aviso').classList.remove('on');
  while (J.proxCen < J.dist + 170) cenario(); J.cen = J.cen.filter(c => c.d > J.dist - 26 || (solta(c.m), false));
  graos = graos.filter(g => { g.v -= dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += J.vel * dt * .6; return g.v > 0; });
}
const calmo = matchMedia('(prefers-reduced-motion: reduce)'); let cy = 4.6, cx = 0;
function desenha(dt) {
  const m = J.fase === 'menu', t = J.t, pego = J.fase === 'pego' || J.fase === 'fim';
  chao.position.z = J.dist % 6; for (const c of J.cen) c.m.position.z = J.dist - c.d; for (const o of J.obs) { o.m.position.set(o.x, 0, J.dist - o.ini); }
  let n = 0; for (const p of J.pega) { const z = J.dist - p.d; if (p.m) { p.m.position.set(p.x, p.y + Math.sin(t * 4) * .12, z); p.m.rotation.y = Math.sin(t * 2.5) * .7; } else if (n < MAXO && z > -130) { aux.position.set(p.x, p.y, z); aux.rotation.set(0, t * 3.5 + p.d * .25, 0); aux.scale.setScalar(1); aux.updateMatrix(); ossosM.setMatrixAt(n++, aux.matrix); } } ossosM.count = n; ossosM.instanceMatrix.needsUpdate = true;
  graos.slice(0, 40).forEach((g, i) => { aux.position.set(g.x, g.y, g.z); aux.rotation.set(0, 0, 0); aux.scale.setScalar(g.r * g.v * 2.6); aux.updateMatrix(); poeira.setMatrixAt(i, aux.matrix); }); poeira.count = Math.min(40, graos.length); poeira.instanceMatrix.needsUpdate = true;
  cao.g.position.set(J.x, J.y, 0); moveCao(cao, t, { ritmo: pego ? 0 : 11 + J.vel * .35, ar: !J.noChao && !m, lado: pego ? 0 : J.lado || 0, rola: J.rola, skate: J.poder.skate > 0 && J.noChao }); cao.skate.visible = J.poder.skate > 0; cao.pipa.visible = J.voo > 0; cao.pano.rotation.z = Math.sin(t * 3) * .15;
  let piso = 0; for (const o of J.obs) if (Math.abs(J.x - o.x) < 1.2 && J.dist > o.ini && J.dist < o.ini + o.len && o.h <= J.y + .3 && o.len > 1) piso = o.h; cao.chao.position.y = piso - J.y; cao.g.visible = !(J.imune > 0 && J.fase === 'jogo' && Math.floor(t * 14) % 2);
  if (pego) { cao.corpo.rotation.x = .25; cao.corpo.position.y = -.1; }
  neide.g.position.set(m ? .9 : J.x * (pego ? 1 : .8) + (pego ? .9 : 1.35), 0, m ? 3.3 + Math.sin(t * 1.3) * .3 : J.neideZ); neide.g.visible = m || J.neideZ < 9; moveNeide(neide, t);
  CURVA.value.set(calmo.matches ? 0 : Math.sin(J.dist * .0045) * .0009, .0011);
  const pe = cam.aspect < 1, k = Math.min(1, dt * 9); let fov = pe ? 74 : 60;
  if (m) { const a = Math.sin(t * .35) * .25; if (pe) { cam.position.set(-2.9 + a, 2.3, -6.6); cam.lookAt(.35, 1.35, 1); fov = 58; } else { cam.position.set(-3 + a, 1.9, -5.2); cam.lookAt(2.5, 1.5, 1); fov = 46; } cx = 0; cy = 4.6; }
  else { cx += (J.x * (pe ? .82 : .66) - cx) * k; cy += (4.7 + J.y * .82 - cy) * Math.min(1, dt * 6); const s = calmo.matches ? 0 : J.treme * .22; cam.position.set(cx + Math.sin(t * 60) * s, cy + Math.cos(t * 53) * s, pe ? 7.9 : 7); cam.lookAt(cx, cy - 3.1, -7); if (!calmo.matches) fov += (J.vel - 14) * .35; }
  if (Math.abs(cam.fov - fov) > .1) { cam.fov += (fov - cam.fov) * (m || cam.fov < 55 ? 1 : k); cam.updateProjectionMatrix(); }
  longe.position.x = m ? 0 : cx; longe.rotation.y = m ? 2.6 : 0; rend.render(cena, cam);
}
let hudA = ''; function hud() { if (J.fase !== 'jogo') return; const p = Math.floor(J.pts), s = p + '|' + J.ossos; if (s !== hudA) { hudA = s; $('pontos').textContent = p; $('ossos').textContent = J.ossos; } const ks = Object.keys(J.poder), a = $('poderes'); if (a.dataset.k !== ks.join() || a.children.length !== ks.length) { a.dataset.k = ks.join(); a.replaceChildren(...ks.map(k => { const d = document.createElement('div'); d.append(NOME[k], document.createElement('i')); return d; })); } ks.forEach((k, i) => a.children[i].lastChild.style.setProperty('--v', J.poder[k] / TEMPO[k] * 100)); }

// ---------- entrada ----------
let ini = null; const tela = $('tela');
tela.addEventListener('pointerdown', e => { if (ini) return; ini = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { tela.setPointerCapture(e.pointerId); } catch {} });
tela.addEventListener('pointermove', e => { if (!ini || e.pointerId !== ini.id || ini.feito) return; const dx = e.clientX - ini.x, dy = e.clientY - ini.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; ini.feito = true; if (Math.abs(dx) > Math.abs(dy)) vai(Math.sign(dx)); else if (dy < 0) pula(); else rola(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (ini && e.pointerId === ini.id) ini = null; });
addEventListener('pointerdown', () => Som.acorda(), true);
addEventListener('keydown', e => { Som.acorda(); const k = e.key.toLowerCase(); if (k === 'escape' || k === 'p') return pausa(); if (J.fase !== 'jogo') return; const f = { arrowleft: () => vai(-1), a: () => vai(-1), arrowright: () => vai(1), d: () => vai(1), arrowup: pula, w: pula, ' ': pula, arrowdown: rola, s: rola }[k]; if (f) { e.preventDefault(); if (!e.repeat) f(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
$('correr').onclick = () => { Som.clique(); comeca(); }; $('abrir-loja').onclick = () => { Som.clique(); loja(); }; $('pausar').onclick = () => { $('pausar').blur(); pausa(); };
const textoSom = () => { $('som').textContent = Som.on ? 'Som ligado' : 'Som desligado'; }; $('som').onclick = () => { Som.alterna(); textoSom(); }; textoSom();
Object.assign(J, { passo, desenha, vai, pula, rolar: rola, PISTA });
menu(); let ant = performance.now(); requestAnimationFrame(function q(a) { const dt = Math.min(.05, Math.max(.001, (a - ant) / 1000)); ant = a; if (!J.manual) passo(dt); desenha(dt); hud(); requestAnimationFrame(q); });
}
