import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroTarea, EstadoMaestroTarea } from "./diseño.js";
import * as maestro from "./maestro.js";

export const getMaquina: () => Maquina<EstadoMaestroTarea, ContextoMaestroTarea> = () => {
    return {
        INICIAL: {
            tarea_seleccionada: [maestro.Tareas.activar],
            tarea_deseleccionada: [maestro.Tareas.desactivar],

            tarea_cambiada: [maestro.Tareas.cambiar],
            tarea_borrada: [maestro.Tareas.quitar],

            recarga_de_tareas_solicitada: maestro.recargarTareas,
            criteria_cambiado: [maestro.Tareas.filtrar, maestro.recargarTareas],
            siguiente_pagina: [maestro.Tareas.filtrar, maestro.ampliarTareas],
            ambito_cambiado: [maestro.cambiarAmbito],

            crear_tarea_solicitado: "CREANDO",
        },

        CREANDO: {
            alta_de_tarea_cancelada: "INICIAL",
            tarea_creada: maestro.incluirTareaCreadaPorId,
        },
    };
};
