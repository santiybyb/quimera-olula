import { CorreoInicial } from "#/comun/correo/diseño.ts";
import { EnviarCorreo } from "#/comun/correo/enviar/EnviarCorreo.tsx";
import { QCargando } from "@olula/componentes/atomos/qcargando.tsx";
import { ContextoError } from "@olula/lib/contexto.ts";
import { ReactNode, useContext, useEffect, useState } from "react";
import { useTComun } from "../../../i18n/index.ts";
import { DocumentoAEnviar, DocumentoCorreo } from "../diseño.ts";
import { correoInicialDocumentos } from "../dominio.ts";

/**
 * Un correo con uno o varios documentos del mismo cliente/proveedor. Al montarse
 * pide los datos del envío y el PDF de cada documento (con spinner) y abre el
 * modal común de correo ya relleno, con un PDF adjunto por documento.
 *
 *   - Si falla la carga, `intentar` ya muestra el error y se llama a `onFallo`.
 */
export const CorreoDocumentos = ({
    documento,
    documentos,
    encabezado,
    onEnviado,
    onCerrar,
    onFallo,
}: {
    documento: DocumentoCorreo;
    documentos: DocumentoAEnviar[];
    encabezado?: ReactNode;
    onEnviado?: () => void;
    onCerrar: () => void;
    onFallo: () => void;
}) => {
    const t = useTComun();
    const { intentar } = useContext(ContextoError);
    const [inicial, setInicial] = useState<CorreoInicial | null>(null);
    const { tipo } = documento;

    useEffect(() => {
        let vigente = true;
        const cargar = async () => {
            try {
                const cargados = await intentar(() => Promise.all(
                    documentos.map(async ({ id }) => {
                        const [datos, pdf] = await Promise.all([
                            documento.getDatosEnvioMail(id),
                            documento.getReport(id),
                        ]);
                        return { datos, pdf };
                    })
                ));
                if (vigente) setInicial(correoInicialDocumentos(documento, cargados));
            } catch {
                // Ya lo ha mostrado `intentar`; sin datos no se abre el correo.
                if (vigente) onFallo();
            }
        };
        cargar();
        return () => {
            vigente = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!inicial) {
        return (
            <QCargando
                visible={true}
                mensaje={documentos.length === 1
                    ? t(`correoDocumentos.${tipo}.preparando`, { codigo: documentos[0].codigo })
                    : t(`correoDocumentos.${tipo}.preparandoVarios`, {
                        codigos: documentos.map((d) => d.codigo).join(", "),
                    })}
            />
        );
    }

    return (
        <EnviarCorreo
            inicial={inicial}
            titulo={documentos.length === 1
                ? t(`correoDocumentos.${tipo}.titulo`)
                : t(`correoDocumentos.${tipo}.tituloVarios`)}
            encabezado={encabezado}
            onEnviado={onEnviado}
            onCerrar={onCerrar}
        />
    );
};
