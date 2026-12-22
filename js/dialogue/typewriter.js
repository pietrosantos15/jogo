/**
 * Texto progressivo.
 * Marcações aceitas no texto:
 *   *palavra*  destaque        ~palavra~  tremida
 *   {400}      pausa dramática de 400 ms
 */
(function (E) {
  'use strict';
  const PAUSE = { ',': 90, '.': 210, '!': 210, '?': 230, '…': 320, ':': 160, ';': 140, '—': 120 };

  function parse(text) {
    const out = [];
    let cls = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '*') { cls = cls === 'hl' ? '' : 'hl'; continue; }
      if (ch === '~') { cls = cls === 'shaky' ? '' : 'shaky'; continue; }
      if (ch === '{') { const end = text.indexOf('}', i); out.push({ pause: +text.slice(i + 1, end) }); i = end; continue; }
      out.push({ ch, cls });
    }
    return out;
  }

  class Typewriter {
    constructor(el) { this.el = el; this.run = 0; }

    /** Texto sem as marcações (histórico e leitores de tela). */
    static plain(text) { return text.replace(/\{\d+\}|[*~]/g, ''); }

    /** Digita o texto. onChar é chamado a cada letra visível. Resolve ao terminar. */
    type(text, { onChar, instant, isPaused } = {}) {
      const run = ++this.run;
      const items = parse(text);
      // Todas as letras já ocupam lugar (invisíveis): a linha não "pula" ao digitar.
      this.el.textContent = '';
      let word = null;
      for (const it of items) {
        if (it.pause !== undefined) continue;
        if (it.ch === ' ') { word = null; this.el.append(' '); continue; }
        if (!word) { word = document.createElement('span'); word.className = 'w'; this.el.append(word); }
        it.el = document.createElement('i');
        it.el.textContent = it.ch;
        if (it.cls) it.el.className = it.cls;
        word.append(it.el);
      }
      this.busy = true;
      this.finish = () => { items.forEach((it) => it.el && it.el.classList.add('on')); this.busy = false; };
      const speed = E.settings.SPEEDS[E.settings.get('textSpeed')];
      return new Promise((done) => {
        if (instant || !speed) { this.finish(); return done(); }
        let i = 0, wait = 0, last = performance.now(), n = 0;
        const frame = () => {
          if (run !== this.run || !this.busy) return done();
          const now = performance.now();
          let dt = Math.min(now - last, 100);
          last = now;
          if (isPaused && isPaused()) dt = 0;
          wait -= dt;
          while (wait <= 0 && i < items.length) {
            const it = items[i++];
            if (it.pause !== undefined) { wait += it.pause; continue; }
            if (it.el) { it.el.classList.add('on'); if (onChar && n++ % 2 === 0 && /[\p{L}\d]/u.test(it.ch)) onChar(it.ch); }
            const next = items[i];
            wait += speed + (PAUSE[it.ch] && next && !(next.ch && PAUSE[next.ch]) ? PAUSE[it.ch] : 0);
          }
          if (i >= items.length) { this.busy = false; return done(); }
          setTimeout(frame, 12);
        };
        frame();
      });
    }
    skip() { if (this.busy) this.finish(); }
    stop() { this.run++; this.busy = false; }
  }
  E.Typewriter = Typewriter;
})(window.Escolares);
