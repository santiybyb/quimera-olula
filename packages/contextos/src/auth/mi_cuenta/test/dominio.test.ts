import { EnvioMail, MiCuenta } from "#/auth/mi_cuenta/diseño.ts";
import {
    envioMailCambiado,
    envioMailVacio,
    idiomaDesde,
    idiomaPorDefecto,
    marcadorPassword,
    opcionesIdioma,
    opcionesProtocolo,
    opcionesTipoAutenticacion,
    protocoloDesde,
    soloDigitosPuerto,
    tipoAutenticacionDesde,
} from "#/auth/mi_cuenta/dominio.ts";
import { envioMailAApi, envioMailDesdeApi, miCuentaAApi, miCuentaDesdeApi } from "#/auth/mi_cuenta/infraestructura.ts";
import { describe, expect, test } from "vitest";

const envioMailApi = {
    usuario: "validador@local.test",
    servidor: "smtp.local.test",
    puerto: "587",
    protocolo: "TLS",
    tipo_autenticacion: "Login",
    firma: "Validador\nOlula",
    password_guardada: true,
};

const api = {
    id: "validador",
    nombre: "Validador",
    email: "validador@local.test",
    idioma: "en",
    envio_mail: envioMailApi,
};

const envioMail: EnvioMail = {
    usuario: "validador@local.test",
    servidor: "smtp.local.test",
    puerto: "587",
    protocolo: "TLS",
    tipoAutenticacion: "Login",
    firma: "Validador\nOlula",
    passwordGuardada: true,
    password: "",
};

describe("mi cuenta", () => {
    test("por defecto el idioma es español", () => {
        expect(idiomaPorDefecto).toBe("es");
    });

    test("el combo ofrece Español e Inglés, en ese orden", () => {
        expect(opcionesIdioma()).toEqual([
            { valor: "es", descripcion: "Español" },
            { valor: "en", descripcion: "Inglés" },
        ]);
    });

    test("un idioma sin elegir o desconocido es español", () => {
        expect(idiomaDesde(null)).toBe("es");
        expect(idiomaDesde("fr")).toBe("es");
        expect(idiomaDesde("en")).toBe("en");
    });

    test("viene de la API", () => {
        expect(miCuentaDesdeApi(api)).toEqual<MiCuenta>({
            id: "validador",
            nombre: "Validador",
            email: "validador@local.test",
            idioma: "en",
            envioMail,
        });
        expect(miCuentaDesdeApi({ ...api, idioma: null }).idioma).toBe("es");
    });

    test("al guardar solo se manda el idioma, nunca nombre ni email", () => {
        expect(miCuentaAApi(miCuentaDesdeApi(api))).toEqual({ idioma: "en" });
    });
});

describe("mi cuenta: envío mail", () => {
    test("sin configurar llega con nulos y queda en blanco, sin contraseña guardada", () => {
        expect(envioMailDesdeApi({
            usuario: null,
            servidor: null,
            puerto: null,
            protocolo: null,
            tipo_autenticacion: null,
            firma: null,
            password_guardada: false,
        })).toEqual(envioMailVacio());
    });

    test("si la API no trae envio_mail, queda vacío", () => {
        expect(miCuentaDesdeApi({ ...api, envio_mail: undefined }).envioMail).toEqual(envioMailVacio());
        expect(miCuentaDesdeApi({ ...api, envio_mail: null }).envioMail).toEqual(envioMailVacio());
    });

    test("protocolo y tipo de autenticación desconocidos quedan sin elegir", () => {
        expect(protocoloDesde("STARTTLS")).toBeNull();
        expect(protocoloDesde("SSL")).toBe("SSL");
        expect(tipoAutenticacionDesde("CRAM-MD5")).toBeNull();
        expect(tipoAutenticacionDesde("Plain")).toBe("Plain");
        expect(envioMailDesdeApi({ ...envioMailApi, protocolo: "x", tipo_autenticacion: "y" }))
            .toMatchObject({ protocolo: null, tipoAutenticacion: null });
    });

    test("los combos ofrecen SSL/TLS/Otra y Plain/Login/Otra", () => {
        expect(opcionesProtocolo()).toEqual([
            { valor: "SSL", descripcion: "SSL" },
            { valor: "TLS", descripcion: "TLS" },
            { valor: "Otra", descripcion: "Otra" },
        ]);
        expect(opcionesTipoAutenticacion().map((opcion) => opcion.valor)).toEqual(["Plain", "Login", "Otra"]);
    });

    test("se manda a la API en snake_case; con la contraseña vacía no se manda (se mantiene la guardada)", () => {
        const enviado = envioMailAApi(envioMail);
        expect(enviado).toEqual({
            usuario: "validador@local.test",
            servidor: "smtp.local.test",
            puerto: "587",
            protocolo: "TLS",
            tipo_autenticacion: "Login",
            firma: "Validador\nOlula",
        });
        expect("password" in enviado).toBe(false);
        expect("password_guardada" in enviado).toBe(false);
    });

    test("una contraseña tecleada sí se manda", () => {
        expect(envioMailAApi({ ...envioMail, password: "s3creta" }).password).toBe("s3creta");
    });

    test("los textos vacíos se mandan como nulos", () => {
        expect(envioMailAApi(envioMailVacio())).toEqual({
            usuario: null,
            servidor: null,
            puerto: null,
            protocolo: null,
            tipo_autenticacion: null,
            firma: null,
        });
        expect(envioMailAApi({ ...envioMail, firma: "  \n " }).firma).toBeNull();
    });

    test("el puerto solo admite dígitos, como mucho 4 y sin separador de miles", () => {
        expect(soloDigitosPuerto("2525")).toBe("2525");
        expect(soloDigitosPuerto("2.525")).toBe("2525");
        expect(soloDigitosPuerto("58a7")).toBe("587");
        expect(soloDigitosPuerto("65535")).toBe("6553");
        expect(soloDigitosPuerto("")).toBe("");
    });

    test("teclear una contraseña cuenta como cambio", () => {
        expect(envioMailCambiado(envioMail, envioMail)).toBe(false);
        expect(envioMailCambiado({ ...envioMail, password: "x" }, envioMail)).toBe(true);
        expect(envioMailCambiado({ ...envioMail, puerto: "465" }, envioMail)).toBe(true);
    });

    test("el campo contraseña avisa solo si hay una guardada", () => {
        expect(marcadorPassword(envioMail)).toContain("guardada");
        expect(marcadorPassword({ ...envioMail, passwordGuardada: false })).toBe("");
    });
});

describe("mi cuenta en inglés", () => {
    test("el combo nombra los idiomas en el idioma activo", async () => {
        const { cambiarIdioma } = await import("@olula/lib/i18n/i18n.ts");
        await cambiarIdioma("en");
        expect(opcionesIdioma().map((opcion) => opcion.descripcion)).toEqual(["Spanish", "English"]);
        expect(opcionesProtocolo().map((opcion) => opcion.descripcion)).toEqual(["SSL", "TLS", "Other"]);
        await cambiarIdioma("es");
    });
});
