import { describe, expect, test } from "vitest";
import { criteriaDefecto } from "@olula/lib/dominio.ts";
import { ContextoMaestroPedidoTienda } from "#/tienda_admin/pedido/maestro/diseño.ts";
import { cambiarFiltros, cambiarWebsite } from "#/tienda_admin/pedido/maestro/maestro.ts";
import {
    criteriaPedidos,
    criteriaPedidosDefecto,
    filtroPedidos,
    filtrosPedidoTiendaIniciales,
    lineasDireccion,
    textoComprador,
    textoDocumento,
    textoEstadoPedido,
    urlDocumento,
    urlPedidoTienda,
    varianteEstadoPedido,
} from "#/tienda_admin/pedido/dominio.ts";
import { itemPedidoDesdeApi, pedidoDesdeApi, PedidoApi } from "#/tienda_admin/pedido/infraestructura.ts";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { ItemPedidoTienda } from "#/tienda_admin/pedido/diseño.ts";

const pedidoApi: PedidoApi = {
    id: 7,
    website_id: 1,
    estado: "CONVERTIDO",
    fecha: "2026-12-03T10:30:00",
    comprador: "Ana",
    email: "ana@x.es",
    total: 42.5,
    divisa: "EUR",
    forma_pago: "Pago en tienda",
    forma_envio: "Recogida",
    documento: { tipo: "pedido_venta", id: "15", codigo: "20260A000002" },
    error: null,
    telefono: "600000000",
    id_fiscal: null,
    direccion_facturacion: null,
    direccion_envio: { nombre_via: "Mayor", numero: "3", cod_postal: "28001", ciudad: "Madrid" },
    dedicatoria: "¡Felicidades!",
    neto: 35.12,
    total_iva: 7.38,
    lineas: [{ id: 3, referencia: "A1", descripcion: "Cuna", cantidad: 1, precio: 42.5, total: 42.5 }],
};

describe("[tienda_admin-pedido-01] Maestro de pedidos", () => {
    test("tienda_admin_pedido_01_ordena_por_fecha_descendente", () => {
        expect(criteriaPedidosDefecto.orden).toEqual(["fecha", "DESC"]);
    });

    test("tienda_admin_pedido_01_texto_del_comprador", () => {
        expect(textoComprador({ comprador: "Ana", email: "ana@x.es" })).toBe("Ana");
        expect(textoComprador({ comprador: null, email: "ana@x.es" })).toBe("ana@x.es");
        expect(textoComprador({ comprador: "", email: null })).toBe("Sin nombre");
    });

    test("tienda_admin_pedido_01_convierte_desde_api", () => {
        const item = itemPedidoDesdeApi(pedidoApi);
        expect(item.id).toBe("7");
        expect(item.websiteId).toBe(1);
        expect(item.formaPago).toBe("Pago en tienda");
        expect(item.documento).toEqual({ tipo: "pedido_venta", id: "15", codigo: "20260A000002" });
    });
});

describe("[tienda_admin-pedido-02] Filtros y estados", () => {
    test("tienda_admin_pedido_02_filtro_por_website_texto_y_estado", () => {
        expect(filtroPedidos({ websiteId: 1, texto: " Ana ", estado: "PAGADO" })).toEqual({
            and: [
                ["website_id", "=", "1"],
                { or: [["comprador", "~", "Ana"], ["email", "~", "Ana"], ["codigo_documento", "~", "Ana"]] },
                ["estado", "=", "PAGADO"],
            ],
        });
        expect(filtroPedidos(filtrosPedidoTiendaIniciales)).toEqual({ and: [] });
    });

    test("tienda_admin_pedido_02_criteria_conserva_orden_y_paginacion", () => {
        const criteria = criteriaPedidos({ websiteId: 2, texto: "", estado: "" }, criteriaDefecto);
        expect(criteria.orden).toEqual(criteriaDefecto.orden);
        expect(criteria.paginacion).toEqual(criteriaDefecto.paginacion);
    });

    test("tienda_admin_pedido_02_textos_y_variantes_de_estado", () => {
        expect(textoEstadoPedido("CONFIRMADO")).toBe("Confirmado");
        expect(varianteEstadoPedido("CONFIRMADO")).toBe("advertencia");
        expect(textoEstadoPedido("PAGADO")).toBe("Pagado");
        expect(varianteEstadoPedido("PAGADO")).toBe("primario");
        expect(textoEstadoPedido("CONVERTIDO")).toBe("En el ERP");
        expect(varianteEstadoPedido("CONVERTIDO")).toBe("exito");
        expect(textoEstadoPedido("ERROR_CONVERSION")).toBe("Error al pasar al ERP");
        expect(varianteEstadoPedido("ERROR_CONVERSION")).toBe("error");
    });

    test("tienda_admin_pedido_02_cambiar_filtro_vuelve_a_la_primera_pagina", async () => {
        const ctx = contexto(1);
        const criteria = { ...ctx.pedidos.criteria, paginacion: { ...ctx.pedidos.criteria.paginacion, pagina: 3 } };
        const resultado = await cambiarFiltros({ ...ctx, pedidos: { ...ctx.pedidos, criteria } }, { estado: "PAGADO" }) as ContextoMaestroPedidoTienda;
        expect(resultado.filtros.estado).toBe("PAGADO");
        expect(resultado.pedidos.criteria.paginacion.pagina).toBe(1);
    });
});

describe("[tienda_admin-pedido-03] Detalle del pedido", () => {
    test("tienda_admin_pedido_03_documento_pedido_de_venta", () => {
        const documento = { tipo: "pedido_venta", id: "15", codigo: "20260A000002" };
        expect(textoDocumento(documento)).toBe("Pedido 20260A000002");
        expect(urlDocumento(documento)).toBe("/ventas/pedido?id=15");
    });

    test("tienda_admin_pedido_03_documento_venta_tpv", () => {
        const documento = { tipo: "venta_tpv", id: "9", codigo: "T2026000009" };
        expect(textoDocumento(documento)).toBe("Venta TPV T2026000009");
        expect(urlDocumento(documento)).toBe("/tpv/venta?id=9");
    });

    test("tienda_admin_pedido_03_sin_documento", () => {
        expect(textoDocumento(null)).toBe("Sin documento");
        expect(urlDocumento(null)).toBeNull();
    });

    test("tienda_admin_pedido_03_lineas_de_direccion", () => {
        expect(lineasDireccion(pedidoApi.direccion_envio)).toEqual(["Mayor 3", "28001 Madrid"]);
        expect(lineasDireccion(null)).toEqual([]);
    });

    test("tienda_admin_pedido_03_convierte_el_detalle_desde_api", () => {
        const pedido = pedidoDesdeApi(pedidoApi);
        expect(pedido.dedicatoria).toBe("¡Felicidades!");
        expect(pedido.totalIva).toBe(7.38);
        expect(pedido.lineas).toEqual([
            { id: "3", referencia: "A1", descripcion: "Cuna", cantidad: 1, precio: 42.5, total: 42.5 },
        ]);
    });
});

const contexto = (websiteId: number | null, activo?: string): ContextoMaestroPedidoTienda => ({
    estado: "INICIAL",
    pedidos: listaActivaEntidadesInicial<ItemPedidoTienda>(activo, criteriaPedidosDefecto),
    filtros: { ...filtrosPedidoTiendaIniciales, websiteId },
});

describe("[tienda_admin-pedido-04] Abrir un pedido por URL", () => {
    test("tienda_admin_pedido_04_url_del_pedido", () => {
        expect(urlPedidoTienda("7")).toBe("/tienda_admin/pedido?id=7");
    });

    test("tienda_admin_pedido_04_mantiene_la_seleccion_al_cargar_el_website", async () => {
        const resultado = await cambiarWebsite(contexto(null, "7"), 1) as ContextoMaestroPedidoTienda;
        expect(resultado.pedidos.activo).toBe("7");
        expect(resultado.filtros.websiteId).toBe(1);
    });

    test("tienda_admin_pedido_04_quita_la_seleccion_al_cambiar_de_website", async () => {
        const resultado = await cambiarWebsite(contexto(1, "7"), 2) as ContextoMaestroPedidoTienda;
        expect(resultado.pedidos.activo).toBeUndefined();
    });
});
