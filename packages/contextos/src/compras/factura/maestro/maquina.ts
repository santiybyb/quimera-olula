import { Maquina } from "@olula/lib/diseño.ts";
import { maquinaEnvioEmailMaestro } from "#/comun/correo/documentos/maestro/maquina.ts";
import { ContextoMaestroFactura, EstadoMaestroFactura } from "./diseño.ts";
import * as maestro from "./maestro.ts";

export const getMaquina: () => Maquina<EstadoMaestroFactura, ContextoMaestroFactura> = () => {
    const envioEmail = maquinaEnvioEmailMaestro(maestro.EnvioEmail);

    return {
        INICIAL: {
            ...envioEmail.INICIAL,
            factura_seleccionada: [maestro.Facturas.activar],
            factura_deseleccionada: [maestro.Facturas.desactivar],

            factura_cambiada: [maestro.Facturas.cambiar],
            factura_borrada: [maestro.Facturas.quitar],

            recarga_de_facturas_solicitada: maestro.recargarFacturas,

            criteria_cambiado: [maestro.Facturas.filtrar, maestro.recargarFacturas],

            siguiente_pagina: [maestro.Facturas.filtrar, maestro.ampliarFacturas],

            crear_factura_solicitada: "CREANDO",
            cargar_fichero_solicitado: "CARGANDO_FICHERO",
        },

        CREANDO: {
            alta_de_factura_cancelada: "INICIAL",

            factura_creada: maestro.incluirFacturaCreadaPorId,
        },

        CARGANDO_FICHERO: {
            carga_fichero_cancelada: "INICIAL",

            factura_importada: maestro.incluirFacturaCreadaPorId,
        },

        ENVIANDO_EMAIL: envioEmail.ENVIANDO_EMAIL,

        RESUMEN_ENVIO_EMAIL: envioEmail.RESUMEN_ENVIO_EMAIL,
    };
};
