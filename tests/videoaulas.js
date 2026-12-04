const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.goto(process.env.CORREDOR_BASE_URL || 'http://127.0.0.1:8766');
    await page.waitForFunction(() => window.AM && AM.Videoaulas);
    await page.evaluate(() => { const d = AM.GameState.dados; d.flags.intro_vista = true; AM.World.entrar(d.pos); AM.Router.iniciarJogo(); window.__abertas = []; window.open = (u) => { window.__abertas.push(u); return {}; }; AM.Puzzles.abrir('carteiras'); });
    const video = page.getByRole('button', { name: 'Videoaula' });
    assert.equal(await video.isHidden(), true, 'hidden before 3 hints');
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /^Dica/ }).click();
    assert.equal(await video.isHidden(), true, 'still hidden after 2 hints');
    await page.getByRole('button', { name: /^Dica|Sem mais dicas/ }).click();
    assert.equal(await video.isVisible(), true, 'visible after the 3rd hint');
    await video.click();
    const abertas = await page.evaluate(() => window.__abertas);
    assert.equal(abertas.length, 1);
    assert.match(abertas[0], /^https:\/\/www\.youtube\.com\/results\?search_query=videoaula/);
    assert.ok(decodeURIComponent(abertas[0]).includes('divisão'), 'search uses the topic on screen: ' + abertas[0]);
    assert.ok(decodeURIComponent(abertas[0]).includes('Matemática'), 'search uses the subject');
    assert.deepEqual(errors, []);
    console.log('Videoaula button: hidden until the 3rd hint, opens a YouTube search for the topic on screen.');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
