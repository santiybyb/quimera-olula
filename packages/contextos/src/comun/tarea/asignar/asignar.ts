import { MetaModelo, stringNoVacio } from "@olula/lib/dominio.js";
import { AsignacionTarea, Tarea } from "../diseño.js";

export const metaAsignacionTarea: MetaModelo<AsignacionTarea> = {
    campos: {
        tipo: { requerido: true },
        responsableId: { requerido: true, validacion: (m) => stringNoVacio(m.responsableId) },
    },
    // Al cambiar entre usuario y grupo, lo elegido antes ya no vale.
    onChange: (modelo, campo) =>
        campo === "tipo" ? { ...modelo, responsableId: "", responsableDescripcion: "" } : modelo,
};

/** Datos iniciales de la asignación: el responsable actual. Se calcula una vez por tarea abierta. */
export const asignacionDe = (tarea: Tarea): AsignacionTarea => ({
    tipo: tarea.responsableTipo,
    responsableId: tarea.responsableId,
    responsableDescripcion: tarea.responsableNombre,
});
