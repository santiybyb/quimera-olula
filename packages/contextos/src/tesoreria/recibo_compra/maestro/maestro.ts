import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { postRemesaPago } from "../../remesa_pago/infraestructura.js";
import { ReciboCompra } from "../diseño.js";
import { puedenAgruparseCompra } from "../dominio.js";
import { agruparRecibosCompra, getRecibosCompra } from "../infraestructura.js";
import {
    ContextoMaestroReciboCompra,
    EstadoMaestroReciboCompra,
    NuevaRemesaRecibos,
} from "./diseño.js";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroReciboCompra, ContextoMaestroReciboCompra>;

const conRecibos = (fn: ProcesarListaActivaEntidades<ReciboCompra>) =>
    (ctx: ContextoMaestroReciboCompra) => ({ ...ctx, recibos: fn(ctx.recibos) });

export const Recibos = accionesListaActivaEntidades(conRecibos);

export const recargarRecibos: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getRecibosCompra(criteria);
    return Recibos.recargar(contexto, resultado);
};

export const ampliarRecibos: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getRecibosCompra(criteria);
    return Recibos.ampliar(contexto, resultado);
};

export const recargarRecibosActual: ProcesarMaestro = async (contexto) => {
    const resultado = await getRecibosCompra(contexto.recibos.criteria);
    return Recibos.recargar(contexto, resultado);
};

export const seleccionadosCambiados: ProcesarMaestro = async (contexto, payload) => ({
    ...contexto,
    seleccionados: payload as string[],
});

export const recibosSeleccionados = (ids: string[], recibos: ReciboCompra[]): ReciboCompra[] =>
    recibos.filter((recibo) => ids.includes(recibo.id));

/** Crea el grupo, recarga la lista y deja el grupo abierto en el detalle. */
export const agruparSeleccionados: ProcesarMaestro = async (contexto) => {
    const aAgrupar = recibosSeleccionados(contexto.seleccionados, contexto.recibos.lista);

    if (!puedenAgruparseCompra(aAgrupar)) return { ...contexto, estado: 'INICIAL' };

    const ids = aAgrupar.map((recibo) => recibo.id);
    const grupoId = await agruparRecibosCompra(ids[0], ids);

    const resultado = await getRecibosCompra(contexto.recibos.criteria);
    const recargado = (await Recibos.recargar(
        { ...contexto, estado: 'INICIAL', seleccionados: [] },
        resultado
    )) as ContextoMaestroReciboCompra;

    return Recibos.activar(recargado, grupoId);
};

export const remesarSeleccionados: ProcesarMaestro = async (contexto, payload) => {
    const { cuentaId, fechaPago } = payload as NuevaRemesaRecibos;
    const aRemesar = recibosSeleccionados(contexto.seleccionados, contexto.recibos.lista);

    if (!cuentaId || !aRemesar.length) return { ...contexto, estado: 'INICIAL' };

    const remesaId = await postRemesaPago({
        cuentaId,
        fechaPago,
        reciboIds: aRemesar.map((recibo) => recibo.id),
        nominaIds: [],
    });

    return {
        ...contexto,
        estado: 'INICIAL',
        seleccionados: [],
        remesaCreada: remesaId,
    };
};
