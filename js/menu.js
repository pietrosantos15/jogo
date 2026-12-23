/* Menu inicial, seleção de histórias e controle da história em andamento. */
{
  const M = Motor, CHAVE = 'recreio-progresso';
  let salvo = {}; try { salvo = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch {}
  const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch {} };
  let atual = null, rodada = 0;

  function mostra(tela) {
    rodada++; M.limpa(); M.aoPausar = null; atual = null;
    $('inicio').hidden = tela !== 'inicio'; $('selecao').hidden = tela !== 'selecao'; $('hud').hidden = tela !== 'jogo';
    document.body.classList.toggle('jogando', tela === 'jogo');
    document.body.classList.toggle('escolhendo', tela === 'selecao');
  }
  function inicio() {
    mostra('inicio');
    const ids = ['maria', 'laura', 'matheus', 'julia', 'pietro'];
    const a = M.monta({ fundo: 'patio', titulo: true, atores: Object.fromEntries(ids.map((id, i) => [id, { y: 412, dir: i < 3 ? 1 : -1, pose: ['parado', 'bracos', 'galinha', 'galinha', 'come'][i], rosto: i === 2 || i === 3 ? 'rindo' : 'feliz', tam: 1.12 }])),
      atualiza() { ids.forEach((id, i) => { a[id].x = M.W / 2 + (i - 2) * Math.min(125, (M.W - 100) / 5); }); } });
    $('jogar').focus({ focusVisible: false });
  }

  function selecao() {
    mostra('selecao'); M.cena = null; $('selecao').scrollTop = 0;
    $('cartoes').replaceChildren(...Historias.map((h, i) => {
      const b = document.createElement('button'), tela = document.createElement('canvas'), s = document.createElement('span'), forte = document.createElement('strong');
      tela.width = 640; tela.height = 400; b.className = 'cartao'; const c = tela.getContext('2d');
      forte.textContent = h.titulo || `História ${i + 1}`; s.append(forte);
      if (h.emBreve) {
        b.disabled = true; c.fillStyle = '#a82f1e'; c.fillRect(0, 0, 640, 400);
        c.fillStyle = '#c93c28'; c.strokeStyle = '#7d1f12'; c.lineWidth = 12; c.beginPath(); c.arc(320, 170, 58, Math.PI, 0); c.lineTo(378, 200); c.moveTo(262, 170); c.lineTo(262, 200); c.stroke();
        c.fillStyle = '#ffc62e'; c.beginPath(); c.roundRect(230, 185, 180, 135, 22); c.fill(); c.stroke(); c.fillStyle = '#7d1f12'; c.beginPath(); c.arc(320, 240, 16, 0, 7); c.fill(); c.fillRect(313, 245, 14, 38);
        s.append('Em breve');
      } else {
        b.classList.add('aberta'); h.capa(c); const g = salvo[h.id] || {}; s.append(h.resumo);
        const e = document.createElement('em'); e.textContent = g.parte ? 'Continuar de onde parou' : g.melhor ? `Melhor resultado: ${g.melhor} de 3 estrelas` : 'Jogar agora'; s.append(e);
        b.onclick = () => { Som.clique(); joga(h); };
      }
      b.append(tela, s); return b;
    }));
    $('cartoes').querySelector('.aberta').focus({ focusVisible: false, preventScroll: true });
  }

  async function joga(h, desde) {
    mostra('jogo'); document.activeElement?.blur(); atual = h;
    const esta = rodada, g = salvo[h.id] ||= {}; g.notas ||= [];
    let i = desde ?? g.parte ?? 0; if (!i) g.notas = [];
    M.aoPausar = () => M.pausa(r => r === 'sair' ? selecao() : joga(h, i));
    for (; i < h.partes.length; i++) {
      g.parte = i; grava();
      const n = await h.partes[i](); if (esta !== rodada) return;
      if (n) g.notas[i] = n; M.limpa();
    }
    const notas = g.notas.filter(Boolean), total = Math.max(1, Math.round(notas.reduce((s, n) => s + n, 0) / notas.length));
    g.parte = 0; g.melhor = Math.max(g.melhor || 0, total); grava(); Som.vitoria(); M.aoPausar = null;
    const corpo = document.createElement('div'), est = document.createElement('div'), p = document.createElement('p'); p.textContent = h.fim; est.className = 'estrelas';
    est.innerHTML = [1, 2, 3].map(k => `<svg viewBox="0 0 24 24" class="${k <= total ? 'tem' : ''}"><path d="m12 2 3 6.600 7 .8-5.200 4.800 1.500 7-6.300-3.600-6.300 3.600 1.500-7L2 9.400l7-.8z"/></svg>`).join('');
    est.setAttribute('role', 'img'); est.setAttribute('aria-label', `${total} de 3 estrelas`); corpo.append(est, p);
    const r = await M.painel(h.titulo, 'Fim!', corpo, [['Escolher outra história', 'menu'], ['Jogar de novo', 'denovo']]);
    if (esta !== rodada) return; r === 'menu' ? selecao() : joga(h, 0);
  }

  const botaoSom = () => { $('som').textContent = Som.ligado ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', Som.ligado); };
  $('som').onclick = () => { Som.alterna(); botaoSom(); $('som').blur(); }; botaoSom();
  $('jogar').onclick = () => { Som.clique(); selecao(); };
  $('voltar').onclick = () => { Som.clique(); inicio(); };
  $('pausar').onclick = () => { $('pausar').blur(); M.aoPausar?.(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && atual) M.aoPausar?.(); });
  inicio();
}
