import { DocumentoCorreo } from "#/comun/correo/documentos/diseño.ts";
import { getDatosEnvioMailAlbaran, getReportAlbaran } from "../infraestructura.ts";

/** Envío por correo de albaranes de compra: PDF "A_<codigo>.pdf", como en Eneboo (`construirNombrePdf`). */
export const documentoCorreoAlbaran: DocumentoCorreo = {
    tipo: "albaran",
    prefijoPdf: "A_",
    getDatosEnvioMail: getDatosEnvioMailAlbaran,
    getReport: getReportAlbaran,
};
