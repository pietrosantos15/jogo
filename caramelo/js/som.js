/* Baião e efeitos feitos por código. */
const Som = (() => {
  let ac, sai, ruido, on = true, passo = 0, prox = 0, tocando = false;
  try { on = localStorage.getItem('caramelo-som') !== 'nao'; } catch {}
  function acorda() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC();
      sai = ac.createGain(); sai.gain.value = on ? .55 : 0; sai.connect(ac.destination);
      ruido = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      setInterval(musica, 60);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  const pronto = () => ac && on && ac.state === 'running';
  function n(a, b, dur, tipo = 'square', vol = .1, em = 0) { if (!pronto()) return; const t = Math.max(ac.currentTime, em), o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(sai); o.start(t); o.stop(t + dur); }
  function chia(dur, vol, em, freq = 7000) { if (!pronto()) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = 'highpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, em); g.gain.exponentialRampToValueAtTime(.001, em + dur); s.connect(f).connect(g).connect(sai); s.start(em); s.stop(em + dur); }
  const mel = [67,0,71,74, 0,74,72,71, 69,0,72,76, 0,74,72,69, 67,0,71,74, 0,77,76,74, 72,71,69,66, 67,0,0,0], bx = [43,43,45,45,43,43,38,43], hz = m => 440 * 2 ** ((m - 69) / 12);
  function musica() {
    if (!pronto() || !tocando || document.hidden) { prox = 0; return; }
    if (prox < ac.currentTime) prox = ac.currentTime + .05;
    while (prox < ac.currentTime + .16) {
      const i = passo % 32, c = i % 8, b = bx[i >> 2], d = 60 / 122 / 4;
      if (c === 0 || c === 3 || c === 6) { n(120, 48, .16, 'sine', c === 6 ? .22 : .4, prox); n(hz(b), hz(b), .16, 'triangle', .2, prox); }
      if (c === 4) chia(.07, .1, prox, 2500); chia(i % 4 === 2 ? .12 : .03, i % 4 === 2 ? .06 : .03, prox);
      if (mel[i]) { n(hz(mel[i]), hz(mel[i]), .15, 'sawtooth', .035, prox); n(hz(mel[i]) * 1.006, hz(mel[i]), .15, 'square', .02, prox); }
      passo++; prox += d;
    }
  }
  const ag = () => ac ? ac.currentTime : 0; let tom = 0, ult = 0;
  return {
    acorda, get on() { return on; }, musica: v => { tocando = v; },
    alterna() { on = !on; acorda(); if (sai) sai.gain.value = on ? .55 : 0; try { localStorage.setItem('caramelo-som', on ? 'sim' : 'nao'); } catch {} },
    osso() { tom = ag() - ult < .5 ? Math.min(12, tom + 1) : 0; ult = ag(); const f = 660 * 2 ** (tom / 12); n(f, f * 1.5, .09, 'triangle', .16); },
    pulo: () => n(280, 620, .16, 'square', .06), rola: () => n(420, 150, .18, 'triangle', .14), troca: () => n(500, 700, .05, 'triangle', .07), clique: () => n(600, 500, .05, 'square', .06),
    poder: () => [523, 659, 784, 1047].forEach((f, i) => n(f, f, .1, 'square', .07, ag() + i * .06)), tropeca: () => { n(200, 70, .22, 'sawtooth', .16); late(); },
    bate: () => { n(150, 34, .5, 'sawtooth', .28); chia(.28, .3, ag(), 900); n(900, 300, .35, 'triangle', .14, ag() + .12); }, buzina: () => { n(392, 390, .28, 'square', .06); n(494, 492, .28, 'square', .06); }, late: () => late(),
  };
  function late() { n(560, 260, .08, 'sawtooth', .14, ag() + .02); n(600, 250, .1, 'sawtooth', .14, ag() + .16); }
})();
