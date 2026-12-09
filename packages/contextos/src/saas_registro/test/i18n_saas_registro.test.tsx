import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, test } from "vitest";
import { textoCtaPrueba } from "../landing/dominio.ts";
import { metaNuevoRegistro } from "../registro/registro.ts";
import { VerificarRegistro } from "../verificar/VerificarRegistro.tsx";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Registro SaaS en español e inglés", () => {
    test("los textos de la landing salen en el idioma activo", async () => {
        expect(textoCtaPrueba(30)).toBe("Prueba 30 días gratis");
        await cambiarIdioma("en");
        expect(textoCtaPrueba(30)).toBe("Try it free for 30 days");
        expect(textoCtaPrueba(0)).toBe("Create your company");
    });

    test("validaciones con datos en el idioma activo", async () => {
        const registro = {
            nombreEmpresa: "Acme", nif: "", nombre: "Ana", email: "ana@acme.es", contraseña: "corta", repetirContraseña: "corta",
        };
        const validar = metaNuevoRegistro.campos?.contraseña?.validacion;
        expect(validar?.(registro)).toBe("Al menos 8 caracteres");
        await cambiarIdioma("en");
        expect(validar?.(registro)).toBe("At least 8 characters");
    });

    test("la activación de la cuenta cambia de idioma en caliente", async () => {
        render(<MemoryRouter><VerificarRegistro /></MemoryRouter>);
        expect(await screen.findByText("El enlace no es válido")).toBeInTheDocument();
        expect(screen.getByText("Activar cuenta")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Activate account")).toBeInTheDocument();
        expect(screen.getByText("Back to sign-up")).toBeInTheDocument();
    });
});
