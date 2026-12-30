# Histórias do recreio

> O repositório tem três jogos: este, na raiz, o [Farol](farol/) e o [Corre, Caramelo!](caramelo/).

Jogo 2D em pixel art, de navegador. Abra o `index.html` com dois cliques: não precisa instalar nada.

O menu leva a uma tela com várias histórias. A primeira, **A história do Matheus**, tem quatro minigames; as outras estão reservadas como "Em breve".

| Ação | Teclado | Toque |
| --- | --- | --- |
| Avançar fala, rebater, pular, rir | Espaço ou Enter | tocar na tela |
| Andar (parte 2) | ← → ou A D | botões na tela |
| Pausa | Esc | botão Pausa |

## Onde mexer

- `js/personagens.js`: elenco (cabelo, roupa, cores) e desenho dos personagens
- `js/pixel.js`: a grade de pixels e a paleta de cores do jogo
- `js/cenarios.js`: fundos da escola, corredor, pátio e objetos
- `js/historias/`: uma história por arquivo
- `js/motor.js`: diálogo, escolhas, painéis, câmera e controles
- `js/menu.js`: menu, seleção e progresso salvo
- `js/som.js`: música e efeitos

## Nova história

Crie `js/historias/02-nome.js`, inclua o arquivo no `index.html` antes de `em-breve.js` e tire um lugar reservado de lá:

```js
Historias.push({
  id: 'nome', titulo: 'Título', resumo: 'Aparece no cartão.', fim: 'Frase final.',
  capa(c) { c.translate(-60, -141); Cenarios.patio(c, { x0: 0, x1: 540, y0: 0, y1: 480 }, 1); },
  partes: [async () => {
    Motor.monta({ fundo: 'patio', atores: { pietro: { x: 300 } } });
    await Motor.fala('pietro', 'Oi!', 'rindo');
    return 3; // estrelas, de 1 a 3
  }],
});
```
