import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { TabGeneral } from "../proyecto/detalle/TabGeneral.tsx";
import { getDescripcionEstado } from "../proyecto/diseño.ts";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Proyectos en español e inglés", () => {
    test("los estados se traducen al pintarlos; el valor guardado no cambia", async () => {
        expect(getDescripcionEstado("EN_CURSO")).toBe("En curso");
        await cambiarIdioma("en");
        expect(getDescripcionEstado("EN_CURSO")).toBe("In progress");
        expect(getDescripcionEstado("CANCELADO")).toBe("Cancelled");
    });

    test("el formulario del proyecto cambia de idioma en caliente", async () => {
        const uiProps = (campo: string) => ({ nombre: campo, valor: "", onChange: () => {} });
        render(<TabGeneral form={{ uiProps } as never} />);
        expect(screen.getByText("Fecha inicio")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Start date")).toBeInTheDocument();
    });
});
