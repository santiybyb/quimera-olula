import { divisaTpv } from "#/tpv/comun/dominio.ts";
import { MetaModelo } from "@olula/lib/dominio.js";
import { NuevoPagoTarjeta } from "./diseño.ts";
import { tTpv } from "#/tpv/i18n/index.ts";

export const nuevoPagoTarjetaInicial: NuevoPagoTarjeta = {
    importe: 0,
    pendiente: 0
}

const importeValido = (pago: NuevoPagoTarjeta): boolean | string => {
    if (pago.importe > pago.pendiente) {
        return tTpv("venta.importeMayorQuePendiente");
    }
    if (pago.importe == 0) {
        return false;
    }
    return true;
}

export const metaNuevoPagoTarjeta: MetaModelo<NuevoPagoTarjeta> = {
    campos: {
        importe: { tipo: "moneda", divisa: divisaTpv, requerido: true, validacion: importeValido },
    }
};