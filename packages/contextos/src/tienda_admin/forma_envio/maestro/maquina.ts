import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroFormaEnvio, EstadoMaestroFormaEnvio } from "./diseño.ts";
import * as maestro from "./maestro.ts";

export const getMaquina: () => Maquina<EstadoMaestroFormaEnvio, ContextoMaestroFormaEnvio> = () => ({
    INICIAL: {
        forma_envio_seleccionada: [maestro.Formas.activar],
        forma_envio_deseleccionada: [maestro.Formas.desactivar],
        forma_envio_cambiada: [maestro.Formas.cambiar],
        website_cambiado: [maestro.cambiarWebsite, maestro.recargarFormas],
        crear_forma_envio_solicitado: "CREANDO",
    },

    CREANDO: {
        alta_de_forma_envio_cancelada: "INICIAL",
        forma_envio_creada: maestro.incluirFormaCreadaPorId,
    },
});
