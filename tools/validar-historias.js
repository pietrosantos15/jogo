#!/usr/bin/env node
/**
 * Confere todas as histórias disponíveis sem abrir o navegador:
 * personagens, expressões, poses, cenários, músicas, sons, pistas, finais,
 * cenas inexistentes ou inalcançáveis. Uso: node tools/validar-historias.js
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const wanted = /^js\/(core\/namespace|audio\/(sfx|tracks)|art\/pixel-canvas|characters|scenarios|story\/script|stories)/;
const ctx = vm.createContext({ console, setTimeout });
ctx.window = ctx;
for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
  if (!fs.existsSync(path.join(root, src))) { console.error(`Arquivo do index.html não existe: ${src}`); process.exit(1); }
  if (wanted.test(src)) vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, { filename: src });
}
const E = ctx.Escolares, errors = [];
const KNOWN = [...fs.readFileSync(path.join(root, 'js/story/commands.js'), 'utf8').matchAll(/^ {4}async (\w+)\(/gm)].map((m) => m[1]);

for (const story of E.stories.all()) {
  const bad = (where, msg) => errors.push(`${story.id} › ${where}: ${msg}`);
  story.cast.forEach((c) => E.characters.has(c) || bad('cast', `personagem "${c}"`));
  if (!E.scenarios.has(story.cover.scenario)) bad('cover', `cenário "${story.cover.scenario}"`);
  if (!story.available) continue;
  let lines = 0;
  const reached = new Set(), queue = [story.start], endings = new Set();
  const actor = (w, a) => {
    if (a.face && !E.expressions[a.face]) bad(w, `expressão "${a.face}"`);
    if (a.pose && !E.characterArt.POSES[a.pose]) bad(w, `pose "${a.pose}"`);
  };
  const walk = (w, list) => {
    if (!Array.isArray(list)) return bad(w, 'lista de comandos ausente');
    for (const c of list) {
      if (!c || !KNOWN.includes(c.type)) { bad(w, `comando desconhecido ${JSON.stringify(c)}`); continue; }
      if (c.who && !E.characters.has(c.who)) bad(w, `personagem "${c.who}"`);
      actor(w, c);
      if (c.type === 'say') { lines++; if (!c.text) bad(w, 'fala vazia'); else if (c.text.replace(/\{\d+\}|[*~]/g, '').length > 190) bad(w, `fala longa demais: "${c.text.slice(0, 40)}…"`); }
      if (c.type === 'scenario') { if (!E.scenarios.has(c.id)) bad(w, `cenário "${c.id}"`); Object.entries(c.actors || {}).forEach(([id, a]) => { if (!E.characters.has(id)) bad(w, `personagem "${id}"`); actor(w, a); }); }
      const track = c.type === 'music' ? c.id : c.type === 'scenario' ? c.music : null;
      if (track && !E.tracks[track]) bad(w, `música "${track}"`);
      if (c.type === 'sfx' && !E.sfxRecipes[c.id]) bad(w, `som "${c.id}"`);
      if (c.type === 'cg' && c.id && !E.illustrations.has(c.id)) bad(w, `ilustração "${c.id}"`);
      if (c.type === 'clue' && !story.clues[c.id]) bad(w, `pista "${c.id}"`);
      if (c.type === 'ending') { if (!story.endings.some((e) => e.id === c.id)) bad(w, `final "${c.id}"`); endings.add(c.id); }
      if (c.type === 'goto') { if (!story.scenes[c.scene]) bad(w, `cena "${c.scene}"`); else queue.push(c.scene); }
      if (c.type === 'choice') c.options.forEach((o) => walk(`${w} › ${o.label}`, o.then));
      if (c.type === 'if') { walk(w, c.then); walk(w, c.otherwise); }
      if (c.type === 'explore') { if (!c.spots.some((s) => s.exit)) bad(w, 'explorar sem ponto de saída'); c.spots.forEach((s) => { walk(`${w} › ${s.id}`, s.run); if (s.needs) walk(`${w} › ${s.id}`, s.denied); }); }
    }
  };
  while (queue.length) { const s = queue.pop(); if (!reached.has(s)) { reached.add(s); walk(s, story.scenes[s]); } }
  Object.keys(story.scenes).forEach((s) => reached.has(s) || bad(s, 'cena inalcançável'));
  story.endings.forEach((e) => endings.has(e.id) || bad('endings', `final "${e.id}" nunca acontece`));
  console.log(`✓ ${story.title}: ${reached.size} cenas, ${lines} falas, ${endings.size} finais`);
}
if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }
