/** Pátio na hora do intervalo. */
(function (E) {
  'use strict';
  const K = E.kit;
  E.scenarios.add({
    id: 'patio', name: 'Pátio', width: 480, ambience: 'galera',
    sky(pc, time) { K.sky(pc, time); },
    paint(pc, time) {
      const sunset = time === 'tarde';
      K.skyline(pc, 120, 21, sunset ? ['#a86a8a', '#8f5a80', '#7a4c74'] : undefined);
      // bloco de salas
      pc.rect(200, 48, 290, 122, '#f6dfae').rect(200, 48, 1, 122, '#a8805c').speckle(200, 50, 280, 110, '#e3c088', 0.012, 3, 3);
      pc.at(0, 0, 1).poly([[190, 49], [210, 30], [490, 30], [490, 49]], '#c4533c', { line: '#6e2c34' });
      for (let y = 34; y < 48; y += 5) for (let x = 192 + ((y - 34) % 2) * 5; x < 480; x += 10) pc.poly([[x, y], [x + 7, y], [x + 6, y + 2], [x + 1, y + 2]], '#dd6c4c', { only: ['#c4533c'] });
      pc.rect(190, 48, 300, 3, '#fdf1d4').rect(190, 51, 300, 1, '#a8805c');
      for (const x of [222, 276, 330, 384, 438]) K.window(pc, x, 64, 34, 28, { glass: sunset ? ['#e8876a', '#ffd38a'] : undefined });
      pc.rect(200, 100, 290, 5, '#2f8f9d').rect(200, 105, 290, 1, '#1f5a6a');
      // varanda com colunas
      pc.rect(200, 106, 290, 62, '#b98a68').gradient(200, 106, 290, 16, ['#7c5a58', '#b98a68']);
      K.door(pc, 262, 116, 26, 52, '#2f8f9d'); K.door(pc, 384, 116, 26, 52, '#8a5fc0');
      for (const x of [214, 314, 350, 446]) pc.box(x, 104, 12, 66, '#fdf1d4', '#a8805c').rect(x + 8, 106, 3, 63, '#dcc398').rect(x - 2, 164, 16, 6, '#d9583f');
      // chão
      pc.gradient(0, 160, 206, 24, ['#7fbf62', '#5ea552']); K.grassTufts(pc, 0, 164, 200, 18, 8);
      pc.rect(0, 180, 480, 90, '#e6cfa6').rect(196, 168, 284, 12, '#d9bd90').rect(196, 168, 284, 1, '#fdf1d4').rect(0, 180, 480, 1, '#fbecc8');
      for (let i = 0, y = 190; y < 270; i++, y += 12 + i * 3) pc.rect(0, y, 480, 1, '#cfb488');
      for (let x = -100; x < 600; x += 48) pc.line(240 + (x - 240) * 0.9, 181, 240 + (x - 240) * 1.5, 269, '#cfb488');
      pc.speckle(0, 182, 480, 86, '#d8be92', 0.02, 6, 3);
      // amarelinha
      for (const [i, n] of ['1', '2', '3', '4'].entries()) { pc.box(330 + i * 22, 222, 20, 12, '#e6cfa6', '#e5533d'); K.text(pc, n, 338 + i * 22, 225, '#2f8f9d'); }
      // árvore com banco em volta
      pc.ellipse(92, 184, 52, 8, '#b59a78');
      K.tree(pc, 92, 176, 1.25, 7);
      pc.poly([[40, 166], [144, 166], [150, 172], [34, 172]], '#e8a04a', { line: '#7c4a3c' }).rect(34, 172, 116, 4, '#c47a38').rect(44, 176, 6, 12, '#8c8296').rect(134, 176, 6, 12, '#8c8296').rect(88, 176, 6, 12, '#6e6680');
      K.bush(pc, 156, 172, 36, 6);
      // lixeiras
      for (const [i, c] of ['#2f6bd0', '#e0402f', '#f2b632'].entries()) pc.box(420 + i * 17, 158, 14, 24, c, '#2a2440', K.mix(c, '#ffffff', 0.4)).rect(419 + i * 17, 155, 16, 4, K.mix(c, '#1a1426', 0.25));
      // bandeirinhas
      for (let i = 0; i < 24; i++) {
        const x = 128 + i * 14.6, y = 56 - Math.sin((i / 23) * Math.PI) * -16;
        pc.rect(x, y, 15, 1, '#7c5a58').poly([[x + 2, y + 1], [x + 12, y + 1], [x + 12, y + 11], [x + 7, y + 7], [x + 2, y + 11]], ['#e5533d', '#ffc53d', '#2f8f9d', '#d6508c'][i % 4]);
      }
      K.grade(pc, time);
    },
    animate(fx, time) {
      fx.clouds(time, 2, 10, 40); fx.birds(2);
      fx.extras([[272, 187, 61, 0.6], [352, 187, 67, 0.6], [438, 190, 64, 0.62], [462, 190, 70, 0.62, true], [30, 188, 73, 0.62]]);
      fx.leaves(time === 'tarde' ? '#f0a050' : '#86c462', 10);
      if (time === 'tarde') fx.glow('#ff9a5a', 0.14);
    },
  });
})(window.Escolares);
