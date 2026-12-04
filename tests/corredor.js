const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && /\.(js|css)(?:$|\?)/.test(response.url())) errors.push(`${response.status()} ${response.url()}`);
  });

  try {
    await page.goto(process.env.CORREDOR_BASE_URL || 'http://127.0.0.1:8766');
    await page.waitForFunction(() => window.AM && AM.World && AM.CorredorGfx);
    await page.evaluate(() => {
      const d = AM.GameState.dados;
      d.flags.intro_vista = true;
      const legado = JSON.parse(JSON.stringify(d));
      delete legado.corredor;
      const checksum = (texto) => {
        let h = 0x811c9dc5;
        for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193); }
        return (h >>> 0).toString(16);
      };
      const corpo = JSON.stringify({ v: AM.Config.VERSAO_SAVE, t: Date.now(), d: legado });
      localStorage.setItem(AM.Config.CHAVE_SAVE, JSON.stringify({ s: checksum(corpo), b: corpo }));
      const legadoCarregado = AM.SaveSystem.carregar(true);
      if (!legadoCarregado.ok || legadoCarregado.dados.corredor !== null) throw new Error('an existing save without corridor data did not load');
      AM.World.entrar(d.pos);
      AM.Router.iniciarJogo();
      const quest = AM.Quests.def('escola_luz');
      d.missoes.escola_luz = { estado: 'concluida', passos: Object.fromEntries(quest.passos.map((passo) => [passo.id, true])) };
      d.melhorias.escola_energia = true;
      const escola = AM.Data.mapa.edificios.find((edificio) => edificio.id === 'escola');
      const ponto = { x: (escola.x + escola.porta + 1) * AM.Config.TILE, y: (escola.y + escola.h) * AM.Config.TILE + 3 };
      AM.World.teletransportar(ponto.x, ponto.y);
      AM.World.atualizar(0.016);
      if (AM.World.alvo().id !== 'porta_escola') throw new Error('the school entrance was not interactable');
      AM.World.interagir();
    });

    await page.getByRole('button', { name: 'Entrar no corredor' }).click();
    await page.waitForFunction(() => AM.World.corredorAtivo());
    await page.evaluate(() => AM.UI.abrirMapa());
    assert.equal(await page.getByRole('img', { name: 'Mapa do corredor da escola' }).count(), 1);
    await page.keyboard.press('Escape');
    for (const x of [40, 200, 264, 536, 600, 760]) {
      await page.evaluate((doorX) => AM.World.teletransportar(doorX, 80), x);
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(900);
      await page.keyboard.up('ArrowUp');
      const doorY = await page.evaluate(() => AM.World.posJogador().y);
      assert.ok(doorY >= 51 && doorY <= 56, `player crossed door at x=${x}: y=${doorY}`);
    }

    await page.evaluate(() => AM.World.teletransportar(368, 100));
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(900);
    await page.keyboard.up('ArrowUp');
    const banco = await page.evaluate(() => AM.World.posJogador().y);
    assert.ok(banco >= 68 && banco <= 72, `player crossed a solid bench: y=${banco}`);

    await page.evaluate(() => AM.World.teletransportar(24, 128));
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(900);
    await page.keyboard.up('ArrowDown');
    const vaso = await page.evaluate(() => AM.World.posJogador().y);
    assert.ok(vaso >= 140 && vaso <= 144, `player crossed a solid planter: y=${vaso}`);

    const saved = await page.evaluate(() => {
      AM.World.teletransportar(400, 116);
      AM.SaveSystem.salvar('corridor-test');
      const result = AM.SaveSystem.carregar(true);
      if (!result.ok) throw new Error(result.erro);
      AM.GameState.carregar(result.dados);
      AM.World.entrar(result.dados.pos);
      return { active: AM.World.corredorAtivo(), position: AM.World.posJogador(), local: result.dados.corredor };
    });
    assert.equal(saved.active, true, 'continuing a save did not restore the corridor');
    assert.equal(saved.position.x, 400);
    assert.equal(saved.position.y, 116);
    assert.ok(Number.isFinite(saved.local.retorno.x) && Number.isFinite(saved.local.retorno.y));

    await page.evaluate(() => {
      AM.World.teletransportar(400, 146);
      AM.World.atualizar(0.016);
      if (AM.World.alvo().id !== 'saida') throw new Error('the corridor exit was not interactable');
      AM.World.interagir();
    });
    const returned = await page.evaluate(() => ({ active: AM.World.corredorAtivo(), position: AM.World.posJogador() }));
    assert.equal(returned.active, false, 'the exit did not return the player to the village');
    assert.equal(returned.position.x, saved.local.retorno.x);
    assert.equal(returned.position.y, saved.local.retorno.y);
    assert.deepEqual(errors, [], `browser errors: ${errors.join('; ')}`);
    console.log('Corridor entry, six doors, wall, bench and planter collisions, map, save/continue, and exit passed.');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
