import { leerPreferencia, guardarPreferencia } from './preferencias.js';
import { Calculadora } from './calculadora.mjs';
import { SistemaSonido, SistemaAnimaciones } from './ambiente.js';

const pantalla = document.querySelector('.pantalla');
const anterior = document.querySelector('#anterior');
const actual = document.querySelector('#actual');
const teclado = document.querySelector('.botones');
const aviso = document.querySelector('#aviso-calculo');

const calculadora = new Calculadora((estado) => {
    anterior.textContent = estado.anterior;
    actual.textContent = estado.actual;
    pantalla.dataset.fase = estado.fase;
    aviso.textContent = estado.fase === 'resultado' ? 'Resultado: ' + estado.actual
        : estado.fase === 'error' ? estado.actual : '';
});
const sonido = new SistemaSonido();
if (typeof globalThis.anime === 'function') new SistemaAnimaciones(sonido);

function despachar(accion, valor) {
    switch (accion) {
        case 'digito': calculadora.agregarNumero(valor); sonido.reproducir('click'); break;
        case 'operador': calculadora.elegirOperacion(valor); sonido.reproducir('operacion'); break;
        case 'igual': calculadora.calcular(); sonido.reproducir('igual'); break;
        case 'borrar': calculadora.limpiar(); break;
        case 'retroceso': calculadora.borrar(); break;
        case 'cambiar-signo': calculadora.cambiarSigno(); break;
        case 'porcentaje': calculadora.aplicarPorcentaje(); break;
    }
}

teclado.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton) return;
    const { accion, operador } = boton.dataset;
    if (accion) despachar(accion);
    else if (operador) despachar('operador', operador);
    else despachar('digito', boton.textContent.trim());
});

const equivalencias = { '*':'×', '/':'÷', '+':'+', '-':'-' };
const acciones = { Enter:'igual', '=':'igual', Escape:'borrar', Backspace:'retroceso', '%':'porcentaje' };

window.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.altKey || evento.metaKey || evento.isComposing
        || evento.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const tecla = evento.key === ',' ? '.' : evento.key;
    if (tecla === 'Enter' && evento.target.closest?.('button') && !teclado.contains(evento.target)) return;
    if (/^[0-9.]$/.test(tecla) || equivalencias[tecla] || acciones[tecla]) evento.preventDefault();
    if (/^[0-9.]$/.test(tecla)) despachar('digito', tecla);
    else if (equivalencias[tecla]) despachar('operador', equivalencias[tecla]);
    else if (acciones[tecla]) despachar(acciones[tecla]);
});

document.body.addEventListener('click', () => {
    if (sonido.audioContext?.state === 'suspended') sonido.audioContext.resume().catch(() => {});
}, { once:true });

const botonesTema = [...document.querySelectorAll('[data-elegir-tema]')];
function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;
    for (const boton of botonesTema) boton.setAttribute('aria-pressed', String(boton.dataset.elegirTema === tema));
}
const preferido = leerPreferencia('tema', 'gatitos');
aplicarTema(preferido === 'espacio' ? 'espacio' : 'gatitos');
for (const boton of botonesTema) boton.addEventListener('click', () => {
    aplicarTema(boton.dataset.elegirTema);
    guardarPreferencia('tema', boton.dataset.elegirTema);
});
