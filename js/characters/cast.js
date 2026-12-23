/**
 * Elenco do jogo. Para criar um personagem novo, adicione outro bloco aqui.
 *   hair.style  : cacheado | liso | franja | longo | ondulado | coques | bone | coque | calvo | touca
 *   outfit.type : moletom | jaqueta | cardigan | blazer | uniforme | avental
 *   voice       : tom do "blip" da fala (Hz)
 */
(function (E) {
  'use strict';
  const cast = [
    {
      id: 'matheus', name: 'Matheus', color: '#e5533d', voice: 210,
      bio: 'Gente boa, distraído e péssimo mentiroso.',
      skin: 'bege', eyes: '#5a3620', beard: '#2a2028', hair: { style: 'franja', color: '#2b2228' },
      outfit: { type: 'jaqueta', color: '#34323e', trim: '#4a4856', shirt: '#1f1d28', chain: '#dfe5ee', pants: '#55535f' },
    },
    {
      id: 'pietro', name: 'Pietro', color: '#2f8f9d', voice: 175,
      bio: 'Observador, curioso e dono de zero senso de timing.',
      skin: 'clara', eyes: '#3f7a4a', hair: { style: 'liso', color: '#2c2a3e' }, glasses: '#26223a',
      outfit: { type: 'jaqueta', color: '#2a8a96', trim: '#ffc53d', pants: '#4a4f63' },
    },
    {
      id: 'julia', name: 'Julia', color: '#d99a1c', voice: 330,
      bio: 'Capitã do 2º B. Ganha no futsal e na resposta.',
      skin: 'bege', eyes: '#3a2420', lips: '#b8324a', earring: '#dfe5ee',
      hair: { style: 'longo', color: '#241f2e' },
      outfit: { type: 'cardigan', color: '#f2b632', trim: '#7a4fc0', pants: '#41548c' },
    },
    {
      id: 'bia', name: 'Bia', color: '#d6508c', voice: 370,
      bio: 'Se aconteceu na escola, ela já sabe. Se não aconteceu, também.',
      skin: 'escura', eyes: '#3a2018', lips: '#c24a68', earring: '#ffd23f',
      hair: { style: 'coques', color: '#33222c', clip: '#ff6fa5' },
      outfit: { type: 'uniforme', color: '#fbf4e4', short: true, trim: '#ffc53d', pants: '#7a4fa8' },
    },
    {
      id: 'caio', name: 'Caio', color: '#4f9a3c', voice: 150,
      bio: 'Goleiro, comediante e fome em forma de gente.',
      skin: 'clara', eyes: '#3a6fb0', freckles: true, blush: true,
      hair: { style: 'bone', color: '#d9953f', cap: '#4f9a3c' },
      outfit: { type: 'uniforme', color: '#fbf4e4', short: true, trim: '#ffc53d', pants: '#59657d', wide: 1.12 },
    },
    {
      id: 'sonia', name: 'Prof.ª Sônia', color: '#7457b8', voice: 260,
      bio: 'Matemática. Enxerga celular através de parede.',
      skin: 'media', eyes: '#4a3a5a', old: true, lips: '#a8354a', glasses: '#8a2f4a', earring: '#7fe0d0',
      hair: { style: 'coque', color: '#8d8799' },
      outfit: { type: 'blazer', color: '#6a4fae', pants: '#33304a', shoes: '#33304a' },
    },
    {
      id: 'jorge', name: 'Seu Jorge', color: '#3b6fb5', voice: 115,
      bio: 'Inspetor há 22 anos. Já viu de tudo. Tudo mesmo.',
      skin: 'morena', eyes: '#3a2a20', old: true,
      hair: { style: 'calvo', color: '#a7a5ae' },
      outfit: { type: 'uniforme', color: '#6c9bd0', short: true, trim: '#2f4f86', badge: true, pants: '#2e3754', shoes: '#33304a', wide: 1.14 },
    },
    {
      id: 'cida', name: 'Dona Cida', color: '#c9603c', voice: 285,
      bio: 'Rainha da cantina. A coxinha dela já evitou brigas.',
      skin: 'escura', eyes: '#3a2018', old: true, blush: true, earring: '#ffd23f',
      hair: { style: 'touca', color: '#4a3a40', cap: '#fbf7ec', capBand: '#e5533d' },
      outfit: { type: 'avental', color: '#e5704d', short: true, trim: '#fff3dc', pants: '#5a4a6a', wide: 1.12 },
    },
  ];
  cast.forEach((c) => E.characters.add(c));
})(window.Escolares);
