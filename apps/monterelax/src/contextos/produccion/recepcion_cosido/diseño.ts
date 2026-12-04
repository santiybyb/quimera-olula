import { Criteria, Entidad } from "@olula/lib/diseño.ts";

/**
 * Fila de la recepción de cosido: una unidad de producto y su cosedor.
 * Una unidad cosida por dos cosedores sale en dos filas, así que el `id` de la
 * fila es unidad + cosedor y el de la unidad va en `unidadId`.
 */
export interface TareaCosido extends Entidad {
    id: string;
    unidadId: string;
    modelo: string;
    configuracion: string | null;
    telaId: string;
    cosedorId: string;
    cosedor: string;
    /** Proveedor asociado al cosedor; null si el cosedor no tiene (p. ej. los de fábrica). */
    proveedorId: string | null;
    proveedor: string | null;
    /** Tarifa de cosido del proveedor para el módulo de la unidad; null si no hay (no se puede albaranar). */
    precioCosido: number | null;
    /** Fecha de salida real del pedido de cliente, ISO "YYYY-MM-DD" o null. */
    fechaSalida: string | null;
    cosido: boolean;
    /** Fecha ISO "YYYY-MM-DD" o null si aún no está cosida/recibida. */
    fechaCosido: string | null;
    albaranado: boolean;
    /** Código del albarán de cosido asociado a la unidad, o null. */
    codigoAlbaran: string | null;
    estado: EstadoTareaCosido;
}

export type EstadoTareaCosido = "pendiente" | "recibida";

/** Albarán de cosido que se generaría: uno por cosedor y su proveedor. */
export interface AlbaranCosidoPrevisto {
    cosedorId: string;
    cosedor: string;
    proveedorId: string | null;
    proveedor: string | null;
    /** Ids de las unidades de producto, sin repetir. */
    unidades: string[];
    /** Suma de las tarifas de las unidades que tienen. */
    importe: number;
    /** Unidades sin tarifa de cosido, por modelo y configuración. Solo con proveedor. */
    sinTarifa: ModeloSinTarifa[];
}

export interface ModeloSinTarifa {
    modelo: string;
    configuracion: string | null;
    unidades: string[];
}

/** Albarán de cosido ya creado en el servidor. */
export interface AlbaranCosidoGenerado {
    id: string;
    codigo: string;
    proveedorId: string;
    cosedorId: string;
    unidades: string[];
}

export interface Cosedor {
    id: string;
    nombre: string;
}

export type GetTareasCosido = (
    criteria: Criteria
) => Promise<{ datos: TareaCosido[]; total: number }>;
export type GetCosedores = (texto: string, id?: string) => Promise<Cosedor[]>;
export type PatchRecibirCosido = (id: string) => Promise<void>;
export type PostGenerarAlbaranesCosido = (
    albaranes: AlbaranCosidoPrevisto[]
) => Promise<AlbaranCosidoGenerado[]>;
