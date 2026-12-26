# Sencillo

Control de gastos para el celular, con dos espacios: **Personal** (solo lo ve su dueño) y **Hogar** (compartido, con quién pagó cada gasto). Proyecto independiente.

## Partes

- `web/index.html`: toda la app.
- `web/api.php`: servidor (PHP 8.1 o superior y SQLite). La base queda fuera de la carpeta pública, en `../sencillo-datos/`.
- `web/.htaccess`: HTTPS obligatorio, cabeceras de seguridad y sin buscadores.

## Cuentas

La primera cuenta se crea con un código inicial (`/#i-CODIGO`); en `api.php` solo está su sha256. Después se entra únicamente con la invitación de un hogar: sirve una vez y vence en 7 días.

## Contraseña olvidada

`olvide` envía por `mail()` un enlace `/#r-CODIGO` que sirve una vez y vence en una hora; al usarlo se cierran las demás sesiones. El enlace usa siempre la constante `SITIO` de `api.php`: hay que cambiarla si cambia el dominio.

## Copias de seguridad

- La primera visita de cada día guarda la base completa en `sencillo-datos/copias/sencillo-AAAA-MM-DD.sqlite` y la verifica. Quedan 30 días y el día 1 de cada mes por un año.
- Hostinger copia además toda la cuenta a diario, fuera de esa carpeta.

Para restaurar: guardar aparte `sencillo.sqlite`, `sencillo.sqlite-wal` y `sencillo.sqlite-shm`, quitarlos de `sencillo-datos/` y poner la copia elegida con el nombre `sencillo.sqlite`.

## Atajo de iPhone

`POST api.php?op=atajo` con JSON `{"clave","monto","comercio"}`. Cada persona crea y anula su clave en Ajustes.

## Probar en el computador

```bash
cd sencillo/web && SENCILLO_DATOS=/tmp/sencillo php -S localhost:8000
# demostración sin servidor: http://localhost:8000/?demo
```

## Pendiente

- Salir de un hogar y borrar la cuenta.
- Para abrirla al público: registro abierto, política de datos (Ley 1581) y hosting propio.
