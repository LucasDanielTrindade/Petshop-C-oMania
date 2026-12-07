// Página de produtos: lista, filtros, busca e botão "adicionar ao carrinho".
// Os produtos vêm de Dados/produtos.json.

import { ARTES } from './artes.js';
import { carregarProdutos, MENSAGEM_ERRO_SERVIDOR } from './dados.js';
import { adicionarAoCarrinho } from './cart.js';
import { ROTAS, urlProduto } from './rotas.js';
import { formatarMoeda, formatarNota, calcularParcela, normalizarTexto } from './utils.js';

// ----- Elementos da página -----
const formulario = document.querySelector('#filtros');
const busca = document.querySelector('.search');
const campoBusca = busca.querySelector('input[name="q"]');
const grid = document.querySelector('#grid');
const mensagemVazio = document.querySelector('#vazio');
const resumo = document.querySelector('#status');
const aviso = document.querySelector('#aviso');

// ----- Dados fixos -----
// "Alimentos" reúne rações e petiscos
const CATEGORIAS = {
    alimentos: ['racoes', 'petiscos'],
    racoes: ['racoes'],
    petiscos: ['petiscos'],
    brinquedos: ['brinquedos'],
    acessorios: ['acessorios'],
    higiene: ['higiene']
};

// Palavras extras, só para a busca encontrar mais resultados
const PALAVRAS_DA_CLASSE = {
    racoes: 'Rações Ração Alimentos Alimento',
    petiscos: 'Petiscos Petisco Alimentos Alimento',
    brinquedos: 'Brinquedos Brinquedo',
    acessorios: 'Acessórios Acessório',
    higiene: 'Higiene'
};

const PALAVRAS_DO_PET = {
    cachorro: 'cachorro cachorros cão cães',
    gato: 'gato gatos'
};

const PETS = ['todos', 'cachorro', 'gato'];

const ICONE_CARRINHO = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2.5 4h3l2.4 10.5h10.2l2-7.5H6.5"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>
    </svg>`;

// ----- Estado da página -----
let produtos = [];
let filtros = { pet: 'todos', cat: 'todos', q: '' };
let temporizadorAviso;

// ----- Funções que só calculam (não mexem na página) -----
const montarTextoDeBusca = (produto) =>
    normalizarTexto([
        produto.nome,
        produto.descricao,
        PALAVRAS_DA_CLASSE[produto.classe] || produto.classe,
        ...produto.pets.map((pet) => PALAVRAS_DO_PET[pet] || pet)
    ].join(' '));

// Aceita o termo no plural: "gatos" encontra "gato"
const termoCombina = (texto, termo) =>
    texto.includes(termo) || (termo.length > 3 && termo.endsWith('s') && texto.includes(termo.slice(0, -1)));

const produtoCombina = (produto) => {
    const { pet, cat, q } = filtros;

    if (pet !== 'todos' && !produto.pets.includes(pet)) return false;
    if (cat !== 'todos' && !CATEGORIAS[cat].includes(produto.classe)) return false;

    return normalizarTexto(q)
        .split(' ')
        .filter((termo) => termo !== '')
        .every((termo) => termoCombina(produto.textoBusca, termo));
};

// ----- Funções que montam o HTML (os dados vêm do nosso JSON) -----
const criarImagem = (produto) => {
    if (ARTES[produto.imagem]) return `<svg viewBox="0 0 400 300" aria-hidden="true">${ARTES[produto.imagem]}</svg>`;
    if (produto.imagem) return `<img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">`;
    return '';
};

const criarCard = (produto) => {
    const nota = formatarNota(produto.nota);
    const parcela = produto.preco >= 30
        ? `<span class="parc">ou 3x de ${formatarMoeda(calcularParcela(produto.preco))}</span>`
        : '';

    return `
        <li><article class="card">
            <div class="pic">${criarImagem(produto)}</div>
            <div class="info">
                <h3 class="nome"><a href="${urlProduto(produto.id)}">${produto.nome}</a></h3>
                <div class="rate">
                    <span class="stars" style="--v:${produto.nota}" role="img" aria-label="Nota ${nota} de 5">★★★★★</span>
                    <span>${nota} - ${produto.avaliacoes} avaliações</span>
                </div>
                <div class="buy">
                    <p><span class="preco">${formatarMoeda(produto.preco)}</span>${parcela}</p>
                    <button class="add" type="button" data-id="${produto.id}"
                        aria-label="Adicionar ${produto.nome} ao carrinho">${ICONE_CARRINHO}</button>
                </div>
            </div>
        </article></li>`;
};

// ----- Funções que mexem na página -----
const mostrarAviso = (mensagem, comLink) => {
    clearTimeout(temporizadorAviso);

    aviso.textContent = mensagem;

    if (comLink) {
        const link = document.createElement('a');
        link.href = ROTAS.carrinho;
        link.textContent = 'Ver carrinho';
        aviso.appendChild(link);
    }

    aviso.classList.add('on');
    temporizadorAviso = setTimeout(() => {
        aviso.classList.remove('on');
        aviso.textContent = '';
    }, 4000);
};

const adicionarProduto = (botao) => {
    const produto = produtos.find((item) => String(item.id) === botao.getAttribute('data-id'));
    if (!produto) return;

    if (adicionarAoCarrinho(produto.id, 1)) {
        mostrarAviso(`${produto.nome} adicionado ao carrinho.`, true);
        botao.classList.add('ok');
        setTimeout(() => botao.classList.remove('ok'), 1200);
    } else {
        mostrarAviso('Não foi possível salvar o carrinho neste navegador.', false);
    }
};

const mostrarProdutos = () => {
    const lista = produtos.filter(produtoCombina);
    const quantidade = lista.length;

    grid.innerHTML = lista.map(criarCard).join('');

    // Os botões foram recriados, então ligamos o clique de novo
    grid.querySelectorAll('.add').forEach((botao) => {
        botao.addEventListener('click', () => adicionarProduto(botao));
    });

    const palavra = quantidade === 1 ? 'produto' : 'produtos';
    resumo.textContent = filtros.q
        ? `${quantidade} ${palavra} para “${filtros.q}”`
        : `${quantidade} ${palavra}`;

    mensagemVazio.hidden = quantidade > 0;
    mensagemVazio.textContent = filtros.q
        ? `Nenhum produto encontrado para “${filtros.q}”.`
        : 'Nenhum produto encontrado com esses filtros.';
};

// Guarda os filtros na URL (?pet=gato&cat=higiene&q=shampoo) para poder compartilhar o link
const atualizarURL = () => {
    const parametros = new URLSearchParams();

    if (filtros.pet !== 'todos') parametros.set('pet', filtros.pet);
    if (filtros.cat !== 'todos') parametros.set('cat', filtros.cat);
    if (filtros.q) parametros.set('q', filtros.q);

    const texto = parametros.toString();

    try {
        history.replaceState(null, '', location.pathname + (texto ? `?${texto}` : ''));
    } catch (erro) {
        // alguns navegadores não deixam trocar a URL ao abrir o arquivo direto
    }
};

const atualizar = () => {
    mostrarProdutos();
    atualizarURL();
};

// Lê os filtros que vieram na URL (ex.: clique em uma categoria da página principal)
const lerFiltrosDaURL = () => {
    const parametros = new URLSearchParams(location.search);
    const pet = parametros.get('pet');
    const cat = parametros.get('cat');

    filtros = {
        pet: PETS.includes(pet) ? pet : 'todos',
        cat: Object.keys(CATEGORIAS).includes(cat) ? cat : 'todos',
        q: (parametros.get('q') || '').trim()
    };

    formulario.elements.pet.value = filtros.pet;
    formulario.elements.cat.value = filtros.cat;
    campoBusca.value = filtros.q;
};

// ----- Eventos -----
formulario.addEventListener('change', () => {
    filtros.pet = formulario.elements.pet.value;
    filtros.cat = formulario.elements.cat.value;
    atualizar();
});

formulario.querySelector('.clear').addEventListener('click', () => {
    formulario.reset();
    filtros.pet = 'todos';
    filtros.cat = 'todos';
    atualizar();
});

campoBusca.addEventListener('input', () => {
    filtros.q = campoBusca.value.trim();
    atualizar();
});

busca.addEventListener('submit', (evento) => {
    evento.preventDefault();
    filtros.q = campoBusca.value.trim();
    atualizar();
});

busca.addEventListener('reset', () => {
    // espera o navegador limpar o campo antes de atualizar a lista
    setTimeout(() => {
        filtros.q = '';
        atualizar();
    }, 0);
});

// ----- Início -----
lerFiltrosDaURL();

carregarProdutos()
    .then((dados) => {
        produtos = dados.map((produto) => ({ ...produto, textoBusca: montarTextoDeBusca(produto) }));
        mostrarProdutos();
    })
    .catch((erro) => {
        console.error(erro);
        resumo.textContent = '';
        mensagemVazio.hidden = false;
        mensagemVazio.textContent = MENSAGEM_ERRO_SERVIDOR;
    });
