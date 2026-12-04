import { MetaTabla, QEtiqueta } from "@olula/componentes/index.js";
import { ReciboCompra } from "../diseño.js";
import { varianteEstadoReciboVenta } from "../../recibo_venta/dominio.js";
import { tTesoreria } from "../../i18n/index.ts";
import { textoEstado } from "../../comun/estados.ts";

export const metaTablaReciboCompra: MetaTabla<ReciboCompra> = [
    { id: 'codigo', get cabecera() { return tTesoreria("recibo_compra.codigo"); } },
    { id: 'nombreProveedor', get cabecera() { return tTesoreria("recibo_compra.proveedor"); } },
    { id: 'idFiscal', get cabecera() { return tTesoreria("recibo_compra.idFiscal"); } },
    { id: 'fechaEmision', get cabecera() { return tTesoreria("recibo_compra.fEmision"); }, tipo: 'fecha' },
    { id: 'fechaVencimiento', get cabecera() { return tTesoreria("recibo_compra.fVencimiento"); }, tipo: 'fecha' },
    {
        id: 'estado',
        get cabecera() { return tTesoreria("recibo_compra.estado"); },
        // Como en recibos de cobro: emitido neutro, pagado en verde, devuelto en rojo, remesado en ámbar, agrupado en gris.
        render: (recibo: ReciboCompra) => (
            <QEtiqueta variante={varianteEstadoReciboVenta(recibo.estado)}>
                {textoEstado(recibo.estado)}
            </QEtiqueta>
        ),
    },
    { id: 'importe', get cabecera() { return tTesoreria("recibo_compra.importe"); }, tipo: 'moneda' },
];
