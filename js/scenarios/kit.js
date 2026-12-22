/**
 * Kit de cenografia: peças reutilizáveis para montar cenários em pixel art.
 *
 * Um cenário é um objeto:
 *   { id, name, width, ambience,
 *     sky(pc, time)     -> camada do céu (opcional)
 *     paint(pc, time)   -> camada principal, atrás dos personagens
 *     front(pc, time)   -> camada da frente, cobre os personagens (opcional)
 *     animate(fx, time) -> nuvens, folhas, figurantes... (opcional) }
 * time: 'manha' | 'dia' | 'tarde'
 */
(function (E) {
  'use strict';
  const { mix, random, PixelCanvas } = E.art;

  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
    F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
    K: '101101110101101', L: '100100100100111', N: '110101101101101', O: '010101101101010',
    P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '1000110001101011101110001', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
    0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001',
    5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    'º': '111101111000111', '-': '000000111000000', '+': '000010111010000', '=': '000111000111000', '!': '010010010000010', '.': '000000000000010',
    ':': '000010000010000', '(': '010100100100010', ')': '010001001001010', ',': '000000000010100', '?': '110001010000010', '♥': '000101111111010', '/': '001001010100100', $: '011110111011110', '²': '110001010100111',
  };
  FONT.M = '1000111011101011000110001';

  const SKY = {
    manha: ['#5fb4e8', '#8fd0ef', '#c9ebee', '#fdf0cf'],
    dia: ['#3f9ae0', '#6bb8ec', '#a5dbf2', '#d9f2ee'],
    tarde: ['#5a4a8f', '#b0588f', '#f08262', '#ffc070', '#ffe3a0'],
  };

  const kit = {
    SKY, mix, random,

    text(pc, str, x, y, c, scale = 1) {
      for (const ch of str) {
        if (ch === ' ') { x += 3 * scale; continue; }
        const g = FONT[ch] || FONT['?'];
        const w = g.length / 5;
        for (let i = 0; i < g.length; i++) if (g[i] === '1') pc.rect(x + (i % w) * scale, y + Math.floor(i / w) * scale, scale, scale, c);
        x += (w + 1) * scale;
      }
      return x;
    },
    textWidth: (str, scale = 1) => [...str].reduce((n, ch) => n + (ch === ' ' ? 3 : (FONT[ch] || FONT['?']).length / 5 + 1), -1) * scale,

    sky(pc, time, sunX = 0.62) {
      pc.gradient(0, 0, pc.w, 190, SKY[time] || SKY.dia);
      const sun = time === 'tarde' ? [pc.w * sunX, 128, 26, '#fff0b8', '#ffdc8a'] : [pc.w * 0.12, 34, 15, '#fffbe0', '#fdf3c0'];
      pc.at(0, 0, 1).ellipse(sun[0], sun[1], sun[2] + 7, sun[2] + 7, sun[4], { alpha: 0.35 });
      pc.ellipse(sun[0], sun[1], sun[2], sun[2], sun[3]);
    },

    /** Ajuste de cor geral da camada conforme a hora do dia. */
    grade(pc, time) {
      const g = { manha: [1.03, 1.0, 0.95], tarde: [1.04, 0.83, 0.76] }[time];
      if (!g) return;
      const b = pc.buf;
      for (let i = 0; i < b.length; i++) {
        const c = b[i];
        if (!(c >>> 24)) continue;
        const r = Math.min(255, (c & 255) * g[0]), gg = Math.min(255, ((c >> 8) & 255) * g[1]), bl = Math.min(255, ((c >> 16) & 255) * g[2]);
        b[i] = ((255 << 24) | (bl << 16) | (gg << 8) | r) >>> 0;
      }
    },

    /** Morros + casinhas ao fundo. */
    skyline(pc, y, seed = 5, colors = ['#9cc7c8', '#7fb0b5', '#6d9c9f']) {
      const r = random(seed);
      const pts = [[-10, y + 60]];
      for (let x = -10; x <= pc.w + 40; x += 40) pts.push([x, y - 14 - r() * 20]);
      pts.push([pc.w + 40, y + 60]);
      pc.at(0, 0, 1).blob(pts, colors[0]);
      for (let x = -5; x < pc.w; x += 14 + r() * 14) {
        const h = 10 + r() * 26, w = 14 + r() * 14, c = r() > 0.5 ? colors[1] : colors[2];
        pc.rect(x, y - h + 10, w, h + 40, c);
        for (let j = 0; j < h - 6; j += 6) for (let i = 2; i < w - 3; i += 5) if (r() > 0.45) pc.rect(x + i, y - h + 14 + j, 2, 3, mix(c, '#fff3c0', 0.45));
      }
    },

    window(pc, x, y, w, h, { frame = '#fdf6e4', glass = ['#6fb6d8', '#9ed6e6'], curtain, bars = 2 } = {}) {
      pc.rect(x - 2, y - 2, w + 4, h + 5, mix(frame, '#5a4a5a', 0.55));
      pc.rect(x - 1, y - 1, w + 2, h + 2, frame);
      pc.gradient(x, y, w, h, glass);
      pc.at(0, 0, 1).poly([[x + w * 0.15, y + h], [x + w * 0.5, y], [x + w * 0.72, y], [x + w * 0.37, y + h]], '#ffffff', { alpha: 0.28 });
      for (let i = 1; i < bars; i++) pc.rect(x + (w * i) / bars, y, 1, h, frame);
      pc.rect(x, y + h * 0.45, w, 1, frame);
      if (curtain) for (const s of [0, 1]) {
        const cw = Math.round(w * 0.2), cx = s ? x + w - cw : x;
        pc.rect(cx, y, cw, h, curtain);
        for (let i = 1; i < cw; i += 3) pc.rect(cx + i, y, 1, h, mix(curtain, '#3a2440', 0.25));
      }
      pc.rect(x - 3, y + h + 1, w + 6, 2, frame).rect(x - 3, y + h + 3, w + 6, 1, mix(frame, '#5a4a5a', 0.55));
    },

    door(pc, x, y, w, h, c, label) {
      const d = mix(c, '#241a3a', 0.45), l = mix(c, '#fff0c8', 0.3);
      pc.rect(x - 4, y - 4, w + 8, h + 4, '#e9dcc0').rect(x - 4, y - 4, w + 8, 1, '#fff8e6').rect(x - 1, y - 1, w + 2, h + 1, d);
      pc.box(x, y, w, h, c, d, l);
      pc.box(x + 7, y + 8, w - 14, 22, '#9ed6e6', d).rect(x + 9, y + 10, 5, 2, '#e8fbff').rect(x + 9, y + 12, 2, 3, '#e8fbff');
      pc.box(x + 6, y + 38, w - 12, h - 46, mix(c, '#241a3a', 0.12), d);
      pc.rect(x + w - 6, y + h * 0.52, 3, 5, '#ffd76a').rect(x + w - 6, y + h * 0.52 + 4, 3, 1, '#a8762a');
      if (label) {
        const tw = kit.textWidth(label, 2);
        pc.box(x + w / 2 - tw / 2 - 5, y - 21, tw + 10, 15, '#2c3a5e', '#1a1f3a', '#46598a');
        kit.text(pc, label, Math.round(x + w / 2 - tw / 2), y - 18, '#fff6dc', 2);
      }
    },

    /** Árvore com copa em camadas de folhas. */
    tree(pc, x, y, scale = 1, seed = 1, tones = ['#1f5a4a', '#2f7d50', '#4fa057', '#86c462']) {
      const r = random(seed), s = scale;
      pc.at(x, y, s);
      pc.blob([[-7, 0], [-5, -30], [-8, -62], [8, -62], [5, -30], [8, 0], [14, 3], [0, 2], [-13, 3]], '#6e4632', { line: '#3a2430' });
      pc.capsule(-3, -40, -24, -68, 4, 2.5, '#6e4632', { line: '#3a2430' }).capsule(3, -44, 26, -72, 4, 2.5, '#6e4632', { line: '#3a2430' });
      pc.blob([[1, 0], [2, -30], [1, -60], [7, -60], [4, -30], [7, 0]], '#51313a', { only: ['#6e4632'] });
      const puffs = [[-34, -72, 20], [32, -76, 21], [-20, -94, 22], [20, -98, 22], [0, -108, 20], [0, -80, 25], [-42, -84, 13], [42, -88, 13]];
      for (const [a, b, q] of puffs) pc.ellipse(a, b, q, q * 0.86, tones[1], { line: tones[0] });
      for (const [a, b, q] of puffs) pc.ellipse(a, b, q - 1.5 / s, q * 0.86 - 1.5 / s, tones[1]);
      for (const [a, b, q] of puffs) pc.ellipse(a, b + q * 0.45, q * 0.8, q * 0.35, tones[0], { only: [tones[1]] });
      for (const [a, b, q] of puffs) pc.ellipse(a - q * 0.15, b - q * 0.3, q * 0.6, q * 0.38, tones[2], { only: [tones[1]] });
      pc.at(0, 0, 1);
      for (let i = 0; i < 150 * s; i++) {
        const [a, b, q] = puffs[Math.floor(r() * puffs.length)];
        const t = r() * 6.28, m = Math.sqrt(r()) * q * 0.85;
        const px = x + (a + Math.cos(t) * m) * s, py = y + (b + Math.sin(t) * m * 0.8) * s;
        pc.rect(px, py, 2, 1, Math.sin(t) < 0 ? tones[3] : tones[r() > 0.5 ? 2 : 0]);
      }
    },

    bush(pc, x, y, w, seed = 1) {
      const r = random(seed);
      pc.at(0, 0, 1);
      for (let i = 0; i < w; i += 8) { const q = 7 + r() * 5; pc.ellipse(x + i, y - q * 0.6, q, q, '#2f7d50', { line: '#1f5a4a' }); }
      for (let i = 0; i < w; i += 8) pc.ellipse(x + i, y - 2, 7, 6, '#2f7d50');
      pc.rect(x - 4, y + 3, w + 6, 1, '#1f5a4a');
      for (let i = 0; i < w * 1.2; i++) pc.rect(x - 4 + r() * w, y - 12 + r() * 13, 2, 1, r() > 0.45 ? '#63b05c' : '#1f5a4a');
    },

    grassTufts(pc, x, y, w, h, seed = 3, c = ['#63b05c', '#2f7d50']) {
      const r = random(seed);
      for (let i = 0; i < (w * h) / 55; i++) {
        const a = x + r() * w, b = y + r() * h, k = c[r() > 0.5 ? 0 : 1];
        pc.rect(a, b, 1, 2, k).rect(a + 1, b - 1, 1, 3, k).rect(a + 2, b, 1, 2, k);
      }
    },

    /** Piso em perspectiva simples. */
    tiles(pc, y, a, b, line) {
      const H = pc.h - y;
      pc.rect(0, y, pc.w, H, a);
      let yy = y, step = 6, row = 0;
      const cx = pc.w / 2;
      while (yy < pc.h) {
        const t0 = (yy - y) / H, t1 = Math.min(1, (yy + step - y) / H);
        for (let i = -Math.ceil(pc.w / 40); i < pc.w / 40; i++) {
          if ((i + row) & 1) continue;
          const k0 = 1 + t0 * 0.55, k1 = 1 + t1 * 0.55;
          pc.at(0, 0, 1).poly([[cx + i * 32 * k0, yy], [cx + (i + 1) * 32 * k0, yy], [cx + (i + 1) * 32 * k1, yy + step], [cx + i * 32 * k1, yy + step]], b);
        }
        yy += step; step += 4; row++;
      }
      if (line) pc.rect(0, y, pc.w, 1, line);
    },

    poster(pc, x, y, w, h, bg, title, ink = '#2a2440') {
      pc.rect(x + 1, y + 1, w, h, '#7b6a72');
      pc.box(x, y, w, h, bg, mix(bg, '#1a1426', 0.45));
      pc.rect(x + w / 2 - 1, y - 1, 2, 2, '#e5533d');
      if (title) kit.text(pc, title, Math.round(x + w / 2 - kit.textWidth(title) / 2), y + 4, ink);
    },

    clock(pc, x, y, r) {
      pc.at(0, 0, 1).ellipse(x, y, r + 2, r + 2, '#3a3348').ellipse(x, y, r, r, '#fbf7ec');
      for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) pc.rect(x + a * (r - 2) - 0.5, y + b * (r - 2) - 0.5, 1, 1, '#3a3348');
      pc.line(x, y, x, y - r + 3, '#3a3348').line(x, y, x + r - 4, y + 1, '#e5533d');
    },

    desk(pc, x, y, s = 1, seed = 1) {
      const w = 56 * s, r = random(seed);
      pc.rect(x + 5 * s, y + 10 * s, 4 * s, 52 * s, '#59607c').rect(x + w - 9 * s, y + 10 * s, 4 * s, 52 * s, '#434a66');
      pc.box(x + 3 * s, y + 9 * s, w - 6 * s, 12 * s, '#b98654', '#5e3a30').rect(x + 6 * s, y + 12 * s, w - 12 * s, 5 * s, '#7c5038');
      pc.at(0, 0, 1).poly([[x + 5 * s, y], [x + w - 5 * s, y], [x + w, y + 9 * s], [x, y + 9 * s]], '#e3b173', { line: '#5e3a30' });
      pc.rect(x, y + 9 * s, w, 2 * s, '#c08a52');
      const c = ['#e5533d', '#2f8f9d', '#ffc53d', '#7a4fc0'][Math.floor(r() * 4)];
      pc.poly([[x + 14 * s, y + 2 * s], [x + 30 * s, y + 2 * s], [x + 31 * s, y + 6 * s], [x + 12 * s, y + 6 * s]], c, { line: mix(c, '#1a1426', 0.5) });
      if (r() > 0.4) pc.line(x + 36 * s, y + 6 * s, x + 44 * s, y + 3 * s, '#ffd23f', Math.max(1, s));
    },

    /** Figurante aleatório (aluno de uniforme), sempre igual para a mesma seed. */
    extra(seed, scale = 0.62, opts = {}) {
      const r = random(seed * 977 + 3);
      const pick = (a) => a[Math.floor(r() * a.length)];
      const id = `_extra${seed}`;
      if (!E.characters.has(id)) {
        E.characters.add({
          id, name: 'Aluno', hidden: true, skin: pick(['clara', 'media', 'morena', 'escura']), eyes: '#3a2a20',
          hair: { style: pick(['cacheado', 'liso', 'ondulado', 'cacheado', 'liso']), color: pick(['#33222c', '#5a3826', '#8a5a30', '#2c2a3e', '#b07a3a']) },
          outfit: { type: pick(['uniforme', 'uniforme', 'jaqueta', 'moletom']), color: pick(['#fbf4e4', '#fbf4e4', '#5f86b8', '#8a6fae']), short: r() > 0.4, trim: '#ffc53d', pants: pick(['#3b4a78', '#4a4f63', '#5a4a6a']) },
        });
      }
      const S = E.characterArt.SPRITE;
      const k = scale / 0.75;
      const pc = new PixelCanvas(Math.ceil(S.w * k) + 2, Math.ceil(S.h * k) + 2).at(S.ox * k, S.oy * k, scale);
      return E.characterArt.drawOn(pc, id, { face: pick(['feliz', 'neutro', 'rindo']), pose: pick(['solto', 'bolso', 'cruzado', 'celular', 'cintura']), ...opts });
    },
  };

  E.kit = kit;
})(window.Escolares);
