# Demo del consultorio dental

PWA de una sola carpeta (HTML, CSS y JavaScript, sin frameworks ni servidor). Los datos de ejemplo son inventados y se guardan en el navegador (localStorage). Las fechas se generan relativas a hoy y se reinician cada día.

## Archivos

- `index.html`: pantalla única de la app.
- `css/styles.css`: estilos pensados primero para iPhone.
- `js/data.js`: 15 pacientes, citas e ideas de contenido de ejemplo.
- `js/app.js`: pantallas y lógica.
- `manifest.webmanifest`, `sw.js`, `icons/`: instalación en la pantalla de inicio y uso sin conexión.

## Probar en la computadora

```powershell
python -m http.server 8080
```

Abre http://localhost:8080 y, en el navegador, activa la vista de teléfono.

## Publicar gratis (Netlify, la opción más rápida)

1. Entra a https://app.netlify.com/drop e inicia sesión.
2. Arrastra la carpeta completa `ConsultorioMemo` a la página.
3. Netlify te da una dirección `https://...netlify.app`. Esa es la que abres en el iPhone.

## Agregar a la pantalla de inicio del iPhone

1. Abre la dirección en Safari (tiene que ser Safari).
2. Toca el botón de compartir y luego "Agregar a pantalla de inicio".
3. Toca "Agregar". Se abre como app, a pantalla completa.

## Restablecer los datos de ejemplo

Toca cinco veces seguidas el nombre "Consultorio" (arriba a la izquierda) y confirma.
