# ESCOLARES

Jogo narrativo 2D em pixel art sobre o cotidiano de uma escola brasileira. Roda direto no navegador, sem instalação.

**Para jogar:** baixe a pasta e abra o `index.html` com dois cliques.

| Ação | Teclado | Mouse / toque |
| --- | --- | --- |
| Avançar o diálogo | Espaço ou Enter | clicar na tela |
| Andar | ← → ou A D | clicar no destino |
| Interagir | Espaço, Enter ou E | botão amarelo |
| Escolher resposta | 1, 2, 3 ou ↑ ↓ + Enter | clicar na opção |
| Pausar | Esc | botão Menu |

O progresso é salvo sozinho no navegador.

## Histórias

1. **O Segredo Atrás da Escola**: completa, 4 capítulos, 3 finais.
2. Mais cinco histórias em breve (capas e descrições provisórias).

## Organização

```
index.html              carrega tudo, na ordem
css/                    base (layout, HUD), dialogue, screens, fonts
js/core/                registros, configurações e salvamento
js/art/                 motor de pixel art, logo e capas
js/characters/          elenco, expressões e desenho dos personagens
js/scenarios/           um arquivo por cenário + kit de peças
js/audio/               motor de som, trilhas e efeitos
js/animation/           palco Phaser, atores, efeitos e transições
js/dialogue/            texto progressivo, caixa de fala, escolhas, celular
js/story/               linguagem dos roteiros, comandos, exploração, execução
js/stories/             os roteiros
js/ui/                  menu, seleção, configurações, pausa, final, entrada
tools/                  validador de roteiros
```

O Phaser 3 cuida do palco (cenários, atores, câmera e partículas). Texto e menus são HTML/CSS, para ficarem nítidos em qualquer tela. Imagens e sons são gerados por código: não há arquivos de mídia. Os scripts são clássicos (sem módulos ES nem build) porque módulos não funcionam ao abrir o arquivo direto do disco.

## Como adicionar uma história

1. Crie `js/stories/02-nome/index.js`:

```js
(function (E) {
  const { fala, narra, cenario, entra, escolha, op, vaiPara, final } = E.script;

  E.stories.add({
    id: 'minha-historia', number: 2, available: true,
    title: 'Minha História', tagline: 'Uma linha', duration: '10 minutos',
    description: 'Resumo que aparece na seleção.',
    cast: ['bia', 'caio'],
    cover: { scenario: 'patio', time: 'dia', x: 190, portraits: [['bia', 'feliz', 42, false]] },
    vars: {}, clues: {},
    start: 'inicio',
    scenes: {
      inicio: [
        cenario('patio', { time: 'dia', music: 'intervalo', actors: { bia: { x: 200, face: 'feliz' } } }),
        entra('caio', { x: 300, from: 'direita', flip: true }),
        fala('bia', 'surpreso', 'Caio! {400}Você *viu* isso?'),
        escolha('E agora?', [
          op('Contar tudo', [vaiPara('fim')]),
          op('Fingir demência', [fala('caio', 'nervoso', 'Vi o quê?'), vaiPara('fim')]),
        ]),
      ],
      fim: [narra('E foi assim.'), final('unico')],
    },
    endings: [{ id: 'unico', title: 'Fim', text: 'Epílogo.' }],
  });
})(window.Escolares);
```

2. Inclua o arquivo no `index.html`, junto das outras histórias, e remova a versão provisória de `js/stories/em-breve.js`.
3. Rode `node tools/validar-historias.js` (precisa do Node só para isso) para achar nomes errados e cenas soltas.

No texto: `*destaque*`, `~tremido~` e `{400}` para uma pausa de 400 ms. Todos os comandos estão em `js/story/script.js`.

**Personagem novo:** um bloco em `js/characters/cast.js`, combinando cabelo, roupa e cores. Expressões, poses, retrato e caminhada saem prontos.
**Cenário novo:** um arquivo em `js/scenarios/` (use os atuais como modelo) e uma linha no `index.html`.

## Créditos

[Phaser 3](https://phaser.io) (MIT) e as fontes Jersey 15 e VT323 (SIL OFL). Licenças em `vendor/`.
