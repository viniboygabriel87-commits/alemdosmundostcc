/* ALÉM DOS MUROS — diálogos das pessoas e objetos da escola. Mesma estrutura de js/data/dialogos.js: cada chave tem uma lista de
   entradas e vale a primeira cuja `cond` é verdadeira. `inicio` pode ser uma LISTA de nós: a conversa abre num deles, sorteado,
   para que visitas repetidas não soem iguais. */
(function () {
  'use strict';
  const AM = window.AM;
  const d = (quem, expr, texto, extra) => Object.assign({ quem, expr, texto }, extra);
  const nar = (texto, extra) => Object.assign({ quem: 'narrador', texto }, extra);
  const D = AM.Data.dialogos;
  const NA = AM.Data.dialogos; // alias

  /* ───────────── CORREDOR ───────────── */
  const nairOps = [{ texto: 'Onde ficam as salas?', prox: 'onde' }, { texto: 'Como é trabalhar aqui?', prox: 'vida' }, { texto: 'Até mais, Dona Nair.' }];
  D.nair = [{ id: 'nair', inicio: ['a', 'b', 'c'], nos: {
    a: d('nair', 'neutra', 'Cuidado com o chão, meu bem! Acabei de passar o pano. Quem corre no corredor escorrega e depois quer culpar o piso.', { opcoes: nairOps }),
    b: d('nair', 'feliz', 'Sabe quantos passos tem este corredor de ponta a ponta? Oitenta e três, com o balde na mão. A Bia da sala de aula já me ganhou: ela conta até os azulejos!', { opcoes: nairOps }),
    c: d('nair', 'pensativa', 'Todo dia eu abro essas janelas antes de todo mundo chegar. O sol entra, o cheiro de pinho sobe... é a minha hora favorita.', { opcoes: nairOps }),
    onde: d('nair', 'neutra', 'Da entrada, para a esquerda: primeira porta é a sala de aula, a segunda é o laboratório (a Professora Vera cuida dele como se fosse filho). Para a direita: a quarta porta é o refeitório e a última, o banheiro. As outras duas estão trancadas. Dizem que uma vira sala de música.'),
    vida: d('nair', 'feliz', 'Vinte e dois anos de escola! Já vi menino crescer, casar e voltar para estudar de noite. Quando faltou luz, o corredor ficou mudo. Agora tem som de gente de novo, e isso paga qualquer cansaço.'),
  } }];

  const valdirOps = [{ texto: 'Qual é o seu trabalho?', prox: 'trabalho' }, { texto: 'Alguma regra importante?', prox: 'regra' }, { texto: 'Boa ronda, Seu Valdir.' }];
  D.valdir = [
    { id: 'valdir_vale', cond: ['ativo:vale_do_davi.achar_vale'], inicio: 'a', nos: {
      a: d('valdir', 'pensativa', 'Um menino ruivo passou aqui atrás de um papelzinho amarelo. Eu disse: papel perdido costuma aparecer onde teve comida. Experimente o refeitório, de preferência embaixo das mesas.') } },
    { id: 'valdir', inicio: ['a', 'b', 'c'], nos: {
      a: d('valdir', 'neutra', 'Bom dia. Sem correr, sem gritar e sem escorregar. Regra é regra, mas regra boa é a que protege você.', { opcoes: valdirOps }),
      b: d('valdir', 'feliz', 'O relógio da parede está dois minutos adiantado. Dona Nair jura que está certo. Eu confio no relógio, ela confia na Nair. Nenhum dos dois cede.', { opcoes: valdirOps }),
      c: d('valdir', 'pensativa', 'A turma da noite entra às sete. Gente de todas as idades, depois de um dia inteiro de trabalho. Tenho respeito por quem estuda cansado.', { opcoes: valdirOps }),
      trabalho: d('valdir', 'neutra', 'Cuido da porta, das chaves e da caixa de achados e perdidos. Hoje ela tem um boné, uma meia e um caderno de poesias que ninguém assume. Desconfio do Cauê.'),
      regra: d('valdir', 'neutra', 'Primeira: não corre no corredor. Segunda: laboratório só com a Professora Vera olhando. Terceira: quem acha, devolve. A terceira é a que eu mais gosto.'),
    } },
  ];

  D.davi = [
    { id: 'davi_fim', cond: ['missao_concluida:vale_do_davi'], inicio: 'a', nos: {
      a: d('davi', 'feliz', 'Ganhei o bolo! Dividi com o Theo. Ele disse que bolo não é árvore, então pode comer. Você é a melhor pessoa da escola inteira, sem contar a Dona Neide!') } },
    { id: 'davi_devolver', cond: ['feito:vale_do_davi.achar_vale'], inicio: 'a', nos: {
      a: d('davi', 'surpresa', 'É o meu vale-lanche! Amarelinho, com a orelha dobrada! Onde estava?', { prox: 'b' }),
      b: nar('Você conta que estava embaixo da mesa do refeitório, perto da janela.', { prox: 'c' }),
      c: d('davi', 'feliz', 'Eu sentei lá mesmo, mas achei que era a mesa do meio! Se eu tivesse parado para olhar direito... Obrigado! Prometo que não corro mais. Só no recreio.', { acoes: [{ passo: 'vale_do_davi.devolver_davi' }] }) } },
    { id: 'davi_pista', cond: ['ativo:vale_do_davi.achar_vale'], inicio: 'a', nos: {
      a: d('davi', 'preocupada', 'Procurou? É amarelinho, tem a orelha dobrada. Eu estava perto da janela do refeitório, eu acho... ou perto da sopa? Perto da sopa! Não, da janela!') } },
    { id: 'davi', inicio: 'a', nos: {
      a: d('davi', 'preocupada', 'Perdi o meu vale-lanche! Amarelinho, do tamanho de uma figurinha. Sem ele eu não ganho o bolo do recreio, e hoje é bolo de laranja!', { opcoes: [
        { texto: 'Eu ajudo você a procurar.', prox: 'sim', acoes: [{ missao: 'vale_do_davi' }, { passo: 'vale_do_davi.falar_davi' }] },
        { texto: 'Agora não, Davi.', prox: 'nao' }] }),
      sim: d('davi', 'feliz', 'Valeu! Eu corri o corredor todo e não achei. Procura onde teve comida: acho que foi no refeitório. Mas olha com calma, porque eu nunca olho com calma!'),
      nao: d('davi', 'triste', 'Tá bom... eu continuo correndo e procurando. Correndo pouco, prometo!'),
    } },
  ];

  const yasminOps = [{ texto: 'Posso ajudar?', prox: 'ajuda' }, { texto: 'Alguma dica de estudo?', prox: 'dica' }, { texto: 'Boa sorte na prova.' }];
  D.yasmin = [{ id: 'yasmin', inicio: ['a', 'b'], nos: {
    a: d('yasmin', 'preocupada', 'Shhh... estou revisando para a prova de Matemática. Sempre acho que vou esquecer tudo na hora.', { opcoes: yasminOps }),
    b: d('yasmin', 'pensativa', 'Sabia que o refeitório mudou o cardápio? O suco subiu de preço, a Luiza fez até abaixo-assinado. Tudo que vira conta é treino de Matemática, na real.', { opcoes: yasminOps }),
    ajuda: d('yasmin', 'neutra', 'Já tentou explicar a matéria em voz alta? Quando eu ensino a parede, lembro melhor. O Professor Tadeu diz que os números estão escondidos nas coisas da escola: mesas, cardápio, frascos. Quem olha com atenção, resolve com calma.'),
    dica: d('yasmin', 'feliz', 'Faço a conta em etapas e depois confiro de trás para frente. Se dividi, multiplico para ver se volta ao começo. Errar uma etapa pequena é melhor do que errar tudo de uma vez.'),
  } }];

  D.mural_escola = [{ id: 'mural', inicio: 'a', nos: {
    a: nar('Mural da escola. Avisos: “Turma da noite: aulas às 19h, todos os dias úteis.” “Achados e perdidos: com o Seu Valdir.” “Cardápio do refeitório atualizado: confira os preços no balcão.”', { prox: 'b' }),
    b: nar('Num canto, escrito à mão: “Desafio do Prof. Tadeu: a Matemática está escondida na escola. Quem olhar com atenção, encontra.”'),
  } }];

  /* ───────────── SALA DE AULA ───────────── */
  const tadeuPuz = (puzzle, passo, okTxt, ctx) => ({ id: 'tadeu_' + passo, cond: ['ativo:mat_escola.' + passo], inicio: 'a', nos: {
    a: d('tadeu', 'feliz', ctx, { prox: 'p' }),
    p: { puzzle, ok: 'ok', cancelar: 'x' },
    ok: d('tadeu', 'feliz', okTxt, { acoes: [{ passo: 'mat_escola.' + passo }, { sfx: 'passoMissao' }] }),
    x: d('tadeu', 'neutra', 'Sem pressa. Quando quiser tentar de novo, é só falar comigo.'),
  } });
  const lembrete = (passo, texto) => ({ id: 'tadeu_l_' + passo, cond: ['ativo:mat_escola.' + passo], inicio: 'a', nos: { a: d('tadeu', 'pensativa', texto) } });

  D.tadeu = [
    { id: 'tadeu_fim', cond: ['missao_concluida:mat_escola'], inicio: 'a', nos: {
      a: d('tadeu', 'feliz', 'Nosso circuito está completo! Mesas, cadernos, troco e frascos: a Matemática estava em tudo. O que prefere agora?', { opcoes: [
        { texto: 'Treinar Matemática', prox: 'p' }, { texto: 'Uma curiosidade, professor.', prox: 'c' }, { texto: 'Até logo.' }] }),
      p: { puzzle: 'auto:matematica', ok: 'ok', cancelar: 'x' },
      ok: d('tadeu', 'feliz', 'Excelente! Quem treina um pouco todo dia aprende muito mais do que quem treina muito de vez em quando.'),
      x: d('tadeu', 'neutra', 'Quando quiser, a lousa e eu estamos por aqui.'),
      c: d('tadeu', 'pensativa', 'Sabia que o zero demorou séculos para ser aceito? Sem ele, não existiriam nem os 100 do seu troco nem os computadores. Um nada que vale tudo.'),
    } },
    { id: 'tadeu_concluir', cond: ['ativo:mat_escola.concluir_tadeu'], inicio: 'a', nos: {
      a: d('tadeu', 'feliz', 'Você voltou do laboratório! Conte-me: o que o circuito ensinou?', { prox: 'b' }),
      b: nar('Você resume: dividir para repartir, subtrair para saber o que falta, somar centavos com cuidado, multiplicar para o total e trocar unidades.', { prox: 'c' }),
      c: d('tadeu', 'feliz', 'É isso! Matemática é pensar em passos. Cada conta tem uma pergunta escondida: “quantos grupos?”, “quanto sobra?”, “qual o total?”. Quem sabe a pergunta, sabe a conta. Você foi muito bem!', { acoes: [{ passo: 'mat_escola.concluir_tadeu' }, { sfx: 'passoMissao' }] }) } },
    lembrete('calcular_materiais', 'A Professora Vera, no laboratório, está esperando você para calcular os materiais da aula.'),
    lembrete('ler_estoque', 'No laboratório, o balcão tem etiquetas com o estoque. Leia-as com calma antes de falar com a Professora Vera.'),
    lembrete('conferir_conta', 'O Caíque, no refeitório, está com dúvida numa conta. Ajude-o a conferir o pedido.'),
    lembrete('ler_cardapio', 'Vá ao refeitório (quarta porta, à direita) e leia o cardápio no balcão. Os preços serão úteis.'),
    tadeuPuz('cadernos', 'distribuir_cadernos', 'Repartir é dividir em partes iguais, e quando sobra, o resto conta uma história. Bom trabalho!', 'Agora que você viu os escaninhos, vamos repartir o material novo entre eles.'),
    lembrete('ver_cadernos', 'Os escaninhos ficam na parede, à esquerda, perto do tapete. Dê uma olhada para ver quantos são.'),
    tadeuPuz('carteiras', 'organizar_carteiras', 'Dividir para saber quantas mesas, subtrair para saber o que falta: duas operações, um problema resolvido. A turma da noite agradece!', 'Você examinou as mesas: cada uma tem 2 cadeiras. Agora ajude-me a organizar a turma da noite.'),
    lembrete('contar_mesas', 'Examine as três mesas da sala, uma por uma. Quero saber quantos lugares cada uma tem. Anote os números!'),
    { id: 'tadeu', inicio: 'a', nos: {
      a: d('tadeu', 'feliz', 'Bem-vindo à minha sala! Sou o Professor Tadeu, de Matemática. Tenho uma teoria: a Matemática não mora só no caderno. Ela está nas mesas, no troco, nos frascos...', { prox: 'b' }),
      b: d('tadeu', 'pensativa', 'Quero montar um circuito pela escola: contar carteiras, repartir material, conferir a conta do refeitório e calcular os materiais do laboratório. Topa? Dica: os números ficam nos objetos, então vale olhar tudo com atenção.', { opcoes: [
        { texto: 'Aceito o desafio!', prox: 'sim', acoes: [{ missao: 'mat_escola' }, { passo: 'mat_escola.falar_tadeu' }] },
        { texto: 'Agora não, professor.', prox: 'nao' }] }),
      sim: d('tadeu', 'feliz', 'Perfeito! Primeira parada: as três mesas desta sala. Examine uma por uma e descubra quantos lugares cada uma tem. Depois volte aqui. E lembre: à noite, os alunos adultos também ajudam a turma.'),
      nao: d('tadeu', 'neutra', 'Sem problema. A porta da sala está sempre aberta e os números não fogem!'),
    } },
  ];

  D.bia = [
    { id: 'bia_mesas', cond: ['ativo:mat_escola.contar_mesas'], inicio: 'a', nos: {
      a: d('bia', 'feliz', 'Contando as mesas? Já contei! Cada uma tem duas cadeiras, uma de cada lado. Mas conta você também, vale mais!') } },
    { id: 'bia', inicio: ['a', 'b', 'c'], nos: {
      a: d('bia', 'feliz', 'Eu contei os azulejos do corredor: cento e oitenta e sete! Quer saber quantas listras tem a cortina? Onze. Quer saber de que cor... ah, essa é fácil, amarela.'),
      b: d('bia', 'feliz', 'Minha tartaruga se chama Pitágoras. Ela é lenta, mas chega sempre. O Professor Tadeu disse que é a melhor aluna de Matemática do mundo: paciência é metade da conta.'),
      c: d('bia', 'pensativa', 'O tapete verde é um planeta. Eu moro nele, mas só no recreio. Lá eu desenho nuvens com giz que viram bolo de laranja. Você pode visitar, mas tem que tirar o sapato.'),
    } },
  ];

  const cauePergunta = { texto: 'Quer treinar comigo?', prox: 'q' };
  D.caue = [
    { id: 'caue_ok', cond: ['flag:caue_tabuada'], inicio: ['a', 'b'], nos: {
      a: d('caue', 'feliz', 'Agora eu sei: cinco, seis, sete, oito. Cinquenta e seis é sete vezes oito! Rimou e eu nunca mais esqueci. Você devia contar isso para a escola inteira.'),
      b: d('caue', 'feliz', 'O Seu Valdir acha que fui eu que peguei o caderno de poesias. Olha, eu sou palhaço, mas não sou ladrão. Eu só leio poema de vez em quando, escondido.'),
    } },
    { id: 'caue', inicio: 'a', nos: {
      a: d('caue', 'preocupada', 'Cara, Matemática me dá dor de barriga. Principalmente tabuada do 7. Meu cérebro trava no sete como se fosse uma porta emperrada.', { opcoes: [cauePergunta, { texto: 'Boa sorte, Cauê.' }] }),
      q: d('caue', 'pensativa', 'Tá, quanto é 7 × 8? Respondo se você responder primeiro.', { opcoes: [
        { texto: '54', prox: 'e1' }, { texto: '56', prox: 'certo', acoes: [{ flag: 'caue_tabuada' }, { pontos: 5 }] }, { texto: '49', prox: 'e2' }, { texto: 'Deixa pra depois.' }] }),
      e1: d('caue', 'surpresa', 'Quase! 54 é 6 × 9. Os dois resultados são vizinhos e confundem todo mundo. Tenta de novo.', { prox: 'q' }),
      e2: d('caue', 'pensativa', '49 é 7 × 7. Falta mais um sete: 49 + 7 = 56. Tenta de novo.', { prox: 'q' }),
      certo: d('caue', 'feliz', 'É 56! Truque: 5, 6, 7, 8 → 56 = 7 × 8. Pronto, minha porta emperrada abriu.'),
    } },
  ];

  D.osvaldo = [
    { id: 'osvaldo_mesas', cond: ['ativo:mat_escola.contar_mesas'], inicio: 'a', nos: {
      a: d('osvaldo', 'pensativa', 'Tá contando as mesas? Eu já contei: são três, e cada uma só tem duas cadeiras. Pra turma inteira não dá. Quem já montou fila de tijolo sabe: conta antes de começar.') } },
    { id: 'osvaldo', inicio: ['a', 'b'], nos: {
      a: d('osvaldo', 'feliz', 'Trinta anos de obra e nunca errei uma medida. Mas ler o jornal era outra história. Agora eu leio a bula inteira, até a letrinha miúda!', { opcoes: [{ texto: 'Como se calcula o piso de uma sala?', prox: 'piso' }, { texto: 'Boa aula, Seu Osvaldo.' }] }),
      b: d('osvaldo', 'neutra', 'A senhora ali do lado vende marmita e eu assento piso. Chegamos cansados, mas a professora faz a gente rir. Estudar depois do trabalho é difícil e é o melhor momento do meu dia.', { opcoes: [{ texto: 'Como se calcula o piso de uma sala?', prox: 'piso' }, { texto: 'Boa aula, Seu Osvaldo.' }] }),
      piso: d('osvaldo', 'feliz', 'Primeiro a área: comprimento vezes largura. Sala de 4 por 3 metros dá 12 metros quadrados. Cada piso de 50 por 50 cm cobre um quarto de metro quadrado: 12 dividido por 0,25 são 48 pisos. E eu sempre peço uns 10% a mais, para os cortes: uns 53.'),
    } },
  ];

  D.ivone = [
    { id: 'ivone_menu', cond: ['ativo:mat_escola.ler_cardapio'], inicio: 'a', nos: {
      a: d('ivone', 'feliz', 'O cardápio fica no balcão do refeitório, filha. Eu compro pão todo dia, então sei: está R$ 1,50 a unidade. Leia tudo com calma, que os centavos fazem diferença.') } },
    { id: 'ivone', inicio: ['a', 'b'], nos: {
      a: d('ivone', 'feliz', 'Faço marmita de dia e estudo à noite. Meu sonho é abrir um restaurante, mas antes preciso aprender a calcular custo e lucro. Se eu errar a conta, trabalho de graça!', { opcoes: [{ texto: 'Como se calcula o lucro?', prox: 'lucro' }, { texto: 'Boa aula, Dona Ivone.' }] }),
      b: d('ivone', 'pensativa', 'Meu filho caçoou que eu voltei para a escola. Hoje ele pede ajuda nas contas de dividir. A vida dá voltas, e dividir também.', { opcoes: [{ texto: 'Como se calcula o lucro?', prox: 'lucro' }, { texto: 'Boa aula, Dona Ivone.' }] }),
      lucro: d('ivone', 'neutra', 'Lucro é o que entra menos o que sai. Se vendo 20 marmitas a R$ 15, entram R$ 300. Se gasto R$ 180 com ingredientes, sobram R$ 120. E ainda tem que pagar o gás! Quem calcula, sobrevive.'),
    } },
  ];

  const lousaOps = [{ texto: 'Matemática', prox: 'pm' }, { texto: 'Português', prox: 'pp' }, { texto: 'Lógica', prox: 'pl' }, { texto: 'Conhecimentos gerais', prox: 'pc' }, { texto: 'Agora não.', prox: 'x' }];
  D.lousa_turma = [
    { id: 'lousa_turma', cond: ['melhoria:escola_energia', 'feito:escola_luz.concluir_helena'], inicio: 'a', nos: {
      a: nar('Na lousa, a Professora Helena deixou desafios para a turma da noite. Qual área você quer encarar?', { opcoes: lousaOps }),
      pm: { puzzle: 'auto:matematica', ok: 'fim', cancelar: 'x' }, pp: { puzzle: 'auto:portugues', ok: 'fim', cancelar: 'x' },
      pl: { puzzle: 'auto:logica', ok: 'fim', cancelar: 'x' }, pc: { puzzle: 'auto:conhecimentos', ok: 'fim', cancelar: 'x' },
      fim: nar('Os colegas da turma aplaudem baixinho. Aqui, quem aprende também ensina.'),
      x: nar('Você apaga o giz dos dedos e deixa a lousa como estava.'),
    } },
    { id: 'lousa_apagada', inicio: 'a', nos: { a: nar('A lousa está limpa. Quando a escola estiver de pé, os desafios da turma da noite aparecem aqui.') } },
  ];

  [1, 2, 3].forEach((n) => {
    D['mesa_aula_' + n] = [
      { id: 'mesa_' + n + '_exam', cond: ['ativo:mat_escola.contar_mesas', '!flag:mesa' + n + '_ok'], inicio: 'a', nos: {
        a: nar('Mesa ' + n + ' de 3. Uma cadeira de cada lado, 2 lugares no total. Você anota no caderno: “mesa ' + n + ', 2 cadeiras”.', { acoes: [{ flag: 'mesa' + n + '_ok' }, { sfx: 'pegar' }] }) } },
      { id: 'mesa_' + n + '_feito', cond: ['flag:mesa' + n + '_ok'], inicio: 'a', nos: { a: nar('Você já anotou: mesa ' + n + ', 2 cadeiras.') } },
      { id: 'mesa_' + n, inicio: 'a', nos: { a: nar(['Mesa de madeira riscada de canetinha. Alguém desenhou uma tabuada no canto.', 'Há migalhas de giz e um desenho de tartaruga na lateral.', 'Alguém gravou “7 × 8 = 56” com a ponta do compasso.'][n - 1]) } },
    ];
  });
  D.escaninhos_aula = [
    { id: 'escaninhos_ver', cond: ['ativo:mat_escola.ver_cadernos'], inicio: 'a', nos: {
      a: nar('São 4 escaninhos de madeira, com etiquetas: “Cadernos”, “Lápis”, “Réguas” e “Livros”. Ao lado, uma caixa com material novo para distribuir. Você anota: 4 escaninhos.', { acoes: [{ passo: 'mat_escola.ver_cadernos' }, { sfx: 'pegar' }] }) } },
    { id: 'escaninhos', inicio: 'a', nos: { a: nar('Quatro escaninhos de madeira com os nomes dos alunos escritos em fita. Alguém deixou uma maçã esquecida em um deles.') } },
  ];

  /* ───────────── LABORATÓRIO ───────────── */
  const veraOps = [{ texto: 'Sobre o laboratório', prox: 'lab' }, { texto: 'Sobre a química', prox: 'quim' }, { texto: 'Até logo, Professora.' }];
  D.vera = [
    { id: 'vera_materiais', cond: ['ativo:mat_escola.calcular_materiais'], inicio: 'a', nos: {
      a: d('vera', 'feliz', 'O Tadeu mandou você? Ótimo, preciso de ajuda com a conta dos materiais da aula de sábado. Você leu as etiquetas do balcão, certo? Os números estão lá.', { prox: 'p' }),
      p: { puzzle: 'materiais_lab', ok: 'ok', cancelar: 'x' },
      ok: d('vera', 'feliz', 'Perfeito! Medir direito evita desperdício e acidente. Em química, um zero a mais pode ser a diferença entre um vulcãozinho e uma limpeza de duas horas.', { acoes: [{ passo: 'mat_escola.calcular_materiais' }, { sfx: 'passoMissao' }] }),
      x: d('vera', 'neutra', 'Sem pressa. Quando estiver pronto, estarei aqui, de jaleco e de paciência.'),
    } },
    { id: 'vera_estoque', cond: ['ativo:mat_escola.ler_estoque'], inicio: 'a', nos: {
      a: d('vera', 'pensativa', 'Antes da conta, leia as etiquetas do balcão. Quem calcula sem ver o estoque inventa números. Quem lê, descobre.') } },
    { id: 'vera', inicio: ['a', 'b'], nos: {
      a: d('vera', 'neutra', 'Jaleco, óculos e cabelo preso. Química é divertida quando a gente respeita a bancada. O Nando que o diga.', { opcoes: veraOps }),
      b: d('vera', 'feliz', 'Sabia que o bolo que cresce no forno é química? Fermento libera gás e a massa infla. Cozinha é um laboratório com cheiro melhor.', { opcoes: veraOps }),
      lab: d('vera', 'neutra', 'O Seu Zé guarda o estoque, a Marina etiqueta tudo e o Nando tenta explodir tudo. Eu fico no meio, com um extintor e muita fé.'),
      quim: d('vera', 'pensativa', 'Química é sobre misturas e proporções: receita, remédio, tinta, sabão. Se você erra a proporção, o resultado muda. Por isso Matemática e Química são grandes amigas.'),
    } },
  ];

  D.nando = [
    { id: 'nando_ok', cond: ['flag:nando_ok'], inicio: ['a', 'b'], nos: {
      a: d('nando', 'feliz', 'Meu slime ficou perfeito! Se a proporção estiver certa, ele estica e não gruda. Proporção é tudo na ciência.'),
      b: d('nando', 'surpresa', 'Sabia que o meu vulcão de bicarbonato quase molhou o teto? A Professora Vera disse que o teto é “zona de segurança”. Eu disse que foi uma pesquisa de campo.'),
    } },
    { id: 'nando', inicio: 'a', nos: {
      a: d('nando', 'feliz', 'Estou fazendo slime! A receita pede 2 partes de cola para 1 de ativador. Tenho 300 ml de cola. Quanto de ativador eu preciso?', { opcoes: [
        { texto: '100 ml', prox: 'e1' }, { texto: '150 ml', prox: 'certo', acoes: [{ flag: 'nando_ok' }, { pontos: 5 }] }, { texto: '600 ml', prox: 'e2' }, { texto: 'Agora não, Nando.' }] }),
      e1: d('nando', 'pensativa', '100 ml seria 3 partes de cola para 1 de ativador. A receita pede só 2. Tenta de novo!', { prox: 'a' }),
      e2: d('nando', 'surpresa', '600 ml seria o dobro da cola! É ao contrário: o ativador é a metade da cola.', { prox: 'a' }),
      certo: d('nando', 'feliz', '150 ml! 300 dividido por 2 dá 150. Proporção é só isso: se mexe numa parte, mexe na outra do mesmo jeito.'),
    } },
  ];

  D.marina = [
    { id: 'marina_est', cond: ['ativo:mat_escola.ler_estoque'], inicio: 'a', nos: {
      a: d('marina', 'feliz', 'Etiquetei o balcão ontem! Leia com calma: cada item tem quantidade e tamanho da embalagem. Se confundir gramas e quilos, a conta vira outra.') } },
    { id: 'marina', inicio: ['a', 'b', 'c'], nos: {
      a: d('marina', 'preocupada', 'O Nando derramou bicarbonato na bancada de novo. É a terceira vez esta semana. Eu anoto tudo no caderno de ocorrências. Ele já está na página doze.'),
      b: d('marina', 'feliz', 'Os peixes do aquário se chamam Pi, Fi e Delta. O Professor Tadeu quem escolheu, claro. A Professora Vera quis chamar de Nitrogênio, Oxigênio e Hélio.'),
      c: d('marina', 'pensativa', 'Ser monitora do laboratório é difícil. Tudo precisa de etiqueta, data e dono. Mas quando tudo está no lugar, dá uma paz. Cada frasco no seu quadradinho.'),
    } },
  ];

  D.ze = [
    { id: 'ze_est', cond: ['ativo:mat_escola.ler_estoque'], inicio: 'a', nos: {
      a: d('ze', 'neutra', 'O balcão tem as etiquetas. Estoque do mês, tudo contadinho. Eu não perco nem tampinha de frasco, pode conferir.') } },
    { id: 'ze', inicio: ['a', 'b'], nos: {
      a: d('ze', 'neutra', 'Trinta e cinco anos entre frascos e eu aprendi uma coisa: frasco sem etiqueta é adivinhação perigosa. Rotule. Sempre. Nem que seja água.'),
      b: d('ze', 'feliz', 'A Dona Neide me deve um bolo desde 2019. Sempre digo que empresto bicarbonato para a cozinha dela, mas só se vier acompanhado de cobertura de chocolate.'),
    } },
  ];

  D.balcao_lab = [
    { id: 'balcao_lab_ler', cond: ['ativo:mat_escola.ler_estoque'], inicio: 'a', nos: {
      a: nar('Etiquetas do balcão: “Água destilada: 5 garrafas de 2 L.” “Sal: 3 potes de 500 g.” “Bicarbonato: 4 potes de 250 g.” “Vinagre: 6 frascos de 500 ml.” Você anota os números no caderno.', { acoes: [{ passo: 'mat_escola.ler_estoque' }, { sfx: 'pegar' }] }) } },
    { id: 'balcao_lab', inicio: 'a', nos: { a: nar('Etiquetas do balcão: água destilada (5 garrafas de 2 L), sal (3 potes de 500 g), bicarbonato (4 potes de 250 g) e vinagre (6 frascos de 500 ml).') } },
  ];
  D.aquario_lab = [{ id: 'aquario_lab', inicio: 'a', nos: { a: nar('Três peixinhos nadam em círculos: um laranja, um rosa e um roxo. Uma plaquinha diz: “Pi, Fi e Delta. Não bata no vidro.”') } }];
  D.bancada_lab = [{ id: 'bancada_lab', inicio: 'a', nos: { a: nar('Na bancada: microscópio, frascos coloridos e um cartaz: “Jaleco, óculos, cabelo preso. Cheirar substâncias só com a mão em leque.”') } }];

  /* ───────────── REFEITÓRIO ───────────── */
  D.neide = [
    { id: 'neide_menu', cond: ['ativo:mat_escola.ler_cardapio'], inicio: 'a', nos: {
      a: d('neide', 'feliz', 'Quer conferir os preços? O cardápio está no balcão, filho, ao lado das bandejas. Leia tudo, que o Caíque anda confundindo os centavos.') } },
    { id: 'neide', inicio: ['a', 'b', 'c'], nos: {
      a: d('neide', 'feliz', 'Hoje tem sopa de legumes! Cada panela leva um tiquinho de amor e três tipos de verdura. O Theo odeia a verdura, mas toma a sopa assim mesmo. Ele acha que não percebo.'),
      b: d('neide', 'pensativa', 'Eu cozinho para cento e vinte pessoas por dia, e tudo é proporção: se a receita de 4 pessoas leva 1 xícara de arroz, 120 pessoas pedem 30. Receita é Matemática de cheiro bom.'),
      c: d('neide', 'neutra', 'Quem leva o prato de volta ganha um sorriso. E, às vezes, um pedaço de bolo escondido atrás do balcão. Mas ninguém conta pro Seu Valdir.'),
    } },
  ];

  D.caique = [
    { id: 'caique_conta', cond: ['ativo:mat_escola.conferir_conta'], inicio: 'a', nos: {
      a: d('caique', 'preocupada', 'Ainda bem que apareceu! Fiz uma conta no recibo e meu coração disse que estava errada. Pode conferir? Os preços estão no cardápio.', { prox: 'p' }),
      p: { puzzle: 'conta_refeitorio', ok: 'ok', cancelar: 'x' },
      ok: d('caique', 'feliz', 'Agora o caixa fecha! A Dona Neide vai ficar orgulhosa. Troco é uma questão de honra no meu trabalho.', { acoes: [{ passo: 'mat_escola.conferir_conta' }, { sfx: 'passoMissao' }] }),
      x: d('caique', 'neutra', 'Quando puder, volta. Eu aqui, fingindo que sei somar de cabeça.'),
    } },
    { id: 'caique_menu', cond: ['ativo:mat_escola.ler_cardapio'], inicio: 'a', nos: {
      a: d('caique', 'pensativa', 'Quer ajudar com a conta? Primeiro leia o cardápio, no balcão. Os preços são a base de tudo. Sem eles, é só chute.') } },
    { id: 'caique', inicio: ['a', 'b'], nos: {
      a: d('caique', 'preocupada', 'É meu primeiro mês de caixa. A Dona Neide diz que errar faz parte, mas o caixa não concorda. Conferir duas vezes virou meu mantra.'),
      b: d('caique', 'feliz', 'Quero ser engenheiro. Por enquanto sou engenheiro de troco. Já descobri que o segredo é separar reais de centavos, assim a cabeça não se enrola.'),
    } },
  ];

  D.theo = [
    { id: 'theo_vale', cond: ['ativo:vale_do_davi.achar_vale'], inicio: 'a', nos: {
      a: d('theo', 'surpresa', 'Você procura o papel amarelo? Estava embaixo daquela mesa da frente, à esquerda! Eu não peguei, porque papel do chão é eca.') } },
    { id: 'theo', inicio: ['a', 'b'], nos: {
      a: d('theo', 'triste', 'Não gosto de brócolis. Parece uma árvore pequena. Ninguém come árvore! A Dona Neide diz que é vitamina. Eu digo que é folhagem.'),
      b: d('theo', 'neutra', 'Vi um papel amarelinho embaixo de uma mesa perto da janela. Acho que alguém perdeu. Mas eu não mexo em papel do chão. Falei com o Davi? Ele passou correndo, nem me ouviu.'),
    } },
  ];

  D.luiza = [{ id: 'luiza', inicio: ['a', 'b'], nos: {
    a: d('luiza', 'preocupada', 'Viu o preço do suco? Era R$ 2,00 e agora é R$ 2,25. Fiz um abaixo-assinado!', { opcoes: [{ texto: 'Quanto isso subiu em porcentagem?', prox: 'pct' }, { texto: 'Boa luta, Luiza.' }] }),
    b: d('luiza', 'feliz', 'Quero propor uma horta para a escola. Já falei com o Seu Antônio, ele disse que tem sementes de alface e tomate. Prato colorido é prato com vitamina.', { opcoes: [{ texto: 'Quanto o suco subiu em porcentagem?', prox: 'pct' }, { texto: 'Boa luta, Luiza.' }] }),
    pct: d('luiza', 'pensativa', 'De 2,00 para 2,25 são 25 centavos a mais. Divido 0,25 por 2,00 e dá 0,125: ou seja, 12,5%. Pouco por unidade, mas para quem compra todo dia pesa no bolso.'),
  } }];

  D.balcao_refeitorio = [
    { id: 'balcao_ref_ler', cond: ['ativo:mat_escola.ler_cardapio'], inicio: 'a', nos: {
      a: nar('Cardápio no balcão: Pão com manteiga, R$ 1,50. Suco, R$ 2,25. Banana, R$ 0,80. Sopa, R$ 4,00. Bolo, R$ 3,50. Você anota os preços no caderno.', { acoes: [{ passo: 'mat_escola.ler_cardapio' }, { sfx: 'pegar' }] }) } },
    { id: 'balcao_ref', inicio: 'a', nos: { a: nar('Cardápio: pão com manteiga R$ 1,50 · suco R$ 2,25 · banana R$ 0,80 · sopa R$ 4,00 · bolo R$ 3,50. Cheiro de sopa de legumes.') } },
  ];
  D.mesa_vale = [
    { id: 'mesa_vale_ach', cond: ['ativo:vale_do_davi.achar_vale'], inicio: 'a', nos: {
      a: nar('Embaixo da mesa há um papelzinho amarelo, de orelha dobrada: “Vale-lanche: 1 fatia de bolo.” É o do Davi!', { acoes: [{ passo: 'vale_do_davi.achar_vale' }, { sfx: 'pegar' }] }) } },
    { id: 'mesa_vale', inicio: 'a', nos: { a: nar('Uma mesa de refeitório com marcas de sopa e um desenho de foguete riscado com a ponta de um garfo.') } },
  ];

  /* ───────────── turma da noite: agora dentro da escola ───────────── */
  // a entrada da escola só indica o caminho; os desafios ficam na lousa da sala de aula (lousa_turma)
  const pe = AM.Data.dialogos.porta_escola;
  AM.Data.dialogos.porta_escola = pe.filter((e) => e.id !== 'pe_turma').map((e) => (e.id === 'pe_a'
    ? { id: 'pe_a', cond: ['feito:escola_luz.concluir_helena'], inicio: 'a', nos: { a: nar('A porta está aberta. Lá dentro, um corredor leva à sala de aula, ao laboratório, ao refeitório e ao banheiro. A turma da noite estuda na sala de aula: a primeira porta à esquerda.') } }
    : e));
})();
