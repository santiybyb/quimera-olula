import type { FuncionZona } from "#/almacen/zona/diseño.ts";
import { ClausulaFiltro, Filtro } from "@olula/lib/diseño.ts";

export const PALET_ID = "6";

/** Campo de texto vacío. `useModelo` deja en `null` el campo que se borra, aunque su tipo sea `string`. */
export const sinTexto = (s: string | null | undefined): boolean => !s || s.trim() === "";

/** Busca por descripción o código y, con `soloPorLotes`, solo entre los artículos por lotes. */
export const filtroBusquedaArticulo = (texto: string, soloPorLotes = false): Filtro => {
    const porTexto = { or: [["descripcion", "~", texto], ["id", "~", texto]] };
    return (soloPorLotes ? { and: [["por_lotes", "=", "true"], porTexto] } : porTexto) as Filtro;
};

/** Restringe las ubicaciones que ofrece el control. Lo que no se indica no filtra. */
export interface FiltroUbicaciones {
  zonaId?: string | string[];
  /** Función de la zona: RECEPCION para los muelles de entrada, PICKING… */
  funcionZona?: FuncionZona | FuncionZona[];
  almacenId?: string | null;
}

const clausula = (campo: string, valor: string | string[]): ClausulaFiltro =>
  Array.isArray(valor)
    ? [campo, "in", valor as unknown as string]
    : [campo, "=", valor];

/** Cláusulas del filtro de ubicaciones; las vacías no filtran. */
export const filtroUbicaciones = ({ zonaId, funcionZona, almacenId }: FiltroUbicaciones): ClausulaFiltro[] => [
  ...(zonaId && zonaId.length > 0 ? [clausula("zona_id", zonaId)] : []),
  ...(funcionZona && funcionZona.length > 0 ? [clausula("zona_funcion", funcionZona)] : []),
  ...(almacenId ? [clausula("almacen_id", almacenId)] : []),
];
