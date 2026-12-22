/**
 * Gerenciador de telas (menu, seleção, configurações, pausa...).
 * E.screens.add('id', { build(root, params), backdrop, onBack })
 * As telas empilham: abrir configurações na pausa e voltar leva à pausa.
 */
(function (E) {
  'use strict';
  const { $, make } = E.dom;
  const defs = new Map();
  const stack = [];

  function button(label, onClick, cls = 'btn') {
    const b = make('button', cls);
    b.type = 'button';
    b.append(make('span', '', label));
    b.addEventListener('click', () => { E.audio.unlock(); E.audio.sfx('clique'); onClick(b); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') E.audio.sfx('foco'); });
    return b;
  }

  function render() {
    const host = $('#screens');
    host.textContent = '';
    const top = stack[stack.length - 1];
    E.game.paused = !!top && !defs.get(top.id).passive && E.game.playing;
    if (E.stage) E.stage.paused = E.game.paused;
    document.body.classList.toggle('in-screen', !!top);
    if (!top) return;
    const def = defs.get(top.id);
    const root = make('section', `screen ${top.id}`);
    root.setAttribute('role', 'dialog');
    def.build(root, top.params || {});
    host.append(root);
    const first = root.querySelector('[data-first]') || root.querySelector('button, input');
    if (first) first.focus({ preventScroll: true });
  }

  E.screens = {
    add: (id, def) => defs.set(id, def),
    button,
    get top() { return stack.length ? stack[stack.length - 1].id : null; },
    open(id, params) { stack.push({ id, params }); render(); },
    /** Troca a pilha inteira por uma tela só. */
    reset(id, params) { stack.length = 0; if (id) stack.push({ id, params }); render(); },
    refresh: render,
    back() {
      const top = stack[stack.length - 1];
      if (!top || defs.get(top.id).root) return false;
      E.audio.sfx('voltar');
      stack.pop();
      render();
      return true;
    },
    /** Navegação por setas entre botões, pela posição na tela. */
    move(dx, dy) {
      const items = [...document.querySelectorAll('#screens button:not(:disabled), #screens input')];
      const cur = document.activeElement;
      if (!items.includes(cur)) { if (items[0]) items[0].focus(); return; }
      const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
      let best = null, score = Infinity;
      for (const it of items) {
        if (it === cur) continue;
        const b = it.getBoundingClientRect(), x = b.left + b.width / 2 - ax, y = b.top + b.height / 2 - ay;
        const along = x * dx + y * dy, across = Math.abs(x * dy) + Math.abs(y * dx);
        if (along <= 4) continue;
        const s = along + across * 2.2;
        if (s < score) { score = s; best = it; }
      }
      if (best) { best.focus(); E.audio.sfx('foco'); }
    },
    header(root, title, sub) {
      const h = make('header', 'bar');
      const back = button('Voltar', () => this.back(), 'btn small');
      const t = make('div', 'titles');
      t.append(make('h1', '', title));
      if (sub) t.append(make('p', '', sub));
      h.append(back, t);
      root.append(h);
    },
  };
})(window.Escolares);
