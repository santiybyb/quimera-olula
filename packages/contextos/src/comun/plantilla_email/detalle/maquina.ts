import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import { cargarContexto, refrescarPlantillaEmail } from "./detalle.ts";
import { ContextoDetallePlantillaEmail, EstadoDetallePlantillaEmail } from "./diseño.ts";

export const getMaquina: () => Maquina<EstadoDetallePlantillaEmail, ContextoDetallePlantillaEmail> = () => {
    return {
        INICIAL: {
            plantilla_email_id_cambiado: [cargarContexto],
            plantilla_email_deseleccionado: [publicar("plantilla_email_deseleccionado", null)],
        },

        ABIERTO: {
            plantilla_email_guardado: [refrescarPlantillaEmail],
            borrado_solicitado: "BORRANDO",
            plantilla_email_id_cambiado: [cargarContexto],
            plantilla_email_deseleccionado: [publicar("plantilla_email_deseleccionado", null)],
        },

        BORRANDO: {
            plantilla_email_borrado: [publicar("plantilla_email_borrado", null), "INICIAL"],
            borrado_cancelado: "ABIERTO",
        },
    };
};
