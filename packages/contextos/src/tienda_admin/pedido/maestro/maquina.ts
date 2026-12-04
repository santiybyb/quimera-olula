import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroPedidoTienda, EstadoMaestroPedidoTienda } from "./diseño.ts";
import * as maestro from "./maestro.ts";

export const getMaquina: () => Maquina<EstadoMaestroPedidoTienda, ContextoMaestroPedidoTienda> = () => ({
    INICIAL: {
        pedido_seleccionado: [maestro.Pedidos.activar],
        pedido_deseleccionado: [maestro.Pedidos.desactivar],
        website_cambiado: [maestro.cambiarWebsite, maestro.recargarPedidos],
        filtros_cambiados: [maestro.cambiarFiltros, maestro.recargarPedidos],
        criteria_cambiado: [maestro.Pedidos.filtrar, maestro.recargarPedidos],
        siguiente_pagina: [maestro.Pedidos.filtrar, maestro.ampliarPedidos],
    },
});
