import { MaestroConDetalleArticuloWeb } from "./articulo/maestro/MaestroConDetalleArticuloWeb.tsx";
import { MaestroConDetalleCategoriaTiendaAdmin } from "./categoria/maestro/MaestroConDetalleCategoriaTiendaAdmin.tsx";
import { MaestroConDetalleFormaEnvio } from "./forma_envio/maestro/MaestroConDetalleFormaEnvio.tsx";
import { MaestroConDetalleFormaPago } from "./forma_pago/maestro/MaestroConDetalleFormaPago.tsx";
import { ConfiguracionTiendaAdmin } from "./configuracion/maestro/ConfiguracionTiendaAdmin.tsx";
import { MaestroConDetallePedidoTienda } from "./pedido/maestro/MaestroConDetallePedidoTienda.tsx";

export class RouterFactoryTiendaAdmin {
    static router = {
        "tienda_admin/articulo": MaestroConDetalleArticuloWeb,
        "tienda_admin/categoria": MaestroConDetalleCategoriaTiendaAdmin,
        "tienda_admin/forma_pago": MaestroConDetalleFormaPago,
        "tienda_admin/forma_envio": MaestroConDetalleFormaEnvio,
        "tienda_admin/pedido": MaestroConDetallePedidoTienda,
        "tienda_admin/configuracion": ConfiguracionTiendaAdmin,
    }
}
