// Dados do pedido em andamento: rascunho, frete e o último pedido concluído.

import { CHAVES, lerDoNavegador, salvarNoNavegador, apagarDoNavegador } from './storage.js';

export const FRETE_PADRAO = 14.9;           // entrega padrão: R$ 14,90
export const PRAZO_ENTREGA = '3 a 7 dias úteis';

export const lerPedido = () => lerDoNavegador(CHAVES.pedido, {});
export const salvarPedido = (pedido) => salvarNoNavegador(CHAVES.pedido, pedido);
export const apagarPedido = () => apagarDoNavegador(CHAVES.pedido);

export const lerFrete = () => {
    const frete = lerDoNavegador(CHAVES.frete, null);
    return frete && frete.valor > 0 ? frete : null;
};

// Para este projeto todo CEP tem o mesmo valor de frete
export const salvarFrete = (cep) => {
    const frete = { cep, valor: FRETE_PADRAO };
    salvarNoNavegador(CHAVES.frete, frete);
    return frete;
};

export const apagarFrete = () => apagarDoNavegador(CHAVES.frete);

export const lerUltimoPedido = () => lerDoNavegador(CHAVES.ultimoPedido, null);
export const salvarUltimoPedido = (pedido) => salvarNoNavegador(CHAVES.ultimoPedido, pedido);
