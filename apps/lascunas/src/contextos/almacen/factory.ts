import { FactoryAlmacenOlula } from "#/almacen/factory.ts";
import {
    CamposLoteLascunas,
    CamposLoteRecibidoLascunas,
    CamposNuevoLoteLascunas,
} from "./lote/CamposLote.tsx";
import { metaLoteLascunas, metaNuevoLoteLascunas } from "./lote/dominio.ts";

/**
 * Almacén de Las Cunas: el de olula más lo propio de lascunas (H4740). Los lotes llevan almacén
 * (la finca, obligatorio) y fecha disponible. Aquí irá también el recultivo de lotes.
 */
export class FactoryAlmacenLascunas extends FactoryAlmacenOlula {
    static override lote_crear_CamposExtra = CamposNuevoLoteLascunas
    static override lote_detalle_CamposExtra = CamposLoteLascunas
    static override lote_recibir_CamposExtra = CamposLoteRecibidoLascunas
    static override metaNuevoLote = metaNuevoLoteLascunas
    static override metaLote = metaLoteLascunas
}
