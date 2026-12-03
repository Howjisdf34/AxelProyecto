(() => {
    "use strict";

    const porId = id => document.getElementById(id);
    const claveFavoritos = "museo_favoritos";
    const claveVisitas = "museo_visitas";
    const claveVistaFavoritos = "museo_vista_favoritos";
    const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const obras = Array.from(document.querySelectorAll("#catalogo article"), tarjeta => ({
        id: tarjeta.dataset.obra,
        titulo: tarjeta.querySelector("h3").textContent,
        categoria: tarjeta.dataset.categoria,
        texto: normalizar([
            tarjeta.querySelector("h3").textContent,
            tarjeta.dataset.artista,
            tarjeta.querySelector("p").textContent
        ].join(" ").replace(/\s+/g, " ")),
        tarjeta,
        boton: tarjeta.querySelector(".favorito")
    }));
    const idsObras = new Set(obras.map(obra => obra.id));
    const buscador = porId("buscarObra");
    const categoria = porId("categoriaObra");
    const vistaFavoritos = porId("verFavoritos");
    const estadoFavoritos = porId("estadoFavoritos");
    const estadoHistorial = porId("estadoHistorial");
    const formularioVisita = porId("formularioVisita");
    const estadoVisita = porId("estadoVisita");
    const listaVisitas = porId("listaVisitas");
    const dialogo = porId("confirmarBaja");
    const formatoNumero = new Intl.NumberFormat("es-MX");
    const formatoFecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: "UTC" });
    const campos = ["Nombre", "Correo", "Fecha", "Personas"].map(nombre => ({
        entrada: porId(nombre.toLowerCase() + "Visita"),
        error: porId("error" + nombre + "Visita")
    }));
    let favoritos = [];
    let visitas = [];
    let visitaPendiente;

    function fechaLocal() {
        const ahora = new Date();
        const mes = String(ahora.getMonth() + 1).padStart(2, "0");
        const dia = String(ahora.getDate()).padStart(2, "0");
        return ahora.getFullYear() + "-" + mes + "-" + dia;
    }

    function fechaValida(fecha) {
        if (typeof fecha !== "string" || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fecha) || fecha.startsWith("0000")) {
            return false;
        }
        const instante = new Date(fecha + "T00:00:00Z");
        return Number.isFinite(instante.getTime()) && instante.toISOString().slice(0, 10) === fecha;
    }

    function nombreValido(nombre) {
        return typeof nombre === "string" && nombre.trim().length > 0 && nombre.length <= 60;
    }

    function correoValido(correo) {
        return typeof correo === "string" && correo.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
    }

    function cantidadValida(personas) {
        return Number.isSafeInteger(personas) && personas > 0;
    }

    function visitaValida(visita) {
        return visita && typeof visita.id === "string" && visita.id.trim() !== "" &&
            nombreValido(visita.nombre) && correoValido(visita.correo) &&
            fechaValida(visita.fecha) && cantidadValida(visita.personas);
    }

    class AlmacenMuseo {
        constructor(clave, validar, identificar) {
            this.clave = clave;
            this.validar = validar;
            this.identificar = identificar;
        }

        leer() {
            const texto = localStorage.getItem(this.clave);
            if (texto === null) return { registros: [], corrupto: false };

            let datos;
            try {
                datos = JSON.parse(texto);
            } catch {
                return { registros: [], corrupto: true };
            }
            if (!Array.isArray(datos)) return { registros: [], corrupto: true };

            const ids = new Set();
            const registros = datos.filter(dato => {
                if (!this.validar(dato)) return false;
                const id = this.identificar(dato);
                if (ids.has(id)) return false;
                ids.add(id);
                return true;
            });
            return { registros, corrupto: registros.length !== datos.length };
        }

        guardar(registros) {
            localStorage.setItem(this.clave, JSON.stringify(registros));
        }
    }

    const almacenFavoritos = new AlmacenMuseo(claveFavoritos, id => idsObras.has(id), id => id);
    const almacenVisitas = new AlmacenMuseo(claveVisitas, visitaValida, visita => visita.id);

    function cargar(almacen, estado, anteriores) {
        try {
            const { registros, corrupto } = almacen.leer();
            estado.textContent = corrupto
                ? "Se encontraron datos locales dañados. Se muestran solo los registros válidos."
                : "";
            return registros;
        } catch {
            estado.textContent = "No se pudo leer el almacenamiento de este navegador.";
            return anteriores;
        }
    }

    function actualizarEstadisticas() {
        porId("totalVisitas").textContent = formatoNumero.format(visitas.length);
        const visitantes = visitas.reduce((total, visita) => total + BigInt(visita.personas), 0n);
        porId("totalVisitantes").textContent = formatoNumero.format(visitantes);
        porId("totalFavoritosPanel").textContent = formatoNumero.format(favoritos.length);
    }

    function mostrarCatalogo() {
        const consulta = normalizar(buscador.value.trim().replace(/\s+/g, " "));
        const soloFavoritos = vistaFavoritos.getAttribute("aria-pressed") === "true";
        let visibles = 0;
        for (const obra of obras) {
            const esFavorita = favoritos.includes(obra.id);
            const visible = obra.texto.includes(consulta) &&
                (!categoria.value || obra.categoria === categoria.value) &&
                (!soloFavoritos || esFavorita);
            obra.boton.classList.toggle("es-favorita", esFavorita);
            const accion = esFavorita ? "Quitar de favoritos" : "Agregar a favoritos";
            obra.boton.textContent = accion;
            obra.boton.setAttribute("aria-label", accion + ": " + obra.titulo);
            obra.tarjeta.hidden = !visible;
            if (visible) visibles++;
        }
        porId("totalFavoritos").textContent = formatoNumero.format(favoritos.length);
        porId("estadoCatalogo").textContent = visibles === 0
            ? "No hay obras que coincidan con la búsqueda, los filtros o la vista seleccionada."
            : visibles + (visibles === 1 ? " obra visible" : " obras visibles");
    }

    function alternarFavorito(obra) {
        try {
            const { registros } = almacenFavoritos.leer();
            const nuevos = registros.includes(obra.id)
                ? registros.filter(id => id !== obra.id)
                : [...registros, obra.id];
            almacenFavoritos.guardar(nuevos);
            favoritos = nuevos;
        } catch {
            estadoFavoritos.textContent = "No se pudo guardar el cambio en favoritos. Revisa el almacenamiento del navegador.";
            return;
        }

        estadoFavoritos.textContent = "";
        mostrarCatalogo();
        actualizarEstadisticas();
        if (obra.tarjeta.hidden) vistaFavoritos.focus();
    }

    function mostrarHistorial() {
        const fragmento = document.createDocumentFragment();
        for (const visita of visitas) {
            const item = document.createElement("li");
            const nombre = document.createElement("strong");
            const detalle = document.createElement("p");
            const correo = document.createElement("p");
            const boton = document.createElement("button");
            nombre.textContent = visita.nombre;
            detalle.textContent = formatoFecha.format(new Date(visita.fecha + "T00:00:00Z")) +
                " · " + formatoNumero.format(visita.personas) + (visita.personas === 1 ? " persona" : " personas");
            correo.textContent = visita.correo;
            boton.type = "button";
            boton.textContent = "Eliminar";
            boton.setAttribute("aria-label", "Eliminar plan de " + visita.nombre + ", " + detalle.textContent);
            boton.addEventListener("click", () => {
                visitaPendiente = visita.id;
                porId("detalleBaja").textContent = "¿Eliminar el plan de " + visita.nombre + " del " +
                    formatoFecha.format(new Date(visita.fecha + "T00:00:00Z")) + "?";
                dialogo.returnValue = "";
                dialogo.showModal();
            });
            item.append(nombre, detalle, correo, boton);
            fragmento.append(item);
        }
        listaVisitas.replaceChildren(fragmento);
        porId("historialVacio").hidden = visitas.length > 0;
    }

    function idVisita(registros) {
        let id;
        do {
            const bytes = crypto.getRandomValues(new Uint8Array(16));
            id = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
        } while (registros.some(visita => visita.id === id));
        return id;
    }

    function marcarError(campo, mensaje) {
        campo.error.textContent = mensaje;
        if (mensaje) campo.entrada.setAttribute("aria-invalid", "true");
        else campo.entrada.removeAttribute("aria-invalid");
    }

    function guardarVisita(evento) {
        evento.preventDefault();
        const [nombre, correo, fecha, cantidad] = campos.map(campo => campo.entrada.value.trim());
        const personas = Number(cantidad);
        const hoy = fechaLocal();
        campos[2].entrada.min = hoy;
        const mensajes = [
            nombreValido(nombre) ? "" : "Escribe un nombre de 1 a 60 caracteres.",
            correoValido(correo) && !campos[1].entrada.validity.typeMismatch ? "" : "Escribe un correo electrónico válido.",
            fechaValida(fecha) && fecha >= hoy ? "" : "Elige una fecha válida de hoy en adelante.",
            /^\d+$/.test(cantidad) && cantidadValida(personas) ? "" : "Escribe una cantidad entera positiva."
        ];
        campos.forEach((campo, indice) => marcarError(campo, mensajes[indice]));
        const primerError = mensajes.findIndex(Boolean);
        if (primerError !== -1) {
            estadoVisita.textContent = "Revisa los campos indicados.";
            campos[primerError].entrada.focus();
            return;
        }

        try {
            const { registros } = almacenVisitas.leer();
            const nuevos = [...registros, { id: idVisita(registros), nombre, correo, fecha, personas }];
            almacenVisitas.guardar(nuevos);
            visitas = nuevos;
        } catch {
            estadoVisita.textContent = "No se pudo guardar el plan. Revisa el almacenamiento del navegador e inténtalo de nuevo.";
            return;
        }

        formularioVisita.reset();
        estadoVisita.textContent = "Plan guardado en el historial de este navegador.";
        estadoHistorial.textContent = "";
        mostrarHistorial();
        actualizarEstadisticas();
    }

    dialogo.addEventListener("close", () => {
        if (dialogo.returnValue !== "eliminar" || !visitaPendiente) return;

        try {
            const { registros } = almacenVisitas.leer();
            const nuevos = registros.filter(visita => visita.id !== visitaPendiente);
            if (nuevos.length !== registros.length) almacenVisitas.guardar(nuevos);
            visitas = nuevos;
            estadoHistorial.textContent = nuevos.length !== registros.length
                ? "Plan eliminado."
                : "El plan ya no está en el historial.";
            mostrarHistorial();
            actualizarEstadisticas();
            porId("tituloHistorial").focus();
        } catch {
            estadoHistorial.textContent = "No se pudo eliminar el plan. Revisa el almacenamiento del navegador.";
        }
    });

    for (const nombre of new Set(obras.map(obra => obra.categoria))) {
        categoria.add(new Option(nombre, nombre));
    }
    for (const obra of obras) {
        obra.boton.addEventListener("click", () => alternarFavorito(obra));
    }
    buscador.addEventListener("input", mostrarCatalogo);
    categoria.addEventListener("change", mostrarCatalogo);
    vistaFavoritos.addEventListener("click", () => {
        const activar = vistaFavoritos.getAttribute("aria-pressed") !== "true";
        vistaFavoritos.setAttribute("aria-pressed", String(activar));
        try {
            localStorage.setItem(claveVistaFavoritos, String(activar));
            estadoFavoritos.textContent = "";
        } catch {
            estadoFavoritos.textContent = "La vista cambió, pero no se pudo guardar para la próxima visita.";
        }
        mostrarCatalogo();
    });
    campos[2].entrada.min = fechaLocal();
    campos[2].entrada.addEventListener("focus", () => {
        campos[2].entrada.min = fechaLocal();
    });
    for (const campo of campos) {
        campo.entrada.addEventListener("input", () => marcarError(campo, ""));
    }
    formularioVisita.addEventListener("submit", guardarVisita);

    function cargarFavoritos() {
        favoritos = cargar(almacenFavoritos, estadoFavoritos, favoritos);
        mostrarCatalogo();
    }

    function cargarVisitas() {
        visitas = cargar(almacenVisitas, estadoHistorial, visitas);
        mostrarHistorial();
    }

    function cargarVistaFavoritos() {
        try {
            const preferencia = localStorage.getItem(claveVistaFavoritos);
            vistaFavoritos.setAttribute("aria-pressed", String(preferencia === "true"));
        } catch {
            estadoFavoritos.textContent = "No se pudo leer el almacenamiento de este navegador.";
        }
    }

    window.addEventListener("storage", evento => {
        if (evento.key === claveVistaFavoritos || evento.key === null) {
            cargarVistaFavoritos();
            mostrarCatalogo();
        }
        if (evento.key === claveFavoritos || evento.key === null) cargarFavoritos();
        if (evento.key === claveVisitas || evento.key === null) cargarVisitas();
        actualizarEstadisticas();
    });
    cargarVistaFavoritos();
    cargarFavoritos();
    cargarVisitas();
    actualizarEstadisticas();
})();
