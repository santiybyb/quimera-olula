import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import { accionarTarea, cargarContexto, refrescarTarea } from "./detalle.js";
import { ContextoDetalleTarea, EstadoDetalleTarea } from "./diseño.js";

export const getMaquina: () => Maquina<EstadoDetalleTarea, ContextoDetalleTarea> = () => {
    return {
        INICIAL: {
            tarea_id_cambiado: [cargarContexto],
            tarea_deseleccionada: [
                publicar('tarea_deseleccionada', null),
            ],
        },

        ABIERTO: {
            // Auto-guardado del formulario
            tarea_guardada: [refrescarTarea],

            // Operaciones de estado: llaman a la API y refrescan
            empezar_solicitado: [accionarTarea("empezar")],
            completar_solicitado: [accionarTarea("completar")],
            cancelar_solicitado: [accionarTarea("cancelar")],
            reabrir_solicitado: [accionarTarea("reabrir")],
            reclamar_solicitado: [accionarTarea("reclamar")],

            asignacion_solicitada: "ASIGNANDO",
            borrado_solicitado: "BORRANDO",
            tarea_id_cambiado: [cargarContexto],
        },

        ASIGNANDO: {
            tarea_asignada: [refrescarTarea, "ABIERTO"],
            asignacion_cancelada: "ABIERTO",
        },

        BORRANDO: {
            tarea_borrada: [
                publicar('tarea_borrada', null),
                "INICIAL",
            ],
            borrado_cancelado: "ABIERTO",
        },
    };
};
