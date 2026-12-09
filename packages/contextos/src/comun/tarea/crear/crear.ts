import { MetaModelo, stringNoVacio } from "@olula/lib/dominio.js";
import { NuevaTarea } from "../diseño.js";
import { validarFechaFinTarea, validarHoraFinTarea, validarPeriodoTarea } from "../dominio.js";

export const metaNuevaTarea: MetaModelo<NuevaTarea> = {
    campos: {
        titulo: { requerido: true, validacion: (m) => stringNoVacio(m.titulo) },
        descripcion: { requerido: false },
        prioridad: { requerido: true },
        fecha: { requerido: false, tipo: "fecha" },
        fechaFin: { requerido: false, tipo: "fecha", validacion: (m) => validarFechaFinTarea(periodo(m)) },
        horaInicio: { requerido: false, tipo: "hora" },
        horaFin: { requerido: false, tipo: "hora", validacion: (m) => validarHoraFinTarea(periodo(m)) },
    },
    validacion: (m) => validarPeriodoTarea(periodo(m)),
};

const periodo = (m: NuevaTarea) => ({
    fecha: m.fecha ?? "",
    fechaFin: m.fechaFin ?? "",
    horaInicio: m.horaInicio ?? "",
    horaFin: m.horaFin ?? "",
});

/**
 * Constante, no función: useModelo reinicia el modelo cuando cambia la identidad de su
 * segundo argumento, así que crearlo en cada render borraría lo que escribe el usuario.
 */
export const nuevaTareaVacia: NuevaTarea = {
    titulo: "",
    descripcion: "",
    prioridad: "NORMAL",
    fecha: "",
    fechaFin: "",
    horaInicio: "",
    horaFin: "",
};
