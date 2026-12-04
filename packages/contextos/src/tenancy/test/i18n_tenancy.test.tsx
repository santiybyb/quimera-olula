import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { BorrarClienteTenant } from "../clientes_tenant/borrar/BorrarClienteTenant.tsx";
import { tTenancy } from "../i18n/index.ts";
import { BorrarUsuarioTenant } from "../usuarios_tenant/borrar/BorrarUsuarioTenant.tsx";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Tenancy en español e inglés", () => {
    test("los textos con datos se traducen al idioma activo", async () => {
        expect(tTenancy("cliente.confirmarBorrado", { nombre: "Acme" }))
            .toBe("¿Está seguro de que desea borrar el cliente \"Acme\"?");
        await cambiarIdioma("en");
        expect(tTenancy("cliente.confirmarBorrado", { nombre: "Acme" }))
            .toBe("Are you sure you want to delete the customer \"Acme\"?");
        expect(tTenancy("usuario.errorAlCrear")).toBe("Error creating tenant user");
    });

    test("el borrado de un cliente cambia de idioma en caliente", async () => {
        const cliente = { id: "c1", nombre: "Acme", activo: true, cadenaConexionCifrada: "" };
        render(<BorrarClienteTenant cliente={cliente as never} publicar={async () => {}} />);
        expect(screen.getByText("Borrar cliente tenant")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Delete tenant customer")).toBeInTheDocument();
    });

    test("el borrado de un usuario cambia de idioma en caliente", async () => {
        const usuario = { id: "u1", nombre: "Ana", email: "ana@x.es", clienteId: "c1", activo: true };
        render(<BorrarUsuarioTenant usuario={usuario} publicar={async () => {}} />);
        expect(screen.getByText("¿Está seguro de que desea borrar el usuario \"Ana\"?")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Are you sure you want to delete the user \"Ana\"?")).toBeInTheDocument();
    });
});
