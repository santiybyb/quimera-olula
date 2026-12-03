import { Modelo } from "@olula/lib/diseño.ts";
import { MetaModelo, stringNoVacio } from "@olula/lib/dominio.ts";
import { LONGITUD_MAXIMA_CODIGO } from "../crear/crear.ts";

export interface CopiaPlanProduccion extends Modelo {
    id: string;
    descripcion: string;
}

export const metaCopiaPlanProduccion: MetaModelo<CopiaPlanProduccion> = {
    campos: {
        id: {
            requerido: true,
            validacion: (m) => stringNoVacio(m.id) && m.id.trim().length <= LONGITUD_MAXIMA_CODIGO,
        },
        descripcion: { requerido: true, validacion: (m) => stringNoVacio(m.descripcion) },
    },
};
