document.addEventListener("DOMContentLoaded", function () {

  // Mostrar e ocultar senha
  document.querySelectorAll('.eye').forEach(function (b) {
      var campo = document.getElementById(b.getAttribute('aria-controls'));

      b.addEventListener('click', function () {
          var mostrar = campo.type === 'password';

          campo.type = mostrar ? 'text' : 'password';

          b.setAttribute('aria-pressed', mostrar);
          b.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
      });
  });

  // Formulário de login
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
      loginForm.addEventListener("submit", function (event) {
          event.preventDefault();

          if (loginForm.checkValidity()) {
              window.location.href = "../PaginaPrincipal/index.html";
          }
      });
  }

});