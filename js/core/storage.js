/** Persistência no navegador: configurações, progresso e finais desbloqueados. */
(function (E) {
  'use strict';
  const PREFIX = 'escolares:';

  const read = (key, fallback) => {
    try { const v = localStorage.getItem(PREFIX + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  };
  const write = (key, value) => {
    try { if (value === null) localStorage.removeItem(PREFIX + key); else localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
  };

  /* ---------- configurações ---------- */
  const DEFAULTS = { music: 0.6, sfx: 0.8, textSpeed: 'normal', auto: false, shake: true };
  const values = { ...DEFAULTS, ...read('config', {}) };
  E.settings = {
    /** Milissegundos por letra em cada velocidade. */
    SPEEDS: { lento: 46, normal: 27, rapido: 13, instantaneo: 0 },
    get: (k) => values[k],
    set(k, v) { values[k] = v; write('config', values); if (E.audio && (k === 'music' || k === 'sfx')) E.audio.applyVolumes(); },
  };

  /* ---------- progresso ---------- */
  E.saves = {
    FORMAT: 1,
    load(storyId) { const s = read(`save:${storyId}`, null); return s && s.v === this.FORMAT ? s : null; },
    store(storyId, data) { write('last', storyId); return write(`save:${storyId}`, { v: this.FORMAT, at: Date.now(), ...data }); },
    remove(storyId) { write(`save:${storyId}`, null); },
    last: () => read('last', null),
    endings: (storyId) => read(`finais:${storyId}`, []),
    unlockEnding(storyId, endingId) {
      const list = this.endings(storyId);
      if (!list.includes(endingId)) write(`finais:${storyId}`, [...list, endingId]);
    },
    wipe() { E.stories.all().forEach((s) => { write(`save:${s.id}`, null); write(`finais:${s.id}`, null); }); write('last', null); },
  };
})(window.Escolares);
