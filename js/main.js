/** Ponto de entrada: monta o Phaser, o layout e liga os sistemas. */
(function (E) {
  'use strict';
  const { $ } = E.dom;

  E.game = {
    playing: false,
    paused: false,
    runner: null,

    /** Começa (ou continua) uma história. */
    async play(storyId, save) {
      if (this.switching) return;
      this.switching = true;
      const story = E.stories.get(storyId);
      if (this.runner) this.runner.abort();
      E.audio.sfx('jogar');
      await E.transition.cover('iris', 520);
      this.resetOverlays();
      E.stage.onTick = null;
      E.dialogue.log.length = 0;
      E.dialogue.setFast(false);
      const runner = (this.runner = new E.StoryRunner(story));
      this.playing = true;
      E.screens.reset(null);
      $('#hud').hidden = false;
      this.switching = false;
      if (save) runner.state.clues = [...save.clues];
      this.syncHud();
      try {
        const ending = await runner.start(save);
        if (ending) await this.end(runner, ending);
      } catch (err) {
        console.error(err);
        this.quit();
      }
    },

    async end(runner, ending) {
      await E.transition.cover('iris', 900);
      this.resetOverlays();
      this.playing = false;
      $('#hud').hidden = true;
      E.stage.setScenario('fachada', 'tarde', 262);
      E.stage.showActor('pietro', { x: 610, face: 'rindo', pose: 'solto' });
      E.stage.showActor('matheus', { x: 668, face: 'feliz', pose: 'bolso', flip: true });
      E.audio.music('final');
      E.audio.ambience(null);
      E.audio.sfx('fim');
      E.screens.reset('final', { story: runner.story, ending, state: runner.state });
      await E.transition.reveal('fade', 600);
    },

    pause() { if (this.playing && !E.screens.top && !this.switching) E.screens.open('pausa'); },

    /** Sai da história e volta ao menu (opcionalmente já em outra tela). */
    async quit(screen) {
      if (this.switching) return;
      this.switching = true;
      if (this.runner) this.runner.abort();
      this.runner = null;
      await E.transition.cover('diagonal', 380);
      this.playing = false;
      this.resetOverlays();
      $('#hud').hidden = true;
      E.menuBackdrop();
      E.audio.music('menu');
      E.screens.reset('menu');
      if (screen) E.screens.open(screen);
      this.switching = false;
      await E.transition.reveal('diagonal', 380);
    },

    resetOverlays() { E.dialogue.hide(); E.overlays.clear(); },
    syncHud() { $('#hud-clues b').textContent = this.runner ? this.runner.state.clues.length : 0; },
  };

  /**
   * Layout: em telas largas, palco 16:9 inteiro. Em pé (celular), o palco mostra
   * o centro da cena no alto e a interface usa o espaço de baixo.
   * --u é o tamanho de 1 "pixel" da arte, em pixels da tela.
   */
  let tallScale = 0, focusX = 240;
  /** No modo em pé, desloca o palco para manter `x` (0 a 480) visível. */
  E.game.focus = function (x) {
    focusX = x;
    const half = tallScale ? innerWidth / tallScale / 2 : 240;
    const pan = tallScale ? (240 - E.clamp(x, half, E.WIDTH - half)) * tallScale : 0;
    $('#game').style.setProperty('--pan', `${pan}px`);
  };

  function layout() {
    const W = innerWidth, H = innerHeight, game = $('#game');
    const tall = H > W * 1.05;
    tallScale = 0;
    document.body.classList.toggle('tall', tall);
    if (tall) {
      const s = Math.min(W / 300, (H * 0.56) / E.HEIGHT);
      tallScale = s;
      game.style.width = `${W}px`; game.style.height = `${H}px`;
      game.style.setProperty('--u', `${Math.min(W / 236, 2.6)}px`);
      game.style.setProperty('--stage-w', `${E.WIDTH * s}px`);
      game.style.setProperty('--stage-h', `${E.HEIGHT * s}px`);
    } else {
      const s = Math.min(W / E.WIDTH, H / E.HEIGHT);
      game.style.width = `${E.WIDTH * s}px`; game.style.height = `${E.HEIGHT * s}px`;
      game.style.setProperty('--u', `${s}px`);
      game.style.setProperty('--stage-w', `${E.WIDTH * s}px`);
      game.style.setProperty('--stage-h', `${E.HEIGHT * s}px`);
    }
    E.game.focus(focusX);
  }

  async function boot() {
    layout();
    addEventListener('resize', layout);
    E.transition.init($('#transition'));
    E.dialogue.init();
    E.input.init();
    const scene = new E.StageScene();
    await new Promise((ready) => {
      scene.readyCallback = ready;
      new Phaser.Game({
        type: Phaser.AUTO, parent: 'stage', width: E.WIDTH, height: E.HEIGHT, pixelArt: true, roundPixels: true,
        backgroundColor: '#17142a', banner: false, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false, gamepad: false }, scale: { mode: Phaser.Scale.NONE }, scene,
      });
    });
    E.stage = scene;
    if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('16px "Escolares"'), E.wait(1500)]);
    layout();
    await E.transition.cover('fade', 1);
    E.menuBackdrop();
    E.audio.music('menu');
    E.screens.reset('menu');
    $('#boot').remove();
    await E.transition.reveal('iris', 700);
  }
  boot().catch((err) => { console.error(err); $('#boot').textContent = 'Não foi possível iniciar o jogo. Tente atualizar a página.'; });
})(window.Escolares);
