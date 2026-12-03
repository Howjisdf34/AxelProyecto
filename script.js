
// ==================================
// PRÁCTICA 1: CAMBIAR COLOR DE FONDO
// ==================================

const colores = [
    "#b2a8a8",
    "#d3e8d0",
    "#d5e5f5",
    "#f5dce5"
];

let posicionColor = 0;

const btnColor = document.getElementById("btnColor");

btnColor.addEventListener("click", function() {
    posicionColor++;

    if (posicionColor >= colores.length) {
        posicionColor = 0;
    }

    // Solo cambia el color en modo claro
    if (!document.body.classList.contains("dark")) {
        document.body.style.backgroundColor = colores[posicionColor];
    }
});


// ==================================
// PRÁCTICA 2: MOSTRAR Y OCULTAR TABLA
// ==================================

const btnTabla = document.getElementById("btnTabla");
const tabla = document.getElementById("tablaObras");

btnTabla.addEventListener("click", function() {
    tabla.hidden = !tabla.hidden;

    if (tabla.hidden) {
        btnTabla.innerText = "Mostrar información";
    } else {
        btnTabla.innerText = "Ocultar información";
    }
});


// ==================================
// PRÁCTICA 3: CONTADOR DE LIKES
// ==================================

let likes = 0;

const numeroLikes = document.getElementById("numeroLikes");
const sumarLike = document.getElementById("sumarLike");
const restarLike = document.getElementById("restarLike");

sumarLike.addEventListener("click", function() {
    likes++;
    numeroLikes.innerText = likes;
});

restarLike.addEventListener("click", function() {
    if (likes > 0) {
        likes--;
        numeroLikes.innerText = likes;
    }
});


// ==================================
// PRÁCTICA 6: CAMBIAR IMAGEN
// ==================================

const imagenes = [
    "img/monalisa.jpg",
    "img/noche-estrellada.jpg",
    "img/grito.jpg"
];

const titulos = [
    "La Mona Lisa",
    "La noche estrellada",
    "El grito"
];

let imagenActual = 0;
let cambiandoImagen = false;

const imagen = document.getElementById("imagenDestacada");
const titulo = document.getElementById("tituloDestacado");
const btnImagen = document.getElementById("btnImagen");

btnImagen.addEventListener("click", function() {
    if (cambiandoImagen) {
        return;
    }

    cambiandoImagen = true;
    imagen.style.opacity = "0";

    setTimeout(function() {
        imagenActual++;

        if (imagenActual >= imagenes.length) {
            imagenActual = 0;
        }

        imagen.src = imagenes[imagenActual];
        imagen.alt = titulos[imagenActual];
        titulo.innerText = titulos[imagenActual];

        imagen.style.opacity = "1";
        cambiandoImagen = false;
    }, 400);
});


// ==================================
// PRÁCTICA 7: MODO OSCURO
// ==================================

const btnModo = document.getElementById("btnModo");

btnModo.addEventListener("click", function() {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        document.body.style.backgroundColor = "";
        btnModo.innerText = "Modo claro";
        btnColor.disabled = true;
    } else {
        document.body.style.backgroundColor = colores[posicionColor];
        btnModo.innerText = "Modo oscuro";
        btnColor.disabled = false;
    }
});


// ==================================
// PRÁCTICA 4: VALIDAR FORMULARIO
// ==================================

const formulario = document.getElementById("formularioContacto");
const resultado = document.getElementById("resultadoFormulario");

formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();

    const soloLetras = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]+$/;
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (nombre.length < 3) {
        resultado.innerText = "El nombre debe tener mínimo 3 letras.";
        resultado.style.color = "red";

    } else if (!soloLetras.test(nombre)) {
        resultado.innerText = "El nombre solo debe contener letras.";
        resultado.style.color = "red";

    } else if (!correoValido.test(correo)) {
        resultado.innerText = "Escribe un correo electrónico válido.";
        resultado.style.color = "red";

    } else if (mensaje.length < 5) {
        resultado.innerText = "El mensaje debe tener mínimo 5 caracteres.";
        resultado.style.color = "red";

    } else {
        resultado.innerText =
            "Gracias por visitar mi galería, " + nombre + "!";

        resultado.style.color = "#13e210";
        formulario.reset();
    }
});
