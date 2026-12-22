/**
 * Trilha sonora original em notação de texto.
 *   steps  : nº de colcheias do loop
 *   parts  : { inst, notes }  -> "NOTA:duração" separadas por espaço; "-" é pausa;
 *            acordes com "+" (C4+E4+G4:4)
 *   drums  : k=bumbo s=caixa h=chimbal .=nada (uma letra por colcheia)
 * inst: lead | sino | pluck | baixo | pad
 */
(function (E) {
  'use strict';
  E.tracks = {
    menu: {
      bpm: 100, swing: 0.12, vol: 0.85,
      parts: [
        { inst: 'pluck', notes: 'F4+A4+C5+E5:3 F4+A4+C5+E5:3 -:2 D4+F4+A4+C5:3 D4+F4+A4+C5:3 -:2 G4+A#4+D5+F5:3 G4+A#4+D5+F5:3 -:2 E4+G4+A#4+D5:3 E4+G4+A#4+C5:3 -:2 F4+A4+C5+E5:3 F4+A4+C5+E5:3 -:2 D4+F4+A4+C5:3 D4+F4+A4+C5:3 -:2 A#3+D4+F4+A4:3 A#3+D4+F4+A4:3 -:2 C4+E4+G4+A#4:3 C4+E4+G4+A#4:3 -:2' },
        { inst: 'baixo', notes: 'F2:3 C3:1 F2:2 C3:2 D2:3 A2:1 D2:2 A2:2 G2:3 D3:1 G2:2 D3:2 C2:3 G2:1 C2:2 E2:2 F2:3 C3:1 F2:2 C3:2 D2:3 A2:1 D2:2 A2:2 A#1:3 F2:1 A#1:2 F2:2 C2:3 G2:1 C2:2 E2:2' },
        { inst: 'sino', notes: 'A5:3 G5:1 A5:2 C6:2 A5:4 F5:2 G5:2 A#5:3 A5:1 G5:2 F5:2 G5:6 -:2 A5:3 G5:1 A5:2 C6:2 D6:4 C6:2 A5:2 A#5:2 A5:2 G5:2 F5:2 E5:3 G5:3 -:2' },
      ],
      drums: 'k.hhs.h.k.hhs.hh',
    },
    dia: {
      bpm: 116, vol: 0.8,
      parts: [
        { inst: 'pluck', notes: '-:1 E4+G4+C5:1 -:1 E4+G4+C5:1 -:1 E4+G4+C5:1 -:1 E4+G4+C5:1 -:1 E4+A4+C5:1 -:1 E4+A4+C5:1 -:1 E4+A4+C5:1 -:1 E4+A4+C5:1 -:1 F4+A4+C5:1 -:1 F4+A4+C5:1 -:1 F4+A4+C5:1 -:1 F4+A4+C5:1 -:1 D4+G4+B4:1 -:1 D4+G4+B4:1 -:1 D4+G4+B4:1 -:1 F4+G4+B4:1' },
        { inst: 'baixo', notes: 'C3:2 G2:2 C3:2 G2:2 A2:2 E2:2 A2:2 E2:2 F2:2 C3:2 F2:2 C3:2 G2:2 D3:2 G2:2 B2:2' },
        { inst: 'lead', notes: 'G5:1 E5:1 G5:2 A5:1 G5:3 E5:1 C5:1 E5:2 A5:4 C6:1 A5:1 F5:2 A5:1 G5:3 D5:1 E5:1 F5:1 E5:1 D5:4 G5:1 E5:1 G5:2 C6:1 B5:3 A5:1 G5:1 E5:2 C5:4 F5:1 G5:1 A5:2 C6:2 A5:2 B5:2 G5:2 D5:4' },
      ],
      drums: 'k.h.s.h.k.k.s.hh',
    },
    aula: {
      bpm: 92, swing: 0.16, vol: 0.75,
      parts: [
        { inst: 'baixo', notes: 'A2:1 -:1 E3:1 -:1 A2:1 -:1 C3:1 B2:1 A2:1 -:1 E3:1 -:1 A2:1 G2:1 F#2:1 F2:1 F2:1 -:1 C3:1 -:1 F2:1 -:1 A2:1 F2:1 E2:1 -:1 B2:1 -:1 E2:1 -:1 G#2:1 B2:1' },
        { inst: 'pluck', notes: '-:2 A4+C5+E5:1 -:3 A4+C5+E5:1 -:3 A4+C5+E5:1 -:3 G4+C5+E5:1 -:3 A4+C5+F5:1 -:3 A4+C5+F5:1 -:3 G#4+B4+E5:1 -:3 G#4+B4+D5:1 -:1' },
        { inst: 'sino', notes: 'E5:1 -:1 A5:1 G#5:1 A5:2 -:2 E5:1 -:1 C6:1 B5:1 A5:2 -:2 F5:1 -:1 A5:1 G5:1 F5:2 -:2 E5:1 F5:1 E5:1 D#5:1 E5:2 -:2' },
      ],
      drums: 'h.h.h.hhh.h.h.h.',
    },
    intervalo: {
      bpm: 126, vol: 0.8,
      parts: [
        { inst: 'baixo', notes: 'G2:1 G2:1 -:1 G2:1 A#2:1 -:1 C3:1 D3:1 G2:1 G2:1 -:1 G2:1 F2:1 -:1 D2:1 F2:1 C3:1 C3:1 -:1 C3:1 D#3:1 -:1 F3:1 G3:1 D3:1 D3:1 -:1 C3:1 A#2:1 -:1 A2:1 F2:1' },
        { inst: 'pluck', notes: '-:1 A#4+D5+F5:1 -:2 A#4+D5+F5:1 -:1 A#4+D5+F5:1 -:2 A#4+D5+F5:1 -:2 A#4+D5+F5:1 -:3 -:1 G4+A#4+D#5:1 -:2 G4+A#4+D#5:1 -:1 G4+A#4+D#5:1 -:2 F#4+A4+C5:1 -:2 F#4+A4+C5:1 -:3' },
        { inst: 'lead', notes: 'D5:1 F5:1 G5:2 -:1 A#5:1 G5:2 F5:1 D5:1 F5:2 -:4 D#5:1 F5:1 G5:2 -:1 C6:1 A#5:2 A5:1 F5:1 D5:2 -:4' },
      ],
      drums: 'k.hsk.shkkhsk.sh',
    },
    suspeita: {
      bpm: 84, swing: 0.18, vol: 0.85,
      parts: [
        { inst: 'baixo', notes: 'D2:2 -:1 D2:1 F2:2 E2:2 D2:2 -:1 D2:1 A1:2 C2:2 A#1:2 -:1 A#1:1 D2:2 C2:2 A1:2 -:1 A1:1 C#2:2 E2:2' },
        { inst: 'pluck', notes: 'D4:1 A4:1 F4:1 A4:1 D4:1 A4:1 E4:1 A4:1 D4:1 A4:1 F4:1 A4:1 D4:1 A4:1 E4:1 A4:1 D4:1 A#4:1 F4:1 A#4:1 D4:1 A#4:1 F4:1 A#4:1 C#4:1 A4:1 E4:1 A4:1 C#4:1 A4:1 G4:1 A4:1' },
        { inst: 'sino', notes: '-:8 A5:2 G#5:1 A5:1 F5:4 -:8 E5:2 F5:1 E5:1 C#5:4' },
      ],
      drums: 'k..h..h.k..h.sh.',
    },
    tensao: {
      bpm: 66, vol: 0.9,
      parts: [
        { inst: 'pad', notes: 'D3+F3+G#3:8 D3+F3+A3:8 C#3+E3+G3:8 D3+F3+G#3:8' },
        { inst: 'baixo', notes: 'D2:8 D2:8 C#2:8 D2:8' },
        { inst: 'sino', notes: '-:6 D6:2 -:4 G#5:4 -:6 C#6:2 -:8' },
      ],
      drums: 'kk......kk......',
    },
    romance: {
      bpm: 72, vol: 0.95,
      parts: [
        { inst: 'pad', notes: 'C4+E4+G4+B4:8 B3+E4+G4:8 A3+C4+F4:8 B3+D4+G4:8' },
        { inst: 'sino', notes: 'E5:1 G5:1 B5:1 C6:1 D6:2 C6:1 B5:1 G5:3 E5:1 G5:2 -:2 A5:1 C6:1 E6:2 D6:1 C6:1 A5:2 B5:3 A5:1 G5:4' },
        { inst: 'baixo', notes: 'C2:8 E2:8 F2:8 G2:8' },
      ],
      drums: '',
    },
    silencio: { bpm: 60, vol: 0, parts: [], drums: '', steps: 8 },
    final: {
      bpm: 98, vol: 0.85,
      parts: [
        { inst: 'pluck', notes: 'F4:1 A4:1 C5:1 F5:1 C5:1 A4:1 C5:1 A4:1 G4:1 B4:1 D5:1 G5:1 D5:1 B4:1 D5:1 B4:1 E4:1 G4:1 B4:1 E5:1 B4:1 G4:1 B4:1 G4:1 A4:1 C5:1 E5:1 A5:1 E5:1 C5:1 E5:1 C5:1' },
        { inst: 'baixo', notes: 'F2:3 F2:1 C3:4 G2:3 G2:1 D3:4 E2:3 E2:1 B2:4 A2:3 A2:1 E3:2 G2:2' },
        { inst: 'lead', notes: 'A5:3 G5:1 F5:2 E5:2 D5:3 E5:1 G5:4 G5:3 F#5:1 G5:2 B5:2 C6:4 A5:4 A5:3 C6:1 D6:2 C6:2 B5:3 A5:1 G5:4 E5:2 G5:2 B5:2 D6:2 C6:6 -:2' },
        { inst: 'pad', notes: 'F3+A3+C4:8 G3+B3+D4:8 E3+G3+B3:8 A3+C4+E4:8' },
      ],
      drums: 'k.h.s.hhk.k.s.h.',
    },
  };
})(window.Escolares);
