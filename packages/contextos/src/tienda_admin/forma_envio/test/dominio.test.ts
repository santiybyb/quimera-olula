import { describe, expect, test } from "vitest";
import { FormaEnvioTienda } from "#/tienda_admin/forma_envio/diseño.ts";
import {
    cambiosDeEdicion,
    edicionDeForma,
    metaNuevaFormaEnvio,
    nuevaFormaEnvioVacia,
    textoTipo,
} from "#/tienda_admin/forma_envio/dominio.ts";
import {
    cambiosFormaEnvioAApi,
    formaEnvioDesdeApi,
    nuevaFormaEnvioAApi,
} from "#/tienda_admin/forma_envio/infraestructura.ts";
import { menuTiendaAdmin } from "#/tienda_admin/menu.ts";
import { RouterFactoryTiendaAdmin } from "#/tienda_admin/router_factory.ts";
import { MaestroConDetalleFormaEnvio } from "#/tienda_admin/forma_envio/maestro/MaestroConDetalleFormaEnvio.tsx";

const forma = (extra: Partial<FormaEnvioTienda> = {}): FormaEnvioTienda => ({
    id: "4", websiteId: 1, codigo: "padres", nombre: "Recogida por los padres", descripcion: "",
    tipo: "RECOGIDA", orden: 2, activo: true, entregaPadres: true, ...extra,
});

describe("[tienda_admin-forma_envio-menu-01] Menú y ruta", () => {
    test("tienda_admin_forma_envio_menu_01_entrada_con_su_regla_y_ruta", () => {
        expect(menuTiendaAdmin["Tienda online/Formas de envío"]).toEqual({
            url: "/tienda_admin/forma_envio",
            regla: "tienda_admin.forma_envio",
        });
        expect(RouterFactoryTiendaAdmin.router["tienda_admin/forma_envio"]).toBe(MaestroConDetalleFormaEnvio);
    });
});

describe("[tienda_admin-forma_envio-maestro-01] Listado de formas de envío", () => {
    test("tienda_admin_forma_envio_maestro_01_tipo", () => {
        expect(textoTipo("DOMICILIO")).toBe("A domicilio");
        expect(textoTipo("RECOGIDA")).toBe("Recogida");
    });

    test("tienda_admin_forma_envio_maestro_01_convierte_desde_la_api", () => {
        expect(formaEnvioDesdeApi({
            id: 4, website_id: 1, codigo: "padres", nombre: "Recogida por los padres", descripcion: null,
            tipo: "RECOGIDA", orden: 2, activo: true, entrega_padres: true,
        })).toEqual(forma());
    });
});

describe("[tienda_admin-forma_envio-crear-01] Alta de forma de envío", () => {
    test("tienda_admin_forma_envio_crear_01_cuerpo_de_la_api", () => {
        const nueva = { ...nuevaFormaEnvioVacia(), codigo: " padres ", nombre: "Padres ", entregaPadres: true };
        expect(nuevaFormaEnvioAApi(1, nueva)).toEqual({
            website_id: 1, tipo: "RECOGIDA", codigo: "padres", nombre: "Padres",
            descripcion: null, entrega_padres: true,
        });
    });

    test("tienda_admin_forma_envio_crear_01_entrega_padres_solo_en_recogida", () => {
        const domicilio = { ...nuevaFormaEnvioVacia(), tipo: "DOMICILIO" as const, entregaPadres: true };
        expect(metaNuevaFormaEnvio.editable?.(domicilio, "entregaPadres")).toBe(false);
        expect(metaNuevaFormaEnvio.onChange?.(domicilio, "tipo", "RECOGIDA").entregaPadres).toBe(false);
        expect(nuevaFormaEnvioAApi(1, { ...domicilio, codigo: "casa", nombre: "Casa" }).entrega_padres).toBe(false);
        expect(nuevaFormaEnvioVacia().entregaPadres).toBe(false);
    });
});

describe("[tienda_admin-forma_envio-detalle-01] Edición de forma de envío", () => {
    test("tienda_admin_forma_envio_detalle_01_sin_cambios", () => {
        const f = forma();
        expect(cambiosDeEdicion(f, edicionDeForma(f))).toEqual({});
    });

    test("tienda_admin_forma_envio_detalle_01_solo_los_cambios", () => {
        const f = forma();
        const cambios = cambiosDeEdicion(f, { ...edicionDeForma(f), entregaPadres: false, activo: false, descripcion: " " });
        expect(cambios).toEqual({ entregaPadres: false, activo: false, descripcion: null });
        expect(cambiosFormaEnvioAApi(cambios)).toEqual({ entrega_padres: false, activo: false, descripcion: null });
    });

    test("tienda_admin_forma_envio_detalle_01_entrega_padres_no_se_envia_a_domicilio", () => {
        const f = forma({ tipo: "DOMICILIO", entregaPadres: false });
        expect(cambiosDeEdicion(f, { ...edicionDeForma(f), entregaPadres: true })).toEqual({});
    });
});
