import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { FiltrosPedidoTienda, ItemPedidoTienda } from "../diseño.ts";

export type EstadoMaestroPedidoTienda = "INICIAL";

export type ContextoMaestroPedidoTienda = {
    estado: EstadoMaestroPedidoTienda;
    pedidos: ListaActivaEntidades<ItemPedidoTienda>;
    filtros: FiltrosPedidoTienda;
};
