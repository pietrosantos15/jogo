/**
 * Motor de áudio (Web Audio). Sequencia as músicas de tracks.js, toca os
 * efeitos de sfx.js e gera os sons de ambiente. Nada é baixado.
 */
(function (E) {
  'use strict';
  const NOTES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const freq = (n) => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * 2 ** ((NOTES[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };

  let ctx, musicBus, sfxBus, ambBus, echo, noiseBuf;
  let current = null, wanted = null, timer = null, ambWanted = null, amb = null;

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    [musicBus, sfxBus, ambBus] = [0, 0, 0].map(() => { const g = ctx.createGain(); g.connect(comp); return g; });
    echo = ctx.createDelay(1); echo.delayTime.value = 0.29;
    const fb = ctx.createGain(); fb.gain.value = 0.3;
    const wet = ctx.createGain(); wet.gain.value = 0.3;
    echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(musicBus);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes();
    return true;
  }

  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    musicBus.gain.setTargetAtTime(E.settings.get('music') * 0.75, t, 0.05);
    sfxBus.gain.setTargetAtTime(E.settings.get('sfx'), t, 0.05);
    ambBus.gain.setTargetAtTime(E.settings.get('sfx') * 0.6, t, 0.05);
  }

  /* ---------- síntese ---------- */

  function tone({ type = 'sine', f, f2, d = 0.1, v = 0.1, at = 0, lp, trem, attack = 0.004, out = sfxBus, when }) {
    const t = (when === undefined ? ctx.currentTime : when) + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + attack);
    g.gain.setValueAtTime(v, t + Math.max(attack, d * 0.4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.02);
    let node = o;
    if (lp) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; node.connect(q); node = q; }
    if (trem) {
      const l = ctx.createOscillator(), lg = ctx.createGain(), tg = ctx.createGain();
      l.frequency.value = trem; l.type = 'square'; lg.gain.value = 0.5; tg.gain.value = 0.5;
      l.connect(lg); lg.connect(tg.gain); node.connect(tg); node = tg; l.start(t); l.stop(t + d + 0.05);
    }
    node.connect(g); g.connect(out);
    o.start(t); o.stop(t + d + 0.05);
    return g;
  }
  function noise({ d = 0.1, v = 0.1, at = 0, bp = 1000, q = 0.8, out = sfxBus, when }) {
    const t = (when === undefined ? ctx.currentTime : when) + at;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = bp; f.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t, Math.random()); s.stop(t + d + 0.02);
  }

  const INST = {
    lead: (f, d, t, out) => { tone({ type: 'square', f, d: d * 0.92, v: 0.055, lp: 1900, when: t, out, attack: 0.012 }).connect(echo); },
    sino: (f, d, t, out) => { tone({ type: 'sine', f, d: Math.max(d, 0.5), v: 0.12, when: t, out }).connect(echo); tone({ type: 'sine', f: f * 3, d: 0.12, v: 0.025, when: t, out }); },
    pluck: (f, d, t, out) => { tone({ type: 'triangle', f, d: Math.min(d, 0.24), v: 0.085, when: t, out }).connect(echo); },
    baixo: (f, d, t, out) => { tone({ type: 'triangle', f, d: d * 0.85, v: 0.26, when: t, out }); tone({ type: 'square', f, d: d * 0.5, v: 0.03, lp: 420, when: t, out }); },
    pad: (f, d, t, out) => { tone({ type: 'sawtooth', f, d, v: 0.028, lp: 720, when: t, out, attack: d * 0.35 }); tone({ type: 'triangle', f: f * 1.004, d, v: 0.045, when: t, out, attack: d * 0.35 }); },
  };
  const DRUM = {
    k: (t, out) => tone({ type: 'sine', f: 130, f2: 42, d: 0.13, v: 0.42, when: t, out }),
    s: (t, out) => { noise({ d: 0.1, v: 0.16, bp: 1900, when: t, out }); tone({ type: 'triangle', f: 210, f2: 130, d: 0.07, v: 0.12, when: t, out }); },
    h: (t, out) => noise({ d: 0.035, v: 0.06, bp: 7800, when: t, out }),
  };

  /* ---------- música ---------- */

  function compile(track) {
    if (track.compiled) return track.compiled;
    let steps = track.steps || 0;
    const lens = track.parts.map((p) => {
      let at = 0;
      for (const tok of p.notes.trim().split(/\s+/)) {
        at += +tok.split(':')[1];
      }
      return at;
    });
    steps = Math.max(steps, ...lens, 1);
    const grid = Array.from({ length: steps }, () => []);
    track.parts.forEach((p, pi) => {
      const len = lens[pi];
      let at = 0;
      for (const tok of p.notes.trim().split(/\s+/)) {
        const [names, dur] = tok.split(':');
        if (names !== '-') for (let k = at; k < steps; k += len) grid[k].push({ dur: +dur, inst: p.inst, notes: names.split('+').map(freq) });
        at += +dur;
      }
    });
    return (track.compiled = { steps, grid });
  }

  function startTrack(id) {
    const track = E.tracks[id];
    const { steps, grid } = compile(track);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(track.vol, ctx.currentTime + 0.6);
    gain.connect(musicBus);
    current = { id, track, steps, grid, gain, step: 0, next: ctx.currentTime + 0.08 };
  }
  function stopTrack(fade = 0.5) {
    if (!current) return;
    const g = current.gain;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(0, ctx.currentTime, fade / 3);
    setTimeout(() => g.disconnect(), fade * 1000 + 1500);
    current = null;
  }
  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    if (current) {
      const c = current, len = 30 / c.track.bpm;
      if (c.next < ctx.currentTime - 0.5) c.next = ctx.currentTime + 0.05; // aba ficou em segundo plano
      while (c.next < ctx.currentTime + 0.16) {
        const t = c.next + (c.step % 2 ? len * (c.track.swing || 0) : 0);
        for (const ev of c.grid[c.step]) for (const f of ev.notes) INST[ev.inst](f, ev.dur * len, t, c.gain);
        const dr = c.track.drums && c.track.drums[c.step % c.track.drums.length];
        if (DRUM[dr]) DRUM[dr](t, c.gain);
        c.step = (c.step + 1) % c.steps;
        c.next += len;
      }
    }
    if (amb && amb.id === 'passaros' && Math.random() < 0.012) {
      const f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) tone({ f: f * (1 + Math.random() * 0.1), f2: f * 1.25, d: 0.07, v: 0.05, at: i * 0.12, out: ambBus });
    }
  }

  function syncAmbience() {
    if (!ctx || (amb && amb.id === ambWanted)) return;
    if (amb) { const a = amb; a.g.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => a.stop(), 1500); amb = null; }
    if (!ambWanted) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(ambBus);
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass';
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    const [hz, q, vol, rate, depth] = { passaros: [500, 0.4, 0.03, 0.12, 200], galera: [620, 1.6, 0.13, 3.1, 170], vento: [380, 1.1, 0.16, 0.16, 210] }[ambWanted];
    f.frequency.value = hz; f.Q.value = q; lfo.frequency.value = rate; lg.gain.value = depth;
    lfo.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(g); s.start(); lfo.start();
    g.gain.setTargetAtTime(vol, ctx.currentTime, 0.5);
    amb = { id: ambWanted, g, stop() { s.stop(); lfo.stop(); g.disconnect(); } };
  }

  E.audio = {
    /** Navegadores só liberam som depois de um gesto do usuário. */
    unlock() {
      if (!init()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (!timer) timer = setInterval(tick, 40);
      if (wanted && !current) startTrack(wanted);
      syncAmbience();
    },
    music(id) {
      wanted = id;
      if (!ctx || (current && current.id === id)) return;
      stopTrack();
      if (id) startTrack(id);
    },
    ambience(id) { ambWanted = id || null; syncAmbience(); },
    sfx(name, vol = 1, arg) {
      if (!ctx || ctx.state !== 'running' || !E.settings.get('sfx')) return;
      const r = E.sfxRecipes[name];
      if (r) r({ tone, noise }, vol, arg);
    },
    applyVolumes,
    get state() { return { running: !!ctx && ctx.state === 'running', music: current && current.id, wanted, ambience: ambWanted }; },
  };
})(window.Escolares);
