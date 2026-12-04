import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import { cargarContexto, refrescarModelo } from "./detalle.ts";
import { ContextoDetalleModelo347, EstadoDetalleModelo347 } from "./diseño.ts";

export const getMaquina: () => Maquina<EstadoDetalleModelo347, ContextoDetalleModelo347> = () => {
    return {
        INICIAL: {
            modelo_347_id_cambiado: [cargarContexto],
            modelo_347_deseleccionado: [publicar("modelo_347_deseleccionado", null)],
        },

        ABIERTO: {
            modelo_347_guardado: [refrescarModelo],
            borrado_solicitado: "BORRANDO",
            calculo_solicitado: "CONFIRMANDO_CALCULO",
            modelo_347_id_cambiado: [cargarContexto],
            modelo_347_deseleccionado: [publicar("modelo_347_deseleccionado", null)],
        },

        CONFIRMANDO_CALCULO: {
            modelo_347_calculado: [refrescarModelo],
            calculo_cancelado: "ABIERTO",
        },

        BORRANDO: {
            modelo_347_borrado: [publicar("modelo_347_borrado", null), "INICIAL"],
            borrado_cancelado: "ABIERTO",
        },
    };
};
