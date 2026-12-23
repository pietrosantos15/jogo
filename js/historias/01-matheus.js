/* História 1 — a do Matheus. Cada parte devolve de 1 a 3 estrelas (ou nada, se for só cena). */
const Historias = window.Historias = [];
{
  const M = Motor, { fala, espera, ate } = M;
  const nota = (erros, otimo, bom) => erros <= otimo ? 3 : erros <= bom ? 2 : 1;

  // ---------- Parte 1: peteca (joga com o Matheus) ----------
  async function pecaPeteca() {
    const X1 = () => M.W / 2 - 165, X2 = () => M.W / 2 + 165;
    const a = M.monta({
      fundo: 'fundos', atores: { matheus: { x: X1() }, julia: { x: X2(), dir: -1 } },
      meio: c => amarelinha(c, M.W / 2 - 110),
      atualiza() { a.matheus.x = X1(); a.julia.x = X2(); },
    });
    await espera(.5);
    await fala('julia', 'Ninguém vem aqui atrás no recreio. Dá pra jogar em paz.');
    await fala('matheus', 'Beleza. Peteca normal?');
    await fala('julia', 'Normal é chato. Quem rebate tem que imitar uma galinha.', 'sapeca');
    await fala('matheus', 'Júlia… Isso é a melhor ideia que alguém já teve nessa escola.', 'surpreso');
    await M.painel('Parte 1 de 4', 'Peteca da galinha', 'Você é o Matheus. Toque na tela ou aperte espaço quando o anel encostar na mão dele. Faça 10 rebatidas.', [['Começar', 1]]);

    const META = 10; let feitas = 0, quedas = 0, voo = null, travado = false, mostra = null;
    const alto = 215, mao = 262;
    const lanca = deMatheus => { voo = { deMatheus, p: 0, T: Math.max(.78, 1.3 - feitas * .05) }; travado = false; };
    const galinha = (p, txt, cor) => { p.pose = 'rebate'; p.rosto = 'rindo'; p.volta = .22; M.pop(p.x, 200, txt, cor); };
    M.cena.atualiza = dt => {
      a.matheus.x = X1(); a.julia.x = X2();
      for (const p of [a.matheus, a.julia]) if (p.volta > 0 && (p.volta -= dt) <= 0) p.pose = 'galinha';
      if (mostra && (mostra.v += dt * 420) > 385) mostra = null;
      M.placar(`Rebatidas: ${feitas} de ${META}`, feitas / META * 100);
      if (!voo) return;
      voo.p += dt / voo.T;
      if (voo.deMatheus && voo.p >= 1) { galinha(a.julia, ['PÓ PÓ!', 'COCORICÓ!', 'PÓÓÓ!'][feitas % 3], '#ffc62e'); Som.bate(); Som.co(1.3); lanca(false); }
      else if (!voo.deMatheus && (voo.p - 1) * voo.T > .17) {
        voo = null; quedas++; mostra = { v: mao }; Som.erro(); a.matheus.rosto = 'surpreso'; M.pop(a.matheus.x, 200, 'Ops!', '#ff9bb4');
        let r = 1.1; ate(d => (r -= d) <= 0).then(() => { a.matheus.rosto = 'feliz'; lanca(true); });
      }
    };
    M.cena.frente = c => {
      if (mostra) peteca(c, a.matheus.x + 62, mostra.v, 2);
      if (!voo) return;
      const p = Math.min(voo.p, 1.15), de = voo.deMatheus ? X1() + 62 : X2() - 62, para = voo.deMatheus ? X2() - 62 : X1() + 62;
      peteca(c, de + (para - de) * p, mao - Math.sin(p * Math.PI) * alto * .75, (p - .5) * 2.4 * (voo.deMatheus ? 1 : -1));
      if (!voo.deMatheus) {
        const perto = Math.abs(1 - voo.p) * voo.T < .17;
        c.lineWidth = 6; c.strokeStyle = '#fff8e6'; c.beginPath(); c.arc(X1() + 62, mao, 24, 0, 7); c.stroke();
        c.strokeStyle = travado ? '#8b7d99' : perto ? '#57d36a' : '#f2543d'; c.beginPath(); c.arc(X1() + 62, mao, 24 + Math.max(0, 1 - voo.p) * 90, 0, 7); c.stroke();
      }
    };
    M.aoAgir = () => {
      if (!voo || voo.deMatheus || travado || voo.p < .35) return;
      const falta = Math.abs(1 - voo.p) * voo.T;
      if (falta > .17) { travado = true; a.matheus.pose = 'rebate'; a.matheus.volta = .25; M.pop(a.matheus.x, 200, 'Cedo!', '#ff9bb4', 24); return; }
      feitas++; galinha(a.matheus, falta < .07 ? 'CÓÓÓ PERFEITO!' : ['CÓ!', 'CÓ CÓ!', 'BÓÓÓ!'][feitas % 3], falta < .07 ? '#8df09a' : '#fff8e6'); Som.bate(); Som.co();
      lanca(true);
    };
    a.matheus.pose = a.julia.pose = 'galinha'; lanca(true);
    await ate(() => feitas >= META);
    voo = null; M.aoAgir = null; Som.vitoria(); M.placar('');
    M.cena.atualiza = () => {};
    await espera(.7);
    await fala('matheus', 'CÓ! Dez seguidas! Eu nasci pra ser galinha!', 'rindo');
    await fala('julia', 'Mais uma! E agora batendo as asas de verdade!', 'rindo');
    return nota(quedas, 1, 4);
  }

  // ---------- Parte 2: escondidas (joga com a Laura, a Maria vai atrás) ----------
  async function pecaEspia() {
    const moitas = [110, 430, 750, 1070], FIM = 1400;
    const camera = () => Math.max(-60, Math.min(FIM + 420 - M.W, a.laura.x - M.W * .32));
    const a = M.monta({
      fundo: 'fundos', atores: { laura: { x: 118, y: 390, pose: 'agachado' }, maria: { x: 72, y: 388, pose: 'agachado' }, matheus: { x: 1560, pose: 'galinha', rosto: 'rindo' }, julia: { x: 1730, dir: -1, pose: 'galinha', rosto: 'rindo' } },
      frente: c => { for (const x of moitas) arbusto(c, x, 408, 1.08); caixotes(c); },
    });
    const caixotes = c => { for (const [x, y] of [[1356, 356], [1408, 356], [1382, 304]]) { caixa(c, '#d99a55', x, y, 52, 52, 3); c.strokeStyle = '#8a5232'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 7, y + 7); c.lineTo(x + 45, y + 45); c.stroke(); } };
    M.cena.cam = camera();
    await espera(.5);
    await fala('laura', 'Maria, você ouviu isso?', 'surpreso');
    await fala('maria', 'Tem uma galinha atrás da escola?');
    await fala('laura', 'Tem duas. E uma delas tá rindo igual ao Matheus.', 'sapeca');
    await fala('maria', 'A gente PRECISA ver isso de perto.', 'sapeca');
    await M.painel('Parte 2 de 4', 'Sem fazer barulho', 'Você é a Laura. Ande com as setas ou os botões e chegue até os caixotes. Quando os dois olharem, esteja atrás de uma moita.', [['Começar', 1]]);

    $('controles').hidden = false;
    let fase = 'brinca', resta = 3, pegas = 0, salvo = 110, volta = 0;
    const dupla = [a.matheus, a.julia], coberta = () => moitas.some(x => Math.abs(a.laura.x - x) < 58) || a.laura.x > 1350;
    M.cena.atualiza = dt => {
      const L = a.laura, m = a.maria;
      resta -= dt;
      if (resta <= 0) {
        if (fase === 'brinca') { fase = 'suspeita'; resta = 1; Som.alerta(); for (const p of dupla) { p.pose = 'parado'; p.rosto = 'surpreso'; M.pop(p.x, 215, '?', '#ffc62e', 46); } }
        else if (fase === 'suspeita') { fase = 'olha'; resta = 1.4; a.matheus.dir = a.julia.dir = -1; }
        else { fase = 'brinca'; resta = 2.6 + Math.random() * 1.2; a.matheus.dir = 1; for (const p of dupla) { p.pose = 'galinha'; p.rosto = 'rindo'; } }
      }
      const txt = { brinca: ['Estão brincando. Vai!', ''], suspeita: ['Ouviram algo! Esconde!', 'alerta'], olha: ['Estão olhando!', 'perigo'] }[fase];
      M.placar(txt[0], undefined, txt[1]);
      if (volta > 0) { volta -= dt; L.dir = -1; L.pose = 'correndo'; L.x += (salvo - L.x) * Math.min(1, dt * 7); if (volta <= 0) { L.x = salvo; L.dir = 1; L.rosto = 'feliz'; } }
      else {
        const d = (M.teclas.dir ? 1 : 0) - (M.teclas.esq ? 1 : 0);
        L.x = Math.max(80, Math.min(FIM, L.x + d * 165 * dt)); if (d) L.dir = d;
        L.pose = d ? 'andando' : 'agachado';
        for (const x of moitas) if (Math.abs(L.x - x) < 40) salvo = Math.max(salvo, x);
        if (fase === 'olha' && !coberta()) { pegas++; volta = .8; L.rosto = 'surpreso'; Som.erro(); M.pop(L.x, 215, 'Volta, volta!', '#ff9bb4', 28); }
      }
      const alvo = L.x - 46; m.pose = Math.abs(alvo - m.x) > 4 ? 'andando' : 'agachado'; m.dir = L.dir; m.x += (alvo - m.x) * Math.min(1, dt * 9);
      M.cena.cam = camera();
    };
    await ate(() => a.laura.x >= FIM - 4);
    $('controles').hidden = true; M.placar(''); M.cena.atualiza = null; Som.vitoria();
    a.laura.dir = a.maria.dir = a.matheus.dir = 1; a.laura.pose = a.maria.pose = 'agachado';
    for (const p of dupla) { p.pose = 'galinha'; p.rosto = 'rindo'; }
    M.pop(a.matheus.x, 205, 'CÓ CÓ CÓ!'); Som.co(); await espera(1); M.pop(a.julia.x, 205, 'COCORICÓ!', '#ffc62e'); Som.co(1.3); await espera(.8);
    await fala('maria', 'Eles estão… botando ovo?', 'surpreso');
    await fala('laura', 'É peteca. Eu acho. Não ri, Maria. NÃO RI.', 'nervoso');
    await fala('maria', 'Pfff… Eu preciso contar pro Pietro antes que eu exploda!', 'rindo');
    return nota(pegas, 1, 3);
  }

  // ---------- Parte 3: corrida no corredor ----------
  async function pecaCorrida() {
    let dist = 0, vy = 0, h = 0, tropecos = 0, tonto = 0, proximo = 700, obst = [], correndo = false; const rastro = [], FIM = 9500;
    const base = () => M.W * .3;
    const a = M.monta({ fundo: 'corredor', atores: { laura: { x: base(), y: 397, pose: 'parado' }, maria: { x: base() - 75, y: 392, pose: 'parado' } }, frente: c => { for (const o of obst) obstaculo(c, o.tipo, o.x, 401); } });
    await espera(.4);
    await fala('laura', 'O Pietro tá no pátio. Corre, o recreio já vai acabar!');
    await fala('maria', 'E quem deixou tanta mochila no chão do corredor?', 'nervoso');
    await M.painel('Parte 3 de 4', 'Corre, Laura!', 'Toque na tela ou aperte espaço para pular as mochilas, os livros e os baldes.', [['Começar', 1]]);
    correndo = true;
    M.aoAgir = () => { if (h <= 0 && correndo) { vy = 640; h = .01; Som.pulo(); } };
    M.cena.atualiza = dt => {
      const L = a.laura, m = a.maria;
      tonto = Math.max(0, tonto - dt);
      const vel = (330 + dist / FIM * 130) * (tonto > .7 ? .45 : 1); dist += vel * dt;
      if (h > 0) { vy -= 1750 * dt; h = Math.max(0, h + vy * dt); if (!h) vy = 0; }
      rastro.push([M.t, h]); while (rastro.length > 1 && rastro[1][0] < M.t - 75 / vel) rastro.shift();
      L.x = dist + base(); L.y = 397 - h; L.alto = h; m.x = L.x - 75; m.y = 392 - rastro[0][1]; m.alto = rastro[0][1];
      L.pose = h ? 'pulo' : 'correndo'; m.pose = rastro[0][1] ? 'pulo' : 'correndo'; L.rosto = tonto > .5 ? 'surpreso' : 'feliz'; m.rosto = 'rindo';
      M.cena.cam = dist;
      if (dist > proximo - M.W && proximo < FIM - 300) { obst.push({ x: proximo + base(), tipo: ['mochila', 'livros', 'balde'][Math.random() * 3 | 0] }); proximo += 470 + Math.random() * 380; }
      for (const o of obst) if (!o.foi && !tonto && Math.abs(o.x - L.x) < 34 && h < 34) { o.foi = true; tropecos++; tonto = 1.3; M.treme = .5; Som.erro(); M.pop(L.x, 215, ['Ai!', 'Desculpa!', 'Opa!'][tropecos % 3], '#ff9bb4'); }
      obst = obst.filter(o => o.x > dist - 80);
      M.placar('Até o pátio', dist / FIM * 100);
    };
    await ate(() => dist >= FIM && !h);
    M.aoAgir = null; M.cena.atualiza = null; M.placar(''); Som.vitoria(); a.laura.pose = a.maria.pose = 'bracos';
    M.pop(a.laura.x, 200, 'Chegamos!', '#ffc62e'); await espera(1.1);
    return nota(tropecos, 1, 4);
  }

  // ---------- Contando para o Pietro ----------
  async function cenaPietro() {
    const m = M.W / 2;
    const a = M.monta({ fundo: 'patio', atores: { pietro: { x: m + 120, dir: -1, pose: 'come' }, laura: { x: -60 }, maria: { x: -140 } } });
    M.anda(a.maria, m - 150, 300); await M.anda(a.laura, m - 40, 300);
    await fala('laura', 'PIETRO! Larga essa coxinha!', 'surpreso');
    await fala('pietro', 'Jamais. O que aconteceu?');
    const r = await M.escolha('laura', 'Como a Laura vai contar?', ['Imitando a galinha', 'Fazendo suspense', 'Falando tudo de uma vez só']);
    if (r === 0) {
      a.laura.pose = a.maria.pose = 'galinha'; Som.co(1.2); M.pop(a.laura.x, 205, 'CÓ CÓ CÓ!', '#ffc62e'); await espera(1.2);
      await fala('laura', 'Isso. Só que o Matheus. E a Júlia. Atrás da escola.', 'rindo');
      await fala('pietro', 'O Matheus… cacarejando?', 'surpreso');
    } else if (r === 1) {
      await fala('laura', 'Atrás da escola existem duas criaturas. Elas têm penas. Quer dizer, têm uma peteca.', 'sapeca');
      await fala('maria', 'E uma delas é o seu amigo Matheus.', 'sapeca');
      await fala('pietro', 'Cacarejando? O MATHEUS?', 'surpreso');
    } else {
      await fala('laura', 'OMatheuseaJúliatãojogandopetecaeimitandogalinhaatrásdaescola!', 'nervoso');
      await fala('pietro', 'Não entendi nada.');
      await fala('maria', 'Matheus. Júlia. Peteca. Galinha.');
      await fala('pietro', 'GALINHA?', 'surpreso');
    }
    a.pietro.pose = 'rindo'; a.pietro.rosto = 'rindo'; a.laura.pose = a.maria.pose = 'rindo'; a.laura.rosto = a.maria.rosto = 'rindo';
    for (let i = 0; i < 5; i++) { Som.ha(); M.pop(m - 90 + i * 60, 215 - i % 2 * 26, 'HA!', '#ffc62e'); await espera(.24); }
    await fala('pietro', 'Eu tenho que ver isso. E tenho que participar disso!', 'rindo');
    M.anda(a.laura, -80, 330); M.anda(a.maria, -150, 330); await M.anda(a.pietro, -90, 330);
  }

  // ---------- Parte 4: todo mundo rindo junto ----------
  async function pecaRisada() {
    const m = M.W / 2, vao = Math.min(118, (M.W - 110) / 4.4);
    const a = M.monta({ fundo: 'fundos', atores: { matheus: { x: m - 20, pose: 'galinha', rosto: 'rindo' }, julia: { x: m + vao + 10, dir: -1, pose: 'galinha', rosto: 'rindo' }, pietro: { x: -50 }, laura: { x: -130 }, maria: { x: -210, y: 390 } } });
    const todos = Object.values(a);
    M.pop(m, 200, 'CÓ CÓ!'); Som.co(); await espera(.9);
    M.anda(a.maria, m - vao * 2.1 - 20, 170, 'andando'); M.anda(a.laura, m - vao * 1.55 - 20, 170, 'andando'); await M.anda(a.pietro, m - vao - 20, 170, 'andando');
    await fala('pietro', 'Bom dia. É aqui a granja?', 'sapeca');
    a.matheus.dir = -1; a.matheus.pose = a.julia.pose = 'parado'; a.julia.rosto = 'surpreso';
    await fala('matheus', '…', 'surpreso');
    await fala('julia', '…', 'surpreso');
    await fala('matheus', '…Có?', 'nervoso');
    await M.painel('Parte 4 de 4', 'Ninguém segura', 'O Matheus foi o primeiro a rir. Agora toque na tela ou aperte espaço bem rápido para todo mundo rir junto!', [['Começar', 1]]);
    let riso = 8, tempo = 0;
    const ordem = [a.matheus, a.pietro, a.laura, a.maria, a.julia];
    M.aoAgir = () => { riso += 4.2; const p = todos[Math.random() * todos.length | 0]; Som.ha(); M.treme = Math.max(M.treme, .12); M.pop(p.x + Math.random() * 40 - 20, 225 - Math.random() * 40, ['HA!', 'HAHA!', 'KKKK!', 'HIHI!'][Math.random() * 4 | 0], ['#ffc62e', '#fff8e6', '#ff9bb4', '#8fe3f2'][Math.random() * 4 | 0], 24 + riso * .16); };
    M.cena.atualiza = dt => { tempo += dt; riso = Math.max(0, riso - 7 * dt); ordem.forEach((p, i) => { if (riso > i * 19) { p.pose = p.rosto = 'rindo'; } else { p.pose = 'parado'; p.rosto = 'feliz'; } }); M.placar('Risada geral', riso); };
    await ate(() => riso >= 100);
    M.aoAgir = null; M.cena.atualiza = null; M.placar(''); Som.vitoria();
    for (const p of todos) p.pose = p.rosto = 'rindo';
    await espera(1);
    await fala('matheus', 'Tá, tá… Eu tava ridículo, né?', 'rindo');
    await fala('pietro', 'Muito. Foi a coisa mais legal que eu vi hoje. Posso jogar?', 'rindo');
    await fala('julia', 'Só se imitar a galinha. Regra é regra!', 'sapeca');
    for (const p of todos) { p.pose = 'galinha'; p.rosto = 'rindo'; }
    let k = 0, chao = 0;
    M.cena.frente = c => { chao = M.t * 1.1; const x = m + Math.sin(chao) * vao * 1.6; peteca(c, x, 190 - Math.abs(Math.cos(chao)) * 70, Math.cos(chao) * 1.2); };
    for (const p of [a.maria, a.laura, a.pietro, a.matheus, a.julia]) { Som.co(.8 + k * .15); M.pop(p.x, 220, 'CÓ!', k++ % 2 ? '#fff8e6' : '#ffc62e'); await espera(.45); }
    await espera(1.4);
    return nota(tempo, 9, 16);
  }

  Historias.push({
    id: 'matheus', titulo: 'A história do Matheus', resumo: 'Matheus e Júlia inventam uma brincadeira atrás da escola. O problema é que a Laura e a Maria estão vendo tudo.',
    fim: 'No outro dia, a escola inteira queria jogar a peteca da galinha.',
    partes: [pecaPeteca, pecaEspia, pecaCorrida, cenaPietro, pecaRisada],
    capa(c) {
      Cenarios.fundos(c, { x0: 0, x1: 640, y0: 0, y1: 460 }, 1);
      boneco(c, { id: 'matheus', x: 230, y: 408, tam: 1.45, pose: 'galinha', rosto: 'rindo', t: .3 }); boneco(c, { id: 'julia', x: 450, y: 408, tam: 1.45, dir: -1, pose: 'rebate', rosto: 'rindo', t: 1 });
      peteca(c, 340, 130, .5); arbusto(c, 56, 418, 1.1);
    },
  });
}
