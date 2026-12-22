/** Corredor principal (cenário largo, explorável). */
(function (E) {
  'use strict';
  const K = E.kit, { mix } = E.art;
  E.scenarios.add({
    id: 'corredor', name: 'Corredor', width: 960, ambience: 'galera',
    paint(pc, time) {
      const W = 960, wall = '#dfe9dc', low = '#e8a04a';
      pc.rect(0, 0, W, 178, wall).rect(0, 0, W, 16, '#b9c8c4').rect(0, 16, W, 2, '#8aa09e').speckle(0, 20, W, 90, '#d0dece', 0.01, 5, 3);
      pc.rect(0, 118, W, 58, low).rect(0, 115, W, 3, '#fff6dc').rect(0, 118, W, 1, '#b87430').speckle(0, 120, W, 50, '#d98f3c', 0.012, 9, 4);
      pc.rect(0, 170, W, 8, '#7c4a3c').rect(0, 170, W, 1, '#b07a5a');
      K.tiles(pc, 178, '#c9d6d6', '#b2c3c6', '#6a7a88');
      // luminárias
      for (let x = 60; x < W; x += 160) {
        pc.box(x, 5, 70, 7, '#fffbe4', '#7a8a96').rect(x + 2, 12, 66, 1, '#fff0b0');
        pc.at(0, 0, 1).poly([[x, 13], [x + 70, 13], [x + 104, 178], [x - 34, 178]], '#fffbe0', { alpha: 0.12 });
        pc.ellipse(x + 35, 196, 58, 9, '#ffffff', { alpha: 0.25 });
      }
      // armários
      const locker = (x, c, n, open) => {
        const d = mix(c, '#1a1a3a', 0.42), l = mix(c, '#ffffff', 0.3);
        pc.box(x, 74, 20, 100, c, d, l).rect(x + 1, 75, 1, 98, l).rect(x + 17, 75, 2, 98, mix(c, '#1a1a3a', 0.18));
        for (let i = 0; i < 3; i++) pc.rect(x + 5, 81 + i * 4, 10, 1, d).rect(x + 5, 160 + i * 4, 10, 1, d);
        pc.box(x + 6, 96, 9, 7, '#fff6dc', d); K.text(pc, String(n), x + (n > 9 ? 7 : 9), 97, d);
        pc.rect(x + 14, 122, 2, 7, '#eef2f4').rect(x + 14, 128, 2, 2, d);
        if (open) pc.box(x + 4, 107, 9, 9, '#ffe36a', '#b8902a').rect(x + 6, 110, 5, 1, '#8a6a2a').rect(x + 6, 112, 3, 1, '#8a6a2a');
      };
      const cols = ['#4a86b8', '#4a86b8', '#4a86b8', '#4a86b8'];
      for (let i = 0; i < 7; i++) locker(24 + i * 20, cols[i % 4], i + 1);
      for (let i = 0; i < 8; i++) locker(556 + i * 20, '#c9584a', i + 11, i === 3);
      pc.rect(22, 70, 144, 5, '#38678f').rect(554, 70, 164, 5, '#9a3f3a');
      pc.rect(30, 62, 24, 8, '#8a5a3c').rect(58, 58, 14, 12, '#4f9a3c').rect(56, 66, 18, 4, '#a8643c').box(600, 60, 30, 10, '#c49a6a', '#7c5038');
      // portas
      K.door(pc, 192, 78, 46, 96, '#2f8f9d', '2ºA');
      K.door(pc, 480, 78, 46, 96, '#8a5fc0', '2ºB');
      K.door(pc, 878, 78, 46, 96, '#a8643c', 'QUADRA');
      // mural
      pc.box(268, 40, 190, 70, '#a8643c', '#5e3428', '#d99a5e').rect(273, 45, 180, 60, '#d9a866').speckle(273, 45, 180, 60, '#c08a4c', 0.08, 4, 1).speckle(273, 45, 180, 60, '#efc78a', 0.05, 7, 1);
      K.text(pc, 'MURAL', 351, 47, '#5e3428', 1);
      K.poster(pc, 280, 54, 54, 44, '#e5533d', 'INTERCLASSE', '#fff6dc'); K.text(pc, '2ºA X 2ºB', 291, 66, '#ffd76a'); E.characterArt.ball(pc.at(307, 84, 1), 0, 0, 8); pc.at(0, 0, 1);
      K.poster(pc, 342, 56, 34, 28, '#8fe0d0', 'XADREZ'); for (let i = 0; i < 12; i++) pc.rect(349 + (i % 6) * 3, 68 + Math.floor(i / 6) * 3 + 0, 3, 3, (i + Math.floor(i / 6)) % 2 ? '#2a2440' : '#fbf7ec');
      K.poster(pc, 384, 54, 30, 38, '#fbf7ec', 'CINE'); pc.rect(389, 64, 20, 14, '#2c3a5e').rect(391, 66, 16, 8, '#8fd8ff'); K.text(pc, 'SEXTA', 390, 82, '#a83c34');
      K.poster(pc, 420, 58, 26, 24, '#ffe36a', 'PERDI'); K.text(pc, '1 PE', 426, 70, '#2a2440');
      K.poster(pc, 338, 89, 80, 12, '#f7a0b4', 'FESTA JUNINA VEM AI');
      // banco, bebedouro, extintor
      pc.box(300, 152, 126, 6, '#d98a4a', '#5e3428', '#f6b878').rect(310, 158, 5, 20, '#59607c').rect(410, 158, 5, 20, '#59607c');
      pc.box(246, 126, 12, 26, '#e0402f', '#7c1c24', '#ff8a7a').rect(249, 121, 6, 5, '#3a3348').rect(249, 134, 6, 7, '#fff6dc');
      pc.box(738, 118, 40, 56, '#b8c4d0', '#59607c', '#eef4f8').rect(740, 122, 36, 8, '#8fa0b4').rect(744, 114, 4, 6, '#59607c').rect(766, 114, 4, 6, '#59607c').rect(744, 113, 7, 2, '#59607c').rect(766, 113, 7, 2, '#59607c').rect(747, 116, 1, 7, '#8fd8ff');
      K.poster(pc, 731, 78, 54, 24, '#8fd8ff', 'NAO CUSPA'); K.text(pc, 'NO BEBEDOURO', 735, 90, '#2a2440');
      // vitrine de troféus
      pc.box(796, 60, 66, 114, '#8c5a4c', '#4a2c34', '#c08a6a').rect(801, 66, 56, 82, '#3a3050');
      for (let i = 0; i < 2; i++) pc.rect(801, 104 + i * 40, 56, 3, '#c08a6a');
      const cup = (x, y, c) => pc.rect(x, y, 12, 3, c).rect(x + 1, y + 3, 10, 6, c).rect(x + 3, y + 9, 6, 3, c).rect(x + 5, y + 12, 2, 5, c).rect(x + 2, y + 17, 8, 3, '#5e3428').rect(x + 2, y + 1, 2, 7, '#fff6c0').rect(x - 2, y + 2, 2, 5, c).rect(x + 12, y + 2, 2, 5, c);
      cup(808, 84, '#ffc53d'); cup(836, 84, '#cfd6e4'); cup(808, 124, '#d98a4a'); cup(836, 124, '#ffc53d');
      pc.poly([[803, 148], [826, 66], [838, 66], [815, 148]], '#ffffff', { alpha: 0.14 }); K.text(pc, 'TROFEUS', 816, 156, '#ffd76a');
      // caixa de achados e perdidos
      pc.poly([[682, 152], [724, 152], [721, 180], [685, 180]], '#d9a866', { line: '#5e3428' }).rect(680, 149, 46, 5, '#efc78a').poly([[690, 149], [694, 140], [704, 142], [706, 149]], '#7a4fc0', { line: '#3a2460' }).poly([[708, 149], [712, 143], [719, 149]], '#e5533d', { line: '#7c2c34' });
      K.text(pc, 'ACHADOS', 689, 162, '#5e3428');
      K.grade(pc, time);
    },
    animate(fx) {
      fx.extras([[98, 190, 31, 0.62], [462, 188, 34, 0.62, true], [500, 190, 37, 0.62], [858, 190, 40, 0.62, true]]);
      fx.dust(0, 30, 960, 140, '#fffbe0');
    },
  });
})(window.Escolares);
