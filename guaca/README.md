# Guaca, inglés en viaje

Webapp para que hispanohablantes aprendan inglés desde cero (nivel A1). Es estática: sin servidor, sin base de datos y sin compilación.

- **Probarla:** abre `web/index.html` en el navegador.
- **En línea:** https://guaca.pivotagencia.com (Hostinger).
- **Publicarla:** sube el contenido de `web/` a cualquier hosting (en Hostinger, a `public_html`). El micrófono exige HTTPS.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `web/js/curso.js` | Todo el contenido: unidades, palabras, frases, gramática y conversaciones. El formato se explica al inicio |
| `web/js/motor.js` | Progreso, repaso espaciado, vidas, racha, misiones, voz y corrección de respuestas |
| `web/js/app.js` | Pantallas, lecciones y minijuegos |
| `web/js/arte.js` | La guacamaya y las ciudades (SVG) |
| `web/js/dibujos.js` | Dibujos de vocabulario, generados con `scripts/dibujos.py` |
| `web/img/icono.svg` | Icono de la app; los PNG salen de `node scripts/iconos.js` |

El progreso se guarda en el navegador de cada persona (`localStorage`, clave `guaca.v1`): no pasa de un dispositivo a otro.
Publicada como artifact de Claude, además guarda una copia privada por usuario.

Dibujos de vocabulario: Fluent Emoji, © Microsoft, licencia MIT.
