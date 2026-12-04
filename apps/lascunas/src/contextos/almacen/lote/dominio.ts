import { tAlmacen } from "#/almacen/i18n/index.ts";
import { Lote, NuevoLote } from "#/almacen/lote/diseño.ts";
import { metaLote, metaNuevoLote, validarNuevoLote } from "#/almacen/lote/dominio.ts";
import { MetaModelo } from "@olula/lib/dominio.ts";

/**
 * Lotes de Las Cunas: cada lote es de un almacén (la finca, obligatorio: `lotes.codalmacen` NOT
 * NULL) y tiene la fecha en que estará disponible.
 */


/** Alta: lo de la base y, además, el almacén. `true` o el motivo. */
export const validarNuevoLoteLascunas = (nuevo: NuevoLote): string | true => {
    const base = validarNuevoLote(nuevo);
    if (base !== true) return base;
    return nuevo.almacenId ? true : tAlmacen("lote.elAlmacenEsObligatorio");
};

/** Ficha: no se puede dejar sin almacén. */
export const validarLoteLascunas = (lote: Lote): string | true =>
    lote.almacenId ? true : tAlmacen("lote.elAlmacenEsObligatorio");

export const metaNuevoLoteLascunas: MetaModelo<NuevoLote> = {
    ...metaNuevoLote,
    campos: {
        ...metaNuevoLote.campos,
        almacenId: { requerido: true },
        fechaDisponible: { requerido: false },
    },
    validacion: validarNuevoLoteLascunas,
};

/** Ficha: además de la caducidad, se editan el almacén y la fecha disponible. */
export const metaLoteLascunas = (editable: boolean): MetaModelo<Lote> => {
    const base = metaLote(editable);
    return {
        ...base,
        campos: {
            ...base.campos,
            almacenId: { requerido: true },
            fechaDisponible: { requerido: false },
        },
        validacion: validarLoteLascunas,
    };
};
