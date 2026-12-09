import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { AmbitoTarea, Tarea } from "../diseño.js";
import { getTarea, getTareas } from "../infraestructura.js";
import { ContextoMaestroTarea, EstadoMaestroTarea } from "./diseño.js";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroTarea, ContextoMaestroTarea>;

const conTareas = (fn: ProcesarListaActivaEntidades<Tarea>) =>
    (ctx: ContextoMaestroTarea) => ({ ...ctx, tareas: fn(ctx.tareas) });

export const Tareas = accionesListaActivaEntidades(conTareas);

export const recargarTareas: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getTareas(criteria, contexto.ambito);
    return Tareas.recargar(contexto, resultado);
};

export const ampliarTareas: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getTareas(criteria, contexto.ambito);
    return Tareas.ampliar(contexto, resultado);
};

/** Cambia el ámbito (payload) y recarga la lista con el mismo criteria. */
export const cambiarAmbito: ProcesarMaestro = async (contexto, payload) => {
    const ambito = payload as AmbitoTarea;
    const resultado = await getTareas(contexto.tareas.criteria, ambito);
    return Tareas.recargar({ ...contexto, ambito }, resultado);
};

/**
 * Incluye la tarea recién creada: el modal ya hizo el POST, aquí se lee y se activa.
 */
export const incluirTareaCreadaPorId: ProcesarMaestro = async (contexto, payload) => {
    const id = payload as string;
    const tarea = await getTarea(id);
    return {
        ...contexto,
        estado: "INICIAL",
        tareas: {
            ...contexto.tareas,
            lista: [tarea, ...contexto.tareas.lista],
            total: contexto.tareas.total + 1,
            activo: tarea.id,
        },
    };
};
