import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { BorrarEmpresa } from "../empresa/borrar/BorrarEmpresa.tsx";
import { CrearEmpresa } from "../empresa/crear/CrearEmpresa.tsx";
import { Empresa } from "../empresa/diseño.ts";
import { tEmpresa } from "../i18n/index.ts";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Empresa en español e inglés", () => {
    test("textos con datos en el idioma activo", async () => {
        expect(tEmpresa("empresa.estaSeguroDeQueDeseaBorrar", { nombre: "ACME" })).toBe(
            "¿Está seguro de que desea borrar la empresa ACME?",
        );
        await cambiarIdioma("en");
        expect(tEmpresa("empresa.estaSeguroDeQueDeseaBorrar", { nombre: "ACME" })).toBe(
            "Are you sure you want to delete company ACME?",
        );
        expect(tEmpresa("config.configuracionDeEmpresa")).toBe("Company settings");
    });

    test("un componente cambia de idioma en caliente", async () => {
        const empresa = { id: "1", nombre: "ACME" } as Empresa;
        render(<BorrarEmpresa empresa={empresa} publicar={async () => {}} />);
        expect(screen.getByText("Borrar empresa")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Delete company")).toBeInTheDocument();
    });

    test("el alta de empresa en inglés", async () => {
        await cambiarIdioma("en");
        render(<CrearEmpresa publicar={async () => {}} />);
        expect(screen.getByText("Create company")).toBeInTheDocument();
        expect(screen.getByText("Administrator")).toBeInTheDocument();
    });
});
