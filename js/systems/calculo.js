/* ALÉM DOS MUROS — mecânica de desafio `calculo`: perguntas com resposta numérica (inteiro, decimal ou dinheiro) sobre uma situação da escola.
   Variante: { enunciado, tabela?:{titulo,linhas:[[rótulo,valor]]}, perguntas:[{texto,resposta,unidade,moeda?,erros?:[{valor,msg}]}], dicas, explicacao, reforco }.
   Cada resposta é conferida em separado: acertos ficam travados e os erros recebem uma pista específica (ou a mensagem de um erro comum). */
(function () {
  'use strict';
  const AM = window.AM, U = AM.util, el = U.el;

  /** aceita "5,25", "R$ 5,25", "1.250" e "1250" */
  function lerNumero(txt) {
    let s = String(txt || '').trim().replace(/R\$|\s/g, '');
    if (!s) return NaN;
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  const igual = (a, b) => Math.abs(a - b) < 0.0051;
  const fmt = (n, moeda) => (moeda ? 'R$ ' + n.toFixed(2).replace('.', ',') : String(n).replace('.', ','));

  AM.Puzzles.registrar('calculo', (corpo, v, api) => {
    const campos = [];
    if (v.tabela) {
      const linhas = v.tabela.linhas.map((l) => el('tr', {}, el('th', { scope: 'row', texto: l[0] }), el('td', { texto: l[1] })));
      corpo.append(el('table', { class: 'calc-tabela' }, el('caption', { texto: v.tabela.titulo }), el('tbody', {}, ...linhas)));
    }
    const lista = el('ol', { class: 'calc-lista' });
    v.perguntas.forEach((p, i) => {
      const id = 'calc-' + i + '-' + Math.random().toString(36).slice(2, 6);
      const input = el('input', { class: 'calc-campo', id, type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-describedby': id + '-fb' });
      const fb = el('small', { class: 'calc-fb', id: id + '-fb', role: 'status' });
      const marca = el('span', { class: 'calc-ok', 'aria-hidden': 'true', hidden: true, texto: '✓' });
      const li = el('li', {}, el('label', { for: id, texto: p.texto }),
        el('span', { class: 'calc-linha' }, input, el('span', { class: 'calc-unidade', texto: p.unidade || '' }), marca), fb);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); verificar(); } e.stopPropagation(); });
      lista.append(li);
      campos.push({ p, input, fb, marca, ok: false });
    });
    corpo.append(lista);
    corpo.style.alignItems = 'stretch';

    function verificar() {
      let vazio = 0, errados = 0;
      campos.forEach((c) => {
        if (c.ok) return;
        const n = lerNumero(c.input.value);
        c.fb.textContent = ''; c.input.classList.remove('errado');
        if (isNaN(n)) { vazio++; c.fb.textContent = 'Digite um número (use vírgula para centavos).'; return; }
        if (igual(n, c.p.resposta)) {
          c.ok = true; c.input.readOnly = true; c.input.classList.add('certo'); c.marca.hidden = false;
          c.fb.textContent = 'Certo: ' + fmt(c.p.resposta, c.p.moeda) + (c.p.moeda ? '' : ' ' + (c.p.unidade || '')); return;
        }
        errados++; c.input.classList.add('errado');
        const comum = (c.p.erros || []).find((e) => igual(n, e.valor));
        c.fb.textContent = comum ? comum.msg : 'Ainda não. Releia a pergunta e confira a conta passo a passo.';
      });
      if (vazio && !errados) { api.mensagem('Responda todas as perguntas para verificar.', ''); return; }
      if (errados) {
        const certos = campos.filter((c) => c.ok).length;
        api.erro(`${certos} de ${campos.length} certas. Corrija as que estão em vermelho, os acertos ficam guardados.`);
        return;
      }
      if (campos.every((c) => c.ok)) { api.mensagem('Todas as respostas estão certas!', 'ok'); api.resolver(); }
      else api.mensagem('Responda as perguntas que faltam.', '');
    }
    api.definirVerificar(verificar);
    corpo._calculo = { campos, verificar, lerNumero };
    if (campos[0]) setTimeout(() => campos[0].input.focus({ preventScroll: true }), 0);
  });
})();
