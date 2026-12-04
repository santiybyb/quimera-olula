import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { EstadoRegistro } from "../diseño.ts";
import { ErrorRegistro, getEstadoRegistro, postVerificar } from "../infraestructura.ts";
import estilos from "../registro/Registro.module.css";
import { tRegistro, useTRegistro } from "#/saas_registro/i18n/index.ts";

const INTERVALO_MS = 2000;

const MENSAJES: Record<string, string> = {
    get provisionando() { return tRegistro("verificar.provisionando"); },
    get activo() { return tRegistro("verificar.activo"); },
    get error() { return tRegistro("verificar.error"); },
};

/**
 * Destino del enlace del correo de verificación: confirma el email (lo que lanza
 * la creación de la empresa) y muestra el progreso hasta que está lista.
 */
export const VerificarRegistro = () => {
    const t = useTRegistro();
    const [params] = useSearchParams();
    const token = params.get("token") ?? "";
    const [estado, setEstado] = useState<EstadoRegistro | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token) {
            setError(tRegistro("verificar.enlaceNoValido"));
            return;
        }
        postVerificar(token)
            .then(setEstado)
            .catch((e) => setError(e instanceof ErrorRegistro ? e.message : tRegistro("verificar.enlaceNoValido")));
    }, [token]);

    useEffect(() => {
        if (estado?.estado !== "provisionando") return;
        const temporizador = setTimeout(() => {
            getEstadoRegistro(token).then(setEstado).catch(() => undefined);
        }, INTERVALO_MS);
        return () => clearTimeout(temporizador);
    }, [estado, token]);

    const texto = error ?? (estado ? MENSAJES[estado.estado] ?? t("verificar.estado", { estado: estado.estado }) : t("verificar.comprobando"));

    return (
        <section className={estilos.login}>
            <div className="title"><h1>{t("verificar.activarCuenta")}</h1></div>
            <div className={estilos.loginForm}>
                <p role="status">{texto}</p>
                {estado?.estado === "activo" && (
                    <Link to="/login"><QBoton tamaño="mediano" ancho>{t("verificar.iniciarSesion")}</QBoton></Link>
                )}
                {error && <p><Link to="/registro">{t("verificar.volverAlRegistro")}</Link></p>}
            </div>
        </section>
    );
};
