/**
 * Actor — personagem no palco: respira, pisca, fala, anda e reage.
 * As texturas são geradas sob demanda e ficam em cache no Phaser.
 */
(function (E) {
  'use strict';
  const WALK = [-1, -0.5, 0, 0.5, 1, 0.5, 0, -0.5];

  class Actor {
    constructor(stage, id, state) {
      this.stage = stage;
      this.id = id;
      this.state = { x: 240, face: 'neutro', pose: 'solto', flip: false, ...state };
      const S = E.characterArt.SPRITE;
      this.shadow = stage.add.image(this.state.x, E.FLOOR, 'fx:shadow').setDepth(49).setAlpha(0.35);
      this.sprite = stage.add.image(this.state.x, E.FLOOR, this.texture({}))
        .setOrigin(S.ox / S.w, (S.oy + 118 * S.s) / S.h).setDepth(50);
      this.sprite.setFlipX(this.state.flip);
      this.talking = false;
      this.t = Math.random() * 2000;
      this.nextBlink = 1500 + Math.random() * 3000;
      this.walk = null;
      this.hop = 0;
      this.emoteObjs = [];
    }

    texture(frame) {
      const o = { face: this.state.face, pose: this.state.pose, step: 0, bob: 0, blink: false, talk: false, ...frame };
      const key = `a:${this.id}:${o.face}:${o.pose}:${o.step}:${o.bob}:${+o.blink}:${+o.talk}`;
      if (!this.stage.textures.exists(key)) this.stage.textures.addCanvas(key, E.characterArt.sprite(this.id, o).toCanvas());
      return key;
    }

    set(state) { Object.assign(this.state, state); this.sync(); }
    sync() { this.sprite.setFlipX(this.state.flip).setX(Math.round(this.state.x)); this.shadow.setX(Math.round(this.state.x)); }

    setTalking(on) { if (on && !this.talking) this.hop = 1; this.talking = on; }

    /** Caminha até x. Devolve uma Promise resolvida na chegada. */
    walkTo(x, speed = 70) {
      if (this.walk) this.walk.done();
      return new Promise((done) => { this.walk = { x, speed, done }; this.state.flip = x < this.state.x; });
    }
    /** Usado pela exploração: anda enquanto dir != 0. */
    drive(dir, dt, speed, min, max) {
      if (!dir) { this.driving = false; return; }
      this.driving = true;
      this.state.flip = dir < 0;
      this.state.x = E.clamp(this.state.x + (dir * speed * dt) / 1000, min, max);
    }

    emote(kind) {
      const s = this.stage;
      const o = s.add.image(this.sprite.x + (this.state.flip ? -14 : 14), E.FLOOR - 122, `emote:${kind}`).setDepth(60).setScale(0);
      s.tweens.add({ targets: o, scale: 1, duration: 180, ease: 'Back.Out' });
      s.tweens.add({ targets: o, y: o.y - 4, duration: 380, yoyo: true, repeat: 1, delay: 180 });
      s.tweens.add({ targets: o, scale: 0, duration: 140, delay: 1300, onComplete: () => o.destroy() });
      this.emoteObjs.push(o);
    }

    update(dt) {
      this.t += dt;
      let step = 0, bob = 0;
      const moving = this.walk || this.driving;
      if (this.walk) {
        const d = this.walk.x - this.state.x, move = (this.walk.speed * dt) / 1000;
        if (Math.abs(d) <= move) { this.state.x = this.walk.x; const w = this.walk; this.walk = null; w.done(); } else this.state.x += Math.sign(d) * move;
      }
      if (moving) {
        const k = Math.floor(this.t / 85) % WALK.length;
        step = WALK[k];
        bob = Math.abs(step) === 1 ? 1 : 0;
        if (k !== this.lastK && (k === 0 || k === 4) && !this.silent) E.audio.sfx('passo');
        this.lastK = k;
      } else bob = Math.floor(this.t / 620) % 2;
      this.nextBlink -= dt;
      if (this.nextBlink < -130) this.nextBlink = 1800 + Math.random() * 3200;
      const talk = this.talking && Math.floor(this.t / 95) % 2 === 0;
      this.sprite.setTexture(this.texture({ step, bob, blink: this.nextBlink < 0, talk }));
      this.hop = Math.max(0, this.hop - dt / 170);
      this.sprite.y = E.FLOOR - Math.round(Math.sin(this.hop * Math.PI) * 3);
      this.sync();
    }

    destroy() {
      if (this.walk) this.walk.done();
      this.emoteObjs.forEach((o) => o.active && o.destroy());
      this.sprite.destroy();
      this.shadow.destroy();
    }
  }
  E.Actor = Actor;
})(window.Escolares);
