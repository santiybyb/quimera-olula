import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroTurno, EstadoMaestroTurno } from "./diseño.js";
import * as maestro from "./maestro.js";

export const getMaquina: () => Maquina<EstadoMaestroTurno, ContextoMaestroTurno> = () => {
    return {
        INICIAL: {
            turno_seleccionado: [maestro.Turnos.activar],
            turno_deseleccionado: [maestro.Turnos.desactivar],

            turno_cambiado: [maestro.Turnos.cambiar],
            turno_borrado: [maestro.Turnos.quitar],

            // La copia hecha desde el detalle entra en la lista y se activa
            turno_copiado: maestro.incluirTurnoCreadoPorId,

            recarga_de_turnos_solicitada: maestro.recargarTurnos,

            criteria_cambiado: [maestro.Turnos.filtrar, maestro.recargarTurnos],

            siguiente_pagina: [maestro.Turnos.filtrar, maestro.ampliarTurnos],

            crear_turno_solicitado: "CREANDO",
        },

        CREANDO: {
            alta_de_turno_cancelada: "INICIAL",

            turno_creado: maestro.incluirTurnoCreadoPorId,
        },
    };
};
