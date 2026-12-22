/**
 * StageScene — o "palco" Phaser: cenário, atores, câmera e efeitos.
 * Não sabe nada de história: só obedece a comandos simples.
 */
(function (E) {
  'use strict';

  class StageScene extends Phaser.Scene {
    constructor() { super('stage'); }

    create() {
      E.createFxTextures(this);
      this.actors = new Map();
      this.layers = [];
      this.fx = null;
      this.onTick = null;
      this.events.on('shutdown', () => this.clear());
      if (this.readyCallback) this.readyCallback();
    }

    update(_, delta) {
      const dt = Math.min(delta, 60);
      if (this.paused) return;
      if (this.fx) this.fx.update(dt);
      if (this.onTick) this.onTick(dt);
      for (const a of this.actors.values()) a.update(dt);
    }

    /* ---------- cenário ---------- */

    setScenario(id, time = 'dia', view = 0) {
      E.game.focus(240);
      const sc = E.scenarios.get(id);
      this.clear();
      this.scenario = sc;
      const layer = (name, depth) => {
        if (!sc[name]) return;
        const key = `bg:${id}:${time}:${name}`;
        if (!this.textures.exists(key)) {
          const pc = new E.art.PixelCanvas(sc.width, E.HEIGHT);
          sc[name](pc, time);
          this.textures.addCanvas(key, pc.toCanvas());
        }
        this.layers.push(this.add.image(0, 0, key).setOrigin(0).setDepth(depth));
      };
      layer('sky', 0); layer('paint', 10); layer('front', 80);
      this.fx = new E.AmbientFx(this, sc.width);
      if (sc.animate) sc.animate(this.fx, time);
      const cam = this.cameras.main;
      cam.stopFollow(); cam.resetFX(); cam.setZoom(1); cam.setBounds(0, 0, sc.width, E.HEIGHT); cam.setScroll(view, 0);
    }

    clear() {
      this.actors.forEach((a) => a.destroy());
      this.actors.clear();
      this.layers.forEach((l) => l.destroy());
      this.layers = [];
      if (this.fx) this.fx.destroy();
      this.fx = null;
      this.hideIllustration();
      if (this.props) this.props.forEach((p) => p.destroy());
      this.props = new Map();
      this.tweens.killAll();
    }

    /* ---------- atores ---------- */

    actor(id) { return this.actors.get(id); }
    showActor(id, state) {
      let a = this.actors.get(id);
      if (a) a.set(state); else { a = new E.Actor(this, id, state); this.actors.set(id, a); }
      return a;
    }
    removeActor(id) { const a = this.actors.get(id); if (a) { a.destroy(); this.actors.delete(id); } }
    setTalking(id) {
      this.actors.forEach((a, k) => a.setTalking(k === id));
      const a = id && this.actors.get(id);
      if (a) E.game.focus(a.state.x - this.cameras.main.scrollX);
    }

    /* ---------- objetos de cena ---------- */

    prop(key, texture, x, y, depth = 48) {
      if (this.props.has(key)) this.props.get(key).destroy();
      const o = this.add.image(x, y, texture).setDepth(depth);
      this.props.set(key, o);
      return o;
    }
    removeProp(key) { const p = this.props.get(key); if (p) { p.destroy(); this.props.delete(key); } }
    /** Bola quicando com sons cada vez mais fracos. */
    bounceBall(x, dir = 1) {
      const b = this.prop('bola', 'fx:ball', x, E.FLOOR - 52, 55);
      const hops = [[52, 0], [26, 1], [13, 2], [6, 3]];
      let t = 0;
      hops.forEach(([h, i]) => {
        const d = 150 + h * 5;
        if (i) this.tweens.add({ targets: b, y: E.FLOOR - 9 - h, duration: d / 2, delay: t, ease: 'Quad.Out' });
        this.tweens.add({ targets: b, y: E.FLOOR - 9, duration: d / 2, delay: t + (i ? d / 2 : 0), ease: 'Quad.In', onComplete: () => E.audio.sfx('bola', 1 - i * 0.22) });
        t += i ? d : d / 2;
      });
      this.tweens.add({ targets: b, x: x + dir * 58, angle: dir * 420, duration: t + 700, ease: 'Sine.Out' });
      return t + 500;
    }

    /* ---------- câmera e efeitos ---------- */

    pan(x, ms = 900) {
      const max = this.scenario.width - E.WIDTH;
      return new Promise((done) => this.tweens.add({ targets: this.cameras.main, scrollX: E.clamp(x, 0, max), duration: ms, ease: 'Sine.InOut', onComplete: done, onStop: done }));
    }
    zoom(z, x, ms = 500) {
      const cam = this.cameras.main;
      this.tweens.add({ targets: cam, zoom: z, scrollX: x === undefined ? cam.scrollX : x - E.WIDTH / 2, scrollY: z > 1 ? -8 : 0, duration: ms, ease: 'Sine.InOut' });
    }
    shake(power = 0.006, ms = 260) { if (E.settings.get('shake')) this.cameras.main.shake(ms, power); }
    flash(ms = 260, color = 0xffffff) { this.cameras.main.flash(ms, color >> 16, (color >> 8) & 255, color & 255); }
    hearts(x, y, n = 8) {
      for (let i = 0; i < n; i++) {
        const h = this.add.image(x + (Math.random() - 0.5) * 34, y, 'fx:heart').setDepth(97).setScale(0);
        this.tweens.add({ targets: h, scale: Math.random() > 0.5 ? 1 : 2, duration: 240, delay: i * 170 });
        this.tweens.add({ targets: h, y: y - 50 - Math.random() * 50, x: h.x + (Math.random() - 0.5) * 50, alpha: 0, duration: 1900, delay: i * 170, onComplete: () => h.destroy() });
      }
    }

    /** Ilustração em tela cheia (CG). */
    showIllustration(id) {
      E.game.focus(240);
      this.hideIllustration();
      const key = `cg:${id}`;
      if (!this.textures.exists(key)) {
        const pc = new E.art.PixelCanvas(E.WIDTH, E.HEIGHT);
        E.illustrations.get(id).paint(pc);
        this.textures.addCanvas(key, pc.toCanvas());
      }
      this.cg = this.add.image(240, 135, key).setScrollFactor(0).setDepth(95).setScale(1.12);
      this.tweens.add({ targets: this.cg, scale: 1, duration: 5200, ease: 'Sine.Out' });
    }
    hideIllustration() { if (this.cg) { this.cg.destroy(); this.cg = null; } }
  }

  E.StageScene = StageScene;
})(window.Escolares);
