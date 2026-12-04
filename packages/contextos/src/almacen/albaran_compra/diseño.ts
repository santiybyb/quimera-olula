/** Movimiento de lote que se añade a una línea de albarán de compra. */
export interface NuevoMovimientoLoteCompra {
    loteId: string;
    cantidad: number;
    /** Solo si el lote es nuevo (se da de alta con el movimiento). "AAAA-MM-DD" o vacía. */
    caducidad: string;
    /** Solo si el lote es nuevo y la app los tiene (lascunas). "AAAA-MM-DD" o vacía. */
    fechaDisponible: string;
}

export type PostCrearMovimientoLoteCompra = (
    albaranId: string,
    lineaId: string,
    movimiento: NuevoMovimientoLoteCompra
) => Promise<void>;

export type PostBorrarMovimientoLoteCompra = (
    albaranId: string,
    lineaId: string,
    movimientoId: string
) => Promise<void>;
