import { Calculadora } from './calculadora.mjs';

import { SistemaSonido, SistemaAnimaciones } from './ambiente.js';

//Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    const elementoAnterior = document.getElementById('anterior');
    const elementoActual = document.getElementById('actual');
    const calculadora = new Calculadora(({ anterior, actual }) => {
        elementoAnterior.textContent = anterior;
        elementoActual.textContent = actual;
    });


    const sistemaSonido = new SistemaSonido();
    if (typeof globalThis.anime === 'function') new SistemaAnimaciones(sistemaSonido);

    document.querySelector('.botones').addEventListener('click', (e) => {
        const objetivo = e.target;
        if (objetivo.tagName !== 'BUTTON') return;

        const accion = objetivo.dataset.accion;
        const operador = objetivo.dataset.operador;
        const valor = objetivo.textContent;

        if (accion === 'igual') {
            sistemaSonido.reproducir('igual');
        } else if (operador) {
            sistemaSonido.reproducir('operacion');
        } else if (valor !== 'C' && valor !== '±' && valor !== '%') {
            sistemaSonido.reproducir('click');
        }

        if (accion === 'borrar') calculadora.limpiar();
        else if (accion === 'cambiar-signo') calculadora.cambiarSigno();
        else if (accion === 'porcentaje') {
            if (calculadora.anterior && calculadora.operador) {
                const valorAnterior = parseFloat(calculadora.anterior) || 0;
                const valorActual = parseFloat(calculadora.actual) || 0;
                calculadora.actual = String(valorAnterior * (valorActual / 100));
                calculadora.actualizarPantalla();
            } else {
                calculadora.actual = String((parseFloat(calculadora.actual) || 0) / 100);
                calculadora.actualizarPantalla();
            }
        }
        else if (accion === 'igual') calculadora.calcular();
        else if (operador) calculadora.elegirOperacion(operador);
        else if (valor === '.') calculadora.agregarNumero('.');
        else if (/^\d$/.test(valor)) calculadora.agregarNumero(valor);
    });

    //Soporte para teclado
    window.addEventListener('keydown', (e) => {
        if (e.key >= '0' && e.key <= '9') {
            sistemaSonido.reproducir('click');
            calculadora.agregarNumero(e.key);
        }
        else if (e.key === '.') {
            sistemaSonido.reproducir('click');
            calculadora.agregarNumero('.');
        }
        else if (e.key === 'Backspace') calculadora.borrar();
        else if (e.key === 'Escape') calculadora.limpiar();
        else if (e.key === 'Enter' || e.key === '=') {
            sistemaSonido.reproducir('igual');
            calculadora.calcular();
        }
        else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            sistemaSonido.reproducir('operacion');
            const mapaOperadores = { '*': '×', '/': '÷' };
            calculadora.elegirOperacion(mapaOperadores[e.key] || e.key);
        }
        else if (e.key === '%') {
            sistemaSonido.reproducir('click');
            calculadora.actual = String((parseFloat(calculadora.actual) || 0) / 100);
            calculadora.actualizarPantalla();
        }
    });

    //Reanudar AudioContext al primer clic si está suspendido
    document.body.addEventListener('click', function() {
        if (sistemaSonido.audioContext && sistemaSonido.audioContext.state === 'suspended') {
            sistemaSonido.audioContext.resume();
        }
    }, { once: true });
});