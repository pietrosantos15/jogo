/** Entrada central: decide para onde vai cada tecla, clique ou toque. */
(function (E) {
  'use strict';
  const { $ } = E.dom;
  const held = new Set();
  const LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'];
  const steer = () => E.explore.setDir((RIGHT.some((k) => held.has(k)) ? 1 : 0) - (LEFT.some((k) => held.has(k)) ? 1 : 0));

  function primary() {
    if (E.overlays.skipCard) { E.overlays.skipCard(); return; }
    if (E.overlays.choosing) return;
    if (E.dialogue.advance()) return;
    if (E.explore.active && E.explore.active.near) E.explore.interact();
  }

  E.input = {
    init() {
      addEventListener('keydown', (e) => {
        E.audio.unlock();
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const code = e.code, range = document.activeElement && document.activeElement.type === 'range';
        if (code === 'Escape') {
          e.preventDefault();
          if (E.screens.top) E.screens.back(); else if (E.game.playing) E.game.pause();
          return;
        }
        if (E.screens.top) {
          const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[code];
          const log = document.activeElement && document.activeElement.classList.contains('log');
          if (dir && !(range && dir[0]) && !log) { e.preventDefault(); E.screens.move(...dir); }
          return; // Enter/Espaço acionam o botão em foco naturalmente
        }
        if (!E.game.playing) return;
        if (E.overlays.choosing) {
          if (/^(Digit|Numpad)[1-9]$/.test(code)) { E.overlays.pick(+code.slice(-1) - 1); return; }
          if (code === 'ArrowUp' || code === 'KeyW') { e.preventDefault(); E.overlays.moveChoice(-1); return; }
          if (code === 'ArrowDown' || code === 'KeyS') { e.preventDefault(); E.overlays.moveChoice(1); return; }
          return;
        }
        if ([...LEFT, ...RIGHT].includes(code)) { e.preventDefault(); held.add(code); steer(); return; }
        if (code === 'Space' || code === 'Enter' || code === 'KeyE') {
          if (document.activeElement && document.activeElement.closest('#hud, .tools')) return;
          e.preventDefault();
          if (!e.repeat) primary();
        }
      });
      addEventListener('keyup', (e) => { held.delete(e.code); steer(); });
      addEventListener('blur', () => { held.clear(); steer(); });
      addEventListener('pointerdown', () => E.audio.unlock());

      // Clique em qualquer lugar da tela avança o diálogo.
      $('#game').addEventListener('click', (e) => {
        if (!E.game.playing || E.screens.top || e.target.closest('#hud, #choices, .tools, #prompt')) return;
        if (E.explore.active && !E.explore.active.busy) { // andar até onde clicou
          const r = $('#stage').getBoundingClientRect();
          if (e.clientY < r.bottom) E.explore.goTo(((e.clientX - r.left) / r.width) * E.WIDTH + E.stage.cameras.main.scrollX);
          return;
        }
        primary();
      });
      $('#prompt').addEventListener('click', (e) => { e.stopPropagation(); e.currentTarget.blur(); E.explore.interact(); });
      $('#hud-pause').addEventListener('click', (e) => { e.currentTarget.blur(); E.audio.sfx('clique'); E.game.pause(); });
      $('#hud-clues').addEventListener('click', (e) => { e.currentTarget.blur(); E.audio.sfx('clique'); E.screens.open('pistas'); });
      document.addEventListener('visibilitychange', () => { if (document.hidden) held.clear(); });
    },
  };
})(window.Escolares);
