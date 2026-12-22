/** Sobreposições narrativas: escolhas, celular, cartela de capítulo, avisos. */
(function (E) {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  let toastTimer;

  E.overlays = {
    /** Mostra opções e devolve o índice escolhido. */
    choose(options, prompt) {
      const el = $('#choices');
      el.textContent = '';
      if (prompt) el.append(make('p', 'ask', prompt));
      return new Promise((done) => {
        options.forEach((label, i) => {
          const b = make('button', 'choice');
          b.type = 'button';
          b.append(make('kbd', '', String(i + 1)), make('span', '', label));
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            if (E.game.paused) return;
            E.audio.sfx('clique');
            this.closeChoices();
            done(i);
          });
          b.addEventListener('pointerenter', () => E.audio.sfx('foco'));
          el.append(b);
        });
        el.hidden = false;
      });
    },
    get choosing() { return !$('#choices').hidden; },
    pick(i) { const b = document.querySelectorAll('#choices .choice')[i]; if (b) b.click(); },
    moveChoice(dir) {
      const all = [...document.querySelectorAll('#choices .choice')];
      const i = all.indexOf(document.activeElement);
      all[i < 0 ? (dir > 0 ? 0 : all.length - 1) : (i + dir + all.length) % all.length].focus();
      E.audio.sfx('foco');
    },
    closeChoices() { const el = $('#choices'); el.hidden = true; el.textContent = ''; },

    /** Tela de celular com conversa. messages: [{ from:'eles'|'eu', text }] */
    async phone({ title, status = 'online', messages }) {
      const el = $('#phone');
      el.textContent = '';
      const head = make('header');
      head.append(make('span', 'avatar', title[0]), make('b', '', title), make('small', '', status));
      const list = make('div', 'msgs');
      el.append(head, list);
      el.hidden = false;
      E.audio.sfx('celular');
      for (const m of messages) {
        await E.wait(E.dialogue.fast ? 30 : 650);
        list.append(make('div', `msg ${m.from}`, m.text));
        list.scrollTop = 9999;
        E.audio.sfx('avancar');
      }
      await E.wait(E.dialogue.fast ? 30 : 500);
    },
    hidePhone() { $('#phone').hidden = true; },

    /** Cartela de capítulo. */
    async chapter(kicker, title, sub) {
      const el = $('#card');
      el.textContent = '';
      el.append(make('small', '', kicker), make('h2', '', title));
      if (sub) el.append(make('p', '', sub));
      el.hidden = false;
      const skip = new Promise((r) => { this.skipCard = r; });
      await Promise.race([E.wait(E.dialogue.fast ? 200 : 2900), skip]);
      this.skipCard = null;
      el.classList.add('out');
      await E.wait(E.dialogue.fast ? 50 : 320);
      el.hidden = true;
      el.classList.remove('out');
    },

    toast(title, text) {
      const el = $('#toast');
      el.textContent = '';
      el.append(make('b', '', title), make('span', '', text));
      el.hidden = false;
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
    },
    place(text) {
      const el = $('#place');
      el.textContent = text || '';
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    },
    bars(on) { $('#bars').classList.toggle('on', !!on); },
    clear() { this.closeChoices(); this.hidePhone(); $('#card').hidden = true; $('#toast').hidden = true; this.skipCard = null; document.body.classList.remove('cg'); this.bars(false); this.place(''); },
  };
  E.dom = { $, make };
})(window.Escolares);
