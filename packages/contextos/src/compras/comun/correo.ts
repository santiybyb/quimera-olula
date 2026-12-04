import { ParteDocumento } from "#/comun/correo/documentos/diseño.ts";

/** Proveedor de un documento de compra, para agrupar por proveedor el envío por correo. */
export const parteDocumentoCompra = (documento: {
    proveedorId: string | null;
    nombreProveedor: string;
    idFiscal: string;
}): ParteDocumento => ({
    id: documento.proveedorId || null,
    nombre: documento.nombreProveedor ?? "",
    idFiscal: documento.idFiscal ?? "",
});
