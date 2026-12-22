/**
 * Implementação de cada comando do roteiro.
 * Assinatura: async (r, c) => {}   r = StoryRunner, c = comando.
 * Para criar um comando novo: adicione-o aqui e um atalho em script.js.
 */
(function (E) {
  'use strict';
  const fast = () => E.dialogue.fast;
  const actorState = (r, who) => (r.state.stage.actors[who] ||= {});
  const pickState = ({ x, face, pose, flip }) => Object.fromEntries(Object.entries({ x, face, pose, flip }).filter(([, v]) => v !== undefined));

  E.commands = {
    /* ---------- texto ---------- */
    async say(r, c) {
      const a = c.who && E.stage.actor(c.who);
      if (a) { const s = pickState(c); a.set(s); Object.assign(actorState(r, c.who), s); }
      await r.guard(E.dialogue.say(c));
    },
    async phone(r, c) { E.dialogue.hide(); await r.guard(E.overlays.phone(c)); },
    async phoneClose() { E.overlays.hidePhone(); },
    async chapter(r, c) {
      E.dialogue.hide();
      await r.guard(E.transition.cover('fade', 350));
      r.state.chapter = `${c.kicker} — ${c.title}`;
      await r.guard(E.overlays.chapter(c.kicker, c.title, c.sub));
    },

    /* ---------- palco ---------- */
    async scenario(r, c) {
      E.dialogue.hide();
      E.overlays.bars(false);
      const kind = c.transition || 'diagonal';
      await r.guard(E.transition.cover(kind, fast() ? 120 : 420));
      Object.assign(r.state.stage, { scenario: c.id, time: c.time || 'dia', view: c.view || 0, place: c.place || E.scenarios.get(c.id).name, actors: {}, props: {}, cg: null, bars: false });
      E.stage.setScenario(c.id, c.time, c.view);
      E.audio.ambience(E.scenarios.get(c.id).ambience);
      for (const [who, st] of Object.entries(c.actors || {})) { actorState(r, who); Object.assign(r.state.stage.actors[who], st); E.stage.showActor(who, st); }
      if (c.music !== undefined) { r.state.stage.music = c.music; E.audio.music(c.music); }
      await r.guard(E.wait(120));
      E.overlays.place(r.state.stage.place);
      await r.guard(E.transition.reveal(kind, fast() ? 120 : 420));
    },
    async show(r, c) {
      const st = pickState(c);
      const x = c.x ?? 240;
      if (c.from) {
        const cam = E.stage.cameras.main.scrollX;
        const start = c.from === 'esquerda' ? cam - 40 : c.from === 'direita' ? cam + 520 : c.from;
        const a = E.stage.showActor(c.who, { ...st, x: start });
        Object.assign(actorState(r, c.who), { ...st, x });
        const walk = a.walkTo(x, (c.speed || 95) * (fast() ? 8 : 1)).then(() => a.set({ flip: c.flip ?? a.state.flip }));
        if (!c.nowait) await r.guard(walk);
        r.state.stage.actors[c.who].flip = c.flip ?? start > x;
      } else { E.stage.showActor(c.who, { ...st, x }); Object.assign(actorState(r, c.who), { ...st, x }); }
    },
    async hide(r, c) {
      const a = E.stage.actor(c.who);
      delete r.state.stage.actors[c.who];
      if (!a) return;
      if (c.to) {
        const cam = E.stage.cameras.main.scrollX;
        await r.guard(a.walkTo(c.to === 'esquerda' ? cam - 50 : cam + 530, 125 * (fast() ? 8 : 1)));
      }
      E.stage.removeActor(c.who);
    },
    async move(r, c) {
      const a = E.stage.actor(c.who);
      const st = pickState(c);
      const walk = a.walkTo(c.x, (c.speed || 80) * (fast() ? 8 : 1)).then(() => { if (c.flip !== undefined) a.set({ flip: c.flip }); });
      if (c.face || c.pose) a.set(pickState({ face: c.face, pose: c.pose }));
      if (!c.nowait) await r.guard(walk);
      Object.assign(actorState(r, c.who), { ...st, flip: c.flip ?? a.state.flip });
    },
    async set(r, c) { const st = pickState(c); E.stage.actor(c.who).set(st); Object.assign(actorState(r, c.who), st); },
    async emote(r, c) {
      E.stage.actor(c.who).emote(c.kind);
      const sound = { exclama: 'batida', coracao: 'beijo', ideia: 'pista' }[c.kind];
      if (sound) E.audio.sfx(sound, 0.5);
      if (!fast()) await r.guard(E.wait(420));
    },
    async camera(r, c) {
      if (c.x !== undefined) {
        const max = E.stage.scenario.width - E.WIDTH;
        r.state.stage.view = E.clamp(c.x, 0, max);
        const p = E.stage.pan(c.x, fast() ? 80 : c.ms || 900);
        if (!c.nowait) await r.guard(p);
      }
      if (c.zoom) E.stage.zoom(c.zoom, c.on, c.ms || 500);
    },
    async cg(r, c) {
      r.state.stage.cg = c.id || null;
      document.body.classList.toggle('cg', !!c.id);
      if (c.id) E.stage.showIllustration(c.id); else E.stage.hideIllustration();
    },
    async prop(r, c) {
      const props = (r.state.stage.props ||= {});
      if (c.remove) { delete props[c.key]; E.stage.removeProp(c.key); return; }
      props[c.key] = { texture: c.texture, x: c.x, y: c.y, depth: c.depth };
      E.stage.prop(c.key, c.texture, c.x, c.y, c.depth);
    },
    async ballDrop(r, c) { const ms = E.stage.bounceBall(c.x, c.dir); if (!fast()) await r.guard(E.wait(ms)); },
    async hearts(r, c) { E.stage.hearts(c.x, c.y, c.n); },

    /* ---------- ritmo ---------- */
    async wait(r, c) { E.dialogue.hide(); if (!fast()) await r.guard(E.wait(c.ms)); },
    async shake(r, c) { E.stage.shake(c.power, c.ms); },
    async flash(r, c) { E.stage.flash(300, c.color); },
    async bars(r, c) { r.state.stage.bars = !!c.on; E.overlays.bars(c.on); },
    async hideBox() { E.dialogue.hide(); },
    async cover(r, c) { E.dialogue.hide(); await r.guard(E.transition.cover(c.kind || 'fade', fast() ? 120 : 600)); },

    /* ---------- som ---------- */
    async music(r, c) { r.state.stage.music = c.id; E.audio.music(c.id); },
    async sfx(r, c) { E.audio.sfx(c.id, c.vol); },

    /* ---------- lógica ---------- */
    async choice(r, c) {
      E.dialogue.setFast(false);
      const options = c.options.filter((o) => !o.when || o.when(r.state.vars));
      const i = await r.guard(E.overlays.choose(options.map((o) => o.label), c.prompt));
      E.dialogue.log.push({ name: '', color: '', text: `» ${options[i].label}`, kind: 'escolha' });
      await r.exec(options[i].then);
    },
    async add(r, c) { r.state.vars[c.key] = (r.state.vars[c.key] || 0) + c.n; },
    async var(r, c) { r.state.vars[c.key] = c.value; },
    async if(r, c) { await r.exec(c.test(r.state.vars, r.state) ? c.then : c.otherwise); },
    async clue(r, c) {
      if (r.state.clues.includes(c.id)) return;
      r.state.clues.push(c.id);
      const clue = r.story.clues[c.id];
      E.audio.sfx('pista');
      E.overlays.toast('Nova pista!', clue.title);
      E.game.syncHud();
    },
    async goto(r, c) { r.jump(c.scene); },
    async explore(r, c) { await E.explore.run(r, c); },
    async ending(r, c) { r.finish(c.id); },
  };
})(window.Escolares);
