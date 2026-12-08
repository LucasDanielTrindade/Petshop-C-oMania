(function () {
    'use strict';
  
  
    var ARTES = window.ARTES_PRODUTOS || {};
    var ROTULOS = { racoes: 'Rações', petiscos: 'Petiscos', brinquedos: 'Brinquedos', acessorios: 'Acessórios', higiene: 'Higiene' };
    var CHAMADA = 'Qualidade e carinho em cada detalhe. Uma escolha especial para trazer mais bem-estar à rotina do seu melhor amigo.';
  
  
    var raiz = document.getElementById('produto');
    var crumbs = document.getElementById('crumbs');
    var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    var id = Number(new URLSearchParams(location.search).get('id'));
  
  
    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function aviso(msg) {
      raiz.innerHTML = '<p class="vazio">' + msg + ' <a href="../PaginaProdutos/produtos.html">Voltar aos produtos</a></p>';
    }
    function imagem(p) {
      if (ARTES[p.imagem]) return '<svg viewBox="0 0 400 300" aria-hidden="true">' + ARTES[p.imagem] + '</svg>';
      if (p.imagem) return '<img src="' + esc(p.imagem) + '" alt="' + esc(p.nome) + '">';
      return '';
    }
    // Carrinho guardado no navegador (será lido pela página do carrinho).
    function salvar(produtoId, qtd) {
      try {
        var c = JSON.parse(localStorage.getItem('caomania_carrinho') || '[]');
        var item = c.filter(function (x) { return x.id === produtoId; })[0];
        if (item) item.qtd = Math.min(99, item.qtd + qtd); else c.push({ id: produtoId, qtd: qtd });
        localStorage.setItem('caomania_carrinho', JSON.stringify(c));
        return true;
      } catch (e) { return false; }
    }
  
  
    function montar(p) {
      var preco = Number(p.preco);
      var antigo = Number(p.preco_antigo) || 0;
      var estoque = p.estoque === undefined ? 99 : Number(p.estoque);
      var disponivel = estoque > 0;
      var max = Math.min(estoque, 99);
      var nota = Number(p.nota) || 0;
      var notaTxt = nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      var off = disponivel ? '' : ' disabled';
  
  
      document.title = p.nome + ' | CãoMania PetShop';
      crumbs.innerHTML = '<a href="../PaginaPrincipal/index.html">Início</a> &gt; <a href="../PaginaProdutos/produtos.html?cat=' + encodeURIComponent(p.classe) + '">' +
        esc(ROTULOS[p.classe] || p.classe) + '</a>';
  
  
      raiz.innerHTML =
        '<article class="detalhe"><div class="foto">' + imagem(p) + '</div><div class="dados">' +
        '<h1>' + esc(p.nome) + '</h1>' +
        '<div class="rate"><span class="stars" style="--v:' + nota + '" role="img" aria-label="Nota ' + notaTxt + ' de 5">★★★★★</span>' +
        '<span>' + notaTxt + ' - ' + Number(p.avaliacoes || 0) + ' avaliações</span></div>' +
        '<p class="chamada">' + CHAMADA + '</p>' +
        '<p class="descricao">' + esc(p.descricao || '') + '</p>' +
        (disponivel
          ? '<p class="estoque"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Em estoque - pronto para envio</p>'
          : '<p class="estoque off">Produto indisponível no momento</p>') +
        '<p class="precos">' + (antigo > preco ? '<s class="antigo">' + moeda.format(antigo) + '</s>' : '') +
        '<span class="preco">' + moeda.format(preco) + '</span>' +
        (preco >= 30 ? '<span class="parc">Ou 3x de ' + moeda.format(preco / 3) + '</span>' : '') + '</p>' +
        '<div class="compra"><div class="qtd" role="group" aria-label="Quantidade">' +
        '<button id="menos" type="button" aria-label="Diminuir quantidade"' + off + '>−</button>' +
        '<input id="qtd" type="number" min="1" max="' + max + '" value="1" inputmode="numeric" aria-label="Quantidade"' + off + '>' +
        '<button id="mais" type="button" aria-label="Aumentar quantidade"' + off + '>+</button></div>' +
        '<button id="add" class="btn-add" type="button"' + off + '>Adicionar ao carrinho</button></div>' +
        '<p class="aviso" id="aviso" role="status" aria-live="polite"></p>' +
        '</div></article>';
  
  
      var qtd = raiz.querySelector('#qtd'), msg = raiz.querySelector('#aviso');
      function ler() {
        var n = parseInt(qtd.value, 10);
        if (isNaN(n) || n < 1) n = 1;
        return Math.min(n, max);
      }
      raiz.querySelector('#menos').addEventListener('click', function () { qtd.value = Math.max(1, ler() - 1); });
      raiz.querySelector('#mais').addEventListener('click', function () { qtd.value = Math.min(max, ler() + 1); });
      qtd.addEventListener('change', function () { qtd.value = ler(); });
      raiz.querySelector('#add').addEventListener('click', function () {
        var n = ler();
        qtd.value = n;
        msg.textContent = salvar(p.id, n)
          ? n + ' × ' + p.nome + ' adicionado ao carrinho.'
          : 'Não foi possível salvar o carrinho neste navegador.';
      });
    }
  
  
    fetch('../Dados/produtos.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (lista) {
        var p = lista.filter(function (x) { return x.id === id; })[0];
        if (!p) return aviso('Produto não encontrado.');
        montar(p);
      })
      .catch(function () {
        aviso('Não foi possível carregar produtos.json. Se você abriu o arquivo direto no navegador, rode um servidor local (por exemplo, a extensão Live Server do VS Code).');
      });
  })();