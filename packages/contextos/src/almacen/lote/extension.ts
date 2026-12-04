import { MetaModelo } from "@olula/lib/dominio.ts";
import { FactoryObj } from "@olula/lib/factory_ctx.tsx";
import {
    CamposExtraLoteBase,
    CamposExtraLoteRecibidoBase,
    CamposExtraNuevoLoteBase,
} from "./campos_extra.tsx";
import { Lote, NuevoLote } from "./diseño.ts";
import { metaLote as metaLoteBase, metaNuevoLote as metaNuevoLoteBase } from "./dominio.ts";

const slot = <T,>(nombre: string, base: T): T =>
    (FactoryObj.app.Almacen?.[nombre] as T | undefined) ?? base;

/** Los slots de lotes de la app, con la base si la app no los sobrecarga. */
export const extensionLote = () => ({
    CamposExtraNuevoLote: slot("lote_crear_CamposExtra", CamposExtraNuevoLoteBase),
    CamposExtraLote: slot("lote_detalle_CamposExtra", CamposExtraLoteBase),
    CamposExtraLoteRecibido: slot("lote_recibir_CamposExtra", CamposExtraLoteRecibidoBase),
    metaNuevoLote: slot<MetaModelo<NuevoLote>>("metaNuevoLote", metaNuevoLoteBase),
    metaLote: slot<(editable: boolean) => MetaModelo<Lote>>("metaLote", metaLoteBase),
});
