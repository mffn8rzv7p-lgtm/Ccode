# Sencillo

Control de gastos para el celular, con dos espacios: **Personal** (solo lo ve su dueño) y **Hogar** (compartido, con quién pagó cada gasto). Aparte está **Ahorros**, privado: ingresos y total que se tiene. Total = base + ingresos − gastos que pagó la persona (personales y del hogar). Proyecto independiente.

## Partes

- `web/index.html`: toda la app.
- `web/api.php`: servidor (PHP 8.1 o superior y SQLite). La base queda fuera de la carpeta pública, en `../sencillo-datos/`.
- `web/.htaccess`: HTTPS obligatorio, cabeceras de seguridad y sin buscadores.

## Cuentas

La primera cuenta se crea con un código inicial (`/#i-CODIGO`); en `api.php` solo está su sha256. Después se entra únicamente con una invitación, que sirve una vez y vence en 7 días: la de un hogar (la crea cualquiera de sus miembros) o la de una cuenta aparte (solo la crea la primera cuenta, en Ajustes).

## Contraseña olvidada

Cada persona crea en Ajustes un código de recuperación de un solo uso (se guarda solo su sha256). Con él cambia la contraseña y se cierran las demás sesiones.

El envío por correo (`olvide`) está hecho pero apagado con `CORREO`: `hostingersite.com` prohíbe enviar correos. Para activarlo hace falta un dominio propio con correo, cambiar `SITIO` y volver a poner la opción en la pantalla de entrada.

## Copias de seguridad

- La primera visita de cada día guarda la base completa en `sencillo-datos/copias/sencillo-AAAA-MM-DD.sqlite` y la verifica. Quedan 30 días y el día 1 de cada mes por un año.
- Hostinger copia además toda la cuenta a diario, fuera de esa carpeta.

Para restaurar: guardar aparte `sencillo.sqlite`, `sencillo.sqlite-wal` y `sencillo.sqlite-shm`, quitarlos de `sencillo-datos/` y poner la copia elegida con el nombre `sencillo.sqlite`.

## Atajo de iPhone

Cada persona crea en Ajustes su enlace, `api.php?op=atajo&clave=CLAVE`, y el atajo le manda por `POST` un JSON con `cantidad` y `comercio`. No deben ir en la dirección: iOS la corta en el primer espacio (`$ 12.500` llega como `$`). Un pago igual repetido en menos de un minuto se ignora. También acepta `POST` con JSON `{"clave","monto","comercio"}`.

Para compartir el atajo, el enlace personal va en una acción Texto con pregunta de importación; nunca debe quedar escrito en el atajo compartido.

## Probar en el computador

```bash
cd sencillo/web && SENCILLO_DATOS=/tmp/sencillo php -S localhost:8000
# demostración sin servidor: http://localhost:8000/?demo
```

## Pendiente

- Salir de un hogar y borrar la cuenta.
- Para abrirla al público: registro abierto, política de datos (Ley 1581) y hosting propio.
