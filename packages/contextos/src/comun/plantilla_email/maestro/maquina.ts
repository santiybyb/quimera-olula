import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroPlantillaEmail, EstadoMaestroPlantillaEmail } from "./diseño.ts";
import * as maestro from "./maestro.ts";

export const getMaquina: () => Maquina<EstadoMaestroPlantillaEmail, ContextoMaestroPlantillaEmail> = () => {
    return {
        INICIAL: {
            plantilla_email_seleccionado: [maestro.PlantillasEmail.activar],
            plantilla_email_deseleccionado: [maestro.PlantillasEmail.desactivar],

            plantilla_email_cambiado: [maestro.PlantillasEmail.cambiar],
            plantilla_email_borrado: [maestro.PlantillasEmail.quitar],

            recarga_de_plantillas_email_solicitada: maestro.recargarPlantillasEmail,

            criteria_cambiado: [maestro.PlantillasEmail.filtrar, maestro.recargarPlantillasEmail],
            siguiente_pagina: [maestro.PlantillasEmail.filtrar, maestro.ampliarPlantillasEmail],

            crear_plantilla_email_solicitado: "CREANDO",
        },

        CREANDO: {
            alta_de_plantilla_email_cancelada: "INICIAL",
            plantilla_email_creado: maestro.incluirPlantillaEmailCreadoPorId,
        },
    };
};
