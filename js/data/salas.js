/* ALÉM DOS MUROS — dados das 4 salas interiores da escola (ligadas às portas do corredor).
   São INTERIORES da vila, como o corredor: ficam fora de `AM.Data.campanha`. O contrato é o mesmo de AM.Data.corredor
   (js/data/corredor.js), então colisão (js/world/mundo.js), arte (js/gfx/salas.js) e mapa (js/ui/telas.js) leem a mesma planta:
     · piso    — grade de células de 16 px ('#' bloqueia, '.' livre);
     · pontos  — coordenadas em px locais (onde o jogador "fica em pé"); `saida` é o tapete da porta;
     · entrada — onde o jogador nasce ao entrar (a 30 px da saída; o limiar de interação é 23 px).
   Perspectiva herdada do corredor: 3 linhas de parede no fundo (48 px), 1 linha de parede na frente, 1 coluna de cada lado.
   A porta da sala fica na parede da frente (a mesma por onde o jogador "subiu" vindo do corredor), com o tapete diante dela.
   Mobília: `objetos` (colidem) e `chao` (só desenho, sem colisão) são listas { t: tipo, c, l, w, h } em CÉLULAS. O construtor abaixo
   marca '#' em `piso` para a área de cada objeto, e js/gfx/salas.js desenha o tipo dentro dessa mesma área — arte e colisão
   nunca se separam. Objetos altos ficam encostados na parede do fundo, para o jogador nunca ficar "atrás" deles. */
(function () {
  'use strict';
  const AM = window.AM;
  const T = 16;

  function planta(cols, lin) {
    const P = '#'.repeat(cols), LIVRE = '#' + '.'.repeat(cols - 2) + '#';
    const piso = [P, P, P];                                    // linhas 0–2: parede do fundo
    for (let y = 3; y < lin - 1; y++) piso.push(LIVRE);        // linhas 3…lin-2: piso
    piso.push(P);                                              // última linha: parede da frente
    return piso;
  }

  function sala(o) {
    const larg = o.cols * T, alt = o.lin * T, cx = Math.round(o.cols / 2) * T, sy = (o.lin - 2) * T + 2;
    const piso = planta(o.cols, o.lin).map((l) => l.split(''));
    (o.objetos || []).forEach((b) => { for (let y = b.l; y < b.l + b.h; y++) for (let x = b.c; x < b.c + b.w; x++) piso[y][x] = '#'; });
    return {
      id: o.id, nome: o.nome, curto: o.curto, porta: o.porta,
      larg, alt, T, piso: piso.map((l) => l.join('')), objetos: o.objetos || [], chao: o.chao || [],
      pontos: { saida: [cx, sy] }, rotulos: { saida: 'Sair' },
      entrada: { x: cx, y: sy - 30, dir: 'up' },
      janelas: o.janelas, lampadas: o.lampadas, quadro: o.quadro || null, tema: o.tema,
    };
  }

  AM.Data.salas = {
    sala_aula: sala({
      id: 'sala_aula', nome: 'Escola · Sala de aula', curto: 'Sala de aula', porta: 'porta1', cols: 24, lin: 14,
      janelas: [40, 316], lampadas: [64, 192, 320], quadro: { x: 144, y: 9, w: 96, h: 24 },
      tema: { parede: '#ecd98e', rodape: '#4fae95', faixa: '#d9a441', piso: ['#d9a84e', '#e3b65c'], tipo: 'tabua', azulejo: false },
      chao: [{ t: 'tapete', c: 2, l: 6, w: 6, h: 6 }],
      objetos: [
        { t: 'escaninhos', c: 1, l: 3, w: 8, h: 1 },
        { t: 'mesaAula', c: 9, l: 6, w: 6, h: 2 }, { t: 'mesaAula', c: 16, l: 6, w: 6, h: 2 }, { t: 'mesaAula', c: 15, l: 10, w: 6, h: 2 },
      ],
    }),
    laboratorio: sala({
      id: 'laboratorio', nome: 'Escola · Laboratório de química', curto: 'Laboratório', porta: 'porta2', cols: 24, lin: 14,
      janelas: [148, 244, 316], lampadas: [64, 192, 320],
      tema: { parede: '#c4e6cc', rodape: '#3f8a6a', faixa: '#e8e2c8', piso: ['#9fa2ac', '#adb0ba'], tipo: 'ladrilho', azulejo: true },
      chao: [{ t: 'azulejo', c: 1, l: 3, w: 6, h: 7 }],
      objetos: [
        { t: 'aquario', c: 1, l: 3, w: 6, h: 1 }, { t: 'balcaoLab', c: 8, l: 3, w: 15, h: 1 }, { t: 'mesaPeq', c: 3, l: 6, w: 3, h: 2 },
        { t: 'bancada', c: 9, l: 6, w: 6, h: 2 }, { t: 'bancada', c: 16, l: 6, w: 6, h: 2 }, { t: 'bancada', c: 15, l: 10, w: 6, h: 2 },
      ],
    }),
    refeitorio: sala({
      id: 'refeitorio', nome: 'Escola · Refeitório', curto: 'Refeitório', porta: 'porta4', cols: 26, lin: 14,
      janelas: [38, 194, 350], lampadas: [64, 208, 352],
      tema: { parede: '#f0d9b0', rodape: '#2f8a7a', faixa: '#f0d48a', piso: ['#7fcfa8', '#8fd9b4'], tipo: 'ladrilho', azulejo: false },
      objetos: [
        { t: 'balcaoRef', c: 3, l: 3, w: 15, h: 1 },
        { t: 'mesaRef', c: 3, l: 6, w: 6, h: 2 }, { t: 'mesaRef', c: 10, l: 6, w: 6, h: 2 }, { t: 'mesaRef', c: 17, l: 6, w: 6, h: 2 },
        { t: 'mesaRef', c: 3, l: 10, w: 6, h: 2 }, { t: 'mesaRef', c: 17, l: 10, w: 6, h: 2 },
      ],
    }),
    banheiro: sala({
      id: 'banheiro', nome: 'Escola · Banheiro', curto: 'Banheiro', porta: 'porta6', cols: 16, lin: 10,
      janelas: [114], lampadas: [64, 192],
      tema: { parede: '#9cbdbb', rodape: '#4a6f7a', faixa: '#dfe8e8', piso: ['#a9c9c0', '#b6d3cb'], tipo: 'ladrilho', azulejo: true },
      objetos: [{ t: 'pia', c: 2, l: 3, w: 2, h: 1 }, { t: 'pia', c: 5, l: 3, w: 2, h: 1 }, { t: 'cabines', c: 9, l: 3, w: 6, h: 2 }],
    }),
  };
})();
