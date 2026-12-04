import { RestAPI } from "@olula/lib/api/rest_api.ts";
import {
    CambiosConfiguracion,
    CambiosStoreView,
    GetWebsiteConfiguracion,
    PatchStoreView,
    PatchWebsiteConfiguracion,
    StoreViewConfiguracion,
    WebsiteConfiguracion,
} from "./diseño.ts";

const baseUrl = "/tienda_admin/website";

export interface StoreViewApi {
    id: number;
    codigo: string;
    nombre: string;
    idioma: string;
    dominio: string | null;
    url_base: string;
    defecto: boolean;
    activo: boolean;
}

export interface WebsiteConfiguracionApi {
    id: number;
    codigo: string;
    nombre: string;
    tpv_punto_venta_id: string | null;
    tpv_agente_id: string | null;
    usuario_notificaciones_id: string | null;
    store_views: StoreViewApi[];
}

export const storeViewDesdeApi = (api: StoreViewApi): StoreViewConfiguracion => ({
    id: api.id,
    codigo: api.codigo,
    nombre: api.nombre,
    idioma: api.idioma,
    dominio: api.dominio,
    urlBase: api.url_base,
    defecto: api.defecto,
    activo: api.activo,
});

export const websiteConfiguracionDesdeApi = (api: WebsiteConfiguracionApi): WebsiteConfiguracion => ({
    id: api.id,
    codigo: api.codigo,
    nombre: api.nombre,
    tpvPuntoVentaId: api.tpv_punto_venta_id,
    tpvAgenteId: api.tpv_agente_id,
    usuarioNotificacionesId: api.usuario_notificaciones_id,
    storeViews: api.store_views.map(storeViewDesdeApi),
});

export const cambiosStoreViewAApi = (c: CambiosStoreView) => ({
    ...(c.nombre !== undefined && { nombre: c.nombre }),
    ...(c.urlBase !== undefined && { url_base: c.urlBase }),
    ...(c.dominio !== undefined && { dominio: c.dominio }),
    ...(c.activo !== undefined && { activo: c.activo }),
});

export const cambiosConfiguracionAApi = (c: CambiosConfiguracion) => ({
    tpv_punto_venta_id: c.tpvPuntoVentaId,
    tpv_agente_id: c.tpvAgenteId,
    usuario_notificaciones_id: c.usuarioNotificacionesId,
});

export const getWebsiteConfiguracion: GetWebsiteConfiguracion = async (id) =>
    RestAPI.getItem<WebsiteConfiguracion, WebsiteConfiguracionApi>(
        `${baseUrl}/${id}`,
        websiteConfiguracionDesdeApi,
        "Error al cargar la configuración de la tienda",
    );

export const patchWebsiteConfiguracion: PatchWebsiteConfiguracion = async (id, cambios) => {
    await RestAPI.patch(
        `${baseUrl}/${id}`,
        cambiosConfiguracionAApi(cambios),
        "Error al guardar la configuración de la tienda",
    );
};

export const patchStoreView: PatchStoreView = async (websiteId, storeViewId, cambios) => {
    await RestAPI.patch(
        `${baseUrl}/${websiteId}/storeview/${storeViewId}`,
        cambiosStoreViewAApi(cambios),
        "Error al guardar la tienda",
    );
};
