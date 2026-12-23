/** Telas de configurações e sobre. */
(function (E) {
  'use strict';
  const { make } = E.dom;
  const row = (label, control) => { const r = make('div', 'row'); r.append(make('span', 'label', label), control); return r; };

  function slider(id, key, label) {
    const wrap = make('div', 'slider');
    const input = make('input');
    Object.assign(input, { type: 'range', min: 0, max: 100, step: 5, id, value: Math.round(E.settings.get(key) * 100) });
    input.setAttribute('aria-label', label);
    const out = make('output', '', `${input.value}%`);
    const paint = () => { out.textContent = `${input.value}%`; input.style.setProperty('--v', `${input.value}%`); };
    input.addEventListener('input', () => { E.audio.unlock(); E.settings.set(key, input.value / 100); paint(); });
    input.addEventListener('change', () => E.audio.sfx('clique'));
    paint();
    wrap.append(input, out);
    return wrap;
  }
  function options(list, value, onPick) {
    const wrap = make('div', 'segmented');
    for (const [v, label] of list) {
      const b = E.screens.button(label, () => { onPick(v); wrap.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }, 'seg');
      b.setAttribute('aria-pressed', v === value);
      wrap.append(b);
    }
    return wrap;
  }
  const yesNo = (key, after) => options([[true, 'Ligado'], [false, 'Desligado']], !!E.settings.get(key), (v) => { E.settings.set(key, v); if (after) after(); });

  E.screens.add('config', {
    build(root) {
      const { button } = E.screens;
      E.screens.header(root, 'Configurações');
      const body = make('div', 'body paper');
      body.append(
        row('Música', slider('vol-musica', 'music', 'Volume da música')),
        row('Efeitos', slider('vol-efeitos', 'sfx', 'Volume dos efeitos')),
        row('Velocidade do texto', options([['lento', 'Lenta'], ['normal', 'Normal'], ['rapido', 'Rápida'], ['instantaneo', 'Na hora']], E.settings.get('textSpeed'), (v) => E.settings.set('textSpeed', v))),
        row('Avançar sozinho', yesNo('auto', () => E.dialogue.syncTools())),
        row('Tremor de tela', yesNo('shake')),
      );
      if (document.documentElement.requestFullscreen) {
        body.append(row('Tela cheia', button(document.fullscreenElement ? 'Sair da tela cheia' : 'Entrar em tela cheia', (b) => {
          const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
          Promise.resolve(p).then(() => { b.firstChild.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Entrar em tela cheia'; })
            .catch(() => { b.firstChild.textContent = 'Não disponível aqui'; });
        }, 'btn small')));
      }
      if (!E.game.playing) {
        let armed = false;
        body.append(row('Progresso salvo', button('Apagar tudo', (b) => {
          if (!armed) { armed = true; b.firstChild.textContent = 'Clique de novo para confirmar'; b.classList.add('danger'); return; }
          E.saves.wipe();
          b.firstChild.textContent = 'Progresso apagado';
          b.disabled = true;
        }, 'btn small')));
      }
      root.append(body);
    },
  });

  E.screens.add('sobre', {
    passive: true,
    build(root) {
      E.screens.header(root, 'Sobre');
      const body = make('div', 'body paper');
      const text = make('div', 'about');
      text.append(
        make('p', '', 'Escolares é um jogo de histórias curtas sobre o que realmente importa na escola: os amigos, as fofocas, os romances e a fila da cantina.'),
        make('p', '', 'Arte, animações, trilha e efeitos sonoros são desenhados e tocados por código, na hora, direto no navegador.'),
      );
      const cast = make('ul', 'cast big');
      for (const c of E.characters.all().filter((x) => !x.hidden)) {
        const secret = c.id === 'julia' && !E.stories.all().some((s) => E.saves.endings(s.id).length);
        const li = make('li');
        const cv = E.graphics.portrait(c.id);
        const t = make('div');
        t.append(make('b', '', c.name), make('small', '', secret ? 'Capitã do 2º B. Cuidado com ela no jogo.' : c.bio));
        li.append(cv, t);
        cast.append(li);
      }
      const keys = make('dl', 'keys');
      for (const [k, v] of [['Espaço / Enter / clique', 'avançar e interagir'], ['← →  ou  A D', 'andar'], ['1, 2, 3', 'escolher resposta'], ['Esc', 'menu de pausa']]) keys.append(make('dt', '', k), make('dd', '', v));
      body.append(text, make('h2', '', 'Elenco'), cast, make('h2', '', 'Controles'), keys, make('p', 'credits', 'Feito com Phaser 3 (MIT) e as fontes Jersey 15 e VT323 (OFL). Personagens e escola fictícios.'));
      root.append(body);
    },
  });
})(window.Escolares);
