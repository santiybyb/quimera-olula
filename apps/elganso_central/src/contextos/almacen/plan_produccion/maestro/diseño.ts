import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.ts";
import { ItemPlanProduccion, PlanConDestino } from "../diseño.ts";

export type EstadoMaestroPlanProduccion = 'INICIAL' | 'CREANDO' | 'COPIANDO';

export type ContextoMaestroPlanProduccion = {
    estado: EstadoMaestroPlanProduccion;
    planes: ListaActivaEntidades<ItemPlanProduccion>;
    /** Planes marcados en el listado (para exportar). */
    seleccionados: string[];
    /** Último plan creado o copiado y el destino que heredarán sus primeras líneas. */
    destinoNuevo?: PlanConDestino;
};
