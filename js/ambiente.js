import { leerPreferencia, guardarPreferencia } from './preferencias.js';

const notas = { click: 550, operacion: 370, igual: 735, mascota: 460 };

export class SistemaSonido {
    constructor() {
        this.activado = leerPreferencia('sonido', false) === true;
        this.enConcentracion = false;
        this.contexto = null;
        this.boton = document.querySelector('#btn-sonido');
        this.actualizar();
        this.boton.addEventListener('click', () => {
            this.activado = !this.activado;
            guardarPreferencia('sonido', this.activado);
            this.actualizar();
            this.reproducir('click');
        });
    }

    actualizar() {
        this.boton.setAttribute('aria-pressed', String(this.activado));
        this.boton.textContent = this.activado ? 'Sonido activado' : 'Sonido desactivado';
    }

    reproducirGatito() { this.reproducir('mascota'); }

    async reproducir(tipo) {
        if (!this.activado || this.enConcentracion || document.hidden) return;
        const Contexto = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Contexto) return;
        try {
            const contexto = this.contexto ??= new Contexto();
            if (contexto.state === 'suspended') await contexto.resume();
            if (!this.activado || this.enConcentracion || document.hidden) return;
            const oscilador = contexto.createOscillator();
            const volumen = contexto.createGain();
            const inicio = contexto.currentTime;
            oscilador.type = 'sine';
            oscilador.frequency.value = notas[tipo] ?? notas.click;
            volumen.gain.setValueAtTime(.1, inicio);
            volumen.gain.exponentialRampToValueAtTime(.001, inicio + .10);
            oscilador.connect(volumen);
            volumen.connect(contexto.destination);
            oscilador.start(inicio);
            oscilador.stop(inicio + .11);
        } catch {}
    }
}
