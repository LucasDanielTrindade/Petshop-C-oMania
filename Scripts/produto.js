// Página de um produto: foto, preço, estoque, quantidade e "adicionar ao carrinho".
// O produto é escolhido pelo endereço: produto.html?id=4

import { ARTES } from './artes.js';
import { carregarProdutos, MENSAGEM_ERRO_SERVIDOR } from './dados.js';
import { adicionarAoCarrinho } from './cart.js';
import { ROTAS, urlProdutosDaCategoria } from './rotas.js';
import { formatarMoeda, formatarNota, calcularParcela, limitar } from './utils.js';

const raiz = document.querySelector('#produto');
const migalhas = document.querySelector('#crumbs');
const id = Number(new URLSearchParams(location.search).get('id'));

const NOMES_DAS_CLASSES = {
    racoes: 'Rações',
    petiscos: 'Petiscos',
    brinquedos: 'Brinquedos',
    acessorios: 'Acessórios',
    higiene: 'Higiene'
};

const CHAMADA = 'Qualidade e carinho em cada detalhe. Uma escolha especial para trazer mais bem-estar à rotina do seu melhor amigo.';

const mostrarMensagem = (mensagem) => {
    raiz.innerHTML = `<p class="vazio">${mensagem} <a href="${ROTAS.produtos}">Voltar aos produtos</a></p>`;
};

const criarImagem = (produto) => {
    if (ARTES[produto.imagem]) return `<svg viewBox="0 0 400 300" aria-hidden="true">${ARTES[produto.imagem]}</svg>`;
    if (produto.imagem) return `<img src="${produto.imagem}" alt="${produto.nome}">`;
    return '';
};

// Liga os botões de quantidade e de carrinho (só existem depois de montar a página)
const ligarCompra = (produto, maximo) => {
    const campoQuantidade = raiz.querySelector('#qtd');
    const mensagem = raiz.querySelector('#aviso');

    const lerQuantidade = () => limitar(Math.floor(Number(campoQuantidade.value)) || 1, 1, maximo);

    raiz.querySelector('#menos').addEventListener('click', () => {
        campoQuantidade.value = Math.max(1, lerQuantidade() - 1);
    });

    raiz.querySelector('#mais').addEventListener('click', () => {
        campoQuantidade.value = Math.min(maximo, lerQuantidade() + 1);
    });

    campoQuantidade.addEventListener('change', () => {
        campoQuantidade.value = lerQuantidade();
    });

    raiz.querySelector('#add').addEventListener('click', () => {
        const quantidade = lerQuantidade();
        campoQuantidade.value = quantidade;

        mensagem.textContent = adicionarAoCarrinho(produto.id, quantidade)
            ? `${quantidade} × ${produto.nome} adicionado ao carrinho.`
            : 'Não foi possível salvar o carrinho neste navegador.';
    });
};

const montarProduto = (produto) => {
    const { nome, preco, classe } = produto;
    const precoAntigo = Number(produto.preco_antigo) || 0;
    const estoque = produto.estoque === undefined ? 99 : Number(produto.estoque);
    const disponivel = estoque > 0;
    const maximo = Math.min(estoque, 99);
    const nota = formatarNota(produto.nota);
    const desativar = disponivel ? '' : 'disabled';

    const textoEstoque = disponivel
        ? '<p class="estoque"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Em estoque - pronto para envio</p>'
        : '<p class="estoque off">Produto indisponível no momento</p>';

    const textoPrecoAntigo = precoAntigo > preco ? `<s class="antigo">${formatarMoeda(precoAntigo)}</s>` : '';
    const textoParcela = preco >= 30 ? `<span class="parc">Ou 3x de ${formatarMoeda(calcularParcela(preco))}</span>` : '';

    document.title = `${nome} | CãoMania PetShop`;

    if (migalhas) {
        migalhas.innerHTML = `<a href="${ROTAS.principal}">Início</a> &gt; <a href="${urlProdutosDaCategoria(classe)}">${NOMES_DAS_CLASSES[classe] || classe}</a>`;
    }

    raiz.innerHTML = `
        <article class="detalhe">
            <div class="foto">${criarImagem(produto)}</div>
            <div class="dados">
                <h1>${nome}</h1>
                <div class="rate">
                    <span class="stars" style="--v:${produto.nota}" role="img" aria-label="Nota ${nota} de 5">★★★★★</span>
                    <span>${nota} - ${produto.avaliacoes} avaliações</span>
                </div>
                <p class="chamada">${CHAMADA}</p>
                <p class="descricao">${produto.descricao}</p>
                ${textoEstoque}
                <p class="precos">${textoPrecoAntigo}<span class="preco">${formatarMoeda(preco)}</span>${textoParcela}</p>
                <div class="compra">
                    <div class="qtd" role="group" aria-label="Quantidade">
                        <button id="menos" type="button" aria-label="Diminuir quantidade" ${desativar}>−</button>
                        <input id="qtd" type="number" min="1" max="${maximo}" value="1" inputmode="numeric" aria-label="Quantidade" ${desativar}>
                        <button id="mais" type="button" aria-label="Aumentar quantidade" ${desativar}>+</button>
                    </div>
                    <button id="add" class="btn-add" type="button" ${desativar}>Adicionar ao carrinho</button>
                </div>
                <p class="aviso" id="aviso" role="status" aria-live="polite"></p>
            </div>
        </article>`;

    ligarCompra(produto, maximo);
};

carregarProdutos()
    .then((produtos) => {
        const produto = produtos.find((item) => item.id === id);

        if (produto) montarProduto(produto);
        else mostrarMensagem('Produto não encontrado.');
    })
    .catch((erro) => {
        console.error(erro);
        mostrarMensagem(MENSAGEM_ERRO_SERVIDOR);
    });
