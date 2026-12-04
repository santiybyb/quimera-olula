import { CentroTrabajo } from "../diseño.js";

export type EstadoDetalleCentroTrabajo =
    | 'INICIAL'
    | 'ABIERTO'
    | 'BORRANDO';

export type ContextoDetalleCentroTrabajo = {
    estado: EstadoDetalleCentroTrabajo;
    centroTrabajo: CentroTrabajo;
};
