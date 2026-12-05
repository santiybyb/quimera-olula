import { ListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { AmbitoTarea, Tarea } from "../diseño.js";

export type EstadoMaestroTarea = 'INICIAL' | 'CREANDO';

export type ContextoMaestroTarea = {
    estado: EstadoMaestroTarea;
    tareas: ListaActivaEntidades<Tarea>;
    /** Qué tareas se listan: las mías, las que creé o todas. */
    ambito: AmbitoTarea;
};
