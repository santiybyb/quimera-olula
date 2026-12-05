import { Modelo } from "@olula/lib/diseño.ts";

export type TipoAvatar = "usuario" | "grupo";

/** Avatar personalizado de un usuario o grupo. Sin él, se usa el de por defecto (iniciales y tono por hash). */
export interface AvatarPersonalizado {
    tipo: TipoAvatar;
    id: string;
    /** Nombre de tono; null = automático. */
    color: string | null;
    /** null = las del nombre. */
    iniciales: string | null;
    /** `actualizadoen` ISO si hay imagen, si no null. Va en la url de la imagen para cachearla. */
    version: string | null;
}

/** Lo que se edita del avatar. Cadena vacía = automático (en la API, null). */
export interface CambiosAvatar extends Modelo {
    color: string;
    iniciales: string;
}

/** Por qué no se admite una imagen. */
export type ErrorImagenAvatar = "formato" | "tamaño";

export type GetAvatares = () => Promise<AvatarPersonalizado[]>;

export type PatchAvatar = (tipo: TipoAvatar, id: string, cambios: CambiosAvatar) => Promise<void>;

export type PutImagenAvatar = (tipo: TipoAvatar, id: string, imagen: File) => Promise<void>;

export type DeleteImagenAvatar = (tipo: TipoAvatar, id: string) => Promise<void>;
