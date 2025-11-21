class Calculadora {
    constructor(elementoAnterior, elementoActual) {
        this.elementoAnterior = elementoAnterior;
        this.elementoActual = elementoActual;
        this.limpiar();
    }

    limpiar() {
        this.actual = '0';
        this.anterior = '';
        this.operador = null;
        this.actualizarPantalla();
    }

    borrar() {
        if (this.actual.length === 1) this.actual = '0';
        else this.actual = this.actual.slice(0, -1);
        this.actualizarPantalla();
    }

    agregarNumero(numero) {
        if (numero === '.' && this.actual.includes('.')) return;
        if (this.actual === '0' && numero !== '.') this.actual = numero;
        else this.actual += numero;
        this.actualizarPantalla();
    }

    elegirOperacion(operador) {
        if (this.actual === '') return;
        if (this.anterior !== '') {
            this.calcular();
        }
        this.operador = operador;
        this.anterior = this.actual;
        this.actual = '0';
        this.actualizarPantalla();
    }

    calcular() {
        const valorAnterior = parseFloat(this.anterior);
        const valorActual = parseFloat(this.actual);
        if (isNaN(valorAnterior) || isNaN(valorActual)) return;
        
        let resultado;
        switch (this.operador) {
            case '+': resultado = valorAnterior + valorActual; break;
            case '-': resultado = valorAnterior - valorActual; break;
            case '×': resultado = valorAnterior * valorActual; break;
            case '÷':
                if (valorActual === 0) {
                    resultado = 'Error';
                    break;
                }
                resultado = valorAnterior / valorActual; break;
            case '%': resultado = valorAnterior * (valorActual / 100); break;
            default: return;
        }
        
        this.actual = (resultado === 'Error') ? 'Error' : String(resultado);
        this.anterior = '';
        this.operador = null;
        this.actualizarPantalla();
    }

    cambiarSigno() {
        if (this.actual === '0' || this.actual === 'Error') return;
        if (this.actual.startsWith('-')) this.actual = this.actual.slice(1);
        else this.actual = '-' + this.actual;
        this.actualizarPantalla();
    }

    formatearNumero(cadenaNumero) {
        if (cadenaNumero === 'Error') return 'Error';
        const [parteEntera, decimal] = String(cadenaNumero).split('.');
        const enteroFormateado = Number(parteEntera).toLocaleString();
        return decimal ? `${enteroFormateado}.${decimal}` : enteroFormateado;
    }

    actualizarPantalla() {
        this.elementoActual.textContent = this.formatearNumero(this.actual);
        this.elementoAnterior.textContent = this.anterior ? 
            `${this.formatearNumero(this.anterior)} ${this.operador || ''}` : '';
    }
}

class SistemaSonido {
    constructor() {
        this.sonidoActivado = true;
        this.audioContext = null;
        this.inicializarAudioContext();
        this.inicializarControlSonido();
    }

    inicializarAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API no soportada:', e);
        }
    }

    inicializarControlSonido() {
        const btnSonido = document.getElementById('btn-sonido');
        btnSonido.addEventListener('click', () => {
            this.sonidoActivado = !this.sonidoActivado;
            btnSonido.textContent = this.sonidoActivado ? '🔊' : '🔇';
            btnSonido.classList.toggle('muted', !this.sonidoActivado);
            if (this.sonidoActivado && this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
        });
    }

    reproducir(tipo) {
        if (!this.sonidoActivado) return;
        
        switch(tipo) {
            case 'click':
                this.reproducirClick();
                break;
            case 'operacion':
                this.reproducirOperacion();
                break;
            case 'igual':
                this.reproducirIgual();
                break;
        }
    }

    reproducirClick() {
        this.reproducirTono(800, 0.1, 'sine');
    }

    reproducirOperacion() {
        this.reproducirTono(600, 0.15, 'square');
    }

    reproducirIgual() {
        if (this.audioContext) {
            const now = this.audioContext.currentTime;
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(400, now);
            oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.1);
            oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, now);
            gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.3);
            
            oscillator.start(now);
            oscillator.stop(now + 0.3);
        }
    }

    reproducirTono(frecuencia, duracion, tipoOnda) {
        if (!this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = tipoOnda;
            oscillator.frequency.value = frecuencia;
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duracion);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duracion);
        } catch (e) {
            console.log('Error reproduciendo tono:', e);
        }
    }

    reproducirGatito(personalidad) {
        if (!this.sonidoActivado || !this.audioContext) return;
        
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
      
        switch(personalidad) {
            case 'feliz':
                //Maullido agudo y rápido
                oscillator.frequency.setValueAtTime(800, now);
                oscillator.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
                oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.2);
                gainNode.gain.setValueAtTime(0.4, now);
                gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.3);
                oscillator.start(now);
                oscillator.stop(now + 0.3);
                break;
                
            case 'jugueton':
                //Sonido juguetón con variaciones
                oscillator.frequency.setValueAtTime(600, now);
                oscillator.frequency.setValueAtTime(900, now + 0.05);
                oscillator.frequency.setValueAtTime(700, now + 0.1);
                oscillator.frequency.setValueAtTime(1000, now + 0.15);
                gainNode.gain.setValueAtTime(0.3, now);
                gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.2);
                oscillator.start(now);
                oscillator.stop(now + 0.2);
                break;
                
            case 'timido':
                //Maullido suave y corto
                oscillator.frequency.setValueAtTime(500, now);
                oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.2);
                gainNode.gain.setValueAtTime(0.2, now);
                gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.3);
                oscillator.start(now);
                oscillator.stop(now + 0.3);
                break;
                
            case 'enojado':
                //Sonido grave y prolongado
                oscillator.frequency.setValueAtTime(300, now);
                oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.3);
                gainNode.gain.setValueAtTime(0.4, now);
                gainNode.gain.setValueAtTime(0.3, now + 0.1);
                gainNode.gain.setValueAtTime(0.4, now + 0.2);
                gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.4);
                oscillator.start(now);
                oscillator.stop(now + 0.4);
                break;
                
            case 'sorprendido':
                //Sonido ascendente rápido
                oscillator.frequency.setValueAtTime(400, now);
                oscillator.frequency.exponentialRampToValueAtTime(1500, now + 0.1);
                gainNode.gain.setValueAtTime(0.5, now);
                gainNode.gain.exponentialRampToValueAtTime(0.1, now + 0.15);
                oscillator.start(now);
                oscillator.stop(now + 0.15);
                break;
        }
    }
}

//Sistema de animaciones de gatitos
class SistemaAnimaciones {
    constructor(sistemaSonido) {
        this.sistemaSonido = sistemaSonido;
        this.gatitos = [];
        this.reacciones = {
            feliz: {
                emojis: ['😺', '😸', '😻', '😽'],
                comportamiento: 'feliz'
            },
            jugueton: {
                emojis: ['😹', '😼'],
                comportamiento: 'jugueton'
            },
            timido: {
                emojis: ['🙀', '😿'],
                comportamiento: 'timido'
            },
            enojado: {
                emojis: ['😾'],
                comportamiento: 'enojado'
            },
            sorprendido: {
                emojis: ['😲', '😮'],
                comportamiento: 'sorprendido'
            }
        };
        this.inicializarAnimaciones();
    }

    inicializarAnimaciones() {
        this.crearNubes();
        this.crearGatito();
        setInterval(() => this.crearGatito(), 5000);//tiempo entre gatitos
    }

    crearNubes() {
        const nubes = ['☁️', '⛅', '🌤️', '☁️'];
        
        for (let i = 0; i < 8; i++) {
            const nube = document.createElement('div');
            nube.className = 'nube';
            nube.textContent = nubes[Math.floor(Math.random() * nubes.length)];
            nube.style.fontSize = `${30 + Math.random() * 30}px`;
            nube.style.opacity = `${0.6 + Math.random() * 0.3}`;
            nube.style.top = `${Math.random() * 100}%`;
            nube.style.left = `${-50 + Math.random() * 50}%`;
            
            document.body.appendChild(nube);
            
            anime({
                targets: nube,
                translateX: `+=${window.innerWidth + 200}`,
                duration: 40000 + Math.random() * 30000,
                easing: 'linear',
                loop: true,
                delay: Math.random() * 30000
            });
        }
    }

    crearGatito() {
        if (this.gatitos.length >= 4) return;
        
        const tipos = Object.keys(this.reacciones);
        const tipoAleatorio = tipos[Math.floor(Math.random() * tipos.length)];
        const personalidad = this.reacciones[tipoAleatorio];
        
        const gatito = document.createElement('div');
        gatito.className = 'gatito';
        gatito.dataset.personalidad = personalidad.comportamiento;
        gatito.textContent = personalidad.emojis[
            Math.floor(Math.random() * personalidad.emojis.length)
        ];
        gatito.style.fontSize = `${40 + Math.random() * 40}px`;
        gatito.style.top = `${20 + Math.random() * 60}%`;
        gatito.style.left = '-100px';
        
        gatito.title = this.obtenerDescripcionPersonalidad(personalidad.comportamiento);
        
        gatito.addEventListener('click', (e) => {
            e.stopPropagation();
            this.manejarClickGatito(gatito, personalidad);
        });
        
        document.body.appendChild(gatito);
        this.gatitos.push(gatito);
        
        this.animarGatito(gatito, personalidad.comportamiento);
    }

    obtenerDescripcionPersonalidad(personalidad) {
        const descripciones = {
            feliz: '¡Estoy japi pez! Hazme clic para verme sonreír 😺',
            jugueton: '¡Quiero jugar! Persígueme 🎾',
            timido: 'Soy tímido... me lele pacha 🥺',
            enojado: '¡fuera oe ctmr! 😠',
            sorprendido: '¡Oh! Me vengo 😲'
        };
        return descripciones[personalidad] || '¡Hola! Soy un gatito mira miau 🐱';
    }

    manejarClickGatito(gatito, personalidad) {
        this.sistemaSonido.reproducirGatito(personalidad.comportamiento);
        anime.remove(gatito);
        
        switch(personalidad.comportamiento) {
            case 'feliz':
                this.reaccionFeliz(gatito);
                break;
            case 'jugueton':
                this.reaccionJugueton(gatito);
                break;
            case 'timido':
                this.reaccionTimido(gatito);
                break;
            case 'enojado':
                this.reaccionEnojado(gatito);
                break;
            case 'sorprendido':
                this.reaccionSorprendido(gatito);
                break;
        }
        
        this.crearEfectosEspeciales(gatito, personalidad.comportamiento);
    }

    reaccionFeliz(gatito) {
        gatito.textContent = '😻';
        anime({
            targets: gatito,
            scale: [1, 1.8, 1.5],
            rotate: [0, 15, -15, 0],
            duration: 1200,
            easing: 'easeOutElastic(1, .8)'
        });
        
        this.crearCorazones(gatito);
        
        setTimeout(() => {
            this.reanudarAnimacion(gatito, 'feliz');
        }, 2000);
    }

    reaccionJugueton(gatito) {
        const movimientosJugueton = [
            { translateX: 50, translateY: -30 },
            { translateX: -40, translateY: 20 },
            { translateX: 30, translateY: -20 },
            { translateX: 0, translateY: 0 }
        ];
        
        anime({
            targets: gatito,
            scale: [1, 1.3, 1],
            translateX: movimientosJugueton.map(m => m.translateX),
            translateY: movimientosJugueton.map(m => m.translateY),
            rotate: [0, 360],
            duration: 1500,
            easing: 'easeInOutQuad'
        });
        
        this.crearEstrellas(gatito);
        
        setTimeout(() => {
            this.reanudarAnimacion(gatito, 'jugueton');
        }, 1800);
    }

    reaccionTimido(gatito) {
        gatito.textContent = '😿';
        anime({
            targets: gatito,
            scale: [1, 0.7],
            translateX: -100,
            duration: 800,
            easing: 'easeOutQuad'
        });
        
        this.crearLagrimas(gatito);
        
        setTimeout(() => {
            anime({
                targets: gatito,
                opacity: 0,
                duration: 500,
                complete: () => {
                    this.removerGatito(gatito);
                }
            });
        }, 1500);
    }

    reaccionEnojado(gatito) {
        gatito.textContent = '😾';
        anime({
            targets: gatito,
            scale: [1, 1.4],
            rotate: [0, 10, -10, 10, -10, 0],
            duration: 1000,
            easing: 'easeInOutQuad'
        });
        
        this.crearHumo(gatito);
        
        anime({
            targets: gatito,
            translateX: window.innerWidth + 200,
            duration: 800,
            easing: 'easeInQuad',
            complete: () => {
                this.removerGatito(gatito);
            }
        });
    }

    reaccionSorprendido(gatito) {
        gatito.textContent = '😲';
        anime({
            targets: gatito,
            scale: [1, 1.6, 1.3],
            duration: 800,
            easing: 'easeOutElastic(1, .8)'
        });
        
        this.crearEfectoShock(gatito);
        
        setTimeout(() => {
            this.reanudarAnimacion(gatito, 'sorprendido');
        }, 1500);
    }

    crearEfectosEspeciales(gatito, comportamiento) {
        switch(comportamiento) {
            case 'feliz':
                this.crearCorazones(gatito);
                break;
            case 'timido':
                this.crearLagrimas(gatito);
                break;
            case 'sorprendido':
                this.crearEfectoShock(gatito);
                break;
            case 'jugueton':
                this.crearEstrellas(gatito);
                break;
            case 'enojado':
                this.crearHumo(gatito);
                break;
        }
    }

    crearCorazones(gatito) {
        for (let i = 0; i < 6; i++) {
            const corazon = document.createElement('div');
            corazon.className = 'efecto-especial corazon';
            corazon.textContent = '💖';
            corazon.style.left = gatito.getBoundingClientRect().left + 'px';
            corazon.style.top = gatito.getBoundingClientRect().top + 'px';
            
            document.body.appendChild(corazon);
            
            anime({
                targets: corazon,
                translateY: anime.random(-80, -150),
                translateX: anime.random(-50, 50),
                opacity: [1, 0],
                scale: [0, 1.5],
                duration: 1200 + Math.random() * 500,
                easing: 'easeOutCubic',
                complete: () => corazon.remove()
            });
        }
    }

    crearLagrimas(gatito) {
        for (let i = 0; i < 4; i++) {
            const lagrima = document.createElement('div');
            lagrima.className = 'efecto-especial lagrima';
            lagrima.textContent = '💧';
            lagrima.style.left = gatito.getBoundingClientRect().left + 'px';
            lagrima.style.top = gatito.getBoundingClientRect().top + 'px';
            
            document.body.appendChild(lagrima);
            
            anime({
                targets: lagrima,
                translateY: 60,
                translateX: anime.random(-20, 20),
                opacity: [1, 0],
                scale: [0.5, 1],
                duration: 800 + Math.random() * 300,
                easing: 'easeInQuad',
                complete: () => lagrima.remove()
            });
        }
    }

    crearEfectoShock(gatito) {
        const shock = document.createElement('div');
        shock.className = 'efecto-especial shock';
        shock.textContent = '⚡';
        shock.style.left = gatito.getBoundingClientRect().left + 'px';
        shock.style.top = gatito.getBoundingClientRect().top + 'px';
        
        document.body.appendChild(shock);
        
        anime({
            targets: shock,
            scale: [0, 3],
            opacity: [1, 0],
            rotate: 180,
            duration: 600,
            easing: 'easeOutCubic',
            complete: () => shock.remove()
        });
    }

    crearEstrellas(gatito) {
        for (let i = 0; i < 5; i++) {
            const estrella = document.createElement('div');
            estrella.className = 'efecto-especial estrella';
            estrella.textContent = '⭐';
            estrella.style.left = gatito.getBoundingClientRect().left + 'px';
            estrella.style.top = gatito.getBoundingClientRect().top + 'px';
            
            document.body.appendChild(estrella);
            
            anime({
                targets: estrella,
                translateY: anime.random(-40, -100),
                translateX: anime.random(-60, 60),
                opacity: [1, 0],
                scale: [0, 1.2],
                rotate: 360,
                duration: 1000 + Math.random() * 500,
                easing: 'easeOutCubic',
                complete: () => estrella.remove()
            });
        }
    }

    crearHumo(gatito) {
        for (let i = 0; i < 3; i++) {
            const humo = document.createElement('div');
            humo.className = 'efecto-especial humo';
            humo.textContent = '💨';
            humo.style.left = gatito.getBoundingClientRect().left + 'px';
            humo.style.top = gatito.getBoundingClientRect().top + 'px';
            
            document.body.appendChild(humo);
            
            anime({
                targets: humo,
                translateY: anime.random(-30, -80),
                translateX: anime.random(30, 100),
                opacity: [0.8, 0],
                scale: [0.5, 2],
                duration: 600 + Math.random() * 400,
                easing: 'easeOutQuad',
                complete: () => humo.remove()
            });
        }
    }

    animarGatito(gatito, comportamiento = 'normal') {
        const duracion = 15000 + Math.random() * 10000;
        const personalidad = gatito.dataset.personalidad;
        
        const animacionBase = {
            targets: gatito,
            translateX: [
                { value: -100, duration: 0 },
                { value: window.innerWidth + 200, duration: duracion }
            ],
            translateY: [
                { value: anime.random(50, window.innerHeight - 100), duration: duracion }
            ],
            easing: 'easeInOutSine',
            complete: () => this.removerGatito(gatito)
        };

        if (personalidad === 'jugueton') {
            animacionBase.rotate = [{ value: [0, 360], duration: duracion }];
            animacionBase.scale = [
                { value: [0.8, 1.3], duration: duracion / 3 },
                { value: [1.3, 0.9], duration: duracion / 3 },
                { value: [0.9, 1.1], duration: duracion / 3 }
            ];
        } else if (personalidad === 'timido') {
            animacionBase.scale = [{ value: 0.8, duration: duracion }];
            animacionBase.opacity = [
                { value: 0.7, duration: duracion }
            ];
        } else {
            animacionBase.rotate = [{ value: [0, 360], duration: duracion }];
            animacionBase.scale = [
                { value: [0.8, 1.2], duration: duracion / 2 },
                { value: 0.8, duration: duracion / 2 }
            ];
        }

        anime(animacionBase);
    }

    reanudarAnimacion(gatito, comportamiento) {
        const personalidad = this.reacciones[comportamiento];
        gatito.textContent = personalidad.emojis[
            Math.floor(Math.random() * personalidad.emojis.length)
        ];
        
        this.animarGatito(gatito, comportamiento);
    }

    removerGatito(gatito) {
        const index = this.gatitos.indexOf(gatito);
        if (index > -1) {
            this.gatitos.splice(index, 1);
        }
        if (gatito.parentNode) {
            gatito.parentNode.removeChild(gatito);
        }
    }
}

//Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    const elementoAnterior = document.getElementById('anterior');
    const elementoActual = document.getElementById('actual');
    const calculadora = new Calculadora(elementoAnterior, elementoActual);
    

    const sistemaSonido = new SistemaSonido();
    const sistemaAnimaciones = new SistemaAnimaciones(sistemaSonido);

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