import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import { cargarContexto, refrescarCentroTrabajo } from "./detalle.js";
import { ContextoDetalleCentroTrabajo, EstadoDetalleCentroTrabajo } from "./diseño.js";

export const getMaquina: () => Maquina<EstadoDetalleCentroTrabajo, ContextoDetalleCentroTrabajo> = () => {
    return {
        INICIAL: {
            centro_trabajo_id_cambiado: [cargarContexto],

            centro_trabajo_deseleccionado: [
                publicar('centro_trabajo_deseleccionado', null),
            ],
        },

        ABIERTO: {
            centro_trabajo_guardado: [refrescarCentroTrabajo],

            direccion_cambiada: [refrescarCentroTrabajo],

            borrado_solicitado: "BORRANDO",

            centro_trabajo_id_cambiado: [cargarContexto],
        },

        BORRANDO: {
            centro_trabajo_borrado: [
                publicar('centro_trabajo_borrado', null),
                "INICIAL",
            ],

            borrado_cancelado: "ABIERTO",
        },
    };
};
