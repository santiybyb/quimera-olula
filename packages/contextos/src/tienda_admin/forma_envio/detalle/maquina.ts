import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import { cargarContexto, refrescarForma } from "./detalle.ts";
import { ContextoDetalleFormaEnvio, EstadoDetalleFormaEnvio } from "./diseño.ts";

export const getMaquina: () => Maquina<EstadoDetalleFormaEnvio, ContextoDetalleFormaEnvio> = () => ({
    INICIAL: {
        forma_envio_id_cambiado: [cargarContexto],
        forma_envio_deseleccionada: [publicar("forma_envio_deseleccionada", null)],
    },

    ABIERTO: {
        forma_envio_id_cambiado: [cargarContexto],
        forma_envio_deseleccionada: [publicar("forma_envio_deseleccionada", null)],
        forma_envio_guardada: [refrescarForma],
    },
});
