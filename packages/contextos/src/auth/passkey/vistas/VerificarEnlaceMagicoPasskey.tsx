import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { verificarEnlaceMagico } from "../dominio.ts";
import { BotonRegistrarPasskey } from "./BotonRegistrarPasskey.tsx";
import estilos from "./VerificarEnlaceMagicoPasskey.module.css";
import { useTAuth } from "#/auth/i18n/index.ts";

type Estado = "cargando" | "verificado" | "error";

export const VerificarEnlaceMagicoPasskey = () => {
    const t = useTAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [estado, setEstado] = useState<Estado>("cargando");

    useEffect(() => {
        const token = searchParams.get("token");
        if (!token) {
            setEstado("error");
            return;
        }
        verificarEnlaceMagico(token)
            .then(() => setEstado("verificado"))
            .catch(() => setEstado("error"));
    }, [searchParams]);

    if (estado === "cargando") {
        return (
            <section className={estilos.pagina}>
                <div className={estilos.cuerpo}>
                    <p className={estilos.cargando}>{t("passkey.verificandoEnlace")}</p>
                </div>
            </section>
        );
    }

    if (estado === "error") {
        return (
            <section className={estilos.pagina}>
                <div className={estilos.cuerpo}>
                    <p className={estilos.error}>
                        {t("passkey.enlaceNoValido")}
                    </p>
                    <button className={estilos.botonVolver} onClick={() => navigate("/login")}>
                        {t("passkey.volverAlInicioDeSesion")}
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className={estilos.pagina}>
            <h1>{t("passkey.crearPasskey")}</h1>
            <div className={estilos.cuerpo}>
                <p>
                    {t("passkey.enlaceVerificado")}
                </p>
                <BotonRegistrarPasskey onExito={() => navigate("/")} />
            </div>
        </section>
    );
};
