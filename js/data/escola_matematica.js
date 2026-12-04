/* ALÉM DOS MUROS — missões e desafios de Matemática da escola (oferecidos pelo Professor Tadeu) + o vale-lanche do Davi.
   Os desafios usam a mecânica `calculo` (js/systems/calculo.js): perguntas com resposta numérica, tabela de dados do cenário,
   feedback específico para erros comuns e explicação passo a passo. Cada um tem 3 níveis e também entra no sorteio `auto:matematica`. */
(function () {
  'use strict';
  const AM = window.AM;

  Object.assign(AM.Data.missoes, {
    mat_escola: {
      titulo: 'Matemática na escola',
      tipo: 'secundaria',
      resumo: 'O Professor Tadeu acredita que a Matemática está escondida nas coisas do dia a dia da escola. Ele propôs um circuito: contar carteiras, repartir material, conferir a conta do refeitório e calcular os materiais do laboratório.',
      passos: [
        { id: 'falar_tadeu', texto: 'Converse com o Professor Tadeu, na sala de aula.', apos: [], alvo: 'tadeu' },
        { id: 'contar_mesas', texto: 'Examine as 3 mesas da sala de aula e descubra quantos lugares cada uma tem.', apos: ['falar_tadeu'], alvo: 'mesas_aula', auto: ['flag:mesa1_ok', 'flag:mesa2_ok', 'flag:mesa3_ok'] },
        { id: 'organizar_carteiras', texto: 'Volte ao Professor Tadeu e calcule como organizar as carteiras da turma da noite.', apos: ['contar_mesas'], alvo: 'tadeu' },
        { id: 'ver_cadernos', texto: 'Veja os escaninhos da sala de aula (na parede, à esquerda) para saber quantos são.', apos: ['organizar_carteiras'], alvo: 'escaninhos_aula' },
        { id: 'distribuir_cadernos', texto: 'Ajude o Professor Tadeu a distribuir o material pelos escaninhos.', apos: ['ver_cadernos'], alvo: 'tadeu' },
        { id: 'ler_cardapio', texto: 'No refeitório, leia o cardápio com os preços, no balcão.', apos: ['distribuir_cadernos'], alvo: 'balcao_refeitorio' },
        { id: 'conferir_conta', texto: 'Ajude o Caíque, no refeitório, a conferir a conta de um pedido.', apos: ['ler_cardapio'], alvo: 'caique' },
        { id: 'ler_estoque', texto: 'No laboratório, leia as etiquetas do balcão para saber o estoque de materiais.', apos: ['conferir_conta'], alvo: 'balcao_lab' },
        { id: 'calcular_materiais', texto: 'Ajude a Professora Vera a calcular os materiais da aula de química.', apos: ['ler_estoque'], alvo: 'vera' },
        { id: 'concluir_tadeu', texto: 'Conte ao Professor Tadeu o que você descobriu.', apos: ['calcular_materiais'], alvo: 'tadeu' },
      ],
      recompensa: { pontos: 60, itens: { apoio_comunidade: 1 }, conhecimento: { matematica: 25 } },
      aoConcluir: [{ flag: 'tadeu_amigo' }],
    },
    vale_do_davi: {
      titulo: 'O vale-lanche do Davi',
      tipo: 'opcional',
      resumo: 'Davi perdeu o vale-lanche amarelo e, sem ele, não ganha o bolo do recreio. Alguém deve ter visto o papelzinho em algum lugar do refeitório.',
      passos: [
        { id: 'falar_davi', texto: 'Escute o Davi, que corre pelo corredor da escola.', apos: [], alvo: 'davi' },
        { id: 'achar_vale', texto: 'Procure o vale-lanche amarelo no refeitório (olhe embaixo das mesas).', apos: ['falar_davi'], alvo: 'vale_perdido' },
        { id: 'devolver_davi', texto: 'Devolva o vale-lanche ao Davi, no corredor.', apos: ['achar_vale'], alvo: 'davi' },
      ],
      recompensa: { pontos: 15, conhecimento: { logica: 6 } },
      aoConcluir: [{ flag: 'davi_amigo' }],
    },
  });

  /* ───── desafios (mecânica `calculo`) ───── */
  const E = (valor, msg) => ({ valor, msg });
  Object.assign(AM.Data.puzzles, {
    carteiras: {
      area: 'matematica', tipo: 'calculo', titulo: 'Organizando as carteiras', tempoEsperado: { 1: 60, 2: 90, 3: 140 },
      variantes: {
        1: {
          tag: 'divisao',
          enunciado: 'A turma da noite tem 12 alunos. Você viu que cada mesa da sala tem 2 cadeiras e que existem 3 mesas. Descubra quantas mesas são necessárias.',
          perguntas: [
            { texto: 'Quantas mesas são necessárias para sentar os 12 alunos?', resposta: 6, unidade: 'mesas', erros: [E(24, 'Multiplicar 12 × 2 dá 24, mas o problema pede quantas mesas de 2 lugares cabem em 12 alunos. É uma divisão.')] },
            { texto: 'A sala já tem 3 mesas. Quantas mesas ainda faltam?', resposta: 3, unidade: 'mesas', erros: [E(9, 'Para saber o que falta, subtraia o que já existe do que é necessário.')] },
          ],
          dicas: ['Cada mesa comporta 2 alunos. Quantos grupos de 2 existem em 12?', 'A conta é 12 ÷ 2.', 'Se precisa de 6 mesas e já tem 3, falta a diferença: 6 − 3.'],
          explicacao: ['Dividir é repartir em grupos iguais: 12 alunos ÷ 2 lugares por mesa = 6 mesas.', 'Depois, subtrair o que já existe: 6 − 3 = 3 mesas faltando.'],
          reforco: 'Dica de estudo: desenhe as mesas com 2 bolinhas cada e conte quantas mesas você precisa para cobrir as 12 pessoas.',
        },
        2: {
          tag: 'divisao',
          enunciado: 'A turma cresceu: agora são 18 alunos. Cada mesa tem 2 cadeiras e a sala tem 3 mesas. Organize as carteiras.',
          perguntas: [
            { texto: 'Quantas mesas são necessárias?', resposta: 9, unidade: 'mesas', erros: [E(36, 'Você multiplicou. Cada mesa tem 2 lugares, então divida os 18 alunos por 2.')] },
            { texto: 'Quantas mesas faltam?', resposta: 6, unidade: 'mesas' },
            { texto: 'Se as mesas forem organizadas em fileiras de 3, quantas fileiras serão formadas?', resposta: 3, unidade: 'fileiras', erros: [E(27, 'Esse número é 9 × 3. Para formar fileiras de 3 mesas, divida o total de mesas por 3.')] },
          ],
          dicas: ['Cada mesa tem 2 lugares: pense em 18 ÷ 2.', 'São 9 mesas no total. Já existem 3.', '9 mesas em grupos de 3: quantos grupos?'],
          explicacao: ['18 ÷ 2 = 9 mesas no total; 9 − 3 = 6 mesas faltam.', 'Para fileiras de 3 mesas: 9 ÷ 3 = 3 fileiras. Dividir duas vezes seguidas organiza o espaço em partes iguais.'],
          reforco: 'Dica de estudo: quando um problema pede "quantos grupos", pense em divisão.',
        },
        3: {
          tag: 'divisao',
          enunciado: 'Chegaram 25 alunos. Cada mesa tem 2 cadeiras, a sala tem 3 mesas e as novas mesas serão arrumadas em fileiras de 4. Não existe meia mesa!',
          perguntas: [
            { texto: 'Quantas mesas são necessárias (arredondando para que ninguém fique em pé)?', resposta: 13, unidade: 'mesas', erros: [E(12, '25 ÷ 2 = 12 e sobra 1 aluno. Esse aluno também precisa de lugar: arredonde para cima.'), E(12.5, 'Não existe meia mesa. Se sobra 1 aluno, é preciso mais uma mesa inteira.')] },
            { texto: 'Quantas mesas faltam, já que existem 3?', resposta: 10, unidade: 'mesas' },
            { texto: 'Quantas fileiras COMPLETAS de 4 mesas dá para formar com as 13 mesas?', resposta: 3, unidade: 'fileiras' },
            { texto: 'Quantas mesas sobram para uma fileira incompleta?', resposta: 1, unidade: 'mesa', erros: [E(0, '3 fileiras × 4 mesas = 12 mesas. A 13ª mesa ainda não tem lugar na fileira.')] },
          ],
          dicas: ['25 ÷ 2 não é exato: sobra 1 aluno.', '12 mesas atendem 24 alunos. Falta uma mesa para o 25º.', '13 ÷ 4 = 3, com resto 1.'],
          explicacao: ['25 ÷ 2 = 12 com resto 1. O resto não pode ser ignorado: precisa de mais uma mesa, então 13.', '13 − 3 = 10 mesas faltando. 13 ÷ 4 = 3 fileiras completas e resto 1 mesa.', 'O resto da divisão mostra o que "sobra". Em problemas de organização, ele costuma exigir mais uma unidade.'],
          reforco: 'Dica de estudo: depois de dividir, olhe o resto. Se ele não for zero, pergunte: "o que acontece com quem sobrou?".',
        },
      },
    },

    cadernos: {
      area: 'matematica', tipo: 'calculo', titulo: 'Repartindo o material', tempoEsperado: { 1: 60, 2: 90, 3: 150 },
      variantes: {
        1: {
          tag: 'divisao',
          enunciado: 'Chegaram 48 cadernos. A sala tem 4 escaninhos e cada um deve receber a mesma quantidade.',
          perguntas: [
            { texto: 'Quantos cadernos vão em cada escaninho?', resposta: 12, unidade: 'cadernos', erros: [E(192, 'Você multiplicou 48 × 4. Para repartir igualmente, divida.')] },
            { texto: 'Os 12 alunos da turma levam 2 cadernos cada um. Quantos cadernos ainda ficam guardados nos escaninhos?', resposta: 24, unidade: 'cadernos', erros: [E(12, 'Cuidado: 12 é o número de alunos. Cada aluno leva 2 cadernos: calcule 12 × 2 e subtraia de 48.')] },
          ],
          dicas: ['Repartir em partes iguais é dividir: 48 ÷ 4.', 'Os alunos levam 12 × 2 cadernos.', 'Do total de 48, tire os cadernos que foram levados.'],
          explicacao: ['48 ÷ 4 = 12 cadernos por escaninho.', '12 alunos × 2 cadernos = 24 cadernos levados; 48 − 24 = 24 ficam guardados.'],
          reforco: 'Dica de estudo: tabuada do 4: 4 × 12 = 48. Confirme a divisão multiplicando de volta.',
        },
        2: {
          tag: 'resto',
          enunciado: 'Chegaram 90 lápis para os 4 escaninhos. A divisão não é exata, e o Professor Tadeu quer entender o que sobra.',
          perguntas: [
            { texto: 'Quantos lápis cada escaninho recebe, sem quebrar nenhum lápis?', resposta: 22, unidade: 'lápis', erros: [E(23, '4 × 23 = 92, mais do que os 90 lápis que existem.')] },
            { texto: 'Quantos lápis sobram?', resposta: 2, unidade: 'lápis', erros: [E(22, 'Esse é o valor de cada escaninho. O resto é o que sobra: 90 − 4 × 22.')] },
            { texto: 'Se chegassem 2 lápis a mais, quantos lápis cada escaninho receberia, sem sobras?', resposta: 23, unidade: 'lápis' },
          ],
          dicas: ['Procure o maior número que, vezes 4, não passa de 90.', '4 × 22 = 88. Quanto falta para 90?', '92 ÷ 4 = ?'],
          explicacao: ['90 ÷ 4 = 22 com resto 2: 4 × 22 = 88, e 90 − 88 = 2.', 'Com 92 lápis, a divisão fica exata: 92 ÷ 4 = 23.'],
          reforco: 'Dica de estudo: "dividendo = divisor × quociente + resto": 90 = 4 × 22 + 2.',
        },
        3: {
          tag: 'porcentagem',
          enunciado: 'Chegaram 160 cadernos. 25% ficam reservados para a turma da manhã e o restante é repartido igualmente entre os 4 escaninhos.',
          perguntas: [
            { texto: 'Quantos cadernos ficam reservados para a turma da manhã?', resposta: 40, unidade: 'cadernos', erros: [E(25, 'Esse é o percentual. Calcule 25% de 160: 25% é um quarto do total.')] },
            { texto: 'Quantos cadernos sobram para os escaninhos da noite?', resposta: 120, unidade: 'cadernos' },
            { texto: 'Quantos cadernos em cada escaninho?', resposta: 30, unidade: 'cadernos', erros: [E(10, 'Você dividiu os 40 reservados por 4. Divida os 120 que sobraram.')] },
          ],
          dicas: ['25% = 1/4. Quanto é 160 ÷ 4?', 'O que não é reservado: 160 − 40.', 'Divida o que sobrou pelos 4 escaninhos.'],
          explicacao: ['25% de 160 = 160 ÷ 4 = 40 cadernos reservados.', '160 − 40 = 120 cadernos; 120 ÷ 4 = 30 por escaninho.', 'Como 75% é o que resta, 160 × 0,75 = 120 também funciona.'],
          reforco: 'Dica de estudo: 25% é a quarta parte, 50% é a metade, 10% é mover a vírgula uma casa.',
        },
      },
    },

    conta_refeitorio: {
      area: 'matematica', tipo: 'calculo', titulo: 'Conferindo a conta do refeitório', tempoEsperado: { 1: 70, 2: 110, 3: 170 },
      variantes: {
        1: {
          tag: 'dinheiro',
          enunciado: 'Um aluno pediu 2 pães com manteiga e 1 suco. O Caíque escreveu R$ 5,00 no recibo, mas desconfia do valor.',
          tabela: { titulo: 'Cardápio', linhas: [['Pão com manteiga', 'R$ 1,50'], ['Suco', 'R$ 2,25'], ['Banana', 'R$ 0,80'], ['Sopa', 'R$ 4,00'], ['Bolo', 'R$ 3,50']] },
          perguntas: [
            { texto: 'Qual é o total correto do pedido?', resposta: 5.25, unidade: 'R$', moeda: true, erros: [E(5, 'Esse é o valor do recibo errado. Some 2 × 1,50 com o suco.'), E(3.75, 'Você somou 1 pão com o suco. São 2 pães.')] },
            { texto: 'O aluno pagou com R$ 10,00. Qual é o troco certo?', resposta: 4.75, unidade: 'R$', moeda: true },
            { texto: 'Quanto o recibo cobrou a menos?', resposta: 0.25, unidade: 'R$', moeda: true },
          ],
          dicas: ['2 pães: 2 × 1,50. Depois some o suco.', '2 × 1,50 = 3,00. Faltam 2,25.', 'Troco = o que foi pago − o total.'],
          explicacao: ['2 × 1,50 = 3,00; 3,00 + 2,25 = 5,25.', 'Troco: 10,00 − 5,25 = 4,75. A diferença do recibo: 5,25 − 5,00 = 0,25.', 'Conferir contas evita prejuízo para quem vende e para quem compra.'],
          reforco: 'Dica de estudo: some os reais e os centavos separados: 3,00 + 2,00 = 5,00 e 0,25 = 0,25.',
        },
        2: {
          tag: 'dinheiro',
          enunciado: 'Pedido: 3 bananas, 1 sopa e 2 sucos. O recibo marcou R$ 9,90 e o aluno pagou com R$ 20,00.',
          tabela: { titulo: 'Cardápio', linhas: [['Pão com manteiga', 'R$ 1,50'], ['Suco', 'R$ 2,25'], ['Banana', 'R$ 0,80'], ['Sopa', 'R$ 4,00'], ['Bolo', 'R$ 3,50']] },
          perguntas: [
            { texto: 'Qual é o total correto?', resposta: 10.9, unidade: 'R$', moeda: true, erros: [E(9.9, 'Esse é o valor do recibo. Calcule: 3 × 0,80 + 4,00 + 2 × 2,25.')] },
            { texto: 'Quanto o recibo cobrou a menos?', resposta: 1, unidade: 'R$', moeda: true },
            { texto: 'Qual é o troco certo, pago com R$ 20,00?', resposta: 9.1, unidade: 'R$', moeda: true, erros: [E(10.1, 'Esse seria o troco do recibo errado (20,00 − 9,90).')] },
          ],
          dicas: ['3 bananas: 3 × 0,80 = 2,40.', '2 sucos: 2 × 2,25 = 4,50.', '2,40 + 4,00 + 4,50 = ?'],
          explicacao: ['3 × 0,80 = 2,40; 2 × 2,25 = 4,50; 2,40 + 4,00 + 4,50 = 10,90.', 'Diferença: 10,90 − 9,90 = 1,00. Troco: 20,00 − 10,90 = 9,10.'],
          reforco: 'Dica de estudo: monte uma lista (item × quantidade) e some linha por linha.',
        },
        3: {
          tag: 'porcentagem',
          enunciado: 'Pedido: 2 bolos e 3 pães com manteiga. Hoje o refeitório dá 10% de desconto no total. O aluno paga com R$ 20,00.',
          tabela: { titulo: 'Cardápio', linhas: [['Pão com manteiga', 'R$ 1,50'], ['Suco', 'R$ 2,25'], ['Banana', 'R$ 0,80'], ['Sopa', 'R$ 4,00'], ['Bolo', 'R$ 3,50']] },
          perguntas: [
            { texto: 'Qual é o total sem desconto?', resposta: 11.5, unidade: 'R$', moeda: true },
            { texto: 'De quanto é o desconto de 10%?', resposta: 1.15, unidade: 'R$', moeda: true, erros: [E(1.5, 'Cuidado: 10% do total (11,50) é 1,15, e não 10% de um item.')] },
            { texto: 'Quanto o aluno deve pagar?', resposta: 10.35, unidade: 'R$', moeda: true },
            { texto: 'Qual é o troco de R$ 20,00?', resposta: 9.65, unidade: 'R$', moeda: true },
          ],
          dicas: ['2 × 3,50 = 7,00 e 3 × 1,50 = 4,50.', '10% de 11,50: mova a vírgula uma casa para a esquerda.', 'Total a pagar = total − desconto.'],
          explicacao: ['2 × 3,50 = 7,00; 3 × 1,50 = 4,50; total 11,50.', '10% de 11,50 = 1,15; 11,50 − 1,15 = 10,35. Troco: 20,00 − 10,35 = 9,65.', 'Também dá para multiplicar por 0,90: 11,50 × 0,90 = 10,35.'],
          reforco: 'Dica de estudo: desconto de 10% = pagar 90% do preço.',
        },
      },
    },

    materiais_lab: {
      area: 'matematica', tipo: 'calculo', titulo: 'Materiais da aula de química', tempoEsperado: { 1: 70, 2: 110, 3: 170 },
      variantes: {
        1: {
          tag: 'medidas',
          enunciado: 'Para a aula de sábado, 5 grupos usarão 250 ml de água destilada cada um. Confira o estoque do balcão.',
          tabela: { titulo: 'Etiquetas do balcão', linhas: [['Água destilada', '5 garrafas de 2 L'], ['Sal', '3 potes de 500 g'], ['Bicarbonato', '4 potes de 250 g'], ['Vinagre', '6 frascos de 500 ml']] },
          perguntas: [
            { texto: 'Quantos mililitros de água serão usados no total?', resposta: 1250, unidade: 'ml', erros: [E(255, 'Você somou 5 + 250. São 5 grupos com 250 ml cada: multiplique.')] },
            { texto: 'Quantos litros isso representa? (1 L = 1000 ml)', resposta: 1.25, unidade: 'L', erros: [E(12.5, 'Para passar de ml para L, divida por 1000.')] },
            { texto: 'O estoque tem 5 garrafas de 2 L (10 L). Quantos litros sobram?', resposta: 8.75, unidade: 'L' },
          ],
          dicas: ['5 × 250 = ?', '1000 ml = 1 L: então 1250 ml = 1 L e 250 ml.', 'Estoque total: 5 × 2 L = 10 L. Tire 1,25.'],
          explicacao: ['5 × 250 = 1250 ml = 1,25 L.', '10 − 1,25 = 8,75 L sobram.', 'Trocar de unidade (ml para L) é dividir por 1000.'],
          reforco: 'Dica de estudo: 250 ml é um quarto de litro; 4 grupos já usam 1 L.',
        },
        2: {
          tag: 'medidas',
          enunciado: 'Na experiência de hoje, 6 grupos usarão, cada um, 15 g de sal e 20 g de bicarbonato.',
          tabela: { titulo: 'Etiquetas do balcão', linhas: [['Água destilada', '5 garrafas de 2 L'], ['Sal', '3 potes de 500 g'], ['Bicarbonato', '4 potes de 250 g'], ['Vinagre', '6 frascos de 500 ml']] },
          perguntas: [
            { texto: 'Quantos gramas de sal serão usados no total?', resposta: 90, unidade: 'g' },
            { texto: 'Quantos gramas de bicarbonato serão usados no total?', resposta: 120, unidade: 'g' },
            { texto: 'Ao abrir um pote de sal de 500 g, quantos gramas sobram no pote?', resposta: 410, unidade: 'g', erros: [E(90, 'Esse é o que foi usado. O que sobra é 500 − 90.')] },
          ],
          dicas: ['6 × 15 g.', '6 × 20 g.', '500 − 90 = ?'],
          explicacao: ['6 × 15 = 90 g de sal; 6 × 20 = 120 g de bicarbonato.', '500 − 90 = 410 g de sal sobram no pote.'],
          reforco: 'Dica de estudo: 6 × 15 = 6 × 10 + 6 × 5 = 60 + 30.',
        },
        3: {
          tag: 'proporcao',
          enunciado: 'No vulcão de química, 8 grupos usam 125 ml de vinagre cada. A mistura pede 3 partes de água para cada 1 parte de vinagre.',
          tabela: { titulo: 'Etiquetas do balcão', linhas: [['Água destilada', '5 garrafas de 2 L'], ['Sal', '3 potes de 500 g'], ['Bicarbonato', '4 potes de 250 g'], ['Vinagre', '6 frascos de 500 ml']] },
          perguntas: [
            { texto: 'Quantos mililitros de vinagre serão usados?', resposta: 1000, unidade: 'ml' },
            { texto: 'Quantos frascos de 500 ml serão usados?', resposta: 2, unidade: 'frascos' },
            { texto: 'Quantos litros de água a mistura precisa (3 partes de água para 1 de vinagre)?', resposta: 3, unidade: 'L', erros: [E(1, 'Esse é o volume de vinagre. A água deve ser 3 vezes maior.')] },
            { texto: 'Quantos frascos de vinagre sobram no estoque?', resposta: 4, unidade: 'frascos' },
          ],
          dicas: ['8 × 125 = 1000.', '1000 ml ÷ 500 ml por frasco.', 'Proporção 3 : 1 → o triplo do vinagre.'],
          explicacao: ['8 × 125 = 1000 ml = 1 L de vinagre = 2 frascos de 500 ml; sobram 6 − 2 = 4.', 'Na proporção 3 : 1, 1 L de vinagre pede 3 × 1 L = 3 L de água.'],
          reforco: 'Dica de estudo: proporção 3 : 1 significa que a água é o triplo.',
        },
      },
    },
  });
})();
