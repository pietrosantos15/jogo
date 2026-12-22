/**
 * ESCOLARES — namespace global e registros.
 *
 * O jogo usa <script> clássicos (sem módulos ES) de propósito: assim ele abre
 * com dois cliques no index.html, sem servidor nem instalação.
 * Cada arquivo pendura sua parte em `window.Escolares`.
 */
(function () {
  'use strict';

  /** Cria um registro simples id -> definição, com erro claro se algo faltar. */
  function createRegistry(kind) {
    const items = new Map();
    return {
      add(def) {
        if (!def || !def.id) throw new Error(`[${kind}] definição sem "id"`);
        if (items.has(def.id)) throw new Error(`[${kind}] id repetido: ${def.id}`);
        items.set(def.id, def);
        return def;
      },
      get(id) {
        const def = items.get(id);
        if (!def) throw new Error(`[${kind}] não encontrado: ${id}`);
        return def;
      },
      has: (id) => items.has(id),
      all: () => [...items.values()],
    };
  }

  window.Escolares = {
    VERSION: '1.0.0',
    WIDTH: 480,
    HEIGHT: 270,
    /** Linha do chão: onde ficam os pés dos personagens. */
    FLOOR: 206,
    characters: createRegistry('personagem'),
    scenarios: createRegistry('cenário'),
    stories: createRegistry('história'),
    illustrations: createRegistry('ilustração'),
    /** Pausa simples baseada em tempo. */
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    clamp: (v, min, max) => Math.max(min, Math.min(max, v)),
  };
})();
