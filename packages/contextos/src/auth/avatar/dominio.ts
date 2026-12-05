import { MetaModelo } from "@olula/lib/dominio.ts";
import { AvatarPersonalizado, CambiosAvatar, ErrorImagenAvatar, TipoAvatar } from "./diseño.ts";

/** Máximo de la imagen subida (el servidor lo vuelve a comprobar). */
export const TAMAÑO_MAX_IMAGEN_AVATAR = 2 * 1024 * 1024;

export const TIPOS_IMAGEN_AVATAR = ["image/png", "image/jpeg", "image/webp"];

/** Para el atributo `accept` del selector de fichero. */
export const ACCEPT_IMAGEN_AVATAR = TIPOS_IMAGEN_AVATAR.join(",");

export const cambiosAvatarVacios: CambiosAvatar = { color: "", iniciales: "" };

export const metaCambiosAvatar: MetaModelo<CambiosAvatar> = {
    campos: {
        color: { requerido: false },
        iniciales: { requerido: false },
    },
};

/** Comprueba tipo y tamaño en el cliente; null si se admite. */
export const errorImagenAvatar = (imagen: { size: number; type: string }): ErrorImagenAvatar | null => {
    if (!TIPOS_IMAGEN_AVATAR.includes(imagen.type)) return "formato";
    if (imagen.size > TAMAÑO_MAX_IMAGEN_AVATAR) return "tamaño";
    return null;
};

/** Iniciales tecleadas: como mucho 2 caracteres y en mayúsculas. */
export const normalizarInicialesAvatar = (texto: string): string => texto.trim().slice(0, 2).toUpperCase();

/** Del avatar guardado a lo que edita el formulario. */
export const cambiosDesdeAvatar = (avatar: AvatarPersonalizado | undefined): CambiosAvatar => ({
    color: avatar?.color ?? "",
    iniciales: avatar?.iniciales ?? "",
});

/** Ruta de la imagen (se pide con la sesión: ver `getImagenAvatar`). `t=64` pide la miniatura. */
export const rutaImagenAvatar = (
    tipo: TipoAvatar,
    id: string,
    version: string | null,
    miniatura = true,
): string => {
    const params = [miniatura ? "t=64" : "", version ? `v=${encodeURIComponent(version)}` : ""]
        .filter(Boolean)
        .join("&");
    return `/auth/avatar/${tipo}/${encodeURIComponent(id)}/imagen${params ? `?${params}` : ""}`;
};

/** Base de las rutas de edición: el usuario de la sesión o un grupo. */
export const rutaEdicionAvatar = (tipo: TipoAvatar, id: string): string =>
    tipo === "usuario" ? "/auth/mi_cuenta/avatar" : `/auth/grupo/${encodeURIComponent(id)}/avatar`;

/** Clave estable de un avatar en la lista (el tipo llega en mayúsculas o minúsculas según la API). */
export const claveAvatar = (tipo: string, id: string): string => `${tipo.toLowerCase()}:${id}`;
