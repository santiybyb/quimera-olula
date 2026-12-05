import { QAvatar } from "@olula/componentes/atomos/qavatar.tsx";
import { QAviso } from "@olula/componentes/atomos/qaviso.tsx";
import { QBoton } from "@olula/componentes/atomos/qboton.tsx";
import { TONOS_AVATAR } from "@olula/componentes/atomos/avatar.ts";
import { ContextoError } from "@olula/lib/contexto.ts";
import { useModelo } from "@olula/lib/useModelo.ts";
import { useContext, useEffect, useId, useRef, useState } from "react";
import { useTAuth } from "../i18n/index.ts";
import { ErrorImagenAvatar, TipoAvatar } from "./diseño.ts";
import {
    ACCEPT_IMAGEN_AVATAR,
    cambiosAvatarVacios,
    cambiosDesdeAvatar,
    errorImagenAvatar,
    metaCambiosAvatar,
    normalizarInicialesAvatar,
} from "./dominio.ts";
import "./EditorAvatar.css";
import { deleteImagenAvatar, patchAvatar, putImagenAvatar } from "./infraestructura.ts";
import { invalidarAvatares, useAvatar, useImagenAvatar } from "./useAvatares.ts";

/**
 * Sección para cambiar el avatar de un usuario (el de la sesión, en Mi cuenta) o de un grupo:
 * imagen, color e iniciales, con vista previa. La imagen se sube o se quita al momento; color
 * e iniciales se guardan con su botón.
 */
export const EditorAvatar = ({
    tipo,
    id,
    nombre,
}: {
    tipo: TipoAvatar;
    id: string;
    nombre: string;
}) => {
    const t = useTAuth();
    const { intentar } = useContext(ContextoError);
    const avatar = useAvatar(tipo, id);
    const imagen = useImagenAvatar(avatar, false);
    const idIniciales = useId();
    const idColor = useId();
    const fichero = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<ErrorImagenAvatar | null>(null);
    const [ocupado, setOcupado] = useState(false);

    const guardado = cambiosDesdeAvatar(avatar);
    const { modelo, set, init, modificado } = useModelo(metaCambiosAvatar, cambiosAvatarVacios);

    useEffect(() => {
        init(guardado);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [avatar?.color, avatar?.iniciales, id]);

    const ejecutar = async (accion: () => Promise<void>) => {
        setOcupado(true);
        try {
            await intentar(async () => {
                await accion();
                await invalidarAvatares();
            });
        } finally {
            setOcupado(false);
        }
    };

    const subir = (archivo: File | undefined) => {
        if (!archivo) return;
        const fallo = errorImagenAvatar(archivo);
        setError(fallo);
        if (fallo) return;
        void ejecutar(() => putImagenAvatar(tipo, id, archivo));
    };

    const guardar = () =>
        ejecutar(() => patchAvatar(tipo, id, { ...modelo, iniciales: normalizarInicialesAvatar(modelo.iniciales) }));

    const origen = imagen
        ? t("avatar.origenImagen")
        : modelo.color
            ? t("avatar.origenColor")
            : t("avatar.origenAutomatico");
    const forma = tipo === "grupo" ? "cuadrado" : "circulo";
    const vista = {
        nombre,
        semilla: id,
        forma,
        color: modelo.color || undefined,
        iniciales: modelo.iniciales,
        imagen,
    } as const;

    return (
        <div className="EditorAvatar">
            <div className="editor-avatar-cuerpo">
                <div className="editor-avatar-vista">
                    <QAvatar {...vista} tamaño="xl" />
                    <span>{origen}</span>
                </div>
                <div className="editor-avatar-controles">
                    <div className="editor-avatar-grupo">
                        <span>{t("avatar.imagen")}</span>
                        <div className="editor-avatar-botones">
                            <input
                                ref={fichero}
                                className="editor-avatar-fichero"
                                type="file"
                                accept={ACCEPT_IMAGEN_AVATAR}
                                aria-label={t("avatar.subirImagen")}
                                tabIndex={-1}
                                onChange={(e) => {
                                    subir(e.target.files?.[0]);
                                    e.target.value = "";
                                }}
                            />
                            <QBoton deshabilitado={ocupado} onClick={() => fichero.current?.click()}>
                                {t("avatar.subirImagen")}
                            </QBoton>
                            <QBoton
                                variante="borde"
                                deshabilitado={ocupado || !avatar?.version}
                                onClick={() => ejecutar(() => deleteImagenAvatar(tipo, id))}
                            >
                                {t("avatar.quitarImagen")}
                            </QBoton>
                        </div>
                        <small>{t("avatar.ayudaImagen")}</small>
                        {error && <QAviso variante="error">{t(`avatar.error.${error}`)}</QAviso>}
                    </div>

                    <div className="editor-avatar-grupo">
                        <span id={idColor}>{t("avatar.color")}</span>
                        <div className="editor-avatar-colores" role="group" aria-labelledby={idColor}>
                            <button
                                type="button"
                                className="editor-avatar-auto"
                                aria-pressed={!modelo.color}
                                onClick={() => set({ ...modelo, color: "" })}
                            >
                                {t("avatar.automatico")}
                            </button>
                            {TONOS_AVATAR.map((tono) => (
                                <button
                                    key={tono}
                                    type="button"
                                    className="editor-avatar-color"
                                    data-tono={tono}
                                    aria-pressed={modelo.color === tono}
                                    aria-label={t(`avatar.tonos.${tono}`)}
                                    title={t(`avatar.tonos.${tono}`)}
                                    onClick={() => set({ ...modelo, color: tono })}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="editor-avatar-grupo">
                        <label htmlFor={idIniciales}>{t("avatar.iniciales")}</label>
                        <input
                            id={idIniciales}
                            className="editor-avatar-iniciales"
                            maxLength={2}
                            value={modelo.iniciales}
                            onChange={(e) => set({ ...modelo, iniciales: e.target.value.slice(0, 2) })}
                        />
                        <small>{t("avatar.ayudaIniciales")}</small>
                    </div>

                    {modificado && (
                        <div className="editor-avatar-botones">
                            <QBoton deshabilitado={ocupado} onClick={guardar}>
                                {t("avatar.guardar")}
                            </QBoton>
                            <QBoton variante="texto" deshabilitado={ocupado} onClick={() => init(guardado)}>
                                {t("avatar.descartar")}
                            </QBoton>
                        </div>
                    )}
                </div>
            </div>

            <div className="editor-avatar-previa">
                <strong>{t("avatar.asiSeVera")}</strong>
                <span className="fila">
                    <QAvatar {...vista} tamaño="sm" decorativo />
                    {t("avatar.menuUsuario")}
                </span>
                <span className="fila">
                    <QAvatar {...vista} tamaño="xs" decorativo />
                    {nombre}
                </span>
                <span className="fila">
                    <QAvatar {...vista} tamaño="xxs" decorativo />
                    10:00 {t("avatar.ejemploTarea")}
                </span>
            </div>
        </div>
    );
};
