// Página de agendamento: guarda os dados do horário e segue para o pagamento.

import { CHAVES, lerDoNavegador, salvarNoNavegador } from './storage.js';
import { ROTAS } from './rotas.js';
import { formatarTelefone, obterDataDeHoje, ehDomingo } from './utils.js';

// Serviços e valores iniciais (os mesmos da página de serviços)
const SERVICOS = {
    'banho-completo': { nome: 'Banho completo', preco: 59.9 },
    'banho-e-tosa': { nome: 'Banho e tosa', preco: 89.9 },
    'cuidados-especiais': { nome: 'Cuidados especiais', preco: 29.9 }
};

const formulario = document.querySelector('#formAg');
const campoNome = document.querySelector('#nome');
const campoTelefone = document.querySelector('#telefone');
const campoPet = document.querySelector('#pet');
const campoServico = document.querySelector('#servico');
const campoData = document.querySelector('#data');
const mensagemErro = document.querySelector('#erroAg');

const temServico = (id) => Object.keys(SERVICOS).includes(id);

// Lista de serviços no campo de escolha
const opcoes = Object.keys(SERVICOS)
    .map((id) => `<option value="${id}">${SERVICOS[id].nome}</option>`)
    .join('');
campoServico.innerHTML = `<option value="" disabled selected>Escolha o serviço</option>${opcoes}`;

// Se a pessoa voltou da etapa de pagamento, recupera o que já tinha preenchido
const rascunho = lerDoNavegador(CHAVES.pedido, null);

if (rascunho && rascunho.tipo === 'servico' && rascunho.servico && temServico(rascunho.servico.id)) {
    campoNome.value = rascunho.dados.nome || '';
    campoTelefone.value = rascunho.dados.telefone || '';
    campoPet.value = rascunho.agendamento.pet || '';
    campoData.value = rascunho.agendamento.data || '';
    campoServico.value = rascunho.servico.id;
}

// O serviço escolhido na página de serviços (?servico=banho-e-tosa) tem prioridade
const servicoDaURL = new URLSearchParams(location.search).get('servico');
if (temServico(servicoDaURL)) campoServico.value = servicoDaURL;

// A data não pode ser do passado nem domingo (a loja não abre)
campoData.min = obterDataDeHoje();

const validarData = () => {
    const domingo = campoData.value !== '' && ehDomingo(campoData.value);
    campoData.setCustomValidity(domingo ? 'Não atendemos aos domingos. Escolha outro dia.' : '');
};

campoData.addEventListener('input', validarData);
campoData.addEventListener('change', validarData);
validarData();

campoTelefone.addEventListener('input', () => {
    campoTelefone.value = formatarTelefone(campoTelefone.value);
});

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const id = campoServico.value;
    const servico = SERVICOS[id];

    const pedido = {
        tipo: 'servico',
        servico: { id, nome: servico.nome, preco: servico.preco },
        dados: { nome: campoNome.value.trim(), telefone: campoTelefone.value },
        agendamento: { pet: campoPet.value.trim(), data: campoData.value }
    };

    if (salvarNoNavegador(CHAVES.pedido, pedido)) {
        location.href = ROTAS.pagamento;
    } else {
        mensagemErro.textContent = 'Não foi possível salvar o agendamento neste navegador.';
    }
});
