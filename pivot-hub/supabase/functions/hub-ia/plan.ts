// Plan anual: estrategia, calendario de 12 meses y guiones de los videos de una parrilla.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.118.0";
import { entero, ErrorGeneracion, generar, listaTextos, objeto, texto } from "../_shared/claude.ts";
import { SISTEMA } from "./prompts.ts";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MAX_GUIONES = 6; // por llamada, para no pasar el tiempo límite de la función

// ---------- Formatos de salida ----------

const ESQUEMA_ESTRATEGIA = objeto({
  objetivo: objeto({ venta: texto, indicadores: listaTextos }),
  publico: objeto({ quien: texto, insight: texto, objeciones: listaTextos }),
  oferta: objeto({ promesa: texto, foco: listaTextos, razones: listaTextos }),
  mensaje: objeto({ principal: texto, tono: texto }),
  pilares: { type: "array", items: objeto({ nombre: texto, para_que: texto, peso: entero, ideas: listaTextos }) },
  pendientes: listaTextos,
});

const ESQUEMA_CALENDARIO = objeto({
  meses: {
    type: "array",
    items: objeto({
      mes: entero,
      tema: texto,
      objetivo: texto,
      campana: texto,
      mensaje: texto,
      intensidad: { type: "string", enum: ["base", "impulso", "pico"] },
      fechas: listaTextos,
      pilares: listaTextos,
    }),
  },
});

const ESQUEMA_GUIONES = objeto({
  guiones: {
    type: "array",
    items: objeto({
      numero: entero,
      duracion_seg: entero,
      gancho: texto,
      escenas: { type: "array", items: objeto({ plano: texto, dice: texto, texto_pantalla: texto }) },
      llamado: texto,
      produccion: texto,
    }),
  },
});

type Pilar = { nombre: string; peso: number };
type Mes = { mes: number; fechas: string[]; pilares: string[] };

/** Ajusta los pesos para que sumen exactamente 100. */
export function normalizarPesos<T extends Pilar>(pilares: T[]): T[] {
  if (!pilares.length) return pilares;
  const limpios = pilares.map((p) => Math.max(0, Number(p.peso) || 0));
  const total = limpios.reduce((a, b) => a + b, 0);
  const pesos = limpios.map((p) => Math.round(total ? (p * 100) / total : 100 / pilares.length));
  pesos[pesos.indexOf(Math.max(...pesos))] += 100 - pesos.reduce((a, b) => a + b, 0);
  return pilares.map((p, i) => ({ ...p, peso: pesos[i] }));
}

async function leerPlan(db: SupabaseClient, id?: string) {
  const { data: plan } = await db.from("hub_planes").select("*").eq("id", id).single();
  if (!plan) throw new ErrorGeneracion("No encontré ese plan.");
  let brief = null;
  if (plan.brief_id) {
    const { data } = await db.from("hub_briefs").select("documento").eq("id", plan.brief_id).single();
    brief = data?.documento ?? null;
  }
  return { plan, brief };
}

// ---------- Etapa 1 ----------

export async function planEstrategia(db: SupabaseClient, planId?: string) {
  const { plan, brief } = await leerPlan(db, planId);
  if (plan.estrategia_aprobada_en) throw new ErrorGeneracion("La estrategia ya está aprobada. Reábrela para volver a generarla.");

  const prompt = `Define la estrategia de contenido del año con estos datos:
${JSON.stringify({ cliente: plan.cliente, anio: plan.anio, redes: plan.redes, lo_que_dijo_el_equipo: plan.contexto, brief }, null, 2)}

- objetivo.venta: qué se quiere vender y a quién, en una frase. Si no hay meta numérica, no la inventes. objetivo.indicadores: 3-4 métricas de negocio (ventas, mensajes, cotizaciones), no solo "me gusta".
- publico.insight: la verdad del público que hace que el mensaje conecte. publico.objeciones: 3-5 razones por las que hoy no compra; el contenido debe responderlas.
- oferta.promesa: qué gana quien compra. oferta.foco: productos o servicios que se empujan este año, solo los que aparecen en los datos. oferta.razones: por qué creerles.
- pilares: 3-5, cada uno con un trabajo distinto en la venta (atraer, generar confianza, responder objeciones, vender). peso: porcentaje del contenido; todos suman 100. ideas: 4 ideas de publicaciones concretas por pilar.
- pendientes: lo que hay que confirmar con el cliente antes de aprobar.`;

  const estrategia = await generar(SISTEMA, prompt, ESQUEMA_ESTRATEGIA) as { pilares: Pilar[] };
  if (!estrategia.pilares.length) throw new ErrorGeneracion("La estrategia salió sin pilares. Inténtalo de nuevo.");
  estrategia.pilares = normalizarPesos(estrategia.pilares);
  // Si alguien la aprobó mientras se generaba, no se pisa.
  const { data, error } = await db.from("hub_planes").update({ estrategia }).eq("id", plan.id).is("estrategia_aprobada_en", null).select("id");
  if (error) throw error;
  if (!data.length) throw new ErrorGeneracion("Alguien aprobó la estrategia mientras se generaba, así que no la reemplacé.");
  return { ok: true };
}

// ---------- Etapa 2 ----------

/** `fechas` llega calculada por la página (festivos y fechas comerciales de Colombia). */
export async function planCalendario(db: SupabaseClient, planId?: string, fechas: unknown = []) {
  const { plan, brief } = await leerPlan(db, planId);
  if (!plan.estrategia_aprobada_en) throw new ErrorGeneracion("Primero hay que aprobar la estrategia.");
  if (plan.calendario_aprobado_en) throw new ErrorGeneracion("El calendario ya está aprobado. Reábrelo para volver a generarlo.");

  const disponibles = (Array.isArray(fechas) ? fechas : [])
    .filter((f) => FECHA.test(String(f?.fecha)) && String(f.fecha).startsWith(`${plan.anio}-`))
    .slice(0, 80)
    .map((f) => ({ fecha: String(f.fecha), nombre: String(f.nombre ?? "").slice(0, 80) }));

  const prompt = `Arma el calendario anual de campañas con estos datos:
${JSON.stringify({ cliente: plan.cliente, anio: plan.anio, redes: plan.redes, estrategia: plan.estrategia, notas_del_equipo: plan.contexto, brief, fechas_de_colombia: disponibles }, null, 2)}

- Exactamente 12 meses, del 1 al 12.
- Piensa el año como una historia: meses de base (construir audiencia y confianza), de impulso (preparar una venta) y de pico (vender). No todos pueden ser pico: máximo 4.
- tema: 2-5 palabras. objetivo: qué debe lograr el mes para el negocio. campana: la acción o campaña principal, concreta. mensaje: la frase que lo resume.
- fechas: solo fechas de "fechas_de_colombia", en formato AAAA-MM-DD, del mes correspondiente y que encajen de verdad con la marca. Puede ir vacío. No escribas otras fechas.
- pilares: 1-3 nombres exactos de los pilares de la estrategia que mandan ese mes.
- No inventes descuentos, precios ni lanzamientos que no estén en los datos.`;

  const { meses } = await generar(SISTEMA, prompt, ESQUEMA_CALENDARIO) as { meses: Mes[] };
  const nombres = new Set((plan.estrategia.pilares as Pilar[]).map((p) => p.nombre));
  const validas = new Set(disponibles.map((f) => f.fecha));
  const limpio = Array.from({ length: 12 }, (_, i) => {
    const m = meses.find((x) => x.mes === i + 1);
    if (!m) throw new ErrorGeneracion("El calendario salió incompleto. Inténtalo de nuevo.");
    const prefijo = `${plan.anio}-${String(i + 1).padStart(2, "0")}-`;
    return {
      ...m,
      fechas: m.fechas.filter((f) => validas.has(f) && f.startsWith(prefijo)),
      pilares: m.pilares.filter((p) => nombres.has(p)),
    };
  });
  const { data, error } = await db.from("hub_planes").update({ calendario: { meses: limpio } })
    .eq("id", plan.id).is("calendario_aprobado_en", null).select("id");
  if (error) throw error;
  if (!data.length) throw new ErrorGeneracion("Alguien aprobó el calendario mientras se generaba, así que no lo reemplacé.");
  return { ok: true };
}

// ---------- Etapa 4 ----------

export async function planGuiones(db: SupabaseClient, planId?: string, parrillaId?: string) {
  const { plan } = await leerPlan(db, planId);
  if (!plan.estrategia_aprobada_en || !plan.calendario_aprobado_en) {
    throw new ErrorGeneracion("Primero hay que aprobar la estrategia y el calendario.");
  }
  const { data: parrilla } = await db.from("hub_parrillas").select("id, mes, objetivo, notas").eq("id", parrillaId).eq("plan_id", plan.id).single();
  if (!parrilla) throw new ErrorGeneracion("No encontré esa parrilla en este plan.");

  const [pubs, hechos] = await Promise.all([
    db.from("hub_publicaciones").select("id, fecha, red, formato, pilar, titulo, copy, idea_visual")
      .eq("parrilla_id", parrilla.id).in("formato", ["Reel", "Video"]).order("fecha").order("orden"),
    db.from("hub_guiones").select("publicacion_id").eq("plan_id", plan.id).eq("mes", parrilla.mes),
  ]);
  if (pubs.error) throw pubs.error;
  if (hechos.error) throw hechos.error;
  const conGuion = new Set(hechos.data.map((g) => g.publicacion_id));
  const faltan = pubs.data.filter((p) => !conGuion.has(p.id));
  if (!faltan.length) throw new ErrorGeneracion("Todos los videos de ese mes ya tienen guion.");
  const lote = faltan.slice(0, MAX_GUIONES);

  const prompt = `Escribe el guion de cada video:
${JSON.stringify({
    cliente: plan.cliente,
    estrategia: plan.estrategia,
    mes: { objetivo: parrilla.objetivo, notas: parrilla.notas },
    videos: lote.map(({ id: _id, ...p }, i) => ({ numero: i + 1, ...p })),
  }, null, 2)}

- Un guion por video, con el mismo "numero".
- gancho: lo que se dice o se ve en los primeros 3 segundos. Específico del tema; nada de "¿Sabías que…?" ni "Esto te va a sorprender".
- escenas: 3-6. plano: qué se ve y cómo se graba con un celular. dice: lo que se habla, tal cual, en frases cortas y naturales (vacío si no se habla). texto_pantalla: máximo 7 palabras.
- La primera escena desarrolla el gancho y la última lleva al llamado.
- llamado: una sola acción, coherente con el objetivo del mes.
- duracion_seg: entre 15 y 60, coherente con lo que se dice (unas 2,5 palabras por segundo).
- produccion: personas, lugar y objetos que se necesitan.
- No inventes testimonios, cifras ni promociones.`;

  const { guiones } = await generar(SISTEMA, prompt, ESQUEMA_GUIONES) as { guiones: ({ numero: number } & Record<string, unknown>)[] };
  const filas = lote.flatMap((p, i) => {
    const g = guiones.find((x) => x.numero === i + 1);
    if (!g) return [];
    const { numero: _n, ...resto } = g;
    return [{ ...resto, plan_id: plan.id, publicacion_id: p.id, mes: parrilla.mes, titulo: p.titulo, pilar: p.pilar, orden: conGuion.size + i }];
  });
  if (!filas.length) throw new ErrorGeneracion("No salieron guiones válidos. Inténtalo de nuevo.");
  // Si dos personas generan a la vez, se conserva el primer guion de cada publicación.
  const { error } = await db.from("hub_guiones").upsert(filas, { onConflict: "publicacion_id", ignoreDuplicates: true });
  if (error) throw error;
  return { ok: true, creados: filas.length, faltan: faltan.length - filas.length };
}
