/** Sala do 2º A. */
(function (E) {
  'use strict';
  const K = E.kit;
  E.scenarios.add({
    id: 'sala', name: 'Sala do 2º A', width: 480, ambience: null,
    paint(pc, time) {
      const wall = '#f3dfb8', low = '#5f9ea0';
      pc.rect(0, 0, 480, 176, wall).gradient(0, 0, 480, 26, ['#d9bd90', wall]).speckle(0, 20, 480, 100, '#ead2a4', 0.01, 5, 3);
      pc.rect(0, 126, 480, 50, low).rect(0, 124, 480, 3, '#fbf0d6').rect(0, 127, 480, 1, '#3f7478');
      for (let x = 0; x < 480; x += 24) pc.rect(x, 128, 1, 44, '#528c90');
      pc.rect(0, 170, 480, 6, '#3f5a6a').rect(0, 170, 480, 1, '#7ab8b8');
      K.tiles(pc, 176, '#d9b88c', '#caa577', '#7c5a4a');
      // lousa
      pc.box(76, 34, 212, 88, '#a86a3e', '#5e3428', '#d99a5e').rect(81, 39, 202, 76, '#234f45').gradient(82, 40, 200, 74, ['#2f6b57', '#28604f']);
      pc.speckle(84, 42, 196, 70, '#3c7a64', 0.03, 8, 5);
      K.text(pc, 'MATEMATICA', 92, 48, '#eef6e4', 2);
      K.text(pc, 'F(X) = AX² + BX + C', 94, 66, '#ffe08a', 1);
      K.text(pc, 'PROVA NA SEXTA!', 94, 78, '#ff9a9a', 1);
      K.text(pc, 'NAO E BRINCADEIRA', 94, 86, '#cfe4d4', 1);
      pc.line(214, 104, 272, 104, '#eef6e4').line(240, 52, 240, 108, '#eef6e4');
      for (let i = -13; i <= 13; i++) pc.rect(240 + i * 2, 102 - (i * i) / 3.8, 2, 2, '#8fe0ff');
      pc.rect(78, 119, 208, 4, '#d99a5e').rect(110, 117, 8, 2, '#ffffff').rect(122, 117, 6, 2, '#ff9a9a').box(250, 114, 16, 6, '#3a4672', '#1a1f3a');
      // relógio, cartazes
      K.clock(pc, 182, 18, 9);
      K.poster(pc, 14, 44, 46, 34, '#ffd76a', 'SILENCIO'); K.text(pc, 'POR FAVOR', 20, 58, '#a83c34'); K.text(pc, 'OBRIGADA', 21, 66, '#a83c34');
      K.poster(pc, 20, 86, 34, 30, '#f7a0b4', 'GREMIO'); pc.at(0, 0, 1).ellipse(37, 105, 6, 6, '#d6508c').rect(35, 101, 4, 8, '#fff6dc');
      // janelas
      const glass = time === 'tarde' ? ['#c0688a', '#f59a6a', '#ffdf9a'] : ['#6bb8ec', '#b5e4f2', '#d9f2dc'];
      for (const x of [312, 398]) {
        K.window(pc, x, 34, 68, 78, { glass, bars: 3 });
        pc.ellipse(x + 20, 106, 14, 9, '#4fa057', { only: undefined, alpha: 0.8 }).ellipse(x + 46, 104, 18, 11, '#2f7d50', { alpha: 0.75 });
        pc.rect(x - 3, 113, 74, 2, '#fdf6e4').rect(x - 1, 78, 70, 1, '#fdf6e4').rect(x + 22, 34, 1, 78, '#fdf6e4').rect(x + 45, 34, 1, 78, '#fdf6e4');
        pc.rect(x - 6, 26, 80, 4, '#8c5a4c');
        for (const cx of [x - 5, x + 59]) { pc.rect(cx, 30, 14, 88, '#e8a04a'); for (let i = 2; i < 14; i += 4) pc.rect(cx + i, 30, 1, 88, '#c47a38'); pc.rect(cx, 116, 14, 2, '#c47a38'); }
      }
      // mesa da professora
      pc.box(20, 140, 78, 44, '#b98654', '#5e3a30', '#e3b173').rect(16, 136, 86, 6, '#e3b173').rect(16, 141, 86, 1, '#8a5a3c').box(28, 150, 62, 28, '#a87444', '#7c5038');
      pc.box(26, 126, 24, 10, '#e5533d', '#7c2c34').rect(28, 128, 20, 1, '#ff9a80').box(28, 121, 20, 6, '#2f8f9d', '#1a4a56');
      pc.ellipse(84, 130, 5, 5, '#e0402f', { line: '#7c1c24' }).rect(84, 123, 1, 3, '#5e3428').rect(85, 123, 3, 1, '#4fa057').rect(81, 127, 2, 2, '#ffb0a0');
      // luz da janela no chão
      for (const x of [300, 392]) pc.poly([[x + 12, 112], [x + 74, 112], [x + 30, 262], [x - 60, 262]], time === 'tarde' ? '#ffb070' : '#fff6cc', { alpha: 0.16 });
      K.grade(pc, time);
    },
    front(pc, time) {
      for (const [x, s] of [[-14, 4], [96, 9], [206, 2], [316, 13], [426, 6]]) K.desk(pc, x, 186, 1.35, s);
      K.grade(pc, time);
    },
    animate(fx, time) {
      fx.fan(248, 6);
      fx.dust(290, 40, 180, 140, time === 'tarde' ? '#ffd9a0' : '#fffbe0');
    },
  });
})(window.Escolares);
