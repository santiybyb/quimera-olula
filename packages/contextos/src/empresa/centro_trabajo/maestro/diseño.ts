import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { CentroTrabajo } from "../diseño.js";

export type EstadoMaestroCentroTrabajo = 'INICIAL' | 'CREANDO';

export type ContextoMaestroCentroTrabajo = {
    estado: EstadoMaestroCentroTrabajo;
    centrosTrabajo: ListaActivaEntidades<CentroTrabajo>;
};
