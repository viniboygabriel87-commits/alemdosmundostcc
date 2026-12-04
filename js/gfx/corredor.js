/* ALÉM DOS MUROS — cenário do corredor da escola (800 × 176 px, pixel art gerada por código).
   Segue a mesma linguagem de js/gfx/interiores.js: contorno #1d1726, parede com rodapé e faixa dourada, janelas de
   28 px, sombras elípticas, luz aditiva e vinheta. As primitivas abaixo (R, mix, sombra, caixa, luz, planta, papel,
   tapeteSaida, mesa) são cópias fiéis das de interiores.js, que mantém as suas em escopo privado; manter as duas
   versões iguais preserva o traço. O que é próprio do corredor:
     · teto visível (faixa escura no alto com luminárias) e pilastras que dividem a parede em baias — dão a leitura
       de profundidade dentro da mesma perspectiva 3/4 das outras regiões;
     · portas fechadas ao longo da parede do fundo (posições em AM.Data.corredor.portas);
     · luz quente das luminárias e raios das janelas sobre um piso frio, com as pontas do corredor escurecidas.
   Colisão e arte vêm do mesmo `piso` (js/data/corredor.js). */
(function () {
  'use strict';
  const AM = window.AM, U = AM.util, D = AM.Data.corredor;
  const W = D.larg, H = D.alt;
  const OUT = '#1d1726';
  let cache = null;

  /* ───── paleta: cores do prédio da escola na vila (telhado azul, parede creme) + piso frio ───── */
  const TEMA = {
    parede: '#d8c8a2', rodape: '#4a5f86', faixa: '#d9a441', moldura: '#8a6a3a',
    teto: '#2b2338', madeira: '#b07a46', piso1: '#8f8fa3', piso2: '#9c9cb0',
  };

  /* ───── primitivas (iguais às de interiores.js) ───── */
  function mk() { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function mix(h, a) { h = h.replace('#', ''); const n = parseInt(h, 16), f = (v) => Math.max(0, Math.min(255, Math.round(a >= 0 ? v + (255 - v) * a : v * (1 + a)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  function sombra(g, x, y, w, h, a) { g.fillStyle = `rgba(20,12,30,${a || 0.28})`; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); }
  function caixa(g, x, y, w, h, cor, borda) { R(g, borda || OUT, x - 1, y - 1, w + 2, h + 2); R(g, cor, x, y, w, h); R(g, mix(cor, 0.22), x, y, w, 1); R(g, mix(cor, -0.25), x, y + h - 1, w, 1); }
  function luz(g, x, y, r, cor, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, cor); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  function mesa(g, x, y, w, h, cor) {
    sombra(g, x, y + h - 2, w + 4, 8, 0.28);
    caixa(g, x, y, w, h, cor || '#b07a46'); R(g, mix(cor || '#b07a46', 0.3), x + 1, y + 1, w - 2, 1);
    R(g, OUT, x + 1, y + h, 2, 6); R(g, OUT, x + w - 3, y + h, 2, 6); R(g, '#7a5330', x + 1, y + h, 1, 5); R(g, '#7a5330', x + w - 3, y + h, 1, 5);
  }
  function papel(g, x, y) { R(g, '#f3ead0', x, y, 8, 6); R(g, '#d8caa0', x, y + 5, 8, 1); R(g, '#8a7a5a', x + 1, y + 1, 5, 1); R(g, '#8a7a5a', x + 1, y + 3, 4, 1); }
  function planta(g, x, y, s) {
    s = s || 1; sombra(g, x - 7, y - 2, 16, 6, 0.3);
    R(g, OUT, x - 6, y - 8, 13, 10); R(g, '#b5683a', x - 5, y - 7, 11, 8); R(g, '#d98a55', x - 5, y - 7, 11, 2); R(g, '#8a4a28', x - 5, y - 1, 11, 1);
    const folhas = [[-4, -16], [0, -22], [4, -17], [-2, -13], [3, -12]];
    folhas.forEach(([dx, dy], i) => { R(g, OUT, x + dx - 2, y + dy * s - 1, 6, 12); R(g, i % 2 ? '#3f9a4d' : '#2f7f3d', x + dx - 1, y + dy * s, 4, 10); R(g, '#78cf6a', x + dx, y + dy * s, 1, 6); });
  }
  function tapeteSaida(g, x, y, cor) { R(g, OUT, x - 17, y - 1, 34, 14); R(g, cor, x - 16, y, 32, 12); R(g, mix(cor, 0.25), x - 16, y, 32, 1); R(g, '#f6f1e6', x - 5, y + 3, 10, 2); R(g, '#f6f1e6', x - 3, y + 5, 6, 2); R(g, '#f6f1e6', x - 1, y + 7, 2, 2); }

  /* ───── piso: ladrilho de 16 px em xadrez, como pisoLadrilho de interiores.js, estendido ao comprimento todo ───── */
  function pisoLadrilho(g, rnd) {
    for (let y = 48; y < H - 8; y += 16) for (let x = 8; x < W - 8; x += 16) {
      const c = ((x / 16 + y / 16) | 0) % 2 ? TEMA.piso1 : TEMA.piso2;
      R(g, c, x, y, 16, 16); R(g, mix(c, 0.12), x, y, 16, 1); R(g, mix(c, -0.14), x, y + 15, 16, 1); R(g, mix(c, -0.14), x + 15, y, 1, 16);
      if (rnd() < 0.25) R(g, mix(c, 0.06), x + 2 + rnd() * 4, y + 2 + rnd() * 4, 3, 2);
    }
  }

  /* ───── parede do fundo: mesmas camadas de paredeTopo (plano, rodapé, faixa, laterais, base) ───── */
  function parede(g) {
    const t = TEMA;
    R(g, t.parede, 0, 0, W, 48); for (let x = 0; x < W; x += 16) R(g, mix(t.parede, -0.08), x, 0, 1, 40);
    R(g, t.rodape, 0, 36, W, 12); R(g, mix(t.rodape, 0.2), 0, 36, W, 1); R(g, mix(t.rodape, -0.3), 0, 47, W, 1);
    for (let x = 0; x < W; x += 24) R(g, mix(t.rodape, -0.12), x, 38, 1, 9);
    R(g, t.faixa, 0, 33, W, 3);
    R(g, 'rgba(0,0,0,0.3)', 0, 48, W, 3); R(g, 'rgba(0,0,0,0.14)', 0, 51, W, 3);
    // paredes laterais e base
    R(g, t.parede, 0, 0, 8, H); R(g, t.parede, W - 8, 0, 8, H); R(g, mix(t.parede, -0.3), 0, H - 8, W, 8);
    R(g, 'rgba(0,0,0,0.25)', 8, 48, 3, H - 56); R(g, 'rgba(0,0,0,0.2)', W - 11, 48, 3, H - 56); R(g, 'rgba(0,0,0,0.18)', 8, H - 11, W - 16, 3);
    R(g, OUT, 7, 0, 1, H); R(g, OUT, W - 8, 0, 1, H); R(g, OUT, 7, H - 9, W - 14, 1);
  }

  /* ───── teto: faixa escura no alto, cornija clara e sombra projetada na parede; luminárias embutidas ───── */
  function teto(g) {
    R(g, TEMA.teto, 0, 0, W, 7); R(g, '#4a3f5c', 0, 6, W, 1);
    R(g, 'rgba(0,0,0,0.24)', 0, 7, W, 3); R(g, 'rgba(0,0,0,0.1)', 0, 10, W, 2);
    D.pilastras.forEach((x) => { R(g, '#1f1a2b', x - 6, 0, 12, 7); R(g, '#4a3f5c', x - 6, 6, 12, 1); });  // vigas sobre as pilastras
    R(g, OUT, 7, 0, 1, 7); R(g, OUT, W - 8, 0, 1, 7);
  }
  function lampada(g, x) {
    R(g, OUT, x - 12, 0, 24, 6); R(g, '#8a7a52', x - 11, 0, 22, 4); R(g, '#fff1bd', x - 10, 0, 20, 3); R(g, '#fffbe0', x - 10, 0, 20, 1); R(g, '#c9b987', x - 11, 4, 22, 1);
  }

  /* ───── pilastras: dividem a parede em baias; o plinto avança sobre o piso e projeta sombra (profundidade) ───── */
  function pilastra(g, x) {
    const t = TEMA;
    R(g, mix(t.parede, -0.1), x - 4, 7, 8, 33);
    R(g, mix(t.parede, 0.18), x - 4, 7, 1, 33); R(g, mix(t.parede, -0.32), x + 3, 7, 1, 33);
    R(g, mix(t.parede, -0.2), x - 5, 7, 10, 3); R(g, mix(t.parede, 0.2), x - 5, 7, 10, 1);            // capitel
    R(g, mix(t.rodape, -0.1), x - 5, 36, 10, 12); R(g, mix(t.rodape, 0.25), x - 5, 36, 10, 1); R(g, mix(t.rodape, -0.35), x + 4, 36, 1, 12); // plinto
    sombra(g, x - 8, 46, 16, 7, 0.32);
  }
  function extintor(g, x) {
    R(g, OUT, x - 3, 23, 6, 15); R(g, '#d94b4b', x - 2, 25, 4, 12); R(g, '#f08a80', x - 2, 25, 1, 12); R(g, '#f3ead0', x - 1, 29, 2, 3);
    R(g, OUT, x - 1, 21, 3, 3); R(g, '#8a7a52', x - 1, 22, 2, 1);
  }

  /* ───── janela (a das regiões, 28 px de largura, mais baixa para caber sob o teto) ───── */
  function janela(g, x, y) {
    R(g, OUT, x - 1, y - 1, 30, 24); R(g, TEMA.moldura, x, y, 28, 22);
    R(g, '#9fd2e8', x + 2, y + 2, 11, 15); R(g, '#9fd2e8', x + 15, y + 2, 11, 15);
    R(g, '#d6f0fa', x + 2, y + 2, 11, 5); R(g, '#d6f0fa', x + 15, y + 2, 11, 5); R(g, '#6fb0cf', x + 2, y + 12, 11, 5); R(g, '#6fb0cf', x + 15, y + 12, 11, 5);
    R(g, '#ffffff', x + 4, y + 4, 2, 5); R(g, '#ffffff', x + 17, y + 4, 2, 5);
    R(g, mix(TEMA.moldura, 0.2), x - 2, y + 18, 32, 3); R(g, mix(TEMA.moldura, -0.3), x - 2, y + 20, 32, 1);
  }

  /* ───── porta fechada: batente embutido, folha de madeira com almofadas, maçaneta, chapa e plaquinha em branco ───── */
  function porta(g, cx) {
    const w = 22, x = cx - w / 2, y = 16, h = 32, M = TEMA.madeira;
    R(g, OUT, x - 3, y - 3, w + 6, h + 3); R(g, TEMA.moldura, x - 2, y - 2, w + 4, h + 2); R(g, mix(TEMA.moldura, 0.22), x - 2, y - 2, w + 4, 1);
    R(g, M, x, y, w, h); R(g, mix(M, 0.2), x, y, w, 1);
    R(g, 'rgba(0,0,0,0.3)', x, y, w, 2); R(g, 'rgba(0,0,0,0.2)', x, y + 2, 2, h - 2);                    // folha recuada: sombra do batente
    [y + 5, y + 18].forEach((py) => { R(g, mix(M, -0.3), x + 4, py, w - 8, 11); R(g, M, x + 5, py + 1, w - 10, 9); R(g, mix(M, 0.24), x + 5, py + 1, w - 10, 1); R(g, mix(M, -0.12), x + 5, py + 9, w - 10, 1); });
    R(g, OUT, x + w - 6, y + 14, 4, 5); R(g, '#e9d38a', x + w - 5, y + 14, 2, 3);                          // maçaneta
    R(g, mix(M, -0.38), x, y + h - 4, w, 4); R(g, mix(M, 0.1), x, y + h - 4, w, 1);                       // chapa de proteção
    R(g, mix(TEMA.rodape, -0.3), x - 3, 47, w + 6, 1);                                                    // soleira
    R(g, OUT, cx - 8, 6, 16, 7); R(g, '#f3ead0', cx - 7, 7, 14, 5); R(g, '#d8caa0', cx - 7, 11, 14, 1); R(g, '#8a7a5a', cx - 5, 8, 6, 1); R(g, '#8a7a5a', cx - 5, 10, 9, 1);
  }

  /* ───── quadro de avisos no centro da parede (baia 4) ───── */
  function quadroAvisos(g, q, rnd) {
    R(g, OUT, q.x - 1, q.y - 1, q.w + 2, q.h + 2); R(g, TEMA.moldura, q.x, q.y, q.w, q.h); R(g, mix(TEMA.moldura, 0.22), q.x, q.y, q.w, 1);
    R(g, '#b98a55', q.x + 2, q.y + 2, q.w - 4, q.h - 4);
    for (let i = 0; i < 70; i++) R(g, rnd() < 0.5 ? '#a37543' : '#c99a64', q.x + 3 + rnd() * (q.w - 7), q.y + 3 + rnd() * (q.h - 7), 1, 1);
    [[5, 4, 14, 10, '#f3ead0'], [23, 3, 12, 9, '#9fd2e8'], [39, 5, 15, 11, '#f3ead0'], [58, 3, 16, 12, '#f5b942'], [10, 15, 10, 4, '#ef7fae'], [30, 15, 9, 4, '#f3ead0']]
      .forEach(([dx, dy, w, h, c]) => {
        R(g, 'rgba(20,12,30,0.35)', q.x + dx + 1, q.y + dy + 1, w, h); R(g, c, q.x + dx, q.y + dy, w, h);
        R(g, '#d94b4b', q.x + dx + (w >> 1) - 1, q.y + dy, 2, 2);
        for (let l = 3; l < h - 1; l += 3) R(g, '#8a7a5a', q.x + dx + 2, q.y + dy + l, w - 5, 1);
      });
  }

  /* ───── iluminação: poças de luz no piso, brilho na parede, raios das janelas e pontas escurecidas ───── */
  function raios(g, janelas, a) {
    g.save(); g.globalCompositeOperation = 'lighter';
    janelas.forEach((x) => {
      const gr = g.createLinearGradient(0, 48, 0, 150); gr.addColorStop(0, `rgba(255,236,170,${a})`); gr.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + 2, 48); g.lineTo(x + 26, 48); g.lineTo(x + 58, 150); g.lineTo(x + 30, 150); g.closePath(); g.fill();
    });
    g.restore();
  }
  function vinheta(g) {
    const ponta = (x0, x1, a0, a1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, `rgba(10,8,24,${a0})`); gr.addColorStop(1, `rgba(10,8,24,${a1})`); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), H); };
    ponta(0, 150, 0.5, 0); ponta(W, W - 150, 0.5, 0);                 // as pontas escurecem: o corredor "continua" além da tela
    const b = g.createLinearGradient(0, H - 48, 0, H); b.addColorStop(0, 'rgba(10,8,24,0)'); b.addColorStop(1, 'rgba(10,8,24,0.32)');
    g.fillStyle = b; g.fillRect(0, H - 48, W, 48);
  }

  function gerar() {
    const [c, g] = mk(), rnd = U.rng(20261130);
    pisoLadrilho(g, rnd);
    parede(g);
    D.pilastras.forEach((x) => pilastra(g, x));
    D.janelas.forEach((x) => janela(g, x, 9));
    D.portas.forEach((p) => porta(g, p.x));
    quadroAvisos(g, D.quadro, rnd);
    [58, 217, 281, 553, 617, 734].forEach((x) => papel(g, x, 22));
    [232, 568].forEach((x) => extintor(g, x));
    teto(g); D.lampadas.forEach((x) => lampada(g, x));
    // objetos de piso (cada um ocupa as células marcadas no `piso`)
    D.bancos.forEach((x) => mesa(g, x, 50, 32, 8, TEMA.madeira));
    D.vasos.forEach(([x, y]) => planta(g, x, y));
    tapeteSaida(g, D.pontos.saida[0], D.pontos.saida[1] - 6, TEMA.rodape);
    // luz
    D.lampadas.forEach((x) => { luz(g, x, 12, 34, 'rgba(255,235,170,0.8)', 0.26); luz(g, x, 100, 66, 'rgba(255,215,140,0.55)', 0.16); });
    raios(g, D.janelas, 0.15);
    vinheta(g);
    c.complete = true; c.naturalWidth = W; c.naturalHeight = H;
    return c;
  }

  AM.CorredorGfx = {
    imagem() { return cache || (cache = gerar()); },
    /** poeira nos raios das janelas, por cima do cenário (coordenadas locais 800×176; o chamador já aplicou o deslocamento) */
    animar(ctx, t, reduz) {
      if (reduz) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) {
        const bx = D.janelas[i % D.janelas.length] + 14, p = ((t * (3 + (i % 5)) + i * 37) % 100) / 100, x = bx + p * 34 + Math.sin(t + i) * 4, y = 50 + p * 96;
        ctx.globalAlpha = 0.35 * Math.sin(p * Math.PI); ctx.fillStyle = '#fff3c4'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      ctx.restore();
    },
  };
})();
