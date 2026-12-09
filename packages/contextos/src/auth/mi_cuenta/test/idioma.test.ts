import { cambiarIdioma, idiomaActual } from "@olula/lib/i18n/i18n.ts";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const getMiCuenta = vi.fn();

vi.mock("../infraestructura.ts", async (original) => ({
    ...(await original<typeof import("../infraestructura.ts")>()),
    getMiCuenta: () => getMiCuenta(),
}));

const { olvidarIdiomaSincronizado, sincronizarIdiomaUsuario } = await import("../idioma.ts");
const { guardarMiCuenta } = await import("../infraestructura.ts");
const { envioMailVacio } = await import("../dominio.ts");

const cuenta = (idioma: "es" | "en") => (
    { id: "validador", nombre: "Validador", email: null, idioma, envioMail: envioMailVacio() });

beforeEach(() => {
    localStorage.setItem("token-refresco", "sesion-1");
    olvidarIdiomaSincronizado();
});

afterEach(async () => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    await cambiarIdioma("es");
});

describe("idioma del usuario", () => {
    test("al entrar se pone el idioma de Mi cuenta", async () => {
        getMiCuenta.mockResolvedValue(cuenta("en"));
        await sincronizarIdiomaUsuario();
        expect(idiomaActual()).toBe("en");
        expect(localStorage.getItem("olula.idioma")).toBe("en");
    });

    test("se lee una vez por sesión y otra vez si cambia de usuario", async () => {
        getMiCuenta.mockResolvedValue(cuenta("es"));
        await sincronizarIdiomaUsuario();
        await sincronizarIdiomaUsuario();
        expect(getMiCuenta).toHaveBeenCalledTimes(1);

        localStorage.setItem("token-refresco", "sesion-2");
        await sincronizarIdiomaUsuario();
        expect(getMiCuenta).toHaveBeenCalledTimes(2);
    });

    test("sin sesión no se pregunta al servidor", async () => {
        localStorage.clear();
        await sincronizarIdiomaUsuario();
        expect(getMiCuenta).not.toHaveBeenCalled();
    });

    test("si el servidor falla se queda el idioma guardado y se reintenta en la siguiente ruta", async () => {
        await cambiarIdioma("en");
        getMiCuenta.mockRejectedValueOnce(new Error("caído")).mockResolvedValueOnce(cuenta("es"));
        await sincronizarIdiomaUsuario();
        expect(idiomaActual()).toBe("en");
        await sincronizarIdiomaUsuario();
        expect(idiomaActual()).toBe("es");
    });

    test("al guardar Mi cuenta la interfaz cambia de idioma sin recargar", async () => {
        const fetch = vi.fn().mockImplementation(async () => new Response("{}", { status: 200 }));
        vi.stubGlobal("fetch", fetch);
        await guardarMiCuenta(cuenta("en"), cuenta("es"));
        expect(fetch).toHaveBeenCalledTimes(1);
        expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ idioma: "en" });
        expect(idiomaActual()).toBe("en");
    });

    test("si solo cambia el envío mail, se guarda solo eso y vuelve la cuenta sin la contraseña tecleada", async () => {
        const respuesta = {
            datos: {
                id: "validador", nombre: "Validador", email: null, idioma: "es",
                envio_mail: {
                    usuario: "yo", servidor: "smtp.local.test", puerto: "465", protocolo: "SSL",
                    tipo_autenticacion: "Plain", firma: null, password_guardada: true,
                },
            },
        };
        const fetch = vi.fn().mockImplementation(async () => new Response(JSON.stringify(respuesta), {
            status: 200, headers: { "content-type": "application/json" },
        }));
        vi.stubGlobal("fetch", fetch);
        const editada = {
            ...cuenta("es"),
            envioMail: { ...envioMailVacio(), usuario: "yo", servidor: "smtp.local.test", puerto: "465", password: "s3creta" },
        };
        const guardada = await guardarMiCuenta(editada, cuenta("es"));
        expect(fetch).toHaveBeenCalledTimes(1);
        expect(fetch.mock.calls[0][0]).toMatch(/\/auth\/mi_cuenta\/envio_mail$/);
        expect(fetch.mock.calls[0][1].method).toBe("PATCH");
        expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ usuario: "yo", password: "s3creta" });
        expect(guardada.envioMail).toMatchObject({ password: "", passwordGuardada: true, protocolo: "SSL" });
        expect(idiomaActual()).toBe("es");
    });

    test("si el servidor no acepta el cambio, el idioma no cambia", async () => {
        vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response("no", { status: 400 })));
        await expect(guardarMiCuenta(cuenta("en"), cuenta("es"))).rejects.toBeTruthy();
        expect(idiomaActual()).toBe("es");
    });
});
