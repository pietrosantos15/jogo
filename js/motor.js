/* Motor: laço do jogo, câmera, entrada, diálogo e painéis. */
const $ = id => document.getElementById(id);
const Motor = (() => {
  const tela = $('palco');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const M = { t: 0, W: 960, H: 540, topo: 0, cena: null, teclas: { esq: false, dir: false }, aoAgir: null, pausado: false, treme: 0 };
  let tarefas = [], pops = [], falando = null, avancar = null, fecharPausa = null;

  function tamanho() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    // cada pixel do jogo ocupa um número inteiro de pixels da tela
    let k = Math.max(1, Math.round(w * d * PX / Math.max(560, 540 * w / h)));
    if (k > 1 && h * d / k * PX < 490) k--;
    M.lw = Math.ceil(w * d / k); M.lh = Math.ceil(h * d / k); M.W = M.lw * PX; M.H = M.lh * PX; M.topo = grade((540 - M.H) * .5);
    tela.style.width = M.lw * k / d + 'px'; tela.style.height = M.lh * k / d + 'px';
  }
  addEventListener('resize', tamanho); tamanho();

  // Esperas usam o relógio do jogo: param na pausa e somem ao sair da história.
  M.ate = fn => new Promise(ok => tarefas.push({ fn, ok }));
  M.espera = s => { let r = s; return M.ate(dt => (r -= dt) <= 0); };
  M.pop = (x, y, txt, cor = '#fff8e6', n = 1) => pops.push({ x, y, txt, cor, n, v: 1 });

  M.limpa = () => {
    tarefas = []; pops = []; falando = avancar = M.aoAgir = fecharPausa = null; M.pausado = false; M.treme = 0;
    M.teclas.esq = M.teclas.dir = false;
    for (const id of ['dialogo', 'painel', 'controles']) $(id).hidden = true;
    M.placar('');
  };

  /** cena: {fundo, atores:{id:{x,y,dir,pose,rosto}}, cam, atualiza(dt), meio(c), frente(c)} */
  M.monta = cena => {
    M.cena = Object.assign({ cam: 0, atores: {} }, cena);
    for (const id in M.cena.atores) M.cena.atores[id] = Object.assign({ id, y: 395, dir: 1, fase: Math.random() * 3 }, M.cena.atores[id]);
    return M.cena.atores;
  };
  /** Leva um ator até x; termina quando chega. */
  M.anda = (a, x, vel = 190, pose = 'correndo') => {
    a.pose = pose; a.dir = x > a.x ? 1 : -1;
    return M.ate(dt => { const f = x - a.x, p = vel * dt; if (Math.abs(f) <= p) { a.x = x; a.pose = 'parado'; return true; } a.x += Math.sign(f) * p; });
  };

  M.placar = (txt, valor, classe = '') => {
    const p = $('placar'), novo = txt + '|' + classe + '|' + (valor === undefined ? '' : 1);
    if (p.dataset.v !== novo) { p.dataset.v = novo; p.textContent = txt; p.className = classe; if (valor !== undefined) p.append(document.createElement('i')); }
    if (valor !== undefined) p.style.setProperty('--v', Math.max(0, Math.min(100, valor)));
  };

  function retrato(id, rosto) {
    Pixel.pinta($('retrato'), 32, 32, x => { x.fillStyle = ELENCO[id].fundo; x.fillRect(0, 0, 96, 96); boneco(x, { id, x: 45, y: 171, rosto, t: 1, semSombra: true }); });
  }
  M.fala = (id, texto, rosto = 'feliz') => new Promise(ok => {
    const a = M.cena?.atores[id]; if (a) a.rosto = rosto;
    retrato(id, rosto); $('quem').textContent = ELENCO[id].nome; $('opcoes').textContent = ''; $('seguir').hidden = false; $('dialogo').hidden = false;
    let n = 0, blip = 0; falando = id; $('texto').textContent = '';
    const letra = { fn: dt => { n = Math.min(texto.length, n + dt * 48); $('texto').textContent = texto.slice(0, n | 0); if (n - blip > 4) { blip = n; Som.fala(ELENCO[id].tom); } if (n >= texto.length) { falando = null; return true; } }, ok() {} };
    tarefas.push(letra);
    avancar = () => { if (n < texto.length) { n = texto.length; return; } falando = avancar = null; $('dialogo').hidden = true; Som.clique(); ok(); };
  });
  M.escolha = (id, pergunta, opcoes) => new Promise(ok => {
    retrato(id, 'sapeca'); $('quem').textContent = ELENCO[id].nome; $('texto').textContent = pergunta; $('seguir').hidden = true; $('dialogo').hidden = false;
    $('opcoes').replaceChildren(...opcoes.map((o, i) => { const b = document.createElement('button'); b.textContent = o; b.onclick = e => { e.stopPropagation(); Som.clique(); $('opcoes').textContent = ''; $('dialogo').hidden = true; ok(i); }; return b; }));
    $('opcoes').firstChild.focus({ focusVisible: false });
  });
  /** Painel central. botoes: [[texto, valor]]; devolve o valor clicado. corpo: texto ou elemento. */
  M.painel = (sobre, titulo, corpo, botoes) => new Promise(ok => {
    $('painel-sobre').textContent = sobre; $('painel-titulo').textContent = titulo; $('painel-corpo').replaceChildren(corpo);
    $('painel-botoes').replaceChildren(...botoes.map(([txt, valor], i) => { const b = document.createElement('button'); b.textContent = txt; if (!i) b.className = 'forte'; b.onclick = () => { Som.clique(); $('painel').hidden = true; b.blur(); ok(valor); }; return b; }));
    $('painel').hidden = false; $('painel-botoes').firstChild.focus({ focusVisible: false });
  });

  M.pausa = async aoEscolher => {
    if (M.pausado || !$('painel').hidden) return;
    M.pausado = true; M.teclas.esq = M.teclas.dir = false;
    fecharPausa = () => $('painel-botoes').firstChild.click();
    const r = await M.painel('', 'Pausa', '', [['Continuar', ''], ['Recomeçar esta parte', 'parte'], [Som.ligado ? 'Desligar o som' : 'Ligar o som', 'som'], ['Sair da história', 'sair']]);
    fecharPausa = null; M.pausado = false;
    if (r === 'som') { Som.alterna(); return M.pausa(aoEscolher); }
    if (r) aoEscolher(r);
    else if ($('opcoes').firstChild) $('opcoes').firstChild.focus();
  };
  M.aoPausar = null;

  // --- entrada ---
  const agir = () => { if (M.pausado || !$('painel').hidden) return; if (avancar) avancar(); else M.aoAgir?.(); };
  const LADO = { ArrowLeft: 'esq', a: 'esq', A: 'esq', ArrowRight: 'dir', d: 'dir', D: 'dir' };
  addEventListener('keydown', e => {
    Som.acorda();
    if (e.key === 'Escape') { if (fecharPausa) fecharPausa(); else M.aoPausar?.(); return; }
    if (LADO[e.key]) { M.teclas[LADO[e.key]] = true; return; }
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') {
      if (e.target.closest?.('button')) return;
      e.preventDefault(); if (!e.repeat) agir();
    }
  });
  addEventListener('keyup', e => { if (LADO[e.key]) M.teclas[LADO[e.key]] = false; });
  addEventListener('blur', () => { M.teclas.esq = M.teclas.dir = false; });
  addEventListener('pointerdown', () => Som.acorda(), true);
  tela.addEventListener('pointerdown', agir);
  $('dialogo').addEventListener('click', agir);
  for (const b of document.querySelectorAll('[data-tecla]')) {
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} M.teclas[b.dataset.tecla] = true; });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { M.teclas[b.dataset.tecla] = false; });
    b.addEventListener('contextmenu', e => e.preventDefault());
  }

  // --- laço ---
  function desenha() { if (M.cena) Pixel.pinta(tela, M.lw, M.lh, quadro); }
  function quadro(c) {
    const k = M.cena, cam = grade(k.cam);
    const tremor = calmo.matches ? 0 : M.treme, dx = grade(tremor * Math.sin(M.t * 60) * 9);
    c.translate(dx - cam, -M.topo);
    const v = { x0: cam - 12, x1: cam + M.W + 12, y0: M.topo, y1: M.topo + M.H, semPlaca: k.titulo && M.H < 700 };
    Cenarios[k.fundo](c, v, calmo.matches ? 0 : M.t);
    k.meio?.(c, v);
    for (const a of Object.values(k.atores).sort((a, b) => a.y - b.y)) if (!a.some) boneco(c, { ...a, t: M.t + a.fase, falando: falando === a.id });
    k.frente?.(c, v);
    for (const p of pops) {
      if (p.v < .3 && Math.floor(p.v * 25) % 2) continue; // pisca antes de sumir
      const meia = p.txt.length * 12 * p.n + 9;
      letreiro(c, p.txt, Math.max(cam + meia, Math.min(cam + M.W - meia, p.x)), p.y - (1 - p.v) * 50, p.cor, p.n);
    }
  }
  M.quadro = dt => {
    if (!M.pausado) {
      M.t += dt; M.treme = Math.max(0, M.treme - dt * 2);
      M.cena?.atualiza?.(dt);
      const agora = tarefas; tarefas = [];
      const ficam = agora.filter(q => { if (q.fn(dt)) { q.ok(); return false; } return true; });
      tarefas = ficam.concat(tarefas);
      pops = pops.filter(p => (p.v -= dt * 1.1) > 0);
    }
    desenha();
  };
  let antes = performance.now();
  requestAnimationFrame(function laco(agora) { const dt = Math.min(.05, Math.max(0, (agora - antes) / 1000)); antes = agora; M.quadro(dt); requestAnimationFrame(laco); });
  return M;
})();
