import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { Suscripcion } from "../diseño.ts";
import { estadoVisible, etiquetaFiltroModulos, textoImportePeriodo, textoNombrePeriodicidad } from "../dominio.ts";
import { FacturasSuscripcion } from "../facturas/FacturasSuscripcion.tsx";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

const base: Suscripcion = {
    id: "s", planId: "negocio", periodicidad: "mensual", estado: "activa", inicioPeriodo: "2026-11-11",
    finPeriodo: "2026-12-11", finPrueba: null, impagadaDesde: null, cambioProgramado: null,
    cancelarAlFin: false, tieneMetodoPago: true, descuentoPct: "0.00", modulos: [], extras: {},
};

describe("Suscripción SaaS en español e inglés", () => {
    test("los estados se traducen al leerlos; el valor guardado no cambia", async () => {
        const prueba: Suscripcion = { ...base, estado: "prueba", finPrueba: "2026-12-01" };
        expect(estadoVisible(prueba).texto).toBe("En prueba hasta el 01/12/2026");
        await cambiarIdioma("en");
        expect(estadoVisible(prueba)).toEqual({ texto: "On trial until 01/12/2026", variante: "primario" });
        expect(prueba.estado).toBe("prueba");
        expect(textoNombrePeriodicidad("anual")).toBe("yearly");
    });

    test("las etiquetas de los filtros se traducen al leerlas", async () => {
        expect(etiquetaFiltroModulos.disponible).toBe("Para añadir");
        await cambiarIdioma("en");
        expect(etiquetaFiltroModulos.disponible).toBe("To add");
        expect(Object.keys(etiquetaFiltroModulos)).toEqual(["todos", "activo", "disponible", "otro_plan", "no_disponible"]);
    });

    test("importes por periodo en el idioma activo", async () => {
        expect(textoImportePeriodo("10.00", "mensual")).toMatch(/\/mes$/);
        await cambiarIdioma("en");
        expect(textoImportePeriodo("10.00", "anual")).toMatch(/\/year$/);
    });

    test("las facturas cambian de idioma en caliente", async () => {
        render(<FacturasSuscripcion facturas={[]} />);
        expect(screen.getByText("Facturas")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Invoices")).toBeInTheDocument();
    });
});
