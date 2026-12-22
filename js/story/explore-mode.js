/**
 * Modo exploração: o jogador anda pelo cenário e interage com pontos.
 * spots: [{ id, x, y, label, run, exit, needs, denied, optional }]
 *   exit   : encerra a exploração depois de `run`
 *   needs  : quantos pontos (não opcionais) precisam ter sido vistos antes
 *   denied : comandos executados se ainda faltar
 */
(function (E) {
  'use strict';
  const REACH = 34;

  E.explore = {
    active: null,

    async run(r, c) {
      const stage = E.stage;
      const player = stage.actor(c.player) || stage.showActor(c.player, { x: c.x });
      const seen = (r.state.seen ||= {});
      const key = (s) => `${r.state.scene}/${s.id}`;
      const min = c.min ?? 40, max = c.max ?? stage.scenario.width - 40;
      const mode = (this.active = { dir: 0, target: null, pending: null, near: null, busy: false });
      const prompt = E.dom.$('#prompt'), objective = E.dom.$('#objective');
      const spots = c.spots.map((s) => ({ ...s, marker: stage.add.image(s.x, s.y ?? E.FLOOR - 128, 'fx:marker').setDepth(65) }));
      const required = spots.filter((s) => !s.optional && !s.exit);
      const cleanup = () => {
        spots.forEach((s) => s.marker.destroy());
        prompt.hidden = objective.hidden = true;
        stage.onTick = null;
        player.driving = false;
        this.active = null;
      };
      let t = 0;

      const showObjective = () => {
        const left = required.filter((s) => !seen[key(s)]).length;
        objective.textContent = '';
        objective.append(E.dom.make('b', '', c.objective), E.dom.make('span', '', c.count ? `${required.length - left}/${required.length}` : c.hint || '← → ou toque para andar'));
        objective.hidden = false;
      };
      E.dialogue.hide();
      E.dialogue.setFast(false);
      showObjective();

      let resolveInteract;
      const interact = (spot) => { if (!mode.busy && spot) { mode.busy = true; mode.target = null; resolveInteract(spot); } };
      this.interact = () => interact(mode.near);

      this.goTo = (x) => {
        if (mode.busy || E.game.paused) return;
        const hit = spots.find((s) => Math.abs(s.x - x) < 24);
        if (hit && Math.abs(hit.x - player.state.x) < REACH) return interact(hit);
        mode.pending = hit || null;
        mode.target = E.clamp(hit ? hit.x + (hit.x > player.state.x ? -22 : 22) : x, min, max);
      };
      stage.onTick = (dt) => {
        t += dt;
        const cam = stage.cameras.main;
        const goal = E.clamp(player.state.x - E.WIDTH / 2, 0, stage.scenario.width - E.WIDTH);
        cam.scrollX = Math.abs(goal - cam.scrollX) < 0.6 ? goal : cam.scrollX + (goal - cam.scrollX) * Math.min(1, dt / 160);
        r.state.stage.view = Math.round(goal);
        E.game.focus(player.state.x - cam.scrollX);
        spots.forEach((s, i) => {
          s.marker.setY((s.y ?? E.FLOOR - 128) + Math.round(Math.sin(t / 260 + i) * 2)).setAlpha(seen[key(s)] ? 0.35 : 1).setVisible(!mode.busy);
        });
        if (mode.busy) { player.driving = false; return; }
        let dir = mode.dir;
        if (dir) mode.target = mode.pending = null;
        else if (mode.target !== null) {
          const d = mode.target - player.state.x;
          if (Math.abs(d) < 3) { mode.target = null; const p = mode.pending; mode.pending = null; if (p) return interact(p); } else dir = Math.sign(d);
        }
        player.drive(dir, dt, c.speed || 105, min, max);
        const near = spots.filter((s) => Math.abs(s.x - player.state.x) < REACH).sort((a, b) => Math.abs(a.x - player.state.x) - Math.abs(b.x - player.state.x))[0] || null;
        if (near !== mode.near) {
          mode.near = near;
          prompt.hidden = !near;
          if (near) { prompt.textContent = ''; prompt.append(E.dom.make('kbd', '', 'Espaço'), E.dom.make('span', '', near.label)); }
        }
      };

      try {
        for (;;) {
          const spot = await r.guard(new Promise((res) => { resolveInteract = res; }));
          prompt.hidden = objective.hidden = true;
          mode.near = null;
          mode.dir = 0;
          player.set({ flip: spot.x < player.state.x });
          const npc = stage.actor(spot.id);
          if (npc) { // para ao lado da pessoa, e ela se vira para o jogador
            const side = player.state.x <= spot.x ? -1 : 1;
            player.driving = false;
            if (Math.abs(player.state.x - spot.x) < 42) await r.guard(player.walkTo(spot.x + side * 42, 90));
            player.set({ flip: side > 0 });
            npc.set({ flip: side < 0 });
          }
          const missing = required.filter((s) => !seen[key(s)]).length;
          const denied = spot.exit && spot.needs && required.length - missing < spot.needs;
          await r.exec(denied ? spot.denied : spot.run);
          E.dialogue.hide();
          if (spot.exit && !denied) break;
          if (!denied) seen[key(spot)] = true;
          r.state.stage.actors[c.player] = { ...player.state };
          r.save();
          showObjective();
          mode.busy = false;
        }
        r.state.stage.actors[c.player] = { ...player.state };
      } finally { cleanup(); }
    },

    setDir(dir) { if (this.active && !this.active.busy) this.active.dir = dir; else if (this.active) this.active.dir = 0; },
  };
})(window.Escolares);
