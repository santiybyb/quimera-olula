import { MetaModelo } from "@olula/lib/dominio.js";
import { NuevoPagoVale } from "./diseño.ts";
import { tTpv } from "#/tpv/i18n/index.ts";

export const nuevoPagoValeInicial: NuevoPagoVale = {
    importe: 0,
    saldoVale: 0,
    pendiente: 0,
    vale_id: ""
}

const validacionNuevoPagoVale = (pago: NuevoPagoVale) => {
    if (pago.importe == 0) {
        return false;
    }
    if (pago.importe < 0) {
        return tTpv("venta.importeNegativo");
    }
    if (pago.importe > pago.saldoVale) {
        return tTpv("venta.importeMayorQueSaldo");
    }
    if (pago.importe > pago.pendiente) {
        return tTpv("venta.importeMayorQueAPagar", { importe: pago.importe, pendiente: pago.pendiente });
    }
    return true;
}

export const metaNuevoPagoVale: MetaModelo<NuevoPagoVale> = {
    campos: {
        importe: { tipo: "numero", requerido: true, validacion: validacionNuevoPagoVale },
        saldoVale: { tipo: "numero", requerido: true },
        vale_id: { tipo: "texto", requerido: true },
    }
};