import { DocumentoCorreo } from "#/comun/correo/documentos/diseño.ts";
import { getDatosEnvioMailPedido, getReportPedido } from "../infraestructura.ts";

/** Envío por correo de pedidos de compra: PDF "P_<codigo>.pdf", como en Eneboo (`construirNombrePdf`). */
export const documentoCorreoPedido: DocumentoCorreo = {
    tipo: "pedido",
    prefijoPdf: "P_",
    getDatosEnvioMail: getDatosEnvioMailPedido,
    getReport: getReportPedido,
};
