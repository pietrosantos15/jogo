/* Mar, ventania e efeitos, tudo feito por código. */
const Som = (() => {
  let ac, sai, mar, grave, on = true;
  try { on = localStorage.getItem('farol-som') !== 'nao'; } catch {}
  function acorda() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); sai = ac.createGain(); sai.gain.value = on ? .6 : 0; sai.connect(ac.destination);
      const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const r = ac.createBufferSource(); r.buffer = b; r.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480;
      mar = ac.createGain(); mar.gain.value = .07; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .16; lg.gain.value = .035; l.connect(lg).connect(mar.gain); l.start();
      r.connect(f).connect(mar).connect(sai); r.start();
      grave = ac.createGain(); grave.gain.value = 0; for (const h of [55, 58.3, 82]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = h; o.connect(grave); o.start(); } grave.connect(sai);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  function n(a, b, dur, tipo = 'square', vol = .1, atraso = 0) {
    if (!ac || !on || ac.state !== 'running') return;
    const t = ac.currentTime + atraso, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo;
    o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(sai); o.start(t); o.stop(t + dur);
  }
  return {
    acorda, get on() { return on; },
    alterna() { on = !on; acorda(); if (sai) sai.gain.value = on ? .6 : 0; try { localStorage.setItem('farol-som', on ? 'sim' : 'nao'); } catch {} },
    clima(noite) { if (grave) grave.gain.setTargetAtTime(noite ? .07 : 0, ac.currentTime, 1.2); },
    pega: () => { n(420, 640, .08); n(640, 900, .1, 'square', .08, .07); }, clique: () => n(500, 420, .05, 'square', .06),
    entrega: () => [523, 659, 784].forEach((f, i) => n(f, f, .12, 'triangle', .16, i * .08)), erra: () => n(220, 110, .2, 'sawtooth', .08),
    queima: () => n(900 + Math.random() * 300, 120, .3, 'sawtooth', .07), dano: () => { n(140, 38, .5, 'sawtooth', .24); n(90, 30, .6, 'square', .16); },
    late: () => { n(520, 300, .07, 'square', .1); n(560, 300, .08, 'square', .1, .14); }, sino: () => { n(392, 390, 1.4, 'triangle', .2); n(588, 585, 1.1, 'sine', .1); },
    gigante: () => { n(70, 34, 1.8, 'sawtooth', .26); n(74, 30, 1.8, 'square', .12); }, vence: () => [392, 494, 587, 784].forEach((f, i) => n(f, f, .35, 'triangle', .18, i * .16)),
  };
})();
