import { Entidad, Modelo } from "@olula/lib/diseño.ts";

export type TipoFormaEnvioTienda = "DOMICILIO" | "RECOGIDA";

export interface FormaEnvioTienda extends Entidad {
    id: string;
    websiteId: number;
    codigo: string;
    nombre: string;
    descripcion: string;
    tipo: TipoFormaEnvioTienda;
    orden: number;
    activo: boolean;
    entregaPadres: boolean;
}

export interface NuevaFormaEnvioTienda extends Modelo {
    tipo: TipoFormaEnvioTienda;
    codigo: string;
    nombre: string;
    descripcion: string;
    entregaPadres: boolean;
}

export interface EdicionFormaEnvioTienda extends Modelo {
    nombre: string;
    descripcion: string;
    orden: number;
    activo: boolean;
    entregaPadres: boolean;
}

export interface CambiosFormaEnvioTienda {
    nombre?: string;
    descripcion?: string | null;
    orden?: number;
    activo?: boolean;
    entregaPadres?: boolean;
}

export type GetFormasEnvio = (websiteId: number) => Promise<FormaEnvioTienda[]>;

export type GetFormaEnvio = (id: string) => Promise<FormaEnvioTienda>;

export type PostFormaEnvio = (websiteId: number, nueva: NuevaFormaEnvioTienda) => Promise<string>;

export type PatchFormaEnvio = (id: string, cambios: CambiosFormaEnvioTienda) => Promise<void>;
