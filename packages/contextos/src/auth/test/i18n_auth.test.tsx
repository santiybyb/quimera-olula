import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { OPCIONES_CADUCIDAD } from "../apikey/dominio.ts";
import { RevocarApiKey } from "../apikey/borrar/RevocarApiKey.tsx";
import { ApiKey } from "../apikey/diseño.ts";
import { textoEstadoEvento } from "../evento_cola/dominio.ts";
import { metaTablaUsuario } from "../usuario/dominio.ts";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Auth en español e inglés", () => {
    test("las columnas del maestro se traducen al leerlas", async () => {
        expect(metaTablaUsuario.map((c) => c.cabecera)).toEqual(["Nombre", "Grupo"]);
        await cambiarIdioma("en");
        expect(metaTablaUsuario.map((c) => c.cabecera)).toEqual(["Name", "Group"]);
    });

    test("opciones y estados: se traduce lo que se ve, el valor no cambia", async () => {
        await cambiarIdioma("en");
        expect(OPCIONES_CADUCIDAD[3]).toEqual({ valor: "365d", descripcion: "1 year" });
        expect(textoEstadoEvento("En curso")).toBe("In progress");
        expect(textoEstadoEvento("Otro")).toBe("Otro");
    });

    test("un componente cambia de idioma en caliente", async () => {
        const clave = { id: "1", nombre: "Portátil" } as ApiKey;
        render(<RevocarApiKey clave={clave} publicar={async () => {}} />);
        expect(screen.getByText("Revocar clave de API")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Revoke API key")).toBeInTheDocument();
    });
});
