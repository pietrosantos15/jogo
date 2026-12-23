/**
 * Desenho dos personagens.
 * Um único desenho em "unidades" gera tanto o sprite de corpo inteiro quanto o
 * retrato da caixa de diálogo — por isso a aparência é sempre a mesma.
 *
 * Origem = centro do rosto. Queixo em y≈20, ombros em y≈27, pés em y≈118.
 * Todo mundo é desenhado virado para a direita (o jogo espelha quando precisa).
 */
(function (E) {
  'use strict';
  const { PixelCanvas, mix } = E.art;

  const SPRITE = { w: 72, h: 124, ox: 34, oy: 32, s: 0.75 };
  const PORTRAIT = { w: 92, h: 92, ox: 43, oy: 51, s: 1.4 };

  const SKINS = {
    clara:   { base: '#f7c9a3', dark: '#df9f7b', line: '#a9604c', blush: '#f0907f' },
    bege:    { base: '#f2c197', dark: '#d6976c', line: '#9a5a44', blush: '#e88872' },
    media:   { base: '#e8ad7d', dark: '#c98558', line: '#8b4f36', blush: '#dd7a62' },
    morena:  { base: '#c08154', dark: '#9b603b', line: '#623621', blush: '#b85a48' },
    escura:  { base: '#8f5a3c', dark: '#6f412b', line: '#40231a', blush: '#a04a40' },
  };

  /** Cria a rampa de três tons de um tecido/cabelo. */
  const ramp = (c, shine = 0.28) => ({ base: c, dark: mix(c, '#221a44', 0.32), light: mix(c, '#fff0c8', shine), line: mix(c, '#1a1426', 0.62) });

  /* ================= CABELOS ================= */
  /* Cada estilo tem `back` (atrás do corpo) e `front` (por cima do rosto). */

  const HAIR = {
    /** Cacheado bagunçado (Matheus). */
    cacheado: {
      back(p, h) { p.ellipse(-3, -8, 21, 19, h.dark, { line: h.line }); },
      front(p, h) {
        const curls = [[-18, -6, 6], [-19, -14, 6], [-14, -21, 7], [-5, -25, 8], [5, -25, 8], [14, -20, 7], [18, -13, 5]];
        for (const [x, y, r] of curls) p.ellipse(x, y, r, r, h.base, { line: h.line });
        p.blob([[-19, -8], [-15, -19], [0, -25], [14, -19], [17, -11], [9, -13], [2, -11], [-7, -13], [-13, -7]], h.base);
        for (const [x, y, r] of [[-11, -11, 4.5], [-3, -10, 5], [6, -12, 5], [13, -13, 4]]) p.ellipse(x, y, r, r, h.base, { line: h.dark });
        for (const [x, y] of [[-15, -20], [-5, -25], [6, -24], [-2, -16], [-11, -13], [13, -18]]) p.ellipse(x, y, 2.6, 1.6, h.light, { only: [h.base] });
      },
    },
    /** Liso, franja jogada pro lado (Pietro). */
    liso: {
      back(p, h) { p.blob([[-20, -4], [-19, -18], [-6, -27], [10, -25], [17, -14], [8, 0], [-13, 9], [-18, 6]], h.dark, { line: h.line }); },
      front(p, h) {
        p.blob([[-20, 0], [-21, -14], [-12, -26], [4, -28], [15, -22], [19, -11], [15, -12], [10, -17], [4, -10], [-8, -8], [-13, -3], [-15, 6], [-19, 6]], h.base, { line: h.line });
        p.poly([[-9, -20], [9, -23], [16, -16], [7, -20], [-6, -13]], h.light, { only: [h.base] });
        p.poly([[-13, -9], [2, -14], [11, -17], [4, -10], [-8, -8]], h.dark, { only: [h.base] });
        p.poly([[1, -28], [6, -33], [7, -27]], h.base, { line: h.line });
      },
    },
    /** Comprido e ondulado, com presilha (Lívia). */
    ondulado: {
      back(p, h) {
        p.blob([[-20, -10], [-10, -25], [8, -26], [18, -14], [19, 6], [22, 20], [18, 34], [21, 46], [11, 50], [0, 44], [-12, 51], [-23, 46], [-20, 34], [-25, 20], [-21, 6]], h.dark, { line: h.line });
        p.blob([[-22, 14], [-18, 20], [-19, 34], [-16, 46], [-21, 44], [-22, 30]], h.base, { only: [h.dark] });
      },
      front(p, h, d) {
        p.blob([[-20, 14], [-22, -2], [-19, -17], [-7, -27], [8, -27], [18, -17], [20, -2], [19, 8], [16, -2], [12, -12], [4, -17], [-3, -9], [-12, -6], [-15, 4], [-16, 16]], h.base, { line: h.line });
        p.poly([[-14, -18], [-3, -24], [10, -23], [14, -18], [2, -20], [-10, -13]], h.light, { only: [h.base] });
        if (d.clip) {
          p.ellipse(-14, -10, 4.6, 3.6, d.clip, { line: mix(d.clip, '#1a1426', 0.5) });
          p.ellipse(-15, -11, 1.5, 1, '#fff6d0', { only: [d.clip] });
        }
      },
    },
    /** Volumoso, com franja caída para os lados (Matheus). */
    franja: {
      back(p, h) { p.blob([[-20, 0], [-21, -14], [-8, -28], [10, -27], [19, -15], [17, 0], [2, 6], [-14, 11], [-19, 8]], h.dark, { line: h.line }); },
      front(p, h) {
        p.blob([[-20, 3], [-23, -12], [-15, -26], [1, -31], [15, -26], [21, -13], [19, -1], [16, -7], [12, -14], [7, -17], [3, -11], [-4, -6], [-10, -6], [-14, -1], [-16, 7]], h.base, { line: h.line });
        p.poly([[-16, -16], [-4, -26], [7, -25], [-5, -20], [-13, -10]], h.light, { only: [h.base] });
        p.poly([[9, -24], [16, -19], [17, -11], [12, -18]], h.light, { only: [h.base] });
        p.capsule(6, -28, 5, -16, 0.8, 0.8, h.dark, { only: [h.base, h.light] }).capsule(-6, -17, -9, -7, 0.8, 0.8, h.dark, { only: [h.base, h.light] });
        p.poly([[-7, -29], [-3, -34], [2, -30]], h.base, { line: h.line });
      },
    },
    /** Comprido e liso, repartido de lado (Julia). */
    longo: {
      back(p, h) {
        p.blob([[-20, -10], [-10, -25], [8, -26], [18, -14], [20, 8], [21, 30], [19, 50], [8, 53], [-4, 50], [-16, 54], [-24, 50], [-24, 26], [-22, 6]], h.dark, { line: h.line });
        for (const x of [-20, -15, 16]) p.capsule(x, 16, x, 48, 0.8, 0.8, h.light, { only: [h.dark] });
      },
      front(p, h) {
        p.blob([[-20, 26], [-22, 4], [-20, -14], [-9, -27], [7, -28], [18, -18], [21, -2], [20, 24], [17, 10], [15, -5], [9, -16], [5, -20], [-2, -13], [-11, -7], [-15, 4], [-16, 24]], h.base, { line: h.line });
        p.poly([[-16, -12], [-6, -23], [2, -24], [-8, -15], [-15, -3]], h.light, { only: [h.base] });
        p.poly([[10, -23], [16, -17], [18, -7], [13, -16]], h.light, { only: [h.base] });
      },
    },
    /** Dois coques afro (Bia). */
    coques: {
      back(p, h, d) {
        for (const x of [-18, 15]) {
          p.ellipse(x, -24, 11, 11, h.base, { line: h.line });
          p.ellipse(x - 2, -28, 4, 2.4, h.light, { only: [h.base] });
          p.ellipse(x + 1, -17, 9, 4, h.dark, { only: [h.base] });
        }
        for (const [x, y] of [[-13, -17], [11, -17]]) p.ellipse(x, y, 4, 3, d.clip || '#ff6fa5');
        p.ellipse(-2, -7, 19, 17, h.dark, { line: h.line });
      },
      front(p, h) {
        p.blob([[-19, 0], [-19, -12], [-8, -23], [6, -23], [16, -14], [18, -3], [14, -9], [8, -14], [1, -16], [-7, -14], [-14, -7], [-16, 3]], h.base, { line: h.line });
        p.poly([[-12, -15], [-2, -21], [8, -20], [0, -18], [-9, -11]], h.light, { only: [h.base] });
        p.capsule(0, -23, 1, -16, 0.7, 0.7, h.dark, { only: [h.base, h.light] });
      },
    },
    /** Boné virado pra trás (Caio). */
    bone: {
      back(p, h) { p.blob([[-20, 2], [-20, -14], [-6, -24], [10, -22], [16, -8], [-6, 8], [-17, 9]], h.dark, { line: h.line }); },
      front(p, h, d) {
        const c = ramp(d.cap);
        p.poly([[-17, -8], [-13, -13], [-11, -5], [-7, -13], [-4, -6], [0, -13], [4, -7], [8, -13], [12, -8], [16, -14], [14, -17], [-17, -17]], h.base, { line: h.line });
        p.blob([[-17, -4], [-20, 1], [-19, 8], [-15, 4]], h.base, { line: h.line });
        p.blob([[-20, -12], [-20, -20], [-10, -29], [5, -30], [16, -22], [18, -13], [0, -15]], c.base, { line: c.line });
        p.blob([[-19, -12], [-19, -19], [-13, -24], [-12, -14]], c.dark, { only: [c.base] });
        p.poly([[-4, -28], [8, -28], [13, -22], [2, -25]], c.light, { only: [c.base] });
        p.blob([[-18, -13], [-28, -10], [-31, -6], [-20, -7]], c.dark, { line: c.line });
        p.ellipse(6, -17, 4.5, 2.6, h.base, { line: c.line });
      },
    },
    /** Coque alto e elegante (Professora Sônia). */
    coque: {
      back(p, h) {
        p.ellipse(-8, -28, 10, 9, h.base, { line: h.line });
        p.ellipse(-10, -31, 4, 2, h.light, { only: [h.base] });
        p.ellipse(-3, -8, 19, 18, h.dark, { line: h.line });
      },
      front(p, h) {
        p.blob([[-19, 2], [-20, -10], [-11, -23], [5, -25], [16, -15], [18, -4], [13, -12], [6, -17], [-5, -14], [-14, -6], [-16, 4]], h.base, { line: h.line });
        p.poly([[-13, -14], [-2, -22], [9, -21], [0, -19], [-11, -9]], h.light, { only: [h.base] });
      },
    },
    /** Grisalho ralo com bigodão (Seu Jorge). */
    calvo: {
      back(p, h) { p.ellipse(-4, -4, 18, 15, h.dark, { line: h.line }); },
      front(p, h) {
        p.blob([[-19, 6], [-21, -4], [-18, -13], [-14, -11], [-15, -2], [-15, 6]], h.base, { line: h.line });
        p.blob([[-13, -17], [-3, -24], [9, -21], [1, -21], [-8, -16]], h.base, { line: h.line });
        p.blob([[-5, 11], [1, 8], [6, 10], [11, 8], [15, 12], [10, 15], [5, 12], [-1, 15], [-6, 14]], h.base, { line: h.line });
      },
    },
    /** Touca de cozinha (Dona Cida). */
    touca: {
      back(p, h) { p.ellipse(-4, -4, 20, 17, h.dark, { line: h.line }); },
      front(p, h, d) {
        const c = ramp(d.cap);
        p.blob([[-18, 6], [-20, -5], [-14, -13], [0, -16], [14, -13], [18, -5], [12, -10], [0, -12], [-13, -7], [-15, 4]], h.base, { line: h.line });
        p.blob([[-20, -9], [-24, -18], [-16, -29], [0, -33], [15, -28], [20, -18], [17, -11], [0, -15]], c.base, { line: c.line });
        p.blob([[-20, -11], [-22, -18], [-14, -27], [-13, -13]], c.dark, { only: [c.base] });
        p.capsule(-18, -11, 17, -12, 1.6, 1.6, d.capBand || '#e5533d');
      },
    },
  };

  /* ================= ROSTO ================= */

  function drawEye(p, x, y, face, iris, skin, big, outer, blink) {
    const X = Math.round(p.ox + x * p.s), Y = Math.round(p.oy + y * p.s);
    const ink = '#2a1a2c';
    const mode = blink && !['feliz', 'fechado'].includes(face.eyes) ? 'fechado' : face.eyes;
    const look = face.look || 0;
    if (big) {
      if (mode === 'feliz') {
        p.rect(X - 4, Y + 1, 2, 2, ink).rect(X - 3, Y - 1, 2, 2, ink).rect(X - 2, Y - 2, 5, 2, ink).rect(X + 2, Y - 1, 2, 2, ink).rect(X + 3, Y + 1, 2, 2, ink);
        return;
      }
      if (mode === 'fechado') {
        p.rect(X - 4, Y + 1, 2, 2, ink).rect(X - 3, Y + 2, 7, 2, ink).rect(X + 3, Y + 1, 2, 2, ink).rect(X + 4 * outer, Y + 3, 1, 2, ink);
        return;
      }
      const wide = mode === 'arregalado' || mode === 'pequeno';
      const top = wide ? -5 : -4;
      p.rect(X - 4, Y + top + 1, 9, 8 - top - 4, '#ffffff').rect(X - 3, Y + top, 7, 10 - (wide ? 0 : 1), '#ffffff');
      p.rect(X - 3, Y + top, 7, 2, '#d5dbe8');
      if (mode === 'pequeno') {
        p.rect(X - 1 + look, Y - 1, 3, 3, ink);
      } else {
        const ix = X - 2 + look * 2;
        p.rect(ix, Y - 3, 5, 7, iris.base).rect(ix, Y - 3, 5, 3, iris.dark).rect(ix + 1, Y - 1, 3, 3, ink);
        p.rect(ix + 1, Y + 2, 3, 2, iris.light).rect(ix, Y - 3, 2, 2, '#ffffff').px(ix + 4, Y + 1, '#ffffff');
      }
      p.rect(X - 4, Y + top - 1, 9, 2, ink).rect(X + (outer > 0 ? 4 : -5), Y + top, 2, 3, ink);
      if (mode === 'meio') {
        p.rect(X - 4, Y - 5, 9, 4, skin.base).rect(X - 5, Y - 2, 11, 2, ink).rect(X - 4, Y - 3, 9, 1, skin.dark);
      }
    } else {
      if (mode === 'feliz') { p.rect(X - 2, Y + 1, 1, 1, ink).rect(X - 1, Y, 3, 1, ink).rect(X + 2, Y + 1, 1, 1, ink); return; }
      if (mode === 'fechado') { p.rect(X - 2, Y + 1, 5, 1, ink); return; }
      const wide = mode === 'arregalado' || mode === 'pequeno';
      p.rect(X - 2, Y - 2 - (wide ? 1 : 0), 5, wide ? 6 : 5, '#ffffff');
      if (mode === 'pequeno') p.rect(X, Y, 2, 2, ink);
      else p.rect(X - 1 + look, Y - 2, 3, 5, iris.dark).rect(X - 1 + look, Y + 1, 3, 2, iris.base).px(X - 1 + look, Y - 2, '#ffffff').px(X + look, Y, ink);
      p.rect(X - 2, Y - 3 - (wide ? 1 : 0), 5, 1, ink);
      if (mode === 'meio') p.rect(X - 2, Y - 3, 5, 2, skin.base).rect(X - 3, Y - 1, 7, 1, ink);
    }
  }

  function drawMouth(p, kind, skin, big, lips) {
    const X = Math.round(p.ox + 4 * p.s), Y = Math.round(p.oy + 13 * p.s);
    const ink = lips || skin.line, dark = '#7a2136', tongue = '#e8697a';
    if (big) {
      switch (kind) {
        case 'sorriso': p.rect(X - 6, Y - 2, 2, 2, ink).rect(X - 4, Y - 1, 2, 2, ink).rect(X - 3, Y, 7, 2, ink).rect(X + 3, Y - 1, 2, 2, ink).rect(X + 5, Y - 2, 2, 2, ink); break;
        case 'aberto': p.rect(X - 6, Y - 3, 13, 5, ink).rect(X - 5, Y + 1, 11, 3, ink).rect(X - 3, Y + 3, 7, 2, ink).rect(X - 5, Y - 2, 11, 4, dark).rect(X - 4, Y + 1, 9, 2, dark).rect(X - 5, Y - 2, 11, 2, '#ffffff').rect(X - 2, Y + 2, 5, 2, tongue); break;
        case 'grito': p.rect(X - 4, Y - 4, 9, 10, ink).rect(X - 5, Y - 2, 11, 6, ink).rect(X - 3, Y - 3, 7, 8, dark).rect(X - 2, Y + 2, 5, 3, tongue).rect(X - 3, Y - 3, 7, 1, '#ffffff'); break;
        case 'o': p.rect(X - 2, Y - 2, 5, 6, ink).rect(X - 3, Y - 1, 7, 4, ink).rect(X - 1, Y - 1, 3, 4, dark); break;
        case 'triste': p.rect(X - 5, Y + 2, 2, 2, ink).rect(X - 3, Y, 7, 2, ink).rect(X + 4, Y + 2, 2, 2, ink); break;
        case 'torto': p.rect(X - 4, Y + 1, 6, 2, ink).rect(X + 2, Y, 2, 2, ink).rect(X + 4, Y - 2, 2, 3, ink); break;
        case 'tremido': for (let i = 0; i < 6; i++) p.rect(X - 6 + i * 2, Y + (i % 2 ? 0 : 1), 2, 2, ink); break;
        case 'bico': p.rect(X + 1, Y - 2, 3, 2, ink).rect(X + 3, Y, 2, 1, ink).rect(X + 1, Y + 1, 3, 2, ink); break;
        case 'fala': p.rect(X - 4, Y - 2, 9, 5, ink).rect(X - 3, Y - 1, 7, 4, dark).rect(X - 2, Y + 1, 5, 2, tongue).rect(X - 3, Y - 1, 7, 1, '#ffffff'); break;
        default: p.rect(X - 3, Y, 7, 2, ink);
      }
    } else {
      switch (kind) {
        case 'sorriso': p.px(X - 3, Y - 1, ink).rect(X - 2, Y, 5, 1, ink).px(X + 3, Y - 1, ink); break;
        case 'aberto': p.rect(X - 3, Y - 1, 7, 1, '#ffffff').rect(X - 2, Y, 5, 2, dark).px(X, Y + 1, tongue); break;
        case 'grito': p.rect(X - 1, Y - 2, 4, 5, dark); break;
        case 'fala': case 'o': p.rect(X - 1, Y - 1, 3, 3, dark); break;
        case 'triste': p.px(X - 2, Y + 1, ink).rect(X - 1, Y, 3, 1, ink).px(X + 2, Y + 1, ink); break;
        case 'torto': p.rect(X - 2, Y, 4, 1, ink).px(X + 2, Y - 1, ink); break;
        case 'tremido': p.px(X - 2, Y, ink).px(X - 1, Y + 1, ink).px(X, Y, ink).px(X + 1, Y + 1, ink).px(X + 2, Y, ink); break;
        case 'bico': p.rect(X + 1, Y - 1, 2, 2, ink); break;
        default: p.rect(X - 1, Y, 4, 1, ink);
      }
    }
  }

  function drawFace(p, d, skin, o) {
    const face = E.expressions[o.face] || E.expressions.neutro;
    const big = p.s > 1;
    const iris = ramp(d.eyes || '#6b4226');
    const h = ramp(d.hair.color);
    p.blob([[-16, -13], [-18, 0], [-14, 11], [-5, 18], [4, 21], [12, 17], [17, 8], [18, -3], [15, -14], [0, -20]], skin.base, { line: skin.line });
    p.blob([[-17, 2], [-13, 9], [-4, 15], [5, 17], [14, 13], [6, 22], [-8, 19], [-16, 12]], skin.dark, { only: [skin.base] });
    p.blob([[-15, -14], [0, -17], [16, -15], [15, -9], [4, -7], [-13, -5]], skin.dark, { only: [skin.base] }); // sombra do cabelo
    p.ellipse(-16, 4, 4, 5, skin.base, { line: skin.line });
    p.ellipse(-15.5, 4.5, 1.6, 2.6, skin.dark, { only: [skin.base] });
    if (d.earring) p.ellipse(-16, 10, 1.5, 1.5, d.earring);
    if (face.pale) p.blob([[-14, -10], [15, -10], [15, -4], [-14, -4]], mix(skin.base, '#a9b8e8', 0.45), { only: [skin.base, skin.dark] });

    const blush = (face.blush || 0) + (d.blush ? 1 : 0);
    if (blush) for (const x of [-8, 14]) p.ellipse(x, 9, 4, blush > 1 ? 2.6 : 1.8, blush > 1 ? skin.blush : mix(skin.base, skin.blush, 0.5), { only: [skin.base, skin.dark] });
    if (d.freckles && big) for (const [x, y] of [[-9, 7], [-6, 9], [-4, 7], [11, 7], [13, 9], [15, 7]]) p.rect(p.ox + x * p.s, p.oy + y * p.s, 1, 1, skin.line);

    drawEye(p, -5, 1, face, iris, skin, big, -1, o.blink);
    drawEye(p, 11, 1, face, iris, skin, big, 1, o.blink);
    // nariz
    if (big) p.rect(p.ox + 4 * p.s, p.oy + 6.5 * p.s, 2, 2, skin.dark).rect(p.ox + 5 * p.s, p.oy + 7.5 * p.s, 2, 1, skin.line);
    else p.rect(Math.round(p.ox + 4 * p.s), Math.round(p.oy + 7 * p.s), 1, 1, skin.line);

    if (d.beard) { // bigodinho e cavanhaque ralos
      const b = mix(skin.dark, d.beard, 0.5), on = { only: [skin.base, skin.dark] };
      p.capsule(-2, 10.6, 3.4, 9.8, 0.9, 0.9, b, on).capsule(5, 9.8, 10.4, 10.6, 0.9, 0.9, b, on);
      p.ellipse(4.5, 19, 5, 1.9, b, on);
    }
    drawMouth(p, o.talk && !['aberto', 'grito'].includes(face.mouth) ? 'fala' : face.mouth, skin, big, d.lips);

    if (d.glasses) {
      const g = d.glasses;
      for (const x of [-5, 11]) {
        const X = Math.round(p.ox + x * p.s), Y = Math.round(p.oy + 1 * p.s), r = big ? 8 : 4;
        const hgt = big ? 7 : 4;
        p.rect(X - r + 1, Y - hgt, r * 2 - 1, 1, g).rect(X - r + 1, Y + hgt - 1, r * 2 - 1, 1, g).rect(X - r, Y - hgt + 1, 1, hgt * 2 - 2, g).rect(X + r, Y - hgt + 1, 1, hgt * 2 - 2, g);
        if (big) p.px(X + r - 2, Y - hgt + 2, '#ffffff').px(X + r - 3, Y - hgt + 3, '#ffffff').px(X + r - 2, Y - hgt + 3, '#ffffff');
      }
      p.rect(p.ox + 1 * p.s, p.oy, Math.max(1, 3 * p.s), 1, g);
      p.rect(p.ox - 15 * p.s, p.oy, 5 * p.s, 1, g);
    }
    if (face.sweat) {
      p.poly([[19, -12], [22, -4], [19, -1], [16, -4]], '#8fd8ff', { line: '#3f8fd0' });
    }
  }

  /** Sobrancelhas vão por cima da franja, para a expressão sempre aparecer. */
  function drawBrows(p, d, skin, o) {
    const face = E.expressions[o.face] || E.expressions.neutro;
    const big = p.s > 1;
    const h = ramp(d.hair.color);
    const [by, tilt] = face.brow;
    const wrinkles = d.old && big;
    for (const [x, side] of [[-5, 1], [11, -1]]) {
      const lift = o.face === 'desconfiado' && side < 0 ? -3 : 0;
      const y0 = -8 + by + lift;
      p.capsule(x - 4, y0 - (tilt * side), x + 4, y0 + (tilt * side), big ? 1.1 : 0.7, big ? 1.1 : 0.7, h.line);
      if (wrinkles) p.rect(p.ox + (x - 2) * p.s, p.oy + 8 * p.s, 5, 1, skin.dark);
    }
  }

  /* ================= CORPO ================= */

  const SHOE = { base: '#f3efe6', dark: '#b9b3c4', line: '#3a3348' };

  function drawLegs(p, d, step) {
    const c = ramp(d.outfit.pants || '#3b4a78');
    const shoe = d.outfit.shoes ? ramp(d.outfit.shoes) : SHOE;
    const w = d.outfit.wide || 1;
    const legs = [[-6.5 * w, -step, c.dark], [6 * w, step, c.base]];
    for (const [x, sw, col] of legs) {
      const lift = Math.max(0, sw) * 3;
      const kx = x + sw * 6, fx = x + sw * 12;
      p.blob([[fx - 7, 118 - lift], [fx - 6, 111 - lift], [fx + 2, 109 - lift], [fx + 9, 113 - lift], [fx + 10, 118 - lift]], shoe.base, { line: shoe.line });
      p.rect(p.ox + (fx - 6) * p.s, p.oy + (116.5 - lift) * p.s, 15 * p.s, 1, shoe.dark);
      p.capsule(x, 66, kx, 90, 7.6 * w, 6.4, col, { line: c.line });
      p.capsule(kx, 88, fx, 109 - lift, 6.4, 5.8, col, { line: c.line });
      p.capsule(x, 68, kx, 90, 5.8 * w, 5.2, col);
      if (d.outfit.stripe) p.capsule(x + 4, 68, fx + 4, 108 - lift, 0.8, 0.8, d.outfit.stripe, { only: [col] });
    }
  }

  /** Poses dos braços: [cotovelo, mão] para o braço de trás e o da frente. */
  const POSES = {
    solto:   { back: [[-17, 46], [-15, 62]], front: [[17, 46], [16, 62]] },
    bolso:   { back: [[-20, 46], [-12, 58]], front: [[20, 46], [12, 58]], hide: true },
    celular: { back: [[-17, 46], [-13, 60]], front: [[19, 45], [9, 40]], phone: true },
    cruzado: { back: [[-19, 45], [6, 47]], front: [[19, 45], [-6, 43]] },
    cintura: { back: [[-24, 44], [-13, 58]], front: [[24, 44], [13, 58]] },
    susto:   { back: [[-25, 40], [-21, 22]], front: [[25, 40], [22, 22]] },
    aceno:   { back: [[-17, 46], [-15, 62]], front: [[26, 36], [27, 16]] },
    bola:    { back: [[-18, 45], [-4, 54]], front: [[19, 45], [9, 55]], ball: true },
    abraco:  { back: [[-10, 42], [14, 44]], front: [[21, 42], [30, 40]] },
    bandeja: { back: [[-18, 46], [-2, 50]], front: [[19, 46], [10, 50]], snack: true },
  };

  function drawArm(p, d, skin, side, pose, swing) {
    const o = d.outfit;
    const main = side < 0 ? pose.back : pose.front;
    const c = ramp(o.sleeve || o.color);
    const fill = side < 0 ? c.dark : c.base;
    const w = o.wide || 1;
    const sx = side * 13.5 * w;
    const [e, hnd] = [[main[0][0] * w + swing * 5, main[0][1]], [main[1][0] * w + swing * 11, main[1][1] - Math.abs(swing) * 2]];
    if (!pose.hide) p.ellipse(hnd[0], hnd[1], 4.4, 4.4, side < 0 ? skin.dark : skin.base, { line: skin.line });
    if (o.short) {
      p.capsule(sx, 34, e[0], e[1], 4.6, 4, side < 0 ? skin.dark : skin.base, { line: skin.line });
      p.capsule(e[0], e[1], hnd[0], hnd[1], 4, 3.4, side < 0 ? skin.dark : skin.base, { line: skin.line });
      p.capsule(e[0], e[1] - 1, e[0] + (hnd[0] - e[0]) * 0.6, e[1] + (hnd[1] - e[1]) * 0.6, 2.8, 2.4, side < 0 ? skin.dark : skin.base);
      const mx = (sx + e[0]) / 2, my = (33 + e[1]) / 2;
      p.capsule(sx, 33, mx, my, 6.4, 6.6, fill, { line: c.line });
      if (o.trim) p.capsule(mx - 5, my + 4, mx + 5, my + 4, 0.8, 0.8, o.trim, { only: [fill] });
    } else {
      p.capsule(sx, 33, e[0], e[1], 6.6, 5.8, fill, { line: c.line });
      const k = 0.85, hx = e[0] + (hnd[0] - e[0]) * k, hy = e[1] + (hnd[1] - e[1]) * k;
      p.capsule(e[0], e[1], hx, hy, 5.8, 5, fill, { line: c.line });
      p.capsule(sx, 34, e[0], e[1], 4.8, 4.2, fill);
      p.capsule(e[0], e[1], e[0] + (hx - e[0]) * 0.5, e[1] + (hy - e[1]) * 0.5, 4, 3.8, fill);
    }
    if (pose.phone && side > 0) {
      p.poly([[hnd[0] - 7, hnd[1] - 9], [hnd[0] + 1, hnd[1] - 11], [hnd[0] + 3, hnd[1] + 1], [hnd[0] - 5, hnd[1] + 3]], '#232338', { line: '#10101c' });
      p.ellipse(hnd[0] + 1, hnd[1], 3.4, 3, skin.base, { line: skin.line });
    }
  }

  function drawTorso(p, d, skin) {
    const o = d.outfit;
    const c = ramp(o.color);
    const w = o.wide || 1;
    const X = (pts) => pts.map(([x, y]) => [x * w, y]);
    const shape = X([[-13, 26], [0, 24], [13, 26], [16, 34], [14, 50], [14, 68], [0, 70], [-14, 68], [-14, 50], [-16, 34]]);
    const shirt = '#fbf7ec', shirtDark = '#d3cfdc';

    if (o.type === 'moletom') p.blob([[-15, 22], [0, 17], [15, 22], [13, 32], [0, 34], [-13, 32]], c.dark, { line: c.line });
    p.capsule(0, 14, 1, 27, 6, 6.5, skin.dark, { line: skin.line });

    p.blob(shape, c.base, { line: c.line });
    p.blob(X([[-16, 32], [-9, 38], [-8, 55], [-6, 70], [-15, 68], [-15, 48]]), c.dark, { only: [c.base] });

    if (o.type === 'moletom') {
      p.blob([[-12, 24], [-5, 29], [1, 32], [7, 29], [13, 24], [10, 31], [1, 37], [-9, 31]], c.light, { line: c.line });
      p.blob([[-6, 24], [1, 30], [8, 24], [1, 27]], shirt);
      p.capsule(-3, 33, -3, 42, 0.8, 0.8, '#fff3dc').capsule(5, 33, 5, 40, 0.8, 0.8, '#fff3dc');
      p.poly([[-9, 54], [9, 54], [12, 65], [-12, 65]], c.base, { line: c.dark });
      p.capsule(-13, 68, 13, 68, 1.4, 1.4, c.dark, { only: [c.base] });
    } else if (o.type === 'jaqueta' || o.type === 'cardigan' || o.type === 'blazer') {
      const top = o.type === 'cardigan' ? 27 : 25;
      const shirt = o.shirt || '#fbf7ec', shirtDark = o.shirt ? mix(o.shirt, '#000000', 0.3) : '#d3cfdc';
      p.poly([[-6, top], [8, top], [7, 45], [5, 69], [-3, 69], [-5, 45]], shirt, { line: c.line });
      p.poly([[-5, top], [-1, 40], [-2, 68], [-4, 60]], shirtDark, { only: [shirt] });
      if (o.type !== 'blazer' && !o.shirt) {
        p.poly([[-6, 24], [1, 31], [8, 24], [5, 23], [1, 26], [-3, 23]], o.trim || '#ffc53d', { line: c.line });
        p.ellipse(4, 41, 1.8, 2, o.trim || '#ffc53d', { only: [shirt, shirtDark] });
      }
      if (o.type === 'jaqueta') {
        p.poly([[-13, 23], [-5, 24], [-7, 34], [-14, 30]], c.light, { line: c.line });
        p.poly([[13, 23], [7, 24], [9, 34], [14, 30]], c.light, { line: c.line });
        p.capsule(-14, 67, -5, 68, 1.5, 1.5, o.trim, { only: [c.base, c.dark] }).capsule(7, 68, 14, 67, 1.5, 1.5, o.trim, { only: [c.base, c.dark] });
      }
      if (o.type === 'blazer') {
        p.poly([[-9, 24], [-3, 25], [0, 43], [-8, 36]], c.light, { line: c.line });
        p.poly([[11, 24], [6, 25], [3, 43], [11, 36]], c.light, { line: c.line });
        p.ellipse(1, 52, 1.2, 1.2, '#ffc53d');
      }
      if (o.chain) p.capsule(-4, 28, 1, 37, 0.7, 0.7, o.chain).capsule(1, 37, 6, 28, 0.7, 0.7, o.chain);
      if (o.type === 'cardigan') for (const y of [38, 47, 56, 64]) p.ellipse(9.4, y, 1, 1, '#fffbe8');
    } else { // uniforme (camiseta) e avental
      const trim = o.trim || '#ffc53d';
      p.poly([[-7, 24], [1, 32], [9, 24], [6, 22], [1, 27], [-4, 22]], trim, { line: c.line });
      p.ellipse(7, 38, 2.4, 2.6, trim, { only: [c.base, c.dark] });
      if (o.type === 'avental') {
        p.poly([[-9, 36], [10, 36], [12, 50], [13, 82], [-12, 82], [-11, 50]], '#fbf7ec', { line: '#a59fb4' });
        p.capsule(-8, 27, -8, 37, 1, 1, '#fbf7ec').capsule(9, 27, 9, 37, 1, 1, '#fbf7ec');
        p.poly([[-6, 56], [7, 56], [7, 66], [-6, 66]], '#e9e4ee', { line: '#a59fb4' });
      }
      if (o.badge) p.poly([[-8, 36], [-2, 36], [-2, 44], [-8, 44]], '#ffffff', { line: '#59607c' }).poly([[-7, 37], [-3, 37], [-3, 39], [-7, 39]], '#3f8fd0');
    }
  }

  /** Desenha um personagem completo no PixelCanvas (já posicionado com `at`). */
  function draw(p, d, o = {}) {
    const skin = SKINS[d.skin];
    const h = ramp(d.hair.color);
    const hair = HAIR[d.hair.style];
    const pose = POSES[o.pose] || POSES.solto;
    const step = o.step || 0;
    const oy = p.oy, bob = o.bob || 0;

    if (p.s <= 1) drawLegs(p, d, step);
    p.oy = oy + bob;
    hair.back(p, h, d.hair);
    if (!['cruzado', 'bola', 'bandeja', 'abraco'].includes(o.pose)) drawArm(p, d, skin, -1, pose, step);
    drawTorso(p, d, skin);
    if (pose.ball) E.characterArt.ball(p, 3, 52, 11);
    if (['cruzado', 'bola', 'bandeja', 'abraco'].includes(o.pose)) drawArm(p, d, skin, -1, pose, 0);
    if (pose.snack) p.poly([[-6, 44], [17, 44], [14, 48], [-3, 48]], '#cfd6e4', { line: '#59607c' }).poly([[-3, 44], [1, 34], [5, 44]], '#d98a3a', { line: '#7c4318' }).poly([[5, 44], [9, 34], [13, 44]], '#d98a3a', { line: '#7c4318' });
    drawFace(p, d, skin, o);
    hair.front(p, h, d.hair);
    drawBrows(p, d, skin, o);
    if (d.glasses && d.hair.style === 'liso') p.rect(p.ox - 15 * p.s, p.oy, 4 * p.s, 1, d.glasses);
    drawArm(p, d, skin, 1, pose, -step);
    p.oy = oy;
    p.outline();
  }

  E.characterArt = {
    SPRITE, PORTRAIT, POSES, ramp, SKINS,

    ball(p, x, y, r) {
      p.ellipse(x, y, r, r, '#fbf7ec', { line: '#3a3348' });
      p.blob([[x - r, y + 2], [x - 2, y + r * 0.5], [x + r, y + 1], [x + 3, y + r], [x - 5, y + r]], '#c9c5d8', { only: ['#fbf7ec'] });
      p.poly([[x, y - r * 0.4], [x + r * 0.4, y - r * 0.05], [x + r * 0.25, y + r * 0.4], [x - r * 0.25, y + r * 0.4], [x - r * 0.4, y - r * 0.05]], '#2f6bd0');
      for (const [a, b] of [[0, -0.95], [0.85, -0.2], [0.55, 0.8], [-0.55, 0.8], [-0.85, -0.2]]) p.ellipse(x + a * r, y + b * r, r * 0.25, r * 0.22, '#2f6bd0', { only: ['#fbf7ec', '#c9c5d8'] });
    },

    /** Desenha num PixelCanvas já posicionado e o devolve. */
    drawOn(pc, id, o) {
      draw(pc, E.characters.get(id), o);
      return pc;
    },

    sprite(id, o) {
      const pc = new PixelCanvas(SPRITE.w, SPRITE.h).at(SPRITE.ox, SPRITE.oy, SPRITE.s);
      draw(pc, E.characters.get(id), o);
      return pc;
    },

    portrait(id, o) {
      const pc = new PixelCanvas(PORTRAIT.w, PORTRAIT.h).at(PORTRAIT.ox, PORTRAIT.oy, PORTRAIT.s);
      draw(pc, E.characters.get(id), o);
      return pc;
    },
  };
})(window.Escolares);
