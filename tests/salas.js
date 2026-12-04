const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && /\.(js|css)(?:$|\?)/.test(r.url())) errors.push(`${r.status()} ${r.url()}`); });

  try {
    await page.goto(process.env.CORREDOR_BASE_URL || 'http://127.0.0.1:8766');
    await page.waitForFunction(() => window.AM && AM.World && AM.SalasGfx);
    await page.evaluate(() => { AM.Data.pessoas = {}; });   // estes testes medem paredes e mobília: sem pessoas no caminho
    await page.evaluate(() => {
      const d = AM.GameState.dados; d.flags.intro_vista = true;
      AM.World.entrar(d.pos); AM.Router.iniciarJogo();
      const q = AM.Quests.def('escola_luz');
      d.missoes.escola_luz = { estado: 'concluida', passos: Object.fromEntries(q.passos.map((p) => [p.id, true])) };
      d.melhorias.escola_energia = true;
      AM.World.entrarCorredor();
    });
    assert.equal(await page.evaluate(() => AM.World.corredorAtivo()), true);

    const casos = [['porta1', 'sala_aula'], ['porta2', 'laboratorio'], ['porta4', 'refeitorio'], ['porta6', 'banheiro']];
    for (const [porta, id] of casos) {
      // entrar pela porta do corredor
      const entrou = await page.evaluate((p) => {
        const D = AM.Data.corredor, [x, y] = D.pontos[p];
        AM.World.teletransportar(x, y); AM.World.atualizar(0.016);
        if (AM.World.alvo().id !== p) throw new Error('door not interactable ' + p);
        AM.World.interagir();
        return { sala: AM.World.salaAtual(), pos: AM.World.posJogador() };
      }, porta);
      assert.equal(entrou.sala, id, `${porta} did not open ${id}`);

      // dimensões e entrada livre; paredes contêm o jogador em todos os lados
      const S = await page.evaluate((i) => AM.Data.salas[i], id);
      // mobília: toda célula livre é alcançável a partir da entrada, e a saída também
      const alc = await page.evaluate((i) => {
        const D = AM.Data.salas[i], livre = (x, y) => D.piso[y] && D.piso[y][x] === '.';
        const ini = [Math.floor(D.entrada.x / 16), Math.floor(D.entrada.y / 16)], vis = new Set([ini.join()]), fila = [ini];
        while (fila.length) { const [x, y] = fila.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const k = [x + dx, y + dy]; if (livre(...k) && !vis.has(k.join())) { vis.add(k.join()); fila.push(k); } }); }
        let total = 0; D.piso.forEach((l) => { total += l.split('').filter((c) => c === '.').length; });
        return { total, alcancadas: vis.size, saida: vis.has([Math.floor(D.pontos.saida[0] / 16), Math.floor(D.pontos.saida[1] / 16)].join()) };
      }, id);
      assert.equal(alc.alcancadas, alc.total, `${id}: unreachable floor cells`);
      assert.equal(alc.saida, true, `${id}: exit unreachable`);
      assert.ok(S.objetos.length > 0, `${id} has no furniture`);
      assert.deepEqual([entrou.pos.x, entrou.pos.y], [S.entrada.x, S.entrada.y]);
      // paredes: testadas numa coluna e numa linha totalmente livres (a mobília bloqueia as demais)
      const { col, lin } = await page.evaluate((i) => {
        const D = AM.Data.salas[i], H = D.piso.length, W = D.piso[0].length;
        let col = -1, lin = -1;
        for (let c = 1; c < W - 1 && col < 0; c++) if (D.piso.slice(3, H - 1).every((l) => l[c] === '.')) col = c;
        for (let r = 3; r < H - 1 && lin < 0; r++) if (D.piso[r].slice(1, W - 1).split('').every((ch) => ch === '.')) lin = r;
        return { col, lin };
      }, id);
      assert.ok(col > 0 && lin > 0, `${id}: no free column/row to test walls`);
      const cx = col * 16 + 8, cy = lin * 16 + 8;
      for (const [tecla, eixo, min, max, ini] of [
        ['ArrowUp', 'y', 51, 56, [cx, 100]], ['ArrowLeft', 'x', 20, 22, [34, cy]],
        ['ArrowRight', 'x', S.larg - 22, S.larg - 20, [S.larg - 34, cy]], ['ArrowDown', 'y', S.alt - 20, S.alt - 15, [cx, S.alt - 50]],
      ]) {
        await page.evaluate(([x, y]) => AM.World.teletransportar(x, y), ini);
        await page.keyboard.down(tecla); await page.waitForTimeout(1300); await page.keyboard.up(tecla);
        const p = await page.evaluate(() => AM.World.posJogador());
        assert.ok(p[eixo] >= min && p[eixo] <= max, `${id}: ${tecla} ended at ${eixo}=${p[eixo]} (expected ${min}–${max})`);
      }

      // mobília: andar contra uma peça de mobília a partir do corredor livre deve parar na borda dela
      const bloq = await page.evaluate(async (i) => {
        const D = AM.Data.salas[i], o = D.objetos.find((q) => q.l >= 6) || D.objetos[0];
        return { x: (o.c + o.w / 2) * 16, yAbaixo: (o.l + o.h) * 16 + 20, yBorda: (o.l + o.h) * 16 + 4 };
      }, id);
      await page.evaluate((b) => AM.World.teletransportar(b.x, b.yAbaixo), bloq);
      await page.keyboard.down('ArrowUp'); await page.waitForTimeout(900); await page.keyboard.up('ArrowUp');
      const ym = await page.evaluate(() => AM.World.posJogador().y);
      assert.ok(ym >= bloq.yBorda - 1 && ym <= bloq.yBorda + 2, `${id}: walked into furniture, y=${ym} (expected ~${bloq.yBorda})`);

      // sair pelo tapete e voltar diante da mesma porta
      const saiu = await page.evaluate(() => {
        const s = AM.Data.salas[AM.World.salaAtual()];
        AM.World.teletransportar(s.pontos.saida[0], s.pontos.saida[1]); AM.World.atualizar(0.016);
        if (AM.World.alvo().id !== 'saida') throw new Error('room exit not interactable');
        AM.World.interagir();
        return { sala: AM.World.salaAtual(), corredor: AM.World.corredorAtivo(), pos: AM.World.posJogador() };
      });
      assert.equal(saiu.sala, null); assert.equal(saiu.corredor, true);
      const [px, py] = await page.evaluate((p) => AM.Data.corredor.pontos[p], porta);
      assert.deepEqual([saiu.pos.x, saiu.pos.y], [px, py]);
    }

    // portas sem sala continuam fechadas
    const fechada = await page.evaluate(() => { const [x, y] = AM.Data.corredor.pontos.porta3; AM.World.teletransportar(x, y); AM.World.atualizar(0.016); AM.World.interagir(); return AM.World.salaAtual(); });
    assert.equal(fechada, null, 'closed door opened a room');

    // movimento entre ambientes + save/continue dentro de uma sala + mapa
    const salvo = await page.evaluate(() => {
      const [x, y] = AM.Data.corredor.pontos.porta2; AM.World.teletransportar(x, y); AM.World.atualizar(0.016); AM.World.interagir();
      AM.World.teletransportar(120, 120);
      AM.SaveSystem.salvar('sala-test');
      const r = AM.SaveSystem.carregar(true); if (!r.ok) throw new Error(r.erro);
      AM.GameState.carregar(r.dados); AM.World.entrar(r.dados.pos);
      return { sala: AM.World.salaAtual(), pos: AM.World.posJogador(), corredor: AM.World.corredorAtivo() };
    });
    assert.equal(salvo.sala, 'laboratorio'); assert.equal(salvo.corredor, true);
    assert.deepEqual([salvo.pos.x, salvo.pos.y], [120, 120]);
    await page.evaluate(() => AM.UI.abrirMapa());
    assert.equal(await page.getByRole('img', { name: /Mapa da sala/ }).count(), 1);
    await page.keyboard.press('Escape');

    // save legado (sem `sala`) continua carregando no corredor
    const legado = await page.evaluate(() => {
      AM.World.sairSala(); AM.SaveSystem.salvar('x');
      const r = AM.SaveSystem.carregar(true); AM.GameState.carregar(r.dados); AM.World.entrar(r.dados.pos);
      return { sala: AM.World.salaAtual(), corredor: AM.World.corredorAtivo() };
    });
    assert.deepEqual(legado, { sala: null, corredor: true });

    assert.deepEqual(errors, [], `browser errors: ${errors.join('; ')}`);
    console.log('Four rooms: enter, walls on all sides, exit to the same door, closed doors, map, save/continue inside a room passed.');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
