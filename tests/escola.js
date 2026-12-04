/* Pessoas da escola, missões de Matemática e turma da noite dentro da sala de aula. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text()); });
  const ev = (fn, arg) => page.evaluate(fn, arg);

  /** avança o diálogo; escolhe a opção cujo texto casa com `escolhas` (na ordem) ou a última. Para se abrir um desafio. */
  async function conversar(escolhas = []) {
    const falas = []; let abertura = null;
    for (let i = 0; i < 80; i++) {
      if (await page.locator('.painel.puzzle').count()) return { falas, abertura, puzzle: true };
      if (!(await page.locator('.dialogo:visible').count())) return { falas, abertura, puzzle: false };
      const ops = await page.locator('.dlg-opcao').count();
      if (ops) {
        const txt = await page.locator('.dlg-texto').innerText(); falas.push(txt); if (abertura === null) abertura = txt;
        const textos = await page.locator('.dlg-opcao').allInnerTexts();
        const alvo = escolhas.length ? textos.findIndex((t) => escolhas[0].test(t)) : -1;
        if (escolhas.length && alvo >= 0) escolhas.shift();
        await page.locator('.dlg-opcao').nth(alvo >= 0 ? alvo : ops - 1).click();
      } else { falas.push(await page.locator('.dlg-texto').innerText()); await page.keyboard.press('Enter'); }
      await page.waitForTimeout(90);
    }
    throw new Error('dialogue did not finish');
  }
  async function resolverCalculo({ errarPrimeiro = false } = {}) {
    const titulo = await page.locator('.painel.puzzle h2').innerText();
    const r = await ev((t) => { const id = Object.keys(AM.Data.puzzles).find((k) => AM.Data.puzzles[k].titulo === t); const n = AM.Adaptive.nivel(AM.Data.puzzles[id].area); return { id, v: AM.Data.puzzles[id].variantes[n] || AM.Data.puzzles[id].variantes[1] }; }, titulo);
    const campos = page.locator('.calc-campo');
    assert.equal(await campos.count(), r.v.perguntas.length, `${r.id}: one field per question`);
    if (errarPrimeiro) {
      const comum = r.v.perguntas[0].erros && r.v.perguntas[0].erros[0];
      assert.ok(comum, `${r.id}: first question lacks a common-error message`);
      await campos.nth(0).fill(String(comum.valor).replace('.', ','));
      for (let i = 1; i < r.v.perguntas.length; i++) await campos.nth(i).fill(String(r.v.perguntas[i].resposta).replace('.', ','));
      await page.getByRole('button', { name: 'Verificar' }).click();
      assert.equal(await page.locator('.calc-fb').nth(0).innerText(), comum.msg, 'specific educational feedback shown');
      assert.equal(await page.locator('.calc-campo.certo').count(), r.v.perguntas.length - 1, 'correct answers stay locked');
    }
    for (let i = 0; i < r.v.perguntas.length; i++) { if (await campos.nth(i).evaluate((e) => e.readOnly)) continue; await campos.nth(i).fill(String(r.v.perguntas[i].resposta).replace('.', ',')); }
    await page.getByRole('button', { name: 'Verificar' }).click();
    await page.getByRole('button', { name: 'Continuar' }).click();
    return r.id;
  }
  const irPessoa = (id) => ev((i) => { const p = AM.World.pessoasLocal().find((q) => q.id === i); AM.World.teletransportar(p.x, p.y + 14); AM.World.atualizar(0.016); return AM.World.alvo() && AM.World.alvo().id; }, id);
  const irObjeto = (id) => ev((i) => {
    const D = AM.World.salaAtual() ? AM.Data.salas[AM.World.salaAtual()] : AM.Data.corredor, o = D.interativos.find((q) => q.id === i);
    AM.World.teletransportar(o.rect.x + o.rect.w / 2, o.rect.y + o.rect.h + 3); AM.World.atualizar(0.016); return AM.World.alvo() && AM.World.alvo().id;
  }, id);
  const entrarSala = (porta) => ev((p) => { if (AM.World.salaAtual()) AM.World.sairSala(); const [x, y] = AM.Data.corredor.pontos[p]; AM.World.teletransportar(x, y); AM.World.atualizar(0.016); AM.World.interagir(); }, porta);
  const interagir = () => ev(() => AM.World.interagir());
  const falarCom = async (id, escolhas) => { assert.equal(await irPessoa(id), id, `${id} is interactable`); await interagir(); return conversar(escolhas); };
  const mexerObjeto = async (id, escolhas) => { assert.equal(await irObjeto(id), id, `${id} is interactable`); await interagir(); return conversar(escolhas); };
  const passo = (m, p) => ev(([a, b]) => AM.Quests.passoEstado(a, b), [m, p]);

  try {
    await page.goto(process.env.CORREDOR_BASE_URL || 'http://127.0.0.1:8766');
    await page.waitForFunction(() => window.AM && AM.World && AM.Data.pessoas);
    await ev(() => {
      const d = AM.GameState.dados; d.flags.intro_vista = true; d.tempoJogo = 0;
      AM.World.entrar(d.pos); AM.Router.iniciarJogo();
      const q = AM.Quests.def('escola_luz');
      d.missoes.escola_luz = { estado: 'concluida', passos: Object.fromEntries(q.passos.map((p) => [p.id, true])) };
      d.melhorias.escola_energia = true;
      AM.World.entrarCorredor();
    });

    /* ───── dados: elenco único, posições livres, diálogos completos ───── */
    const est = await ev(() => {
      const P = AM.Data.pessoas, ids = Object.keys(P), out = { total: ids.length, semDialogo: [], repetidos: [], bloqueados: [], nosQuebrados: [], porLocal: {} };
      const vistos = {};
      ids.forEach((id) => {
        const A = AM.Data.personagens[id], L = P[id].local, D = L === 'corredor' ? AM.Data.corredor : AM.Data.salas[L];
        out.porLocal[L] = (out.porLocal[L] || 0) + 1;
        const k = JSON.stringify([A.pal, A.estilo]); if (vistos[k] || vistos['n' + A.nome]) out.repetidos.push(id); vistos[k] = vistos['n' + A.nome] = id;
        const lista = AM.Data.dialogos[id]; if (!lista || !lista.length) out.semDialogo.push(id);
        const livre = (x, y) => { for (let ty = Math.floor((y - 4) / 16); ty <= Math.floor((y - 0.001) / 16); ty++) for (let tx = Math.floor((x - 4.5) / 16); tx <= Math.floor((x + 4.5 - 0.001) / 16); tx++) if (!D.piso[ty] || D.piso[ty][tx] !== '.') return false; return true; };
        [[P[id].x, P[id].y]].concat((P[id].ronda || []).map((r) => [r.x, r.y])).forEach(([x, y]) => { if (!livre(x, y)) out.bloqueados.push(id + '@' + x + ',' + y); });
      });
      Object.keys(AM.Data.dialogos).forEach((k) => (AM.Data.dialogos[k] || []).forEach((e) => {
        const ini = [].concat(e.inicio);
        ini.forEach((n) => { if (!e.nos[n]) out.nosQuebrados.push(k + ':' + e.id + ':inicio:' + n); });
        Object.keys(e.nos).forEach((n) => {
          const no = e.nos[n];
          if (no.quem && !AM.Data.personagens[no.quem]) out.nosQuebrados.push(k + ':' + n + ':quem=' + no.quem);
          [no.prox, no.ok, no.cancelar].concat((no.opcoes || []).map((o) => o.prox)).forEach((t) => { if (t && !e.nos[t]) out.nosQuebrados.push(k + ':' + e.id + ':' + n + '->' + t); });
          if (no.puzzle && !no.puzzle.startsWith('auto:') && !AM.Data.puzzles[no.puzzle]) out.nosQuebrados.push(k + ':puzzle ' + no.puzzle);
        });
      }));
      return out;
    });
    assert.ok(est.total >= 16, 'at least 16 people');
    assert.deepEqual(est.semDialogo, [], 'every person has dialogue');
    assert.deepEqual(est.repetidos, [], 'no repeated name or look');
    assert.deepEqual(est.bloqueados, [], 'people stand on free floor');
    assert.deepEqual(est.nosQuebrados, [], 'no broken dialogue links');
    for (const l of ['corredor', 'sala_aula', 'laboratorio', 'refeitorio']) assert.ok(est.porLocal[l] >= 4, `${l} has at least 4 people`);

    /* ───── dia e noite: turma da noite dentro da sala de aula ───── */
    const quem = async (fase) => {
      await ev((t) => { AM.GameState.dados.tempoJogo = t; }, fase === 'noite' ? 240 : 0);
      await entrarSala('porta1');
      await ev(() => { for (let i = 0; i < 6; i++) AM.World.atualizar(0.5); });
      return (await ev(() => AM.World.pessoasLocal())).filter((p) => p.visivel).map((p) => p.id).sort();
    };
    const dia = await quem('dia'), noite = await quem('noite');
    assert.ok(dia.includes('bia') && dia.includes('caue') && dia.includes('tadeu') && !dia.includes('osvaldo'), 'day class: ' + dia);
    assert.ok(noite.includes('osvaldo') && noite.includes('ivone') && noite.includes('tadeu') && !noite.includes('bia'), 'night class: ' + noite);
    await ev(() => { AM.GameState.dados.tempoJogo = 0; for (let i = 0; i < 6; i++) AM.World.atualizar(0.5); });

    // lousa: desafios da turma da noite agora ficam dentro da sala, não na porta da escola
    assert.equal(await irObjeto('lousa_turma'), 'lousa_turma');
    await interagir();
    await page.keyboard.press('Enter'); await page.locator('.dlg-opcao').first().waitFor({ timeout: 4000 });
    assert.ok((await page.locator('.dlg-opcao').allInnerTexts()).some((t) => /Matemática/.test(t)), 'blackboard offers the night class challenges');
    const lousa = await conversar([/Matemática/]);
    assert.equal(lousa.puzzle, true, 'maths challenge opened from the blackboard');
    await page.getByRole('button', { name: 'Sair' }).click(); await conversar();
    const fonte = require('node:fs').readFileSync(__dirname + '/../js/world/mundo.js', 'utf8');
    assert.ok(!fonte.includes('Ver turma da noite'), 'the outside panel no longer has the night class button');

    /* ───── conversa com várias pessoas (todas abrem, nenhuma repete a fala sempre) ───── */
    await ev(() => AM.World.sairSala());
    const nair = await falarCom('nair', [/Onde ficam/]);
    assert.ok(nair.falas.join(' ').includes('laboratório'), 'Nair gives directions');
    const aberturas = new Set();
    for (let i = 0; i < 12; i++) { aberturas.add((await falarCom('nair', [/Até mais/])).abertura); }
    assert.ok(aberturas.size >= 2, 'greetings vary between visits');

    /* ───── missão de Matemática do Professor Tadeu ───── */
    await entrarSala('porta1');
    await falarCom('tadeu', [/Aceito/]);
    assert.equal(await passo('mat_escola', 'contar_mesas'), 'ativo');
    for (const n of [1, 2, 3]) await mexerObjeto('mesa_aula_' + n);
    assert.equal(await passo('mat_escola', 'contar_mesas'), 'feito', 'examining the 3 tables completes the step');
    let r = await falarCom('tadeu'); assert.equal(r.puzzle, true);
    assert.equal(await resolverCalculo({ errarPrimeiro: true }), 'carteiras'); await conversar();
    assert.equal(await passo('mat_escola', 'organizar_carteiras'), 'feito');
    await mexerObjeto('escaninhos_aula');
    assert.equal(await passo('mat_escola', 'ver_cadernos'), 'feito');
    r = await falarCom('tadeu'); assert.equal(r.puzzle, true);
    assert.equal(await resolverCalculo(), 'cadernos'); await conversar();
    assert.equal(await passo('mat_escola', 'distribuir_cadernos'), 'feito');

    await ev(() => AM.World.sairSala()); await entrarSala('porta4');
    await mexerObjeto('balcao_refeitorio');
    assert.equal(await passo('mat_escola', 'ler_cardapio'), 'feito');
    r = await falarCom('caique'); assert.equal(r.puzzle, true);
    assert.equal(await resolverCalculo(), 'conta_refeitorio'); await conversar();
    assert.equal(await passo('mat_escola', 'conferir_conta'), 'feito');

    await ev(() => AM.World.sairSala()); await entrarSala('porta2');
    await mexerObjeto('balcao_lab');
    assert.equal(await passo('mat_escola', 'ler_estoque'), 'feito');
    r = await falarCom('vera'); assert.equal(r.puzzle, true);
    assert.equal(await resolverCalculo(), 'materiais_lab'); await conversar();
    assert.equal(await passo('mat_escola', 'calcular_materiais'), 'feito');

    await ev(() => AM.World.sairSala()); await entrarSala('porta1');
    await falarCom('tadeu');
    assert.equal(await ev(() => AM.Quests.concluida('mat_escola')), true, 'maths mission completed');
    assert.ok(await ev(() => AM.GameState.dados.pontos) >= 60, 'reward points granted');

    /* ───── missão opcional: vale-lanche do Davi (pista com Theo, objeto no refeitório) ───── */
    await ev(() => AM.World.sairSala());
    await falarCom('davi', [/Eu ajudo/]);
    assert.equal(await passo('vale_do_davi', 'achar_vale'), 'ativo');
    await entrarSala('porta4');
    const theo = await falarCom('theo'); assert.ok(theo.falas.join(' ').includes('mesa da frente'), 'Theo gives the clue');
    await mexerObjeto('mesa_vale');
    assert.equal(await passo('vale_do_davi', 'devolver_davi'), 'ativo');
    await ev(() => AM.World.sairSala());
    await falarCom('davi');
    assert.equal(await ev(() => AM.Quests.concluida('vale_do_davi')), true, 'voucher mission completed');

    /* ───── save/continue dentro da sala com NPCs ───── */
    await entrarSala('porta2');
    const salvo = await ev(() => { AM.SaveSystem.salvar('t'); const r = AM.SaveSystem.carregar(true); AM.GameState.carregar(r.dados); AM.World.entrar(r.dados.pos); return { sala: AM.World.salaAtual(), n: AM.World.pessoasLocal().length }; });
    assert.equal(salvo.sala, 'laboratorio'); assert.ok(salvo.n >= 4, 'people are rebuilt after loading');
    await ev(() => AM.World.sairSala()); await ev(() => AM.World.sairCorredor());
    assert.equal(await ev(() => AM.World.pessoasLocal().length), 0, 'no school people in the village');

    assert.deepEqual(errors, [], 'browser errors: ' + errors.join('; '));
    console.log('School people, maths missions, night class inside the classroom, side quest and save inside rooms passed.');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
