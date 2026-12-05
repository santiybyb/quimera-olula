import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { Turno } from "../diseño.js";
import { getTurno, getTurnos } from "../infraestructura.js";
import { ContextoMaestroTurno, EstadoMaestroTurno } from "./diseño.js";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroTurno, ContextoMaestroTurno>;

const conTurnos = (fn: ProcesarListaActivaEntidades<Turno>) =>
    (ctx: ContextoMaestroTurno) => ({ ...ctx, turnos: fn(ctx.turnos) });

export const Turnos = accionesListaActivaEntidades(conTurnos);

export const recargarTurnos: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getTurnos(criteria);
    return Turnos.recargar(contexto, resultado);
};

export const ampliarTurnos: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getTurnos(criteria);
    return Turnos.ampliar(contexto, resultado);
};

/**
 * Incluye el turno recién creado (o copiado) por ID. El modal ya hizo el POST.
 */
export const incluirTurnoCreadoPorId: ProcesarMaestro = async (contexto, payload) => {
    const id = payload as string;
    const turno = await getTurno(id);
    return {
        ...contexto,
        estado: "INICIAL",
        turnos: {
            ...contexto.turnos,
            lista: [turno, ...contexto.turnos.lista],
            total: contexto.turnos.total + 1,
            activo: turno.id,
        },
    };
};
