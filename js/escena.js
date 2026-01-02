const caritas = ['😺', '😸', '😻', '😽', '🙀'];
const reacciones = ['feliz', 'jugueton', 'feliz', 'timido', 'sorprendido'];

export class Escena {
    constructor(sonido) {
        this.sonido = sonido;
        this.boton = document.querySelector('#mascota');
        this.figura = this.boton.querySelector('.mascota-figura');
        this.indice = 0;
        this.animaciones = new Set();
        this.movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');
        this.boton.addEventListener('click', () => this.reaccionar());
        document.addEventListener('cambiar-tema', () => this.actualizarTema());
        this.actualizarTema();
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) this.detener();
        });
        window.addEventListener('pagehide', () => this.detener());
        this.movimientoReducido.addEventListener('change', () => this.detener());
    }

    detener() {
        for (const animacion of this.animaciones) animacion.cancel();
        this.animaciones.clear();
    }

    animar(elemento, pasos, opciones) {
        if (this.boton.hidden || document.hidden || this.movimientoReducido.matches || !elemento.animate) return;
        this.detener();
        const animacion = elemento.animate(pasos, opciones);
        this.animaciones.add(animacion);
        const retirar = () => this.animaciones.delete(animacion);
        animacion.finished.then(retirar, retirar);
    }

    actualizarTema() {
        this.detener();
        const espacio = document.documentElement.dataset.tema === 'espacio';
        this.boton.setAttribute('aria-label', espacio ? 'Saludar al gato astronauta' : 'Saludar al gatito');
        this.indice = 0;
        this.figura.textContent = caritas[0];
    }

    confirmar() {
        if (this.boton.hidden || this.movimientoReducido.matches || document.documentElement.dataset.tema !== 'espacio') return;
        this.animar(this.boton, [
            { boxShadow:'0 0 0 0 #d1adf999' },
            { boxShadow:'0 0 0 17px #d1adf900' },
        ], { duration:420, easing:'ease-out' });
    }

    reaccionar() {
        this.indice = (this.indice + 1) % caritas.length;
        this.figura.textContent = caritas[this.indice];
        this.sonido.reproducirGatito(reacciones[this.indice]);
        if (this.movimientoReducido.matches) return;
        this.animar(this.figura, [
            { transform:'translateY(0) rotate(0)' },
            { transform:'translateY(-14px) rotate(-9deg)' },
            { transform:'translateY(0) rotate(0)' },
        ], { duration:380, easing:'ease-out' });
    }
}
