import { Criteria, Entidad, Modelo, RespuestaLista } from "@olula/lib/diseño.ts";

/**
 * Centro de trabajo (/empresa/centro_trabajo).
 *
 * La API acepta la dirección como objeto anidado; en el dominio se aplana en campos de primer
 * nivel para editarla con `uiProps`. Solo se conservan los campos que el servidor guarda
 * (nombre de vía, ciudad, código postal, provincia y país).
 * `calendarioId` vacío = sin calendario propio; `calendarioEfectivoId` es el del centro o,
 * si no tiene, el de su empresa (vacío si ninguno). La lista no trae el efectivo.
 */
export interface CentroTrabajo extends Entidad {
    id: string;
    descripcion: string;
    empresaId: string;
    empresaNombre: string;
    calendarioId: string;
    calendarioDescripcion: string;
    calendarioEfectivoId: string;

    // Dirección (aplanada)
    nombreVia: string;
    codPostal: string;
    ciudad: string;
    provinciaId: string;
    provincia: string;
    paisId: string;
}

export interface NuevoCentroTrabajo extends Modelo {
    descripcion: string;
    empresaId: string;
    calendarioId: string;

    nombreVia: string;
    codPostal: string;
    ciudad: string;
    provinciaId: string;
    provincia: string;
    paisId: string;
}

/**
 * Cambios admitidos (la empresa no se cambia). La dirección se envía completa si se
 * indica algún campo suyo.
 */
export type CambiosCentroTrabajo = Partial<Pick<CentroTrabajo,
    "descripcion" | "calendarioId" | "nombreVia" | "codPostal" | "ciudad" | "provinciaId" | "provincia" | "paisId"
>>;

export type GetCentroTrabajo = (id: string) => Promise<CentroTrabajo>;

export type GetCentrosTrabajo = (criteria: Criteria) => RespuestaLista<CentroTrabajo>;

export type PostCentroTrabajo = (nuevo: NuevoCentroTrabajo) => Promise<string>;

export type PatchCentroTrabajo = (id: string, cambios: CambiosCentroTrabajo) => Promise<void>;

export type DeleteCentroTrabajo = (id: string) => Promise<void>;
