import { leerPreferencia, guardarPreferencia } from './preferencias.js';

export function iniciarTema() {
    const botonesTema = [...document.querySelectorAll('[data-elegir-tema]')];
    function aplicarTema(tema) {
        document.documentElement.dataset.tema = tema;
        document.dispatchEvent(new Event('cambiar-tema'));
        for (const boton of botonesTema) boton.setAttribute('aria-pressed', String(boton.dataset.elegirTema === tema));
    }
    const preferido = leerPreferencia('tema', 'gatitos');
    aplicarTema(preferido === 'espacio' ? 'espacio' : 'gatitos');
    for (const boton of botonesTema) boton.addEventListener('click', () => {
        aplicarTema(boton.dataset.elegirTema);
        guardarPreferencia('tema', boton.dataset.elegirTema);
    });
}
