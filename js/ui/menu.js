/** Tela inicial. O fundo é o próprio palco do jogo, com a escola animada. */
(function (E) {
  'use strict';
  const { make } = E.dom;
  E.screens.add('menu', {
    root: true, passive: true,
    build(root) {
      const { button } = E.screens;
      const box = make('div', 'menu-box');
      const title = make('h1', 'logo');
      title.setAttribute('aria-label', 'Escolares');
      title.append(E.graphics.logo());
      const nav = make('nav');
      const last = E.saves.last();
      const save = last && E.stories.has(last) && E.saves.load(last);
      if (save) {
        const b = button('Continuar', () => E.game.play(last, save), 'btn main');
        b.append(make('small', '', save.chapter || E.stories.get(last).title));
        nav.append(b);
      }
      const play = button('Jogar', () => E.screens.open('historias'), save ? 'btn' : 'btn main');
      nav.append(play,
        button('Histórias', () => E.screens.open('historias', { catalog: true })),
        button('Configurações', () => E.screens.open('config')),
        button('Sobre', () => E.screens.open('sobre')));
      box.append(title, nav);
      root.append(box, make('p', 'version', `versão ${E.VERSION}`));
    },
  });

  /** Monta a escola animada atrás do menu. */
  E.menuBackdrop = function () {
    const finished = E.stories.all().some((s) => E.saves.endings(s.id).length);
    E.stage.setScenario('fachada', finished ? 'tarde' : 'manha', 262);
    E.audio.ambience('passaros');
    const s = E.stage;
    s.showActor('caio', { x: 508, face: 'rindo', pose: 'bandeja' });
    s.showActor('bia', { x: 560, face: 'feliz', pose: 'celular', flip: true });
    s.showActor('pietro', { x: 634, face: 'feliz', pose: 'bolso' });
    s.showActor('matheus', { x: 690, face: 'rindo', pose: 'solto', flip: true });
    s.actors.forEach((a) => { a.silent = true; });
    let t = 0, i = 0;
    const lines = [['caio', 'musica'], ['bia', 'exclama'], ['matheus', 'coracao'], ['pietro', 'duvida'], ['bia', 'pontos']];
    s.onTick = (dt) => { t += dt; if (t > 3600) { t = 0; const [who, k] = lines[i++ % lines.length]; const a = s.actor(who); if (a) { a.emote(k); a.hop = 1; } } };
  };
})(window.Escolares);
