import { EstadoEtiqueta } from "#/comun/diseño.ts";
import { ReactNode } from "react";
import "./EtiquetaEstado.css";

/**
 * Píldora de color con el estado de un documento (tabla, tarjeta y detalle). Opcionalmente
 * con un icono delante y, con `contorno`, solo el borde (algo que ya no cuenta).
 */
export const EtiquetaEstado = ({
    texto,
    tono,
    icono,
    contorno,
}: EstadoEtiqueta & { icono?: ReactNode; contorno?: boolean }) => (
    <span className="etiqueta-estado" data-tono={tono} data-contorno={contorno || undefined}>
        {icono}
        {texto}
    </span>
);
