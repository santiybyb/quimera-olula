import { EtiquetaEstado } from "#/comun/componentes/etiqueta_estado/EtiquetaEstado.tsx";
import { MetaTabla } from "@olula/componentes/index.js";
import { formatearCantidad } from "../orden/dominio.ts";
import { AccionesTarea } from "./acciones/AccionesTarea.tsx";
import "./acciones/AccionesTarea.css";
import { TareaProduccion } from "./diseño.ts";
import { duracion, etiquetaEstadoTarea, fechaHora, textoInicialFinal, textoTrabajador } from "./dominio.ts";
import { tProduccion } from "#/produccion/i18n/index.ts";

/**
 * Columnas de una rejilla de tareas con sus acciones. Los id son los campos de la API (con
 * ellos se ordena). Con `conOrden`, también la orden y el artículo del lote. Si es inicial o
 * final se indica bajo la descripción (la rejilla va en el panel de detalle y ha de ser estrecha); las acciones van tras el estado
 * para que se vean sin desplazar la rejilla.
 */
export const columnasTareas = ({
    conOrden = false,
    trasAccion,
}: {
    conOrden?: boolean;
    trasAccion: () => Promise<void> | void;
}): MetaTabla<TareaProduccion> => [
    { id: "id", get cabecera() { return tProduccion("tarea.codigo"); }, estilo: "secundario", prioridad: "alta" },
    ...(conOrden
        ? [
            { id: "orden_id", get cabecera() { return tProduccion("tarea.orden"); }, render: (t: TareaProduccion) => t.ordenId },
            {
                id: "articulo_id",
                get cabecera() { return tProduccion("tarea.articuloLote"); },
                render: (t: TareaProduccion) => (
                    <span title={t.articulo}>{[t.articuloId, t.loteId].filter(Boolean).join(" · ")}</span>
                ),
            },
        ]
        : []),
    {
        id: "descripcion",
        get cabecera() { return tProduccion("tarea.descripcion"); },
        estilo: "destacado",
        prioridad: "alta",
        render: (t) => (
            <span className="descripcion-tarea">
                {t.descripcion || t.codigo}
                {textoInicialFinal(t) && <small className="inicial-final">{textoInicialFinal(t)}</small>}
            </span>
        ),
    },
    {
        id: "estado",
        get cabecera() { return tProduccion("tarea.estado"); },
        prioridad: "alta",
        render: (t) => <EtiquetaEstado {...etiquetaEstadoTarea(t.estado)} />,
    },
    {
        id: "acciones",
        get cabecera() { return tProduccion("tarea.acciones"); },
        render: (t) => <AccionesTarea tarea={t} trasAccion={trasAccion} />,
    },
    { id: "realizada_por", get cabecera() { return tProduccion("tarea.realizadaPor"); }, render: textoTrabajador },
    { id: "dia_inicio", get cabecera() { return tProduccion("tarea.inicio"); }, render: (t) => fechaHora(t.diaInicio, t.tiempoInicio) },
    { id: "dia_fin", get cabecera() { return tProduccion("tarea.fin"); }, render: (t) => fechaHora(t.diaFin, t.tiempoFin) },
    {
        id: "tiempo_invertido",
        get cabecera() { return tProduccion("tarea.tiempoInvertido"); },
        render: (t) => (
            <span title={t.diaFin && t.intervalo !== null ? tProduccion("tarea.duracionN", { duracion: duracion(t.intervalo) }) : undefined}>
                {formatearCantidad(t.tiempoInvertido)}
            </span>
        ),
    },
];
