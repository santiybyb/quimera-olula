import { DocumentoCorreo } from "#/comun/correo/documentos/diseño.ts";
import { getDatosEnvioMailPresupuesto, getReportPresupuesto } from "../infraestructura.ts";

/** Envío por correo de presupuestos de venta: PDF "PR_<codigo>.pdf" (Eneboo usa "Pr_"; se unifica en mayúsculas como P_, A_ y F_). */
export const documentoCorreoPresupuesto: DocumentoCorreo = {
    tipo: "presupuesto",
    prefijoPdf: "PR_",
    getDatosEnvioMail: getDatosEnvioMailPresupuesto,
    getReport: getReportPresupuesto,
};
