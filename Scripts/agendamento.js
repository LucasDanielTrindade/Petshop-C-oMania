(function () {
    'use strict';
  
    // Serviços e valores iniciais (os mesmos da página de serviços).
    var SERVICOS = {
      'banho-completo': { nome: 'Banho completo', preco: 59.9 },
      'banho-e-tosa': { nome: 'Banho e tosa', preco: 89.9 },
      'cuidados-especiais': { nome: 'Cuidados especiais', preco: 29.9 }
    };
    var CH_PEDIDO = 'caomania_pedido';   // rascunho lido pelas páginas de pagamento e resumo
  
    function $(id) { return document.getElementById(id); }
    function tem(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function pad(n) { return String(n).padStart(2, '0'); }
    function fmtTel(v) {
      var d = String(v || '').replace(/\D/g, '').slice(0, 11);
      if (d.length > 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
      if (d.length > 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
      if (d.length > 2) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
      return d;
    }
  
    var form = $('formAg'), sel = $('servico'), data = $('data'), tel = $('telefone'), erro = $('erroAg');
  
    sel.innerHTML = '<option value="" disabled selected>Escolha o serviço</option>' +
      Object.keys(SERVICOS).map(function (k) { return '<option value="' + k + '">' + SERVICOS[k].nome + '</option>'; }).join('');
  
    // Se voltou da etapa de pagamento, recupera o que já foi preenchido.
    var rascunho = null;
    try { rascunho = JSON.parse(localStorage.getItem(CH_PEDIDO)); } catch (e) { }
    if (rascunho && rascunho.tipo === 'servico' && rascunho.servico && tem(SERVICOS, rascunho.servico.id)) {
      $('nome').value = rascunho.dados.nome || '';
      tel.value = rascunho.dados.telefone || '';
      $('pet').value = rascunho.agendamento.pet || '';
      data.value = rascunho.agendamento.data || '';
      sel.value = rascunho.servico.id;
    }
    var escolhido = new URLSearchParams(location.search).get('servico');
    if (escolhido && tem(SERVICOS, escolhido)) sel.value = escolhido;
  
    // Data: de hoje em diante e nunca aos domingos (horário: seg. a sex. e sábados).
    var hoje = new Date();
    data.min = hoje.getFullYear() + '-' + pad(hoje.getMonth() + 1) + '-' + pad(hoje.getDate());
    function checarData() {
      var domingo = data.value && new Date(data.value + 'T12:00:00').getDay() === 0;
      data.setCustomValidity(domingo ? 'Não atendemos aos domingos. Escolha outro dia.' : '');
    }
    data.addEventListener('input', checarData);
    data.addEventListener('change', checarData);
    checarData();
  
    tel.addEventListener('input', function () { tel.value = fmtTel(tel.value); });
  
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var s = SERVICOS[sel.value];
      try {
        localStorage.setItem(CH_PEDIDO, JSON.stringify({
          tipo: 'servico',
          servico: { id: sel.value, nome: s.nome, preco: s.preco },
          dados: { nome: $('nome').value.trim(), telefone: tel.value },
          agendamento: { pet: $('pet').value.trim(), data: data.value }
        }));
      } catch (e) {
        erro.textContent = 'Não foi possível salvar o agendamento neste navegador.';
        return;
      }
      location.href = '../PaginaPagamento/pagamento.html';
    });
  })();