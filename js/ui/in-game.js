/** Telas usadas durante a história: pausa, pistas, histórico e final. */
(function (E) {
  'use strict';
  const { make } = E.dom;

  E.screens.add('pausa', {
    build(root) {
      const { button, open } = E.screens;
      const box = make('div', 'sheet');
      box.append(make('h1', '', 'Pausa'), make('p', 'sub', E.game.runner ? E.game.runner.state.chapter : ''));
      box.append(
        button('Continuar', () => E.screens.reset(null), 'btn main'),
        button('Pistas', () => open('pistas')),
        button('Histórico', () => open('historico')),
        button('Configurações', () => open('config')),
        button('Voltar ao menu', () => E.game.quit()),
        make('p', 'hint', 'Seu progresso é salvo sozinho.'),
      );
      root.append(box);
    },
  });

  E.screens.add('pistas', {
    build(root) {
      const { story, state } = E.game.runner;
      const total = Object.keys(story.clues).length;
      E.screens.header(root, 'Caderno de pistas', `${state.clues.length} de ${total}`);
      const body = make('div', 'body clues');
      if (!state.clues.length) body.append(make('p', 'empty', 'Nenhuma pista ainda. Preste atenção nas desculpas.'));
      for (const id of state.clues) {
        const n = make('article', 'note');
        n.append(make('b', '', story.clues[id].title), make('p', '', story.clues[id].text));
        body.append(n);
      }
      root.append(body);
    },
  });

  E.screens.add('historico', {
    build(root) {
      E.screens.header(root, 'Histórico');
      const body = make('div', 'body paper log');
      body.tabIndex = 0;
      for (const l of E.dialogue.log) {
        const p = make('p', l.kind);
        if (l.name) { const b = make('b', '', l.name); b.style.color = E.art.mix(l.color, '#1d1a33', 0.3); p.append(b, ' '); }
        p.append(l.text);
        body.append(p);
      }
      if (!E.dialogue.log.length) body.append(make('p', 'empty', 'Ainda não rolou nenhuma conversa.'));
      root.append(body);
      requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
    },
  });

  E.screens.add('final', {
    root: true, passive: true,
    build(root, { story, ending, state }) {
      const { button } = E.screens;
      const got = E.saves.endings(story.id);
      const box = make('div', 'ending');
      box.append(make('small', 'kicker', `Fim · ${story.title}`), make('h1', '', ending.title), make('p', 'epilogue', ending.text));
      const stats = make('dl', 'stats');
      const bond = state.vars.amizade || 0;
      for (const [k, v] of [
        ['Pistas', `${state.clues.length} de ${Object.keys(story.clues).length}`],
        ['Amizade', bond >= 4 ? 'Irmãos' : bond >= 2 ? 'Firme e forte' : bond >= 1 ? 'Sobreviveu' : 'Por um fio de lasanha'],
        ['Finais vistos', `${got.length} de ${story.endings.length}`],
      ]) { const d = make('div'); d.append(make('dt', '', k), make('dd', '', v)); stats.append(d); }
      box.append(stats);
      const list = make('ul', 'endings');
      for (const e of story.endings) list.append(make('li', got.includes(e.id) ? 'got' : '', got.includes(e.id) ? e.title : 'Final não descoberto'));
      box.append(list);
      const nav = make('nav');
      nav.append(button('Voltar ao menu', () => E.game.quit(), 'btn main'), button('Jogar de novo', () => E.game.play(story.id)), button('Outras histórias', () => E.game.quit('historias')));
      box.append(nav);
      root.append(box);
    },
  });
})(window.Escolares);
