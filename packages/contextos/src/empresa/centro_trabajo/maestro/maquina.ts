import { Maquina } from "@olula/lib/diseño.ts";
import { ContextoMaestroCentroTrabajo, EstadoMaestroCentroTrabajo } from "./diseño.js";
import * as maestro from "./maestro.js";

export const getMaquina: () => Maquina<EstadoMaestroCentroTrabajo, ContextoMaestroCentroTrabajo> = () => {
    return {
        INICIAL: {
            centro_trabajo_seleccionado: [maestro.CentrosTrabajo.activar],
            centro_trabajo_deseleccionado: [maestro.CentrosTrabajo.desactivar],

            centro_trabajo_cambiado: [maestro.CentrosTrabajo.cambiar],
            centro_trabajo_borrado: [maestro.CentrosTrabajo.quitar],

            recarga_de_centros_trabajo_solicitada: maestro.recargarCentrosTrabajo,

            criteria_cambiado: [maestro.CentrosTrabajo.filtrar, maestro.recargarCentrosTrabajo],

            siguiente_pagina: [maestro.CentrosTrabajo.filtrar, maestro.ampliarCentrosTrabajo],

            crear_centro_trabajo_solicitado: "CREANDO",
        },

        CREANDO: {
            alta_de_centro_trabajo_cancelada: "INICIAL",

            centro_trabajo_creado: maestro.incluirCentroTrabajoCreadoPorId,
        },
    };
};
