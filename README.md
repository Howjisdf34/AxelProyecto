# Galería de Arte — Axel Emanuel Rodríguez

Proyecto escolar de museo virtual. El catálogo conserva La Mona Lisa, La noche estrellada y El grito, con sus imágenes y descripciones originales.

## Ejecutar en local

No hay dependencias que instalar. Con Python 3, ejecuta esto desde la carpeta del proyecto:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abre [http://127.0.0.1:4173/](http://127.0.0.1:4173/) en un navegador actualizado. Usa la misma dirección y el mismo puerto al recargar para acceder a tus planes y favoritos locales.

## Tecnologías y archivos

| Archivo | Responsabilidad |
| --- | --- |
| `index.html` | Contenido, catálogo, formulario, historial, estadísticas y diálogo de confirmación |
| `style.css` | Estilos de la galería, diseño adaptable, modo oscuro y foco visible |
| `script.js` | Fondo, modo oscuro, likes, tabla, obra destacada y formulario de contacto originales |
| `museo.js` | Búsqueda, categorías, favoritos, planes de visita, validación y estadísticas |
| `img/` | Imágenes originales del catálogo |
| `diagramas/` | Diagramas editables en PlantUML |
| `evidencias/` | Capturas de Chrome con datos ficticios |

La aplicación usa HTML, CSS y JavaScript. Las rutas originales `#inicio`, `#artistas`, `#obras` y `#contacto` siguen disponibles. La planificación, el historial y el panel se encuentran en `#visitas`, `#historial` y `#estadisticas`.

## Funcionalidades nuevas

1. Búsqueda en tiempo real por obra, artista y descripción, con mensaje cuando no hay coincidencias.
2. Filtro combinado con la búsqueda, con categorías asignadas a las obras del catálogo por tema: Retrato, Paisaje y Escena simbólica.
3. Alta y baja de favoritos, contador y vista filtrada que se conserva al recargar.
4. Formulario para guardar un plan personal de visita con nombre, correo, fecha y cantidad de personas. Es un plan local sin reserva oficial ni envío de correo.
5. Historial persistente con confirmación antes de eliminar un plan.
6. Validación del formulario de visita con mensajes por campo y foco en el primer error. La fecha usa el día local del navegador y la cantidad debe ser un entero positivo.
7. Estadísticas que se actualizan al cambiar el historial o los favoritos. Muestran planes registrados, visitantes previstos y obras favoritas.

El almacenamiento local usa `museo_favoritos` para los identificadores de obras, `museo_visitas` para los planes y `museo_vista_favoritos` para la preferencia de vista. El historial guarda nombre y correo como datos de contacto locales, además de fecha, cantidad e ID. La aplicación no tiene backend ni inicio de sesión. Los datos quedan en el navegador de ese origen y pueden desaparecer al borrar sus datos de sitio.

La lectura descarta entradas inválidas o duplicadas y muestra un aviso si los datos están dañados. Si el navegador rechaza una escritura, se informa del fallo sin confirmar el cambio. El historial muestra los datos del formulario como texto.

## Diagramas

- [Casos de uso](diagramas/casos-de-uso.puml) con `<<include>>` en línea continua y `<<extend>>` en línea punteada, según el formato pedido en clase.
- [Flujo de registro](diagramas/flujo-registro.puml) con validación, persistencia y manejo de fallos.
- [Diagrama de clases](diagramas/clases.puml) con la clase real de almacenamiento, los objetos de datos y sus dependencias.

Abre los archivos `.puml` en un visor compatible con PlantUML para ver los diagramas.

## Verificación local

El proyecto original no incluía una suite de pruebas. Se verificó la aplicación servida por HTTP en Chrome automatizado con un perfil temporal.

| Verificación | Resultado |
| --- | --- |
| Título, artista y descripción, filtro combinado y estado vacío | Correcto |
| Agregar y quitar favorito, contador y restauración de la vista al recargar | Correcto |
| Campos vacíos, correo inválido, fecha pasada, cantidad decimal y cero | Rechazados sin guardar |
| Fecha de hoy y futura, historial y persistencia después de recargar | Correcto |
| Cancelar y confirmar una baja, persistencia de la baja y estadísticas | Correcto |
| Texto con sintaxis HTML, JSON corrupto, favoritos duplicados y fallo de escritura | Correcto |
| Tab, foco visible y ausencia de desbordamiento horizontal en 375, 768 y 1280 px | Correcto |
| Fondo, modo oscuro, likes, tabla, obra destacada y contacto originales | Correcto |

### Capturas de entrega

- [Búsqueda y filtro combinados](evidencias/01-busqueda-y-filtro-1280.png) y [estado sin resultados](evidencias/02-sin-resultados-1280.png).
- [Vista de favoritos y contador](evidencias/03-favoritos-1280.png).
- [Validación de visita y foco en móvil](evidencias/04-validacion-375.png).
- [Historial con una visita registrada y estadísticas](evidencias/05-historial-y-estadisticas-768.png).
- [Diálogo de confirmación de baja](evidencias/06-confirmacion-1280.png).
- Inicio y navegación a [375 px](evidencias/07-responsive-375.png), [768 px](evidencias/07-responsive-768.png) y [1280 px](evidencias/07-responsive-1280.png).

## Vercel

Al importar el proyecto, elige **Other** como preset y deja vacío el comando de compilación. Usa como raíz la carpeta que contiene `index.html`; Vercel sirve el contenido desde esa raíz cuando no existe una carpeta `public`. [Documentación de configuración de Vercel](https://vercel.com/docs/builds/configure-a-build)

**URL de Vercel:** ______________________________
# AxelProyecto
