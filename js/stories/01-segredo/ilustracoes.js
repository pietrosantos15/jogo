/** Ilustração em tela cheia do clímax. */
(function (E) {
  'use strict';
  const { PixelCanvas, mix, random } = E.art;
  const NIGHT = '#5a2a5c';
  const shade = (c, t = 0.3) => mix(c, NIGHT, t);

  /** Busto de perfil, virado para a direita. `rot` inclina a cabeça. */
  function profile({ skin, skinDark, blush, rot, hairBack, hairFront, body, ox, oy }) {
    const S = 2.7;
    const p = new PixelCanvas(300, 270).at(ox, oy, S);
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const R = (pts) => pts.map(([x, y]) => [x * cos - (y - 20) * sin, x * sin + (y - 20) * cos + 20]);
    const ink = '#3a1a34';
    hairBack(p, R);
    p.poly(R([[-9, 14], [8, 16], [9, 34], [-12, 36]]), skinDark, { line: ink });
    body(p);
    p.poly(R([[-12, -14], [0, -19], [10, -17], [14.5, -10], [15, -4], [14, -1], [17, 3], [19.5, 6.2], [18.5, 8], [15.5, 8.6], [17.6, 10.6], [18, 12], [16.4, 13], [17.4, 14.8], [15.6, 16.6], [15.4, 20], [12, 23.4], [6, 24], [-3, 20], [-10, 12]]), skin, { line: ink });
    p.blob(R([[-9, 8], [-3, 15], [5, 19], [14, 20], [10, 24], [2, 23], [-9, 16]]), skinDark, { only: [skin] });
    p.ellipse(...R([[7, 9]])[0], 4.4, 2.8, blush, { only: [skin, skinDark] });
    // olho fechado, cílios e sobrancelha
    p.capsule(...R([[7, 2.4]])[0], ...R([[10, 3.6]])[0], 0.6, 0.6, ink).capsule(...R([[10, 3.6]])[0], ...R([[13, 2.4]])[0], 0.6, 0.6, ink);
    p.capsule(...R([[12.4, 3]])[0], ...R([[14, 4.4]])[0], 0.4, 0.4, ink).capsule(...R([[10.4, 3.8]])[0], ...R([[11, 5.4]])[0], 0.4, 0.4, ink);
    p.capsule(...R([[6, -4.6]])[0], ...R([[13, -4.4]])[0], 0.9, 0.7, ink);
    p.ellipse(...R([[-5, 4]])[0], 3, 4, skin, { line: ink });
    hairFront(p, R);
    p.outline(0.8, ink);
    return p;
  }

  E.illustrations.add({
    id: 'beijo',
    paint(pc) {
      const r = random(12);
      pc.gradient(0, 0, 480, 270, ['#4a2f78', '#8f4a86', '#d9667a', '#f79a5e', '#ffc76a', '#ffe7a0']);
      pc.at(0, 0, 1).ellipse(240, 150, 118, 118, '#ffd884', { alpha: 0.35 }).ellipse(240, 150, 94, 94, '#ffe6a0', { alpha: 0.5 }).ellipse(240, 150, 74, 74, '#fff3c4');
      for (const [y, c, s] of [[212, '#c65f78', 3], [226, '#9a4a74', 8]]) { const q = random(s), pts = [[-10, 300]]; for (let x = -10; x <= 500; x += 34) pts.push([x, y - q() * 16]); pts.push([500, 300]); pc.blob(pts, c); }
      // muro ao fundo
      pc.rect(0, 238, 480, 40, '#6e345e').rect(0, 238, 480, 2, '#d9789a');
      for (let y = 246; y < 270; y += 8) for (let x = (y % 16 ? 0 : 10); x < 480; x += 20) pc.rect(x, y, 19, 1, '#5a2a52').rect(x, y, 1, 7, '#5a2a52');
      // Matheus
      const hm = shade('#6a3d25', 0.28), hoodie = shade('#e0503c', 0.18), ink = '#3a1a34';
      const m = profile({
        skin: shade('#f0b484', 0.08), skinDark: shade('#c98558', 0.25), blush: '#f07f6a', rot: 0.1, ox: 146, oy: 122,
        hairBack(p, R) { p.blob(R([[-24, -4], [-20, -20], [-6, -28], [8, -26], [10, -10], [-4, 10], [-16, 14]]), shade(hm, 0.2), { line: ink }); },
        body(p) {
          p.blob([[-34, 70], [-34, 42], [-22, 31], [-6, 28], [8, 32], [15, 44], [17, 70]], hoodie, { line: ink });
          p.blob([[-34, 70], [-33, 44], [-22, 36], [-20, 52], [-18, 70]], shade('#a83c34', 0.3), { only: [hoodie] });
          p.blob([[-22, 32], [-17, 21], [-7, 22], [6, 28], [12, 34], [2, 39], [-14, 40]], shade('#c4432f', 0.22), { line: ink });
          p.capsule(6, 38, 8, 50, 0.8, 0.8, '#ffe9c8');
        },
        hairFront(p, R) {
          const curls = [[-20, -2, 7], [-22, -12, 7], [-17, -21, 8], [-7, -26, 8], [4, -25, 7], [11, -19, 5.5], [-15, 6, 5.5], [-12, -8, 8], [-3, -15, 8], [6, -17, 6]];
          for (const [x, y, q] of curls) p.ellipse(...R([[x, y]])[0], q, q, hm, { line: ink });
          p.blob(R([[-20, -2], [-17, -19], [-4, -24], [8, -20], [4, -14], [-6, -8], [-11, 3]]), hm);
          for (const [x, y] of [[-18, -18], [-7, -24], [4, -23], [-9, -14], [-18, -6], [1, -16]]) p.ellipse(...R([[x, y]])[0], 3, 1.6, shade('#a8663c', 0.1), { only: [hm] });
          for (const [x, y] of [[9, -22], [13, -18], [2, -27]]) p.ellipse(...R([[x, y]])[0], 2, 1.2, '#ffc27a', { only: [hm] });
        },
      });
      // Lívia (desenhada para a direita e espelhada)
      const hl = shade('#4a2238', 0.1), card = shade('#f2b632', 0.14);
      const l = profile({
        skin: shade('#c98a5c', 0.08), skinDark: shade('#9b603b', 0.25), blush: '#d9604f', rot: -0.12, ox: 146, oy: 128,
        hairBack(p, R) { p.blob([...R([[-20, -14], [-8, -26], [8, -24], [12, -10]]), [2, 14], [-6, 34], [-8, 52], [-20, 58], [-34, 52], [-33, 34], [-27, 16], [-25, 0]], shade(hl, 0.12), { line: ink }); },
        body(p) {
          p.blob([[-30, 70], [-30, 44], [-20, 32], [-6, 29], [7, 32], [13, 44], [15, 70]], card, { line: ink });
          p.blob([[-30, 70], [-29, 46], [-19, 36], [-17, 52], [-15, 70]], shade('#b8802a', 0.25), { only: [card] });
          p.poly([[-4, 28], [7, 31], [9, 37], [2, 36]], shade('#7a4fc0', 0.15), { line: ink });
        },
        hairFront(p, R) {
          p.blob([...R([[-22, -8], [-14, -23], [2, -27], [12, -20], [14, -11], [6, -14], [0, -4], [-3, 6]]), [-6, 22], [-12, 40], [-13, 54], [-22, 58], [-30, 48], [-28, 30], [-25, 12]], hl, { line: ink });
          p.poly(R([[-14, -17], [-2, -24], [7, -21], [-4, -18], [-14, -9]]), shade('#a05a78', 0.05), { only: [hl] });
          p.capsule(-22, 20, -20, 46, 0.9, 0.9, shade('#8a4a68', 0.1), { only: [hl] }).capsule(-15, 24, -17, 48, 0.8, 0.8, shade('#8a4a68', 0.1), { only: [hl] });
          for (const [x, y] of [[8, -22], [12, -16]]) p.ellipse(...R([[x, y]])[0], 2.4, 1.3, '#ffb87a', { only: [hl] });
          const c = R([[-3, -9]])[0];
          p.ellipse(c[0], c[1], 4.6, 3.6, '#ffd23f', { line: '#9a5a2a' }).ellipse(c[0] - 1, c[1] - 1, 1.6, 1, '#fff6d0');
        },
      });
      pc.blit(m, 47, 0);
      pc.blit(l, 131, 0, { flip: true });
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
