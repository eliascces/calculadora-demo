export class SistemaSonido {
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
            btnSonido.setAttribute('aria-pressed', String(this.sonidoActivado));
            if (this.sonidoActivado && this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
        });
    }

    reproducir(tipo) {
        if (!this.sonidoActivado || this.enConcentracion) return;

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
