/**
 * Linguagem dos roteiros. Cada função devolve um comando (dado puro), e uma
 * cena é só uma lista deles. Quem executa é commands.js.
 */
(function (E) {
  'use strict';
  const cmd = (type) => (props) => ({ type, ...props });

  E.script = {
    /* --- texto --- */
    fala: (who, face, text, extra) => ({ type: 'say', who, face, text, ...extra }),
    pensa: (who, face, text) => ({ type: 'say', who, face, text, kind: 'pensamento' }),
    narra: (text) => ({ type: 'say', text, kind: 'narracao' }),
    celular: (title, messages, status) => ({ type: 'phone', title, messages, status }),
    fechaCelular: () => ({ type: 'phoneClose' }),
    capitulo: (kicker, title, sub) => ({ type: 'chapter', kicker, title, sub }),

    /* --- palco --- */
    cenario: (id, props) => ({ type: 'scenario', id, ...props }),
    entra: (who, props) => ({ type: 'show', who, ...props }),
    sai: (who, to) => ({ type: 'hide', who, to }),
    anda: (who, x, props) => ({ type: 'move', who, x, ...props }),
    ajusta: (who, props) => ({ type: 'set', who, ...props }),
    reage: (who, kind) => ({ type: 'emote', who, kind }),
    camera: cmd('camera'),
    ilustracao: (id) => ({ type: 'cg', id }),
    objeto: (key, props) => ({ type: 'prop', key, ...props }),
    bolaCai: (x, dir) => ({ type: 'ballDrop', x, dir }),
    coracoes: (x, y, n) => ({ type: 'hearts', x, y, n }),

    /* --- ritmo --- */
    pausa: (ms) => ({ type: 'wait', ms }),
    treme: (power, ms) => ({ type: 'shake', power, ms }),
    clarao: (color) => ({ type: 'flash', color }),
    cinema: (on) => ({ type: 'bars', on }),
    esconde: () => ({ type: 'hideBox' }),
    escurece: (kind) => ({ type: 'cover', kind }),

    /* --- som --- */
    musica: (id) => ({ type: 'music', id }),
    som: (id, vol) => ({ type: 'sfx', id, vol }),

    /* --- lógica --- */
    escolha: (prompt, options) => ({ type: 'choice', prompt, options }),
    op: (label, then, when) => ({ label, then, when }),
    soma: (key, n = 1) => ({ type: 'add', key, n }),
    define: (key, value = true) => ({ type: 'var', key, value }),
    se: (test, then, otherwise = []) => ({ type: 'if', test, then, otherwise }),
    pista: (id) => ({ type: 'clue', id }),
    vaiPara: (scene) => ({ type: 'goto', scene }),
    explorar: cmd('explore'),
    final: (id) => ({ type: 'ending', id }),
  };
})(window.Escolares);
