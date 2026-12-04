import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useTComun } from "../../../i18n/index.ts";
import { DocumentoCorreo, EnvioDocumentos } from "../diseño.ts";
import { envioMultiple, grupoActual } from "../dominio.ts";
import { CorreoDocumentos } from "../enviar/CorreoDocumentos.tsx";

/**
 * Envío por correo de los documentos seleccionados en un maestro: un correo por
 * cliente/proveedor, uno detrás de otro.
 *
 * Con un solo destinatario es el mismo modal que el del detalle (con un PDF por
 * documento). Con varios, el modal lleva una franja "Correo 1 de 3 — Cliente X"
 * con "Omitir" y "Cancelar el resto"; al enviar uno se pasa al siguiente.
 *
 *   - "correo_enviado": el servidor ha aceptado el correo actual.
 *   - "correo_omitido": se salta el destinatario actual.
 *   - "correo_fallido": no se han podido cargar sus datos o PDFs.
 *   - "envio_email_cerrado": se cierra el modal; los que falten quedan sin enviar.
 */
export const EnviarDocumentosPorEmail = ({
    documento,
    envio,
    publicar,
}: {
    documento: DocumentoCorreo;
    envio: EnvioDocumentos;
    publicar: EmitirEvento;
}) => {
    const t = useTComun();
    const grupo = grupoActual(envio);
    if (!grupo) return null;

    const encabezado = envioMultiple(envio) && (
        <div className="progreso-envio-documentos">
            <span className="progreso-envio-documentos-texto">
                {t("correoDocumentos.progreso", {
                    actual: envio.indice + 1,
                    total: envio.grupos.length,
                    nombre: grupo.nombre,
                })}
            </span>
            <QBoton tamaño="pequeño" variante="borde" onClick={() => publicar("correo_omitido")}>
                {t("correoDocumentos.omitir")}
            </QBoton>
            <QBoton tamaño="pequeño" variante="texto" onClick={() => publicar("envio_email_cerrado")}>
                {t("correoDocumentos.cancelarResto")}
            </QBoton>
        </div>
    );

    return (
        <CorreoDocumentos
            // Un modal nuevo por destinatario: recarga datos y PDFs y empieza limpio.
            key={envio.indice}
            documento={documento}
            documentos={grupo.documentos}
            encabezado={encabezado}
            onEnviado={() => publicar("correo_enviado")}
            onCerrar={() => publicar("envio_email_cerrado")}
            onFallo={() => publicar("correo_fallido")}
        />
    );
};
