# susoelpaspi.com.co

Sitio estático, sin compilación ni dependencias.

- **Publicar una función:** edita solo `funciones.js` y súbelo. Las fechas que pasan se mueven solas a «Ya bajó el telón».
- **Reseñas y videos:** edita `obras.js`.
- **Los juegos:** son tres y cada uno tiene su archivo: `llegar.js`, `noterias.js` y `verbena.js`. Enlaces directos: `#llegar`, `#noterias` y `#verbena`.
- **No te rías:** los clips se cambian en `chistes.js` (Instagram, YouTube o archivo propio). La cámara solo funciona con https. Sube también la carpeta `sonrisa/`, que es el detector de sonrisas (MediaPipe, licencia Apache 2.0).
- **La verbena:** está en `verbena.js`. Arriba del archivo se ajustan velocidad y dificultad. La música es original y se genera en el navegador.
- **Ver en local:** `python3 -m http.server` dentro de esta carpeta.
- **Publicar el sitio:** sube el contenido de la carpeta a `public_html` en Hostinger. Guarda antes una copia de lo que hay. Si ya existe un `.htaccess`, agrega estas reglas al suyo en vez de reemplazarlo.
- La carpeta `img/` vieja puede quedarse: los nombres nuevos no chocan con los anteriores.
- `img/compartir.jpg` es la imagen que sale al compartir el enlace.
