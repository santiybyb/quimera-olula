import { RestAPI } from "@olula/lib/api/rest_api.ts";
import { AvatarPersonalizado, DeleteImagenAvatar, GetAvatares, PatchAvatar, PutImagenAvatar, TipoAvatar } from "./diseño.ts";
import { rutaEdicionAvatar, rutaImagenAvatar } from "./dominio.ts";
import ApiUrls from "../comun/urls.ts";

const urls = new ApiUrls();

interface AvatarApi {
    tipo: string;
    id: string;
    color: string | null;
    iniciales: string | null;
    version: string | null;
}

export const avatarDesdeApi = (a: AvatarApi): AvatarPersonalizado => ({
    tipo: a.tipo.toLowerCase() === "grupo" ? "grupo" : "usuario",
    id: a.id,
    color: a.color ?? null,
    iniciales: a.iniciales ?? null,
    version: a.version ?? null,
});

export const getAvatares: GetAvatares = async () => {
    const respuesta = await RestAPI.get<{ datos: AvatarApi[] }>(urls.AVATAR);
    return respuesta.datos.map(avatarDesdeApi);
};

/** `color` e `iniciales` vacíos van como null: automático. */
export const patchAvatar: PatchAvatar = async (tipo, id, cambios) => {
    await RestAPI.patch(
        rutaEdicionAvatar(tipo, id),
        { color: cambios.color || null, iniciales: cambios.iniciales || null },
        "Error al guardar el avatar",
    );
};

export const putImagenAvatar: PutImagenAvatar = async (tipo, id, imagen) => {
    const formulario = new FormData();
    formulario.append("imagen", imagen);
    await RestAPI.put(`${rutaEdicionAvatar(tipo, id)}/imagen`, formulario, "Error al subir la imagen");
};

export const deleteImagenAvatar: DeleteImagenAvatar = async (tipo, id) => {
    await RestAPI.delete(`${rutaEdicionAvatar(tipo, id)}/imagen`, "Error al quitar la imagen");
};

/**
 * Un `<img src>` no puede mandar el token de la sesión, así que la imagen se pide con
 * `RestAPI.blob` (lleva `Authorization`) y se pinta desde una url de blob. Se guarda por ruta
 * (que incluye `v=<version>`): cambiar la imagen cambia la ruta. null si no hay imagen.
 */
const imagenes = new Map<string, Promise<string | null>>();

export const getImagenAvatar = (
    tipo: TipoAvatar,
    id: string,
    version: string | null,
    miniatura = true,
): Promise<string | null> => {
    const ruta = rutaImagenAvatar(tipo, id, version, miniatura);
    let pedida = imagenes.get(ruta);
    if (!pedida) {
        pedida = RestAPI.blob(ruta)
            .then((blob) => URL.createObjectURL(blob))
            .catch(() => {
                imagenes.delete(ruta);
                return null;
            });
        imagenes.set(ruta, pedida);
    }
    return pedida;
};

/** Para las pruebas. */
export const vaciarCacheImagenesAvatar = () => imagenes.clear();
