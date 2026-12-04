import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { Cubo } from "../cubo/diseño.ts";
import { miembroConocido, resumenFiltro } from "../cubo/dominio.ts";
import { RecargarCubo } from "../cubo/vistas/navegador/RecargarCubo.tsx";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Análisis en español e inglés", () => {
    test("el resumen de un filtro se compone en el idioma activo", async () => {
        expect(resumenFiltro(["C1", "C2", "C3", null], {})).toBe("C1, C2 y 2 más");
        await cambiarIdioma("en");
        expect(resumenFiltro(["C1", "C2", "C3", null], {})).toBe("C1, C2 and 2 more");
        expect(resumenFiltro(["C1", null], {})).toBe("C1, (no value)");
    });

    test("el miembro sin valor se etiqueta al pedirlo; el código no cambia", async () => {
        await cambiarIdioma("en");
        expect(miembroConocido(null, [])).toEqual({ codigo: null, etiqueta: "(no value)" });
    });

    test("un diálogo cambia de idioma en caliente", async () => {
        const cubo = { id: "ventas", descripcion: "Ventas" } as Cubo;
        render(<RecargarCubo cubo={cubo} avisoAutomatico onAceptar={() => {}} onCerrar={() => {}} />);
        expect(screen.getByText("La recarga se hace en segundo plano. Te avisamos al terminar.")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("The reload runs in the background. We will let you know when it finishes.")).toBeInTheDocument();
        expect(screen.getByText("Reload Ventas")).toBeInTheDocument();
    });
});
