/** Cómo está guardado el origen: unidades sueltas, una caja cerrada (se lleva entera) o un palé
 * que se abre en cajas de su caja de proveedor (que se etiquetan al cogerlas). */
export type FormaOrigen = "SUELTO" | "CAJA" | "PALET";

export interface OrigenReposicion {
    ubicacionId: string;
    ubicacion: string;
    cantidad: number;
    forma: FormaOrigen;
    cajaId: string | null;
    lpn: string | null;
    loteId: string | null;
}

export interface NecesidadReposicion {
    pickingFijoId: string;
    articuloId: string;
    descripcion: string;
    ubicacionId: string;
    ubicacion: string;
    minimo: number;
    maximo: number;
    unidadReposicion: number;
    fisico: number;
    entrante: number;
    saliente: number;
    disponible: number;
    cantidad: number;
    falta: number;
    origenes: OrigenReposicion[];
}

export interface Reposicion {
    ordenId: string | null;
    necesidades: NecesidadReposicion[];
}

/** `pickingFijoIds`: solo esas necesidades (por defecto, todas las del almacén). */
export type GenerarReposicion = (
    almacenId: string, simular: boolean, pickingFijoIds?: string[]
) => Promise<Reposicion>;
