const precision = (valor) => Number(valor.toPrecision(15));

export class Calculadora {
    constructor(alCambiar = () => {}) {
        this.alCambiar = alCambiar;
        this.limpiar();
    }

    limpiar() {
        this.actual = '0';
        this.anterior = '';
        this.operador = null;
        this.fase = 'entrada';
        this.mensaje = '';
        this.actualizarPantalla();
    }

    borrar() {
        if (this.fase === 'error' || this.fase === 'resultado') return this.limpiar();
        const anterior = this.actual.slice(0, -1);
        this.actual = anterior === '-' || anterior === '' ? '0' : anterior;
        this.actualizarPantalla();
    }

    agregarNumero(numero) {
        if (this.fase === 'error') this.limpiar();
        if (this.fase === 'resultado') this.actual = '0';
        if (numero === '.' && this.actual.includes('.')) return;
        if (numero !== '.' && this.actual.replace(/[^0-9]/g, '').length >= 15) return;
        this.fase = 'entrada';
        if ((this.actual === '0' || this.actual === '-0') && numero !== '.') {
            this.actual = (this.actual.startsWith('-') ? '-' : '') + numero;
        }
        else this.actual += numero;
        this.actualizarPantalla();
    }

    elegirOperacion(operador) {
        if (this.fase === 'error') return;
        if (this.fase === 'operador') {
            this.operador = operador;
            this.actualizarPantalla();
            return;
        }
        if (this.anterior !== '') {
            this.calcular();
            if (this.fase === 'error') return;
        }
        this.operador = operador;
        this.anterior = this.actual;
        this.fase = 'operador';
        this.actual = '0';
        this.actualizarPantalla();
    }

    calcular() {
        if (this.fase === 'operador') return;
        const valorAnterior = parseFloat(this.anterior);
        const valorActual = parseFloat(this.actual);
        if (isNaN(valorAnterior) || isNaN(valorActual)) return;

        let resultado;
        switch (this.operador) {
            case '+': resultado = precision(valorAnterior + valorActual); break;
            case '-': resultado = precision(valorAnterior - valorActual); break;
            case '×': resultado = precision(valorAnterior * valorActual); break;
            case '÷':
                if (valorActual === 0) {
                    this.indicarError('No se puede dividir por cero');
                    return;
                }
                resultado = precision(valorAnterior / valorActual); break;
            default: return;
        }

        if (!Number.isFinite(resultado) || Math.abs(resultado) >= 1e100) {
            this.indicarError('Resultado fuera de rango');
            return;
        }
        this.actual = String(resultado);
        this.fase = 'resultado';
        this.anterior = '';
        this.operador = null;
        this.actualizarPantalla();
    }

    recuperar(valor) {
        this.actual = valor;
        this.anterior = '';
        this.operador = null;
        this.fase = 'resultado';
        this.mensaje = '';
        this.actualizarPantalla();
    }

    indicarError(mensaje) {
        this.actual = 'Error';
        this.anterior = '';
        this.operador = null;
        this.fase = 'error';
        this.mensaje = mensaje;
        this.actualizarPantalla();
    }

    aplicarPorcentaje() {
        if (this.fase === 'error' || this.fase === 'operador') return;
        const fraccion = Number(this.actual) / 100;
        const relativo = this.operador === '+' || this.operador === '-';
        this.actual = String(precision(relativo ? Number(this.anterior) * fraccion : fraccion));
        this.actualizarPantalla();
    }

    cambiarSigno() {
        if (this.fase === 'error') return;
        if (this.fase === 'operador') this.fase = 'entrada';
        if (this.actual.startsWith('-')) this.actual = this.actual.slice(1);
        else this.actual = '-' + this.actual;
        this.actualizarPantalla();
    }

    formatearNumero(cadenaNumero) {
        if (cadenaNumero === 'Error') return this.mensaje;
        const texto = String(cadenaNumero);
        if (texto.includes('e')) return texto;
        if (this.fase === 'resultado' && Math.abs(Number(texto)) >= 1e15) return Number(texto).toExponential();
        const [parteEntera, decimal] = texto.split('.');
        const enteroFormateado = parteEntera === '-0' ? '-0' : Number(parteEntera).toLocaleString('es-PE');
        return decimal !== undefined ? enteroFormateado + '.' + decimal : enteroFormateado;
    }

    actualizarPantalla() {
        const anterior = this.anterior ? this.formatearNumero(this.anterior) + ' ' + (this.operador || '') : '';
        this.alCambiar({ actual: this.formatearNumero(this.actual), anterior, fase: this.fase });
    }
}
