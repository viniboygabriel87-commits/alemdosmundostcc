/* ALÉM DOS MUROS — dados do corredor interno da escola (Vila Esperança).
   É um INTERIOR da vila, não um capítulo da campanha: por isso fica fora de `AM.Data.campanha`, que o jogo trata
   como regiões com missão, oficina e entrada no mapa-múndi. O contrato espelha o de campanha.js:
     · piso   — grade de células de 16 px ('#' bloqueia, '.' livre), usada pela colisão (js/world/mundo.js)
                e pela arte (js/gfx/corredor.js), então arte e colisão nunca se separam;
     · pontos — coordenadas em px locais do cenário (o ponto é onde o jogador "fica em pé");
   Proporção herdada das regiões: 3 linhas de parede no topo (48 px), 1 de parede embaixo, 1 coluna de parede de
   cada lado. Diferença deliberada: 800 × 176 px (50 × 11 células) em vez de 400 × 256, para ser um corredor longo.
   A câmera das regiões já rola quando a tela é menor que o cenário.

   Planta (eixo x em px; cada baia mede 112 px = 7 células; pilastras nas divisas, entrada ao centro):
     baia 1 (  8–120) porta A · janela      baia 5 (456–568) janela · porta E
     baia 2 (120–232) janela · porta B      baia 6 (568–680) porta F · janela
     baia 3 (232–344) porta C · janela      baia 7 (680–792) janela · porta G   (A…G = 6 portas, ver `portas`)
     baia 4 (344–456) quadro de avisos, dois bancos e a entrada (tapete), ao centro.                              */
(function () {
  'use strict';
  const AM = window.AM;
  const COLS = 50, LIN = 11, T = 16;
  const P = '#'.repeat(COLS);
  const LIVRE = '#' + '.'.repeat(COLS - 2) + '#';                      // linha de piso sem obstáculos

  /* linhas 0–2: parede do fundo · 3–9: piso (7 linhas) · 10: parede da frente */
  const piso = [
    P, P, P,
    '#' + '.'.repeat(21) + '##' + '..' + '##' + '.'.repeat(21) + '#',   // 3: bancos sob o quadro de avisos (cols 22–23 e 26–27)
    LIVRE,                                                                // 4
    LIVRE,                                                                // 5
    LIVRE,                                                                // 6
    LIVRE,                                                                // 7
    LIVRE,                                                                // 8
    '#' + '#' + '.'.repeat(46) + '#' + '#',                               // 9: vasos nos cantos (cols 1 e 48)
    P,
  ];

  /* portas (centro x em px). `sala` aponta para o id de um interior em AM.Data.salas (js/data/salas.js);
     `sala: null` mantém a porta fechada (porta3 e porta5 ficam reservadas para as próximas salas). */
  const portas = [
    { id: 'porta1', x: 40,  baia: 1, sala: 'sala_aula' },
    { id: 'porta2', x: 200, baia: 2, sala: 'laboratorio' },
    { id: 'porta3', x: 264, baia: 3, sala: null },
    { id: 'porta4', x: 536, baia: 5, sala: 'refeitorio' },
    { id: 'porta5', x: 600, baia: 6, sala: null },
    { id: 'porta6', x: 760, baia: 7, sala: 'banheiro' },
  ];

  const pontos = { saida: [400, 146] };
  const rotulos = { saida: 'Sair' };
  portas.forEach((p) => { pontos[p.id] = [p.x, 56]; rotulos[p.id] = 'Porta'; });
  const NOMES = { sala_aula: 'Sala de aula', laboratorio: 'Laboratório', refeitorio: 'Refeitório', banheiro: 'Banheiro' };
  portas.forEach((p) => { if (p.sala) rotulos[p.id] = NOMES[p.sala]; });   // y 56 = primeira linha de piso, diante da porta

  AM.Data.corredor = {
    id: 'escola_corredor', nome: 'Escola · Corredor', curto: 'Corredor',
    larg: COLS * T, alt: LIN * T, T,
    piso, pontos, rotulos, portas,
    entrada: { x: 400, y: 116, dir: 'up' },                    // a 30 px da saída (limiar de interação: 23 px)
    requer: ['feito:escola_luz.concluir_helena'],              // mesma condição de `pe_a`/`pe_turma` (dialogos.js)
    objetivo: 'Quatro salas já estão abertas: sala de aula, laboratório, refeitório e banheiro.',
    avisoPorta: 'A porta está fechada. A sala ainda está sendo arrumada.',
    baia: 112, pilastras: [120, 232, 344, 456, 568, 680],
    lampadas: [64, 176, 288, 400, 512, 624, 736],
    janelas: [70, 142, 294, 478, 630, 702],                     // x do canto esquerdo (28 px de largura), uma por porta
    quadro: { x: 360, y: 9, w: 80, h: 22 },
    bancos: [352, 416],                                         // x do canto esquerdo (32 px), na linha 3
    vasos: [[24, 152], [776, 152]],
  };
})();
