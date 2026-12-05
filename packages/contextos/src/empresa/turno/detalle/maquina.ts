import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import { cargarContexto, refrescarTurno } from "./detalle.js";
import { ContextoDetalleTurno, EstadoDetalleTurno } from "./diseño.js";

export const getMaquina: () => Maquina<EstadoDetalleTurno, ContextoDetalleTurno> = () => {
    return {
        INICIAL: {
            turno_id_cambiado: [cargarContexto],

            turno_deseleccionado: [
                publicar('turno_deseleccionado', null),
            ],
        },

        ABIERTO: {
            turno_guardado: [refrescarTurno],

            // El editor semanal ya hizo el PUT de las franjas
            franjas_cambiadas: [refrescarTurno],

            borrado_solicitado: "BORRANDO",
            copia_solicitada: "COPIANDO",

            turno_id_cambiado: [cargarContexto],
        },

        BORRANDO: {
            turno_borrado: [
                publicar('turno_borrado', null),
                "INICIAL",
            ],

            borrado_cancelado: "ABIERTO",
        },

        COPIANDO: {
            // El modal ya hizo el POST; el maestro incluye y activa la copia
            turno_copiado: [
                publicar('turno_copiado', (_, id) => id as string),
                "ABIERTO",
            ],

            copia_cancelada: "ABIERTO",
        },
    };
};
