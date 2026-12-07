// Leitura e gravação no navegador (localStorage).
// Fica separado do restante porque mexe no navegador (efeito colateral).

export const CHAVES = {
    carrinho: 'caomania_carrinho',
    pedido: 'caomania_pedido',
    frete: 'caomania_frete',
    ultimoPedido: 'caomania_ultimo_pedido'
};

export const lerDoNavegador = (chave, padrao) => {
    try {
        const texto = localStorage.getItem(chave);
        return texto === null ? padrao : JSON.parse(texto);
    } catch (erro) {
        return padrao;
    }
};

export const salvarNoNavegador = (chave, valor) => {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch (erro) {
        return false;
    }
};

export const apagarDoNavegador = (chave) => {
    try {
        localStorage.removeItem(chave);
    } catch (erro) {
        // sem acesso ao armazenamento: não há o que apagar
    }
};
