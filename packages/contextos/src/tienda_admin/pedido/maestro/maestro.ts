import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { accionesListaActivaEntidades, ProcesarListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { FiltrosPedidoTienda, ItemPedidoTienda } from "../diseño.ts";
import { getPedidosTienda } from "../infraestructura.ts";
import { ContextoMaestroPedidoTienda, EstadoMaestroPedidoTienda } from "./diseño.ts";

type ProcesarMaestro = ProcesarContexto<EstadoMaestroPedidoTienda, ContextoMaestroPedidoTienda>;

const conPedidos = (fn: ProcesarListaActivaEntidades<ItemPedidoTienda>) =>
    (ctx: ContextoMaestroPedidoTienda) => ({ ...ctx, pedidos: fn(ctx.pedidos) });

export const Pedidos = accionesListaActivaEntidades(conPedidos);

export const cambiarWebsite: ProcesarMaestro = async (contexto, payload) => ({
    ...contexto,
    filtros: { ...contexto.filtros, websiteId: payload as number },
    pedidos: contexto.filtros.websiteId === null
        ? contexto.pedidos
        : { ...contexto.pedidos, activo: undefined },
});

export const cambiarFiltros: ProcesarMaestro = async (contexto, payload) => {
    const criteria = contexto.pedidos.criteria;
    return {
        ...contexto,
        filtros: { ...contexto.filtros, ...(payload as Partial<FiltrosPedidoTienda>) },
        pedidos: {
            ...contexto.pedidos,
            criteria: { ...criteria, paginacion: { ...criteria.paginacion, pagina: 1 } },
        },
    };
};

export const recargarPedidos: ProcesarMaestro = async (contexto) => {
    if (contexto.filtros.websiteId === null) return contexto;
    const resultado = await getPedidosTienda(contexto.filtros, contexto.pedidos.criteria);
    return Pedidos.recargar(contexto, resultado);
};

export const ampliarPedidos: ProcesarMaestro = async (contexto) => {
    if (contexto.filtros.websiteId === null) return contexto;
    const resultado = await getPedidosTienda(contexto.filtros, contexto.pedidos.criteria);
    return Pedidos.ampliar(contexto, resultado);
};
