import { Historial } from './historial.js';
import { leerPreferencia, guardarPreferencia } from './preferencias.js';
import { iniciarTema } from './tema.js';
import { Calculadora } from './calculadora.mjs';
import { SistemaSonido } from './ambiente.js';
import { Escena } from './escena.js';

const pantalla = document.querySelector('.pantalla');
const anterior = document.querySelector('#anterior');
const actual = document.querySelector('#actual');
const teclado = document.querySelector('.botones');
const aviso = document.querySelector('#aviso-calculo');
const copiar = document.querySelector('#copiar');
const avisoCopia = document.querySelector('#aviso-copia');

const calculadora = new Calculadora((estado) => {
    anterior.textContent = estado.anterior;
    actual.textContent = estado.actual;
    pantalla.dataset.fase = estado.fase;
    copiar.disabled = estado.fase === 'error';
    avisoCopia.textContent = '';
    aviso.textContent = estado.fase === 'resultado' ? 'Resultado: ' + estado.actual
        : estado.fase === 'error' ? estado.actual : '';
});
const historial = new Historial();
const registros = document.querySelector('#registros');
const historialVacio = document.querySelector('#historial-vacio');
const vaciarHistorial = document.querySelector('#vaciar-historial');
function mostrarHistorial() {
    const entradas = historial.registros.map(({ expresion, valor }) => {
        const linea = document.createElement('li');
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.textContent = expresion;
        boton.addEventListener('click', () => calculadora.recuperar(valor));
        linea.append(boton);
        return linea;
    });
    registros.replaceChildren(...entradas);
    historialVacio.hidden = entradas.length > 0;
    vaciarHistorial.hidden = entradas.length === 0;
}
mostrarHistorial();
vaciarHistorial.addEventListener('click', () => {
    historial.vaciar();
    mostrarHistorial();
    document.querySelector('.historial summary').focus();
});
const sonido = new SistemaSonido();
const escena = new Escena(sonido);

function despachar(accion, valor) {
    switch (accion) {
        case 'digito': calculadora.agregarNumero(valor); sonido.reproducir('click'); break;
        case 'operador': calculadora.elegirOperacion(valor); sonido.reproducir('operacion'); break;
        case 'igual': {
            const expresion = calculadora.fase === 'entrada' && calculadora.operador
                ? anterior.textContent + ' ' + actual.textContent : '';
            calculadora.calcular();
            sonido.reproducir('igual');
            if (expresion && calculadora.fase === 'resultado') {
                historial.registrar(
                    expresion + ' = ' + actual.textContent, calculadora.actual
                );
                mostrarHistorial();
                escena.confirmar();
            }
            break;
        }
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
iniciarTema();

const concentracion = document.querySelector('#concentracion');
function aplicarConcentracion(activa) {
    concentracion.setAttribute('aria-pressed', String(activa));
    document.documentElement.dataset.concentracion = String(activa);
    escena.boton.hidden = activa;
    if (activa) escena.detener();
    sonido.enConcentracion = activa;
}
aplicarConcentracion(leerPreferencia('concentracion', false) === true);
concentracion.addEventListener('click', () => {
    const activa = concentracion.getAttribute('aria-pressed') !== 'true';
    aplicarConcentracion(activa);
    guardarPreferencia('concentracion', activa);
});

copiar.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(calculadora.actual);
        avisoCopia.textContent = 'Resultado copiado';
    } catch {
        avisoCopia.textContent = 'No se pudo copiar el resultado';
    }
});
