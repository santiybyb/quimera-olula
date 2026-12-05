import { useEffect, useState, useSyncExternalStore } from "react";
import { AvatarPersonalizado, TipoAvatar } from "./diseño.ts";
import { claveAvatar } from "./dominio.ts";
import { getAvatares, getImagenAvatar } from "./infraestructura.ts";

/**
 * Lista de avatares personalizados de la sesión: se pide una vez (`GET /auth/avatar`) y se
 * comparte entre todos los componentes. Al cambiar un avatar hay que llamar a `invalidarAvatares`.
 */
type Almacen = { lista: Map<string, AvatarPersonalizado>; version: number };

let almacen: Almacen = { lista: new Map(), version: 0 };
let pedida: Promise<void> | null = null;
const oyentes = new Set<() => void>();

const publicar = (lista: AvatarPersonalizado[]) => {
    almacen = {
        lista: new Map(lista.map((a) => [claveAvatar(a.tipo, a.id), a])),
        version: almacen.version + 1,
    };
    oyentes.forEach((o) => o());
};

export const cargarAvatares = (): Promise<void> => {
    if (!pedida) {
        pedida = getAvatares()
            .then(publicar)
            // Sin sesión o sin servidor: se queda lo que hubiera (avatares por defecto).
            .catch(() => undefined);
    }
    return pedida;
};

/** Vuelve a pedir la lista (tras cambiar un avatar o al cambiar de usuario). */
export const invalidarAvatares = (): Promise<void> => {
    pedida = null;
    return cargarAvatares();
};

/** Vacía la lista en memoria (al cerrar sesión o en las pruebas). */
export const olvidarAvatares = () => {
    pedida = null;
    publicar([]);
};

const suscribir = (oyente: () => void) => {
    oyentes.add(oyente);
    return () => {
        oyentes.delete(oyente);
    };
};

const instantanea = () => almacen;

export const useAvatares = (): Map<string, AvatarPersonalizado> => {
    const { lista } = useSyncExternalStore(suscribir, instantanea);
    useEffect(() => {
        void cargarAvatares();
    }, []);
    return lista;
};

/** El avatar personalizado de un usuario o grupo; undefined si no lo ha personalizado. */
export const useAvatar = (tipo: TipoAvatar, id: string): AvatarPersonalizado | undefined =>
    useAvatares().get(claveAvatar(tipo, id));

/** Url (de blob) de la imagen del avatar; null si no tiene imagen o aún no ha llegado. */
export const useImagenAvatar = (
    avatar: AvatarPersonalizado | undefined,
    miniatura = true,
): string | null => {
    const [resuelta, setResuelta] = useState<{ clave: string; url: string | null } | null>(null);
    const version = avatar?.version ?? null;
    const clave = avatar && version ? `${avatar.tipo}:${avatar.id}:${version}:${miniatura}` : "";

    useEffect(() => {
        if (!avatar || !version) return;
        let vigente = true;
        void getImagenAvatar(avatar.tipo, avatar.id, version, miniatura).then(
            (url) => vigente && setResuelta({ clave, url }),
        );
        return () => {
            vigente = false;
        };
    }, [avatar, version, miniatura, clave]);

    return clave && resuelta?.clave === clave ? resuelta.url : null;
};
