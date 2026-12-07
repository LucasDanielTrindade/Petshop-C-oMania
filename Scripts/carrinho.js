// Página do carrinho: itens, quantidades, frete e resumo do pedido.

import { ARTES } from './artes.js';
import { carregarProdutos, MENSAGEM_ERRO_SERVIDOR } from './dados.js';
import { lerCarrinho, definirQuantidade, removerDoCarrinho, limparCarrinho } from './cart.js';
import { lerFrete, salvarFrete, apagarFrete, PRAZO_ENTREGA } from './pedido.js';
import { ROTAS, urlProduto } from './rotas.js';
import { apenasDigitos, formatarCep, formatarMoeda, arredondar, limitar } from './utils.js';

const raiz = document.querySelector('#carrinho');

const ICONES = {
    caminhao: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg>`,
    continuar: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h3l2.4 10.5h10.2l2-7.5H6.5"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M10 9.5l2 2 3.5-3.5"/></svg>`,
    cancelar: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>`
};

// ----- Estado da página -----
let produtos = [];
let frete = lerFrete();
let calculandoFrete = false;
let erroCep = '';

// ----- Funções que só calculam -----
const acharProduto = (id) => produtos.find((produto) => String(produto.id) === String(id));

// A quantidade nunca passa do estoque (nem de 99)
const maximoDoProduto = (produto) => {
    const estoque = produto.estoque === undefined ? 99 : Number(produto.estoque);
    return limitar(estoque, 1, 99);
};

// Junta o que está no carrinho (id e qtd) com os dados do produto
const obterItens = () =>
    lerCarrinho()
        .map((item) => ({ produto: acharProduto(item.id), qtd: item.qtd }))
        .filter((item) => item.produto);

// ----- Funções que montam o HTML -----
const criarImagem = (produto) => {
    if (ARTES[produto.imagem]) return `<svg viewBox="0 0 400 300" aria-hidden="true">${ARTES[produto.imagem]}</svg>`;
    if (produto.imagem) return `<img src="${produto.imagem}" alt="">`;
    return '';
};

const criarLinhaDoItem = ({ produto, qtd }) => {
    const maximo = maximoDoProduto(produto);
    const url = urlProduto(produto.id);
    const totalDoItem = qtd > 1 ? `<span class="linha">Total do item: ${formatarMoeda(produto.preco * qtd)}</span>` : '';

    return `
        <li class="item">
            <a class="thumb" href="${url}" tabindex="-1" aria-hidden="true">${criarImagem(produto)}</a>
            <div class="det">
                <a class="nome-item" href="${url}">${produto.nome}</a>
                <span class="unit">${formatarMoeda(produto.preco)}</span>
                <button class="lnk" type="button" data-acao="remover" data-id="${produto.id}"
                    aria-label="Remover ${produto.nome} do carrinho">Remover</button>
            </div>
            <div class="qtd-col">
                <div class="qtd" role="group" aria-label="Quantidade de ${produto.nome}">
                    <button type="button" data-acao="menos" data-id="${produto.id}" aria-label="Diminuir quantidade"
                        ${qtd <= 1 ? 'disabled' : ''}>−</button>
                    <input class="qin" type="number" min="1" max="${maximo}" value="${qtd}" data-id="${produto.id}"
                        inputmode="numeric" aria-label="Quantidade">
                    <button type="button" data-acao="mais" data-id="${produto.id}" aria-label="Aumentar quantidade"
                        ${qtd >= maximo ? 'disabled' : ''}>+</button>
                </div>
                ${totalDoItem}
            </div>
        </li>`;
};

const criarTextoDoFrete = () => {
    if (frete) {
        return `${formatarMoeda(frete.valor)}<span class="prazo">Prazo de ${PRAZO_ENTREGA}</span>
            <button class="lnk" type="button" data-acao="calcular">Alterar CEP</button>`;
    }
    return calculandoFrete ? '' : '<button class="lnk" type="button" data-acao="calcular">Calcular</button>';
};

const criarFormularioDoCep = () => {
    if (!calculandoFrete) return '';

    return `
        <form class="cep" id="cepForm" novalidate>
            <label class="visualmente-oculto sr" for="cep">CEP</label>
            <input id="cep" inputmode="numeric" maxlength="9" placeholder="00000-000" autocomplete="postal-code">
            <button type="submit">OK</button>
        </form>
        <p class="erro" id="erro" role="alert">${erroCep}</p>`;
};

// ----- Funções que mexem na página -----
const mostrarCarrinho = (foco) => {
    const itens = obterItens();

    if (itens.length === 0) {
        raiz.innerHTML = `
            <div class="vazio-cart">
                <p>Seu carrinho está vazio.</p>
                <a class="cb pri" href="${ROTAS.produtos}">Ver produtos</a>
            </div>`;
        return;
    }

    // Se o estoque diminuiu, ajusta a quantidade
    itens.forEach((item) => {
        const maximo = maximoDoProduto(item.produto);
        if (item.qtd > maximo) {
            item.qtd = maximo;
            definirQuantidade(item.produto.id, maximo);
        }
    });

    const subtotal = arredondar(itens.reduce((soma, item) => soma + item.produto.preco * item.qtd, 0));
    const quantidade = itens.reduce((soma, item) => soma + item.qtd, 0);
    const total = arredondar(subtotal + (frete ? frete.valor : 0));

    raiz.innerHTML = `
        <div class="cart-grid">
            <section aria-label="Itens do carrinho">
                <ul class="lista">${itens.map(criarLinhaDoItem).join('')}</ul>
            </section>
            <aside class="resumo-pedido" aria-labelledby="res-t">
                <h2 id="res-t">Resumo do pedido</h2>
                <dl>
                    <div class="lin"><dt>Subtotal (${quantidade} ${quantidade === 1 ? 'item' : 'itens'})</dt><dd>${formatarMoeda(subtotal)}</dd></div>
                    <div class="lin"><dt>${ICONES.caminhao}Frete</dt><dd>${criarTextoDoFrete()}</dd></div>
                </dl>
                ${criarFormularioDoCep()}
                <p class="total"><span>TOTAL</span><strong>${formatarMoeda(total)}</strong></p>
                <a class="cb pri" href="${ROTAS.finalizar}">${ICONES.continuar}Continuar</a>
                <button class="cb sec" type="button" data-acao="cancelar">${ICONES.cancelar}Cancelar</button>
            </aside>
        </div>`;

    ligarEventos();
    devolverFoco(foco);
};

// Depois de redesenhar, o foco volta para o botão que a pessoa estava usando
const devolverFoco = (foco) => {
    if (calculandoFrete) {
        const campoCep = raiz.querySelector('#cep');
        if (campoCep) campoCep.focus();
        return;
    }

    if (!foco) return;

    const botao = raiz.querySelector(`[data-acao="${foco.acao}"][data-id="${foco.id}"]:not(:disabled)`);
    const alternativa = raiz.querySelector(`.qin[data-id="${foco.id}"]`);

    if (botao) botao.focus();
    else if (alternativa) alternativa.focus();
};

const alterarQuantidade = (id, novaQuantidade, acao) => {
    const produto = acharProduto(id);
    if (!produto) return;

    definirQuantidade(id, limitar(novaQuantidade, 1, maximoDoProduto(produto)));
    mostrarCarrinho({ id, acao });
};

const quantidadeAtual = (id) => {
    const item = lerCarrinho().find((existente) => String(existente.id) === String(id));
    return item ? item.qtd : 1;
};

const cancelarPedido = () => {
    if (!confirm('Cancelar o pedido e esvaziar o carrinho?')) return;

    limparCarrinho();
    apagarFrete();
    frete = null;
    calculandoFrete = false;
    mostrarCarrinho();
};

const tratarAcao = (acao, id) => {
    if (acao === 'mais') alterarQuantidade(id, quantidadeAtual(id) + 1, 'mais');
    else if (acao === 'menos') alterarQuantidade(id, quantidadeAtual(id) - 1, 'menos');
    else if (acao === 'remover') {
        removerDoCarrinho(id);
        mostrarCarrinho();
    } else if (acao === 'calcular') {
        calculandoFrete = true;
        erroCep = '';
        mostrarCarrinho();
    } else if (acao === 'cancelar') {
        cancelarPedido();
    }
};

const enviarCep = (evento) => {
    evento.preventDefault();

    const cep = apenasDigitos(raiz.querySelector('#cep').value);

    if (cep.length !== 8) {
        erroCep = 'Digite um CEP válido com 8 números.';
    } else {
        frete = salvarFrete(cep);
        calculandoFrete = false;
        erroCep = '';
    }

    mostrarCarrinho();
};

// Como o HTML é recriado a cada mudança, os eventos são ligados de novo aqui
const ligarEventos = () => {
    raiz.querySelectorAll('[data-acao]').forEach((botao) => {
        botao.addEventListener('click', () => tratarAcao(botao.getAttribute('data-acao'), botao.getAttribute('data-id')));
    });

    raiz.querySelectorAll('.qin').forEach((campo) => {
        campo.addEventListener('change', () => {
            alterarQuantidade(campo.getAttribute('data-id'), Math.floor(Number(campo.value)) || 1, 'mais');
        });
    });

    const formularioCep = raiz.querySelector('#cepForm');

    if (formularioCep) {
        formularioCep.addEventListener('submit', enviarCep);
        raiz.querySelector('#cep').addEventListener('input', (evento) => {
            evento.target.value = formatarCep(evento.target.value);
        });
    }
};

// ----- Início -----
carregarProdutos()
    .then((dados) => {
        produtos = dados;
        mostrarCarrinho();
    })
    .catch((erro) => {
        console.error(erro);
        raiz.innerHTML = `<p class="vazio">${MENSAGEM_ERRO_SERVIDOR}</p>`;
    });
