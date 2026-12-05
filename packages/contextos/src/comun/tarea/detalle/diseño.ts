import { Tarea } from "../diseño.js";

export type EstadoDetalleTarea =
    | 'INICIAL'
    | 'ABIERTO'
    | 'BORRANDO'
    | 'ASIGNANDO';

export type ContextoDetalleTarea = {
    estado: EstadoDetalleTarea;
    tarea: Tarea;
};
