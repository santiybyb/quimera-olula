import { Maquina } from "@olula/lib/diseño.ts";
import { publicar } from "@olula/lib/dominio.ts";
import {
    alPulsarDia,
    cambiarAnio,
    cargarContexto,
    Dias,
    guardarDiasSemana,
    onDiaBorrado,
    onDiaCambiado,
    onDiaCreado,
    onDiasCopiados,
    prepararAltaDia,
    refrescarCalendario,
} from "./detalle.js";
import { ContextoDetalleCalendario, EstadoDetalleCalendario } from "./diseño.js";

export const getMaquina: () => Maquina<EstadoDetalleCalendario, ContextoDetalleCalendario> = () => {
    return {
        INICIAL: {
            calendario_id_cambiado: [cargarContexto],
            calendario_deseleccionado: [
                publicar('calendario_deseleccionado', null),
            ],
        },

        ABIERTO: {
            // Auto-guardado de la cabecera y de los días laborables de la semana
            calendario_guardado: [refrescarCalendario],
            dias_semana_cambiados: [guardarDiasSemana],

            borrado_solicitado: "BORRANDO",
            calendario_id_cambiado: [cargarContexto],

            // Vista anual y lista de días
            anio_cambiado: [cambiarAnio],
            dia_pulsado: [alPulsarDia],
            dia_seleccionado: [Dias.activar],

            alta_dia_solicitada: [prepararAltaDia, "CREANDO_DIA"],
            cambio_dia_solicitado: "CAMBIANDO_DIA",
            baja_dia_solicitada: "BORRANDO_DIA",
            copia_dias_solicitada: "COPIANDO_DIAS",
        },

        BORRANDO: {
            calendario_borrado: [
                publicar('calendario_borrado', null),
                "INICIAL",
            ],
            borrado_cancelado: "ABIERTO",
        },

        CREANDO_DIA: {
            dia_creado: [onDiaCreado, "ABIERTO"],
            alta_de_dia_cancelada: "ABIERTO",
        },

        CAMBIANDO_DIA: {
            dia_cambiado: [onDiaCambiado, "ABIERTO"],
            cambio_de_dia_cancelado: "ABIERTO",
        },

        BORRANDO_DIA: {
            dia_borrado: [onDiaBorrado, "ABIERTO"],
            borrado_de_dia_cancelado: "ABIERTO",
        },

        COPIANDO_DIAS: {
            dias_copiados: [onDiasCopiados, "ABIERTO"],
            copia_de_dias_cancelada: "ABIERTO",
        },
    };
};
