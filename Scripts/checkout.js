// Finalizar pedido: dados (7), pagamento (8), resumo (9) e pedido concluído (10).
// O mesmo arquivo atende as quatro páginas; o <body data-etapa="..."> diz em qual estamos.
// Serve para pedido de produtos (vindo do carrinho) e para pedido de serviço (vindo do agendamento).

import { carregarProdutos, MENSAGEM_ERRO_SERVIDOR } from './dados.js';
import { lerCarrinho, limparCarrinho } from './cart.js';
import {
    lerPedido, salvarPedido, apagarPedido,
    lerFrete, salvarFrete, apagarFrete,
    lerUltimoPedido, salvarUltimoPedido
} from './pedido.js';
import { ROTAS, urlAgendamento } from './rotas.js';
import {
    apenasDigitos, formatarCep, formatarTelefone, formatarMoeda, formatarData,
    arredondar, gerarNumeroPedido
} from './utils.js';

const etapa = document.body.getAttribute('data-etapa'); // dados | pagamento | resumo | concluido

const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const FORMAS_DE_PAGAMENTO = { pix: 'PIX', debito: 'Débito', credito: 'Crédito' };

const ICONES = {
    caminhao: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg>`,
    continuar: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h3l2.4 10.5h10.2l2-7.5H6.5"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M10 9.5l2 2 3.5-3.5"/></svg>`,
    cancelar: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>`
};

const pegar = (id) => document.querySelector(`#${id}`);

// ----- Estado -----
let pedido = lerPedido();
let servico = pedido.tipo === 'servico' ? pedido.servico : null;   // preenchido quando o pedido é um agendamento
let frete = servico ? null : lerFrete();                           // serviço não tem frete
let itens = [];                                                    // [{ produto, qtd }]

// ----- Cálculos -----
const calcularTotais = () => {
    const subtotal = arredondar(itens.reduce((soma, item) => soma + item.produto.preco * item.qtd, 0));
    const quantidade = itens.reduce((soma, item) => soma + item.qtd, 0);
    const total = arredondar(subtotal + (frete ? frete.valor : 0));

    return { subtotal, quantidade, total };
};

// ----- Resumo do pedido (caixa à direita) -----
const mostrarResumo = () => {
    const resumo = pegar('resumo');
    if (!resumo) return; // a etapa de pagamento não tem resumo

    const { subtotal, quantidade, total } = calcularTotais();
    const mostrarParcelas = etapa === 'dados' || pedido.pagamento === 'credito';

    const botaoPrincipal = etapa === 'resumo'
        ? `<button class="cb pri" type="button" data-acao="finalizar">${ICONES.continuar}Finalizar compra</button>`
        : `<button class="cb pri" type="submit" form="formDados">${ICONES.continuar}Continuar</button>`;

    const textoFrete = frete
        ? formatarMoeda(frete.valor)
        : '<button class="lnk" type="button" data-acao="calcular">Calcular</button>';

    const linhas = servico
        ? `<div class="lin"><dt>${servico.nome}<span class="prazo">A partir de</span></dt><dd>${formatarMoeda(subtotal)}</dd></div>`
        : `<div class="lin"><dt>Subtotal (${quantidade} ${quantidade === 1 ? 'item' : 'itens'})</dt><dd>${formatarMoeda(subtotal)}</dd></div>
           <div class="lin"><dt>${ICONES.caminhao}Frete</dt><dd>${textoFrete}</dd></div>`;

    resumo.innerHTML = `
        <h2 id="res-t">Resumo do pedido</h2>
        <dl>${linhas}</dl>
        <p class="total"><span>TOTAL</span><strong>${formatarMoeda(total)}</strong>${mostrarParcelas ? '<em class="parcelas">Em até 3x sem juros no cartão</em>' : ''}</p>
        ${botaoPrincipal}
        <button class="cb sec" type="button" data-acao="cancelar">${ICONES.cancelar}Cancelar</button>`;

    resumo.querySelectorAll('[data-acao]').forEach((botao) => {
        botao.addEventListener('click', () => tratarAcaoDoResumo(botao));
    });
};

const tratarAcaoDoResumo = (botao) => {
    const acao = botao.getAttribute('data-acao');

    if (acao === 'calcular') {
        const campoCep = pegar('cep');
        if (campoCep) campoCep.focus();
    } else if (acao === 'cancelar') {
        const pergunta = servico
            ? 'Cancelar o agendamento?'
            : 'Cancelar a finalização do pedido? Os itens continuam no carrinho.';

        if (confirm(pergunta)) {
            apagarPedido();
            location.href = servico ? ROTAS.servicos : ROTAS.carrinho;
        }
    } else if (acao === 'finalizar') {
        finalizarCompra(botao);
    }
};

const atualizarFrete = (cep) => {
    if (cep.length === 8) {
        frete = salvarFrete(cep);
    } else {
        frete = null;
        apagarFrete();
    }
    mostrarResumo();
};

const finalizarCompra = (botao) => {
    botao.disabled = true;

    const { subtotal, total } = calcularTotais();

    const registro = {
        numero: gerarNumeroPedido(),
        data: new Date().toISOString(),
        total,
        pagamento: pedido.pagamento,
        dados: pedido.dados
    };

    if (servico) {
        registro.tipo = 'servico';
        registro.servico = servico;
        registro.agendamento = pedido.agendamento;
    } else {
        registro.itens = itens.map(({ produto, qtd }) => ({ id: produto.id, nome: produto.nome, qtd, preco: produto.preco }));
        registro.subtotal = subtotal;
        registro.frete = frete ? frete.valor : 0;
        registro.endereco = pedido.endereco;
        limparCarrinho(); // o carrinho só é esvaziado em pedido de produtos
        apagarFrete();
    }

    salvarUltimoPedido(registro);
    apagarPedido();
    location.href = ROTAS.concluido;
};

// ----- Etapa 1: dados e endereço -----
const iniciarDados = () => {
    const formulario = pegar('formDados');
    const dados = pedido.dados || {};
    const endereco = pedido.endereco || {};

    pegar('estado').innerHTML = `<option value="" disabled selected>Seu estado</option>
        ${UFS.map((uf) => `<option>${uf}</option>`).join('')}`;

    // Se a pessoa voltou para esta etapa, devolve o que ela já tinha digitado
    ['nome', 'email', 'telefone'].forEach((campo) => {
        if (dados[campo]) pegar(campo).value = dados[campo];
    });
    ['cep', 'rua', 'numero', 'bairro', 'cidade', 'estado'].forEach((campo) => {
        if (endereco[campo]) pegar(campo).value = endereco[campo];
    });

    // O CEP calculado no carrinho já vem preenchido
    if (!pegar('cep').value && frete && frete.cep) pegar('cep').value = formatarCep(frete.cep);

    pegar('telefone').addEventListener('input', (evento) => {
        evento.target.value = formatarTelefone(evento.target.value);
    });

    pegar('cep').addEventListener('input', (evento) => {
        evento.target.value = formatarCep(evento.target.value);
        atualizarFrete(apenasDigitos(evento.target.value));
    });

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();

        atualizarFrete(apenasDigitos(pegar('cep').value));

        pedido.dados = {
            nome: pegar('nome').value.trim(),
            email: pegar('email').value.trim(),
            telefone: pegar('telefone').value
        };
        pedido.endereco = {
            cep: pegar('cep').value,
            rua: pegar('rua').value.trim(),
            numero: pegar('numero').value.trim(),
            estado: pegar('estado').value,
            bairro: pegar('bairro').value.trim(),
            cidade: pegar('cidade').value.trim()
        };

        salvarPedido(pedido);
        location.href = ROTAS.pagamento;
    });
};

// ----- Etapa 2: forma de pagamento -----
const iniciarPagamento = () => {
    const formulario = pegar('formPag');
    const erro = pegar('erroPag');

    if (pedido.pagamento) {
        const marcado = formulario.querySelector(`input[value="${pedido.pagamento}"]`);
        if (marcado) marcado.checked = true;
    }

    formulario.addEventListener('change', () => {
        erro.textContent = '';
    });

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();

        const escolhido = formulario.querySelector('input[name="pagamento"]:checked');

        if (!escolhido) {
            erro.textContent = 'Escolha uma forma de pagamento para continuar.';
            return;
        }

        pedido.pagamento = escolhido.value;
        salvarPedido(pedido);
        location.href = ROTAS.resumo;
    });
};

// ----- Etapa 3: resumo -----
const iniciarResumo = () => {
    const { dados, endereco } = pedido;

    pegar('r-nome').value = dados.nome;
    pegar('r-tel').value = dados.telefone;
    pegar('r-pag').value = FORMAS_DE_PAGAMENTO[pedido.pagamento] || '';

    if (servico) {
        // Em agendamento não há CEP nem endereço: mostramos serviço, pet e data
        pegar('r-cep').closest('.campo').hidden = true;
        pegar('r-end').closest('.campo').hidden = true;

        ['r-serv', 'r-pet', 'r-data'].forEach((id) => {
            pegar(id).closest('.campo').hidden = false;
        });

        pegar('r-serv').value = servico.nome;
        pegar('r-pet').value = pedido.agendamento.pet;
        pegar('r-data').value = formatarData(pedido.agendamento.data);
        return;
    }

    if (!endereco || !endereco.rua) {
        location.replace(ROTAS.finalizar);
        return;
    }

    pegar('r-cep').value = endereco.cep;
    pegar('r-end').value = `${endereco.rua}, ${endereco.numero} - ${endereco.bairro}, ${endereco.cidade}/${endereco.estado}`;

    if (!frete) atualizarFrete(apenasDigitos(endereco.cep));
};

// Em pedido de serviço, os links de navegação voltam para o agendamento
const ajustarParaServico = () => {
    const urlDoAgendamento = urlAgendamento(servico.id);
    const migalhas = pegar('crumbs');
    const voltar = pegar('voltar');

    const ultimaMigalha = etapa === 'resumo'
        ? `<a href="${ROTAS.pagamento}">Pagamento</a> &gt; <span aria-current="page">Resumo</span>`
        : '<span aria-current="page">Pagamento</span>';

    if (migalhas) {
        migalhas.innerHTML = `<a href="${ROTAS.principal}">Início</a> &gt; <a href="${ROTAS.servicos}">Serviços</a> &gt; <a href="${urlDoAgendamento}">Agendamento</a> &gt; ${ultimaMigalha}`;
    }

    if (voltar) {
        voltar.href = urlDoAgendamento;
        voltar.textContent = '< Voltar para o agendamento';
    }

    // O passo "Dados" leva ao agendamento, e não ao formulário de endereço
    document.querySelectorAll('.etapas a').forEach((link) => {
        if (link.getAttribute('href').includes('finalizar')) link.href = urlDoAgendamento;
    });
};

// ----- Etapa 4: pedido concluído -----
const mostrarPedidoConcluido = () => {
    const ultimo = lerUltimoPedido();
    if (!ultimo || !ultimo.numero) return;

    const numero = pegar('numero');
    numero.textContent = `Pedido nº ${ultimo.numero}`;
    numero.hidden = false;

    const detalhe = pegar('detalhe');

    if (ultimo.tipo === 'servico' && detalhe) {
        const { servico: contratado, agendamento } = ultimo;
        detalhe.textContent = `${contratado.nome} para ${agendamento.pet} em ${formatarData(agendamento.data)}.`;
        detalhe.hidden = false;
    }
};

// ----- Início -----
const iniciarEtapa = () => {
    const completo = pedido.dados && (servico ? pedido.agendamento : pedido.endereco);

    // Quem chega fora de ordem volta para a etapa certa
    if (etapa !== 'dados' && !completo) {
        location.replace(servico ? ROTAS.servicos : ROTAS.finalizar);
        return;
    }
    if (etapa !== 'dados' && !servico && lerCarrinho().length === 0) {
        location.replace(ROTAS.carrinho);
        return;
    }
    if (etapa === 'resumo' && !pedido.pagamento) {
        location.replace(ROTAS.pagamento);
        return;
    }

    if (servico) ajustarParaServico();

    if (etapa === 'dados') iniciarDados();
    else if (etapa === 'pagamento') iniciarPagamento();
    else iniciarResumo();

    mostrarResumo();
};

const iniciar = () => {
    if (etapa === 'concluido') {
        mostrarPedidoConcluido();
        return;
    }

    // Abriu "finalizar pedido" com um agendamento pendente
    if (etapa === 'dados' && servico) {
        if (lerCarrinho().length === 0) {
            location.replace(urlAgendamento(servico.id)); // sem produtos: volta ao agendamento
            return;
        }
        pedido = {};      // há produtos no carrinho: começa um pedido de produtos
        servico = null;
        frete = lerFrete();
    }

    if (servico) {
        itens = [{ produto: servico, qtd: 1 }];
        iniciarEtapa();
        return;
    }

    carregarProdutos()
        .then((produtos) => {
            itens = lerCarrinho()
                .map((item) => ({ produto: produtos.find((produto) => String(produto.id) === String(item.id)), qtd: item.qtd }))
                .filter((item) => item.produto);

            if (itens.length === 0) {
                location.replace(ROTAS.carrinho);
                return;
            }

            iniciarEtapa();
        })
        .catch((erro) => {
            console.error(erro);
            document.querySelector('main').innerHTML = `<p class="vazio">${MENSAGEM_ERRO_SERVIDOR}</p>`;
        });
};

iniciar();
