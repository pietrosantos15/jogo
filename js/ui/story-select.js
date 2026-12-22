/** Seleção de histórias: grade de capas + ficha da história escolhida. */
(function (E) {
  'use strict';
  const { make } = E.dom;
  let selected = null;

  function details(panel, story) {
    const { button } = E.screens;
    panel.textContent = '';
    panel.append(E.graphics.cover(story), make('h2', '', story.title), make('p', 'tagline', story.tagline));
    panel.append(make('p', 'desc', story.description));
    const cast = make('ul', 'cast');
    for (const id of story.cast) {
      const c = E.characters.get(id);
      const secret = story.available && id === 'livia' && !E.saves.endings(story.id).length;
      const li = make('li');
      const cv = E.graphics.portrait(id);
      if (secret || !story.available) cv.classList.add('shadow');
      li.append(cv, make('span', '', secret ? '???' : c.name));
      cast.append(li);
    }
    panel.append(cast);
    const foot = make('div', 'actions');
    if (!story.available) foot.append(make('p', 'soon', 'Em breve'));
    else {
      const save = E.saves.load(story.id), done = E.saves.endings(story.id).length;
      if (save) {
        const c = button('Continuar', () => E.game.play(story.id, save), 'btn main');
        c.dataset.play = '1';
        foot.append(c, button('Do início', () => E.game.play(story.id)));
      } else { const c = button('Começar', () => E.game.play(story.id), 'btn main'); c.dataset.play = '1'; foot.append(c); }
      foot.append(make('p', 'meta', done ? `Finais: ${done} de ${story.endings.length}` : story.duration));
    }
    panel.append(foot);
  }

  E.screens.add('historias', {
    passive: true,
    build(root, { catalog }) {
      E.screens.header(root, catalog ? 'Histórias' : 'Escolha uma história', '1 disponível, 5 a caminho');
      const body = make('div', 'body'), grid = make('div', 'grid'), panel = make('aside', 'panel');
      const all = E.stories.all().sort((a, b) => a.number - b.number);
      selected = selected || all[0].id;
      for (const s of all) {
        const card = make('button', `card${s.available ? '' : ' locked'}`);
        card.type = 'button';
        card.append(E.graphics.cover(s), make('b', '', s.title));
        if (!s.available) card.append(make('em', '', 'Em breve'));
        const pick = () => {
          selected = s.id;
          grid.querySelectorAll('.card').forEach((x) => x.setAttribute('aria-pressed', x === card));
          details(panel, s);
        };
        card.setAttribute('aria-pressed', s.id === selected);
        if (s.id === selected) card.dataset.first = '1';
        card.addEventListener('focus', () => { if (selected !== s.id) pick(); });
        card.addEventListener('click', () => {
          E.audio.unlock(); E.audio.sfx('clique');
          pick();
          const go = panel.querySelector('[data-play]');
          if (go) go.focus({ preventScroll: false });
          panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
        grid.append(card);
      }
      details(panel, E.stories.get(selected));
      body.append(grid, panel);
      root.append(body);
    },
  });
})(window.Escolares);
