import { HookModelo } from "@olula/lib/useModelo.ts";
import { ReactNode } from "react";
import { Lote, NuevoLote } from "./diseño.ts";

/**
 * Lo que una app puede añadir a los lotes (slots de la factory de almacén). La base no añade
 * nada; lascunas añade el almacén (la finca, obligatorio) y la fecha disponible.
 */

/** Campos extra del alta de un lote (slot `lote_crear_CamposExtra`). */
export type CamposExtraNuevoLoteProps = { modelo: HookModelo<NuevoLote> };
export const CamposExtraNuevoLoteBase: (props: CamposExtraNuevoLoteProps) => ReactNode = () => null;

/** Campos extra de la ficha del lote (slot `lote_detalle_CamposExtra`). */
export type CamposExtraLoteProps = { uiProps: HookModelo<Lote>["uiProps"]; editable: boolean };
export const CamposExtraLoteBase: (props: CamposExtraLoteProps) => ReactNode = () => null;

/**
 * Campos extra de un lote nuevo al recibirlo en una línea de albarán de compra (slot
 * `lote_recibir_CamposExtra`).
 */
export type CamposExtraLoteRecibidoProps = {
    fechaDisponible: string;
    cambiar: (cambios: { fechaDisponible: string }) => void;
};
export const CamposExtraLoteRecibidoBase: (props: CamposExtraLoteRecibidoProps) => ReactNode = () => null;
