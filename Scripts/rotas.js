// Endereços das páginas, num lugar só.
// Se uma pasta mudar de nome, é só ajustar aqui.

export const ROTAS = {
    principal: '../PaginaPrincipal/index.html',
    login: '../PaginaLogin/login.html',
    produtos: '../PaginaProdutos/produtos.html',
    produto: '../PaginaProduto/produto.html',
    servicos: '../PaginaServicos/servicos.html',
    agendamento: '../PaginaAgendamento/agendamento.html',
    carrinho: '../PaginaCarrinho/carrinho.html',
    finalizar: '../PaginaFinalizar/finalizar.html',
    pagamento: '../PaginaPagamento/pagamento.html',
    resumo: '../PaginaResumo/resumo.html',
    concluido: '../PaginaPedidoConcluido/pedido-concluido.html'
};

export const urlProduto = (id) => `${ROTAS.produto}?id=${id}`;
export const urlAgendamento = (servicoId) => `${ROTAS.agendamento}?servico=${servicoId}`;
export const urlProdutosDaCategoria = (categoria) => `${ROTAS.produtos}?cat=${categoria}`;
