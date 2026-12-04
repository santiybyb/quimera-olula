import { QEtiqueta } from "@olula/componentes/atomos/qetiqueta.tsx";
import { EstadoPedidoTienda as Estado } from "../diseño.ts";
import { textoEstadoPedido, varianteEstadoPedido } from "../dominio.ts";

export const EstadoPedidoTienda = ({ estado }: { estado: Estado }) => (
    <QEtiqueta variante={varianteEstadoPedido(estado)}>{textoEstadoPedido(estado)}</QEtiqueta>
);
