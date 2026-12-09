import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { ItemCalendario } from "../diseño.js";
import { itemDe } from "../dominio.js";
import { getCalendario, getCalendarios } from "../infraestructura.js";
import { ContextoMaestroCalendario, EstadoMaestroCalendario } from "./diseño.js";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroCalendario, ContextoMaestroCalendario>;

const conCalendarios = (fn: ProcesarListaActivaEntidades<ItemCalendario>) =>
    (ctx: ContextoMaestroCalendario) => ({ ...ctx, calendarios: fn(ctx.calendarios) });

export const Calendarios = accionesListaActivaEntidades(conCalendarios);

export const recargarCalendarios: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getCalendarios(criteria);
    return Calendarios.recargar(contexto, resultado);
};

export const ampliarCalendarios: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getCalendarios(criteria);
    return Calendarios.ampliar(contexto, resultado);
};

/**
 * Incluye el calendario recién creado: el modal ya hizo el POST, aquí se lee y se activa.
 */
export const incluirCalendarioCreadoPorId: ProcesarMaestro = async (contexto, payload) => {
    const id = payload as string;
    const calendario = itemDe(await getCalendario(id));
    return {
        ...contexto,
        estado: "INICIAL",
        calendarios: {
            ...contexto.calendarios,
            lista: [calendario, ...contexto.calendarios.lista],
            total: contexto.calendarios.total + 1,
            activo: calendario.id,
        },
    };
};
