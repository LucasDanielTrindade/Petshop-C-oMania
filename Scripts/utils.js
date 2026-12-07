// Funções utilitárias do projeto.
// São funções puras: recebem valores e devolvem um resultado, sem mexer na página.

// Deixa só os números de um texto: "(47) 99999-8888" vira "47999998888"
export const apenasDigitos = (texto) =>
    [...String(texto || '')].filter((letra) => letra >= '0' && letra <= '9').join('');

// "89201000" vira "89201-000"
export const formatarCep = (texto) => {
    const digitos = apenasDigitos(texto).slice(0, 8);
    return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
};

// Máscara de telefone: (99) 99999-9999 ou (99) 9999-9999
export const formatarTelefone = (texto) => {
    const digitos = apenasDigitos(texto).slice(0, 11);

    if (digitos.length > 10) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
    if (digitos.length > 6) return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    if (digitos.length > 2) return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    return digitos;
};

// 99.9 vira "R$ 99,90" (o toLocaleString também coloca o ponto dos milhares: R$ 1.599,00)
export const formatarMoeda = (valor) =>
    `R$ ${valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// 4.5 vira "4,5"
export const formatarNota = (nota) =>
    nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// "2026-12-09" vira "09/12/2026"
export const formatarData = (dataIso) => {
    const [ano, mes, dia] = String(dataIso).split('-');
    return `${dia}/${mes}/${ano}`;
};

// Evita números como 271.86999999999995 nos totais
export const arredondar = (valor) => Math.round(valor * 100) / 100;

// Mantém o valor dentro de um intervalo
export const limitar = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), maximo);

export const calcularParcela = (preco, parcelas = 3) => arredondar(preco / parcelas);

export const gerarNumeroPedido = () => `CM-${String(Date.now()).slice(-7)}`;

// Para a busca: tira acentos e deixa minúsculo ("Ração" vira "racao")
export const normalizarTexto = (texto) =>
    [...String(texto).normalize('NFD')]
        .filter((letra) => letra < '\u0300' || letra > '\u036f')
        .join('')
        .toLowerCase();

// Data de hoje no formato do input type="date": "2026-12-09"
export const obterDataDeHoje = () => {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${hoje.getFullYear()}-${mes}-${dia}`;
};

export const ehDomingo = (dataIso) => new Date(`${dataIso}T12:00:00`).getDay() === 0;
