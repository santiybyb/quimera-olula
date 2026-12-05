import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { OpcionesEtiquetaMigracion } from "./diseño.ts";
import { queryEtiquetaMigracion } from "./dominio.ts";

const baseUrl = "/almacen/etiqueta_migracion";

export const urlEtiquetaMigracion = (opciones: OpcionesEtiquetaMigracion): string =>
    `${baseUrl}?${queryEtiquetaMigracion(opciones)}`;

/** PDF de 100 × 150 mm, una página por copia (regla `almacen.lote`). */
export const getEtiquetaMigracion = async (opciones: OpcionesEtiquetaMigracion): Promise<Blob> =>
    RestAPI.blob(urlEtiquetaMigracion(opciones), "Error al generar la etiqueta de migración");
