# Sencillo

Control de gastos personales, pensado primero para el celular. Proyecto independiente. El nombre es provisional.

**Estado: demostración.** Los datos son de ejemplo y se guardan solo en el navegador (`localStorage`). No hay cuentas ni servidor, y el pago con Apple Pay es una simulación.

## Ver

```bash
cd sencillo/web && python3 -m http.server 8000
```

## Qué sigue

1. Base de datos propia con cuentas, donde cada persona solo ve sus gastos (registro cerrado al inicio).
2. Clave personal por usuario, que se pueda anular, y una dirección que reciba los gastos del atajo.
3. Atajo de iPhone con la automatización de Transacción (Apple Pay).
4. Para abrirla al público: registro, guía de instalación y política de datos (Ley 1581).
