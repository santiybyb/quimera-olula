import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QModal } from "@olula/componentes/index.js";
import { useState } from "react";
import { comandoClaudeMcp } from "../dominio.ts";
import { urlMcpServidor } from "../infraestructura.ts";
import "./ClaveCreada.css";
import { useTAuth } from "#/auth/i18n/index.ts";

/** Copia al portapapeles y recuerda qué se copió por última vez, para el texto del botón. */
const useCopiar = () => {
    const [copiado, setCopiado] = useState<string | null>(null);
    const copiar = async (que: string, texto: string) => {
        try {
            await navigator.clipboard.writeText(texto);
            setCopiado(que);
        } catch {
            setCopiado(null);
        }
    };
    return { copiado, copiar };
};

/**
 * Enseña una sola vez la clave recién creada, con la orden para usarla desde
 * Claude Code plegada debajo. Al cerrar, la clave se olvida.
 */
export const ClaveCreada = ({ clave, onCerrar }: { clave: string; onCerrar: () => void }) => {
    const t = useTAuth();
    const { copiado, copiar } = useCopiar();
    const comando = comandoClaudeMcp(urlMcpServidor(), clave);

    return (
        <QModal abierto={true} nombre="claveCreada" titulo={t("apikey.claveDeApiCreada")} onCerrar={onCerrar}>
            <div className="ClaveCreada">
                <QAviso variante="advertencia">
                    {t("apikey.avisoCopiar")}
                </QAviso>
                <pre className="valor">{clave}</pre>
                <div className="botones">
                    <QBoton onClick={() => copiar("clave", clave)}>
                        {copiado === "clave" ? t("apikey.claveCopiada") : t("apikey.copiarClave")}
                    </QBoton>
                </div>

                <details className="usar-con-agente">
                    <summary>{t("apikey.usarConUnAgente")}</summary>
                    <p>
                        {t("apikey.explicacionAgente")}
                    </p>
                    <pre className="valor">{comando}</pre>
                    <div className="botones">
                        <QBoton variante="borde" onClick={() => copiar("comando", comando)}>
                            {copiado === "comando" ? t("apikey.ordenCopiada") : t("apikey.copiarOrden")}
                        </QBoton>
                    </div>
                    <p className="nota">
                        {t("apikey.otrosClientesSeConectanA")} <code>{urlMcpServidor()}</code>{" "}
                        {t("apikey.porHttpConLaCabecera")} <code>Authorization: X-Api-Key &lt;clave&gt;</code>.
                    </p>
                </details>

                <div className="botones maestro-botones">
                    <QBoton variante="borde" onClick={onCerrar}>
                        {t("apikey.cerrar")}
                    </QBoton>
                </div>
            </div>
        </QModal>
    );
};
