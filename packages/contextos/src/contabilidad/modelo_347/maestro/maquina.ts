import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroModelo347, EstadoMaestroModelo347 } from "./diseño.ts";
import * as maestro from "./maestro.ts";

export const getMaquina: () => Maquina<EstadoMaestroModelo347, ContextoMaestroModelo347> = () => {
    return {
        INICIAL: {
            modelo_347_seleccionado: [maestro.Modelos.activar],
            modelo_347_deseleccionado: [maestro.Modelos.desactivar],
            modelo_347_borrado: [maestro.Modelos.quitar],
            modelo_347_cambiado: [maestro.Modelos.cambiar],

            recarga_de_modelos_347_solicitada: maestro.recargarModelos,

            criteria_cambiado: [maestro.Modelos.filtrar, maestro.recargarModelos],
            siguiente_pagina: [maestro.Modelos.filtrar, maestro.ampliarModelos],

            crear_modelo_347_solicitado: "CREANDO",
        },

        CREANDO: {
            alta_de_modelo_347_cancelada: "INICIAL",
            modelo_347_creado: maestro.incluirModeloCreadoPorId,
        },
    };
};
