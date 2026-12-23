/* ============================================================
   FUNCIONES DE LA GIRA. Este es el único archivo que hay que
   tocar para publicar una fecha nueva.

   1. Copia un bloque { ... }, pégalo debajo y cambia los datos.
   2. Sube este archivo a Hostinger. Nada más.

   Las funciones se ordenan solas y, cuando pasan, se mueven
   solas a "Ya bajó el telón".

   utc: Colombia '-05:00' · Miami en verano '-04:00' · Costa Rica '-06:00'
   Opcionales: direccion, precio, publico, agotado: true
   ============================================================ */
window.FUNCIONES = [
  {
    id: 'medellin-cuando-el-show',
    fecha: '2026-12-12', hora: '20:00', utc: '-05:00',
    artista: 'Dany Hoyos', obra: 'Cuando el Show se Acaba',
    ciudad: 'Medellín', pais: 'Colombia', teatro: 'Teatro Universidad de Medellín',
    foto: 'img/dany-silletas.webp',
    boletas: 'https://tickets.eticketablanca.com/event/cuando-el-show-se-acaba-1q4klg'
  },
  {
    id: 'medellin-puro-teatro',
    fecha: '2027-02-20', hora: '20:00', utc: '-05:00',
    artista: 'Suso el Paspi', obra: 'Puro Teatro',
    ciudad: 'Medellín', pais: 'Colombia', teatro: 'Teatro Pablo Tobón Uribe',
    direccion: 'Cra. 40 #51-24', precio: 70000, publico: 'Para todas las edades',
    foto: 'img/suso-telon.webp',
    boletas: 'https://tickets.eticketablanca.com/event/puro-teatro-jtp2bv?eventId=6b16f7e1efffef8646818bde'
  }
];
