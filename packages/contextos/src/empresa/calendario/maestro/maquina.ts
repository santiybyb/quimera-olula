import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroCalendario, EstadoMaestroCalendario } from "./diseño.js";
import * as maestro from "./maestro.js";

export const getMaquina: () => Maquina<EstadoMaestroCalendario, ContextoMaestroCalendario> = () => {
    return {
        INICIAL: {
            calendario_seleccionado: [maestro.Calendarios.activar],
            calendario_deseleccionado: [maestro.Calendarios.desactivar],

            calendario_cambiado: [maestro.Calendarios.cambiar],
            calendario_borrado: [maestro.Calendarios.quitar],

            recarga_de_calendarios_solicitada: maestro.recargarCalendarios,
            criteria_cambiado: [maestro.Calendarios.filtrar, maestro.recargarCalendarios],
            siguiente_pagina: [maestro.Calendarios.filtrar, maestro.ampliarCalendarios],

            crear_calendario_solicitado: "CREANDO",
        },

        CREANDO: {
            alta_de_calendario_cancelada: "INICIAL",
            calendario_creado: maestro.incluirCalendarioCreadoPorId,
        },
    };
};
