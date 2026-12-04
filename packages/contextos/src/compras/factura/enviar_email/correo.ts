import { DocumentoCorreo } from "#/comun/correo/documentos/diseño.ts";
import { getDatosEnvioMailFactura, getReportFactura } from "../infraestructura.ts";

/** Envío por correo de facturas de compra: PDF "F_<codigo>.pdf", como en Eneboo (`construirNombrePdf`). */
export const documentoCorreoFactura: DocumentoCorreo = {
    tipo: "factura",
    prefijoPdf: "F_",
    getDatosEnvioMail: getDatosEnvioMailFactura,
    getReport: getReportFactura,
};
