(function () {
  'use strict';

  var etapa = document.body.dataset.etapa;      // dados | pagamento | resumo | concluido
  var C = window.Carrinho;
  var CH = { pedido: 'caomania_pedido', frete: 'caomania_frete', ultimo: 'caomania_ultimo_pedido' };
  var FRETE_PADRAO = 14.9;                       // entrega padrão: R$ 14,90, 3 a 7 dias úteis
  var PAGAMENTOS = { pix: 'PIX', debito: 'Débito', credito: 'Crédito' };
  var UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function $(id) { return document.getElementById(id); }
  function ler(ch, padrao) {
    try { var v = JSON.parse(localStorage.getItem(ch)); return v == null ? padrao : v; } catch (e) { return padrao; }
  }
  function gravar(ch, v) { try { localStorage.setItem(ch, JSON.stringify(v)); } catch (e) {} }
  function apagar(ch) { try { localStorage.removeItem(ch); } catch (e) {} }
  function digitos(v) { return String(v || '').replace(/\D/g, ''); }
  function fmtCep(v) { var d = digitos(v).slice(0, 8); return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; }
  function fmtTel(v) {
    var d = digitos(v).slice(0, 11);
    if (d.length > 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    if (d.length > 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    if (d.length > 2) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    return d;
  }

  // ---------- Página 10: pedido concluído ----------
  if (etapa === 'concluido') {
    var ultimo = ler(CH.ultimo, null);
    if (ultimo && ultimo.numero && $('numero')) {
      $('numero').textContent = 'Pedido nº ' + ultimo.numero;
      $('numero').hidden = false;
    }
    return;
  }

  // ---------- Páginas 7 a 9 ----------
  var pedido = ler(CH.pedido, {});
  var frete = ler(CH.frete, null);
  if (frete && !(frete.valor > 0)) frete = null;
  var itens = [];

  var ICONE_CAMINHAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg>';
  var ICONE_CARRINHO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h3l2.4 10.5h10.2l2-7.5H6.5"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M10 9.5l2 2 3.5-3.5"/></svg>';
  var ICONE_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';

  function totais() {
    var subtotal = 0, n = 0;
    itens.forEach(function (i) { subtotal += i.p.preco * i.qtd; n += i.qtd; });
    subtotal = Math.round(subtotal * 100) / 100;
    return { subtotal: subtotal, n: n, total: Math.round((subtotal + (frete ? frete.valor : 0)) * 100) / 100 };
  }

  function renderResumo() {
    var el = $('resumo');
    if (!el) return;
    var t = totais();
    var parcelas = etapa === 'dados' || pedido.pagamento === 'credito';
    var botao = etapa === 'resumo'
      ? '<button class="cb pri" type="button" data-acao="finalizar">' + ICONE_CARRINHO + 'Finalizar compra</button>'
      : '<button class="cb pri" type="submit" form="formDados">' + ICONE_CARRINHO + 'Continuar</button>';
    el.innerHTML =
      '<h2 id="res-t">Resumo do pedido</h2><dl>' +
      '<div class="lin"><dt>Subtotal (' + t.n + (t.n === 1 ? ' item' : ' itens') + ')</dt><dd>' + moeda.format(t.subtotal) + '</dd></div>' +
      '<div class="lin"><dt>' + ICONE_CAMINHAO + 'Frete</dt><dd>' +
      (frete ? moeda.format(frete.valor) : '<button class="lnk" type="button" data-acao="calcular">Calcular</button>') + '</dd></div></dl>' +
      '<p class="total"><span>TOTAL</span><strong>' + moeda.format(t.total) + '</strong>' +
      (parcelas ? '<em class="parcelas">Em até 3x sem juros no cartão</em>' : '') + '</p>' +
      botao + '<button class="cb sec" type="button" data-acao="cancelar">' + ICONE_X + 'Cancelar</button>';
  }

  function definirFrete(cep) {
    if (cep.length === 8) { frete = { cep: cep, valor: FRETE_PADRAO }; gravar(CH.frete, frete); }
    else { frete = null; apagar(CH.frete); }
    renderResumo();
  }

  function finalizar(btn) {
    btn.disabled = true;
    var t = totais(), d = pedido.dados, e = pedido.endereco;
    gravar(CH.ultimo, {
      numero: 'CM-' + String(Date.now()).slice(-7),
      data: new Date().toISOString(),
      itens: itens.map(function (i) { return { id: i.p.id, nome: i.p.nome, qtd: i.qtd, preco: i.p.preco }; }),
      subtotal: t.subtotal, frete: frete ? frete.valor : 0, total: t.total,
      pagamento: pedido.pagamento, dados: d, endereco: e
    });
    C.limpar(); apagar(CH.pedido); apagar(CH.frete);
    location.href = 'pedido-concluido.html';
  }

  var resumoEl = $('resumo');
  if (resumoEl) {
    resumoEl.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-acao]');
      if (!b) return;
      var acao = b.dataset.acao;
      if (acao === 'calcular') { var c = $('cep'); if (c) c.focus(); }
      else if (acao === 'cancelar') {
        if (window.confirm('Cancelar a finalização do pedido? Os itens continuam no carrinho.')) {
          apagar(CH.pedido); location.href = '../PaginaCarrinho/carrinho.html';
        }
      } else if (acao === 'finalizar') finalizar(b);
    });
  }

  function iniciarDados() {
    var f = $('formDados'), sel = $('estado');
    sel.innerHTML = '<option value="" disabled selected>Seu estado</option>' +
      UFS.map(function (u) { return '<option>' + u + '</option>'; }).join('');
    var d = pedido.dados || {}, e = pedido.endereco || {};
    ['nome', 'email', 'telefone'].forEach(function (k) { if (d[k]) $(k).value = d[k]; });
    ['cep', 'rua', 'numero', 'bairro', 'cidade'].forEach(function (k) { if (e[k]) $(k).value = e[k]; });
    if (e.estado) sel.value = e.estado;
    if (!$('cep').value && frete && frete.cep) $('cep').value = fmtCep(frete.cep);
    $('telefone').addEventListener('input', function () { this.value = fmtTel(this.value); });
    $('cep').addEventListener('input', function () { this.value = fmtCep(this.value); definirFrete(digitos(this.value)); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      definirFrete(digitos($('cep').value));
      pedido.dados = { nome: $('nome').value.trim(), email: $('email').value.trim(), telefone: $('telefone').value };
      pedido.endereco = {
        cep: $('cep').value, rua: $('rua').value.trim(), numero: $('numero').value.trim(),
        estado: $('estado').value, bairro: $('bairro').value.trim(), cidade: $('cidade').value.trim()
      };
      gravar(CH.pedido, pedido);
      location.href = '../PaginaPagamento/pagamento.html';
    });
  }

  function iniciarPagamento() {
    var f = $('formPag');
    if (pedido.pagamento) {
      var r = f.querySelector('input[value="' + pedido.pagamento + '"]');
      if (r) r.checked = true;
    }
    f.addEventListener('change', function () { $('erroPag').textContent = ''; });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var r = f.querySelector('input[name="pagamento"]:checked');
      if (!r) { $('erroPag').textContent = 'Escolha uma forma de pagamento para continuar.'; return; }
      pedido.pagamento = r.value;
      gravar(CH.pedido, pedido);
      location.href = '../PaginaResumo/resumo.html';
    });
  }

  function iniciarResumo() {
    var d = pedido.dados, e = pedido.endereco;
    $('r-nome').value = d.nome;
    $('r-cep').value = e.cep;
    $('r-tel').value = d.telefone;
    $('r-end').value = e.rua + ', ' + e.numero + ' - ' + e.bairro + ', ' + e.cidade + '/' + e.estado;
    $('r-pag').value = PAGAMENTOS[pedido.pagamento] || '';
    if (!frete) definirFrete(digitos(e.cep));
  }

  function iniciar() {
    if (etapa !== 'dados' && !(pedido.dados && pedido.endereco)) return location.replace('finalizar.html');
    if (etapa === 'resumo' && !pedido.pagamento) return location.replace('pagamento.html');
    if (etapa === 'dados') iniciarDados();
    else if (etapa === 'pagamento') iniciarPagamento();
    else iniciarResumo();
    renderResumo();
  }

  fetch('../Dados/produtos.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (produtos) {
      itens = C.ler().map(function (i) {
        var p = produtos.filter(function (x) { return String(x.id) === String(i.id); })[0];
        return { p: p, qtd: i.qtd };
      }).filter(function (x) { return x.p; });
      if (!itens.length) return location.replace('carrinho.html');
      iniciar();
    })
    .catch(function () {
      document.querySelector('main').innerHTML = '<p class="vazio">Não foi possível carregar produtos.json. Se você abriu o arquivo direto no navegador, rode um servidor local (por exemplo, a extensão Live Server do VS Code).</p>';
    });
})();
