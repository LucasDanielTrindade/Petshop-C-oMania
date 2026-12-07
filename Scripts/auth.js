// Login e cadastro: mostrar/ocultar senha e enviar o formulário.
// Este arquivo não usa import, então as páginas de login e cadastro continuam abrindo direto no navegador.

const PAGINA_PRINCIPAL = '../PaginaPrincipal/index.html';

// Botão do "olhinho"
document.querySelectorAll('.eye').forEach((botao) => {
    const campo = document.getElementById(botao.getAttribute('aria-controls'));

    botao.addEventListener('click', () => {
        const mostrar = campo.type === 'password';

        campo.type = mostrar ? 'text' : 'password';
        botao.setAttribute('aria-pressed', mostrar);
        botao.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
    });
});

// Formulário (o de login e o de cadastro usam o id "loginForm")
const formulario = document.getElementById('loginForm');

if (formulario) {
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();

        // reportValidity mostra a mensagem do campo que está errado
        if (formulario.reportValidity()) {
            window.location.href = PAGINA_PRINCIPAL;
        }
    });
}
