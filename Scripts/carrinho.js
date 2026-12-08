(function () {
    'use strict';


    var ARTES = window.ARTES_PRODUTOS || {};
    var C = window.Carrinho;
    var FRETE_PADRAO = 14.9;              // entrega padrão (wireframe: R$ 14,90, 3 a 7 dias úteis)
    var PRAZO = '3 a 7 dias úteis';
    var CHAVE_FRETE = 'caomania_frete';   // lido depois pela página de finalizar pedido


    var raiz = document.getElementById('carrinho');
    var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    var produtos = [];
    var calculando = false;
    var erroCep = '';
    var frete = lerFrete();


    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function lerFrete() {
        try { var f = JSON.parse(localStorage.getItem(CHAVE_FRETE) || 'null'); return f && f.valor > 0 ? f : null; }
        catch (e) { return null; }
    }
    function gravarFrete(f) {
        try { if (f) localStorage.setItem(CHAVE_FRETE, JSON.stringify(f)); else localStorage.removeItem(CHAVE_FRETE); } catch (e) { }
    }
    function achar(id) { return produtos.filter(function (p) { return String(p.id) === String(id); })[0]; }
    function maximo(p) { var e = p.estoque === undefined ? 99 : Number(p.estoque); return Math.max(1, Math.min(e, 99)); }
    function imagem(p) {
        if (ARTES[p.imagem]) return '<svg viewBox="0 0 400 300" aria-hidden="true">' + ARTES[p.imagem] + '</svg>';
        if (p.imagem) return '<img src="' + esc(p.imagem) + '" alt="">';
        return '';
    }


    var ICONES = {
        caminhao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg>',
        carrinho: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h3l2.4 10.5h10.2l2-7.5H6.5"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M10 9.5l2 2 3.5-3.5"/></svg>',
        x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'
    };


    function render(foco) {
        var itens = C.ler().map(function (i) { return { p: achar(i.id), qtd: i.qtd }; })
            .filter(function (x) { return x.p; });


        if (!itens.length) {
            raiz.innerHTML = '<div class="vazio-cart"><p>Seu carrinho está vazio.</p><a class="cb pri" href="../PaginaProdutos/produtos.html">Ver produtos</a></div>';
            return;
        }


        var subtotal = 0, n = 0;
        var lis = itens.map(function (x) {
            var max = maximo(x.p), q = Math.min(x.qtd, max);
            if (q !== x.qtd) C.definir(x.p.id, q);
            subtotal += x.p.preco * q; n += q;
            var url = '../PaginaProduto/produto.html?id=' + encodeURIComponent(x.p.id);
            return '<li class="item" data-id="' + x.p.id + '">' +
                '<a class="thumb" href="' + url + '" tabindex="-1" aria-hidden="true">' + imagem(x.p) + '</a>' +
                '<div class="det"><a class="nome-item" href="' + url + '">' + esc(x.p.nome) + '</a>' +
                '<span class="unit">' + moeda.format(x.p.preco) + '</span>' +
                '<button class="lnk" type="button" data-acao="remover" aria-label="Remover ' + esc(x.p.nome) + ' do carrinho">Remover</button></div>' +
                '<div class="qtd-col"><div class="qtd" role="group" aria-label="Quantidade de ' + esc(x.p.nome) + '">' +
                '<button type="button" data-acao="menos" aria-label="Diminuir quantidade"' + (q <= 1 ? ' disabled' : '') + '>−</button>' +
                '<input class="qin" type="number" min="1" max="' + max + '" value="' + q + '" inputmode="numeric" aria-label="Quantidade">' +
                '<button type="button" data-acao="mais" aria-label="Aumentar quantidade"' + (q >= max ? ' disabled' : '') + '>+</button></div>' +
                (q > 1 ? '<span class="linha">Total do item: ' + moeda.format(x.p.preco * q) + '</span>' : '') + '</div></li>';
        }).join('');


        var total = subtotal + (frete ? frete.valor : 0);
        var freteHtml = frete
            ? moeda.format(frete.valor) + '<span class="prazo">Prazo de ' + PRAZO + '</span><button class="lnk" type="button" data-acao="calcular">Alterar CEP</button>'
            : (calculando ? '' : '<button class="lnk" type="button" data-acao="calcular">Calcular</button>');
        var cepHtml = calculando
            ? '<form class="cep" id="cepForm" novalidate><label class="sr" for="cep">CEP</label>' +
            '<input id="cep" inputmode="numeric" maxlength="9" placeholder="00000-000" autocomplete="postal-code"><button type="submit">OK</button></form>' +
            '<p class="erro" id="erro" role="alert">' + esc(erroCep) + '</p>'
            : '';


        raiz.innerHTML =
            '<div class="cart-grid"><section aria-label="Itens do carrinho"><ul class="lista">' + lis + '</ul></section>' +
            '<aside class="resumo-pedido" aria-labelledby="res-t"><h2 id="res-t">Resumo do pedido</h2><dl>' +
            '<div class="lin"><dt>Subtotal (' + n + (n === 1 ? ' item' : ' itens') + ')</dt><dd>' + moeda.format(subtotal) + '</dd></div>' +
            '<div class="lin"><dt>' + ICONES.caminhao + 'Frete</dt><dd>' + freteHtml + '</dd></div></dl>' + cepHtml +
            '<p class="total"><span>TOTAL</span><strong>' + moeda.format(total) + '</strong></p>' +
            '<a class="cb pri" href="../PaginaFinalizar/finalizar.html">' + ICONES.carrinho + 'Continuar</a>' +
            '<button class="cb sec" type="button" data-acao="cancelar">' + ICONES.x + 'Cancelar</button></aside></div>';


        if (calculando) { var c = raiz.querySelector('#cep'); if (c) c.focus(); }
        else if (foco) {
            var li = raiz.querySelector('.item[data-id="' + foco.id + '"]');
            var alvo = li && (li.querySelector('[data-acao="' + foco.acao + '"]:not(:disabled)') || li.querySelector('.qin'));
            if (alvo) alvo.focus();
        }
    }


    function atual(id) {
        var i = C.ler().filter(function (x) { return String(x.id) === String(id); })[0];
        return i ? i.qtd : 1;
    }
    function definir(id, q, acao) {
        var p = achar(id);
        if (!p) return;
        C.definir(id, Math.max(1, Math.min(maximo(p), q)));
        render({ id: id, acao: acao });
    }


    raiz.addEventListener('click', function (e) {
        var b = e.target.closest('[data-acao]');
        if (!b) return;
        var acao = b.dataset.acao, li = b.closest('.item'), id = li && li.dataset.id;
        if (acao === 'mais') definir(id, atual(id) + 1, 'mais');
        else if (acao === 'menos') definir(id, atual(id) - 1, 'menos');
        else if (acao === 'remover') { C.remover(id); render(); }
        else if (acao === 'calcular') { calculando = true; erroCep = ''; render(); }
        else if (acao === 'cancelar') {
            if (window.confirm('Cancelar o pedido e esvaziar o carrinho?')) {
                C.limpar(); frete = null; gravarFrete(null); calculando = false; render();
            }
        }
    });


    raiz.addEventListener('change', function (e) {
        if (!e.target.classList || !e.target.classList.contains('qin')) return;
        var li = e.target.closest('.item');
        definir(li.dataset.id, parseInt(e.target.value, 10) || 1, 'mais');
    });


    raiz.addEventListener('input', function (e) {
        if (e.target.id !== 'cep') return;
        var d = e.target.value.replace(/\D/g, '').slice(0, 8);
        e.target.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
    });


    raiz.addEventListener('submit', function (e) {
        if (e.target.id !== 'cepForm') return;
        e.preventDefault();
        var d = raiz.querySelector('#cep').value.replace(/\D/g, '');
        if (d.length !== 8) { erroCep = 'Digite um CEP válido com 8 números.'; render(); return; }
        frete = { cep: d, valor: FRETE_PADRAO };
        gravarFrete(frete);
        calculando = false; erroCep = '';
        render();
    });


    fetch('../Dados/produtos.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (dados) { produtos = dados; render(); })
        .catch(function () {
            raiz.innerHTML = '<p class="vazio">Não foi possível carregar produtos.json. Se você abriu o arquivo direto no navegador, rode um servidor local (por exemplo, a extensão Live Server do VS Code).</p>';
        });
})();