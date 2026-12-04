/* ALÉM DOS MUROS — videoaulas de apoio. Depois da 3ª dica de um desafio, aparece o botão "Videoaula", que abre uma busca no YouTube
   sobre o assunto que está na tela (em nova aba). Não usa chave de API: é só um link de busca montado pelo jogo.
   Não abre sozinho: o jogador decide, e a aba nova só abre a partir de um clique (navegadores bloqueiam janelas automáticas).
   Para definir o termo de um desafio, coloque `videoaula: 'função principal de uma CPU'` no desafio ou na variante (js/data/puzzles*.js). */
(function () {
  'use strict';
  const AM = window.AM;
  const DICAS_PARA_LIBERAR = 3;
  const ASSUNTO_POR_TAG = {
    divisao: 'divisão', resto: 'resto da divisão', porcentagem: 'porcentagem', dinheiro: 'operações com dinheiro e troco',
    medidas: 'conversão de unidades de medida', proporcao: 'proporção',
  };

  /** termo de busca: videoaula do desafio/variante, senão o assunto da tag, senão o título; sempre com a área da matéria */
  function consulta(def, variante) {
    const area = (AM.Config.AREA_NOME || {})[def.area] || '';
    const tema = variante.videoaula || def.videoaula || ASSUNTO_POR_TAG[variante.tag || def.tag] || def.titulo;
    return ['videoaula', tema, area].filter(Boolean).join(' ');
  }
  const url = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  function abrir(q) { const w = window.open(url(q), '_blank', 'noopener,noreferrer'); return !!w; }

  AM.Videoaulas = { DICAS_PARA_LIBERAR, consulta, url, abrir };
})();
