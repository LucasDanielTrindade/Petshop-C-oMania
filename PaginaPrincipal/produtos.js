(function () {
  'use strict';

  // Ilustrações (SVG) usadas quando "imagem" no JSON é uma chave daqui.
  // Se "imagem" for um caminho de arquivo (ex.: "img/racao.jpg"), a foto é usada no lugar.
  var ARTES = {
    racao: '<path d="M140 40h120l16 36v174H124V76z" fill="#3F402B"/><path d="M124 76h152" stroke="#D5CAB3" stroke-width="5"/><use href="#paw" x="168" y="108" width="64" height="64" fill="#F6F2E8"/><path d="M60 218h140c0 28-26 40-70 40s-70-12-70-40z" fill="#6F7452"/><ellipse cx="130" cy="218" rx="70" ry="15" fill="#848C66"/>',
    petisco: '<g transform="rotate(-25 200 150)" fill="#848C66"><rect x="110" y="136" width="180" height="28" rx="14"/><circle cx="110" cy="132" r="24"/><circle cx="110" cy="168" r="24"/><circle cx="290" cy="132" r="24"/><circle cx="290" cy="168" r="24"/></g>',
    bola: '<circle cx="200" cy="150" r="92" fill="#848C66"/><path d="M128 92c38 20 38 96 0 116M272 92c-38 20-38 96 0 116" stroke="#F6F2E8" stroke-width="6" fill="none"/><use href="#paw" x="176" y="126" width="48" height="48" fill="#F6F2E8"/>',
    pelucia: '<path d="M110 178c-40 0-60 28-92 18" stroke="#6F7452" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="175" rx="96" ry="62" fill="#848C66"/><circle cx="262" cy="118" r="26" fill="#6F7452"/><circle cx="262" cy="118" r="13" fill="#D5CAB3"/><circle cx="304" cy="128" r="22" fill="#6F7452"/><circle cx="304" cy="128" r="11" fill="#D5CAB3"/><circle cx="322" cy="170" r="9" fill="#252620"/><circle cx="292" cy="158" r="6" fill="#252620"/>',
    corda: '<path d="M70 220C120 120 170 250 220 160S300 110 340 90" stroke="#6F7452" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M70 220C120 120 170 250 220 160S300 110 340 90" stroke="#3F402B" stroke-width="22" stroke-dasharray="6 14" fill="none"/><circle cx="66" cy="222" r="26" fill="#3F402B"/><circle cx="342" cy="88" r="26" fill="#3F402B"/>',
    shampoo: '<rect x="150" y="110" width="100" height="150" rx="16" fill="#3F402B"/><rect x="182" y="72" width="36" height="40" rx="6" fill="#6F7452"/><path d="M200 72V52h34" stroke="#6F7452" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="164" y="150" width="72" height="70" rx="10" fill="#D5CAB3"/><use href="#paw" x="180" y="158" width="40" height="40" fill="#3F402B"/><g fill="none" stroke="#3F402B" stroke-width="4"><circle cx="110" cy="120" r="14"/><circle cx="95" cy="170" r="8"/><circle cx="292" cy="150" r="10"/></g>',
    escova: '<g transform="rotate(-20 200 160)"><rect x="70" y="145" width="170" height="34" rx="17" fill="#3F402B"/><rect x="225" y="100" width="116" height="124" rx="16" fill="#6F7452"/><g fill="#D5CAB3"><circle cx="255" cy="132" r="7"/><circle cx="283" cy="132" r="7"/><circle cx="311" cy="132" r="7"/><circle cx="255" cy="162" r="7"/><circle cx="283" cy="162" r="7"/><circle cx="311" cy="162" r="7"/><circle cx="255" cy="192" r="7"/><circle cx="283" cy="192" r="7"/><circle cx="311" cy="192" r="7"/></g></g>',
    coleira: '<ellipse cx="200" cy="150" rx="132" ry="74" fill="#3F402B"/><ellipse cx="200" cy="150" rx="108" ry="52" fill="#ECE5D4"/><rect x="178" y="206" width="44" height="26" rx="5" fill="#6F7452"/><circle cx="200" cy="254" r="28" fill="#848C66"/><use href="#paw" x="186" y="240" width="28" height="28" fill="#F6F2E8"/>',
    cama: '<path d="M46 178c0-62 62-94 154-94s154 32 154 94c0 42-62 70-154 70S46 220 46 178z" fill="#6F7452"/><ellipse cx="200" cy="186" rx="112" ry="42" fill="#D5CAB3"/><use href="#paw" x="66" y="176" width="30" height="30" fill="#F6F2E8"/><use href="#paw" x="304" y="176" width="30" height="30" fill="#F6F2E8"/><use href="#paw" x="185" y="222" width="30" height="30" fill="#F6F2E8"/>',
    arranhador: '<rect x="108" y="248" width="184" height="20" rx="7" fill="#3F402B"/><rect x="182" y="104" width="36" height="146" fill="#D5CAB3"/><path d="M182 134h36M182 160h36M182 186h36M182 212h36" stroke="#848C66" stroke-width="5"/><rect x="120" y="82" width="160" height="26" rx="11" fill="#3F402B"/><circle cx="262" cy="60" r="16" fill="#848C66"/>'
  };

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
      '<h3 class="nome">' + esc(p.nome) + '</h3>' +
      '<div class="rate"><span class="stars" style="--v:' + nota + '" role="img" aria-label="Nota ' + notaTxt + ' de 5">★★★★★</span>' +
      '<span>' + notaTxt + ' - ' + Number(p.avaliacoes || 0) + ' avaliações</span></div>' +
      '<div class="buy"><p><span class="preco">' + moeda.format(p.preco) + '</span>' + parcela + '</p>' +
      '<button class="add" type="button" aria-label="Adicionar ' + esc(p.nome) + ' ao carrinho">' +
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

  fetch('produtos.json', { cache: 'no-cache' })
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
