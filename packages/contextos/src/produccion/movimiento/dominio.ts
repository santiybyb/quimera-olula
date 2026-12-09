import { EstadoEtiqueta } from "#/comun/diseño.ts";
import { MovimientoProduccion } from "./diseño.ts";
import { tProduccion } from "#/produccion/i18n/index.ts";

/** Píldora del estado del movimiento: PTE (previsto) o HECHO. */
export const etiquetaEstadoMovimiento = (estado: string | null | undefined): EstadoEtiqueta =>
    estado === "HECHO"
        ? { texto: tProduccion("movimiento.hecho"), tono: "completado" }
        : estado === "PTE"
            ? { texto: tProduccion("movimiento.pendiente"), tono: "pendiente" }
            : { texto: estado || "—", tono: "borrador" };

/** "Entrada" o "Consumo". */
export const textoTipoMovimiento = (tipo: string): string =>
    tipo === "entrada" ? tProduccion("movimiento.entrada") : tipo === "consumo" ? tProduccion("movimiento.consumo") : tipo;

/** Primero la entrada del producto y después los consumos, cada grupo en el orden en que llegan. */
export const ordenarMovimientos = (movimientos: MovimientoProduccion[]): MovimientoProduccion[] => [
    ...movimientos.filter((m) => m.tipo === "entrada"),
    ...movimientos.filter((m) => m.tipo !== "entrada"),
];

/**
 * La tarea del movimiento: la que lo hizo (HECHO) o, si aún está pendiente, la tarea de la orden
 * en la que se consumirá (por su tarea del tipo de proceso). Un consumo sin tarea se hace al
 * terminar la tarea final; la entrada, al terminar el proceso.
 */
export const textoTareaMovimiento = (
    m: Pick<MovimientoProduccion, "tipo" | "tareaId" | "tareaProcesoId">,
    tareas: { id: string; tareaProcesoId: string; descripcion: string }[],
): string => {
    if (m.tareaId) return m.tareaId;
    if (m.tipo === "entrada") return tProduccion("movimiento.alTerminarProceso");
    if (!m.tareaProcesoId) return tProduccion("movimiento.enTareaFinal");
    const tarea = tareas.find((t) => t.tareaProcesoId === m.tareaProcesoId);
    if (!tarea) return "";
    return tarea.descripcion
        ? tProduccion("movimiento.enTareaDesc", { tarea: tarea.id, descripcion: tarea.descripcion })
        : tProduccion("movimiento.enTarea", { tarea: tarea.id });
};
