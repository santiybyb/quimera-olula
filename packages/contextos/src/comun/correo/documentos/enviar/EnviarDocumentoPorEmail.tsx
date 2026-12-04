import { EmitirEvento } from "@olula/lib/diseño.ts";
import { DocumentoAEnviar, DocumentoCorreo } from "../diseño.ts";
import { CorreoDocumentos } from "./CorreoDocumentos.tsx";

/**
 * Envío por correo del documento abierto en un detalle. El detalle solo lo
 * monta con estado === "ENVIANDO_EMAIL".
 *
 *   - Al cerrar el modal emite "envio_email_cerrado".
 *   - Si falla la carga (el error ya se ha mostrado) también emite "envio_email_cerrado".
 */
export const EnviarDocumentoPorEmail = ({
    documento,
    aEnviar,
    publicar,
}: {
    documento: DocumentoCorreo;
    aEnviar: DocumentoAEnviar;
    publicar: EmitirEvento;
}) => (
    <CorreoDocumentos
        documento={documento}
        documentos={[{ id: aEnviar.id, codigo: aEnviar.codigo }]}
        onCerrar={() => publicar("envio_email_cerrado")}
        onFallo={() => publicar("envio_email_cerrado")}
    />
);
