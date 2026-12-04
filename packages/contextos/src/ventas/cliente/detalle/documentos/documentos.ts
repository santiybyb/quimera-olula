import { tVentas } from "#/ventas/i18n/index.ts";
/** Documentos del cliente: la pestaña se ve si hay permiso para alguno. */
export const documentos = [
    {
        get texto() { return tVentas("comun.presupuestos"); },
        url: "/ventas/presupuesto",
        regla: "ventas.presupuesto.leer",
    },
    { get texto() { return tVentas("comun.pedidos"); }, url: "/ventas/pedido", regla: "ventas.pedido.leer" },
    { get texto() { return tVentas("comun.albaranes"); }, url: "/ventas/albaran", regla: "ventas.albaran.leer" },
    { get texto() { return tVentas("comun.facturas"); }, url: "/ventas/factura", regla: "ventas.factura.leer" },
    {
        get texto() { return tVentas("comun.recibos"); },
        url: "/tesoreria/recibo_venta",
        regla: "tesoreria.recibo_venta",
    },
];
