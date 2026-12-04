import { SufijoSubcuenta, TipoBienes } from "./diseño.ts";
import { tFiscal } from "#/fiscal/i18n/index.ts";

export const TIPOS_BIENES: TipoBienes[] = ["Corrientes", "De Inversion", "Servicios", "No Deducible", "No Sujeto"];

type SubcuentaImpuesto = { sufijo: SufijoSubcuenta; etiqueta: string };

/** Pestaña «Contabilidad (compras)» de impuestos.ui, en su orden; etiquetas con el alias de impuestos.mtd. */
export const SUBCUENTAS_COMPRAS: SubcuentaImpuesto[] = [
    { sufijo: "sop", get etiqueta() { return tFiscal("impuesto.subcuentas.sop"); } },
    { sufijo: "deu", get etiqueta() { return tFiscal("impuesto.subcuentas.deu"); } },
    { sufijo: "ivadevadue", get etiqueta() { return tFiscal("impuesto.subcuentas.ivadevadue"); } },
    { sufijo: "ivadedadue", get etiqueta() { return tFiscal("impuesto.subcuentas.ivadedadue"); } },
    { sufijo: "ivarepspue", get etiqueta() { return tFiscal("impuesto.subcuentas.ivarepspue"); } },
    { sufijo: "ivasopspue", get etiqueta() { return tFiscal("impuesto.subcuentas.ivasopspue"); } },
    { sufijo: "ivasopimp", get etiqueta() { return tFiscal("impuesto.subcuentas.ivasopimp"); } },
    { sufijo: "ivarepimp", get etiqueta() { return tFiscal("impuesto.subcuentas.ivarepimp"); } },
    { sufijo: "ivarepspim", get etiqueta() { return tFiscal("impuesto.subcuentas.ivarepspim"); } },
    { sufijo: "ivasopspim", get etiqueta() { return tFiscal("impuesto.subcuentas.ivasopspim"); } },
    { sufijo: "ivasopexe", get etiqueta() { return tFiscal("impuesto.subcuentas.ivasopexe"); } },
    { sufijo: "ivasopagra", get etiqueta() { return tFiscal("impuesto.subcuentas.ivasopagra"); } },
];

/** Pestaña «Contabilidad (ventas)» de impuestos.ui, en su orden. */
export const SUBCUENTAS_VENTAS: SubcuentaImpuesto[] = [
    { sufijo: "rep", get etiqueta() { return tFiscal("impuesto.subcuentas.rep"); } },
    { sufijo: "ivarepre", get etiqueta() { return tFiscal("impuesto.subcuentas.ivarepre"); } },
    { sufijo: "acr", get etiqueta() { return tFiscal("impuesto.subcuentas.acr"); } },
    { sufijo: "ivadeventue", get etiqueta() { return tFiscal("impuesto.subcuentas.ivadeventue"); } },
    { sufijo: "ivarepexp", get etiqueta() { return tFiscal("impuesto.subcuentas.ivarepexp"); } },
    { sufijo: "ivarepexe", get etiqueta() { return tFiscal("impuesto.subcuentas.ivarepexe"); } },
    { sufijo: "ivarepesue", get etiqueta() { return tFiscal("impuesto.subcuentas.ivarepesue"); } },
];

/** Texto visible de un tipo de bienes (`impuestos.tipobienes`); el valor guardado no cambia. */
export const textoTipoBienes = (tipo: TipoBienes | string): string => {
    switch (tipo) {
        case "Corrientes": return tFiscal("impuesto.tiposBienes.corrientes");
        case "De Inversion": return tFiscal("impuesto.tiposBienes.deInversion");
        case "Servicios": return tFiscal("impuesto.tiposBienes.servicios");
        case "No Deducible": return tFiscal("impuesto.tiposBienes.noDeducible");
        case "No Sujeto": return tFiscal("impuesto.tiposBienes.noSujeto");
        default: return tipo;
    }
};

export const SUBCUENTAS: SubcuentaImpuesto[] = [...SUBCUENTAS_COMPRAS, ...SUBCUENTAS_VENTAS];
