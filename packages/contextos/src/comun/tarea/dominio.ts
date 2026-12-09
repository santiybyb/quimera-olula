import { ClausulaFiltro } from "@olula/lib/diseño.ts";
import { tComun } from "../i18n/index.ts";
import { TonoEstado } from "../diseño.ts";
import { AmbitoTarea, EstadoTarea, PrioridadTarea, Tarea, TipoResponsableTarea } from "./diseño.ts";

export const ambitosTarea: AmbitoTarea[] = ["para_mi", "creadas_por_mi", "todas"];

export const estadosTarea: EstadoTarea[] = ["PENDIENTE", "EN_CURSO", "HECHA", "CANCELADA"];

export const prioridadesTarea: PrioridadTarea[] = ["BAJA", "NORMAL", "ALTA"];

export const tiposResponsableTarea: TipoResponsableTarea[] = ["USUARIO", "GRUPO"];

/** Opciones del filtro multiselector de estado del maestro. */
export const opcionesEstadoTarea = estadosTarea.map((estado) => ({
    valor: estado,
    get descripcion() { return tComun(`tarea.estados.${estado}`); },
}));

/** Opciones del filtro multiselector de prioridad del maestro. */
export const opcionesPrioridadTarea = prioridadesTarea.map((prioridad) => ({
    valor: prioridad,
    get descripcion() { return tComun(`tarea.prioridades.${prioridad}`); },
}));

const comoLista = (valor: unknown): string[] =>
    Array.isArray(valor)
        ? valor.map(String).filter(Boolean)
        : typeof valor === "string"
            ? valor.split(",").map((v) => v.trim()).filter(Boolean)
            : [];

/** Cláusula `campo in [...]` de un multiselector; sin nada elegido no filtra. */
export const filtroEnLista = (campo: string) => (valor: unknown): ClausulaFiltro | null => {
    const elegidos = comoLista(valor);
    return elegidos.length ? [campo, "in", elegidos as unknown as string] as ClausulaFiltro : null;
};

/** Lo elegido en un multiselector a partir del filtro (al volver con la URL). */
export const valoresEnLista = (campo: string) => (filtro: ClausulaFiltro[]): string[] => {
    const clausula = filtro.find(([c, operador]) => c === campo && operador === "in");
    return clausula ? comoLista(clausula[2]) : [];
};

/** Ámbito con el que abre el maestro. */
export const ambitoPorDefecto: AmbitoTarea = "para_mi";

/** Orden del maestro: las últimas creadas primero. */
export const ordenTareasDefecto = ["creada_en", "DESC"];

/** Una tarea abierta es la que se puede cambiar: pendiente o en curso. */
export const esAbierta = (tarea: Pick<Tarea, "estado">): boolean =>
    tarea.estado === "PENDIENTE" || tarea.estado === "EN_CURSO";

/** Qué operaciones admite la tarea según su estado (las mismas reglas que el ciclo de vida del servidor). */
export type AccionesPermitidasTarea = {
    cambiar: boolean;
    asignar: boolean;
    reclamar: boolean;
    empezar: boolean;
    completar: boolean;
    cancelar: boolean;
    reabrir: boolean;
    borrar: boolean;
};

/**
 * Cambiar, asignar y reclamar solo con la tarea abierta; empezar en PENDIENTE; completar y
 * cancelar abiertas; reabrir en HECHA o CANCELADA; borrar siempre. Reclamar solo tiene sentido
 * si el responsable es un grupo.
 */
export const accionesPermitidas = (tarea: Pick<Tarea, "estado" | "responsableTipo">): AccionesPermitidasTarea => {
    const abierta = esAbierta(tarea);
    return {
        cambiar: abierta,
        asignar: abierta,
        reclamar: abierta && tarea.responsableTipo === "GRUPO",
        empezar: tarea.estado === "PENDIENTE",
        completar: abierta,
        cancelar: abierta,
        reabrir: tarea.estado === "HECHA" || tarea.estado === "CANCELADA",
        borrar: true,
    };
};

/** YYYY-MM-DD → DD/MM/YYYY; vacío si no hay fecha. */
export const fechaCorta = (fecha: string): string => {
    if (!fecha) return "";
    const [a, m, d] = fecha.slice(0, 10).split("-");
    return `${d}/${m}/${a}`;
};

/** Fecha y hora de un instante ISO (`2026-12-10T10:20:00` → `10/12/2026 10:20`). */
export const fechaHoraCorta = (instante: string): string => {
    if (!instante) return "";
    const hora = instante.slice(11, 16);
    return hora ? `${fechaCorta(instante)} ${hora}` : fechaCorta(instante);
};

/** La fecha de la tarea como se lee en la lista: un día, un periodo y la hora si la hay. */
export const textoFechaTarea = (tarea: Pick<Tarea, "fecha" | "fechaFin" | "horaInicio" | "horaFin">): string => {
    if (!tarea.fecha) return "";
    const dia = tarea.fechaFin && tarea.fechaFin !== tarea.fecha
        ? `${fechaCorta(tarea.fecha)} – ${fechaCorta(tarea.fechaFin)}`
        : fechaCorta(tarea.fecha);
    const horas = tarea.horaInicio
        ? ` ${tarea.horaInicio}${tarea.horaFin ? `–${tarea.horaFin}` : ""}`
        : "";
    return `${dia}${horas}`;
};

/**
 * La fecha en ISO (`AAAA-MM-DD`) o "". Los campos `tipo: "fecha"` del formulario guardan un `Date`
 * aunque el modelo los declare `string`; los que vienen de la API son ya ISO.
 */
export const fechaIso = (valor: unknown): string => {
    if (!valor) return "";
    if (valor instanceof Date) return isNaN(valor.getTime()) ? "" : valor.toISOString().slice(0, 10);
    return String(valor).slice(0, 10);
};

type PeriodoTarea = Pick<Tarea, "fecha" | "fechaFin" | "horaInicio" | "horaFin">;

const normalizarPeriodo = (periodo: PeriodoTarea) => ({
    ...periodo,
    fecha: fechaIso(periodo.fecha),
    fechaFin: fechaIso(periodo.fechaFin),
});

/** La fecha de fin necesita fecha de inicio y no puede ser anterior a ella. Va en el campo `fechaFin`. */
export const validarFechaFinTarea = (periodo: PeriodoTarea): string | true => {
    const t = normalizarPeriodo(periodo);
    if (t.fechaFin && !t.fecha) return tComun("tarea.errorFinSinInicio");
    if (t.fecha && t.fechaFin && t.fechaFin < t.fecha) return tComun("tarea.errorFinAnterior");
    return true;
};

/** La hora de fin necesita hora de inicio y, en el mismo día, no puede ser anterior. Va en el campo `horaFin`. */
export const validarHoraFinTarea = (periodo: PeriodoTarea): string | true => {
    const t = normalizarPeriodo(periodo);
    if (t.horaFin && !t.horaInicio) return tComun("tarea.errorHoraFinSinInicio");
    const mismoDia = !t.fechaFin || t.fechaFin === t.fecha;
    if (mismoDia && t.horaInicio && t.horaFin && t.horaFin < t.horaInicio) {
        return tComun("tarea.errorHoraFinAnterior");
    }
    return true;
};

/** Validación de fechas y horas: el fin no puede ser anterior al inicio. */
export const validarPeriodoTarea = (periodo: PeriodoTarea): string | true => {
    const fecha = validarFechaFinTarea(periodo);
    return fecha === true ? validarHoraFinTarea(periodo) : fecha;
};

/**
 * Vencida: abierta y con la fecha (o la de fin, si es un periodo) ya pasada. `hoy` es YYYY-MM-DD.
 * «Vencida» no es un estado: se marca en la fecha.
 */
export const tareaVencida = (
    tarea: Pick<Tarea, "estado" | "fecha" | "fechaFin">,
    hoy: string,
): boolean => {
    if (!esAbierta(tarea)) return false;
    const limite = (tarea.fechaFin || tarea.fecha || "").slice(0, 10);
    return limite !== "" && limite < hoy;
};

/** La prioridad normal es la de por defecto: en listas y widgets no se pinta, solo en la ficha. */
export const prioridadVisible = (prioridad: PrioridadTarea, enLista: boolean): boolean =>
    !(enLista && prioridad === "NORMAL");

/** Tono de la píldora de estado; la cancelada es la neutra pero solo con contorno. */
export const tonoEstadoTarea = (estado: EstadoTarea): { tono: TonoEstado; contorno: boolean } => {
    switch (estado) {
        case "EN_CURSO": return { tono: "parcial", contorno: false };
        case "HECHA": return { tono: "completado", contorno: false };
        case "CANCELADA": return { tono: "borrador", contorno: true };
        default: return { tono: "borrador", contorno: false };
    }
};

/** Del estado de un pendiente (minúsculas) al de la tarea. */
export const estadoTareaDePendiente = (estado: string): EstadoTarea =>
    estado === "en_curso" ? "EN_CURSO" : estado === "hecha" ? "HECHA" : "PENDIENTE";

/** De la prioridad de un pendiente (minúsculas) a la de la tarea. */
export const prioridadTareaDePendiente = (prioridad: string): PrioridadTarea =>
    prioridad === "alta" ? "ALTA" : prioridad === "baja" ? "BAJA" : "NORMAL";
