// Carrega a lista de produtos do arquivo Dados/produtos.json.

export const MENSAGEM_ERRO_SERVIDOR =
    'Não foi possível carregar produtos.json. Se você abriu o arquivo direto no navegador, rode um servidor local (por exemplo, a extensão Live Server do VS Code).';

export const carregarProdutos = () =>
    fetch('../Dados/produtos.json', { cache: 'no-cache' }).then((resposta) => {
        if (!resposta.ok) throw new Error(resposta.status);
        return resposta.json();
    });
