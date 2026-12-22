/** Quadra poliesportiva coberta. */
(function (E) {
  'use strict';
  const K = E.kit;
  E.scenarios.add({
    id: 'quadra', name: 'Quadra', width: 480, ambience: 'galera',
    sky(pc, time) { K.sky(pc, time); },
    paint(pc, time) {
      const sunset = time === 'tarde';
      K.skyline(pc, 108, 31, sunset ? ['#a86a8a', '#8f5a80', '#7a4c74'] : undefined);
      for (const [x, s] of [[60, 1], [180, 2], [330, 3], [430, 4]]) K.tree(pc, x, 150, 0.7, s, sunset ? ['#4a3a4a', '#6a5a4a', '#8f7a50', '#d0a860'] : undefined);
      // cobertura metálica
      pc.rect(0, 0, 480, 22, '#4a5a78');
      for (let x = 0; x < 480; x += 8) pc.rect(x, 0, 2, 22, '#5f7294').rect(x + 5, 0, 1, 22, '#3a4660');
      pc.rect(0, 22, 480, 4, '#2c3a5e').rect(0, 40, 480, 2, '#2c3a5e');
      for (let x = 0; x < 480; x += 24) pc.line(x, 25, x + 12, 40, '#2c3a5e').line(x + 12, 40, x + 24, 25, '#2c3a5e');
      for (const x of [4, 236, 466]) pc.rect(x, 22, 10, 150, '#d9583f').rect(x, 22, 3, 150, '#f08a6a').rect(x + 8, 22, 2, 150, '#a83c34');
      for (const x of [90, 330]) pc.rect(x + 16, 40, 2, 6, '#2c3a5e').box(x, 46, 34, 6, '#fff6cc', '#59607c');
      // alambrado
      for (let x = -80; x < 480; x += 9) { pc.line(x, 72, x + 62, 134, '#8fa0b4'); pc.line(x + 62, 72, x, 134, '#8fa0b4'); }
      pc.rect(0, 70, 480, 2, '#59607c');
      // arquibancada
      for (let i = 0; i < 3; i++) pc.rect(0, 128 + i * 14, 480, 14, ['#e8dcc8', '#d8c8b4', '#c4b09c'][i]).rect(0, 128 + i * 14, 480, 3, '#fdf6e4').rect(0, 131 + i * 14, 480, 1, '#a8907c');
      for (let x = 20; x < 480; x += 52) for (let i = 0; i < 3; i++) pc.rect(x, 128 + i * 14, 14, 3, ['#2f8f9d', '#ffc53d'][(x / 52 + i) % 2 | 0]);
      // placar
      pc.box(180, 50, 118, 36, '#23263e', '#10121f', '#46598a'); K.text(pc, '2ºA', 190, 56, '#ffd76a', 2); K.text(pc, '2ºB', 262, 56, '#c0a0ff', 2);
      K.text(pc, '0', 198, 71, '#ff6a5a', 2); K.text(pc, 'X', 236, 66, '#8fa0b4', 2); K.text(pc, '0', 270, 71, '#ff6a5a', 2);
      // piso
      pc.gradient(0, 170, 480, 100, ['#c9693f', '#db7c4a']).rect(0, 170, 480, 2, '#7c3c34');
      pc.speckle(0, 172, 480, 98, '#e38a58', 0.02, 5, 6);
      pc.at(0, 0, 1).ellipse(240, 214, 88, 24, '#fdf1d4').ellipse(240, 214, 84, 21.5, '#2f7f9d');
      pc.poly([[238, 178], [242, 178], [243, 270], [237, 270]], '#fdf1d4').rect(0, 178, 480, 3, '#fdf1d4').ellipse(240, 214, 5, 2, '#fdf1d4');
      pc.poly([[0, 184], [70, 184], [112, 250], [0, 250]], '#fdf1d4').poly([[0, 187], [67, 187], [106, 247], [0, 247]], '#4a9a6a');
      pc.poly([[480, 184], [410, 184], [368, 250], [480, 250]], '#fdf1d4').poly([[480, 187], [413, 187], [374, 247], [480, 247]], '#4a9a6a');
      // gol
      for (let x = 414; x < 474; x += 5) pc.line(x, 124, x + 6, 192, '#eef2f4');
      for (let y = 128; y < 196; y += 6) pc.line(414, y, 474, y + 4, '#d0dae4');
      pc.rect(408, 118, 5, 84, '#fbf7ec').rect(412, 118, 1, 84, '#e0402f').rect(408, 116, 72, 5, '#fbf7ec');
      for (let x = 416; x < 480; x += 16) pc.rect(x, 116, 8, 5, '#e0402f');
      for (let y = 128; y < 200; y += 16) pc.rect(408, y, 5, 8, '#e0402f');
      if (sunset) pc.poly([[0, 120], [200, 120], [420, 270], [80, 270]], '#ffb070', { alpha: 0.2 });
      K.grade(pc, time);
    },
    animate(fx, time) {
      fx.clouds(time, 2, 40, 66);
      fx.extras([[28, 152, 81, 0.5], [116, 166, 84, 0.5], [214, 152, 87, 0.5], [312, 166, 90, 0.5], [378, 152, 93, 0.5]]);
      fx.dust(0, 50, 480, 130, '#ffe9b8');
      if (time === 'tarde') fx.glow('#ff9a5a', 0.12);
    },
  });
})(window.Escolares);
