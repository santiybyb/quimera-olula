import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { CentroTrabajo } from "../diseño.js";
import { getCentroTrabajo, getCentrosTrabajo } from "../infraestructura.js";
import { ContextoMaestroCentroTrabajo, EstadoMaestroCentroTrabajo } from "./diseño.js";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroCentroTrabajo, ContextoMaestroCentroTrabajo>;

const conCentrosTrabajo = (fn: ProcesarListaActivaEntidades<CentroTrabajo>) =>
    (ctx: ContextoMaestroCentroTrabajo) => ({ ...ctx, centrosTrabajo: fn(ctx.centrosTrabajo) });

export const CentrosTrabajo = accionesListaActivaEntidades(conCentrosTrabajo);

export const recargarCentrosTrabajo: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getCentrosTrabajo(criteria);
    return CentrosTrabajo.recargar(contexto, resultado);
};

export const ampliarCentrosTrabajo: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getCentrosTrabajo(criteria);
    return CentrosTrabajo.ampliar(contexto, resultado);
};

/**
 * Incluye el centro recién creado por ID. El modal ya hizo el POST.
 */
export const incluirCentroTrabajoCreadoPorId: ProcesarMaestro = async (contexto, payload) => {
    const id = payload as string;
    const centro = await getCentroTrabajo(id);
    return {
        ...contexto,
        estado: "INICIAL",
        centrosTrabajo: {
            ...contexto.centrosTrabajo,
            lista: [centro, ...contexto.centrosTrabajo.lista],
            total: contexto.centrosTrabajo.total + 1,
            activo: centro.id,
        },
    };
};
