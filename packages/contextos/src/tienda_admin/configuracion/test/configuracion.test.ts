import { beforeEach, describe, expect, test, vi } from "vitest";

const getItem = vi.fn();
const patch = vi.fn();

vi.mock("@olula/lib/api/rest_api.ts", () => ({
    RestAPI: {
        getItem: (...a: unknown[]) => getItem(...a),
        patch: (...a: unknown[]) => patch(...a),
    },
}));

const { cambiosDeEdicion, cambiosDeEdicionStoreView, edicionDeStoreView, edicionDeWebsite, urlBaseValida } =
    await import("#/tienda_admin/configuracion/dominio.ts");
const infra = await import("#/tienda_admin/configuracion/infraestructura.ts");

const api = {
    id: 1, codigo: "dulce_bebe", nombre: "Dulce Bebé",
    tpv_punto_venta_id: "PV1", tpv_agente_id: null, usuario_notificaciones_id: "ana",
    store_views: [{
        id: 7, codigo: "dulce_bebe", nombre: "Dulce Bebé", idioma: "es", dominio: null,
        url_base: "http://localhost:5173", defecto: true, activo: true,
    }],
};

describe("[tienda_admin-configuracion-01] Configuración del website activo", () => {
    beforeEach(() => {
        getItem.mockReset();
    });

    test("tienda_admin_configuracion_01_pide_el_website_activo", async () => {
        getItem.mockResolvedValue({});
        await infra.getWebsiteConfiguracion(1);
        expect(getItem.mock.calls[0][0]).toBe("/tienda_admin/website/1");
    });

    test("tienda_admin_configuracion_01_convierte_el_website", () => {
        expect(infra.websiteConfiguracionDesdeApi(api)).toEqual({
            id: 1, codigo: "dulce_bebe", nombre: "Dulce Bebé",
            tpvPuntoVentaId: "PV1", tpvAgenteId: null, usuarioNotificacionesId: "ana",
            storeViews: [{
                id: 7, codigo: "dulce_bebe", nombre: "Dulce Bebé", idioma: "es", dominio: null,
                urlBase: "http://localhost:5173", defecto: true, activo: true,
            }],
        });
    });
});

describe("[tienda_admin-configuracion-02] Guardar la configuración", () => {
    beforeEach(() => {
        patch.mockReset();
    });

    test("tienda_admin_configuracion_02_envia_los_tres_campos_y_vacio_como_null", async () => {
        const website = infra.websiteConfiguracionDesdeApi(api);
        const edicion = { ...edicionDeWebsite(website), tpvAgenteId: "AG1", usuarioNotificacionesId: "" };

        await infra.patchWebsiteConfiguracion(1, cambiosDeEdicion(edicion));

        expect(patch.mock.calls[0][0]).toBe("/tienda_admin/website/1");
        expect(patch.mock.calls[0][1]).toEqual({
            tpv_punto_venta_id: "PV1", tpv_agente_id: "AG1", usuario_notificaciones_id: null,
        });
    });

    test("tienda_admin_configuracion_02_sin_cambios_la_edicion_es_igual_a_la_inicial", () => {
        const website = infra.websiteConfiguracionDesdeApi(api);
        expect(cambiosDeEdicion(edicionDeWebsite(website))).toEqual({
            tpvPuntoVentaId: "PV1", tpvAgenteId: null, usuarioNotificacionesId: "ana",
        });
    });
});

describe("[tienda_admin-configuracion-04] Editar las tiendas (store views) del website", () => {
    beforeEach(() => {
        patch.mockReset();
    });

    const storeView = () => infra.websiteConfiguracionDesdeApi(api).storeViews[0];

    test("tienda_admin_configuracion_04_sin_cambios_no_envia_nada", () => {
        expect(cambiosDeEdicionStoreView(storeView(), edicionDeStoreView(storeView()))).toEqual({});
    });

    test("tienda_admin_configuracion_04_envia_solo_lo_cambiado_sin_barra_final_y_dominio_vacio_como_null", async () => {
        const original = { ...storeView(), dominio: "tienda.example.com" };
        const edicion = { ...edicionDeStoreView(original), urlBase: " http://localhost:5174/ ", dominio: " " };

        await infra.patchStoreView(1, 7, cambiosDeEdicionStoreView(original, edicion));

        expect(patch.mock.calls[0][0]).toBe("/tienda_admin/website/1/storeview/7");
        expect(patch.mock.calls[0][1]).toEqual({ url_base: "http://localhost:5174", dominio: null });
    });

    test.each(["http://localhost:5174", "https://tienda.example.com"])(
        "tienda_admin_configuracion_04_url_valida_%s", (url) => {
            expect(urlBaseValida(url)).toBe(true);
        });

    test.each(["", "localhost:5174", "ftp://tienda.example.com"])(
        "tienda_admin_configuracion_04_url_no_valida_%s", (url) => {
            expect(urlBaseValida(url)).not.toBe(true);
        });
});
