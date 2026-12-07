// Carrinho de compras guardado no navegador.
// Cada item é { id, qtd }. Quem usa: produtos, produto, carrinho e checkout.

import { CHAVES, lerDoNavegador, salvarNoNavegador } from './storage.js';

const LIMITE_POR_ITEM = 99;

const mesmoId = (id) => (item) => String(item.id) === String(id);

export const lerCarrinho = () => {
    const itens = lerDoNavegador(CHAVES.carrinho, []);
    return Array.isArray(itens) ? itens.filter((item) => item && item.id != null && item.qtd > 0) : [];
};

export const adicionarAoCarrinho = (id, qtd) => {
    const itens = lerCarrinho();
    const existente = itens.find(mesmoId(id));

    if (existente) {
        existente.qtd = Math.min(LIMITE_POR_ITEM, existente.qtd + qtd);
    } else {
        itens.push({ id: Number(id), qtd: Math.min(LIMITE_POR_ITEM, qtd) });
    }

    return salvarNoNavegador(CHAVES.carrinho, itens);
};

export const definirQuantidade = (id, qtd) => {
    const itens = lerCarrinho();
    const existente = itens.find(mesmoId(id));

    if (existente) existente.qtd = Math.max(1, Math.min(LIMITE_POR_ITEM, qtd));

    return salvarNoNavegador(CHAVES.carrinho, itens);
};

export const removerDoCarrinho = (id) =>
    salvarNoNavegador(CHAVES.carrinho, lerCarrinho().filter((item) => !mesmoId(id)(item)));

export const limparCarrinho = () => salvarNoNavegador(CHAVES.carrinho, []);
