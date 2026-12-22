/**
 * StoryRunner — executa o roteiro de uma história.
 * O estado é um objeto simples, salvo automaticamente a cada passo; ao carregar,
 * o palco é remontado e o jogo continua do mesmo comando.
 */
(function (E) {
  'use strict';
  class Abort extends Error {}
  class Jump extends Error { constructor(scene) { super('jump'); this.scene = scene; } }
  const clone = (o) => JSON.parse(JSON.stringify(o));

  class StoryRunner {
    constructor(story) {
      this.story = story;
      this.state = { scene: story.start, index: 0, vars: { ...story.vars }, clues: [], seen: {}, chapter: '', stage: { actors: {} } };
      this.aborted = new Promise((_, reject) => { this.abort = () => { this.dead = true; reject(new Abort()); }; });
      this.aborted.catch(() => {});
    }

    /** Espera algo, mas para na hora se o jogador sair da história. */
    guard(promise) { return Promise.race([promise, this.aborted]); }
    jump(scene) { throw new Jump(scene); }
    save() { if (!this.dead) E.saves.store(this.story.id, clone(this.state)); }

    /** Remonta o palco a partir do estado salvo. */
    restoreStage() {
      const s = this.state.stage;
      if (!s.scenario) return;
      E.stage.setScenario(s.scenario, s.time, s.view);
      for (const [id, st] of Object.entries(s.actors)) E.stage.showActor(id, st);
      for (const [key, p] of Object.entries(s.props || {})) E.stage.prop(key, p.texture, p.x, p.y, p.depth);
      if (s.cg) E.stage.showIllustration(s.cg);
      document.body.classList.toggle('cg', !!s.cg);
      E.overlays.bars(s.bars);
      E.overlays.place(s.place);
      E.audio.music(s.music || null);
      E.audio.ambience(E.scenarios.get(s.scenario).ambience);
    }

    async exec(list) {
      for (const c of list) {
        if (this.dead) throw new Abort();
        await E.commands[c.type](this, c);
      }
    }

    async start(saved) {
      if (saved) { const { v, at, ...state } = saved; this.state = clone(state); this.restoreStage(); await E.transition.reveal('fade', 350); }
      try {
        while (!this.ended) {
          const scene = this.story.scenes[this.state.scene];
          if (!scene) throw new Error(`Cena inexistente: ${this.state.scene}`);
          try {
            while (this.state.index < scene.length && !this.ended) {
              const c = scene[this.state.index];
              if (['say', 'choice', 'explore', 'chapter', 'scenario'].includes(c.type)) this.save();
              await this.exec([c]);
              this.state.index++;
            }
            if (!this.ended) throw new Error(`A cena "${this.state.scene}" acabou sem vaiPara() ou final().`);
          } catch (e) {
            if (!(e instanceof Jump)) throw e;
            this.state.scene = e.scene;
            this.state.index = 0;
          }
        }
        return this.ended;
      } catch (e) {
        if (e instanceof Abort) return null;
        throw e;
      }
    }

    finish(endingId) {
      this.ended = this.story.endings.find((x) => x.id === endingId);
      if (!this.ended) throw new Error(`Final inexistente: ${endingId}`);
      E.saves.unlockEnding(this.story.id, endingId);
      E.saves.remove(this.story.id);
    }
  }
  E.StoryRunner = StoryRunner;
})(window.Escolares);
