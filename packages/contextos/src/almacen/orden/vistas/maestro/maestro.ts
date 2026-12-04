import { Criteria, ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { ItemOrdenAlmacen } from "../../diseño.ts";
import { adquirirOrden, getOrden, getOrdenes } from "../../infraestructura.ts";
import { ContextoMaestroOrden, EstadoMaestroOrden } from "./maquina.ts";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroOrden, ContextoMaestroOrden>;

const conOrdenes =
    (fn: ProcesarListaActivaEntidades<ItemOrdenAlmacen>) => (ctx: ContextoMaestroOrden) => ({
        ...ctx,
        ordenes: fn(ctx.ordenes),
    });

export const Ordenes = accionesListaActivaEntidades(conOrdenes);

export const recargarOrdenes: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getOrdenes(
        criteria.filtro,
        criteria.orden,
        criteria.paginacion
    );
    return Ordenes.recargar(contexto, resultado);
};

export const ampliarOrdenes: ProcesarMaestro = async (contexto, payload) => {
    const criteria = payload as Criteria;
    const resultado = await getOrdenes(
        criteria.filtro,
        criteria.orden,
        criteria.paginacion
    );
    return Ordenes.ampliar(contexto, resultado);
};

const itemDeOrden = async (id: string): Promise<ItemOrdenAlmacen> => {
    const orden = await getOrden(id);
    return {
        id: orden.id,
        fecha: orden.fecha,
        tipo: orden.tipo,
        abierta: orden.abierta,
        estado: orden.estado,
        descripcion: orden.descripcion,
        idUbicacionOrigen: orden.idUbicacionOrigen,
        idCajaOrigen: orden.idCajaOrigen,
        idUbicacionDestino: orden.idUbicacionDestino,
        idCajaDestino: orden.idCajaDestino,
        idResponsable: null,
    };
};

/** Pone en la lista (al principio, si no estaba) una orden recién creada y, con `abrir`, la abre. */
const incluir = async (
    contexto: ContextoMaestroOrden, id: string, abrir: boolean,
): Promise<ContextoMaestroOrden> => {
    const yaEsta = contexto.ordenes.lista.some((o) => o.id === id);
    const lista = yaEsta ? contexto.ordenes.lista : [await itemDeOrden(id), ...contexto.ordenes.lista];
    return {
        ...contexto,
        estado: "INICIAL",
        ordenes: {
            ...contexto.ordenes,
            lista,
            total: contexto.ordenes.total + (yaEsta ? 0 : 1),
            activo: abrir ? id : contexto.ordenes.activo,
        },
    };
};

export const incluirOrdenCreadaPorId: ProcesarMaestro = async (contexto, payload) =>
    incluir(contexto, payload as string, true);

/** Una orden creada desde el detalle de otra (la colocación de una entrada). */
export const incluirOrdenCreada: ProcesarMaestro = async (contexto, payload) => {
    const { id, abrir } = payload as { id: string; abrir: boolean };
    return incluir(contexto, id, abrir);
};

/**
 * Adquiere la orden activa para el usuario y recarga la lista: el backend también
 * le libera de cualquier otra orden abierta, así que cambian varias filas.
 */
export const adquirirOrdenActiva: ProcesarMaestro = async (contexto) => {
    const id = contexto.ordenes.activo;
    if (!id) return contexto;
    await adquirirOrden(id);
    return recargarOrdenes(contexto, contexto.ordenes.criteria);
};
