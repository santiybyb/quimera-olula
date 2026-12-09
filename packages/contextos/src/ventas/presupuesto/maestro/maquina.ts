import { Maquina } from "@olula/lib/diseño.js";
import { maquinaEnvioEmailMaestro } from "#/comun/correo/documentos/maestro/maquina.ts";
import { ContextoMaestroPresupuesto, EstadoMaestroPresupuesto } from "./diseño.ts";
import {
    ampliarPresupuestos,
    EnvioEmail,
    Presupuestos,
    recargarPresupuestos
} from "./maestro.ts";


export const getMaquina: () => Maquina<EstadoMaestroPresupuesto, ContextoMaestroPresupuesto> = () => {

    const envioEmail = maquinaEnvioEmailMaestro(EnvioEmail);

    return {

        INICIAL: {

            ...envioEmail.INICIAL,

            presupuesto_cambiado: Presupuestos.cambiar,

            presupuesto_seleccionado: [Presupuestos.activar],

            presupuesto_deseleccionado: Presupuestos.desactivar,

            presupuesto_borrado: Presupuestos.quitar,

            presupuesto_creado: Presupuestos.incluir,

            recarga_de_presupuestos_solicitada: recargarPresupuestos,

            criteria_cambiado: [Presupuestos.filtrar, recargarPresupuestos],

            siguiente_pagina: [Presupuestos.filtrar, ampliarPresupuestos],

            crear_presupuesto_solicitado: 'CREANDO_PRESUPUESTO',
        },

        CREANDO_PRESUPUESTO: {

            presupuesto_creado: [Presupuestos.incluir, Presupuestos.activar, 'INICIAL'],

            creacion_presupuesto_cancelada: 'INICIAL',
        },

        ENVIANDO_EMAIL: envioEmail.ENVIANDO_EMAIL,

        RESUMEN_ENVIO_EMAIL: envioEmail.RESUMEN_ENVIO_EMAIL,
    }
}
