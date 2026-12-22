/** Efeitos sonoros: cada um é uma pequena receita de síntese (sem arquivos). */
(function (E) {
  'use strict';
  /* s = sintetizador (ver audio-engine.js): s.tone({...}) e s.noise({...}) */
  E.sfxRecipes = {
    voz: (s, v, hz = 220) => s.tone({ type: 'square', f: hz * (0.94 + Math.random() * 0.12), d: 0.045, v: 0.05 * v, lp: 1600 }),
    foco: (s) => s.tone({ type: 'square', f: 620, d: 0.03, v: 0.025, lp: 2200 }),
    clique: (s) => { s.tone({ type: 'square', f: 520, d: 0.05, v: 0.07, lp: 2600 }); s.tone({ type: 'square', f: 780, d: 0.08, v: 0.07, at: 0.05, lp: 2600 }); },
    voltar: (s) => { s.tone({ type: 'square', f: 520, d: 0.05, v: 0.06, lp: 2200 }); s.tone({ type: 'square', f: 350, d: 0.08, v: 0.06, at: 0.05, lp: 2200 }); },
    avancar: (s) => s.tone({ type: 'triangle', f: 660, f2: 880, d: 0.05, v: 0.08 }),
    jogar: (s) => [523, 659, 784, 1047].forEach((f, i) => s.tone({ type: 'square', f, d: 0.16, v: 0.07, at: i * 0.07, lp: 3000 })),
    pista: (s) => [784, 988, 1175, 1568].forEach((f, i) => s.tone({ type: 'triangle', f, d: 0.3, v: 0.13, at: i * 0.08 })),
    sinal: (s) => { for (let i = 0; i < 22; i++) s.tone({ type: 'square', f: i % 2 ? 1250 : 1040, d: 0.055, v: 0.045, at: i * 0.055, lp: 4200 }); },
    celular: (s) => { for (const at of [0, 0.32]) s.tone({ type: 'sawtooth', f: 92, d: 0.22, v: 0.16, at, lp: 420, trem: 34 }); },
    bola: (s, v) => { s.tone({ type: 'sine', f: 190, f2: 70, d: 0.13, v: 0.5 * v }); s.noise({ d: 0.03, v: 0.1 * v, bp: 1400 }); },
    chute: (s) => { s.tone({ type: 'sine', f: 240, f2: 60, d: 0.16, v: 0.55 }); s.noise({ d: 0.07, v: 0.22, bp: 1800 }); },
    apito: (s) => s.tone({ type: 'square', f: 2300, d: 0.42, v: 0.045, trem: 28, lp: 5000 }),
    passo: (s) => s.noise({ d: 0.035, v: 0.035, bp: 520 + Math.random() * 200 }),
    porta: (s) => { s.tone({ type: 'sawtooth', f: 150, f2: 260, d: 0.34, v: 0.04, lp: 900 }); s.noise({ d: 0.09, v: 0.22, bp: 320, at: 0.36 }); },
    papel: (s) => { for (let i = 0; i < 3; i++) s.noise({ d: 0.06, v: 0.08, bp: 3800 - i * 600, at: i * 0.06 }); },
    batida: (s) => { s.tone({ type: 'sine', f: 120, f2: 42, d: 0.22, v: 0.7 }); s.noise({ d: 0.09, v: 0.3, bp: 420 }); },
    susto: (s) => { [330, 415, 554, 740].forEach((f) => s.tone({ type: 'sawtooth', f, f2: f * 1.03, d: 0.55, v: 0.055, lp: 2600 })); s.tone({ type: 'sine', f: 90, f2: 40, d: 0.5, v: 0.6 }); },
    disco: (s) => { s.tone({ type: 'sawtooth', f: 900, f2: 120, d: 0.2, v: 0.13, lp: 2500 }); s.tone({ type: 'sawtooth', f: 160, f2: 700, d: 0.15, v: 0.1, at: 0.2, lp: 2500 }); s.noise({ d: 0.34, v: 0.13, bp: 2200 }); },
    coracao: (s) => { s.tone({ type: 'sine', f: 78, f2: 45, d: 0.14, v: 0.8 }); s.tone({ type: 'sine', f: 70, f2: 40, d: 0.18, v: 0.6, at: 0.2 }); },
    beijo: (s) => { s.tone({ type: 'sine', f: 700, f2: 1500, d: 0.07, v: 0.1 }); [1319, 1568, 2093].forEach((f, i) => s.tone({ type: 'sine', f, d: 0.5, v: 0.06, at: 0.1 + i * 0.09 })); },
    miau: (s) => { s.tone({ type: 'sawtooth', f: 520, f2: 860, d: 0.16, v: 0.08, lp: 1700 }); s.tone({ type: 'sawtooth', f: 860, f2: 430, d: 0.32, v: 0.08, at: 0.15, lp: 1500 }); },
    risada: (s) => [660, 740, 620, 700, 580].forEach((f, i) => s.tone({ type: 'triangle', f, f2: f * 0.86, d: 0.09, v: 0.1, at: i * 0.12 })),
    fim: (s) => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => s.tone({ type: 'triangle', f, d: 0.45, v: 0.13, at: i * 0.13 })),
  };
})(window.Escolares);
