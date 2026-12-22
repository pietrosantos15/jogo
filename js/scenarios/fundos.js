/** Fundos da escola: carteiras velhas, mangueira e muito silêncio. */
(function (E) {
  'use strict';
  const K = E.kit;
  E.scenarios.add({
    id: 'fundos', name: 'Atrás da escola', width: 960, ambience: 'vento',
    sky(pc, time) { K.sky(pc, time, 0.735); },
    paint(pc, time) {
      const sunset = time === 'tarde', W = 960;
      K.skyline(pc, 132, 41, sunset ? ['#a8607f', '#8a4f78', '#6e4068'] : undefined);
      const leaf = sunset ? ['#2f4a44', '#4a7a48', '#7fa04c', '#e0c060'] : undefined;
      // muro do fundo (à direita)
      pc.rect(560, 112, 400, 62, '#c98a6a').rect(560, 108, 400, 5, '#e8b08a').rect(560, 113, 400, 1, '#8a5248');
      for (let y = 118; y < 172; y += 7) for (let x = 560 + ((y % 2) * 8); x < W; x += 16) pc.rect(x, y, 15, 1, '#a86a54').rect(x, y, 1, 6, '#a86a54');
      // parede da escola (à esquerda)
      const wall = '#eccb94';
      pc.rect(0, 24, 600, 152, wall).speckle(0, 30, 600, 130, '#d8b076', 0.02, 13, 4).rect(0, 20, 606, 6, '#fdf1d4').rect(0, 26, 606, 2, '#a8805c').rect(598, 28, 2, 148, '#a8805c').rect(590, 28, 8, 148, '#d8b076');
      pc.rect(0, 156, 600, 20, '#a86a54').rect(0, 156, 600, 1, '#d99a7a').speckle(0, 157, 600, 18, '#8a5248', 0.06, 4, 3);
      // reboco caído mostrando tijolo
      const brick = (pts, seed) => {
        pc.at(0, 0, 1).blob(pts, '#c0694a', { line: '#a8805c' });
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        for (let y = Math.min(...ys); y < Math.max(...ys); y += 6) { pc.poly([[Math.min(...xs), y], [Math.max(...xs), y], [Math.max(...xs), y + 1], [Math.min(...xs), y + 1]], '#e0a080', { only: ['#c0694a'] }); for (let x = Math.min(...xs) + ((y / 6) % 2 | 0) * 6 + seed; x < Math.max(...xs); x += 12) pc.poly([[x, y], [x + 1, y], [x + 1, y + 6], [x, y + 6]], '#e0a080', { only: ['#c0694a'] }); }
      };
      brick([[196, 96], [220, 88], [240, 100], [232, 122], [206, 126], [190, 112]], 0); brick([[520, 44], [552, 40], [560, 58], [540, 70], [518, 62]], 3); brick([[60, 34], [84, 30], [92, 46], [70, 54]], 2);
      // porta e janelas altas
      K.door(pc, 34, 82, 44, 92, '#59788a', 'SAIDA');
      for (const x of [112, 160, 262, 310, 440, 488]) K.window(pc, x, 48, 32, 20, { glass: sunset ? ['#8a5a80', '#f09a6a'] : undefined, bars: 4 });
      // calha e ar-condicionado
      pc.rect(366, 28, 7, 148, '#8a96a4').rect(366, 28, 2, 148, '#c0ccd4').rect(364, 60, 11, 3, '#59607c').rect(364, 124, 11, 3, '#59607c').rect(366, 172, 14, 6, '#8a96a4');
      pc.box(392, 70, 38, 24, '#dfe6ea', '#59607c', '#ffffff').ellipse(404, 82, 8, 8, '#8a96a4').ellipse(404, 82, 3, 3, '#59607c'); for (let i = 0; i < 4; i++) pc.rect(417, 76 + i * 4, 10, 1, '#8a96a4');
      // grafites
      K.text(pc, '2ºA', 254, 92, '#2f8f9d', 5); K.text(pc, 'MANDA AQUI', 254, 121, '#e5533d', 2);
      K.text(pc, 'MENTIRA ASS: 2ºB', 256, 136, '#7a4fc0', 1);
      pc.at(0, 0, 1).ellipse(478, 116, 20, 18, '#8fd8a0', { line: '#2f7d50' }).ellipse(471, 111, 4, 6, '#ffffff').ellipse(485, 111, 4, 6, '#ffffff').ellipse(472, 113, 2, 3, '#2a2440').ellipse(486, 113, 2, 3, '#2a2440').poly([[466, 121], [490, 121], [484, 129], [472, 129]], '#2a2440').rect(474, 121, 3, 3, '#ffffff');
      // chão de terra e grama
      pc.gradient(0, 174, W, 96, sunset ? ['#a88a5a', '#8a7048'] : ['#c4a878', '#a88a5a']); pc.speckle(0, 178, W, 92, '#7c6444', 0.015, 5, 3).speckle(0, 178, W, 92, '#d8b884', 0.012, 8, 3);
      const g = sunset ? ['#8fa850', '#4a7a48'] : undefined;
      for (const [x, w] of [[90, 150], [430, 120], [610, 350]]) pc.ellipse(x + w / 2, 184, w / 2, 9, sunset ? '#7a9448' : '#6fae58').ellipse(x + w / 2, 240, w / 2 + 20, 16, sunset ? '#7a9448' : '#6fae58');
      K.grassTufts(pc, 0, 172, W, 14, 14, g); K.grassTufts(pc, 0, 214, W, 50, 15, g);
      pc.poly([[78, 174], [30, 174], [10, 200], [960, 214], [960, 200], [140, 190]], '#c4a474', { alpha: 0.5 });
      // caixa d'água sobre tijolos
      pc.box(128, 150, 54, 24, '#b0684c', '#5e3428').box(122, 112, 66, 40, '#4a8fc8', '#24507c', '#8fc4ec').rect(122, 122, 66, 2, '#24507c').rect(122, 138, 66, 2, '#24507c').rect(127, 114, 5, 36, '#8fc4ec').rect(118, 107, 74, 6, '#3a78b0').rect(118, 107, 74, 1, '#8fc4ec');
      // carteiras velhas empilhadas
      const old = (x, y, flip) => { pc.rect(x + 3, y + 6, 3, 28, '#59607c').rect(x + 33, y + 6, 3, 28, '#434a66').box(x, y, 40, 7, flip ? '#a8744a' : '#c0905c', '#4a2c34', '#e0b47c'); };
      old(572, 142); old(614, 142); old(592, 112, true); pc.line(640, 112, 668, 174, '#59607c', 3).line(652, 112, 640, 174, '#434a66', 3).box(632, 106, 28, 8, '#c9584a', '#5e2c34').box(622, 86, 8, 22, '#c9584a', '#5e2c34');
      pc.box(520, 146, 34, 30, '#c49a6a', '#5e3428', '#e8c490').rect(522, 158, 30, 2, '#8a5a3c').line(523, 148, 551, 172, '#8a5a3c').box(528, 124, 26, 22, '#b08454', '#5e3428', '#d9ac78').rect(530, 134, 22, 2, '#7c5038');
      // mangueira grande
      K.tree(pc, 812, 178, 1.5, 17, leaf);
      const r = K.random(6);
      for (let i = 0; i < 12; i++) { const x = 750 + r() * 124, y = 62 + r() * 28; pc.ellipse(x, y, 3.4, 4, '#ffb03d', { line: '#a85a2a' }).rect(x - 2, y - 2, 1, 2, '#ffe08a'); }
      // coração entalhado (pista sutil)
      K.text(pc, 'M♥L', 806, 148, '#e8b888', 1);
      // luz do pôr do sol
      if (sunset) { pc.poly([[640, 60], [960, 30], [960, 260], [420, 262]], '#ffb060', { alpha: 0.13 }); pc.poly([[720, 90], [900, 60], [800, 262], [540, 262]], '#ffe0a0', { alpha: 0.12 }); }
      K.grade(pc, time);
    },
    front(pc, time) {
      // mato alto na frente
      const r = K.random(77);
      for (let i = 0; i < 260; i++) {
        const x = r() * 960, h = 8 + r() * 16;
        if (x > 330 && x < 400) continue;
        pc.at(0, 0, 1).poly([[x, 271], [x + 3 + r() * 5, 271 - h], [x + 4, 271]], ['#2f4a44', '#3f6a48', '#5f8a4c'][i % 3]);
      }
      K.grade(pc, time);
    },
    animate(fx, time) {
      fx.clouds(time, 3, 20, 80);
      fx.leaves(time === 'tarde' ? '#f0b050' : '#86c462', 14);
      fx.fireflies(620, 120, 320, 80);
      if (time === 'tarde') fx.glow('#ff8a4a', 0.16);
    },
  });
})(window.Escolares);
