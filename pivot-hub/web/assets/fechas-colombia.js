// Festivos (Ley 51 de 1983) y fechas comerciales de Colombia, calculados para cualquier año.
const iso = (d) => d.toISOString().slice(0, 10);
const dia = (anio, mes, d) => new Date(Date.UTC(anio, mes - 1, d));
const sumar = (fecha, dias) => new Date(fecha.getTime() + dias * 86400000);
const lunesSiguiente = (f) => sumar(f, (8 - f.getUTCDay()) % 7); // si ya es lunes, queda igual

/** El n-ésimo día de la semana del mes (0 = domingo). */
function enesimo(anio, mes, diaSemana, n) {
  const primero = dia(anio, mes, 1);
  return sumar(primero, ((diaSemana - primero.getUTCDay() + 7) % 7) + (n - 1) * 7);
}
function ultimo(anio, mes, diaSemana) {
  const fin = new Date(Date.UTC(anio, mes, 0));
  return sumar(fin, -((fin.getUTCDay() - diaSemana + 7) % 7));
}

/** Domingo de Pascua (algoritmo gregoriano anónimo). */
export function pascua(anio) {
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return dia(anio, Math.floor(n / 31), (n % 31) + 1);
}

/** Lista ordenada de { fecha: "AAAA-MM-DD", nombre, tipo: "festivo" | "comercial" }. */
export function fechasColombia(anio) {
  const p = pascua(anio);
  const festivo = (f, nombre) => ({ fecha: iso(f), nombre, tipo: "festivo" });
  const comercial = (f, nombre) => ({ fecha: iso(f), nombre, tipo: "comercial" });
  const accionDeGracias = enesimo(anio, 11, 4, 4);
  return [
    festivo(dia(anio, 1, 1), "Año Nuevo"),
    festivo(lunesSiguiente(dia(anio, 1, 6)), "Reyes Magos"),
    festivo(lunesSiguiente(dia(anio, 3, 19)), "San José"),
    festivo(sumar(p, -3), "Jueves Santo"),
    festivo(sumar(p, -2), "Viernes Santo"),
    festivo(dia(anio, 5, 1), "Día del Trabajo"),
    festivo(sumar(p, 43), "Ascensión"),
    festivo(sumar(p, 64), "Corpus Christi"),
    festivo(sumar(p, 71), "Sagrado Corazón"),
    festivo(lunesSiguiente(dia(anio, 6, 29)), "San Pedro y San Pablo"),
    festivo(dia(anio, 7, 20), "Día de la Independencia"),
    festivo(dia(anio, 8, 7), "Batalla de Boyacá"),
    festivo(lunesSiguiente(dia(anio, 8, 15)), "Asunción de la Virgen"),
    festivo(lunesSiguiente(dia(anio, 10, 12)), "Día de la Raza"),
    festivo(lunesSiguiente(dia(anio, 11, 1)), "Todos los Santos"),
    festivo(lunesSiguiente(dia(anio, 11, 11)), "Independencia de Cartagena"),
    festivo(dia(anio, 12, 8), "Inmaculada Concepción"),
    festivo(dia(anio, 12, 25), "Navidad"),
    comercial(dia(anio, 2, 14), "San Valentín"),
    comercial(dia(anio, 3, 8), "Día de la Mujer"),
    comercial(ultimo(anio, 4, 6), "Día del Niño"),
    comercial(enesimo(anio, 5, 0, 2), "Día de la Madre"),
    comercial(dia(anio, 5, 15), "Día del Maestro"),
    comercial(enesimo(anio, 6, 0, 3), "Día del Padre"),
    comercial(enesimo(anio, 9, 6, 3), "Amor y Amistad"),
    comercial(dia(anio, 10, 31), "Halloween"),
    comercial(sumar(accionDeGracias, 1), "Black Friday"),
    comercial(sumar(accionDeGracias, 4), "Cyber Monday"),
    comercial(dia(anio, 12, 7), "Noche de las Velitas"),
    comercial(dia(anio, 12, 24), "Nochebuena"),
  ].sort((a, b) => a.fecha.localeCompare(b.fecha));
}
