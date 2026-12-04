import { Modelo } from "@olula/lib/diseño.ts";

export interface StoreViewConfiguracion {
    id: number;
    codigo: string;
    nombre: string;
    idioma: string;
    dominio: string | null;
    urlBase: string;
    defecto: boolean;
    activo: boolean;
}

export interface WebsiteConfiguracion {
    id: number;
    codigo: string;
    nombre: string;
    tpvPuntoVentaId: string | null;
    tpvAgenteId: string | null;
    usuarioNotificacionesId: string | null;
    storeViews: StoreViewConfiguracion[];
}

export interface EdicionStoreView extends Modelo {
    nombre: string;
    urlBase: string;
    dominio: string;
    activo: boolean;
}

export interface CambiosStoreView {
    nombre?: string;
    urlBase?: string;
    dominio?: string | null;
    activo?: boolean;
}

export interface EdicionConfiguracion extends Modelo {
    tpvPuntoVentaId: string;
    tpvAgenteId: string;
    usuarioNotificacionesId: string;
    nombreUsuarioNotificaciones: string;
}

export interface CambiosConfiguracion {
    tpvPuntoVentaId: string | null;
    tpvAgenteId: string | null;
    usuarioNotificacionesId: string | null;
}

export type GetWebsiteConfiguracion = (id: number) => Promise<WebsiteConfiguracion>;

export type PatchWebsiteConfiguracion = (id: number, cambios: CambiosConfiguracion) => Promise<void>;

export type PatchStoreView = (websiteId: number, storeViewId: number, cambios: CambiosStoreView) => Promise<void>;
