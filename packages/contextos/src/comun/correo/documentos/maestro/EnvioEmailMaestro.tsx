import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useTComun } from "../../../i18n/index.ts";
import { DocumentoCorreo, EnvioDocumentos } from "../diseño.ts";
import { EnviarDocumentosPorEmail } from "./EnviarDocumentosPorEmail.tsx";
import "./EnvioEmailMaestro.css";
import { ResumenEnvioDocumentos } from "./ResumenEnvioDocumentos.tsx";

/**
 * Botón "Enviar por email (N)" del maestro, para el modo multiselección.
 * Cuenta solo los seleccionados que siguen en el listado. Emite "envio_email_solicitado".
 */
export const BotonEnviarEmailSeleccionados = ({
    seleccionados,
    documentos,
    publicar,
}: {
    seleccionados: string[];
    documentos: { id: string }[];
    publicar: EmitirEvento;
}) => {
    const t = useTComun();
    const cuantos = documentos.filter((d) => seleccionados.includes(d.id)).length;
    return (
        <QBoton onClick={() => publicar("envio_email_solicitado")} deshabilitado={cuantos === 0}>
            {t("correoDocumentos.enviarEmailSeleccionados", { count: cuantos })}
        </QBoton>
    );
};

/**
 * Modales del envío por correo desde un maestro: la serie de correos
 * (ENVIANDO_EMAIL) y el resumen final (RESUMEN_ENVIO_EMAIL).
 */
export const EnvioEmailMaestro = ({
    documento,
    estado,
    envio,
    publicar,
}: {
    documento: DocumentoCorreo;
    estado: string;
    envio: EnvioDocumentos | null;
    publicar: EmitirEvento;
}) => {
    if (!envio) return null;
    if (estado === "ENVIANDO_EMAIL") {
        return <EnviarDocumentosPorEmail documento={documento} envio={envio} publicar={publicar} />;
    }
    if (estado === "RESUMEN_ENVIO_EMAIL") {
        return <ResumenEnvioDocumentos envio={envio} publicar={publicar} />;
    }
    return null;
};
