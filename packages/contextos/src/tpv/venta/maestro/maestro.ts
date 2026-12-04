import { MetaTabla } from "@olula/componentes/index.js";

import { Criteria, ProcesarContexto } from "@olula/lib/diseño.js";
import { ProcesarListaActivaEntidades, accionesListaActivaEntidades } from "@olula/lib/ListaActivaEntidades.js";
import { createElement } from "react";
import { ContextoMaestroVentasTpv, EstadoMaestroVentasTpv, VentaTpv } from "../diseño.ts";
import { getVenta, getVentas } from "../infraestructura.ts";
import { TotalPendienteVentaTpv } from "./TotalPendienteVentaTpv.tsx";
import { tTpv } from "#/tpv/i18n/index.ts";


export const metaTablaFactura: MetaTabla<VentaTpv> = [
    {
        id: "codigo",
        get cabecera() { return tTpv("comun.codigo"); },
    },
    {
        id: "fecha",
        get cabecera() { return tTpv("comun.fecha"); },
        tipo: "fecha",
    },
    {
        id: "cliente",
        get cabecera() { return tTpv("comun.cliente"); },
        render: (venta) => venta.cliente?.nombre ?? tTpv("comun.facturaSimplificada"),
    },
    {
        id: "total",
        get cabecera() { return tTpv("comun.total"); },
        tipo: "moneda",
        render: (venta) => createElement(TotalPendienteVentaTpv, { venta }),
    },
];

type ProcesarVentasTpv = ProcesarContexto<EstadoMaestroVentasTpv, ContextoMaestroVentasTpv>;

const conVentas = (fn: ProcesarListaActivaEntidades<VentaTpv>) => (ctx: ContextoMaestroVentasTpv) => ({ ...ctx, ventas: fn(ctx.ventas) });

export const Ventas = accionesListaActivaEntidades(conVentas);

export const recargarVentas: ProcesarVentasTpv = async (contexto, payload) => {

    const criteria = payload as Criteria;
    const resultado = await getVentas(criteria.filtro, criteria.orden, criteria.paginacion);

    return Ventas.recargar(contexto, resultado);
}


export const ampliarVentas: ProcesarVentasTpv = async (contexto, payload) => {

    const criteria = payload as Criteria;
    const resultado = await getVentas(criteria.filtro, criteria.orden, criteria.paginacion);

    return Ventas.ampliar(contexto, resultado);
}

export const incluirVentaCreadaPorId: ProcesarVentasTpv = async (contexto, payload) => {

    const id = payload as string;
    const venta = await getVenta(id);
    return {
        ...contexto,
        estado: "INICIAL",
        ventas: {
            ...contexto.ventas,
            lista: [venta, ...contexto.ventas.lista],
            activo: venta.id,
            total: contexto.ventas.total + 1,
        }
    }
}

