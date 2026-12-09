import { Maquina } from "@olula/lib/diseño.js";
import { publicar } from "@olula/lib/dominio.js";
import { ContextoPresupuesto, EstadoPresupuesto } from "./diseño.ts";
import {
    abiertoOAprobadoContexto,
    activarLinea,
    aprobarPresupuesto,
    borrarLinea,
    borrarPresupuesto,
    cambiarAgente,
    cambiarCantidadLinea,
    cambiarCliente,
    cambiarDescuento,
    cambiarDivisa,
    cambiarLinea,
    cambiarPresupuesto,
    cancelarCambioPresupuesto,
    cargarContexto,
    crearLinea,
    getContextoVacio,
    refrescarLineas,
    refrescarPresupuesto
} from "./detalle.ts";


export const getMaquina: () => Maquina<EstadoPresupuesto, ContextoPresupuesto> = () => {

    return {

        INICIAL: {

            presupuesto_id_cambiado: [cargarContexto],

            presupuesto_deseleccionado: [
                getContextoVacio,
                publicar('presupuesto_deseleccionado', null)
            ],
        },

        ABIERTO: {

            traza_solicitada: "VIENDO_TRAZA",

            envio_email_solicitado: "ENVIANDO_EMAIL",

            linea_creada: [
                refrescarPresupuesto,
                refrescarLineas
            ],

            alta_linea_solicitada: "CREANDO_LINEA",

            baja_linea_solicitada: "BORRANDO_LINEA",

            cambio_linea_solicitado: "CAMBIANDO_LINEA",

            borrar_solicitado: "BORRANDO_PRESUPUESTO",

            aprobacion_solicitada: "APROBANDO_PRESUPUESTO",

            cambio_divisa_solicitado: "CAMBIANDO_DIVISA",

            cambio_cliente_solicitado: "CAMBIANDO_CLIENTE",

            cambio_agente_solicitado: "CAMBIANDO_AGENTE",

            descuento_solicitado: "CAMBIANDO_DESCUENTO",

            presupuesto_cargado: [abiertoOAprobadoContexto],

            presupuesto_cambiado: [refrescarPresupuesto, "ABIERTO"],

            edicion_de_presupuesto_lista: [cambiarPresupuesto],

            edicion_de_presupuesto_cancelada: [cancelarCambioPresupuesto],

            linea_seleccionada: [activarLinea],

            cambio_cantidad_linea_solicitado: cambiarCantidadLinea,

            presupuesto_deseleccionado: [
                getContextoVacio,
                publicar('presupuesto_deseleccionado', null)
            ],
        },

        APROBADO: {

            traza_solicitada: "VIENDO_TRAZA",

            envio_email_solicitado: "ENVIANDO_EMAIL",

            presupuesto_cargado: [abiertoOAprobadoContexto],

            presupuesto_deseleccionado: [
                getContextoVacio,
                publicar('presupuesto_deseleccionado', null)
            ],
        },

        BORRANDO_PRESUPUESTO: {

            borrado_de_presupuesto_listo: borrarPresupuesto,

            borrar_presupuesto_cancelado: "ABIERTO",
        },

        APROBANDO_PRESUPUESTO: {

            aprobacion_lista: aprobarPresupuesto,

            aprobacion_cancelada: "ABIERTO",
        },

        PEDIDO_CREADO: {

            pedido_creado_cerrado: [abiertoOAprobadoContexto],
        },

        CAMBIANDO_DIVISA: {

            cambio_divisa_listo: cambiarDivisa,

            cambio_divisa_cancelado: "ABIERTO",
        },

        CAMBIANDO_CLIENTE: {

            cambio_cliente_listo: [cambiarCliente],

            cambio_cliente_cancelado: "ABIERTO",
        },

        CAMBIANDO_AGENTE: {

            cambio_agente_listo: [cambiarAgente],

            cambio_agente_cancelado: "ABIERTO",
        },

        CAMBIANDO_DESCUENTO: {

            descuento_aplicado: [cambiarDescuento],

            descuento_cancelado: "ABIERTO",
        },

        CREANDO_LINEA: {

            linea_creada: crearLinea,

            crear_linea_cancelado: "ABIERTO",
        },

        CAMBIANDO_LINEA: {

            linea_actualizada: cambiarLinea,

            editar_linea_cancelado: "ABIERTO",
        },

        BORRANDO_LINEA: {

            linea_borrada: borrarLinea,

            borrar_linea_cancelado: "ABIERTO",
        },

        ENVIANDO_EMAIL: {

            envio_email_cerrado: [abiertoOAprobadoContexto],
        },

        VIENDO_TRAZA: {

            traza_cerrada: [abiertoOAprobadoContexto],
        },
    }
}
