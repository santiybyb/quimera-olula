import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../infraestructura.ts", async (original) => ({
    ...(await original<typeof import("../infraestructura.ts")>()),
    refrescarToken: vi.fn(),
    whoAmI: vi.fn(),
}));

import { comprobarToken, mensajeErrorLogin } from "../dominio.ts";
import * as infra from "../infraestructura.ts";

const guardarSesionCaducada = () => {
    localStorage.setItem("token-acceso", "viejo");
    localStorage.setItem("fecha-refresco", String(Date.now() - 60_000));
    localStorage.setItem("token-refresco", "refresco-viejo");
    localStorage.setItem("whoami", JSON.stringify({ permisos: [] }));
};

describe("sesión caducada", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("si el refresco falla se olvida la sesión guardada", async () => {
        guardarSesionCaducada();
        vi.mocked(infra.refrescarToken).mockRejectedValue(new Error("401"));

        await expect(comprobarToken()).rejects.toThrow("401");

        for (const clave of ["token-acceso", "token-refresco", "whoami"])
            expect(localStorage.getItem(clave)).toBeNull();
    });

    it("si el refresco va bien se renuevan token y whoami", async () => {
        guardarSesionCaducada();
        vi.mocked(infra.refrescarToken).mockResolvedValue({ tokenAcceso: "nuevo" } as never);
        vi.mocked(infra.whoAmI).mockResolvedValue({ usuario_id: "u" } as never);

        await comprobarToken();

        expect(localStorage.getItem("token-acceso")).toBe("nuevo");
        expect(localStorage.getItem("token-refresco")).toBe("refresco-viejo");
        expect(JSON.parse(localStorage.getItem("whoami")!)).toEqual({ usuario_id: "u" });
    });
});

describe("mensajeErrorLogin", () => {
    it("usa el texto plano que devuelve el servidor", () => {
        expect(mensajeErrorLogin({ nombre: "Error 404", descripcion: "Recurso no encontrado. Usuario: x\n" }))
            .toBe("Recurso no encontrado. Usuario: x");
    });

    it("saca el mensaje de un cuerpo JSON", () => {
        expect(mensajeErrorLogin({ descripcion: JSON.stringify({ detail: "Usuario bloqueado" }) }))
            .toBe("Usuario bloqueado");
    });

    it("sin respuesta del servidor avisa de la conexión", () => {
        expect(mensajeErrorLogin(new TypeError("Failed to fetch"))).toBe("No se puede conectar con el servidor.");
    });

    it("sin mensaje usa uno genérico", () => {
        expect(mensajeErrorLogin({ descripcion: "" })).toBe("No se ha podido iniciar sesión.");
        expect(mensajeErrorLogin(undefined)).toBe("No se ha podido iniciar sesión.");
    });
});
