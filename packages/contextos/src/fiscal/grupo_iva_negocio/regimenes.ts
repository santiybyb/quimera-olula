import { tFiscal } from "#/fiscal/i18n/index.ts";

/** `regimeniva`: se traduce lo que se ve, el valor guardado no cambia. */
export const REGIMENES_IVA = [
    { valor: "", get descripcion() { return tFiscal("grupo_iva_negocio.regimenes.sinRegimen"); } },
    { valor: "General", get descripcion() { return tFiscal("grupo_iva_negocio.regimenes.general"); } },
    { valor: "Exportaciones", get descripcion() { return tFiscal("grupo_iva_negocio.regimenes.exportaciones"); } },
    { valor: "U.E.", get descripcion() { return tFiscal("grupo_iva_negocio.regimenes.ue"); } },
    { valor: "Exento", get descripcion() { return tFiscal("grupo_iva_negocio.regimenes.exento"); } },
];

export const textoRegimenIva = (valor: string): string =>
    valor ? REGIMENES_IVA.find((r) => r.valor === valor)?.descripcion ?? valor : "";
