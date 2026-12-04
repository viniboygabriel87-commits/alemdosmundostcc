/* ALÉM DOS MUROS — pessoas da escola: aparência (retrato e sprite), posição, rotina e objetos interativos dos interiores.
   AM.Data.personagens (js/data/personagens.js) guarda a aparência; AM.Data.pessoas guarda onde cada um vive e como se comporta.
   Estilos extras do gerador (js/gfx/sprites.js): jaleco, gravata, barba, faixa, rabo, bone, touca (além dos já existentes).
   `pessoas[id]`: local ('corredor' ou id de AM.Data.salas), x/y em px locais (onde a pessoa fica em pé), dir, vel (px/s), espera [min,max] s,
   ronda (pontos px percorridos de ida e volta; trechos curtos e livres de mobília), aparece (condições de diálogo), horario ('dia' | 'noite').
   Os diálogos de cada pessoa estão em js/data/escola_dialogos.js, sob a mesma chave (o id). */
(function () {
  'use strict';
  const AM = window.AM;

  const look = (nome, fundo, pal, estilo) => ({ nome, fundo, pal, estilo });
  Object.assign(AM.Data.personagens, {
    /* corredor */
    nair:    look('Dona Nair', '#2f4a63', { pele: '#9a6040', cabelo: '#bdbdbd', camisa: '#4a86b8', calca: '#2e3a4f', sapato: '#e8e0d0', extra: '#e9d8a6' }, { cabelo: 'coque' }),
    valdir:  look('Seu Valdir', '#2c4538', { pele: '#d8a47c', cabelo: '#2a2a2a', camisa: '#3b5f4a', calca: '#2b2b33', sapato: '#1f1a18', extra: '#e9d8a6', bone: '#243b2e' }, { cabelo: 'curto', bone: true, barba: true }),
    davi:    look('Davi', '#5a3a2a', { pele: '#e8b48c', cabelo: '#8a3b1f', camisa: '#7a3fb8', calca: '#3a5a8a', sapato: '#f2e9d8', mochila: '#f2c14e', extra: '#ffd98a' }, { cabelo: 'bagunca', mochila: true }),
    yasmin:  look('Yasmin', '#3d2f55', { pele: '#e0b090', cabelo: '#3a1a4a', camisa: '#3a3f5a', calca: '#5a3f5a', sapato: '#2a2230', extra: '#f0d39a' }, { cabelo: 'longo', oculos: true }),
    /* sala de aula */
    tadeu:   look('Professor Tadeu', '#4a3a28', { pele: '#6a3f2a', cabelo: '#1a1a1a', camisa: '#e8d8a0', calca: '#3b3b4a', sapato: '#2b2230', extra: '#a33a3a' }, { cabelo: 'curto', gravata: true, barba: true }),
    bia:     look('Bia', '#6a3a5a', { pele: '#f4cfae', cabelo: '#e8a33a', camisa: '#f08fbf', calca: '#6a4ca8', sapato: '#fdfdfd', extra: '#ffd0e8' }, { cabelo: 'curto', rabo: true }),
    caue:    look('Cauê', '#2a4a3a', { pele: '#5a3a28', cabelo: '#111111', camisa: '#2e9e5a', calca: '#6b5a3c', sapato: '#e0e0e0', extra: '#f5b942', bone: '#e0a020' }, { cabelo: 'curto', bone: true }),
    osvaldo: look('Seu Osvaldo', '#4a4a3a', { pele: '#b8825a', cabelo: '#d8d8d8', camisa: '#c8b070', calca: '#4a5a7a', sapato: '#3a2e2a', extra: '#f5b942' }, { cabelo: 'curto', oculos: true }),
    ivone:   look('Dona Ivone', '#5a3a30', { pele: '#a06a48', cabelo: '#2a1a14', camisa: '#d8704a', calca: '#2e4a6a', sapato: '#3a2c28', extra: '#f2c14e' }, { cabelo: 'longo', faixa: true }),
    /* laboratório */
    vera:    look('Professora Vera', '#2a4a4a', { pele: '#e8b894', cabelo: '#c8582a', camisa: '#f4f1ea', calca: '#3b3b4a', sapato: '#2b2230', extra: '#2f9e8f' }, { cabelo: 'curto', rabo: true, oculos: true, jaleco: true }),
    nando:   look('Nando', '#26405a', { pele: '#c68a5e', cabelo: '#1a1a1a', camisa: '#f4f1ea', calca: '#3a3a4a', sapato: '#e8e0d0', extra: '#3ab0d8' }, { cabelo: 'bagunca', goggles: true, jaleco: true }),
    marina:  look('Marina', '#2f5a3a', { pele: '#d0966e', cabelo: '#1a0f0a', camisa: '#8fd16a', calca: '#3a4a6a', sapato: '#2a2230', extra: '#4cc3b0' }, { cabelo: 'curto', oculos: true, faixa: true }),
    ze:      look('Seu Zé', '#3a3f4a', { pele: '#c89a78', cabelo: '#9a9a9a', camisa: '#8a90a0', calca: '#3a3a3a', sapato: '#26211e', extra: '#3a3f4a' }, { cabelo: 'curto', barba: true, jaleco: true }),
    /* refeitório */
    neide:   look('Dona Neide', '#5a3a2a', { pele: '#c08060', cabelo: '#6a4a3a', camisa: '#f6f1e6', calca: '#2e3a4f', sapato: '#e8e0d0', extra: '#e8584a' }, { cabelo: 'curto', touca: true }),
    caique:  look('Caíque', '#4a4a2a', { pele: '#d8a07a', cabelo: '#2a1a10', camisa: '#f0f0f0', calca: '#2a2a3a', sapato: '#26211e', extra: '#2a2a3a' }, { cabelo: 'curto', gravata: true }),
    theo:    look('Theo', '#5a4a2a', { pele: '#f4d0b0', cabelo: '#d8b050', camisa: '#e89a3c', calca: '#5a8a4a', sapato: '#f2e9d8', mochila: '#4a86b8', extra: '#ffd98a' }, { cabelo: 'curto', mochila: true }),
    luiza:   look('Luiza', '#2a4a30', { pele: '#6a4030', cabelo: '#2a1a14', camisa: '#5aa86a', calca: '#2a2a3a', sapato: '#f2e9d8', extra: '#e8584a' }, { cabelo: 'bagunca', faixa: true }),
  });

  const A = AM.Data.pessoas = {
    /* ── corredor ── */
    nair:    { local: 'corredor', x: 140, y: 100, dir: 'right', vel: 19, espera: [4, 9], ronda: [{ x: 300, y: 100, espera: [3, 7], dir: 'down' }, { x: 520, y: 100, espera: [3, 6], dir: 'up' }] },
    valdir:  { local: 'corredor', x: 456, y: 122, dir: 'left', vel: 18, espera: [6, 12], ronda: [{ x: 456, y: 84, espera: [3, 6], dir: 'left' }] },
    davi:    { local: 'corredor', x: 568, y: 84, dir: 'down', vel: 34, espera: [2, 5], ronda: [{ x: 648, y: 84, espera: [1, 2] }, { x: 648, y: 132, espera: [2, 4], dir: 'left' }, { x: 568, y: 132, espera: [1, 3] }] },
    yasmin:  { local: 'corredor', x: 690, y: 70, dir: 'down', vel: 18, espera: [6, 12] },
    /* ── sala de aula ── */
    tadeu:   { local: 'sala_aula', x: 292, y: 72, dir: 'down', vel: 20, espera: [5, 10], ronda: [{ x: 340, y: 72, espera: [4, 8], dir: 'down' }] },
    bia:     { local: 'sala_aula', x: 64, y: 140, dir: 'down', vel: 20, espera: [6, 12], horario: 'dia' },
    caue:    { local: 'sala_aula', x: 356, y: 144, dir: 'left', vel: 22, espera: [5, 10], horario: 'dia' },
    osvaldo: { local: 'sala_aula', x: 288, y: 136, dir: 'up', vel: 20, espera: [6, 12], horario: 'noite' },
    ivone:   { local: 'sala_aula', x: 112, y: 78, dir: 'right', vel: 20, espera: [6, 12], horario: 'noite' },
    /* ── laboratório ── */
    vera:    { local: 'laboratorio', x: 340, y: 80, dir: 'down', vel: 21, espera: [4, 9], ronda: [{ x: 300, y: 80, espera: [3, 6], dir: 'down' }] },
    nando:   { local: 'laboratorio', x: 70, y: 144, dir: 'up', vel: 22, espera: [5, 10] },
    marina:  { local: 'laboratorio', x: 322, y: 138, dir: 'left', vel: 20, espera: [6, 12] },
    ze:      { local: 'laboratorio', x: 112, y: 74, dir: 'down', vel: 17, espera: [7, 14] },
    /* ── refeitório ── */
    neide:   { local: 'refeitorio', x: 308, y: 62, dir: 'left', vel: 19, espera: [5, 10] },
    caique:  { local: 'refeitorio', x: 32, y: 68, dir: 'right', vel: 20, espera: [6, 12] },
    theo:    { local: 'refeitorio', x: 170, y: 140, dir: 'down', vel: 20, espera: [6, 12] },
    luiza:   { local: 'refeitorio', x: 250, y: 142, dir: 'left', vel: 20, espera: [6, 12] },
  };

  /* Objetos interativos (retângulos em px locais; o jogador precisa estar a até 6 px). `dialogo` = chave em AM.Data.dialogos (o próprio id).
     `marca` liga o objeto aos objetivos das missões (seta amarela). */
  AM.Data.corredor.interativos = [
    { id: 'mural_escola', rect: { x: 360, y: 28, w: 80, h: 32 }, rotulo: 'Ler mural', marca: 'mural_escola' },
  ];
  const S = AM.Data.salas;
  S.sala_aula.interativos = [
    { id: 'lousa_turma', rect: { x: 144, y: 36, w: 96, h: 32 }, rotulo: 'Ver lousa', marca: 'lousa_turma' },
    { id: 'mesa_aula_1', rect: { x: 144, y: 96, w: 96, h: 32 }, rotulo: 'Examinar mesa', marca: 'mesas_aula' },
    { id: 'mesa_aula_2', rect: { x: 256, y: 96, w: 96, h: 32 }, rotulo: 'Examinar mesa', marca: 'mesas_aula' },
    { id: 'mesa_aula_3', rect: { x: 240, y: 160, w: 96, h: 32 }, rotulo: 'Examinar mesa', marca: 'mesas_aula' },
    { id: 'escaninhos_aula', rect: { x: 16, y: 48, w: 128, h: 16 }, rotulo: 'Ver escaninhos', marca: 'escaninhos_aula' },
  ];
  S.laboratorio.interativos = [
    { id: 'balcao_lab', rect: { x: 128, y: 48, w: 240, h: 16 }, rotulo: 'Ler etiquetas', marca: 'balcao_lab' },
    { id: 'aquario_lab', rect: { x: 16, y: 48, w: 96, h: 16 }, rotulo: 'Ver aquário' },
    { id: 'bancada_lab', rect: { x: 144, y: 96, w: 96, h: 32 }, rotulo: 'Ver bancada' },
  ];
  S.refeitorio.interativos = [
    { id: 'balcao_refeitorio', rect: { x: 48, y: 48, w: 240, h: 16 }, rotulo: 'Ler cardápio', marca: 'balcao_refeitorio' },
    { id: 'mesa_vale', rect: { x: 48, y: 160, w: 96, h: 32 }, rotulo: 'Examinar mesa', marca: 'vale_perdido' },
  ];
  S.banheiro.interativos = [];
})();
