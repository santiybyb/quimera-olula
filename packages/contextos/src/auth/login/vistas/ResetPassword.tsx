import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QInput } from "@olula/componentes/atomos/qinput.tsx";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { resetPasswordAPI } from "../infraestructura.ts";
import estilos from "./ResetPassword.module.css";
import { useTAuth } from "#/auth/i18n/index.ts";

type Estado = "idle" | "cargando" | "completado" | "error_token" | "error";

export const ResetPassword = () => {
    const t = useTAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [estado, setEstado] = useState<Estado>("idle");
    const [token, setToken] = useState<string | null>(null);
    const [nuevaPassword, setNuevaPassword] = useState("");
    const [confirmarPassword, setConfirmarPassword] = useState("");

    useEffect(() => {
        const valorToken = searchParams.get("token");
        if (!valorToken) {
            setEstado("error_token");
        } else {
            setToken(valorToken);
        }
    }, [searchParams]);

    const handleSubmit = async () => {
        if (!token) return;
        if (nuevaPassword !== confirmarPassword) {
            setEstado("error");
            return;
        }
        setEstado("cargando");
        return resetPasswordAPI(token, nuevaPassword)
            .then(() => setEstado("completado"))
            .catch(() => setEstado("error_token"));
    };

    if (estado === "error_token") {
        return (
            <section className={estilos.pagina}>
                <div className={estilos.cuerpo}>
                    <p className={estilos.error}>
                        {t("login.enlaceNoValido")}
                    </p>
                    <button className={estilos.botonVolver} onClick={() => navigate("/login")}>
                        {t("login.volverAlInicioDeSesion")}
                    </button>
                </div>
            </section>
        );
    }

    if (estado === "completado") {
        return (
            <section className={estilos.pagina}>
                <div className={estilos.cuerpo}>
                    <p className={estilos.exito}>
                        {t("login.contrasenaRestablecida")}
                    </p>
                    <button className={estilos.botonVolver} onClick={() => navigate("/login")}>
                        {t("login.iniciarSesion")}
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className={estilos.pagina}>
            <h1>{t("login.nuevaContrasena")}</h1>
            <div className={estilos.cuerpo}>
                <p>{t("login.introduceTuNuevaContrasena")}</p>
                <quimera-formulario>
                    <QInput
                        label={t("login.nuevaContrasena")}
                        nombre="nueva_password"
                        tipo="contraseña"
                        valor={nuevaPassword}
                        onChange={(v) => setNuevaPassword(v)}
                    />
                    <QInput
                        label={t("login.confirmarContrasena")}
                        nombre="confirmar_password"
                        tipo="contraseña"
                        valor={confirmarPassword}
                        onChange={(v) => setConfirmarPassword(v)}
                    />
                    <div>
                        <QBoton
                            tamaño="mediano"
                            ancho
                            deshabilitado={estado === "cargando"}
                            onClick={handleSubmit}
                        >
                            {estado === "cargando" ? t("login.guardando") : t("login.restablecerContrasena")}
                        </QBoton>
                    </div>
                </quimera-formulario>
                {estado === "error" && (
                    <p className={estilos.error}>{t("login.lasContrasenasNoCoinciden")}</p>
                )}
            </div>
        </section>
    );
};
