import { Maquina } from "@olula/lib/diseño.js";
import { ContextoMaestroPedido, EstadoMaestroPedido } from "#/ventas/pedido/maestro/diseño.ts";
import { maquinaEnvioEmailMaestro } from "#/comun/correo/documentos/maestro/maquina.ts";
import { EnvioEmail, Pedidos, ampliarPedidos, recargarPedidos } from "#/ventas/pedido/maestro/maestro.ts";

export const getMaquina: () => Maquina<EstadoMaestroPedido, ContextoMaestroPedido> = () => {
    // Este maestro no ofrece la multiselección: solo los estados del envío por
    // correo que exige el contexto común de pedidos.
    const envioEmail = maquinaEnvioEmailMaestro(EnvioEmail);

    return {
        INICIAL: {
            pedido_cambiado: Pedidos.cambiar,
            pedido_seleccionado: [Pedidos.activar],
            pedido_deseleccionado: Pedidos.desactivar,
            pedido_borrado: Pedidos.quitar,
            pedido_creado: Pedidos.incluir,
            recarga_de_pedidos_solicitada: recargarPedidos,
            criteria_cambiado: [Pedidos.filtrar, recargarPedidos],
            siguiente_pagina: [Pedidos.filtrar, ampliarPedidos],
            crear_pedido_solicitado: "CREANDO_PEDIDO",
        },
        CREANDO_PEDIDO: {
            pedido_creado: [Pedidos.incluir, "INICIAL"],
            creacion_pedido_cancelada: "INICIAL",
        },
        ALBARANANDO_PEDIDOS: {
            albaranado_multiple_cancelado: "INICIAL",
        },
        ALBARANES_CREADOS: {
            resultado_albaranado_cerrado: "INICIAL",
        },
        FACTURANDO_PEDIDOS: {
            facturado_multiple_cancelado: "INICIAL",
        },
        FACTURAS_CREADAS: {
            resultado_facturado_cerrado: "INICIAL",
        },
        ENVIANDO_EMAIL: envioEmail.ENVIANDO_EMAIL,
        RESUMEN_ENVIO_EMAIL: envioEmail.RESUMEN_ENVIO_EMAIL,
    };
};
