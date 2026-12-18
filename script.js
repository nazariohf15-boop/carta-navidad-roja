const btnAbrir = document.getElementById('btn-abrir');
const indicacion = document.getElementById('indicacion');
const pantallaSobre = document.getElementById('pantalla-sobre');
const videoTransicion = document.getElementById('video-transicion');
const contenidoCarta = document.getElementById('contenido-carta');
const musica = document.getElementById('musica');
const btnMusica = document.getElementById('btn-musica');

let yaInicio = false;
let yaTermino = false;
let reproduciendoMusica = false;
let timerSeguridad = null;

function pasarACarta() {
    if (yaTermino) return;
    yaTermino = true;

    if (timerSeguridad) {
        clearTimeout(timerSeguridad);
        timerSeguridad = null;
    }

    if (videoTransicion) {
        videoTransicion.loop = false;
        videoTransicion.pause();
        videoTransicion.classList.remove('reproduciendo');
    }

    if (contenidoCarta) {
        contenidoCarta.classList.add('mostrar-carta');
    }

    if (pantallaSobre) {
        pantallaSobre.classList.add('ocultar-pantalla');
    }
}

function iniciarExperiencia() {
    if (yaInicio) return;
    yaInicio = true;

    // 1. Ocultar botón y texto de inmediato
    if (btnAbrir) {
        btnAbrir.disabled = true;
        btnAbrir.classList.add('oculto-elemento');
    }
    if (indicacion) {
        indicacion.classList.add('oculto-elemento');
    }

    // 2. Reproducir canción de fondo
    if (musica) {
        musica.volume = 0.65;
        musica.play().then(() => {
            reproduciendoMusica = true;
            if (btnMusica) btnMusica.textContent = '🔊';
        }).catch(() => {
            reproduciendoMusica = false;
            if (btnMusica) btnMusica.textContent = '🔇';
        });
    }

    // 3. Reproducir video una sola vez
    if (!videoTransicion) {
        pasarACarta();
        return;
    }

    videoTransicion.removeAttribute('loop');
    videoTransicion.loop = false;
    videoTransicion.currentTime = 0;
    videoTransicion.classList.add('reproduciendo');

    videoTransicion.addEventListener('ended', pasarACarta, { once: true });
    videoTransicion.addEventListener('error', pasarACarta, { once: true });

    // Si el archivo MP4 tiene bucle interno, detecta cuando da la vuelta y corta
    videoTransicion.addEventListener('timeupdate', () => {
        if (yaTermino) return;
        if (videoTransicion.duration > 0 && videoTransicion.currentTime >= videoTransicion.duration - 0.12) {
            pasarACarta();
        }
    });

    const promesaPlay = videoTransicion.play();
    if (promesaPlay && typeof promesaPlay.then === 'function') {
        promesaPlay.then(() => {
            if (!isNaN(videoTransicion.duration) && videoTransicion.duration > 0) {
                timerSeguridad = setTimeout(pasarACarta, (videoTransicion.duration * 1000) + 350);
            } else {
                timerSeguridad = setTimeout(pasarACarta, 4500);
            }
        }).catch(() => {
            pasarACarta();
        });
    } else {
        timerSeguridad = setTimeout(pasarACarta, 4500);
    }
}

if (btnAbrir) {
    btnAbrir.addEventListener('click', iniciarExperiencia);
}

if (btnMusica && musica) {
    btnMusica.addEventListener('click', () => {
        if (reproduciendoMusica) {
            musica.pause();
            btnMusica.textContent = '🔇';
            reproduciendoMusica = false;
        } else {
            musica.play().then(() => {
                btnMusica.textContent = '🔊';
                reproduciendoMusica = true;
            }).catch(() => {});
        }
    });
}