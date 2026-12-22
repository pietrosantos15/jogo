/** Frente da escola: usada no menu, na chegada e na saída. */
(function (E) {
  'use strict';
  const K = E.kit;

  E.scenarios.add({
    id: 'fachada', name: 'Entrada da escola', width: 800, ambience: 'passaros',

    sky(pc, time) { K.sky(pc, time, 0.3); },

    paint(pc, time) {
      const sunset = time === 'tarde';
      K.skyline(pc, 140, 11, sunset ? ['#a86a8a', '#8f5a80', '#7a4c74'] : undefined);
      K.tree(pc, 330, 168, 0.8, 4);
      K.tree(pc, 792, 168, 0.95, 9);

      // --- prédio ---
      const wall = '#f6dfae', shade = '#e3c088', trim = '#d9583f', trimD = '#a83c34', base = '#8c5a4c';
      const bx = 352, bw = 416, by = 62, bh = 112;
      pc.rect(bx, by, bw, bh, wall);
      pc.speckle(bx, by, bw, bh, shade, 0.012, 3, 3);
      pc.rect(bx, by, bw, 4, shade).rect(bx, by + 52, bw, 5, trim).rect(bx, by + 57, bw, 2, trimD).rect(bx, by + bh - 14, bw, 14, base).rect(bx, by + bh - 14, bw, 1, '#b07a64');
      pc.rect(bx, by, 5, bh - 14, shade).rect(bx + bw - 5, by, 5, bh - 14, shade);
      // telhado
      pc.at(0, 0, 1).poly([[bx - 10, by + 1], [bx + 12, by - 20], [bx + bw - 12, by - 20], [bx + bw + 10, by + 1]], '#c4533c', { line: '#6e2c34' });
      for (let y = by - 16; y < by; y += 5) for (let x = bx - 6 + ((y / 5) % 2) * 5; x < bx + bw + 6; x += 10) pc.poly([[x, y], [x + 7, y], [x + 6, y + 2], [x + 1, y + 2]], y % 2 ? '#dd6c4c' : '#a23f38', { only: ['#c4533c'] });
      pc.rect(bx - 10, by, bw + 20, 3, '#fdf1d4').rect(bx - 10, by + 3, bw + 20, 1, '#a8805c');
      // janelas
      const glass = sunset ? ['#e8876a', '#ffd38a'] : undefined;
      for (const x of [368, 408, 448, 640, 680, 720]) {
        K.window(pc, x, by + 14, 26, 28, { glass, curtain: x % 80 ? null : '#e8b05a' });
        K.window(pc, x, by + 68, 26, 24, { glass });
      }
      // torre central
      pc.rect(490, 30, 140, 144, '#fbe9c2').rect(490, 30, 4, 144, shade).rect(626, 30, 4, 144, shade);
      pc.rect(489, 30, 1, 144, '#a8805c').rect(630, 30, 1, 144, '#a8805c');
      pc.poly([[482, 31], [560, 4], [638, 31]], '#c4533c', { line: '#6e2c34' }).poly([[500, 28], [560, 8], [566, 10], [512, 29]], '#dd6c4c', { only: ['#c4533c'] });
      pc.rect(482, 30, 156, 3, '#fdf1d4').rect(482, 33, 156, 1, '#a8805c');
      K.clock(pc, 560, 50, 11);
      pc.box(500, 70, 120, 17, '#2c3a5e', '#1a1f3a', '#46598a');
      K.text(pc, 'ESCOLA MACHADO', 534, 73, '#ffd76a', 1);
      K.text(pc, 'ENSINO MEDIO', 538, 80, '#cfe0f4', 1);
      for (const x of [502, 594]) K.window(pc, x, 96, 22, 26, { glass });
      // entrada
      pc.rect(532, 96, 56, 78, '#a83c34').rect(535, 99, 50, 75, '#3a2c44');
      pc.box(537, 101, 23, 73, '#3f7f88', '#1f3f50', '#6ab0b0').box(560, 101, 23, 73, '#3f7f88', '#1f3f50', '#6ab0b0');
      for (const x of [541, 564]) pc.rect(x, 107, 15, 30, sunset ? '#ffc98a' : '#a9dfe8').rect(x + 2, 109, 3, 10, '#f3ffff').rect(x, 144, 15, 22, '#336873');
      pc.rect(555, 140, 2, 8, '#ffd76a').rect(563, 140, 2, 8, '#ffd76a');
      pc.poly([[524, 98], [532, 88], [588, 88], [596, 98]], '#e5704d', { line: '#6e2c34' });
      for (let x = 530; x < 592; x += 12) pc.rect(x, 90, 6, 7, '#fdf1d4');
      // mastro
      pc.rect(470, 40, 2, 134, '#cfd3dc').rect(471, 40, 1, 134, '#8b90a4').rect(469, 37, 4, 4, '#ffd76a');

      // --- chão ---
      pc.gradient(0, 166, pc.w, 14, ['#6fb35a', '#569a50']);
      K.grassTufts(pc, 0, 168, pc.w, 12, 4);
      K.bush(pc, 356, 172, 120, 3); K.bush(pc, 642, 172, 120, 8);
      pc.rect(520, 166, 80, 16, '#e2cba4').rect(520, 166, 80, 1, '#f6e6c4');

      // muro + grade à esquerda
      pc.rect(0, 128, 300, 50, '#e8c48c').rect(0, 128, 300, 1, '#fdf1d4').rect(0, 172, 300, 6, '#8c5a4c');
      for (let y = 134; y < 172; y += 8) for (let x = (y % 16 ? 0 : 8); x < 300; x += 16) pc.rect(x, y, 15, 1, '#d2a970').rect(x, y, 1, 7, '#d2a970');
      pc.rect(-2, 124, 304, 5, '#d9583f').rect(-2, 128, 304, 1, '#a83c34');
      // grafite no muro
      pc.at(0, 0, 1).ellipse(196, 150, 13, 12, '#f2b632').ellipse(191, 147, 1.6, 2.4, '#3a2c44').ellipse(200, 147, 1.6, 2.4, '#3a2c44').poly([[189, 153], [203, 153], [199, 158], [193, 158]], '#e5533d');
      K.text(pc, 'PAZ NA PROVA', 216, 142, '#2f8f9d', 1); K.text(pc, 'GUERRA NO FUTSAL', 216, 150, '#d6508c', 1);
      // pilares do portão
      for (const x of [300, 338]) pc.box(x, 112, 14, 66, '#f6dfae', '#8c5a4c', '#fff3d2').rect(x - 2, 109, 18, 5, '#d9583f').rect(x + 10, 116, 3, 60, '#d9b682');
      for (let x = 316; x < 337; x += 5) pc.rect(x, 122, 2, 54, '#3f5f78');
      pc.rect(314, 130, 24, 2, '#3f5f78').rect(314, 166, 24, 2, '#3f5f78');

      // calçada e rua
      pc.rect(0, 178, pc.w, 48, '#d8cbbd').rect(0, 178, pc.w, 1, '#efe5d6');
      for (let x = 0; x < pc.w; x += 32) pc.line(x, 179, x - 14, 225, '#bfae9f');
      pc.rect(0, 198, pc.w, 1, '#bfae9f').speckle(0, 179, pc.w, 46, '#c8b8a8', 0.02, 6, 2);
      pc.rect(0, 224, pc.w, 5, '#f1e8da').rect(0, 229, pc.w, 3, '#8d8392');
      pc.rect(0, 232, pc.w, 38, '#5d5a70').speckle(0, 232, pc.w, 38, '#6d6a80', 0.05, 2, 2);
      for (let x = 10; x < pc.w; x += 60) pc.rect(x, 250, 32, 3, '#e8d27a');

      // ponto de ônibus
      pc.rect(26, 110, 3, 72, '#59607c').rect(104, 110, 3, 72, '#59607c').rect(29, 122, 75, 40, '#a9dfe8');
      pc.poly([[34, 162], [58, 122], [70, 122], [46, 162]], '#d8f6f8').rect(18, 104, 98, 7, '#2f8f9d').rect(18, 104, 98, 1, '#7fd0d0').rect(18, 111, 98, 1, '#1f5a6a');
      K.text(pc, 'ONIBUS', 55, 105, '#fff6dc', 1);
      pc.rect(38, 164, 58, 4, '#d98a4a').rect(38, 167, 58, 1, '#8c5a3c').rect(42, 168, 3, 12, '#59607c').rect(88, 168, 3, 12, '#59607c');
      // bicicletário
      for (let i = 0; i < 2; i++) {
        const x = 400 + i * 36, c = ['#e5533d', '#7a4fc0'][i];
        pc.ellipse(x, 180, 9, 9, '#3a3348').ellipse(x, 180, 7, 7, '#d8cbbd').ellipse(x + 22, 180, 9, 9, '#3a3348').ellipse(x + 22, 180, 7, 7, '#d8cbbd');
        pc.line(x, 180, x + 7, 168, c, 2).line(x + 7, 168, x + 18, 168, c, 2).line(x + 18, 168, x + 10, 180, c, 2).line(x + 10, 180, x, 180, c, 2).line(x + 22, 180, x + 17, 163, c, 2).rect(x + 13, 162, 6, 2, '#3a3348').rect(x + 4, 165, 6, 2, '#3a3348');
      }
      // poste
      pc.rect(684, 84, 4, 98, '#3f4a60').rect(684, 84, 1, 98, '#7a86a0').rect(676, 80, 20, 5, '#3f4a60').rect(679, 85, 14, 3, '#fff0b0').rect(680, 178, 12, 4, '#3f4a60');
      K.grade(pc, time);
    },

    animate(fx, time) {
      fx.clouds(time, 4, 14, 66);
      fx.birds(3);
      fx.flag(472, 42);
      fx.extras([[596, 184, 11, 0.5], [738, 190, 14, 0.6], [762, 190, 21, 0.6, true], [380, 188, 17, 0.6], [146, 186, 25, 0.6]]);
      fx.leaves(time === 'tarde' ? '#f0a050' : '#86c462', 8);
      if (time === 'tarde') fx.glow('#ff9a5a', 0.16);
    },
  });
})(window.Escolares);
