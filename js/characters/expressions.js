/**
 * Expressões faciais disponíveis para todos os personagens.
 *   eyes : aberto | meio | fechado | feliz | arregalado | pequeno
 *   brow : [altura, inclinação]  (inclinação > 0 = bravo, < 0 = preocupado)
 *   mouth: linha | sorriso | aberto | grito | triste | torto | tremido | bico | o
 *   look : -1 (olha pra trás), 0, 1 (olha pra frente)
 */
(function (E) {
  'use strict';
  E.expressions = {
    neutro:       { eyes: 'aberto', brow: [0, 0], mouth: 'linha', look: 0 },
    feliz:        { eyes: 'aberto', brow: [-1, 0], mouth: 'sorriso', look: 0 },
    rindo:        { eyes: 'feliz', brow: [-1, 0], mouth: 'aberto', look: 0 },
    surpreso:     { eyes: 'arregalado', brow: [-3, 0], mouth: 'o', look: 0 },
    chocado:      { eyes: 'pequeno', brow: [-4, -1], mouth: 'grito', look: 0, sweat: true, pale: true },
    bravo:        { eyes: 'aberto', brow: [1, 2], mouth: 'triste', look: 0 },
    triste:       { eyes: 'meio', brow: [-1, -2], mouth: 'triste', look: 0 },
    envergonhado: { eyes: 'aberto', brow: [-1, -2], mouth: 'tremido', look: -1, blush: 2 },
    desconfiado:  { eyes: 'meio', brow: [0, 1], mouth: 'torto', look: 1 },
    pensativo:    { eyes: 'aberto', brow: [-1, -1], mouth: 'linha', look: -1 },
    nervoso:      { eyes: 'arregalado', brow: [-2, -2], mouth: 'tremido', look: 0, sweat: true },
    debochado:    { eyes: 'meio', brow: [-1, 0], mouth: 'torto', look: 0 },
    entediado:    { eyes: 'meio', brow: [0, 0], mouth: 'linha', look: -1 },
    apaixonado:   { eyes: 'feliz', brow: [-1, 0], mouth: 'sorriso', look: 0, blush: 2 },
    beijo:        { eyes: 'fechado', brow: [-1, 0], mouth: 'bico', look: 0, blush: 2 },
  };
})(window.Escolares);
