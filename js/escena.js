const caritas = ['😺', '😸', '😻', '😽', '🙀'];
const reacciones = ['feliz', 'jugueton', 'feliz', 'timido', 'sorprendido'];

export class Escena {
    constructor(sonido) {
        this.sonido = sonido;
        this.boton = document.querySelector('#mascota');
        this.figura = this.boton.querySelector('.mascota-figura');
        this.indice = 0;
        this.boton.addEventListener('click', () => this.reaccionar());
        document.addEventListener('cambiar-tema', () => this.actualizarTema());
        this.actualizarTema();
    }

    actualizarTema() {
        const espacio = document.documentElement.dataset.tema === 'espacio';
        this.boton.setAttribute('aria-label', espacio ? 'Saludar al gato astronauta' : 'Saludar al gatito');
        this.indice = 0;
        this.figura.textContent = caritas[0];
    }

    reaccionar() {
        this.indice = (this.indice + 1) % caritas.length;
        this.figura.textContent = caritas[this.indice];
        this.sonido.reproducirGatito(reacciones[this.indice]);
        this.figura.animate([
            { transform:'translateY(0) rotate(0)' },
            { transform:'translateY(-14px) rotate(-9deg)' },
            { transform:'translateY(0) rotate(0)' },
        ], { duration:380, easing:'ease-out' });
    }
}
