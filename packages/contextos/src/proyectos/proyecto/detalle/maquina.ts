import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import { cargarContexto, refrescarProyecto, refrescarTareas } from "./detalle.js";
import { ContextoDetalleProyecto, EstadoDetalleProyecto } from "./diseño.js";

export const getMaquina: () => Maquina<EstadoDetalleProyecto, ContextoDetalleProyecto> = () => {
    return {
        INICIAL: {
            proyecto_id_cambiado: [cargarContexto],
            proyecto_deseleccionado: [publicar('proyecto_deseleccionado', null)],
        },
        ABIERTO: {
            proyecto_guardado: [refrescarProyecto],
            borrado_solicitado: "BORRANDO",
            alta_tarea_solicitada: "CREANDO_TAREA",
            proyecto_id_cambiado: [cargarContexto],
        },
        CREANDO_TAREA: {
            tarea_creada: [refrescarTareas, "ABIERTO"],
            alta_de_tarea_cancelada: "ABIERTO",
        },
        BORRANDO: {
            proyecto_borrado: [publicar('proyecto_borrado', null), "INICIAL"],
            borrado_de_proyecto_cancelado: "ABIERTO",
        },
    };
};
