import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

export type EstadoTarea = "PENDIENTE" | "EN_CURSO" | "HECHA" | "CANCELADA";

export type PrioridadTarea = "BAJA" | "NORMAL" | "ALTA";

export type TipoResponsableTarea = "USUARIO" | "GRUPO";

/** Qué tareas lista el maestro: las mías (y de mi grupo), las que creé yo o todas. */
export type AmbitoTarea = "todas" | "para_mi" | "creadas_por_mi";

/** El registro de otro contexto sobre el que se apuntó la tarea (un proyecto es `proyectos.proyecto`). */
export type VinculoTarea = {
    recurso: string;
    id: string;
    descripcion: string;
};

/**
 * Tarea genérica. Los opcionales de la API (fecha, horas, vínculo...) se guardan como "" cuando
 * no hay: convención de los módulos con formulario. Las fechas son YYYY-MM-DD y las horas HH:MM
 * (strings, no Date, para evitar desfases de zona horaria).
 */
export interface Tarea extends Entidad {
    id: string;
    titulo: string;
    descripcion: string;
    estado: EstadoTarea;
    prioridad: PrioridadTarea;
    responsableTipo: TipoResponsableTarea;
    responsableId: string;
    /** Nombre del usuario; de un grupo, su id. */
    responsableNombre: string;
    fecha: string;
    fechaFin: string;
    horaInicio: string;
    horaFin: string;
    vinculoRecurso: string;
    vinculoId: string;
    vinculoDescripcion: string;
    creadaPor: string;
    creadaEn: string;
    iniciadaPor: string;
    iniciadaEn: string;
    hechaPor: string;
    hechaEn: string;
}

/** Alta de tarea: sin responsable es de quien la crea; el vínculo se pasa aparte al crear. */
export interface NuevaTarea extends Modelo {
    titulo: string;
    descripcion: string;
    prioridad: PrioridadTarea;
    fecha: string;
    fechaFin: string;
    horaInicio: string;
    horaFin: string;
}

/** Campos editables de la tarea (los que admite PATCH): el responsable va por `asignar`. */
export type CambiosTarea = Partial<Pick<
    Tarea,
    "titulo" | "descripcion" | "prioridad" | "fecha" | "fechaFin" | "horaInicio" | "horaFin"
>>;

/** Modelo del formulario de asignación. */
export interface AsignacionTarea extends Modelo {
    tipo: TipoResponsableTarea;
    responsableId: string;
    responsableDescripcion: string;
}

export type GetTarea = (id: string) => Promise<Tarea>;

export type GetTareas = (criteria: Criteria, ambito?: AmbitoTarea) => RespuestaLista<Tarea>;

export type PostTarea = (nueva: NuevaTarea, vinculo?: VinculoTarea) => Promise<string>;

export type PatchTarea = (id: string, cambios: CambiosTarea) => Promise<void>;

export type DeleteTarea = (id: string) => Promise<void>;

export type PatchAsignarTarea = (id: string, tipo: TipoResponsableTarea, responsableId: string) => Promise<void>;

export type AccionTarea = "reclamar" | "empezar" | "completar" | "cancelar" | "reabrir";

export type PatchAccionTarea = (id: string, accion: AccionTarea) => Promise<void>;
