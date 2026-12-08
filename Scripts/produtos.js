(function () {
    'use strict';
  
  
    var ARTES = window.ARTES_PRODUTOS || {};
  
  
    // Grupos de categoria (o filtro "Alimentos" reúne rações e petiscos).
    var CATEGORIAS = {
      alimentos: ['racoes', 'petiscos'], racoes: ['racoes'], petiscos: ['petiscos'],
      brinquedos: ['brinquedos'], acessorios: ['acessorios'], higiene: ['higiene']
    };
    // Palavras extras usadas só na busca.
    var ROTULOS = {
      racoes: 'Rações Ração Alimentos Alimento', petiscos: 'Petiscos Petisco Alimentos Alimento',
      brinquedos: 'Brinquedos Brinquedo', acessorios: 'Acessórios Acessório', higiene: 'Higiene'
    };
    var PUBLICO = { cachorro: 'cachorro cachorros cão cães', gato: 'gato gatos' };
    var PETS = ['todos', 'cachorro', 'gato'];
  
  
    var form = document.getElementById('filtros');
    var busca = document.querySelector('.search');
    var campo = busca.querySelector('input[name="q"]');
    var grid = document.getElementById('grid');
    var vazio = document.getElementById('vazio');
    var status = document.getElementById('status');
    var aviso = document.getElementById('aviso');
    var moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    var produtos = [];
    var estado = { pet: 'todos', cat: 'todos', q: '' };
  
  
    function norm(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function termos() { return norm(estado.q).split(/\s+/).filter(Boolean); }
  
  
    function combina(p) {
      if (estado.pet !== 'todos' && (p.pets || []).indexOf(estado.pet) < 0) return false;
      if (estado.cat !== 'todos' && CATEGORIAS[estado.cat].indexOf(p.classe) < 0) return false;
      return termos().every(function (t) {
        return p._busca.indexOf(t) > -1 ||
          (t.length > 3 && t.slice(-1) === 's' && p._busca.indexOf(t.slice(0, -1)) > -1);
      });
    }
  
  
    function imagem(p) {
      if (ARTES[p.imagem]) return '<svg viewBox="0 0 400 300" aria-hidden="true">' + ARTES[p.imagem] + '</svg>';
      if (p.imagem) return '<img src="' + esc(p.imagem) + '" alt="' + esc(p.nome) + '" loading="lazy">';
      return '';
    }
  
  
    function card(p) {
      var nota = Number(p.nota) || 0;
      var notaTxt = nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      var parcela = p.preco >= 30 ? '<span class="parc">ou 3x de ' + moeda.format(p.preco / 3) + '</span>' : '';
      return '<li><article class="card"><div class="pic">' + imagem(p) + '</div><div class="info">' +
        '<h3 class="nome"><a href="../PaginaProduto/produto.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.nome) + '</a></h3>' +
        '<div class="rate"><span class="stars" style="--v:' + nota + '" role="img" aria-label="Nota ' + notaTxt + ' de 5">★★★★★</span>' +
        '<span>' + notaTxt + ' - ' + Number(p.avaliacoes || 0) + ' avaliações</span></div>' +
        '<div class="buy"><p><span class="preco">' + moeda.format(p.preco) + '</span>' + parcela + '</p>' +
        '<button class="add" type="button" data-id="' + p.id + '" aria-label="Adicionar ' + esc(p.nome) + ' ao carrinho">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h3l2.4 10.5h10.2l2-7.5H6.5"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg></button></div>' +
        '</div></article></li>';
    }
  
  
    function render() {
      var lista = produtos.filter(combina);
      grid.innerHTML = lista.map(card).join('');
      var n = lista.length;
      status.textContent = n + (n === 1 ? ' produto' : ' produtos') + (estado.q ? ' para “' + estado.q + '”' : '');
      vazio.hidden = n > 0;
      vazio.textContent = estado.q
        ? 'Nenhum produto encontrado para “' + estado.q + '”.'
        : 'Nenhum produto encontrado com esses filtros.';
    }
  
  
    function atualizarURL() {
      var ps = new URLSearchParams();
      if (estado.pet !== 'todos') ps.set('pet', estado.pet);
      if (estado.cat !== 'todos') ps.set('cat', estado.cat);
      if (estado.q) ps.set('q', estado.q);
      var qs = ps.toString();
      try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) {}
    }
    function atualizar() { render(); atualizarURL(); }
  
  
    // Estado inicial vindo da URL (?pet=...&cat=...&q=...)
    var ps = new URLSearchParams(location.search);
    var pet = ps.get('pet'), cat = ps.get('cat');
    estado.pet = PETS.indexOf(pet) > -1 ? pet : 'todos';
    estado.cat = cat && CATEGORIAS.hasOwnProperty(cat) ? cat : 'todos';
    estado.q = (ps.get('q') || '').trim();
    form.elements.pet.value = estado.pet;
    form.elements.cat.value = estado.cat;
    campo.value = estado.q;
  
  
    var timerAviso;
    function mostrarAviso(msg, comLink) {
      clearTimeout(timerAviso);
      aviso.innerHTML = esc(msg) + (comLink ? ' <a href="../PaginaCarrinho/carrinho.html">Ver carrinho</a>' : '');
      aviso.classList.add('on');
      timerAviso = setTimeout(function () { aviso.classList.remove('on'); aviso.innerHTML = ''; }, 4000);
    }
  
  
    // Botão de carrinho de cada card: adiciona 1 unidade do produto ao carrinho.
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.add');
      if (!b) return;
      var p = produtos.filter(function (x) { return String(x.id) === b.dataset.id; })[0];
      if (!p) return;
      if (!window.Carrinho) {
        mostrarAviso('Carrinho indisponível: confira se o cart.js está carregado antes do produtos.js.', false);
        return;
      }
      if (window.Carrinho.adicionar(p.id, 1)) {
        mostrarAviso(p.nome + ' adicionado ao carrinho.', true);
        b.classList.add('ok');
        setTimeout(function () { b.classList.remove('ok'); }, 1200);
      } else {
        mostrarAviso('Não foi possível salvar o carrinho neste navegador.', false);
      }
    });
    form.addEventListener('change', function () {
      estado.pet = form.elements.pet.value;
      estado.cat = form.elements.cat.value;
      atualizar();
    });
    form.querySelector('.clear').addEventListener('click', function () {
      form.reset();
      estado.pet = 'todos';
      estado.cat = 'todos';
      atualizar();
    });
    campo.addEventListener('input', function () { estado.q = campo.value.trim(); atualizar(); });
    busca.addEventListener('submit', function (e) { e.preventDefault(); estado.q = campo.value.trim(); atualizar(); });
    busca.addEventListener('reset', function () { setTimeout(function () { estado.q = ''; atualizar(); }, 0); });
  
  
    fetch('../Dados/produtos.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (dados) {
        produtos = dados.map(function (p) {
          p._busca = norm([p.nome, p.descricao, ROTULOS[p.classe] || p.classe,
            (p.pets || []).map(function (x) { return PUBLICO[x] || x; }).join(' ')].join(' '));
          return p;
        });
        render();
      })
      .catch(function () {
        status.textContent = '';
        vazio.hidden = false;
        vazio.textContent = 'Não foi possível carregar produtos.json. Se você abriu o arquivo direto no navegador, rode um servidor local (por exemplo, a extensão Live Server do VS Code).';
      });
  })();