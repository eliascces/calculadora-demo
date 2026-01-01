import { leerPreferencia, guardarPreferencia } from './preferencias.js';

const maximo = 10;
export class Historial {
    constructor() {
        const guardados = leerPreferencia('historial', []);
        this.registros = Array.isArray(guardados) ? guardados.filter((registro) =>
            typeof registro?.expresion === 'string' && registro.expresion.length <= 120
            && typeof registro.valor === 'string' && Number.isFinite(Number(registro.valor))
        ).slice(0, maximo) : [];
    }

    vaciar() {
        this.registros = [];
        guardarPreferencia('historial', []);
    }

    registrar(expresion, valor) {
        this.registros = [{ expresion, valor }, ...this.registros].slice(0, maximo);
        guardarPreferencia('historial', this.registros);
    }
}
