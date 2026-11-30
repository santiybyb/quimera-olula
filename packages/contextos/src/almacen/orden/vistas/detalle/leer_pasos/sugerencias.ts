import { parametrosAbc } from "#/almacen/comun/preferencias.ts";
import { getPropuesta } from "#/almacen/slotting/infraestructura.ts";
import { plugin } from "@olula/lib/dominio.ts";
import { useEffect, useState } from "react";
import { tAlmacen } from "../../../../i18n/index.ts";
import { DimensionLectura, FaseLectura } from "../../../pasos/diseño.ts";
import { LineaOrdenAlmacen, OrdenAlmacen } from "../../../diseño.ts";

/** Cuántas ubicaciones se sugieren (la primera, destacada). */
export const SUGERENCIAS = 3;

/**
 * En la colocación de una entrada, al esperar el destino de una línea sin destino previsto, se
 * sugiere dónde dejarla: la propuesta de ubicación del slotting (huecos de reserva vacíos que
 * admiten la clase del artículo, según su rotación). Es solo una sugerencia: se lee la ubicación
 * que sea.
 */
export const debeSugerir = (
    orden: OrdenAlmacen,
    fase: FaseLectura,
    linea: LineaOrdenAlmacen | null,
    dimension: DimensionLectura | null,
): linea is LineaOrdenAlmacen =>
    !!orden.esColocacion && fase === "DROP" && dimension === "destino"
    && !!linea && !linea.idUbicacionDestino && !linea.idCajaDestino;

/** «Lleva el palé a APQ-A-01-1-1 (o APQ-A-02-1-1, APQ-A-03-1-1)»; vacío sin sugerencias. */
export const textoSugerencia = (ubicaciones: string[]): string => {
    const [primera, ...otras] = ubicaciones;
    if (!primera) return "";
    return otras.length
        ? tAlmacen("orden.llevaloAUbicacionOOtras", { ubicacion: primera, otras: otras.join(", ") })
        : tAlmacen("orden.llevaloAUbicacion", { ubicacion: primera });
};

/**
 * Las ubicaciones sugeridas para la línea, con la rotación elegida en el slotting o el mapa.
 * `null` mientras se calculan o si no toca sugerir. Se recalculan cada vez que la orden cambia
 * (tras dejar un palé, su hueco ya está ocupado y no se vuelve a proponer).
 */
export const useSugerenciasColocacion = (
    orden: OrdenAlmacen,
    fase: FaseLectura,
    linea: LineaOrdenAlmacen | null,
    dimension: DimensionLectura | null,
): string[] | null => {
    const [sugeridas, setSugeridas] = useState<string[] | null>(null);
    const toca = plugin("sga") === "activo" && debeSugerir(orden, fase, linea, dimension);
    const sku = linea?.sku ?? "";

    useEffect(() => {
        setSugeridas(null);
        if (!toca) return;
        let vigente = true;
        const { origen, dias } = parametrosAbc.obtener();
        getPropuesta(orden.almacenId, sku, SUGERENCIAS, origen, Number(dias) || undefined)
            .then((p) => { if (vigente) setSugeridas(p.ubicaciones.map((u) => u.ubicacion)); })
            .catch(() => { if (vigente) setSugeridas([]); });
        return () => { vigente = false; };
    }, [toca, sku, orden]);

    return sugeridas;
};
