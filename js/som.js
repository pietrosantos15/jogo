/* Sons e música feitos por código (sem arquivos de áudio). */
const Som = (() => {
  let ac, saida, ligado = true, passo = 0, relogio;
  try { ligado = localStorage.getItem('recreio-som') !== 'nao'; } catch {}

  function acorda() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC(); saida = ac.createGain();
      saida.gain.value = ligado ? 0.5 : 0; saida.connect(ac.destination);
      relogio = setInterval(musica, 190);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  function nota(f1, f2, dur, tipo = 'square', vol = 0.12, atraso = 0) {
    if (!ac || !ligado || ac.state !== 'running') return;
    const t = ac.currentTime + atraso, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(saida); o.start(t); o.stop(t + dur);
  }
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  const melodia = [72,0,76,79,0,76,72,0, 74,0,77,81,0,77,74,0, 71,0,74,79,0,74,71,0, 72,76,79,0,84,0,0,0];
  const baixo = [48,55,53,57,43,50,48,55];
  function musica() {
    if (document.hidden) return;
    const n = melodia[passo % 32];
    if (n) nota(midi(n), midi(n), 0.16, 'triangle', 0.07);
    if (passo % 4 === 0) nota(midi(baixo[(passo / 4) % 8]), midi(baixo[(passo / 4) % 8]), 0.3, 'triangle', 0.1);
    passo++;
  }
  return {
    acorda,
    get ligado() { return ligado; },
    alterna() {
      ligado = !ligado; acorda();
      if (saida) saida.gain.value = ligado ? 0.5 : 0;
      try { localStorage.setItem('recreio-som', ligado ? 'sim' : 'nao'); } catch {}
    },
    clique: () => nota(520, 700, 0.07, 'square', 0.06),
    fala: tom => nota(tom, tom * 1.1, 0.06, 'square', 0.05),
    co: (tom = 1) => { nota(420 * tom, 300 * tom, 0.07, 'sawtooth', 0.12); nota(500 * tom, 820 * tom, 0.13, 'sawtooth', 0.12, 0.08); },
    bate: () => nota(260, 90, 0.1, 'triangle', 0.3),
    erro: () => nota(300, 90, 0.35, 'sawtooth', 0.1),
    pulo: () => nota(260, 620, 0.17, 'square', 0.07),
    alerta: () => { nota(620, 620, 0.09); nota(830, 830, 0.12, 'square', 0.12, 0.11); },
    ha: () => { const b = 260 + Math.random() * 260; nota(b * 1.3, b, 0.1, 'sawtooth', 0.08); nota(b * 1.2, b * 0.9, 0.1, 'sawtooth', 0.08, 0.13); },
    vitoria: () => [72, 76, 79, 84].forEach((n, i) => nota(midi(n), midi(n), 0.22, 'square', 0.1, i * 0.11)),
  };
})();
