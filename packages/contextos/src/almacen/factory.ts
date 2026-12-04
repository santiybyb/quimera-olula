import {
    CamposExtraLoteBase,
    CamposExtraLoteRecibidoBase,
    CamposExtraNuevoLoteBase,
} from "./lote/campos_extra.tsx"
import { metaLote, metaNuevoLote } from "./lote/dominio.ts"
import { menuAlmacen } from "./menu.ts"

export class FactoryAlmacenOlula {
    static menu = menuAlmacen
    static lote_crear_CamposExtra = CamposExtraNuevoLoteBase
    static lote_detalle_CamposExtra = CamposExtraLoteBase
    static lote_recibir_CamposExtra = CamposExtraLoteRecibidoBase
    static metaNuevoLote = metaNuevoLote
    static metaLote = metaLote
}
