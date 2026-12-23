/** Ilustração em tela cheia do clímax: o abraço de comemoração. */
(function (E) {
  'use strict';
  const { PixelCanvas, random } = E.art;

  E.illustrations.add({
    id: 'abraco',
    paint(pc) {
      const r = random(12);
      pc.gradient(0, 0, 480, 270, ['#4a2f78', '#8f4a86', '#d9667a', '#f79a5e', '#ffc76a', '#ffe7a0']);
      pc.at(0, 0, 1).ellipse(240, 150, 118, 118, '#ffd884', { alpha: 0.35 }).ellipse(240, 150, 94, 94, '#ffe6a0', { alpha: 0.5 }).ellipse(240, 150, 74, 74, '#fff3c4');
      for (const [y, c, s] of [[212, '#c65f78', 3], [226, '#9a4a74', 8]]) { const q = random(s), pts = [[-10, 300]]; for (let x = -10; x <= 500; x += 34) pts.push([x, y - q() * 16]); pts.push([500, 300]); pc.blob(pts, c); }
      pc.rect(0, 238, 480, 40, '#6e345e').rect(0, 238, 480, 2, '#d9789a');
      // abraço de lado: ombros colados, e a mão de cada um aparece no ombro do outro
      const bust = (id, face) => E.characterArt.drawOn(new PixelCanvas(130, 135).at(56, 56, 1.4), id, { face, pose: 'solto' });
      const hand = (x, y, dir, sleeve) => {
        const skin = '#f2c197', line = '#9a5a44';
        pc.at(x, y, 1).blob([[-dir * 13, -9], [dir * 1, -10], [dir * 4, 0], [dir * 1, 9], [-dir * 13, 8]], sleeve, { line: '#1c1826' });
        for (const [fy, len] of [[-7, 13], [-2, 16], [3, 15], [8, 11]]) pc.capsule(0, fy, dir * len, fy + 1, 2.6, 2.4, skin, { line });
        pc.ellipse(dir, 0, 6, 8, skin);
      };
      pc.blit(bust('julia', 'rindo'), 148, 0, { scale: 2, flip: true });
      pc.blit(bust('matheus', 'rindo'), 76, 6, { scale: 2 });
      hand(364, 196, -1, '#34323e');
      hand(140, 204, 1, '#f2b632');
      // folhas da mangueira emoldurando a cena
      for (let i = 0; i < 130; i++) {
        const left = r() > 0.5, t = r();
        const x = left ? t * 170 - 10 : 490 - t * 170, y = (1 - t) * 74 * r() - 6;
        pc.at(x, y, 1).blob([[0, 0], [5, -3], [13, 1], [5, 4]].map(([a, b]) => [left ? a : -a, b + a * 0.45]), ['#2f2048', '#43285a', '#5a3560'][i % 3]);
      }
      pc.at(0, 0, 1);
      for (let i = 0; i < 46; i++) pc.rect(r() * 480, r() * 250, r() > 0.7 ? 2 : 1, 1, '#fff0b8');
    },
  });
})(window.Escolares);
