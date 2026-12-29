/* Regras do jogo. Os números de equilíbrio ficam todos em AJUSTE. */
const AJUSTE = {
  dia: 72, vidaMax: 5, tanque: 60, barril: 12, gastoNormal: 1, gastoFoco: 5, alcance: 165, giro: 3.4,
  noites: [
    { dura: 45, bichos: 20, tipos: ['sombra', 'sombra', 'sombra', 'enguia'] },
    { dura: 55, bichos: 44, tipos: ['sombra', 'sombra', 'enguia', 'enguia', 'casco'] },
    { dura: 60, bichos: 38, tipos: ['sombra', 'sombra', 'enguia', 'casco'], gigante: 24 },
  ],
  bichos: { sombra: { vel: 13, vida: 1.2 }, enguia: { vel: 24, vida: .7 }, casco: { vel: 8, vida: 2.8 }, gigante: { vel: 12, vida: 26 } },
};
const NOMES = { madeira: 'madeira', oleo: 'óleo', pecas: 'peças', peixe: 'peixe' };
const BILHETES = [
  '“Dia 212. Eles saem do mar quando escurece e só têm medo da luz. Se você achou esta garrafa, mantenha a lâmpada acesa. Sempre.”',
  '“Dia 240. Troquei a lente por uma mais forte. Funcionou. Só que agora vêm mais deles, e maiores. Comecei a achar que a luz não espanta. Ela chama.”',
  '“Dia 251. Eu vi o olho. Ele não quer a ilha, quer a lâmpada. Hoje vou apagar tudo e remar até lá para conversar. Se eu não voltar, cuide do cachorro.”',
];
const LOJA = [
  { id: 'conserto', nome: 'Consertar o farol', txt: 'Recupera 1 coração.', custo: { madeira: 2 }, pode: j => j.vida < AJUSTE.vidaMax, faz: j => j.vida++ },
  { id: 'lente', nome: 'Lente mais forte', txt: 'A luz queima 35% mais rápido. Até 3 vezes.', custo: { pecas: 4 }, pode: j => j.lente < 3, faz: j => j.lente++ },
  { id: 'estacas', nome: 'Estacas na praia', txt: 'Cinco estacas em volta da ilha. Cada uma fere um bicho.', custo: { madeira: 4 }, pode: j => j.estacas < 5, faz: j => j.estacas = 5 },
  { id: 'cao', nome: 'Adotar o cachorro', txt: 'Ele late e aponta de onde vem o perigo.', custo: { peixe: 5 }, pode: j => !j.cao, faz: j => j.cao = true },
  { id: 'ensopado', nome: 'Ensopado quente', txt: 'Só hoje: você gira a luz bem mais rápido.', custo: { peixe: 3 }, pode: j => !j.ensopado, faz: j => j.ensopado = true },
  { id: 'vela', nome: 'Vela nova', txt: 'Barco mais veloz e com espaço para mais 3 coisas.', custo: { madeira: 3, pecas: 2 }, pode: j => !j.vela, faz: j => j.vela = true },
];

const novo = () => ({ dia: 1, vida: 5, lente: 0, estacas: 0, cao: false, ensopado: false, vela: false, bilhetes: 0, tem: { madeira: 0, oleo: 1, pecas: 0, peixe: 0 } });
const F = { fase: 'titulo', t: 0, j: novo(), pausado: false, luz: { ang: .4 }, bichos: [], itens: [], pops: [], faiscas: [], treme: 0 };
{
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), ponteiro = { on: false, x: 0, y: 0, id: null }, tecla = {};
  let focoBotao = false, escuro = .75, latido = 0;
  const pop = (x, y, txt, cor = COR.w) => F.pops.push({ x, y, txt, cor, v: 1.3 });
  const grava = () => { try { localStorage.setItem('farol-salvo', JSON.stringify(F.j)); } catch {} };
  const le = () => { try { const s = JSON.parse(localStorage.getItem('farol-salvo')); return s && s.tem ? Object.assign(novo(), s) : null; } catch { return null; } };
  const apaga = () => { try { localStorage.removeItem('farol-salvo'); } catch {} };
  const elipse = (x, y) => Math.hypot(x / RX, y / RY);

  // ---------- painéis ----------
  function painel(titulo, corpo, botoes) {
    F.pausado = true; ponteiro.on = false; focoBotao = false; for (const k in tecla) tecla[k] = false;
    $('p-titulo').textContent = titulo; $('p-corpo').replaceChildren(...[].concat(corpo).map(c => { if (typeof c !== 'string') return c; const p = document.createElement('p'); p.textContent = c; return p; }));
    $('p-botoes').replaceChildren(...botoes.map(([txt, fn], i) => { const b = document.createElement('button'); b.textContent = txt; if (!i) b.className = 'forte'; b.onclick = () => { Som.clique(); $('painel').hidden = true; F.pausado = false; b.blur(); fn?.(); }; return b; }));
    $('painel').hidden = false; $('painel').scrollTop = 0; $('p-botoes').firstChild.focus({ focusVisible: false, preventScroll: true });
  }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  function pausa() {
    if (F.pausado || !['dia', 'noite'].includes(F.fase)) return;
    painel('Pausa', F.fase === 'dia' ? 'Segure o dedo ou o mouse para onde o barco deve ir, ou use as setas. O píer fica à direita da ilha.' : 'Arraste para girar a luz, ou use as setas. Segure Foco ou espaço para um facho mais forte.',
      [['Continuar'], [Som.on ? 'Desligar o som' : 'Ligar o som', () => { Som.alterna(); pausa(); }], ['Sair', titulo]]);
  }

  // ---------- fases ----------
  function titulo() {
    F.fase = 'titulo'; F.bichos = []; F.itens = []; F.pops = []; escuro = .8; Som.clima(false);
    $('titulo').hidden = false; $('hud').hidden = $('foco').hidden = $('acao').hidden = true; document.body.classList.remove('jogando');
    const s = le(); $('continuar').hidden = !s; if (s) $('continuar').textContent = `Continuar no dia ${s.dia}`;
  }
  function comeca(j) { F.j = j; $('titulo').hidden = true; $('hud').hidden = false; document.body.classList.add('jogando'); dia(); }

  const PEDRAS = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4 + acaso(i) * .8, r = 120 + acaso(i + 40) * 215; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; });
  const MUNDO = 350;
  function dia() {
    const j = F.j; j.ensopado = false; grava(); F.fase = 'dia'; F.resta = AJUSTE.dia; F.bichos = []; F.pops = []; F.puxa = null; Som.clima(false);
    F.barco = { x: 80, y: 16, vx: 0, vy: 0, vira: false, carga: [] }; F.itens = [];
    const poe = (tipo, n, r0, r1) => { for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) { const a = Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0), x = Math.cos(a) * r, y = Math.sin(a) * r; if (PEDRAS.concat(F.itens).some(p => Math.hypot(p.x - x, p.y - y) < 34)) continue; F.itens.push({ tipo, x, y, s: Math.random() * 9 }); break; } };
    poe('destroco', 3, 170, 310); poe('peixe', 4, 95, 280); poe('madeira', 10, 85, 320); poe('oleo', 5, 110, 320); poe('garrafa', 1, 100, 190);
    $('foco').hidden = true;
    if (j.dia === 1) painel('Dia 1', ['Você é o novo faroleiro. O antigo sumiu.', 'Segure o dedo ou o mouse para onde o barco deve ir (ou use as setas). Junte madeira e óleo, pesque nos cardumes e mergulhe nos navios afundados.', 'Leve tudo até o píer da ilha. E volte antes de escurecer.'], [['Zarpar', Som.sino]]);
    else { Som.sino(); pop(80, -6, 'Dia ' + j.dia, COR.y); }
  }
  function guarda() {
    const b = F.barco; if (!b.carga.length) return; for (const t of b.carga) F.j.tem[t]++;
    pop(b.x, b.y - 20, '+' + b.carga.length + ' guardado', COR.y); b.carga = []; Som.entrega();
  }
  function fimDoDia(naHora) {
    const j = F.j; F.puxa = null; $('acao').hidden = true; let txt = 'O sol está sumindo. Gaste o que juntou antes que eles venham.';
    if (naHora) guarda(); else { j.vida = Math.max(1, j.vida - 1); txt = F.barco.carga.length ? 'A noite pegou você no mar. Você nadou até a ilha, perdeu a carga, e algo bateu no farol.' : 'A noite pegou você no mar. Enquanto você nadava de volta, algo bateu no farol.'; Som.dano(); }
    F.fase = 'loja'; F.antes = JSON.stringify(j); loja(txt);
  }
  function loja(txt) {
    const j = F.j, est = el('div', 'estoque'), lista = el('div', 'loja');
    est.append(...Object.keys(NOMES).map(k => el('span', '', `${NOMES[k]}: ${j.tem[k]}`)), el('span', '', `corações: ${j.vida} de 5`));
    for (const o of LOJA) {
      const b = el('button'), custo = Object.entries(o.custo), da = custo.every(([k, n]) => j.tem[k] >= n), pode = o.pode(j);
      b.append(el('span', '', o.nome), el('span', '', pode ? custo.map(([k, n]) => `${n} ${k === 'peixe' ? 'peixes' : NOMES[k]}`).join(' + ') : 'Pronto'), el('small', '', o.txt)); b.disabled = !da || !pode;
      b.onclick = () => { for (const [k, n] of custo) j.tem[k] -= n; o.faz(j); Som.entrega(); const y = $('painel').scrollTop; loja(txt); $('painel').scrollTop = y; }; lista.append(b);
    }
    painel('Anoitecer do dia ' + j.dia, [txt, est, lista], [['Acender o farol', noite]]);
    const n = j.tem.oleo; $('p-corpo').append(el('p', '', n ? `Óleo guardado: ${n}. Vai tudo para o tanque hoje e rende mais tempo de luz e de foco.` : 'Sem óleo guardado: hoje o tanque só tem a reserva. Cuidado com o Foco.')); $('p-corpo').lastChild.style.marginTop = '14px';
  }
  function noite() {
    const j = F.j, n = AJUSTE.noites[j.dia - 1]; F.fase = 'noite'; F.noite = n; F.resta = n.dura; F.tanque = AJUSTE.tanque + j.tem.oleo * AJUSTE.barril; F.oleo = F.tanque; j.tem.oleo = 0;
    F.bichos = []; F.pops = []; F.prox = 1.5; F.faltam = n.bichos; F.setor = Math.random() * 6.283; F.gigante = null; F.queda = false;
    F.estacas = Array.from({ length: j.estacas }, (_, i) => ({ a: i / 5 * 6.283 + .5 })); F.caoA = 0;
    $('foco').hidden = false; $('acao').hidden = true; Som.clima(true); Som.sino();
    if (j.dia === 1) painel('Noite 1', ['Arraste o dedo ou o mouse para girar a luz (ou use as setas). Mantenha os bichos iluminados até queimarem.', 'Segure Foco, ou espaço, para um facho fino e muito mais forte. Ele bebe óleo depressa.'], [['Estou pronto']]);
    else if (n.gigante) painel('Noite 3', ['O mar ficou quieto demais.', 'Guarde óleo. Algo grande está vindo.'], [['Acender a lâmpada']]);
    else painel('Noite 2', ['Bichos de casco quase não sentem a luz comum. Use o Foco neles.'], [['Acender a lâmpada']]);
  }
  function amanhece() {
    const j = F.j; $('foco').hidden = true; Som.vence(); j.estacas = F.estacas.filter(e => !e.foi).length; F.fase = 'manha'; F.bichos = [];
    if (j.dia < AJUSTE.noites.length) { j.dia++; painel('Amanheceu', `Você aguentou a noite ${j.dia - 1}. O farol tem ${j.vida} de 5 corações.`, [['Sair para o mar', dia]]); return; }
    apaga(); Som.clima(false);
    painel('O gigante foi embora', ['Antes de afundar, o olho ficou um tempo parado, olhando para a lâmpada. Não parecia raiva. Parecia saudade.', j.bilhetes >= 3 ? 'De manhã, um chapéu de faroleiro apareceu na praia. Estava seco.' : `Você achou ${j.bilhetes} de 3 bilhetes do antigo faroleiro. O resto da história ainda está boiando por aí.`, 'Você sobreviveu às três primeiras noites.'], [['Jogar de novo', () => comeca(novo())], ['Voltar ao início', titulo]]);
  }
  function caiu() {
    F.fase = 'caiu'; $('foco').hidden = true; Som.clima(false); Som.gigante();
    painel('A luz se apagou', [`O farol caiu na noite ${F.j.dia}.`, 'Você pode voltar para o anoitecer e gastar seus materiais de outro jeito.'], [['Tentar esta noite de novo', () => { F.j = JSON.parse(F.antes); F.j.vida = Math.max(3, F.j.vida); F.antes = JSON.stringify(F.j); F.fase = 'loja'; loja('Desta vez vai. O que você muda?'); }], ['Voltar ao início', titulo]]);
  }

  // ---------- dia ----------
  function atualizaDia(dt) {
    const b = F.barco, j = F.j, cap = j.vela ? 9 : 6, vel = j.vela ? 88 : 66; F.resta -= dt;
    escuro = Math.max(0, Math.min(.62, (22 - F.resta) / 22 * .62));
    if (F.resta <= 0) return fimDoDia(false);
    if (Math.ceil(F.resta) === 12 && !F.avisou) { F.avisou = true; Som.sino(); pop(b.x, b.y - 26, 'Volte já!', '#ff8f7a'); } if (F.resta > 13) F.avisou = false;
    const cheio = b.carga.length >= cap;
    if (F.puxa) { F.puxa.t += dt; if (F.puxa.pausa > 0 && (F.puxa.pausa -= dt) <= 0 && (F.puxa.vezes <= 0 || cheio)) { F.itens = F.itens.filter(i => i !== F.puxa.item); F.puxa = null; } }
    let dx = (tecla.dir ? 1 : 0) - (tecla.esq ? 1 : 0), dy = (tecla.baixo ? 1 : 0) - (tecla.cima ? 1 : 0);
    if (ponteiro.on && !F.puxa) { const px = ponteiro.x - X(b.x), py = ponteiro.y - Y(b.y - 6); if (Math.hypot(px, py) > 7) { dx = px; dy = py; } }
    const m = Math.hypot(dx, dy); if (m && !F.puxa) { b.vx += (dx / m * vel - b.vx) * Math.min(1, dt * 4); b.vy += (dy / m * vel - b.vy) * Math.min(1, dt * 4); } else { b.vx *= Math.exp(-dt * 2.6); b.vy *= Math.exp(-dt * 2.6); }
    b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.vx) > 5) b.vira = b.vx < 0;
    const e = elipse(b.x, b.y); if (e < 1.36) { b.x *= 1.36 / (e || 1); b.y *= 1.36 / (e || 1); }
    for (const p of PEDRAS) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 14 && d) { b.x = p.x + (b.x - p.x) / d * 14; b.y = p.y + (b.y - p.y) / d * 14; } }
    const r = Math.hypot(b.x, b.y); if (r > MUNDO) { b.x *= MUNDO / r; b.y *= MUNDO / r; if (!F.neblina) { F.neblina = 1; pop(b.x, b.y - 24, 'Mar bravo demais'); } } else if (r < MUNDO - 30) F.neblina = 0;
    let perto = null;
    for (const i of F.itens) {
      const d = Math.hypot(i.x - b.x, i.y - b.y);
      if (i.tipo === 'destroco' || i.tipo === 'peixe') { if (d < 24) perto = i; continue; }
      if (d > 15) { if (d > 24) i.aviso = 0; continue; }
      if (i.tipo === 'garrafa') { i.foi = 1; const n = j.bilhetes++; Som.pega(); painel(`Bilhete ${n + 1} de 3`, el('p', 'bilhete', BILHETES[n]), [['Guardar o bilhete']]); }
      else if (!cheio) { i.foi = 1; b.carga.push(i.tipo); Som.pega(); pop(i.x, i.y - 12, '+1 ' + NOMES[i.tipo]); }
      else if (!i.aviso) { i.aviso = 1; Som.erra(); pop(b.x, b.y - 24, 'Barco cheio!', '#ff8f7a'); }
    }
    F.itens = F.itens.filter(i => !i.foi);
    const noPier = Math.hypot(b.x - 78, b.y - 14) < 26; if (noPier) guarda();
    F.perto = F.puxa ? null : noPier ? 'pier' : perto && !cheio ? perto : null;
    const a = $('acao'), t = F.puxa ? 'Puxar' : F.perto === 'pier' ? (F.resta < AJUSTE.dia - 6 ? 'Encerrar o dia' : '') : F.perto ? (F.perto.tipo === 'peixe' ? 'Pescar' : 'Mergulhar') : ''; a.hidden = !t; if (a.textContent !== t) a.textContent = t;
    cam.x += (b.x - cam.x) * Math.min(1, dt * 5); cam.y += (b.y - 6 - cam.y) * Math.min(1, dt * 5);
  }
  const agulha = p => Math.sin(p.t * p.vel) * 22;
  function acao() {
    if (F.pausado || F.fase !== 'dia') return;
    if (F.puxa) {
      const p = F.puxa; if (p.pausa > 0) return; p.vezes--; p.pausa = .45; const ok = Math.abs(agulha(p) - p.alvo) <= p.larg + 1, b = F.barco;
      if (ok) { const t = p.item.tipo === 'peixe' ? 'peixe' : 'pecas'; b.carga.push(t); pop(b.x, b.y - 38, '+1 ' + NOMES[t], COR.y); Som.pega(); } else { pop(b.x, b.y - 38, 'Escapou', '#ff8f7a'); Som.erra(); }
      p.alvo = Math.random() * 28 - 14; p.vel += .5;
    } else if (F.perto === 'pier') { if (F.resta < AJUSTE.dia - 6) fimDoDia(true); }
    else if (F.perto) { const peixe = F.perto.tipo === 'peixe'; F.puxa = { item: F.perto, t: 0, vel: peixe ? 2.6 : 3.2, larg: peixe ? 6 : 5, alvo: Math.random() * 28 - 14, vezes: 3, pausa: 0 }; F.barco.vx = F.barco.vy = 0; Som.clique(); }
  }

  // ---------- noite ----------
  const difAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function nasce(tipo, ang, dist = 185) { const d = AJUSTE.bichos[tipo], b = { tipo, x: Math.cos(ang) * dist, y: Math.sin(ang) * dist * .88, vida: d.vida, max: d.vida, vel: d.vel * (1 + (Math.random() - .5) * .25), s: Math.random() * 9, rastro: [], quente: 0 }; F.bichos.push(b); return b; }
  function bate(b) { F.j.vida--; F.treme = 1; Som.dano(); pop(0, -76, b.tipo === 'gigante' ? 'O gigante bateu!' : 'O farol foi atingido!', '#ff8f7a'); }
  function atualizaNoite(dt) {
    const j = F.j, n = F.noite, luz = F.luz; escuro = Math.min(1, escuro + dt * .5); if (F.resta < 5 && !n.gigante) escuro = Math.min(escuro, .6 + F.resta * .08);
    F.resta -= dt; cam.x += (0 - cam.x) * Math.min(1, dt * 4); cam.y += (-16 - cam.y) * Math.min(1, dt * 4);
    // mira
    const giro = AJUSTE.giro * (j.ensopado ? 1.7 : 1), lado = (tecla.dir ? 1 : 0) - (tecla.esq ? 1 : 0);
    if (lado) luz.ang += lado * giro * .75 * dt;
    else if (ponteiro.on || ponteiro.mouse) { const alvo = Math.atan2(ponteiro.y - Y(LAMPADA.y), ponteiro.x - X(LAMPADA.x)), d = difAng(alvo, luz.ang); luz.ang += Math.sign(d) * Math.min(Math.abs(d), giro * dt); }
    const seco = F.oleo <= 0, foco = !seco && (focoBotao || tecla.foco); F.oleo = Math.max(0, F.oleo - dt * (foco ? AJUSTE.gastoFoco : AJUSTE.gastoNormal)); if (F.oleo <= 0 && !seco) { Som.erra(); pop(0, -76, 'Acabou o óleo!', '#ff8f7a'); }
    const alvoMeia = foco ? .1 : .24; luz.meia = (luz.meia || .24) + (alvoMeia - (luz.meia || .24)) * Math.min(1, dt * 12); luz.alc = seco ? 105 : AJUSTE.alcance + (foco ? 25 : 0); luz.forca = seco ? .5 : foco ? 1 : .82; luz.foco = foco;
    const dano = (seco ? .45 : foco ? 2.7 : 1) * (1 + .35 * j.lente);
    // ondas de bichos
    F.prox -= dt;
    if (F.faltam > 0 && F.prox <= 0) { F.faltam--; F.prox = (n.dura - 13) / n.bichos * (.6 + Math.random() * .8); if (Math.random() < .4) F.setor = Math.random() * 6.283; nasce(n.tipos[Math.random() * n.tipos.length | 0], F.setor + (Math.random() - .5) * .9); }
    if (n.gigante && !F.gigante && !F.queda && F.resta < n.dura - n.gigante) { F.gigante = nasce('gigante', Math.random() * 6.283, 200); F.gigante.fase = 4; F.gigante.golpe = 3; Som.gigante(); F.treme = .8; pop(0, -76, 'Ele chegou.', '#ff8f7a'); }
    let perto = null, pd = 1e9;
    for (const b of F.bichos) {
      const dx = b.x - LAMPADA.x, dy = b.y - LAMPADA.y, dl = Math.hypot(dx, dy), grande = b.tipo === 'gigante', raio = grande ? 24 : 7;
      const dentro = !(b.some > 0) && dl < luz.alc && Math.abs(difAng(Math.atan2(dy, dx), luz.ang)) < luz.meia + raio / dl;
      b.quente = Math.max(0, b.quente - dt * 4);
      if (dentro) { b.vida -= dano * dt * (b.tipo === 'casco' && !foco ? .4 : 1); b.quente = 1; if (Math.random() < dt * 14) F.faiscas.push({ x: b.x + (Math.random() - .5) * raio * 1.6, y: b.y - 4 - Math.random() * raio, v: .7 }); }
      const e = elipse(b.x, b.y);
      if (grande) {
        if (b.some > 0) { b.some -= dt; if (b.some <= 0) { const a = Math.random() * 6.283; b.x = Math.cos(a) * 160; b.y = Math.sin(a) * 140; b.golpe = 3; Som.gigante(); } continue; }
        const mx = Math.max(60, Tela.w / 2 - 34); b.x = Math.max(-mx, Math.min(mx, b.x));
        if (e > 2.15) { const q = b.vel * dt * (dentro && foco ? -.4 : 1); b.x -= b.x / Math.hypot(b.x, b.y) * q; b.y -= b.y / Math.hypot(b.x, b.y) * q; b.golpe = Math.max(b.golpe, 2); }
        else if ((b.golpe -= dt) <= 0) { b.golpe = 4.5; bate(b); }
        const f = Math.ceil(b.vida / b.max * 4); if (f < b.fase && b.vida > 0) { b.fase = f; b.some = 2.2; pop(b.x, b.y - 30, 'Mergulhou!'); Som.queima(); }
        if (b.vida <= 0) { b.foi = 1; F.queda = true; F.gigante = null; F.treme = 1; Som.gigante(); for (const o of F.bichos) o.foi = 1; for (let i = 0; i < 60; i++) F.faiscas.push({ x: b.x + (Math.random() - .5) * 60, y: b.y - Math.random() * 40, v: .6 + Math.random() }); F.fimEm = 2.2; }
      } else {
        const a = Math.atan2(-b.y, -b.x) + (b.tipo === 'enguia' ? Math.sin(F.t * 4 + b.s) * 1.05 : 0), v = b.vel * (dentro ? .45 : 1); b.x += Math.cos(a) * v * dt; b.y += Math.sin(a) * v * dt;
        if (b.tipo === 'enguia') { b.rastro.unshift([b.x, b.y]); if (b.rastro.length > 34) b.rastro.pop(); }
        for (const q of F.estacas) if (!q.foi && Math.hypot(b.x - Math.cos(q.a) * RX * 1.22, b.y - Math.sin(q.a) * RY * 1.22) < 17) { q.foi = 1; b.vida -= 2; pop(b.x, b.y - 10, 'Crac!'); Som.erra(); }
        if (b.vida <= 0) { b.foi = 1; Som.queima(); for (let i = 0; i < 12; i++) F.faiscas.push({ x: b.x + (Math.random() - .5) * 14, y: b.y - Math.random() * 10, v: .4 + Math.random() * .6 }); }
        else if (e < 1.05) { b.foi = 1; bate(b); }
      }
      if (!b.foi && e < pd) { pd = e; perto = b; }
    }
    F.bichos = F.bichos.filter(b => !b.foi); F.perigo = perto;
    if (j.cao && perto) { F.caoA += difAng(Math.atan2(perto.y, perto.x), F.caoA) * Math.min(1, dt * 5); if ((latido -= dt) <= 0) { latido = 2.4; Som.late(); } }
    if (j.vida <= 0) return caiu();
    if (F.queda) { if ((F.fimEm -= dt) <= 0) amanhece(); }
    else if (!n.gigante && F.resta <= 0 && !F.bichos.length) amanhece();
  }

  // ---------- desenho ----------
  function desenhaGigante(b) {
    if (b.some > 0) { const x = X(b.x), y = Y(b.y); for (let i = 0; i < 3; i++) disco('#57a3b8', x, y, 26 - i * 7 + Math.sin(F.t * 5 + i) * 3, 7 - i * 2); return; }
    const x = X(b.x), y = Y(b.y), c = b.quente ? '#8a4a76' : '#4b2f63';
    for (let k = 0; k < 6; k++) { const s = k < 3 ? -1 : 1, i = k % 3; for (let q = 0; q < 14; q++) { const px = x + s * (20 + i * 7 + q * 1.4 + Math.sin(F.t * 2 + k + q * .4) * q * .55), py = y + 4 - q * (3.2 - i * .7); disco(COR.k, px, py, 6.5 - q * .36, 6 - q * .34); } for (let q = 0; q < 14; q++) { const px = x + s * (20 + i * 7 + q * 1.4 + Math.sin(F.t * 2 + k + q * .4) * q * .55), py = y + 4 - q * (3.2 - i * .7); disco(c, px, py, 5.2 - q * .33, 4.8 - q * .32); if (q % 3 === 1) R('#b06a8f', px - s, py, 2, 1); } }
    disco(COR.k, x, y - 12, 26, 24); disco(c, x, y - 12, 24, 22); disco('#2c1c45', x + 3, y + 2, 21, 8); for (let i = 0; i < 9; i++) R('#7a4f8f', x - 17 + acaso(i) * 32, y - 30 + acaso(i + 9) * 12, 2, 1);
    disco('#57a3b8', x, y + 9, 30, 3); R('#d9f1e8', x - 24, y + 8, 48);
  }
  function olhoGigante(b) {
    if (b.some > 0) return; const x = X(b.x), y = Y(b.y) - 14, a = Math.atan2(-b.y - 40, -b.x);
    if (b.quente > .5 && F.t % .5 < .2) { R('#ffd75e', x - 11, y, 22, 2); return; }
    disco(COR.k, x, y, 13, 10); disco('#ffe9a0', x, y, 12, 9); disco('#ef8a3c', x + Math.cos(a) * 4, y + Math.sin(a) * 3, 6, 6); R(COR.k, x + Math.cos(a) * 5 - 1, y + Math.sin(a) * 3 - 5, 3, 10); R('#ffffff', x - 6, y - 5, 3, 2);
  }
  function desenha() {
    const t = calmo.matches ? 0 : F.t, tr = calmo.matches ? 0 : F.treme, cx = cam.x, cy = cam.y; cam.x += Math.sin(F.t * 70) * tr * 4; cam.y += Math.cos(F.t * 63) * tr * 3;
    mar(t); const dia = F.fase === 'dia', noiteOn = F.fase === 'noite' || F.fase === 'manha' || F.fase === 'caiu';
    for (const p of PEDRAS) if (dia) { disco('#4fa7b5', X(p.x), Y(p.y) - 1, 10, 3); sprite(S.pedra, X(p.x), Y(p.y)); }
    if (dia) for (const i of F.itens) {
      const x = X(i.x), y = Y(i.y) + Math.round(Math.sin(t * 2 + i.s)); if (x < -30 || y < -30 || x > Tela.w + 30 || y > Tela.h + 40) continue;
      if (i.tipo === 'peixe') { disco('#1a5673', x, y, 17, 9); for (let k = 0; k < 5; k++) { const a = t * .9 + k * 1.26; peixinho(x + Math.cos(a) * 10, y + Math.sin(a) * 5, Math.sin(a) > 0); } }
      else if (i.tipo === 'destroco') { disco('#1a5673', x, y - 3, 21, 9); sprite(S.destroco, x, y); if (t % 1.6 < 1) R('#c4e6e3', x + 6, y - 14 - t % 1.6 * 8, 2, 2); }
      else { disco('#57a3b8', x, y, 8, 2); sprite(S[{ madeira: 'tabua', oleo: 'barril', garrafa: 'garrafa' }[i.tipo]], x, y); if ((t + i.s) % 2 < .25) { R('#ffffff', x + 3, y - 8, 1, 3); R('#ffffff', x + 2, y - 7, 3); } }
    }
    for (const b of F.bichos) if (b.y < 0) bicho(b);
    if (F.barco && dia && F.barco.y < 0) barco(t);
    desenhaIlha(t);
    if (F.fase !== 'dia') sprite(S.barco, X(84), Y(26) + Math.round(Math.sin(t * 1.5)));
    if (F.fase === 'noite') for (const q of F.estacas) if (!q.foi) { const x = X(Math.cos(q.a) * RX * 1.16), y = Y(Math.sin(q.a) * RY * 1.16); for (const k of [-5, 0, 5]) { R(COR.k, x + k - 1, y - 9, 4, 11); R(COR.n, x + k, y - 8, 2, 9); R(COR.w, x + k, y - 10, 1, 2); } }
    desenhaFarol(t, F.j.vida, F.fase !== 'dia' || escuro > .3);
    if (F.j.cao && F.fase !== 'titulo') { const a = F.fase === 'noite' ? F.caoA : 1.9; sprite(S.cao, X(Math.cos(a) * 37), Y(Math.sin(a) * 22 + 7) - (latido > 2.2 ? 2 : 0), Math.cos(a) < 0); }
    if (F.barco && dia && F.barco.y >= 0) barco(t);
    for (const b of F.bichos) if (b.y >= 0) bicho(b);
    // luz
    const lum = [{ x: LAMPADA.x, y: LAMPADA.y, r: 30 }, { x: 25, y: -4, r: 17 }, { x: 0, y: -14, r: 24 }]; if (dia) lum.push({ x: F.barco.x, y: F.barco.y - 6, r: 34 });
    if (F.fase === 'titulo') { F.luz.ang = t * .45 + .4; Object.assign(F.luz, { meia: .24, alc: 230, forca: .9 }); }
    if (!dia || escuro > 0) ilumina(escuro, F.fase === 'titulo' || F.fase === 'noite' ? F.luz : null, F.fase === 'loja' || escuro > .3 ? lum : []);
    // o que brilha no escuro
    if (noiteOn) for (const b of F.bichos) { if (b.tipo === 'gigante') { olhoGigante(b); continue; } const x = X(b.x), y = Y(b.y), c = b.quente ? '#fff6c8' : b.tipo === 'casco' ? '#ef8a3c' : '#ff5a4a', h = { sombra: 6, enguia: 3, casco: 3 }[b.tipo]; R(c, x - 3, y - h, 2, 2); R(c, x + 2, y - h, 2, 2); if (b.vida < b.max) { R(COR.k, x - 7, y - 16, 14, 3); R(COR.y, x - 6, y - 15, Math.max(0, Math.round(12 * b.vida / b.max))); } }
    if (F.gigante && !(F.gigante.some > 0)) { const b = F.gigante, l = 50; R(COR.k, X(b.x) - l / 2 - 1, Y(b.y) - 45, l + 2, 5); R(COR.r, X(b.x) - l / 2, Y(b.y) - 44, Math.max(0, Math.round(l * b.vida / b.max)), 3); }
    for (const f of F.faiscas) R(f.v > .5 ? '#fff6c8' : f.v > .25 ? '#ffd75e' : '#ef8a3c', X(f.x), Y(f.y), f.v > .4 ? 2 : 1, f.v > .4 ? 2 : 1);
    if (F.fase === 'noite' && F.j.cao && F.perigo && F.t % .6 < .4) { const a = Math.atan2(F.perigo.y, F.perigo.x); texto('!', X(Math.cos(a) * 68), Y(Math.sin(a) * 52), COR.y); }
    if (dia) {
      const b = F.barco, x = X(0), y = Y(-20);
      if (x < 0 || y < 0 || x > Tela.w || y > Tela.h) { const a = Math.atan2(-20 - b.y, -b.x), r = 34, mx = X(b.x) + Math.cos(a) * r, my = Y(b.y - 6) + Math.sin(a) * r; for (const [cor, g] of [[COR.k, 1], [COR.y, 0]]) for (let i = 0; i < 9; i++) for (let l = -i * .6; l <= i * .6; l += .7) R(cor, mx - Math.cos(a) * i - Math.sin(a) * l - g, my - Math.sin(a) * i + Math.cos(a) * l - g, 1 + g * 2, 1 + g * 2); }
      if (F.puxa) { const p = F.puxa, px = X(b.x), py = Y(b.y) - 28; R(COR.k, px - 26, py - 1, 52, 9); R('#343a5c', px - 25, py, 50, 7); R('#4f8a4a', px + p.alvo - p.larg, py, p.larg * 2, 7); R('#8fd06a', px + p.alvo - p.larg, py, p.larg * 2, 2); R(COR.w, px + agulha(p) - 1, py - 3, 2, 13); for (let i = 0; i < p.vezes; i++) R(COR.y, px - 6 + i * 5, py + 11, 3, 3); }
    }
    for (const p of F.pops) texto(p.txt, X(p.x), Y(p.y) - (1.3 - p.v) * 14, p.cor);
    cam.x = cx; cam.y = cy;
  }
  function barco(t) { const b = F.barco, x = X(b.x), y = Y(b.y) + Math.round(Math.sin(t * 2.4)), v = Math.hypot(b.vx, b.vy); disco('#1a5673', x, y + 1, 12, 3); if (v > 12) for (let i = 1; i < 5; i++) R('#d9f1e8', x - b.vx / v * (i * 6 + 5) + Math.sin(t * 9 + i) * 2, y - b.vy / v * i * 5, 6 - i, 1); sprite(S.barco, x, y + 2, b.vira); b.carga.slice(0, 4).forEach((c, i) => R({ madeira: COR.n, oleo: COR.o, pecas: COR.a, peixe: '#7fc7d9' }[c], x + (b.vira ? 5 : -8) + (i % 2) * 4 * (b.vira ? -1 : 1), y - 6 - (i > 1 ? 3 : 0), 3, 2)); }
  function bicho(b) {
    if (b.tipo === 'gigante') return desenhaGigante(b); const x = X(b.x), y = Y(b.y);
    if (b.tipo === 'enguia') { for (let q = b.rastro.length - 1; q >= 0; q -= 2) disco(COR.k, X(b.rastro[q][0]), Y(b.rastro[q][1]), 5 - q * .1, 4 - q * .08); for (let q = b.rastro.length - 1; q >= 0; q -= 2) disco(b.quente ? '#d98aa0' : '#3aa38c', X(b.rastro[q][0]), Y(b.rastro[q][1]) - 1, 3.8 - q * .09, 3 - q * .07); return; }
    disco('#57a3b8', x, y, 9 + Math.sin(F.t * 5 + b.s) * 2, 2); sprite(S[b.tipo], x, y + 1 - (Math.floor(F.t * 6 + b.s) % 2));
  }

  // ---------- painel de cima ----------
  const CORACAO = '<svg viewBox="0 0 11 10" class="$"><path d="M1 1h3v1h3V1h3v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1z"/></svg>'; let hudAntes = '';
  function hud() {
    const j = F.j, d = F.fase === 'dia'; if (!d && F.fase !== 'noite') return;
    $('tempo').style.setProperty('--v', Math.max(0, d ? F.resta / AJUSTE.dia * 100 : 100 - F.resta / F.noite.dura * 100)); if (!d) $('oleo').style.setProperty('--v', F.oleo / F.tanque * 100);
    const c = d ? F.barco.carga : [], fase = d ? (F.resta < 15 ? 'Está escurecendo!' : `Dia ${j.dia}`) : F.noite.gigante && F.resta < 0 ? 'Derrote o gigante' : `Noite ${j.dia}`;
    const carga = d ? `Barco: ${c.length} de ${j.vela ? 9 : 6}` : '', s = [fase, carga, j.vida, d].join('|'); if (s === hudAntes) return; hudAntes = s;
    $('fase').textContent = fase; $('estado').className = d && F.resta < 15 ? 'aviso' : ''; $('carga').textContent = carga; $('oleo-l').hidden = d; $('carga').hidden = !d;
    $('vidas').innerHTML = [1, 2, 3, 4, 5].map(i => CORACAO.replace('$', i <= j.vida ? 'tem' : '')).join(''); $('vidas').setAttribute('aria-label', `${j.vida} de 5 corações`);
  }

  // ---------- entrada ----------
  const pos = e => { ponteiro.x = e.clientX * Tela.dpr / Tela.k; ponteiro.y = e.clientY * Tela.dpr / Tela.k; };
  Tela.el.addEventListener('pointerdown', e => { if (F.puxa) return acao(); if (ponteiro.on) return; ponteiro.on = true; ponteiro.id = e.pointerId; ponteiro.mouse = e.pointerType === 'mouse'; pos(e); try { Tela.el.setPointerCapture(e.pointerId); } catch {} });
  Tela.el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !ponteiro.on) { ponteiro.mouse = true; pos(e); } else if (ponteiro.on && e.pointerId === ponteiro.id) pos(e); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === ponteiro.id) ponteiro.on = false; });
  addEventListener('pointerdown', () => Som.acorda(), true);
  const fb = $('foco'); fb.addEventListener('pointerdown', e => { e.preventDefault(); focoBotao = true; try { fb.setPointerCapture(e.pointerId); } catch {} }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) fb.addEventListener(n, () => { focoBotao = false; });
  $('acao').addEventListener('pointerdown', e => { e.preventDefault(); acao(); }); for (const b of [fb, $('acao')]) b.addEventListener('contextmenu', e => e.preventDefault());
  $('acao').addEventListener('click', e => { if (e.detail === 0) acao(); });
  const MAPA = { arrowleft: 'esq', a: 'esq', arrowright: 'dir', d: 'dir', arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', ' ': 'foco' };
  addEventListener('keydown', e => {
    Som.acorda(); if (e.key === 'Escape' || e.key === 'p') return pausa(); const m = MAPA[e.key.toLowerCase()]; if (!m || F.pausado || F.fase === 'titulo') return;
    if (e.target.closest?.('button')) e.target.blur(); e.preventDefault(); if (m !== 'foco') ponteiro.mouse = false; tecla[m] = true; if (m === 'foco' && !e.repeat) acao();
  });
  addEventListener('keyup', e => { const m = MAPA[e.key.toLowerCase()]; if (m) tecla[m] = false; });
  addEventListener('blur', () => { for (const k in tecla) tecla[k] = false; ponteiro.on = focoBotao = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
  $('comecar').onclick = () => { Som.clique(); $('comecar').blur(); comeca(novo()); }; $('continuar').onclick = () => { Som.clique(); $('continuar').blur(); comeca(le() || novo()); }; $('pausar').onclick = () => { $('pausar').blur(); pausa(); };
  const bs = () => { $('som').textContent = Som.on ? 'Som ligado' : 'Som desligado'; }; $('som').onclick = () => { Som.alterna(); bs(); }; bs();

  F.passo = dt => {
    if (!F.pausado) {
      F.t += dt; F.treme = Math.max(0, F.treme - dt * 1.8); if (F.fase === 'dia') atualizaDia(dt); else if (F.fase === 'noite') atualizaNoite(dt);
      F.pops = F.pops.filter(p => (p.v -= dt) > 0); F.faiscas = F.faiscas.filter(f => { f.y -= dt * 14; return (f.v -= dt) > 0; });
    } else if (F.fase === 'loja') F.t += dt;
    if (F.fase === 'titulo') { cam.x = 0; cam.y = -22; } if (F.fase === 'loja') { cam.x += (0 - cam.x) * dt * 3; cam.y += (-16 - cam.y) * dt * 3; escuro = Math.min(.7, escuro + dt * .4); }
  };
  F.desenha = desenha; F.acao = acao;
  let antes = performance.now(); requestAnimationFrame(function q(a) { const dt = Math.min(.05, Math.max(0, (a - antes) / 1000)); antes = a; F.passo(dt); desenha(); hud(); requestAnimationFrame(q); });
  document.fonts?.load('8px "Press Start 2P"').catch(() => {}); titulo();
}
