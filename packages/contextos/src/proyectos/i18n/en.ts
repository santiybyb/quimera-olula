import type { Traduccion } from "@olula/lib/i18n/i18n.ts";
import type { es } from "./es.ts";

export const en: Traduccion<typeof es> = {
    proyecto: {
        proyectos: "Projects",
        nuevoProyecto: "New project",
        crearProyecto: "Create project",
        crear: "Create",
        borrar: "Delete",
        borrarProyecto: "Delete project",
        seguroBorrar: "Are you sure you want to delete the project {{nombre}}?",
        tareas: "Tasks",
        nuevaTarea: "New task",
        sinTareas: "This project has no tasks.",
        general: "General",
        id: "ID",
        nombre: "Name",
        estado: "Status",
        fechaInicio: "Start date",
        fechaFin: "End date",
        errorAlCrear: "Error creating project",
        errorAlActualizar: "Error updating project",
        errorAlEliminar: "Error deleting project",
        estados: {
            abierto: "Open",
            enCurso: "In progress",
            suspendido: "Suspended",
            cerrado: "Closed",
            cancelado: "Cancelled",
        },
    },
};
