/**
 * AmbientFx — animações de ambiente usadas pelos cenários em `animate(fx, time)`.
 * Tudo que é criado aqui some sozinho quando o cenário muda.
 */
(function (E) {
  'use strict';
  const { PixelCanvas } = E.art;

  /** Cria (uma vez) as texturas pequenas de efeitos e balões. */
  function createFxTextures(scene) {
    const tex = (key, w, h, paint) => {
      const pc = new PixelCanvas(w, h);
      paint(pc);
      if (!scene.textures.exists(key)) scene.textures.addCanvas(key, pc.toCanvas());
    };
    tex('fx:shadow', 44, 9, (p) => p.ellipse(22, 4.5, 21, 4, '#241a38'));
    tex('fx:px', 2, 2, (p) => p.rect(0, 0, 2, 2, '#ffffff'));
    tex('fx:leaf', 4, 3, (p) => p.rect(0, 1, 3, 2, '#ffffff').rect(1, 0, 3, 2, '#ffffff'));
    tex('fx:glow', 480, 270, (p) => p.rect(0, 0, 480, 270, '#ffffff'));
    tex('fx:heart', 9, 8, (p) => p.pattern(0, 0, ['.KK...KK.', 'KRRK.KRRK', 'KRWRKRRRK', 'KRRRRRRRK', '.KRRRRRK.', '..KRRRK..', '...KRK...', '....K....'], { K: '#7c1c3a', R: '#ff5a7a', W: '#ffffff' }));
    tex('fx:ball', 20, 20, (p) => { E.characterArt.ball(p, 10, 10, 9); p.outline(); });
    tex('fx:bird0', 9, 5, (p) => p.pattern(0, 0, ['KK.....KK', '..KK.KK..', '...KKK...'], { K: '#3a3a5a' }));
    tex('fx:bird1', 9, 5, (p) => p.pattern(0, 0, ['.........', '...KKK...', '.KKKKKKK.', 'K.......K'], { K: '#3a3a5a' }));
    tex('fx:marker', 11, 13, (p) => p.poly([[0, 0], [11, 0], [5.5, 9]], '#ffc53d', { line: '#5e2c34' }).rect(2, 1, 7, 1, '#fff3c0').rect(4, 11, 3, 1, '#5e2c34'));
    tex('fx:cat', 24, 18, (p) => {
      p.ellipse(11, 12, 8, 5.5, '#f0a050', { line: '#7c4318' }).ellipse(18, 7, 5, 4.6, '#f0a050', { line: '#7c4318' })
        .poly([[13.5, 4], [14.5, 0], [18, 3]], '#f0a050', { line: '#7c4318' }).poly([[19, 3], [22, 0], [23, 5]], '#f0a050', { line: '#7c4318' })
        .capsule(4, 12, 1, 5, 1.5, 1.2, '#f0a050', { line: '#7c4318' }).rect(17, 6, 1, 2, '#2a1a2c').rect(21, 6, 1, 2, '#2a1a2c').rect(19, 9, 1, 1, '#e8697a').rect(8, 9, 1, 3, '#c47030').rect(11, 8, 1, 3, '#c47030').rect(14, 16, 3, 2, '#fff3dc').rect(6, 16, 3, 2, '#fff3dc');
    });
    for (let k = 0; k < 2; k++) tex(`fx:flag${k}`, 26, 18, (p) => {
      for (let x = 0; x < 24; x++) {
        const y = Math.round(Math.sin((x / 24) * 6.28 + k * 3.14) * (x / 14));
        p.rect(x, 2 + y, 1, 14, '#3a9a55');
        const d = Math.abs(x - 12);
        if (d < 9) p.rect(x, 9 + y - (9 - d) * 0.6, 1, (9 - d) * 1.2, '#ffd23f');
        if (d < 4) p.rect(x, 9 + y - (4 - d) * 0.8, 1, (4 - d) * 1.6, '#2f5fb0');
      }
    });
    for (let k = 0; k < 3; k++) tex(`fx:cloud${k}`, 90, 34, (p) => {
      const puffs = [[[24, 22, 12], [40, 15, 14], [58, 18, 13], [70, 23, 9]], [[20, 23, 9], [34, 18, 12], [50, 21, 10]], [[18, 24, 8], [32, 17, 11], [48, 13, 12], [64, 19, 11], [76, 24, 7]]][k];
      for (const [x, y, r] of puffs) p.ellipse(x, y, r, r * 0.8, '#ffffff');
      p.rect(puffs[0][0] - 6, 24, puffs[puffs.length - 1][0] - puffs[0][0] + 12, 6, '#ffffff');
      for (const [x, y, r] of puffs) p.ellipse(x + 2, y + r * 0.6, r * 0.8, r * 0.3, '#d9e8f4', { only: ['#ffffff'] });
      p.rect(0, 30, 90, 4, '#ffffff'); for (let i = 0; i < p.buf.length; i++) if (Math.floor(i / 90) >= 29) p.buf[i] = 0;
    });
    tex('fx:faixa', 150, 34, (p) => {
      p.rect(0, 2, 150, 1, '#7c5a58').rect(4, 3, 142, 24, '#5e3428').rect(5, 4, 140, 22, '#fff3d6').rect(5, 24, 140, 2, '#e3c088');
      const t1 = 'FELIZ ANIVERSARIO', t2 = 'PIETRO';
      E.kit.text(p, t1, Math.round(75 - E.kit.textWidth(t1) / 2), 6, '#2f8f9d');
      E.kit.text(p, t2, Math.round(75 - E.kit.textWidth(t2, 2) / 2), 13, '#e5533d', 2);
      for (const [x, y, c] of [[12, 9, '#ffc53d'], [20, 18, '#d6508c'], [32, 15, '#4fa057'], [114, 16, '#ffc53d'], [126, 19, '#2f8f9d'], [135, 9, '#d6508c']]) p.rect(x, y, 3, 3, c);
    });
    // balões de emoção
    const K = '#2a2440';
    const signs = {
      exclama: (p) => p.rect(9, 4, 3, 7, '#e0402f').rect(9, 12, 3, 2, '#e0402f'),
      duvida: (p) => p.pattern(7, 4, ['.BBBB.', 'BB..BB', '....BB', '..BBB.', '..BB..', '......', '..BB..', '..BB..'], { B: '#2f6bd0' }),
      pontos: (p) => p.rect(5, 8, 2, 2, K).rect(9, 8, 2, 2, K).rect(13, 8, 2, 2, K),
      coracao: (p) => p.pattern(6, 5, ['.RR...RR.', 'RRRR.RRRR', 'RRRRRRRRR', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..', '...RRR...', '....R....'], { R: '#ff4f74' }),
      raiva: (p) => p.pattern(6, 4, ['..R..R..', '..R..R..', 'RR....RR', '........', '........', 'RR....RR', '..R..R..', '..R..R..'], { R: '#e0402f' }),
      ideia: (p) => p.ellipse(10.5, 8, 4, 4, '#ffc53d', { line: '#a8762a' }).rect(9, 12, 3, 2, '#8fa0b4'),
      musica: (p) => p.rect(8, 4, 2, 8, '#7a4fc0').rect(13, 4, 2, 7, '#7a4fc0').rect(8, 4, 7, 2, '#7a4fc0').rect(6, 11, 4, 3, '#7a4fc0').rect(11, 10, 4, 3, '#7a4fc0'),
      gota: (p) => p.poly([[10.5, 3], [15, 10], [10.5, 15], [6, 10]], '#8fd8ff', { line: '#3f8fd0' }),
    };
    for (const [name, paint] of Object.entries(signs)) tex(`emote:${name}`, 22, 23, (p) => {
      p.rect(2, 1, 17, 17, K).rect(1, 2, 19, 15, K).rect(2, 2, 17, 15, '#fffaf0');
      p.poly([[6, 17], [12, 17], [6, 23]], K).poly([[7, 16], [11, 16], [7, 21]], '#fffaf0');
      paint(p);
    });
  }

  class AmbientFx {
    constructor(scene, width) {
      this.scene = scene;
      this.width = width;
      this.items = [];
      this.updates = [];
    }
    keep(o) { this.items.push(o); return o; }
    img(x, y, key, depth) { return this.keep(this.scene.add.image(x, y, key).setDepth(depth)); }

    clouds(time, n, y0, y1) {
      for (let i = 0; i < n; i++) {
        const c = this.img((this.width / n) * (i + Math.random() * 0.7), y0 + Math.random() * (y1 - y0), `fx:cloud${i % 3}`, 5);
        c.setAlpha(time === 'tarde' ? 0.55 : 0.9).setTint(time === 'tarde' ? 0xffb0a0 : 0xffffff);
        const v = 2.5 + Math.random() * 3;
        c.fx = c.x;
        this.updates.push((dt) => { c.fx += (v * dt) / 1000; if (c.fx > this.width + 60) c.fx = -60; c.x = Math.round(c.fx); });
      }
    }
    birds(n) {
      const base = { x: -40, y: 40 };
      for (let i = 0; i < n; i++) {
        const b = this.img(-50, 0, 'fx:bird0', 6);
        let t = Math.random() * 900;
        this.updates.push((dt) => {
          t += dt;
          if (i === 0) { base.x += (26 * dt) / 1000; if (base.x > this.width + 300) { base.x = -60; base.y = 24 + Math.random() * 40; } }
          b.setPosition(Math.round(base.x - i * 13), Math.round(base.y + (i % 2) * 7 + Math.sin(t / 500) * 2)).setTexture(`fx:bird${Math.floor(t / 210) % 2}`);
        });
      }
    }
    flag(x, y) {
      const f = this.img(x, y, 'fx:flag0', 11).setOrigin(0, 0);
      let t = 0;
      this.updates.push((dt) => { t += dt; f.setTexture(`fx:flag${Math.floor(t / 320) % 2}`); });
    }
    /** Figurantes: [x, pés, semente, escala, espelhado]. */
    extras(list) {
      for (const [x, y, seed, scale, flip] of list) {
        const keys = [0, 1].map((bob) => {
          const key = `extra:${seed}:${bob}`;
          if (!this.scene.textures.exists(key)) this.scene.textures.addCanvas(key, E.kit.extra(seed, scale, { bob }).toCanvas());
          return key;
        });
        this.img(x, y, 'fx:shadow', 19).setScale(0.8).setAlpha(0.28);
        const e = this.img(x, y, keys[0], 20).setOrigin(0.47, (32 + 88.5) / 124).setFlipX(!!flip).setTint(0xe6e2ee);
        let t = seed * 170;
        this.updates.push((dt) => { t += dt; e.setTexture(keys[Math.floor(t / 700) % 2]); });
      }
    }
    leaves(color, n) {
      const tint = parseInt(color.slice(1), 16);
      for (let i = 0; i < n; i++) {
        const l = this.img(0, 0, 'fx:leaf', 70).setTint(tint);
        const s = { x: Math.random() * this.width, y: Math.random() * 270, v: 9 + Math.random() * 12, p: Math.random() * 6 };
        this.updates.push((dt) => {
          s.y += (s.v * dt) / 1000; s.p += dt / 700; s.x -= (6 * dt) / 1000;
          if (s.y > 262) { s.y = -6; s.x = Math.random() * this.width; }
          l.setPosition(Math.round(s.x + Math.sin(s.p) * 9), Math.round(s.y)).setFlipX(Math.sin(s.p) > 0);
        });
      }
    }
    motes(x, y, w, h, color, n, depth, size) {
      const tint = parseInt(color.slice(1), 16);
      for (let i = 0; i < n; i++) {
        const m = this.img(0, 0, 'fx:px', depth).setTint(tint).setScale(size);
        const s = { x: x + Math.random() * w, y: y + Math.random() * h, p: Math.random() * 6, q: 1500 + Math.random() * 1800 };
        this.updates.push((dt) => {
          s.p += dt / s.q;
          m.setPosition(Math.round(s.x + Math.sin(s.p) * 12), Math.round(s.y + Math.cos(s.p * 0.7) * 9)).setAlpha(Math.max(0, Math.sin(s.p * 2.1)) * 0.75);
        });
      }
    }
    dust(x, y, w, h, color) { this.motes(x, y, w, h, color, Math.round(w / 16), 70, 0.5); }
    fireflies(x, y, w, h) { this.motes(x, y, w, h, '#ffe98a', 16, 72, 1); }
    steam(x, y) {
      for (let i = 0; i < 6; i++) {
        const m = this.img(x, y, 'fx:px', 82).setAlpha(0);
        let t = i * 420;
        this.updates.push((dt) => { t = (t + dt) % 2500; m.setPosition(Math.round(x + (i - 3) * 9 + Math.sin(t / 300) * 3), Math.round(y - t / 90)).setAlpha(0.5 * (1 - t / 2500)); });
      }
    }
    fan(x, y) {
      const g = this.keep(this.scene.add.graphics().setDepth(30));
      let t = 0;
      this.updates.push((dt) => {
        t += dt / 90;
        g.clear().fillStyle(0x59607c).fillRect(x - 1, 0, 3, y);
        for (let i = 0; i < 2; i++) { const w = Math.round(Math.cos(t + i * 1.57) * 34); g.fillStyle(i ? 0xc08a52 : 0xa8643c).fillRect(Math.min(x, x + w), y + 1, Math.abs(w), 3).fillRect(Math.min(x, x - w), y + 1, Math.abs(w), 3); }
        g.fillStyle(0xffd76a).fillRect(x - 3, y, 7, 5);
      });
    }
    glow(color, alpha) { this.img(0, 0, 'fx:glow', 88).setOrigin(0).setScrollFactor(0).setTint(parseInt(color.slice(1), 16)).setAlpha(alpha).setBlendMode('ADD'); }

    update(dt) { for (const u of this.updates) u(dt); }
    destroy() { this.items.forEach((i) => i.destroy()); this.items = []; this.updates = []; }
  }

  E.AmbientFx = AmbientFx;
  E.createFxTextures = createFxTextures;
})(window.Escolares);
