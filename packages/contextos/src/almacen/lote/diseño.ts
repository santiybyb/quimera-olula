import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

/** Estado del lote de producción (`lotes.estado`): `PTE` si le queda algo por recibir. */
export type EstadoLote = "PTE" | "TERMINADO";

/**
 * Ficha de producción del lote (columnas de produccion4 en `lotes`). Solo llega con el plugin
 * `produccion` activo. Las cantidades las mantienen las colas de almacén y «Revisar lote».
 */
export interface ProduccionLote {
    estado: string;
    cantidadProgramada: number;
    cantidadLote: number;
    cantidadTotal: number;
    cantidadUsada: number;
    cantidadReservada: number;
    cantidadPorRecibir: number;
    cantidadDisponible: number;
    /** Orden de producción que lo fabrica; vacía si no es un lote producido. */
    ordenId: string;
    /** "AAAA-MM-DD" o vacía. */
    fechaFabricacion: string;
    clienteId: string;
    cliente: string;
}

/** Lote (`lotes`). Fechas "AAAA-MM-DD" o vacías. */
export interface Lote extends Entidad {
    id: string;
    /** Referencia del artículo. */
    sku: string;
    articulo: string;
    caducidad: string;
    /** `enalmacen`: lo que tiene en todos los almacenes (movimientos hechos). */
    enAlmacen: number;
    /** `null` sin el plugin `produccion`. */
    produccion: ProduccionLote | null;
    /**
     * Almacén (finca) y fecha en que el lote estará disponible. Solo los da el backend con el
     * plugin de trazabilidad de lascunas, y solo la app lascunas los muestra; en el resto, vacíos.
     */
    almacenId: string;
    fechaDisponible: string;
}

/** Alta de un lote: el código lo pone el usuario. Fechas "AAAA-MM-DD" o vacías. */
export interface NuevoLote extends Modelo {
    id: string;
    /** Referencia del artículo. */
    sku: string;
    /** Del artículo elegido: solo se dan de alta lotes de artículos por lotes (`null`: sin elegir). */
    porLotes: boolean | null;
    caducidad: string;
    almacenId: string;
    fechaDisponible: string;
}

/** Lo que se cambia de un lote. El código y el artículo no: si están mal, se borra y se crea otro. */
export type CambiosLote = Partial<Pick<Lote, "caducidad" | "almacenId" | "fechaDisponible">>;

export type GetLote = (id: string) => Promise<Lote>;
export type GetLotes = (criteria: Criteria) => RespuestaLista<Lote>;
export type PostLote = (nuevo: NuevoLote) => Promise<string>;
export type PatchLote = (id: string, cambios: CambiosLote) => Promise<void>;
/** Solo se borra un lote sin movimientos de stock: si los tiene, el servidor responde 409. */
export type DeleteLote = (id: string) => Promise<void>;
/** «Revisar lote»: recalcula sus cantidades con sus movimientos; devuelve cuántos lotes ha revisado. */
export type RevisarLote = (id: string) => Promise<number>;
export type RevisarLotes = () => Promise<number>;

/**
 * Formato de la etiqueta de lote (`eti_lote` de Eneboo): «3x9» = 90 × 30 mm (el de siempre) y
 * «2,5x6» = 60 × 25 mm.
 */
export type FormatoEtiquetaLote = "3x9" | "2,5x6";

/** Lo que se pide al imprimir etiquetas: copias (1–500), formato y cantidad (`null`: la decide el servidor). */
export interface OpcionesEtiquetaLote {
    copias: number;
    formato: FormatoEtiquetaLote;
    cantidad: number | null;
}

/** Formulario del modal de etiquetas (como se teclea). */
export interface FormEtiquetaLote {
    copias: string;
    formato: FormatoEtiquetaLote;
    cantidad: string;
}
