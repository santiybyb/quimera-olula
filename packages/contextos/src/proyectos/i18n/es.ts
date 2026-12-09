/**
 * Textos del contexto Proyectos (namespace `proyectos`). Referencia: español.
 * Una rama por módulo; las plantillas llevan `{{dato}}`.
 */
export const es = {
    proyecto: {
        proyectos: "Proyectos",
        nuevoProyecto: "Nuevo proyecto",
        crearProyecto: "Crear proyecto",
        crear: "Crear",
        borrar: "Borrar",
        borrarProyecto: "Borrar proyecto",
        seguroBorrar: "¿Está seguro de que desea borrar el proyecto {{nombre}}?",
        tareas: "Tareas",
        nuevaTarea: "Nueva tarea",
        sinTareas: "Este proyecto no tiene tareas.",
        general: "General",
        id: "ID",
        nombre: "Nombre",
        estado: "Estado",
        fechaInicio: "Fecha inicio",
        fechaFin: "Fecha fin",
        errorAlCrear: "Error al crear proyecto",
        errorAlActualizar: "Error al actualizar proyecto",
        errorAlEliminar: "Error al eliminar proyecto",
        estados: {
            abierto: "Abierto",
            enCurso: "En curso",
            suspendido: "Suspendido",
            cerrado: "Cerrado",
            cancelado: "Cancelado",
        },
    },
} as const;
