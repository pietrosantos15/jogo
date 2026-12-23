/** Ficha da história 1. As cenas ficam em roteiro-parte1.js e roteiro-parte2.js. */
(function (E) {
  'use strict';
  const K = E.kit;
  E.stories.add({
    id: 'segredo-atras-da-escola',
    number: 1,
    available: true,
    title: 'O Segredo Atrás da Escola',
    tagline: 'Mistério, amizade e duas coxinhas',
    duration: 'Cerca de 20 minutos',
    description: 'Matheus anda distraído, grudado no celular e com desculpas cada vez piores. Pietro, seu melhor amigo, quer saber o que ele esconde antes da final do interclasse.',
    cast: ['matheus', 'pietro', 'bia', 'caio', 'julia'],
    cover: { scenario: 'fundos', time: 'tarde', x: 40, portraits: [['matheus', 'nervoso', 8, false], ['pietro', 'desconfiado', 76, true]] },
    vars: { amizade: 0, desconfianca: 0 },
    clues: {
      suco: { title: 'Suco de morango', text: 'Matheus odeia morango. Mesmo assim, comprou um suco e duas coxinhas.' },
      ingressos: { title: 'Dois ingressos', text: 'Alguém arrancou dois ingressos do Cine Sexta. Matheus disse que ia sozinho.' },
      segundoB: { title: 'Papo na escada', text: 'Matheus foi visto cochichando com alguém do 2º B. A samambaia atrapalhou.' },
      bilhete: { title: 'Bilhete no armário 14', text: '“Mesmo lugar. Depois do último sinal. Traz a coxinha. E disfarça melhor.”' },
      gato: { title: 'O gato misterioso', text: 'Seu Jorge viu Matheus sair pela quadra “para alimentar um gato”.' },
      mensagem: { title: 'O Dentista', text: '“Amanhã, 17h20. Mesmo lugar. E ninguém pode saber.” Nenhum dentista fala assim.' },
    },
    start: 'chegada',
    scenes: E.roteiros.segredo,
    endings: [
      { id: 'surpresa', title: 'A Pior Cara de Surpresa', text: 'Pietro fingiu que não sabia de nada. Ninguém acreditou, mas todo mundo aplaudiu.' },
      { id: 'socio', title: 'Sócio da Própria Festa', text: 'Coxinha garantida, desculpas profissionais e um cargo na diretoria. Pietro negociou bem.' },
      { id: 'abraco', title: 'Um Dia Adiantado', text: 'O melhor presente chegou antes do bolo: descobrir que o amigo nunca tinha ido embora.' },
    ],
  });
})(window.Escolares);
