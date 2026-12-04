import { AccionDefinida } from "@olula/componentes/moleculas/acciones.ts";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { tAlmacen } from "../../../i18n/index.ts";
import { OrdenAlmacen } from "../../diseño.ts";
import { entradaAlbaranable, ordenAlbaranable, ordenPermiteEnvio } from "../../dominio.ts";
import { definicionDeLinea } from "../../pasos/catalogo.ts";
import { faltanCajas } from "./accion_principal.ts";

export type EntornoAccionesOrden = {
    sga: boolean;
    agencias: boolean;
    /** Plugin `impresion`: etiquetas a impresora de red. */
    impresora: boolean;
    modoVoz: boolean;
    emitir: EmitirEvento;
    imprimirEtiquetas: () => void;
    crearCajas: () => void;
    cambiarVoz: () => void;
    irAlMapa: () => void;
};

const terminada = (o: OrdenAlmacen) => o.estado === "TERMINADA";
const albaranada = (o: OrdenAlmacen) =>
    (o.tipo === "SALIDA" || o.tipo === "ENTRADA") && terminada(o) && o.albaranes.length > 0;

/** Cajas que la orden espera y aún no existen: palés de la entrada o cajas etiqueta de un traspaso. */
export const necesitaCajas = (o: OrdenAlmacen): boolean =>
    !terminada(o) && (faltanCajas(o) || (
        o.tipo === "TRASPASO" && !o.tieneCajas
        && o.lineas.some((l) => definicionDeLinea(l, o, "PICK")?.destino === "CAJA_ETIQUETA")));

/**
 * Las acciones de la cabecera de una orden, solo las que tienen sentido en su estado, de más a
 * menos relevante (la primera habilitada se destaca; el resto va al menú «⋯»; el usuario puede
 * elegir cuáles destacar). El flujo de lectura lo lleva la acción principal grande del detalle.
 */
export const accionesDeOrden = (o: OrdenAlmacen, e: EntornoAccionesOrden): AccionDefinida[] => {
    const t = tAlmacen;
    const acciones: (AccionDefinida | false)[] = [
        ((o.tipo === "SALIDA" && o.estado === "PREPARADA") || entradaAlbaranable(o)) && {
            id: "albaranar", texto: t("orden.albaranar"),
            deshabilitado: !ordenAlbaranable(o), onClick: () => e.emitir("albaranado_solicitado"),
        },
        o.tipo === "ENTRADA" && terminada(o) && {
            id: "colocar", texto: t("orden.colocar"), onClick: () => e.emitir("colocacion_solicitada"),
        },
        e.sga && necesitaCajas(o) && { id: "crear_cajas", texto: t("orden.crearCajas"), onClick: e.crearCajas },
        !!o.tieneCajas && {
            id: "imprimir_etiquetas", icono: "imprimir", texto: t("orden.imprimirEtiquetas"),
            onClick: e.imprimirEtiquetas,
        },
        !!o.tieneCajas && e.impresora && {
            id: "etiquetas_impresora", icono: "imprimir", texto: t("orden.etiquetasAImpresora"),
            onClick: () => { e.emitir("impresion_etiquetas_solicitada"); },
        },
        ordenPermiteEnvio(o, e.agencias) && {
            id: "generar_envio", texto: t("orden.generarEnvio"), onClick: () => e.emitir("envio_solicitado"),
        },
        !terminada(o) && {
            id: "recorrido", texto: t("orden.recorrido"), onClick: () => e.emitir("recorrido_solicitado"),
        },
        e.sga && { id: "ver_mapa", texto: t("orden.verEnElMapa"), onClick: e.irAlMapa },
        e.sga && !terminada(o) && {
            id: "voz", texto: e.modoVoz ? t("orden.vozOn") : t("orden.vozOff"), onClick: e.cambiarVoz,
        },
        !terminada(o) && o.estado !== "PREPARADA" && {
            id: "terminar", texto: t("orden.terminar"), onClick: () => e.emitir("terminado_solicitado"),
        },
        !albaranada(o) && {
            id: "borrar", icono: "eliminar", texto: t("orden.borrar"), advertencia: true,
            onClick: () => e.emitir("borrado_solicitado"),
        },
    ];
    return acciones.filter((a): a is AccionDefinida => Boolean(a));
};
