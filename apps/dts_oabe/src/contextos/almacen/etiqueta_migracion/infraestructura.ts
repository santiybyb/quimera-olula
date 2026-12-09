import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { ImpresionEtiquetaMigracion, OpcionesEtiquetaMigracion } from "./diseño.ts";
import { queryEtiquetaMigracion } from "./dominio.ts";

const baseUrl = "/almacen/etiqueta_migracion";

export const urlEtiquetaMigracion = (opciones: OpcionesEtiquetaMigracion): string =>
    `${baseUrl}?${queryEtiquetaMigracion(opciones)}`;

/** Vista previa en PDF de 100 × 150 mm, una página por copia y sin caja (regla `almacen.lote`). */
export const getEtiquetaMigracion = async (opciones: OpcionesEtiquetaMigracion): Promise<Blob> =>
    RestAPI.blob(urlEtiquetaMigracion(opciones), "Error al generar la etiqueta de migración");

/**
 * Manda las etiquetas a una impresora de etiquetas de red (plugin impresion), en ZPL, y devuelve
 * los LPN de las cajas reservadas, uno por copia.
 */
export const postImprimirEtiquetaMigracion = async (impresion: ImpresionEtiquetaMigracion): Promise<string[]> => {
    const respuesta = await RestAPI.post(
        `${baseUrl}/imprimir`,
        {
            impresora: impresion.impresora,
            articulo_id: impresion.articuloId,
            cantidad: impresion.cantidad,
            lote: impresion.lote,
            caducidad: impresion.caducidad,
            copias: impresion.copias,
        },
        "Error al imprimir la etiqueta de migración",
    ) as unknown as { cajas: string[] };
    return respuesta.cajas;
};
