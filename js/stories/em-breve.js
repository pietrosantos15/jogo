/**
 * Histórias futuras (provisórias). Para ativar uma: crie a pasta dela em
 * js/stories/, escreva as cenas, troque `available` para true e remova daqui.
 */
(function (E) {
  'use strict';
  [
    { id: 'print-do-grupo', number: 2, title: 'O Print do Grupo', tagline: 'Fofoca em tempo real', cast: ['bia', 'caio', 'julia'],
      description: 'Um print vazou do grupo da turma e agora todo mundo é suspeito. Bia jura que não foi ela. Pela primeira vez, talvez seja verdade.',
      cover: { scenario: 'patio', time: 'dia', x: 190, tint: ['#d6508c', 0.3], portraits: [['bia', 'chocado', 42, false]] } },
    { id: 'final-interclasse', number: 3, title: 'A Final do Interclasse', tagline: 'Paz na prova, guerra no futsal', cast: ['caio', 'julia', 'pietro'],
      description: 'Um goleiro com medo de bola, uma jogada que ninguém entende e quarenta minutos para virar lenda.',
      cover: { scenario: 'quadra', time: 'tarde', x: 150, tint: ['#e5703d', 0.22], portraits: [['caio', 'bravo', 6, false], ['julia', 'debochado', 78, true]] } },
    { id: 'gabarito-perdido', number: 4, title: 'O Gabarito Perdido', tagline: 'Um crime quase perfeito', cast: ['sonia', 'pietro', 'caio'],
      description: 'O gabarito da prova da professora Sônia sumiu da sala dos professores. Ela tem uma lista de suspeitos. É a chamada.',
      cover: { scenario: 'sala', time: 'dia', x: 70, tint: ['#6a4fae', 0.3], portraits: [['sonia', 'desconfiado', 44, false]] } },
    { id: 'corredor-23h', number: 5, title: 'Corredor às 23h', tagline: 'Quem apagou a luz?', cast: ['jorge', 'matheus', 'bia'],
      description: 'Quatro alunos ficam presos na escola à noite. Seu Jorge sempre disse que o armário 13 não era de ninguém.',
      cover: { scenario: 'corredor', time: 'dia', x: 540, tint: ['#1c2a5e', 0.66], portraits: [['jorge', 'desconfiado', 44, false]] } },
    { id: 'quadrilha', number: 6, title: 'Quadrilha', tagline: 'Olha a chuva! É mentira!', cast: ['cida', 'bia', 'matheus'],
      description: 'Festa junina, correio elegante trocado e um casamento na roça que ficou sério demais.',
      cover: { scenario: 'fachada', time: 'tarde', x: 430, tint: ['#e5533d', 0.2], portraits: [['cida', 'feliz', 44, false]] } },
  ].forEach((s) => E.stories.add({ ...s, available: false }));
})(window.Escolares);
