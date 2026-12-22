/** Cantina da Dona Cida. O balcão fica na camada da frente. */
(function (E) {
  'use strict';
  const K = E.kit;
  E.scenarios.add({
    id: 'cantina', name: 'Cantina', width: 480, ambience: 'galera',
    paint(pc, time) {
      pc.rect(0, 0, 480, 178, '#fbe3b8').speckle(0, 0, 480, 120, '#f2d49c', 0.012, 4, 3);
      // azulejos
      for (let y = 96; y < 176; y += 12) for (let x = 0; x < 480; x += 12) pc.box(x, y, 12, 12, ((x + y) / 12) % 2 ? '#fdf6e4' : '#8fcfc4', '#cfe0d4');
      pc.rect(0, 93, 480, 4, '#d9583f').rect(0, 96, 480, 1, '#a83c34').rect(0, 172, 480, 6, '#7c4a3c');
      K.tiles(pc, 178, '#e3a878', '#d09060', '#7c4a3c');
      // cardápio
      pc.box(20, 22, 176, 68, '#8c5a4c', '#4a2c34', '#c08a6a').rect(24, 26, 168, 60, '#2c2f48');
      K.text(pc, 'CANTINA DA CIDA', 32, 30, '#ffd76a', 2);
      [['COXINHA', '$6'], ['PAO DE QUEIJO', '$4'], ['MISTO', '$7'], ['SUCO MORANGO', '$5'], ['FIADO', 'NAO!']].forEach(([a, b], i) => {
        K.text(pc, a, 34, 45 + i * 8, i === 4 ? '#ff9a9a' : '#eef6e4'); pc.rect(102, 49 + i * 8, 52, 1, '#59607c'); K.text(pc, b, 160, 45 + i * 8, i === 4 ? '#ff9a9a' : '#8fe0d0');
      });
      // prateleira atrás do balcão
      pc.rect(16, 116, 176, 4, '#a8643c').rect(16, 119, 176, 1, '#5e3428');
      [['#e5533d', 8], ['#ffc53d', 6], ['#4fa057', 9], ['#d6508c', 7], ['#2f8f9d', 8], ['#e8a04a', 6]].forEach(([c, w], i) => pc.box(24 + i * 28, 100, w + 4, 16, c, '#3a2c44').rect(27 + i * 28, 97, w - 2, 3, '#fbf7ec').rect(26 + i * 28, 106, w, 4, '#fff6dc'));
      // geladeira
      pc.box(214, 62, 50, 116, '#e0402f', '#7c1c24', '#ff8a7a').rect(219, 80, 40, 84, '#a9dfe8').box(219, 66, 40, 11, '#fff6dc', '#7c1c24'); K.text(pc, 'GELADO', 228, 69, '#e0402f');
      for (let r = 0; r < 4; r++) { pc.rect(219, 98 + r * 20, 40, 2, '#eef8fa'); for (let i = 0; i < 5; i++) pc.rect(222 + i * 8, 86 + r * 20, 5, 12, ['#e5533d', '#4fa057', '#ffc53d', '#7a4fc0'][(i + r) % 4]).rect(223 + i * 8, 84 + r * 20, 3, 2, '#fbf7ec'); }
      pc.at(0, 0, 1).poly([[222, 164], [242, 80], [250, 80], [230, 164]], '#ffffff', { alpha: 0.3 });
      // janela grande pro pátio
      const glass = time === 'tarde' ? ['#c0688a', '#f59a6a', '#ffdf9a'] : ['#6bb8ec', '#b5e4f2', '#e4f4d4'];
      K.window(pc, 292, 20, 168, 62, { glass, bars: 4 });
      pc.ellipse(330, 78, 26, 14, '#4fa057', { alpha: 0.85 }).ellipse(392, 76, 34, 18, '#2f7d50', { alpha: 0.85 }).ellipse(444, 80, 22, 13, '#4fa057', { alpha: 0.85 });
      pc.rect(289, 83, 174, 2, '#fdf6e4'); for (const x of [334, 376, 418]) pc.rect(x, 20, 1, 62, '#fdf6e4');
      // toldo
      for (let i = 0; i < 12; i++) pc.poly([[286 + i * 15, 10], [301 + i * 15, 10], [301 + i * 15, 24], [293.5 + i * 15, 29], [286 + i * 15, 24]], i % 2 ? '#fff6dc' : '#2f8f9d', { line: i % 2 ? '#c9bca0' : '#1f5a6a' });
      // mesa ao fundo
      pc.ellipse(410, 152, 44, 7, '#e8a04a', { line: '#7c4a3c' }).rect(407, 158, 6, 24, '#59607c').ellipse(410, 183, 16, 3, '#434a66').box(396, 142, 8, 10, '#d6508c', '#7a2850').rect(399, 136, 1, 6, '#ffffff').ellipse(424, 150, 9, 2.4, '#fbf7ec').ellipse(424, 148, 4, 3, '#d98a3a');
      K.grade(pc, time);
    },
    front(pc, time) {
      // balcão com estufa de salgados
      pc.box(-4, 164, 204, 110, '#c9603c', '#5e2c34').rect(-4, 164, 204, 1, '#e88a5c');
      for (let x = 2; x < 198; x += 28) pc.box(x, 174, 24, 92, '#b5502f', '#8a3a2c', '#d9704a');
      pc.rect(-4, 156, 210, 9, '#fbe9c2').rect(-4, 156, 210, 2, '#fffbe8').rect(-4, 164, 210, 2, '#a8805c');
      pc.rect(112, 126, 84, 2, '#8fa0b4').rect(112, 126, 2, 31, '#8fa0b4').rect(194, 126, 2, 31, '#8fa0b4').rect(114, 153, 80, 3, '#59607c').rect(114, 140, 80, 1, '#8fa0b4');
      for (let i = 0; i < 7; i++) pc.at(0, 0, 1).poly([[117 + i * 11, 153], [121.5 + i * 11, 143], [126 + i * 11, 153]], '#d98a3a', { line: '#7c4318' }).rect(121 + i * 11, 147, 1, 2, '#ffc97a');
      for (let i = 0; i < 6; i++) pc.ellipse(123 + i * 12, 136, 4.5, 3.6, '#f2c66a', { line: '#a87430' }).rect(121 + i * 12, 134, 2, 1, '#fff0b8');
      pc.box(16, 142, 20, 14, '#59607c', '#2c2f48', '#8fa0b4').rect(19, 145, 8, 4, '#a8f0b0').box(46, 146, 8, 10, '#e0402f', '#7c1c24').box(56, 146, 8, 10, '#ffc53d', '#a8762a').rect(49, 143, 2, 3, '#e0402f').rect(59, 143, 2, 3, '#ffc53d');
      K.grade(pc, time);
    },
    animate(fx) { fx.extras([[262, 188, 51, 0.6], [448, 190, 54, 0.62, true]]); fx.steam(150, 122); },
  });
})(window.Escolares);
