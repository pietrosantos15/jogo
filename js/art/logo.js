/** Logo do jogo e capas das histórias, tudo em pixel art. */
(function (E) {
  'use strict';
  const { PixelCanvas, mix } = E.art;

  /* Letras em grade 9x11; cada item é [x, y, largura, altura]. */
  const GLYPHS = {
    E: [[0, 0, 3, 11], [0, 0, 8, 3], [0, 4, 7, 3], [0, 8, 8, 3]],
    S: [[1, 0, 8, 3], [0, 1, 3, 5], [1, 4, 7, 3], [6, 5, 3, 5], [0, 8, 8, 3]],
    C: [[1, 0, 8, 3], [0, 1, 3, 9], [1, 8, 8, 3]],
    O: [[1, 0, 9, 11], [0, 1, 11, 9]],
    L: [[0, 0, 3, 11], [0, 8, 8, 3]],
    A: [[1, 0, 7, 3], [0, 1, 3, 10], [6, 1, 3, 10], [0, 5, 9, 3]],
    R: [[0, 0, 8, 3], [0, 0, 3, 11], [6, 1, 3, 5], [0, 5, 8, 2], [4, 6, 3, 3], [6, 8, 3, 3]],
  };
  const LOGO = { w: 224, h: 66 };

  function paintLogo(pc) {
    const word = 'ESCOLARES', S = 2;
    const ink = '#2a1838', extrude = '#a8323c';
    const tops = ['#fff3c0', '#ffe07a', '#ffc53d', '#f79a2f'];
    let x = 8;
    const letters = [...word].map((ch, i) => {
      const w = ch === 'O' ? 11 : ch === 'E' || ch === 'L' ? 8 : 9;
      const l = { ch, x, y: 10 + [0, 2, -1, -3, 1, -1, 2, 0, -2][i], w };
      x += w * S + 5;
      return l;
    });
    const each = (dx, dy, grow, c) => letters.forEach((l) => GLYPHS[l.ch].forEach(([a, b, w, h]) =>
      pc.rect(l.x + a * S + dx - grow, l.y + b * S + dy - grow, w * S + grow * 2, h * S + grow * 2, c)));
    for (let d = 6; d >= 0; d--) each(0, d, 3, ink);
    for (let d = 5; d >= 1; d--) each(0, d, 1, extrude);
    each(0, 0, 1, '#7c1c30');
    letters.forEach((l) => {
      GLYPHS[l.ch].forEach(([a, b, w, h]) => {
        for (let j = 0; j < h * S; j++) {
          const t = (b * S + j) / 22;
          pc.rect(l.x + a * S, l.y + b * S + j, w * S, 1, tops[Math.min(3, Math.floor(t * 4))]);
        }
        if (b === 0) pc.rect(l.x + a * S, l.y, w * S, 1, '#ffffff');
      });
      if (l.ch === 'O') { // o "O" é o relógio da escola
        const cx = l.x + 11, cy = l.y + 11;
        pc.at(0, 0, 1).ellipse(cx, cy, 8, 8, '#7c1c30').ellipse(cx, cy, 7, 7, '#fffaf0');
        for (const [a, b] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) pc.rect(cx + a - 0.5, cy + b - 0.5, 1, 1, ink);
        pc.rect(cx - 1, cy - 5, 2, 6, ink).rect(cx - 1, cy - 1, 5, 2, '#e5533d');
      }
    });
    // lápis sublinhando
    const y = 48;
    pc.rect(14, y - 1, 184, 9, ink).rect(16, y, 12, 7, '#ff8fa8').rect(16, y, 12, 2, '#ffc0cc').rect(28, y, 7, 7, '#cfd6e4').rect(30, y, 1, 7, '#8fa0b4').rect(33, y, 1, 7, '#8fa0b4');
    pc.rect(35, y, 150, 2, '#5fc4c0').rect(35, y + 2, 150, 3, '#2f8f9d').rect(35, y + 5, 150, 2, '#1f6270');
    pc.at(0, 0, 1).poly([[185, y - 1], [185, y + 8], [208, y + 3.5]], ink).poly([[185, y], [185, y + 7], [204, y + 3.5]], '#f2cfa0').poly([[196, y + 2], [196, y + 5], [205, y + 3.5]], ink);
    const text = 'HISTORIAS DE CORREDOR';
    E.kit.text(pc, text, Math.round(110 - E.kit.textWidth(text) / 2), y + 1, '#fff6dc');
  }

  /** Capa 144x92 a partir da ficha `cover` da história. */
  function paintCover(pc, cover, locked) {
    const sc = E.scenarios.get(cover.scenario);
    for (const part of ['sky', 'paint', 'front']) {
      if (!sc[part]) continue;
      const layer = new PixelCanvas(sc.width, E.HEIGHT);
      sc[part](layer, cover.time);
      pc.blit(layer, 0, 0, { sx: cover.x, sy: 92, sw: pc.w, sh: pc.h });
    }
    const all = [[0, 0], [pc.w, 0], [pc.w, pc.h], [0, pc.h]];
    pc.at(0, 0, 1);
    if (cover.tint) pc.poly(all, cover.tint[0], { alpha: cover.tint[1] });
    pc.poly(all, '#17142a', { alpha: locked ? 0.3 : 0.12 });
    for (const [id, face, x, flip] of cover.portraits) {
      const p = E.characterArt.portrait(id, { face });
      const y = pc.h - p.h + 2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) pc.blit(p, x - 14 + dx, y + dy, { flip, tint: '#fff3d6' });
      pc.blit(p, x - 14, y, { flip });
    }
    if (locked) pc.poly(all, mix(cover.tint[0], '#17142a', 0.6), { alpha: 0.42 });
  }

  const cached = new Map();
  const memo = (key, w, h, paint) => {
    if (!cached.has(key)) { const pc = new PixelCanvas(w, h); paint(pc); cached.set(key, pc.toCanvas()); }
    const src = cached.get(key), c = document.createElement('canvas');
    c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0);
    return c;
  };
  E.graphics = {
    logo: () => memo('logo', LOGO.w, LOGO.h, paintLogo),
    cover: (story) => memo(`cover:${story.id}`, 144, 92, (pc) => paintCover(pc, story.cover, !story.available)),
    portrait: (id, face = 'feliz') => memo(`p:${id}:${face}`, E.characterArt.PORTRAIT.w, E.characterArt.PORTRAIT.h, (pc) => pc.blit(E.characterArt.portrait(id, { face }), 0, 0)),
  };
})(window.Escolares);
