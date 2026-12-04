import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useState } from "react";
import { useNavigate } from "react-router";
import { permisosGrupo, whoAmI, whoAmIStorage } from "../../login/infraestructura.ts";
import { autenticarConPasskey } from "../dominio.ts";
import { useTAuth } from "#/auth/i18n/index.ts";

type Estado = "idle" | "cargando" | "error";

export const BotonLoginPasskey = () => {
    const t = useTAuth();
    const navigate = useNavigate();
    const [estado, setEstado] = useState<Estado>("idle");
    const [mostrarInfo, setMostrarInfo] = useState(false);

    const handleClick = async () => {
        setEstado("cargando");
        autenticarConPasskey()
            .then(() => whoAmI())
            .then((datosWhoAmI) => {
                whoAmIStorage.actualizar(datosWhoAmI);
                permisosGrupo.actualizar(datosWhoAmI.permisos);
            })
            .then(() => navigate("/"))
            .catch(() => setEstado("error"));
    };

    return (
        <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <QBoton
                    variante="borde"
                    tamaño="mediano"
                    onClick={handleClick}
                    deshabilitado={estado === "cargando"}
                >
                    {estado === "cargando" ? t("passkey.verificando") : t("passkey.iniciarSesionConPasskey")}
                </QBoton>
                <button
                    type="button"
                    onClick={() => setMostrarInfo((v) => !v)}
                    style={{
                        width: "1.25rem",
                        height: "1.25rem",
                        borderRadius: "50%",
                        border: "1px solid var(--color-texto-secundario, #888)",
                        background: "none",
                        cursor: "pointer",
                        fontSize: "0.7rem",
                        color: "var(--color-texto-secundario, #888)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        lineHeight: 1,
                    }}
                    aria-label={t("passkey.masInformacion")}
                    aria-expanded={mostrarInfo}
                >
                    ?
                </button>
            </div>
            {mostrarInfo && (
                <div
                    role="region"
                    aria-label={t("passkey.ventajas")}
                    style={{
                        marginTop: "0.75rem",
                        padding: "0.75rem",
                        background: "var(--color-fondo-sutil, #f5f7ff)",
                        border: "1px solid var(--color-borde, #d0d5e8)",
                        borderRadius: "0.375rem",
                        fontSize: "0.8125rem",
                        color: "var(--color-texto-primario)",
                        lineHeight: "1.5",
                    }}
                >
                    <strong style={{ display: "block", marginBottom: "0.375rem" }}>{t("passkey.porQueUsarUnaPasskey")}</strong>
                    <ul style={{ margin: 0, paddingLeft: "1.25rem" }}>
                        <li>{t("passkey.sinContrasena")}</li>
                        <li>{t("passkey.protegidaPorTuDispositivo")}</li>
                        <li>{t("passkey.resistenteAlPhishing")}</li>
                        <li>{t("passkey.inicioMasRapido")}</li>
                    </ul>
                </div>
            )}
            {estado === "error" && (
                <p style={{ color: "var(--color-error, red)", marginTop: "0.5rem", fontSize: "0.875rem" }}>
                    {t("passkey.noSePudoAutenticar")}
                </p>
            )}
        </div>
    );
};
