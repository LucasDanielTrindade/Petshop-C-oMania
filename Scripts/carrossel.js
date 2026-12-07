// Carrossel da página principal.
// O HTML tem os slides, as setas e os pontinhos; aqui só trocamos a classe "ativo".

const carrossel = document.querySelector('.carrossel');
const slides = document.querySelectorAll('.slide');
const pontos = document.querySelectorAll('.pontos button');
const botaoAnterior = document.querySelector('.anterior');
const botaoProximo = document.querySelector('.proximo');

const INTERVALO = 5000; // troca automática a cada 5 segundos

let atual = 0;
let temporizador;

// Mostra o slide do índice informado e volta ao início/fim quando passa do limite
const mostrarSlide = (indice) => {
    atual = (indice + slides.length) % slides.length;

    slides.forEach((slide, i) => {
        slide.classList.toggle('ativo', i === atual);
    });

    pontos.forEach((ponto, i) => {
        ponto.setAttribute('aria-current', i === atual);
    });
};

const proximo = () => mostrarSlide(atual + 1);
const anterior = () => mostrarSlide(atual - 1);

const pararAutoplay = () => clearInterval(temporizador);

const iniciarAutoplay = () => {
    // Respeita quem pediu menos animação no sistema
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    pararAutoplay();
    temporizador = setInterval(proximo, INTERVALO);
};

botaoProximo.addEventListener('click', proximo);
botaoAnterior.addEventListener('click', anterior);

pontos.forEach((ponto, i) => {
    ponto.addEventListener('click', () => mostrarSlide(i));
});

// Pausa a troca automática enquanto a pessoa usa o carrossel
carrossel.addEventListener('mouseenter', pararAutoplay);
carrossel.addEventListener('mouseleave', iniciarAutoplay);
carrossel.addEventListener('focusin', pararAutoplay);
carrossel.addEventListener('focusout', iniciarAutoplay);

mostrarSlide(0);
iniciarAutoplay();