import { MetaModelo, stringNoVacio } from "@olula/lib/dominio.ts";
import {
    CambiosConfiguracion,
    CambiosStoreView,
    EdicionConfiguracion,
    EdicionStoreView,
    StoreViewConfiguracion,
    WebsiteConfiguracion,
} from "./diseño.ts";

export const edicionDeWebsite = (w: WebsiteConfiguracion): EdicionConfiguracion => ({
    tpvPuntoVentaId: w.tpvPuntoVentaId ?? "",
    tpvAgenteId: w.tpvAgenteId ?? "",
    usuarioNotificacionesId: w.usuarioNotificacionesId ?? "",
    nombreUsuarioNotificaciones: w.usuarioNotificacionesId ?? "",
});

export const metaEdicionConfiguracion: MetaModelo<EdicionConfiguracion> = {
    campos: {
        tpvPuntoVentaId: { tipo: "selector" },
        tpvAgenteId: { tipo: "selector" },
        usuarioNotificacionesId: {},
        nombreUsuarioNotificaciones: {},
    },
};

export const cambiosDeEdicion = (e: EdicionConfiguracion): CambiosConfiguracion => ({
    tpvPuntoVentaId: e.tpvPuntoVentaId || null,
    tpvAgenteId: e.tpvAgenteId || null,
    usuarioNotificacionesId: e.usuarioNotificacionesId || null,
});

const normalizarUrl = (url: string): string => url.trim().replace(/\/+$/, "");

export const urlBaseValida = (url: string): boolean | string =>
    /^https?:\/\/\S+$/.test(url.trim()) || "Tiene que empezar por http:// o https://";

export const edicionDeStoreView = (s: StoreViewConfiguracion): EdicionStoreView => ({
    nombre: s.nombre,
    urlBase: s.urlBase,
    dominio: s.dominio ?? "",
    activo: s.activo,
});

export const metaEdicionStoreView: MetaModelo<EdicionStoreView> = {
    campos: {
        nombre: { requerido: true, validacion: (m) => stringNoVacio(m.nombre.trim()) },
        urlBase: { requerido: true, validacion: (m) => urlBaseValida(m.urlBase) },
        dominio: {},
        activo: { tipo: "checkbox" },
    },
};

export const cambiosDeEdicionStoreView = (s: StoreViewConfiguracion, e: EdicionStoreView): CambiosStoreView => {
    const original = edicionDeStoreView(s);
    const cambios: CambiosStoreView = {};
    if (e.nombre.trim() !== original.nombre) cambios.nombre = e.nombre.trim();
    if (normalizarUrl(e.urlBase) !== original.urlBase) cambios.urlBase = normalizarUrl(e.urlBase);
    if (e.dominio.trim() !== original.dominio) cambios.dominio = e.dominio.trim() || null;
    if (e.activo !== original.activo) cambios.activo = e.activo;
    return cambios;
};
