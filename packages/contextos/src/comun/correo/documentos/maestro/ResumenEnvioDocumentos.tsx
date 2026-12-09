import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QModal } from "@olula/componentes/moleculas/qmodal.tsx";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useTComun } from "../../../i18n/index.ts";
import { EnvioDocumentos, GrupoEnvioDocumentos } from "../diseño.ts";
import { resumenEnvioDocumentos } from "../dominio.ts";

/** Resumen al terminar un envío a varios destinatarios. Al cerrar emite "resumen_envio_cerrado". */
export const ResumenEnvioDocumentos = ({
    envio,
    publicar,
}: {
    envio: EnvioDocumentos;
    publicar: EmitirEvento;
}) => {
    const t = useTComun();
    const resumen = resumenEnvioDocumentos(envio);
    const cerrar = () => publicar("resumen_envio_cerrado");

    return (
        <QModal
            nombre="resumen_envio_documentos"
            abierto={true}
            titulo={t("correoDocumentos.resumen.titulo")}
            onCerrar={cerrar}
        >
            <div className="ResumenEnvioDocumentos">
                <Bloque titulo={t("correoDocumentos.resumen.enviados", { count: resumen.enviados.length })}
                    grupos={resumen.enviados} siempre />
                <Bloque titulo={t("correoDocumentos.resumen.omitidos", { count: resumen.omitidos.length })}
                    grupos={resumen.omitidos} />
                <Bloque titulo={t("correoDocumentos.resumen.fallidos", { count: resumen.fallidos.length })}
                    grupos={resumen.fallidos} />
                <Bloque titulo={t("correoDocumentos.resumen.pendientes", { count: resumen.pendientes.length })}
                    grupos={resumen.pendientes} />
                <div className="botones maestro-botones">
                    <QBoton onClick={cerrar}>{t("correoDocumentos.resumen.aceptar")}</QBoton>
                </div>
            </div>
        </QModal>
    );
};

const Bloque = ({ titulo, grupos, siempre = false }: {
    titulo: string;
    grupos: GrupoEnvioDocumentos[];
    siempre?: boolean;
}) => {
    if (grupos.length === 0 && !siempre) return null;
    return (
        <div className="bloque-resumen-envio">
            <div className="mensaje">{titulo}</div>
            {grupos.length > 0 && (
                <ul>
                    {grupos.map((grupo) => (
                        <li key={grupo.clave}>
                            {`${grupo.nombre} (${grupo.documentos.map((d) => d.codigo).join(", ")})`}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
