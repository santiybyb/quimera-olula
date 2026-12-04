import { Turno } from "../diseño.js";

export type EstadoDetalleTurno =
    | 'INICIAL'
    | 'ABIERTO'
    | 'BORRANDO'
    | 'COPIANDO';

export type ContextoDetalleTurno = {
    estado: EstadoDetalleTurno;
    turno: Turno;
};
