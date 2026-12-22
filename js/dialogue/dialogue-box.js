/** Caixa de diálogo: nome, retrato animado, texto progressivo, histórico, auto e pular. */
(function (E) {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const portraits = new Map();

  function portraitCanvas(id, face, blink, talk) {
    const key = `${id}:${face}:${+blink}:${+talk}`;
    if (!portraits.has(key)) portraits.set(key, E.characterArt.portrait(id, { face, blink, talk }).toCanvas());
    return portraits.get(key);
  }

  const box = {
    log: [],
    fast: false,

    init() {
      this.el = $('#dialogue');
      this.text = this.el.querySelector('.text');
      this.nameEl = this.el.querySelector('.name');
      this.canvas = this.el.querySelector('.portrait canvas');
      const P = E.characterArt.PORTRAIT;
      this.canvas.width = P.w; this.canvas.height = P.h;
      this.writer = new E.Typewriter(this.text);
      this.el.addEventListener('click', (e) => {
        const tool = e.target.closest('[data-tool]');
        if (!tool) return;
        e.stopPropagation();
        tool.blur();
        if (tool.dataset.tool === 'log') E.screens.open('historico');
        if (tool.dataset.tool === 'auto') { E.settings.set('auto', !E.settings.get('auto')); this.syncTools(); if (!this.writer.busy) this.scheduleAuto(); }
        if (tool.dataset.tool === 'skip') { this.setFast(!this.fast); if (this.fast) this.advance(true); }
      });
      setInterval(() => this.drawPortrait(), 90);
      this.syncTools();
    },

    syncTools() {
      this.el.querySelector('[data-tool=auto]').setAttribute('aria-pressed', !!E.settings.get('auto'));
      this.el.querySelector('[data-tool=skip]').setAttribute('aria-pressed', this.fast);
    },
    setFast(on) { this.fast = on; this.syncTools(); },

    drawPortrait() {
      if (this.el.hidden || !this.current || !this.current.who || E.game.paused) return;
      const t = performance.now();
      const talk = this.writer.busy && this.current.kind === 'fala' && Math.floor(t / 95) % 2 === 0;
      const src = portraitCanvas(this.current.who, this.current.face, t % 3400 < 140, talk);
      const c = this.canvas.getContext('2d');
      c.clearRect(0, 0, this.canvas.width, this.canvas.height);
      c.drawImage(src, 0, 0);
    },

    /** Mostra uma fala e espera o jogador avançar. */
    async say({ who, face = 'neutro', text, kind = 'fala' }) {
      const c = who ? E.characters.get(who) : null;
      this.current = { who, face, kind };
      this.el.hidden = false;
      this.el.className = `${kind}${who ? '' : ' no-portrait'}`;
      this.el.style.setProperty('--who', c ? c.color : '#5d5a70');
      this.nameEl.textContent = c ? c.name : '';
      this.nameEl.hidden = !c;
      this.drawPortrait();
      const plain = E.Typewriter.plain(text);
      $('#live').textContent = c ? `${c.name}: ${plain}` : plain;
      this.log.push({ name: c ? c.name : '', color: c ? c.color : '', text: plain, kind });
      if (this.log.length > 120) this.log.shift();
      if (kind === 'fala') E.stage.setTalking(who);

      const advanced = new Promise((resolve) => { this.resolve = resolve; });
      this.el.classList.remove('ready');
      const token = this.current;
      this.writer.type(text, {
        instant: this.fast,
        isPaused: () => E.game.paused,
        onChar: () => { if (c && kind === 'fala') E.audio.sfx('voz', 1, c.voice); },
      }).then(() => {
        if (this.current !== token) return;
        E.stage.setTalking(null);
        this.el.classList.add('ready');
        this.scheduleAuto(plain.length);
      });
      await advanced;
    },

    scheduleAuto(length = 40) {
      clearTimeout(this.autoTimer);
      if (!this.resolve || !(this.fast || E.settings.get('auto'))) return;
      const go = () => {
        if (E.game.paused) { this.autoTimer = setTimeout(go, 300); return; }
        if (this.fast || E.settings.get('auto')) this.finish();
      };
      this.autoTimer = setTimeout(go, this.fast ? 45 : 900 + length * 38);
    },

    /** Entrada do jogador: completa o texto ou passa para a próxima fala. */
    advance(fromSkip) {
      if (!this.resolve) return false;
      if (!fromSkip && this.fast) { this.setFast(false); return true; }
      if (this.writer.busy) { this.writer.skip(); return true; }
      E.audio.sfx('avancar');
      this.finish();
      return true;
    },
    finish() {
      clearTimeout(this.autoTimer);
      const r = this.resolve;
      this.resolve = null;
      if (r) r();
    },
    hide() {
      clearTimeout(this.autoTimer);
      this.resolve = null;
      this.current = null;
      if (this.writer) this.writer.stop();
      this.el.hidden = true;
      if (E.stage) E.stage.setTalking(null);
    },
  };
  E.dialogue = box;
})(window.Escolares);
