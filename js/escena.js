const caritas = ['😺', '😸', '😻', '😽', '🙀'];
const reacciones = ['feliz', 'jugueton', 'feliz', 'timido', 'sorprendido'];

export class Escena {
    constructor(sonido) {
        this.sonido = sonido;
        this.boton = document.querySelector('#mascota');
        this.figura = this.boton.querySelector('.mascota-figura');
        this.indice = 0;
        this.boton.addEventListener('click', () => this.reaccionar());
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
