/* ALÉM DOS MUROS — arte das 4 salas da escola (pixel art gerada por código, mesma linguagem de js/gfx/corredor.js).
   Mesma perspectiva 3/4 e mesma escala do corredor: parede do fundo de 48 px com rodapé e faixa, teto escuro com luminárias,
   piso de ladrilho de 16 px, contorno #1d1726, tapete na saída. Só a ESTRUTURA: parede, piso, janelas, luz e a porta de volta
   e a mobília básica de cada ambiente. Cada objeto é desenhado DENTRO da própria área de colisão (células de `objetos` em
   js/data/salas.js); só objetos encostados na parede do fundo avançam sobre a parede, então o jogador nunca fica atrás deles.
   As primitivas (R, mix, sombra, luz, tapete) repetem as de corredor.js, que as mantém em escopo privado. */
(function () {
  'use strict';
  const AM = window.AM, U = AM.util;
  const OUT = '#1d1726';
  const cache = {};

  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function mix(h, a) { h = h.replace('#', ''); const n = parseInt(h, 16), f = (v) => Math.max(0, Math.min(255, Math.round(a >= 0 ? v + (255 - v) * a : v * (1 + a)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  function sombra(g, x, y, w, h, a) { g.fillStyle = `rgba(20,12,30,${a || 0.28})`; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); }
  function luz(g, x, y, r, cor, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, cor); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  function tapete(g, x, y, cor) { R(g, OUT, x - 17, y - 1, 34, 14); R(g, cor, x - 16, y, 32, 12); R(g, mix(cor, 0.25), x - 16, y, 32, 1); R(g, '#f6f1e6', x - 5, y + 3, 10, 2); R(g, '#f6f1e6', x - 3, y + 5, 6, 2); R(g, '#f6f1e6', x - 1, y + 7, 2, 2); }

  function piso(g, D, rnd) {
    const t = D.tema, W = D.larg, H = D.alt;
    for (let y = 48; y < H - 8; y += 16) for (let x = 8; x < W - 8; x += 16) {
      const c = ((x / 16 + y / 16) | 0) % 2 ? t.piso[0] : t.piso[1];
      R(g, c, x, y, 16, 16);
      if (t.tipo === 'tabua') {                                  // madeira: tábuas de 8 px deslocadas a cada linha
        R(g, mix(c, -0.16), x, y + 7, 16, 1); R(g, mix(c, 0.1), x, y + 8, 16, 1); R(g, mix(c, -0.16), x, y + 15, 16, 1);
        R(g, mix(c, -0.2), x + (((y / 16) | 0) % 2 ? 4 : 11), y, 1, 7); R(g, mix(c, -0.2), x + (((y / 16) | 0) % 2 ? 11 : 4), y + 8, 1, 7);
      } else {                                                   // ladrilho: mesmo traço do corredor
        R(g, mix(c, 0.12), x, y, 16, 1); R(g, mix(c, -0.14), x, y + 15, 16, 1); R(g, mix(c, -0.14), x + 15, y, 1, 16);
      }
      if (rnd() < 0.25) R(g, mix(c, 0.06), x + 2 + rnd() * 4, y + 2 + rnd() * 4, 3, 2);
    }
  }


  /* ───── mobília: cada função recebe a área do objeto em px (x, y, w, h) ───── */
  function cadeira(g, x, y, lado) {
    R(g, OUT, x, y + 8, 12, 16); R(g, '#c58a4a', x + 1, y + 9, 10, 14); R(g, mix('#c58a4a', 0.25), x + 1, y + 9, 10, 1);
    R(g, '#a56d36', lado < 0 ? x + 1 : x + 8, y + 9, 3, 14);
  }
  function mesaBase(g, x, y, w, topo, frente) {
    sombra(g, x + 2, y + 26, w - 2, 7, 0.3);
    R(g, OUT, x - 1, y + 3, w + 2, 27); R(g, topo, x, y + 4, w, 18); R(g, mix(topo, 0.22), x, y + 4, w, 1); R(g, mix(topo, -0.1), x + 1, y + 12, w - 2, 1);
    R(g, frente, x, y + 22, w, 6); R(g, mix(frente, -0.3), x, y + 27, w, 1);
    R(g, mix(frente, -0.4), x + 1, y + 28, 3, 3); R(g, mix(frente, -0.4), x + w - 4, y + 28, 3, 3);
  }
  function mesaAula(g, x, y, w) { cadeira(g, x + 1, y, -1); cadeira(g, x + w - 13, y, 1); mesaBase(g, x + 14, y, w - 28, '#8a4f2f', '#6a3a22'); }
  function mesaRef(g, x, y, w) { mesaBase(g, x, y, w, '#e08a3c', '#b8672a'); [10, 40, 68].forEach((dx) => { R(g, '#f3ead0', x + dx, y + 8, 12, 5); R(g, '#d8caa0', x + dx, y + 12, 12, 1); R(g, '#d9a050', x + dx + 3, y + 7, 6, 3); }); }
  function mesaPeq(g, x, y, w) { mesaBase(g, x, y, w, '#cfd3da', '#8a8f9c'); R(g, '#3b3944', x + 6, y + 8, 12, 8); R(g, '#7fd6e8', x + 7, y + 9, 10, 5); }
  function bancada(g, x, y, w) {
    mesaBase(g, x, y, w, '#3a3a46', '#23232b');
    R(g, OUT, x + 8, y + 6, 14, 10); R(g, '#7fd6e8', x + 9, y + 7, 12, 7); R(g, '#d6f6fa', x + 9, y + 7, 12, 1);       // tela
    R(g, '#8a8f9c', x + 36, y + 10, 4, 5); R(g, '#c9ced6', x + 35, y + 7, 6, 3);                                       // microscópio
    [[56, '#d94b4b'], [64, '#4cc3b0'], [72, '#e8c24a']].forEach(([dx, c]) => { R(g, OUT, x + dx, y + 8, 6, 8); R(g, c, x + dx + 1, y + 10, 4, 5); R(g, '#e8f4f8', x + dx + 1, y + 8, 4, 2); });
  }
  function escaninhos(g, x, y, w) {
    const cores = ['#e8703a', '#cfd8e0', '#a8a8a8', '#9acd3a', '#4a86d8', '#e8c24a'];
    for (let i = 0; i < w / 32; i++) {
      const cx = x + i * 32;
      R(g, OUT, cx + 1, y - 11, 30, 27); R(g, '#e8c860', cx + 2, y - 10, 28, 25); R(g, mix('#e8c860', 0.25), cx + 2, y - 10, 28, 1);
      R(g, '#5b3f1e', cx + 5, y - 6, 22, 17); R(g, '#3d2a14', cx + 5, y - 6, 22, 3); R(g, cores[i % cores.length], cx + 13, y + 4, 6, 5); R(g, mix(cores[i % cores.length], 0.3), cx + 13, y + 4, 6, 1);
    }
  }
  function aquario(g, x, y, w) {
    R(g, OUT, x - 1, y - 25, w + 2, 42); R(g, '#4a4650', x, y - 24, w, 40);
    R(g, '#6fc4e0', x + 3, y - 21, w - 6, 24); R(g, '#a8e4f4', x + 3, y - 21, w - 6, 4); R(g, '#4aa0c4', x + 3, y - 3, w - 6, 5);
    R(g, '#e8d8a0', x + 3, y + 1, w - 6, 2);
    [[14, -12, '#f59a3a'], [48, -8, '#e24a8a'], [72, -14, '#9a6bd6']].forEach(([dx, dy, c]) => { R(g, c, x + dx, y + dy, 7, 3); R(g, c, x + dx + (dx === 48 ? 7 : -2), y + dy, 2, 3); });
    R(g, '#3b3944', x + 2, y + 4, w - 4, 11); R(g, mix('#3b3944', 0.2), x + 2, y + 4, w - 4, 1);
  }
  function balcaoLab(g, x, y, w) {
    R(g, OUT, x - 1, y - 3, w + 2, 20); R(g, '#8a8f9c', x, y - 2, w, 7); R(g, '#b8bdc8', x, y - 2, w, 1); R(g, '#3b3944', x, y + 5, w, 11);
    for (let cx = x + 32; cx < x + w; cx += 32) R(g, '#25242d', cx, y + 5, 1, 11);
    for (let cx = x + 28; cx < x + w; cx += 32) R(g, '#e9d38a', cx, y + 9, 2, 3);
    R(g, OUT, x + 14, y - 8, 28, 8); R(g, '#c9ced6', x + 15, y - 7, 26, 6); R(g, '#8a909a', x + 20, y - 4, 16, 2); R(g, '#8a909a', x + 27, y - 12, 3, 5);          // pia
    [[64, '#b46ad6'], [72, '#4cc3b0'], [80, '#e8c24a']].forEach(([dx, c]) => { R(g, OUT, x + dx, y - 14, 7, 12); R(g, c, x + dx + 1, y - 9, 5, 6); R(g, '#e8f4f8', x + dx + 2, y - 13, 3, 4); });
    R(g, OUT, x + 112, y - 18, 22, 16); R(g, '#7fd6e8', x + 113, y - 17, 20, 11); R(g, '#d6f6fa', x + 113, y - 17, 20, 1); R(g, '#8a909a', x + 120, y - 6, 6, 4);   // monitor
    R(g, OUT, x + 160, y - 16, 22, 14); R(g, '#7fd6e8', x + 161, y - 15, 20, 9); R(g, '#8a909a', x + 168, y - 6, 6, 4);
  }
  function balcaoRef(g, x, y, w) {
    R(g, OUT, x - 1, y - 11, w + 2, 28); R(g, '#8a8e98', x, y - 10, w, 5); R(g, '#dfe3e8', x, y - 5, w, 7); R(g, '#f6f8fa', x, y - 5, w, 1); R(g, '#b8bcc4', x, y + 2, w, 14); R(g, '#8a8e98', x, y + 13, w, 3);
    [[12, '#58b858'], [48, '#e6c24a'], [84, '#e87aa0']].forEach(([dx, c]) => { R(g, OUT, x + dx, y - 9, 30, 8); R(g, c, x + dx + 1, y - 8, 28, 5); R(g, mix(c, 0.3), x + dx + 1, y - 8, 28, 1); });
    [140, 164, 188, 212].forEach((dx) => { R(g, '#f3ead0', x + dx, y - 5, 18, 5); R(g, '#d8caa0', x + dx, y - 1, 18, 1); R(g, '#d9a050', x + dx + 5, y - 9, 8, 4); R(g, '#6a8a3a', x + dx + 5, y - 6, 8, 1); });
  }
  function pia(g, x, y) {
    R(g, OUT, x + 3, y - 30, 26, 20); R(g, '#cfe8f0', x + 4, y - 29, 24, 18); R(g, '#ffffff', x + 6, y - 27, 3, 8); R(g, '#8a909a', x + 4, y - 11, 24, 1);          // espelho
    R(g, OUT, x + 1, y - 8, 30, 22); R(g, '#e8eef2', x + 2, y - 7, 28, 10); R(g, '#b8c8d0', x + 6, y - 5, 20, 6); R(g, '#8a909a', x + 14, y - 12, 4, 6); R(g, '#d4dde2', x + 10, y + 3, 12, 11);
  }
  function cabines(g, x, y, w) {
    for (let i = 0; i < w / 32; i++) {
      const sx = x + i * 32;
      R(g, OUT, sx, y - 26, 32, 58); R(g, '#8db3b2', sx + 1, y - 25, 30, 56); R(g, mix('#8db3b2', 0.25), sx + 1, y - 25, 30, 2);
      R(g, '#6f9695', sx + 4, y - 14, 24, 44); R(g, mix('#6f9695', 0.2), sx + 4, y - 14, 24, 1); R(g, '#e9d38a', sx + 22, y + 8, 3, 3); R(g, '#3b4d52', sx + 1, y + 28, 30, 3);
    }
  }
  function tapeteChao(g, x, y, w, h) {
    g.fillStyle = '#3f6a22'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill();
    g.fillStyle = '#5d8f2f'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2 - 3, h / 2 - 3, 0, 0, 7); g.fill();
    g.fillStyle = '#6fa23a'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2 - 12, h / 2 - 12, 0, 0, 7); g.fill();
  }
  function azulejoChao(g, x, y, w, h) {
    for (let j = 0; j < h; j += 16) for (let i = 0; i < w; i += 16) { const c = ((i + j) / 16) % 2 ? '#7cc4cc' : '#dff3f4'; R(g, c, x + i, y + j, 16, 16); R(g, mix(c, -0.12), x + i, y + j + 15, 16, 1); R(g, mix(c, -0.12), x + i + 15, y + j, 1, 16); }
  }
  const OBJ = { mesaAula, mesaRef, mesaPeq, bancada, escaninhos, aquario, balcaoLab, balcaoRef, pia, cabines };
  const CHAO = { tapete: tapeteChao, azulejo: azulejoChao };
  const desenhar = (tabela) => (g, b) => { const f = tabela[b.t]; if (f) f(g, b.c * 16, b.l * 16, b.w * 16, b.h * 16); };

  function parede(g, D) {
    const t = D.tema, W = D.larg, H = D.alt;
    R(g, t.parede, 0, 0, W, 48); for (let x = 0; x < W; x += 16) R(g, mix(t.parede, -0.08), x, 0, 1, 40);
    if (t.azulejo) { for (let x = 0; x < W; x += 8) R(g, mix(t.parede, -0.1), x, 8, 1, 25); for (let y = 15; y < 33; y += 8) R(g, mix(t.parede, -0.1), 0, y, W, 1); }
    R(g, t.rodape, 0, 36, W, 12); R(g, mix(t.rodape, 0.2), 0, 36, W, 1); R(g, mix(t.rodape, -0.3), 0, 47, W, 1);
    for (let x = 0; x < W; x += 24) R(g, mix(t.rodape, -0.12), x, 38, 1, 9);
    R(g, t.faixa, 0, 33, W, 3);
    R(g, 'rgba(0,0,0,0.3)', 0, 48, W, 3); R(g, 'rgba(0,0,0,0.14)', 0, 51, W, 3);
    R(g, t.parede, 0, 0, 8, H); R(g, t.parede, W - 8, 0, 8, H); R(g, mix(t.parede, -0.3), 0, H - 8, W, 8);
    R(g, 'rgba(0,0,0,0.25)', 8, 48, 3, H - 56); R(g, 'rgba(0,0,0,0.2)', W - 11, 48, 3, H - 56); R(g, 'rgba(0,0,0,0.18)', 8, H - 11, W - 16, 3);
    R(g, OUT, 7, 0, 1, H); R(g, OUT, W - 8, 0, 1, H); R(g, OUT, 7, H - 9, W - 14, 1);
  }

  function teto(g, D) {
    const W = D.larg;
    R(g, '#2b2338', 0, 0, W, 7); R(g, '#4a3f5c', 0, 6, W, 1);
    R(g, 'rgba(0,0,0,0.24)', 0, 7, W, 3); R(g, 'rgba(0,0,0,0.1)', 0, 10, W, 2);
    R(g, OUT, 7, 0, 1, 7); R(g, OUT, W - 8, 0, 1, 7);
    D.lampadas.forEach((x) => { R(g, OUT, x - 12, 0, 24, 6); R(g, '#8a7a52', x - 11, 0, 22, 4); R(g, '#fff1bd', x - 10, 0, 20, 3); R(g, '#fffbe0', x - 10, 0, 20, 1); R(g, '#c9b987', x - 11, 4, 22, 1); });
  }

  function janela(g, x, y, moldura) {
    R(g, OUT, x - 1, y - 1, 30, 24); R(g, moldura, x, y, 28, 22);
    R(g, '#9fd2e8', x + 2, y + 2, 11, 15); R(g, '#9fd2e8', x + 15, y + 2, 11, 15);
    R(g, '#d6f0fa', x + 2, y + 2, 11, 5); R(g, '#d6f0fa', x + 15, y + 2, 11, 5); R(g, '#6fb0cf', x + 2, y + 12, 11, 5); R(g, '#6fb0cf', x + 15, y + 12, 11, 5);
    R(g, '#ffffff', x + 4, y + 4, 2, 5); R(g, '#ffffff', x + 17, y + 4, 2, 5);
    R(g, mix(moldura, 0.2), x - 2, y + 18, 32, 3); R(g, mix(moldura, -0.3), x - 2, y + 20, 32, 1);
  }

  function quadroNegro(g, q) {
    R(g, OUT, q.x - 1, q.y - 1, q.w + 2, q.h + 2); R(g, '#8a6a3a', q.x, q.y, q.w, q.h); R(g, mix('#8a6a3a', 0.22), q.x, q.y, q.w, 1);
    R(g, '#2f5a46', q.x + 2, q.y + 2, q.w - 4, q.h - 5); R(g, '#3d7059', q.x + 2, q.y + 2, q.w - 4, 1); R(g, '#244838', q.x + 2, q.y + q.h - 4, q.w - 4, 1);
    R(g, '#c9a46a', q.x + 2, q.y + q.h - 3, q.w - 4, 1);                                  // régua de giz
  }

  /* porta de volta: vão na parede da frente (luz quente do corredor), batente de madeira e tapete no piso */
  function saida(g, D) {
    const [cx, sy] = D.pontos.saida, H = D.alt, t = D.tema;
    R(g, OUT, cx - 15, H - 12, 30, 12); R(g, '#8a6a3a', cx - 14, H - 11, 28, 11); R(g, '#f1e2b0', cx - 11, H - 9, 22, 9); R(g, '#fff6d0', cx - 11, H - 9, 22, 2);
    tapete(g, cx, sy - 6, t.rodape);
  }

  function vinheta(g, D) {
    const W = D.larg, H = D.alt;
    const lado = (x0, x1, a0, a1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, `rgba(10,8,24,${a0})`); gr.addColorStop(1, `rgba(10,8,24,${a1})`); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), H); };
    lado(0, 70, 0.34, 0); lado(W, W - 70, 0.34, 0);
    const b = g.createLinearGradient(0, H - 40, 0, H); b.addColorStop(0, 'rgba(10,8,24,0)'); b.addColorStop(1, 'rgba(10,8,24,0.3)'); g.fillStyle = b; g.fillRect(0, H - 40, W, 40);
  }

  function raios(g, D, a) {
    g.save(); g.globalCompositeOperation = 'lighter';
    D.janelas.forEach((x) => {
      const gr = g.createLinearGradient(0, 48, 0, 150); gr.addColorStop(0, `rgba(255,236,170,${a})`); gr.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x + 2, 48); g.lineTo(x + 26, 48); g.lineTo(x + 58, 150); g.lineTo(x + 30, 150); g.closePath(); g.fill();
    });
    g.restore();
  }

  function gerar(id) {
    const D = AM.Data.salas[id], c = document.createElement('canvas');
    c.width = D.larg; c.height = D.alt;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const rnd = U.rng(20261201 + id.length * 97);
    piso(g, D, rnd);
    D.chao.forEach((b) => desenhar(CHAO)(g, b));
    parede(g, D);
    D.janelas.forEach((x) => janela(g, x, 9, '#8a6a3a'));
    if (D.quadro) quadroNegro(g, D.quadro);
    D.objetos.slice().sort((a, b) => a.l - b.l).forEach((b) => desenhar(OBJ)(g, b));
    teto(g, D);
    saida(g, D);
    D.lampadas.forEach((x) => { luz(g, x, 12, 34, 'rgba(255,235,170,0.8)', 0.26); luz(g, x, 100, 66, 'rgba(255,215,140,0.55)', 0.16); });
    raios(g, D, 0.15);
    vinheta(g, D);
    return c;
  }

  AM.SalasGfx = {
    imagem(id) { return cache[id] || (cache[id] = gerar(id)); },
    /** poeira nos raios das janelas (coordenadas locais da sala; o chamador já aplicou o deslocamento) */
    animar(ctx, id, t, reduz) {
      const D = AM.Data.salas[id];
      if (reduz || !D.janelas.length) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 24; i++) {
        const bx = D.janelas[i % D.janelas.length] + 14, p = ((t * (3 + (i % 5)) + i * 37) % 100) / 100, x = bx + p * 34 + Math.sin(t + i) * 4, y = 50 + p * 96;
        ctx.globalAlpha = 0.35 * Math.sin(p * Math.PI); ctx.fillStyle = '#fff3c4'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      ctx.restore();
    },
  };
})();
