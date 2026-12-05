import { ProcesarContexto } from "@olula/lib/diseño.ts";
import { ejecutarListaProcesos, MetaModelo } from "@olula/lib/dominio.ts";
import { AccionTarea, Tarea } from "../diseño.js";
import { esAbierta, fechaIso, validarFechaFinTarea, validarHoraFinTarea, validarPeriodoTarea } from "../dominio.js";
import { getTarea, patchAccionTarea, patchTarea } from "../infraestructura.js";
import { ContextoDetalleTarea, EstadoDetalleTarea } from "./diseño.js";

type ProcesarDetalle = ProcesarContexto<EstadoDetalleTarea, ContextoDetalleTarea>;

const pipeTarea = ejecutarListaProcesos<EstadoDetalleTarea, ContextoDetalleTarea>;

/**
 * Metadatos del formulario. Solo se edita una tarea abierta (pendiente o en curso); estado,
 * responsable y vínculo se cambian por sus operaciones, no por el formulario.
 */
export const metaTarea: MetaModelo<Tarea> = {
    campos: {
        titulo: { requerido: true, minimo: 3 },
        descripcion: { requerido: false },
        prioridad: { requerido: true },
        fecha: { requerido: false, tipo: "fecha" },
        fechaFin: { requerido: false, tipo: "fecha", validacion: validarFechaFinTarea },
        horaInicio: { requerido: false, tipo: "hora" },
        horaFin: { requerido: false, tipo: "hora", validacion: validarHoraFinTarea },
    },
    validacion: validarPeriodoTarea,
    editable: (tarea: Tarea) => esAbierta(tarea),
};

export const tareaInicial = (): Tarea => ({
    id: '',
    titulo: '',
    descripcion: '',
    estado: 'PENDIENTE',
    prioridad: 'NORMAL',
    responsableTipo: 'USUARIO',
    responsableId: '',
    responsableNombre: '',
    fecha: '',
    fechaFin: '',
    horaInicio: '',
    horaFin: '',
    vinculoRecurso: '',
    vinculoId: '',
    vinculoDescripcion: '',
    creadaPor: '',
    creadaEn: '',
    iniciadaPor: '',
    iniciadaEn: '',
    hechaPor: '',
    hechaEn: '',
});

export const contextoDetalleTareaInicial: ContextoDetalleTarea = {
    estado: 'INICIAL',
    tarea: tareaInicial(),
};

/**
 * Refresca la tarea desde la API y avisa al maestro con "tarea_cambiada" para sincronizar su lista.
 */
export const refrescarTarea: ProcesarDetalle = async (contexto) => {
    const tarea = await getTarea(contexto.tarea.id);
    return [
        { ...contexto, tarea },
        [["tarea_cambiada", tarea]],
    ];
};

/** Auto-guardado del formulario: solo llama a la API si ha cambiado algún campo editable. */
export const guardarTarea = async (
    contexto: ContextoDetalleTarea,
    tarea: Tarea
): Promise<void> => {
    const actual = contexto.tarea;
    // El formulario deja los campos vacíos como null: se comparan como "".
    const n = (valor: string | null | undefined) => valor ?? "";
    if (tarea.titulo !== actual.titulo ||
        n(tarea.descripcion) !== actual.descripcion ||
        tarea.prioridad !== actual.prioridad ||
        fechaIso(tarea.fecha) !== actual.fecha ||
        fechaIso(tarea.fechaFin) !== actual.fechaFin ||
        n(tarea.horaInicio) !== actual.horaInicio ||
        n(tarea.horaFin) !== actual.horaFin) {
        await patchTarea(tarea.id, {
            titulo: tarea.titulo,
            descripcion: n(tarea.descripcion),
            prioridad: tarea.prioridad,
            fecha: fechaIso(tarea.fecha),
            fechaFin: fechaIso(tarea.fechaFin),
            horaInicio: n(tarea.horaInicio),
            horaFin: n(tarea.horaFin),
        });
    }
};

/** Empezar, completar, cancelar, reabrir o reclamar: llama a la API y refresca. */
export const accionarTarea = (accion: AccionTarea): ProcesarDetalle =>
    async (contexto) => {
        await patchAccionTarea(contexto.tarea.id, accion);
        return pipeTarea(contexto, [refrescarTarea]);
    };

export const cargarTarea: (_: string) => ProcesarDetalle =
    (idTarea) => async (contexto) => {
        const tarea = await getTarea(idTarea);
        return pipeTarea(contexto, [
            async (ctx) => ({ ...ctx, tarea }),
            'ABIERTO',
        ]);
    };

export const cargarContexto: ProcesarDetalle = async (contexto, payload) => {
    const idTarea = payload as string;
    if (idTarea) {
        return cargarTarea(idTarea)(contexto);
    }
    return { ...contexto, estado: 'INICIAL', tarea: tareaInicial() };
};
