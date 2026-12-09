import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { useState } from "react";
import { solicitarResetPasswordAPI } from "../infraestructura.ts";
import estilos from "./OlvideMiContrasena.module.css";
import { useTAuth } from "#/auth/i18n/index.ts";

type Estado = "idle" | "cargando" | "enviado" | "error";

export const OlvideMiContrasena = () => {
    const t = useTAuth();
    const [estado, setEstado] = useState<Estado>("idle");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [email, setEmail] = useState("");

    const handleEnviar = async () => {
        setEstado("cargando");
        return solicitarResetPasswordAPI(email)
            .then(() => setEstado("enviado"))
            .catch(() => setEstado("error"));
    };

    if (estado === "enviado") {
        return (
            <p className={estilos.exito}>
                {t("login.revisaTuEmail")}
            </p>
        );
    }

    if (!mostrarFormulario) {
        return (
            <div className={estilos.olvideMiContrasena}>
                <button className={estilos.link} onClick={() => setMostrarFormulario(true)}>
                    {t("login.olvidasteTuContrasena")}
                </button>
            </div>
        );
    }

    return (
        <div>
            <p className={estilos.descripcion}>
                {t("login.introduceTuEmail")}
            </p>
            <quimera-formulario>
                <QInput
                    label={t("login.email")}
                    nombre="email"
                    tipo="email"
                    valor={email}
                    onChange={(v) => setEmail(v)}
                />
                <div>
                    <QBoton tamaño="mediano" ancho deshabilitado={estado === "cargando"} onClick={handleEnviar}>
                        {estado === "cargando" ? t("login.enviando") : t("login.enviarEnlace")}
                    </QBoton>
                </div>
            </quimera-formulario>
            {estado === "error" && (
                <p className={estilos.error}>
                    {t("login.noSePudoEnviarElEnlace")}
                </p>
            )}
        </div>
    );
};
