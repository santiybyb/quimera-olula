import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { explicacionActualizarArticulosProveedor, opcionesActualizarArticulosProveedor } from "../config/dominio.ts";
import { tCompras } from "../i18n/index.ts";
import { pestañasCompras } from "../informe/pestañas.tsx";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

/** Configuración, informes y artículos: los módulos sin test de idioma propio. */
describe("Compras en español e inglés", () => {
    test("opciones de la configuración en el idioma activo, con el valor guardado en español", async () => {
        expect(opcionesActualizarArticulosProveedor().map((o) => o.descripcion))
            .toEqual(["No actualizar", "Albaranes de proveedor", "Facturas de proveedor"]);
        await cambiarIdioma("en");
        const opciones = opcionesActualizarArticulosProveedor();
        expect(opciones.map((o) => o.valor)).toEqual(["No Actualizar", "Albaranes de proveedor", "Facturas de proveedor"]);
        expect(opciones.map((o) => o.descripcion)).not.toContain("No actualizar");
        expect(explicacionActualizarArticulosProveedor("No Actualizar"))
            .toBe(tCompras("config.explicacion.noActualizar"));
    });

    test("pestañas de informes en el idioma activo", async () => {
        expect(pestañasCompras().map((p) => p.titulo)).toEqual(["Pedidos", "Albaranes", "Facturas"]);
        await cambiarIdioma("en");
        expect(pestañasCompras().map((p) => p.titulo)).toEqual(["Orders", "Delivery notes", "Invoices"]);
    });

    test("textos de artículos en el idioma activo", async () => {
        expect(tCompras("articulo.maestro.sinStock")).toBe("Sin stock");
        await cambiarIdioma("en");
        expect(tCompras("articulo.maestro.sinStock")).toBe("No stock");
        expect(tCompras("articulo.detalle.verEnAlmacen")).toBe("View in warehouse");
    });
});
