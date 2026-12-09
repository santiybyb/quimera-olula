import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { useState } from "react";
import { solicitarEnlaceMagico } from "../dominio.ts";
import estilos from "./EnlaceMagicoPasskey.module.css";
import { useTAuth } from "#/auth/i18n/index.ts";

type Estado = "idle" | "cargando" | "enviado" | "error";

export const EnlaceMagicoPasskey = () => {
    const t = useTAuth();
    const [estado, setEstado] = useState<Estado>("idle");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [email, setEmail] = useState("");

    const handleEnviar = async () => {
        setEstado("cargando");
        return solicitarEnlaceMagico(email)
            .then(() => setEstado("enviado"))
            .catch(() => setEstado("error"));
    };

    if (estado === "enviado") {
        return (
            <p className={estilos.exito}>
                {t("passkey.revisaTuEmail")}
            </p>
        );
    }

    if (!mostrarFormulario) {
        return (
            <div className={estilos.enlaceMagico}>
                <button className={estilos.link} onClick={() => setMostrarFormulario(true)}>
                    {t("passkey.sinPasskeySolicitaEnlace")}
                </button>
            </div>
        );
    }

    return (
        <div>
            <p className={estilos.descripcion}>
                {t("passkey.introduceTuEmail")}
            </p>
            <quimera-formulario>
                <QInput
                    label={t("passkey.email")}
                    nombre="email"
                    tipo="email"
                    valor={email}
                    onChange={(v) => setEmail(v)}
                />
                <div>
                    <QBoton tamaño="mediano" ancho deshabilitado={estado === "cargando"} onClick={handleEnviar}>
                        {estado === "cargando" ? t("passkey.enviando") : t("passkey.enviarEnlace")}
                    </QBoton>
                </div>
            </quimera-formulario>
            {estado === "error" && (
                <p className={estilos.error}>
                    {t("passkey.noSePudoEnviarElEnlace")}
                </p>
            )}
        </div>
    );
};
