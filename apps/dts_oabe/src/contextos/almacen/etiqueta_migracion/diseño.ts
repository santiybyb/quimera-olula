import { Modelo } from "@olula/lib/diseño.ts";

/** Formulario de la etiqueta provisional GS1-128 para la migración a SGA. */
export interface FormEtiquetaMigracion extends Modelo {
    /** Al vaciar un campo de texto, el formulario lo deja en `null`. */
    articuloId: string | null;
    descripcion: string;
    lote: string | null;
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

/** Lo que se envía para imprimir en una impresora de etiquetas de red (`POST /almacen/etiqueta_migracion/imprimir`). */
export interface ImpresionEtiquetaMigracion extends OpcionesEtiquetaMigracion {
    impresora: string;
}
