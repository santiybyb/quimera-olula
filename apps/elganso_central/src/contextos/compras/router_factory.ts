import { MaestroConDetallePedido } from "#/compras/pedido/maestro/MaestroConDetallePedido.tsx";

/**
 * De compras, El Ganso central solo necesita los pedidos de proveedor: los que se
 * crean desde los planes de producción, que se abren desde su rejilla.
 */
export class RouterFactoryComprasCentral {
    static router = {
        "compras/pedido": MaestroConDetallePedido,
    };
}
