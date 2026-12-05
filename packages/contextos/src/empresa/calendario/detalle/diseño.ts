import { ListaEntidades } from "@olula/lib/ListaEntidades.js";
import { CalendarioConDias, DiaCalendario, NuevoDiaCalendario } from "../diseño.js";

export type EstadoDetalleCalendario =
    | 'INICIAL'
    | 'ABIERTO'
    | 'BORRANDO'
    | 'CREANDO_DIA'
    | 'CAMBIANDO_DIA'
    | 'BORRANDO_DIA'
    | 'COPIANDO_DIAS';

export type ContextoDetalleCalendario = {
    estado: EstadoDetalleCalendario;
    calendario: CalendarioConDias;
    /** Todos los días del calendario (de todos los años), con los heredados. */
    dias: ListaEntidades<DiaCalendario>;
    /** Año que muestran la vista anual y la lista de días. */
    anio: number;
    /** Descripción de los turnos por id (para nombrar el turno de los días especiales). */
    turnos: Record<string, string>;
    /** Datos iniciales del modal de alta de día, fijados al pedir el alta. */
    altaDia: NuevoDiaCalendario;
};
