import { Modelo } from "@olula/lib/diseño.ts";

/** Formulario de la etiqueta provisional GS1-128 para la migración a SGA. */
export interface FormEtiquetaMigracion extends Modelo {
    articuloId: string;
    descripcion: string;
    lote: string;
    /** AAAA-MM-DD o "". */
    caducidad: string;
    cantidad: number | null;
    copias: number | null;
}

/** Lo que se envía al servidor (`GET /almacen/etiqueta_migracion`). */
export interface OpcionesEtiquetaMigracion {
    articuloId: string;
    cantidad: number;
    lote: string | null;
    caducidad: string | null;
    copias: number;
}
