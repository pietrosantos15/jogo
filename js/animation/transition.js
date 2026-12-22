/** Transições de tela em blocos de pixel (diagonal, íris e fade). */
(function (E) {
  'use strict';
  const COLS = 48, ROWS = 27;
  let canvas, ctx, running = Promise.resolve(), covered = false;

  function order(kind, x, y) {
    if (kind === 'iris') return 1 - Math.hypot((x - COLS / 2) / COLS, (y - ROWS / 2) / COLS) / 0.6;
    if (kind === 'fade') return ((x * 7 + y * 13) % 16) / 16;
    return (x + y) / (COLS + ROWS);
  }
  function run(kind, closing, ms) {
    canvas.style.display = 'block';
    const t0 = performance.now();
    return new Promise((done) => {
      const frame = () => {
        const t = Math.min(1, (performance.now() - t0) / ms);
        ctx.clearRect(0, 0, COLS, ROWS);
        ctx.fillStyle = '#17142a';
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          const o = order(kind, x, y) * 0.75;
          const k = E.clamp((t - o) / 0.25, 0, 1);
          if ((closing ? k : 1 - k) > ((x + y * 3) % 4) / 4 + 0.05) ctx.fillRect(x, y, 1, 1);
        }
        if (t < 1) return setTimeout(frame, 16);
        if (!closing) canvas.style.display = 'none';
        done();
      };
      frame();
    });
  }
  E.transition = {
    init(el) { canvas = el; canvas.width = COLS; canvas.height = ROWS; ctx = canvas.getContext('2d'); },
    get covered() { return covered; },
    async cover(kind = 'diagonal', ms = 420) { if (covered) return; covered = true; running = running.then(() => run(kind, true, ms)); await running; },
    async reveal(kind = 'diagonal', ms = 420) { if (!covered) return; covered = false; running = running.then(() => run(kind, false, ms)); await running; },
  };
})(window.Escolares);
