// App: Plan del año (estrategia → calendario → parrillas → guiones). Cada etapa se aprueba antes de seguir.
import { MODO_DEMO, demo, el, formatoFecha, invocar, paginaApp, sb, sesionActual } from "../assets/hub.js";
import { fechasColombia } from "../assets/fechas-colombia.js";

const app = document.getElementById("app");
let email = "";
let vista = 0; // cambia con cada pantalla: evita que una respuesta tardía pinte sobre otra
const pagina = (...c) => { vista++; paginaApp(app, "Plan 2027", email, ...c); };

const REDES = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube", x: "X" };
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const INTENSIDAD = { base: "Base", impulso: "Impulso", pico: "Pico" };
const ETAPAS = [["estrategia", "Estrategia"], ["calendario", "Calendario"], ["parrillas", "Parrillas"], ["guiones", "Guiones"]];
const VIDEOS = ["Reel", "Video"];

const mesISO = (plan, n) => `${plan.anio}-${String(n).padStart(2, "0")}-01`;
const numMes = (iso) => Number(iso.slice(5, 7));
const mensaje = (clase, t) => el("p", { class: `mensaje mensaje--${clase}` }, t);
const lista = (items) => (items?.length ? el("ul", { class: "lista" }, items.map((x) => el("li", {}, x))) : null);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const anioSugerido = () => { const h = new Date(); return h.getFullYear() + (h.getMonth() >= 8 ? 1 : 0); };

// ---------- Datos ----------
// En la demostración todo vive en sessionStorage: se puede recorrer el flujo completo sin tocar la base de datos.

const LLAVE_PLAN = "demo-plan";
const LLAVE_PARRILLAS = "demo-plan-parrillas"; // también la lee la app Parrillas
const leerSesion = (k) => JSON.parse(sessionStorage.getItem(k) ?? "null");
const escribirSesion = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));

let demoCache = null;
const datosDemo = async () => (demoCache ??= await demo());
async function estadoDemo() {
  const s = leerSesion(LLAVE_PLAN);
  if (s) return s;
  const nuevo = { plan: (await datosDemo()).plan, guiones: [] };
  escribirSesion(LLAVE_PLAN, nuevo);
  return nuevo;
}

async function listar() {
  if (MODO_DEMO) return [(await estadoDemo()).plan];
  const { data, error } = await sb.from("hub_planes")
    .select("id, cliente, anio, redes, estrategia_aprobada_en, calendario_aprobado_en").order("anio", { ascending: false }).order("cliente").limit(100);
  if (error) throw error;
  return data;
}

async function leer(id) {
  if (MODO_DEMO) {
    const s = await estadoDemo();
    if (id !== s.plan.id) throw new Error("no existe");
    const parrillas = Object.values(leerSesion(LLAVE_PARRILLAS) ?? {})
      .map((x) => ({ ...x.parrilla, publicaciones: x.publicaciones }));
    return { plan: s.plan, guiones: s.guiones, parrillas };
  }
  const [p, pa, g] = await Promise.all([
    sb.from("hub_planes").select("*").eq("id", id).single(),
    sb.from("hub_parrillas").select("id, mes, redes, publicaciones:hub_publicaciones(id, formato, titulo)").eq("plan_id", id).order("mes"),
    sb.from("hub_guiones").select("*").eq("plan_id", id).order("mes").order("orden"),
  ]);
  for (const r of [p, pa, g]) if (r.error) throw r.error;
  return { plan: p.data, parrillas: pa.data, guiones: g.data };
}

async function guardarPlan(plan, cambios) {
  if (MODO_DEMO) {
    const s = await estadoDemo();
    Object.assign(s.plan, cambios);
    escribirSesion(LLAVE_PLAN, s);
  } else {
    const { data, error } = await sb.from("hub_planes").update(cambios).eq("id", plan.id).select("id");
    if (error || !data.length) throw new Error("No se pudo guardar. Inténtalo de nuevo.");
  }
  Object.assign(plan, cambios);
}

async function guardarGuion(guion, cambios) {
  if (MODO_DEMO) {
    const s = await estadoDemo();
    Object.assign(s.guiones.find((x) => x.id === guion.id), cambios);
    escribirSesion(LLAVE_PLAN, s);
  } else {
    const { data, error } = await sb.from("hub_guiones").update(cambios).eq("id", guion.id).select("id");
    if (error || !data.length) throw new Error("No se pudo guardar el guion.");
  }
  Object.assign(guion, cambios);
}

async function borrarGuion(guion) {
  if (MODO_DEMO) {
    const s = await estadoDemo();
    s.guiones = s.guiones.filter((x) => x.id !== guion.id);
    return escribirSesion(LLAVE_PLAN, s);
  }
  const { error } = await sb.from("hub_guiones").delete().eq("id", guion.id);
  if (error) throw new Error("No se pudo borrar el guion.");
}

/** Pone el guion en el campo "Idea visual / guion" de su publicación. */
async function enviarAParrilla(guion) {
  const idea = textoGuion(guion);
  if (MODO_DEMO) {
    const todas = leerSesion(LLAVE_PARRILLAS) ?? {};
    for (const x of Object.values(todas)) for (const p of x.publicaciones) if (p.id === guion.publicacion_id) p.idea_visual = idea;
    return escribirSesion(LLAVE_PARRILLAS, todas);
  }
  const { data, error } = await sb.from("hub_publicaciones").update({ idea_visual: idea }).eq("id", guion.publicacion_id).select("id");
  if (error || !data.length) throw new Error("No se pudo enviar el guion a la parrilla.");
}

// ---------- Generación ----------

async function generarCalendario(plan) {
  if (MODO_DEMO) {
    await espera(900);
    return guardarPlan(plan, { calendario: (await datosDemo()).ejemplo.calendario });
  }
  await invocar("hub-ia", { accion: "plan_calendario", plan_id: plan.id, fechas: fechasColombia(plan.anio).map(({ fecha, nombre }) => ({ fecha, nombre })) });
}

/** Datos con los que nace la parrilla de un mes. */
function parrillaDelMes(plan, m) {
  const nombres = new Map(fechasColombia(plan.anio).map((f) => [f.fecha, f.nombre]));
  const fechas = m.fechas.map((f) => `${nombres.get(f) ?? "Fecha clave"} (${f})`);
  return {
    plan_id: plan.id,
    cliente: plan.cliente,
    mes: mesISO(plan, m.mes),
    brief_id: plan.brief_id ?? null,
    redes: plan.redes,
    pilares: [...m.pilares, ...plan.estrategia.pilares.map((p) => p.nombre).filter((n) => !m.pilares.includes(n))],
    objetivo: m.objetivo || null,
    notas: [
      m.tema && `Tema del mes: ${m.tema}.`,
      m.campana && `Campaña: ${m.campana}.`,
      m.mensaje && `Mensaje: ${m.mensaje}`,
      `Intensidad: ${INTENSIDAD[m.intensidad]}.`,
      m.pilares.length && `Este mes mandan los pilares: ${m.pilares.join(", ")}.`,
      fechas.length && `Fechas clave: ${fechas.join(", ")}.`,
      `Tono: ${plan.estrategia.mensaje.tono}`,
    ].filter(Boolean).join("\n"),
  };
}

async function crearParrilla(plan, m, frecuencia, conIA) {
  const base = parrillaDelMes(plan, m);
  if (MODO_DEMO) {
    await espera(700);
    const id = `demo-plan-${m.mes}`;
    const ideas = conIA ? (await datosDemo()).ejemplo.publicaciones : [];
    const publicaciones = ideas.map((x, i) => ({
      id: `${id}-${i}`, parrilla_id: id, fecha: `${base.mes.slice(0, 8)}${String(2 + i * 3).padStart(2, "0")}`, hora: i % 2 ? "12:30" : "18:00",
      red: plan.redes[i % plan.redes.length], formato: x.formato, pilar: x.pilar, titulo: x.titulo, copy: x.copy,
      hashtags: ["#cafedeespecialidad", "#cafecolombiano"], idea_visual: x.idea_visual, arte_url: null, estado: "idea", orden: i,
    }));
    const todas = leerSesion(LLAVE_PARRILLAS) ?? {};
    todas[id] = { parrilla: { ...base, id }, publicaciones };
    escribirSesion(LLAVE_PARRILLAS, todas);
    return {};
  }
  const { data, error } = await sb.from("hub_parrillas").insert(base).select("id").single();
  if (error) throw new Error(error.code === "23505" ? "Alguien del equipo ya creó la parrilla de ese mes. Recarga la página para verla." : "No pudimos crear la parrilla. Inténtalo de nuevo.");
  if (!conIA) return {};
  try {
    await invocar("hub-ia", { accion: "parrilla_generar", parrilla_id: data.id, frecuencia });
    return {};
  } catch (e) {
    return { aviso: `La parrilla se creó, pero la IA no pudo llenarla: ${e.message} Puedes llenarla desde Parrillas.` };
  }
}

async function generarGuiones(plan, parrilla) {
  if (MODO_DEMO) {
    await espera(900);
    const { ejemplo } = await datosDemo();
    const s = await estadoDemo();
    const hechos = new Set(s.guiones.map((g) => g.publicacion_id));
    for (const p of parrilla.publicaciones) {
      const modelo = ejemplo.publicaciones[p.orden];
      if (!modelo?.guion || hechos.has(p.id)) continue;
      s.guiones.push({ ...modelo.guion, id: `g-${p.id}`, plan_id: plan.id, publicacion_id: p.id, mes: parrilla.mes, titulo: p.titulo, pilar: p.pilar, estado: "borrador", orden: p.orden });
    }
    escribirSesion(LLAVE_PLAN, s);
    return { faltan: 0 };
  }
  return invocar("hub-ia", { accion: "plan_guiones", plan_id: plan.id, parrilla_id: parrilla.id });
}

function textoGuion(g) {
  return [
    `GANCHO: ${g.gancho}`,
    ...g.escenas.map((e, i) => [`ESCENA ${i + 1}: ${e.plano}`, e.dice && `Dice: ${e.dice}`, e.texto_pantalla && `En pantalla: ${e.texto_pantalla}`].filter(Boolean).join("\n")),
    `LLAMADO: ${g.llamado}`,
    g.produccion && `PRODUCCIÓN: ${g.produccion}`,
  ].filter(Boolean).join("\n\n");
}

// ---------- Diálogos ----------

/** Pregunta antes de una acción que borra, reemplaza o bloquea algo. */
function confirmar(pregunta, textoBoton, accion) {
  const d = el("dialog", { class: "plan-confirmar", "aria-label": pregunta });
  d.append(el("p", {}, pregunta), el("div", { class: "plan-botones" },
    el("button", { type: "button", class: "boton boton--rojo", onclick: () => { d.close(); accion(); } }, textoBoton),
    el("button", { type: "button", class: "boton boton--borde", onclick: () => d.close() }, "Cancelar")));
  document.body.append(d);
  d.addEventListener("close", () => d.remove());
  d.showModal();
}

/**
 * Panel lateral para editar un objeto.
 * campos: [{ k, etiqueta, tipo: "texto" | "area" | "lista" | "numero" | "opciones" | "casillas", opciones, ayuda }]
 */
function panelEdicion(titulo, valores, campos, guardar, borrar) {
  const d = el("dialog", { class: "panel", "aria-label": titulo });
  const aviso = el("div", { role: "status", "aria-live": "polite" });
  const lectores = {};
  const controles = campos.map((c) => {
    const id = `e-${c.k}`;
    const v = valores[c.k];
    if (c.tipo === "casillas") {
      const cajas = c.opciones.map(([valor, texto]) => [valor, el("input", { type: "checkbox", checked: (v ?? []).includes(valor) }), texto]);
      lectores[c.k] = () => cajas.filter(([, x]) => x.checked).map(([valor]) => valor);
      return el("fieldset", { class: "plan-casillas" }, el("legend", {}, c.etiqueta),
        cajas.length ? cajas.map(([, x, t]) => el("label", { class: "casilla" }, x, t)) : el("p", { class: "secundario pequeno" }, "No hay opciones para este mes."));
    }
    let control;
    if (c.tipo === "opciones") control = el("select", { id }, c.opciones.map(([valor, t]) => el("option", { value: valor, selected: valor === v }, t)));
    else if (c.tipo === "area" || c.tipo === "lista") {
      control = el("textarea", { id, rows: c.tipo === "lista" ? "5" : "3" });
      control.value = c.tipo === "lista" ? (v ?? []).join("\n") : v ?? "";
    } else control = el("input", { id, value: v ?? "", ...(c.tipo === "numero" ? { type: "number", min: "0", max: c.max ?? "100" } : {}), required: c.requerido });
    lectores[c.k] = () => {
      const t = control.value.trim();
      if (c.tipo === "lista") return t.split("\n").map((s) => s.trim()).filter(Boolean);
      if (c.tipo === "numero") return Math.max(0, Math.round(Number(t) || 0));
      return t;
    };
    return el("div", { class: "campo" }, el("label", { for: id }, c.etiqueta), control,
      c.tipo === "lista" || c.ayuda ? el("span", { class: "ayuda" }, c.ayuda ?? "Uno por línea.") : null);
  });
  const boton = el("button", { class: "boton boton--rojo", type: "submit" }, "Guardar");
  const intentar = async (accion) => {
    boton.disabled = true;
    try { await accion(); d.close(); } catch (e) { aviso.replaceChildren(mensaje("error", e.message)); boton.disabled = false; }
  };
  d.append(el("form", { class: "panel__cuerpo", onsubmit: (ev) => {
    ev.preventDefault();
    intentar(() => guardar(Object.fromEntries(Object.entries(lectores).map(([k, f]) => [k, f()]))));
  } },
    el("div", { class: "panel__cabeza" }, el("h2", { class: "titulo-m" }, titulo),
      el("button", { type: "button", class: "boton boton--texto", onclick: () => d.close() }, "Cerrar")),
    controles,
    el("div", { class: "informe__acciones" }, boton,
      borrar ? el("button", { type: "button", class: "boton boton--borde", onclick: () => confirmar(borrar.pregunta, "Borrar", () => intentar(borrar.accion)) }, "Borrar") : null),
    aviso));
  document.body.append(d);
  d.addEventListener("close", () => d.remove());
  d.showModal();
}

// ---------- Lista y creación ----------

async function vistaLista() {
  const cont = el("div", { class: "rejilla rejilla--3" }, el("p", { class: "secundario" }, "Cargando…"));
  pagina(
    el("section", { class: "hero-hub" },
      el("h1", { class: "titulo-xl" }, "Plan 2027", el("span", { class: "excl" }, "!")),
      el("p", { class: "parrafo-grande secundario" }, "El año de cada cliente, de la estrategia al guion. El equipo aprueba cada etapa antes de pasar a la siguiente."),
      el("a", { class: "boton boton--rojo", href: "#/nuevo" }, "Nuevo plan")),
    cont);
  try {
    const filas = await listar();
    cont.replaceChildren(...(filas.length ? filas.map((p) => el("a", { class: "tarjeta app-tarjeta", href: `#/plan/${p.id}` },
      el("h2", { class: "titulo-m" }, p.cliente),
      el("span", { class: "secundario" }, `${p.anio} · ${p.redes.map((r) => REDES[r] ?? r).join(", ")}`),
      el("span", { class: "pequeno" }, p.calendario_aprobado_en ? "Va en parrillas y guiones" : p.estrategia_aprobada_en ? "Falta aprobar el calendario" : "Falta aprobar la estrategia"),
    )) : [el("p", { class: "secundario" }, "Todavía no hay planes. Crea el primero desde aquí o desde un brief.")]));
  } catch (_e) {
    cont.replaceChildren(mensaje("error", "No pudimos cargar los planes."));
  }
}

async function vistaNuevo(params) {
  let brief = null;
  const briefId = params.get("brief");
  if (briefId) {
    if (MODO_DEMO) brief = await (await fetch("../briefs/demo.json")).json();
    else brief = (await sb.from("hub_briefs").select("id, cliente, proyecto, documento").eq("id", briefId).single()).data;
  }
  const doc = brief?.documento;
  const estado = el("div", { role: "status", "aria-live": "polite" });
  const cliente = el("input", { id: "cliente", value: brief?.cliente ?? "", placeholder: "Nombre del cliente", maxlength: "120" });
  const anio = el("input", { id: "anio", type: "number", min: "2024", max: "2100", value: String(anioSugerido()) });
  const area = (id, valor, placeholder) => { const t = el("textarea", { id, rows: "3", placeholder }); t.value = valor ?? ""; return t; };
  const objetivo = area("objetivo", doc?.objetivos?.negocio, "Ej.: vender café en la tienda online todo el año");
  const oferta = area("oferta", "", "Productos o servicios que se quieren empujar, con lo que ya se sabe de ellos");
  const publico = area("publico", doc?.publico?.descripcion, "Quién compra hoy y a quién quieren llegar");
  const notas = area("notas", "", "Lanzamientos, temporadas altas, lo que funcionó este año, lo que no se puede publicar…");
  const redes = Object.entries(REDES).map(([id, nombre]) => [id, el("input", { type: "checkbox", checked: id === "instagram" }), nombre]);
  const crear = el("button", { class: "boton boton--rojo", type: "submit" }, "Crear plan y generar estrategia");
  const campo = (id, etiqueta, control) => el("div", { class: "campo" }, el("label", { for: id }, etiqueta), control);

  const form = el("form", { class: "rejilla", onsubmit: async (ev) => {
    ev.preventDefault();
    const error = (t) => estado.replaceChildren(mensaje("error", t));
    const elegidas = redes.filter(([, x]) => x.checked).map(([id]) => id);
    if (!cliente.value.trim()) return error("Escribe el cliente.");
    if (!(anio.value >= 2024 && anio.value <= 2100)) return error("Revisa el año.");
    if (!elegidas.length) return error("Elige al menos una red.");
    if (!brief && !objetivo.value.trim() && !oferta.value.trim()) return error("Cuéntanos al menos qué se quiere vender.");
    if (MODO_DEMO) return error("En la demostración no se crean planes nuevos. Abre el de Café Ejemplo para recorrer las cuatro etapas.");
    crear.disabled = true;
    const { data, error: err } = await sb.from("hub_planes").insert({
      cliente: cliente.value.trim(), anio: Number(anio.value), brief_id: brief?.id ?? null, redes: elegidas,
      contexto: { objetivo: objetivo.value.trim(), oferta: oferta.value.trim(), publico: publico.value.trim(), notas: notas.value.trim() },
    }).select("id").single();
    if (err) { error("No pudimos crear el plan. Inténtalo de nuevo."); crear.disabled = false; return; }
    const v = vista;
    estado.replaceChildren(mensaje("info", "Definiendo la estrategia… (1 a 3 minutos)"));
    try { await invocar("hub-ia", { accion: "plan_estrategia", plan_id: data.id }); } catch (e) { sessionStorage.setItem("aviso-plan", e.message); }
    if (v === vista) location.hash = `#/plan/${data.id}`;
  } },
    brief ? mensaje("info", `Basado en el brief "${brief.proyecto}". La estrategia lo usa completo.`) : null,
    el("div", { class: "rejilla rejilla--2" }, campo("cliente", "Cliente", cliente), campo("anio", "Año", anio)),
    el("fieldset", { class: "plan-casillas" }, el("legend", {}, "Redes"), el("div", { class: "casillas" }, redes.map(([, x, t]) => el("label", { class: "casilla" }, x, t)))),
    campo("objetivo", "Qué se quiere lograr en el año", objetivo),
    campo("oferta", "Qué se vende", oferta),
    campo("publico", "Público (opcional)", publico),
    campo("notas", "Notas (opcional)", notas),
    el("div", {}, crear), estado);

  pagina(el("section", { class: "contenedor--angosto plan-nuevo" },
    el("a", { href: "#/", class: "boton boton--texto plan-volver" }, "← Planes"),
    el("h1", { class: "titulo-l" }, "Nuevo plan", el("span", { class: "excl" }, "!")),
    el("div", { class: "tarjeta" }, form)));
}

// ---------- Plan ----------

async function vistaPlan(id, etapa) {
  pagina(el("p", { class: "secundario plan-cargando" }, "Cargando…"));
  const vCarga = vista;
  let datos;
  try { datos = await leer(id); } catch (_e) {
    if (vCarga === vista) pagina(el("a", { href: "#/", class: "boton boton--texto plan-volver" }, "← Planes"), mensaje("error", "No encontramos ese plan."));
    return;
  }
  if (vCarga !== vista) return;
  const { plan } = datos;
  const abiertas = { estrategia: true, calendario: !!plan.estrategia_aprobada_en };
  const actualizarAbiertas = () => {
    abiertas.calendario = !!plan.estrategia_aprobada_en;
    abiertas.parrillas = abiertas.guiones = !!(plan.estrategia_aprobada_en && plan.calendario_aprobado_en);
  };
  actualizarAbiertas();
  let actual = etapa ?? (abiertas.parrillas ? "parrillas" : abiertas.calendario ? "calendario" : "estrategia");
  let ocupado = false;
  let mesGuiones = null;

  const pasos = el("nav", { class: "plan-pasos no-print", "aria-label": "Etapas del plan" });
  const avisos = el("div", { role: "status", "aria-live": "polite" });
  const cuerpo = el("div", {});
  const avisar = (clase, t) => avisos.replaceChildren(mensaje(clase, t));

  pagina(
    el("div", { class: "parrilla-cabeza" },
      el("div", {},
        el("a", { href: "#/", class: "boton boton--texto plan-volver" }, "← Planes"),
        el("h1", { class: "titulo-l" }, `${plan.cliente} ${plan.anio}`, el("span", { class: "excl" }, "!"))),
      MODO_DEMO ? el("button", { type: "button", class: "boton boton--borde plan-derecha", onclick: () => {
        sessionStorage.removeItem(LLAVE_PLAN); sessionStorage.removeItem(LLAVE_PARRILLAS);
        if (etapa) location.hash = `#/plan/${plan.id}`; else vistaPlan(id);
      } }, "Reiniciar demostración") : null),
    pasos, avisos, cuerpo);
  const v = vista;

  const pendiente = sessionStorage.getItem("aviso-plan");
  if (pendiente) {
    sessionStorage.removeItem("aviso-plan");
    avisar("error", `El plan se creó, pero la IA no pudo generar la estrategia: ${pendiente}`);
  }

  /** Corre una tarea larga, bloquea los demás botones y vuelve a leer el plan al terminar. */
  async function tarea(texto, accion) {
    if (ocupado) return;
    ocupado = true;
    avisar("info", texto);
    dibujar();
    let final = null;
    try { final = await accion(); } catch (e) { final = { clase: "error", texto: e.message }; }
    try {
      const nuevos = await leer(id);
      Object.assign(plan, nuevos.plan);
      datos.parrillas = nuevos.parrillas;
      datos.guiones = nuevos.guiones;
    } catch (_e) { final ??= { clase: "error", texto: "No pudimos actualizar la página. Recárgala para ver los cambios." }; }
    ocupado = false;
    if (v !== vista) return;
    if (final?.texto) avisar(final.clase, final.texto); else avisos.replaceChildren();
    dibujar();
  }

  const boton = (texto, clase, accion) => el("button", { type: "button", class: `boton ${clase}`, disabled: ocupado, onclick: accion }, texto);
  const editar = (nombre, accion) => el("button", { type: "button", class: "boton boton--texto", "aria-label": `Editar ${nombre}`, onclick: accion }, "Editar");

  function irA(nueva) {
    actual = nueva;
    history.replaceState(null, "", `#/plan/${plan.id}/${nueva}`);
    dibujar();
  }

  /** Barra de aprobación común de Estrategia y Calendario. */
  function aprobacion(campo, siguiente, frase, regenerar, completa = true) {
    const por = `${campo}_aprobad${campo === "estrategia" ? "a" : "o"}_por`;
    const en = `${campo}_aprobad${campo === "estrategia" ? "a" : "o"}_en`;
    const cambiar = async (cambios, luego) => {
      if (ocupado) return;
      ocupado = true;
      dibujar();
      try { await guardarPlan(plan, cambios); actualizarAbiertas(); avisos.replaceChildren(); ocupado = false; luego(); } catch (e) { ocupado = false; avisar("error", e.message); dibujar(); }
    };
    if (plan[en]) {
      return el("div", { class: "plan-aprobar plan-aprobar--ok" },
        el("p", {}, `Aprobado por ${plan[por] ?? "el equipo"} el ${formatoFecha(plan[en])}.`),
        el("div", { class: "plan-botones" },
          boton("Reabrir para editar", "boton--borde", () => confirmar(
            "Las etapas siguientes quedan bloqueadas hasta que vuelvan a aprobar esta. Lo que ya se creó no se borra.", "Reabrir",
            () => cambiar({ [por]: null, [en]: null }, dibujar))),
          boton(`Ir a ${siguiente[1]}`, "", () => irA(siguiente[0]))));
    }
    return el("div", { class: "plan-aprobar" },
      el("p", {}, frase),
      el("div", { class: "plan-botones" },
        boton("Volver a generar", "boton--borde", () => confirmar("Se reemplaza todo lo que hay en esta etapa, incluidos los cambios del equipo.", "Reemplazar", regenerar)),
        boton("Aprobar y seguir", "boton--rojo", () => {
          if (!completa) {
            avisar("error", "Los pesos de los pilares deben sumar 100 % antes de aprobar.");
            avisos.scrollIntoView({ block: "center" });
            return;
          }
          cambiar({ [por]: email, [en]: new Date().toISOString() }, () => { irA(siguiente[0]); window.scrollTo(0, 0); });
        })));
  }

  const vacio = (titulo, texto, ...acciones) => el("section", { class: "tarjeta plan-vacio" }, el("h2", { class: "titulo-m" }, titulo), el("p", {}, texto), el("div", { class: "plan-botones" }, acciones));

  // ----- Etapa 1 -----
  function etapaEstrategia() {
    const e = plan.estrategia;
    const generar = () => tarea("Definiendo la estrategia… (1 a 3 minutos)", async () => {
      if (MODO_DEMO) { await espera(900); return guardarPlan(plan, { estrategia: (await datosDemo()).plan.estrategia }); }
      await invocar("hub-ia", { accion: "plan_estrategia", plan_id: plan.id });
    });
    if (!e) return [vacio("Falta la estrategia", "La IA la propone con el brief y lo que escribió el equipo. Después la ajustan y la aprueban.", boton("Generar estrategia", "boton--rojo", generar))];

    const libre = !plan.estrategia_aprobada_en && !ocupado;
    const guardar = async (cambios) => { await guardarPlan(plan, { estrategia: { ...plan.estrategia, ...cambios } }); dibujar(); };
    const bloque = (k, titulo, campos, ...contenido) => el("section", { class: "modulo" },
      el("div", { class: "modulo__cabeza" }, el("h2", {}, titulo), libre ? editar(titulo.toLowerCase(), () => panelEdicion(titulo, e[k], campos, (x) => guardar({ [k]: x }))) : null), ...contenido);
    const sub = (t, contenido) => (contenido && contenido.length !== 0 ? el("div", {}, el("strong", {}, t), contenido) : null);

    const camposPilar = [
      { k: "nombre", etiqueta: "Nombre", requerido: true }, { k: "para_que", etiqueta: "Para qué sirve en la venta", tipo: "area" },
      { k: "peso", etiqueta: "Peso (% del contenido)", tipo: "numero" }, { k: "ideas", etiqueta: "Ideas", tipo: "lista" }];
    const guardarPilar = (i) => async (x) => {
      if (!x.nombre) throw new Error("Escribe el nombre del pilar.");
      if (e.pilares.some((p, j) => j !== i && p.nombre === x.nombre)) throw new Error("Ya hay un pilar con ese nombre.");
      const pilares = [...e.pilares];
      const antes = pilares[i]?.nombre;
      pilares[i] = x;
      const cambios = { estrategia: { ...plan.estrategia, pilares } };
      // Si cambia el nombre, el calendario ya hecho lo sigue.
      if (antes && antes !== x.nombre && plan.calendario) {
        cambios.calendario = { meses: plan.calendario.meses.map((m) => ({ ...m, pilares: m.pilares.map((p) => (p === antes ? x.nombre : p)) })) };
      }
      await guardarPlan(plan, cambios);
      dibujar();
    };
    const suma = e.pilares.reduce((a, p) => a + p.peso, 0);

    return [
      el("div", { class: "plan-dos" },
        bloque("objetivo", "Objetivo de venta", [{ k: "venta", etiqueta: "Qué se quiere vender", tipo: "area" }, { k: "indicadores", etiqueta: "Cómo lo medimos", tipo: "lista" }],
          el("p", { class: "plan-frase" }, e.objetivo.venta), sub("Cómo lo medimos", lista(e.objetivo.indicadores))),
        bloque("mensaje", "Mensaje", [{ k: "principal", etiqueta: "Mensaje principal", tipo: "area" }, { k: "tono", etiqueta: "Tono" }],
          el("p", { class: "plan-frase" }, e.mensaje.principal), sub("Tono", el("p", {}, e.mensaje.tono))),
        bloque("publico", "Público", [{ k: "quien", etiqueta: "Quién es", tipo: "area" }, { k: "insight", etiqueta: "Insight", tipo: "area" }, { k: "objeciones", etiqueta: "Por qué hoy no compra", tipo: "lista" }],
          el("p", {}, e.publico.quien), sub("Insight", el("p", {}, e.publico.insight)), sub("Por qué hoy no compra", lista(e.publico.objeciones))),
        bloque("oferta", "Oferta", [{ k: "promesa", etiqueta: "Promesa", tipo: "area" }, { k: "foco", etiqueta: "Productos o servicios del año", tipo: "lista" }, { k: "razones", etiqueta: "Por qué creernos", tipo: "lista" }],
          el("p", {}, e.oferta.promesa), sub("Lo que empujamos este año", lista(e.oferta.foco)), sub("Por qué creernos", lista(e.oferta.razones)))),
      el("section", { class: "modulo plan-separado" },
        el("div", { class: "modulo__cabeza" }, el("h2", {}, "Pilares de contenido"),
          libre && e.pilares.length < 6 ? el("button", { type: "button", class: "boton boton--texto", onclick: () => panelEdicion("Nuevo pilar", { peso: Math.max(0, 100 - suma) }, camposPilar, guardarPilar(e.pilares.length)) }, "Agregar pilar") : null),
        suma !== 100 ? mensaje("error", `Los pesos suman ${suma} %. Ajústalos para que sumen 100 %.`) : null,
        el("div", { class: "plan-pilares" }, e.pilares.map((p, i) => el("article", { class: "plan-pilar" },
          el("div", { class: "modulo__cabeza" }, el("h3", {}, p.nombre), el("span", { class: "plan-peso" }, `${p.peso} %`)),
          el("div", { class: "pilar__barra", "aria-hidden": "true" }, el("div", { class: "pilar__relleno", style: { width: `${Math.min(100, p.peso)}%` } })),
          el("p", {}, p.para_que), lista(p.ideas),
          libre ? editar(p.nombre, () => panelEdicion("Pilar", p, camposPilar, guardarPilar(i), e.pilares.length > 1 ? {
            pregunta: `¿Borrar el pilar "${p.nombre}"?`,
            accion: async () => {
              const cambios = { estrategia: { ...plan.estrategia, pilares: e.pilares.filter((_x, j) => j !== i) } };
              if (plan.calendario) cambios.calendario = { meses: plan.calendario.meses.map((m) => ({ ...m, pilares: m.pilares.filter((n) => n !== p.nombre) })) };
              await guardarPlan(plan, cambios);
              dibujar();
            },
          } : null)) : null)))),
      e.pendientes.length || libre ? el("section", { class: "doc-pendientes" },
        el("div", { class: "modulo__cabeza" }, el("h2", { class: "titulo-m" }, "Por confirmar con el cliente"),
          libre ? editar("pendientes", () => panelEdicion("Por confirmar", e, [{ k: "pendientes", etiqueta: "Preguntas", tipo: "lista" }], guardar)) : null),
        lista(e.pendientes) ?? el("p", { class: "secundario" }, "No queda nada pendiente.")) : null,
      aprobacion("estrategia", ETAPAS[1], e.pendientes.length ? `Revisen y ajusten. Quedan ${e.pendientes.length} preguntas por confirmar.` : "Revisen y ajusten antes de aprobar.", generar, suma === 100),
    ];
  }

  // ----- Etapa 2 -----
  function etapaCalendario() {
    const generar = () => tarea("Armando los 12 meses… (1 a 3 minutos)", () => generarCalendario(plan));
    if (!plan.calendario) return [vacio("Falta el calendario", `La IA reparte las campañas en los 12 meses de ${plan.anio}, con los festivos y fechas comerciales de Colombia.`, boton("Generar calendario", "boton--rojo", generar))];
    const libre = !plan.calendario_aprobado_en && !ocupado;
    const fechas = fechasColombia(plan.anio);
    const nombre = new Map(fechas.map((f) => [f.fecha, f.nombre]));
    const { meses } = plan.calendario;
    const editarMes = (m, i) => panelEdicion(`${MESES[i]} ${plan.anio}`, m, [
      { k: "tema", etiqueta: "Tema", requerido: true },
      { k: "intensidad", etiqueta: "Intensidad", tipo: "opciones", opciones: Object.entries(INTENSIDAD), ayuda: "Base: construir confianza. Impulso: preparar la venta. Pico: vender." },
      { k: "objetivo", etiqueta: "Objetivo", tipo: "area" }, { k: "campana", etiqueta: "Campaña", tipo: "area" }, { k: "mensaje", etiqueta: "Mensaje", tipo: "area" },
      { k: "fechas", etiqueta: "Fechas que se trabajan", tipo: "casillas", opciones: fechas.filter((f) => numMes(f.fecha) === i + 1).map((f) => [f.fecha, `${Number(f.fecha.slice(8))} · ${f.nombre}`]) },
      { k: "pilares", etiqueta: "Pilares que mandan", tipo: "casillas", opciones: plan.estrategia.pilares.map((p) => [p.nombre, p.nombre]) },
    ], async (x) => {
      await guardarPlan(plan, { calendario: { meses: meses.map((o, j) => (j === i ? { ...o, ...x } : o)) } });
      dibujar();
    });
    return [
      el("div", { class: "plan-ritmo", role: "img", "aria-label": `Ritmo del año: ${meses.map((m, i) => `${MESES[i]} ${INTENSIDAD[m.intensidad]}`).join(", ")}` },
        meses.map((m, i) => el("div", { class: `plan-ritmo__mes plan-ritmo__mes--${m.intensidad}` }, el("span", {}, MESES[i].slice(0, 3))))),
      el("p", { class: "secundario pequeno plan-leyenda" }, "La altura muestra la intensidad: base para construir confianza, impulso para preparar la venta y pico para vender."),
      el("div", { class: "plan-meses" }, meses.map((m, i) => el("article", { class: `modulo plan-mes plan-mes--${m.intensidad}` },
        el("div", { class: "modulo__cabeza" }, el("span", { class: "plan-mes__nombre" }, MESES[i]), el("span", { class: "plan-intensidad" }, INTENSIDAD[m.intensidad])),
        el("h2", { class: "titulo-m" }, m.tema),
        el("p", {}, m.objetivo),
        m.campana ? el("p", {}, el("strong", {}, "Campaña: "), m.campana) : null,
        m.mensaje ? el("p", { class: "secundario" }, `«${m.mensaje}»`) : null,
        m.fechas.length ? el("ul", { class: "plan-fechas" }, m.fechas.map((f) => el("li", {}, el("strong", {}, String(Number(f.slice(8)))), ` ${nombre.get(f) ?? ""}`))) : null,
        m.pilares.length ? el("p", { class: "secundario pequeno" }, m.pilares.join(" · ")) : null,
        libre ? editar(MESES[i], () => editarMes(m, i)) : null))),
      aprobacion("calendario", ETAPAS[2], "Al aprobar, cada mes se puede pasar a Parrillas.", generar),
    ];
  }

  // ----- Etapa 3 -----
  function dialogoParrilla(m) {
    const d = el("dialog", { class: "panel", "aria-label": `Crear parrilla de ${MESES[m.mes - 1]}` });
    const conIA = el("input", { type: "checkbox", checked: true });
    const nums = plan.redes.map((r) => [r, el("input", { type: "number", min: "0", max: "14", value: m.intensidad === "pico" ? "4" : m.intensidad === "impulso" ? "3" : "2", "aria-label": `Publicaciones por semana en ${REDES[r]}`, class: "plan-numero" })]);
    const aviso = el("div", { role: "status" });
    d.append(el("form", { class: "panel__cuerpo", onsubmit: (ev) => {
      ev.preventDefault();
      const frecuencia = Object.fromEntries(nums.map(([r, n]) => [r, Number(n.value)]).filter(([, n]) => n > 0));
      if (conIA.checked && !Object.keys(frecuencia).length) return aviso.replaceChildren(mensaje("error", "Pon al menos una publicación por semana en alguna red."));
      const usarIA = conIA.checked;
      d.close();
      tarea(usarIA ? `Creando y llenando la parrilla de ${MESES[m.mes - 1].toLowerCase()}… (1 a 3 minutos)` : "Creando la parrilla…", async () => {
        const r = await crearParrilla(plan, m, frecuencia, usarIA);
        return r.aviso ? { clase: "error", texto: r.aviso } : { clase: "ok", texto: `La parrilla de ${MESES[m.mes - 1].toLowerCase()} quedó creada.` };
      });
    } },
      el("div", { class: "panel__cabeza" }, el("h2", { class: "titulo-m" }, `Parrilla de ${MESES[m.mes - 1].toLowerCase()}`),
        el("button", { type: "button", class: "boton boton--texto", onclick: () => d.close() }, "Cerrar")),
      el("p", { class: "secundario" }, "Lleva el objetivo, la campaña, el mensaje, las fechas y los pilares del mes."),
      el("label", { class: "casilla" }, conIA, "Llenar el mes con IA"),
      MODO_DEMO ? mensaje("info", "En la demostración, todos los meses se llenan con las mismas 8 publicaciones de ejemplo.")
        : nums.map(([r, n]) => el("div", { class: "campo-precio" }, el("span", { class: "plan-red" }, REDES[r]), n, el("span", { class: "secundario pequeno" }, "por semana"))),
      el("div", { class: "informe__acciones" }, el("button", { class: "boton boton--rojo", type: "submit" }, "Crear parrilla")),
      aviso));
    document.body.append(d);
    d.addEventListener("close", () => d.remove());
    d.showModal();
  }

  function etapaParrillas() {
    const porMes = new Map(datos.parrillas.map((p) => [numMes(p.mes), p]));
    return [el("section", { class: "modulo" },
      el("p", { class: "secundario" }, "Crea cada parrilla cuando la vayas a producir. Si el calendario cambia después, las parrillas ya creadas no se modifican."),
      el("ul", { class: "plan-filas" }, plan.calendario.meses.map((m) => {
        const p = porMes.get(m.mes);
        const videos = p?.publicaciones.filter((x) => VIDEOS.includes(x.formato)).length ?? 0;
        return el("li", { class: "plan-fila" },
          el("span", { class: "plan-mes__nombre" }, MESES[m.mes - 1]),
          el("div", { class: "plan-fila__texto" }, el("strong", {}, m.tema),
            el("span", { class: "secundario pequeno" }, p ? `${p.publicaciones.length} publicaciones, ${videos} en video` : m.campana)),
          el("div", { class: "plan-botones" }, p ? [
            el("a", { class: "boton boton--borde", href: `../parrillas/#/parrilla/${p.id}` }, "Abrir parrilla"),
            videos ? boton("Guiones", "", () => { mesGuiones = m.mes; irA("guiones"); }) : null,
          ] : boton("Crear parrilla", "boton--borde", () => dialogoParrilla(m))));
      })))];
  }

  // ----- Etapa 4 -----
  function etapaGuiones() {
    const conParrilla = datos.parrillas.map((p) => numMes(p.mes));
    const meses = [...new Set([...conParrilla, ...datos.guiones.map((g) => numMes(g.mes))])].sort((a, b) => a - b);
    if (!meses.length) return [vacio("Primero crea una parrilla", "Los guiones salen de los reels y videos de cada parrilla.", boton("Ir a Parrillas", "", () => irA("parrillas")))];
    if (!meses.includes(mesGuiones)) mesGuiones = meses.find((m) => !datos.guiones.some((g) => numMes(g.mes) === m)) ?? meses[0];
    const parrilla = datos.parrillas.find((p) => numMes(p.mes) === mesGuiones);
    const guiones = datos.guiones.filter((g) => numMes(g.mes) === mesGuiones);
    const videos = parrilla?.publicaciones.filter((p) => VIDEOS.includes(p.formato)) ?? [];
    const hechos = new Set(guiones.map((g) => g.publicacion_id));
    const faltan = videos.filter((p) => !hechos.has(p.id)).length;

    return [
      el("div", { class: "filtros", role: "group", "aria-label": "Mes" }, meses.map((m) =>
        el("button", { type: "button", class: "filtro", "aria-pressed": String(m === mesGuiones), onclick: () => { mesGuiones = m; dibujar(); } }, MESES[m - 1]))),
      faltan ? el("section", { class: "plan-aprobar plan-aprobar--arriba" },
        el("p", {}, `${faltan === 1 ? "Falta 1 guion" : `Faltan ${faltan} guiones`} de ${videos.length} videos.${faltan > 6 ? " Se escriben de a 6." : ""}`),
        boton("Escribir guiones", "boton--rojo", () => tarea("Escribiendo los guiones… (1 a 3 minutos)", async () => {
          const r = await generarGuiones(plan, parrilla);
          return { clase: "ok", texto: r.faltan ? `Listo. Quedan ${r.faltan} por escribir.` : "Listo, todos los videos del mes tienen guion." };
        }))) : null,
      !videos.length && !guiones.length ? el("p", { class: "secundario" }, "La parrilla de este mes no tiene reels ni videos. Agrégalos en Parrillas y vuelve.") : null,
      el("div", { class: "plan-dos" }, guiones.map(tarjetaGuion)),
    ];
  }

  function tarjetaGuion(g) {
    const aprobado = g.estado === "aprobado";
    const estado = el("span", { role: "status", class: "pequeno secundario" });
    const hacer = async (accion, ok) => { try { await accion(); estado.textContent = ok ?? ""; } catch (e) { avisar("error", e.message); } };
    // Las escenas se editan como texto: "plano | lo que se dice | texto en pantalla".
    const abrirEdicion = () => panelEdicion("Guion", { ...g, escenas: g.escenas.map((x) => [x.plano, x.dice, x.texto_pantalla].join(" | ")) }, [
      { k: "titulo", etiqueta: "Título", requerido: true }, { k: "duracion_seg", etiqueta: "Duración (segundos)", tipo: "numero", max: "600" },
      { k: "gancho", etiqueta: "Gancho", tipo: "area" },
      { k: "escenas", etiqueta: "Escenas", tipo: "lista", ayuda: "Una por línea: plano | lo que se dice | texto en pantalla." },
      { k: "llamado", etiqueta: "Llamado a la acción", tipo: "area" }, { k: "produccion", etiqueta: "Producción", tipo: "area" },
    ], async (x) => {
      const escenas = x.escenas.map((linea) => { const [plano = "", dice = "", ...resto] = linea.split("|").map((s) => s.trim()); return { plano, dice, texto_pantalla: resto.join(" | ") }; });
      await guardarGuion(g, { ...x, escenas });
      dibujar();
    }, { pregunta: "¿Borrar este guion?", accion: async () => { await borrarGuion(g); datos.guiones = datos.guiones.filter((x) => x.id !== g.id); dibujar(); } });

    return el("article", { class: "modulo guion" },
      el("div", { class: "modulo__cabeza" }, el("h2", {}, g.titulo), el("span", { class: `pildora${aprobado ? " pildora--ok" : ""}` }, aprobado ? "Aprobado" : "Borrador")),
      el("p", { class: "secundario pequeno guion__meta" }, [g.pilar, g.duracion_seg && `${g.duracion_seg} segundos`, !g.publicacion_id && "Su publicación se borró de la parrilla"].filter(Boolean).join(" · ")),
      el("p", { class: "guion__gancho" }, g.gancho),
      el("ol", { class: "guion__escenas" }, g.escenas.map((x) => el("li", {},
        el("span", { class: "secundario" }, x.plano),
        x.dice ? el("span", { class: "guion__dice" }, x.dice) : null,
        x.texto_pantalla ? el("span", { class: "guion__pantalla" }, x.texto_pantalla) : null))),
      el("p", {}, el("strong", {}, "Llamado: "), g.llamado),
      g.produccion ? el("p", { class: "secundario pequeno" }, el("strong", {}, "Producción: "), g.produccion) : null,
      el("div", { class: "plan-botones" },
        aprobado
          ? [
            g.publicacion_id ? boton("Enviar a la parrilla", "", () => confirmar("Se reemplaza lo que haya en \"Idea visual / guion\" de esa publicación.", "Enviar", () => hacer(() => enviarAParrilla(g), "Ya está en la parrilla."))) : null,
            boton("Reabrir", "boton--borde", () => hacer(async () => { await guardarGuion(g, { estado: "borrador" }); dibujar(); })),
          ]
          : [
            boton("Aprobar", "boton--rojo", () => hacer(async () => { await guardarGuion(g, { estado: "aprobado" }); dibujar(); })),
            boton("Editar", "boton--borde", abrirEdicion),
          ],
        boton("Copiar", "boton--texto", () => hacer(() => navigator.clipboard.writeText(`${g.titulo}\n\n${textoGuion(g)}`).catch(() => { throw new Error("El navegador no dejó copiar."); }), "Copiado.")),
        estado));
  }

  // ----- Dibujo -----
  function dibujar() {
    actualizarAbiertas();
    if (!abiertas[actual]) actual = abiertas.calendario ? "calendario" : "estrategia";
    const hecha = {
      estrategia: !!plan.estrategia_aprobada_en,
      calendario: !!plan.calendario_aprobado_en,
      parrillas: datos.parrillas.length === 12,
      guiones: false,
    };
    const detalle = {
      estrategia: hecha.estrategia ? "Aprobada" : plan.estrategia ? "Por aprobar" : "Por generar",
      calendario: !abiertas.calendario ? "Aprueba la estrategia" : hecha.calendario ? "Aprobado" : plan.calendario ? "Por aprobar" : "Por generar",
      parrillas: !abiertas.parrillas ? "Aprueba el calendario" : `${datos.parrillas.length} de 12`,
      guiones: !abiertas.guiones ? "Aprueba el calendario" : `${datos.guiones.filter((g) => g.estado === "aprobado").length} de ${datos.guiones.length} aprobados`,
    };
    pasos.replaceChildren(...ETAPAS.map(([k, nombre], i) => el("button", {
      type: "button", class: "plan-paso", disabled: !abiertas[k], "aria-current": k === actual ? "step" : null, onclick: () => irA(k),
    }, el("span", { class: `plan-paso__num${hecha[k] ? " plan-paso__num--hecha" : ""}` }, hecha[k] ? "✓" : String(i + 1)),
      el("span", { class: "plan-paso__texto" }, el("strong", {}, nombre), el("span", {}, detalle[k])))));
    cuerpo.replaceChildren(...{ estrategia: etapaEstrategia, calendario: etapaCalendario, parrillas: etapaParrillas, guiones: etapaGuiones }[actual]().filter(Boolean));
  }
  dibujar();
}

// ---------- Inicio ----------

async function router() {
  const [ruta, consulta] = location.hash.replace(/^#\/?/, "").split("?");
  document.querySelectorAll("dialog").forEach((d) => d.close());
  if (ruta === "nuevo") return vistaNuevo(new URLSearchParams(consulta ?? ""));
  const m = ruta.match(/^plan\/([\w-]+)(?:\/(estrategia|calendario|parrillas|guiones))?$/);
  if (m) return vistaPlan(m[1], m[2]);
  return vistaLista();
}

(async () => {
  const sesion = await sesionActual();
  if (!sesion) { location.href = "../"; return; }
  email = sesion.user.email;
  window.addEventListener("hashchange", router);
  router();
})();
