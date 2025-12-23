const prefijo = 'calculadora-demo.';

export function leerPreferencia(nombre, alternativa) {
    try {
        const valor = localStorage.getItem(prefijo + nombre);
        return valor === null ? alternativa : JSON.parse(valor);
    } catch {
        return alternativa;
    }
}

export function guardarPreferencia(nombre, valor) {
    try {
        localStorage.setItem(prefijo + nombre, JSON.stringify(valor));
    } catch {}
}
