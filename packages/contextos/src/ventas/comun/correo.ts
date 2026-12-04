import { ParteDocumento } from "#/comun/correo/documentos/diseño.ts";
import { ClienteVenta } from "../venta/diseño.ts";

/** Cliente de un documento de venta, para agrupar por cliente el envío por correo. */
export const parteDocumentoVenta = (documento: { cliente: ClienteVenta }): ParteDocumento => ({
    id: documento.cliente.cliente_id || null,
    nombre: documento.cliente.nombre_cliente ?? "",
    idFiscal: documento.cliente.id_fiscal ?? "",
});
