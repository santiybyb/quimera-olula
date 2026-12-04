import { CampoInforme, PestañaInforme } from "#/comun/informe_documentos/diseño.ts";
import { OPCIONES_INTERVALO } from "#/comun/informe_documentos/dominio.ts";
import { ControlCentro, ControlCliente, ControlLote, ControlOrden, ControlPedido, ControlTipoCentro } from "./controles.tsx";
import { ajustarInformeTareas } from "./dominio.ts";
import { URL_INFORME_TAREAS } from "./infraestructura.ts";
import { ResultadoInformeTareas } from "./resultado/ResultadoInformeTareas.tsx";
import { tProduccion } from "../i18n/index.ts";

/**
 * Criterios de `pr_i_tareas` de Eneboo, en filas como su formulario. Los nombres y los valores
 * de las opciones son los de la API (los que guarda Eneboo).
 */

type T = typeof tProduccion;
type ClaveOpcion = Parameters<T>[0] & `informe_tareas.opciones.${string}`;

const opciones = (t: T, valores: [string, ClaveOpcion][]) =>
    valores.map(([valor, clave]) => ({ valor, descripcion: t(clave) }));

export const formatos = (t: T) => opciones(t, [
    ["Sin agrupar", "informe_tareas.opciones.sinAgrupar"],
    ["Centros de coste", "informe_tareas.opciones.centrosCoste"],
]);
export const estados = (t: T) => opciones(t, [
    ["Todos", "informe_tareas.opciones.todos"],
    ["OFF", "informe_tareas.opciones.off"],
    ["PTE", "informe_tareas.opciones.pendiente"],
    ["EN CURSO", "informe_tareas.opciones.enCurso"],
    ["EN PAUSA", "informe_tareas.opciones.enPausa"],
    ["TERMINADA", "informe_tareas.opciones.terminada"],
]);
const ordenes1 = (t: T) => opciones(t, [
    ["No ordenar", "informe_tareas.opciones.noOrdenar"],
    ["Cliente", "informe_tareas.opciones.cliente"],
    ["Pedido", "informe_tareas.opciones.pedido"],
    ["Orden", "informe_tareas.opciones.orden"],
    ["Lote", "informe_tareas.opciones.lote"],
]);
const ordenes2 = (t: T) => opciones(t, [
    ["No ordenar", "informe_tareas.opciones.noOrdenar"],
    ["Estado", "informe_tareas.opciones.estado"],
]);
const ordenes3 = (t: T) => opciones(t, [
    ["No ordenar", "informe_tareas.opciones.noOrdenar"],
    ["Fecha prevista", "informe_tareas.opciones.fechaPrevista"],
]);
const sentidos = (t: T) => opciones(t, [
    ["Ascendente", "informe_tareas.opciones.ascendente"],
    ["Descendente", "informe_tareas.opciones.descendente"],
]);

const combo = (id: string, label: string, valores: CampoInforme["opciones"]): CampoInforme => ({
    id,
    label,
    tipo: "opciones",
    opciones: valores,
});

const fecha = (id: string, label: string): CampoInforme => ({ id, label, tipo: "fecha" });

const propio = (id: string, label: string, Control: CampoInforme["Control"]): CampoInforme => ({
    id,
    label,
    tipo: "propio",
    Control,
});

/** La pestaña con las etiquetas en el idioma de `t` (se pide al pintar). */
export const informeTareas = (t: T): PestañaInforme => ({
    clave: "tareas_produccion",
    titulo: t("informe_tareas.pestana"),
    url: URL_INFORME_TAREAS,
    regla: "produccion.informe_tareas",
    filas: [
        [combo("formato", t("informe_tareas.campos.formato"), formatos(t))],
        [
            combo("intervalo_prevista", t("informe_tareas.campos.inicioPrevisto"), OPCIONES_INTERVALO),
            fecha("fecha_prevista_desde", t("informe_tareas.campos.desde")),
            fecha("fecha_prevista_hasta", t("informe_tareas.campos.hasta")),
        ],
        [
            combo("intervalo_realizacion", t("informe_tareas.campos.realizacion"), OPCIONES_INTERVALO),
            fecha("fecha_realizacion_desde", t("informe_tareas.campos.desde")),
            fecha("fecha_realizacion_hasta", t("informe_tareas.campos.hasta")),
        ],
        [
            combo("estado", t("informe_tareas.campos.estado"), estados(t)),
            { id: "solo_sin_terminar", label: t("informe_tareas.campos.soloSinTerminar"), tipo: "casilla" },
        ],
        [propio("orden_id", t("informe_tareas.campos.orden"), ControlOrden), propio("lote_id", t("informe_tareas.campos.lote"), ControlLote)],
        [propio("cliente_id", t("informe_tareas.campos.cliente"), ControlCliente), propio("pedido_id", t("informe_tareas.campos.pedido"), ControlPedido)],
        [propio("tipo_centro_id", t("informe_tareas.campos.tipoCentro"), ControlTipoCentro), propio("centro_id", t("informe_tareas.campos.centroCoste"), ControlCentro)],
        [combo("orden1", t("informe_tareas.campos.ordenarPor1"), ordenes1(t)), combo("tipo_orden1", t("informe_tareas.campos.sentido"), sentidos(t))],
        [combo("orden2", t("informe_tareas.campos.ordenarPor2"), ordenes2(t)), combo("tipo_orden2", t("informe_tareas.campos.sentido"), sentidos(t))],
        [combo("orden3", t("informe_tareas.campos.ordenarPor3"), ordenes3(t)), combo("tipo_orden3", t("informe_tareas.campos.sentido"), sentidos(t))],
    ],
    inicial: {
        formato: "Sin agrupar",
        intervalo_prevista: "",
        intervalo_realizacion: "",
        estado: "Todos",
        solo_sin_terminar: false,
        orden1: "No ordenar",
        tipo_orden1: "Ascendente",
        orden2: "No ordenar",
        tipo_orden2: "Ascendente",
        orden3: "No ordenar",
        tipo_orden3: "Ascendente",
    },
    ajustar: (ficha, campo) => ajustarInformeTareas(ficha, campo),
    Resultado: ResultadoInformeTareas,
});

/** La pestaña en el idioma activo al cargar (para los tests y usos fuera de React). */
export const INFORME_TAREAS: PestañaInforme = informeTareas(tProduccion);
