import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { QTabla } from "@olula/componentes/atomos/qtabla.tsx";
import { useMaquina } from "@olula/componentes/hook/useMaquina.ts";
import { MetaTabla } from "@olula/componentes/index.js";
import { EmitirEvento } from "@olula/lib/diseño.ts";
import { useEffect } from "react";
import { RevocarApiKey } from "../borrar/RevocarApiKey.tsx";
import { ClaveCreada } from "../crear/ClaveCreada.tsx";
import { CrearApiKey } from "../crear/CrearApiKey.tsx";
import { ApiKey } from "../diseño.ts";
import "./MaestroApiKeys.css";
import { getMaquina } from "./maquina.ts";
import { tAuth, useTAuth } from "#/auth/i18n/index.ts";

const SIN_ORDEN: [string, "ASC" | "DESC"] = ["creada", "DESC"];

const metaTabla = (emitir: EmitirEvento): MetaTabla<ApiKey> => [
    { id: "nombre", get cabecera() { return tAuth("apikey.nombre"); }, estilo: "destacado" },
    { id: "creada", get cabecera() { return tAuth("apikey.creada"); }, tipo: "fecha" },
    { id: "caduca", get cabecera() { return tAuth("apikey.caduca"); }, tipo: "fecha" },
    {
        id: "caducada",
        get cabecera() { return tAuth("apikey.estado"); },
        render: (c: ApiKey) => (c.caducada ? tAuth("apikey.caducada") : tAuth("apikey.activa")),
    },
    {
        id: "acciones",
        cabecera: "",
        render: (c: ApiKey) => (
            <QBoton
                tamaño="pequeño"
                variante="texto"
                destructivo
                onClick={() => emitir("revocar_clave_solicitado", c)}
            >
                {tAuth("apikey.revocar")}
            </QBoton>
        ),
    },
];

/**
 * Claves de API del usuario que ha iniciado sesión: crearlas, verlas y revocarlas.
 * Se aparta de la plantilla maestro-detalle porque una clave no tiene detalle que
 * editar y el servidor devuelve la lista entera, sin filtros ni paginación.
 */
export const MaestroApiKeys = () => {
    const t = useTAuth();
    const { ctx, emitir } = useMaquina(getMaquina, {
        estado: "INICIAL",
        claves: null,
        claveNueva: null,
        claveARevocar: null,
    });

    const { estado, claves, claveNueva, claveARevocar } = ctx;

    useEffect(() => {
        emitir("recarga_de_claves_solicitada");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="MaestroApiKeys">
            <h2>{t("apikey.clavesDeApi")}</h2>
            <p className="explicacion">
                {t("apikey.explicacion")}
            </p>
            <div className="maestro-botones">
                <QBoton onClick={() => emitir("crear_clave_solicitado")}>{t("apikey.nuevaClave")}</QBoton>
            </div>
            {claves !== null && claves.length === 0 ? (
                <p className="vacio">{t("apikey.todaviaNoTienesClaves")}</p>
            ) : (
                <QTabla<ApiKey>
                    metaTabla={metaTabla(emitir)}
                    datos={claves ?? []}
                    cargando={claves === null}
                    orden={SIN_ORDEN}
                />
            )}

            {estado === "CREANDO" && <CrearApiKey publicar={emitir} />}
            {estado === "CREADA" && claveNueva && (
                <ClaveCreada clave={claveNueva} onCerrar={() => emitir("clave_nueva_cerrada")} />
            )}
            {estado === "REVOCANDO" && claveARevocar && (
                <RevocarApiKey clave={claveARevocar} publicar={emitir} />
            )}
        </div>
    );
};
