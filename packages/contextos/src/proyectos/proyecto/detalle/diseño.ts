import { Tarea } from "#/comun/tarea/diseño.ts";
import { Proyecto } from "../diseño.js";

export type EstadoDetalleProyecto = 'INICIAL' | 'ABIERTO' | 'BORRANDO' | 'CREANDO_TAREA';

export type ContextoDetalleProyecto = {
    estado: EstadoDetalleProyecto;
    proyecto: Proyecto;
    /** Tareas genéricas vinculadas al proyecto (`vinculo_recurso = proyectos.proyecto`). */
    tareas: Tarea[];
};
