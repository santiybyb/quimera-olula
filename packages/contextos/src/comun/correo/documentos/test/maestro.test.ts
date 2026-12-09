import { ContextoEnvioEmailMaestro, EstadoEnvioEmailMaestro, ParteDocumento } from "#/comun/correo/documentos/diseño.ts";
import { accionesEnvioEmailMaestro } from "#/comun/correo/documentos/maestro/dominio.ts";
import { maquinaEnvioEmailMaestro } from "#/comun/correo/documentos/maestro/maquina.ts";
import { describe, expect, test } from "vitest";

interface Doc {
    id: string;
    codigo: string;
    parte: ParteDocumento;
}

type Estado = EstadoEnvioEmailMaestro | "CREANDO";

type Contexto = {
    estado: Estado;
    docs: Doc[];
} & ContextoEnvioEmailMaestro;

const doc = (id: string, parteId: string): Doc => ({
    id,
    codigo: `D${id}`,
    parte: { id: parteId, nombre: `Parte ${parteId}`, idFiscal: "" },
});

const EnvioEmail = accionesEnvioEmailMaestro<Estado, Contexto, Doc>((c) => c.docs, (d) => d.parte);

const contexto = (seleccionados: string[]): Contexto => ({
    estado: "INICIAL",
    docs: [doc("1", "C1"), doc("2", "C2"), doc("3", "C1")],
    seleccionados,
    envio: null,
});

// Los procesadores del envío devuelven siempre un contexto (sin eventos encadenados).
const paso = async (
    fn: (c: Contexto, payload?: unknown) => Promise<unknown>,
    c: Contexto,
    payload?: unknown,
) => (await fn(c, payload)) as Contexto;

describe("envío por email desde un maestro", () => {
    const {
        seleccionadosCambiados,
        iniciarEnvioEmail,
        correoEnviado,
        correoOmitido,
        correoFallido,
        envioEmailCerrado,
        resumenEnvioCerrado,
    } = EnvioEmail;

    test("seleccionados_cambiados guarda los ids marcados", async () => {
        const c = await paso(seleccionadosCambiados, contexto([]), ["2", "1"]);
        expect(c.seleccionados).toEqual(["2", "1"]);
    });

    test("sin documentos seleccionados no empieza", async () => {
        const c = await paso(iniciarEnvioEmail, contexto([]));
        expect(c.estado).toBe("INICIAL");
        expect(c.envio).toBeNull();
    });

    test("un solo destinatario: un correo con todos sus documentos; al enviar se queda abierto", async () => {
        let c = await paso(iniciarEnvioEmail, contexto(["1", "3"]));
        expect(c.estado).toBe("ENVIANDO_EMAIL");
        expect(c.envio?.grupos.map((g) => g.documentos.map((d) => d.id))).toEqual([["1", "3"]]);

        c = await paso(correoEnviado, c);
        expect(c.estado).toBe("ENVIANDO_EMAIL");
        expect(c.envio?.resultados).toEqual(["enviado"]);

        c = await paso(envioEmailCerrado, c);
        expect(c.estado).toBe("INICIAL");
        expect(c.envio).toBeNull();
        expect(c.seleccionados).toEqual([]);
    });

    test("un solo destinatario cerrado sin enviar conserva la selección", async () => {
        let c = await paso(iniciarEnvioEmail, contexto(["1"]));
        c = await paso(envioEmailCerrado, c);
        expect(c.estado).toBe("INICIAL");
        expect(c.seleccionados).toEqual(["1"]);
    });

    test("varios destinatarios: avanza al enviar u omitir y termina en el resumen", async () => {
        let c = await paso(iniciarEnvioEmail, contexto(["1", "2", "3"]));
        expect(c.envio?.grupos).toHaveLength(2);

        c = await paso(correoEnviado, c);
        expect(c.estado).toBe("ENVIANDO_EMAIL");
        expect(c.envio?.indice).toBe(1);

        c = await paso(correoOmitido, c);
        expect(c.estado).toBe("RESUMEN_ENVIO_EMAIL");
        expect(c.envio?.resultados).toEqual(["enviado", "omitido"]);
        expect(c.seleccionados).toEqual([]);

        c = await paso(resumenEnvioCerrado, c);
        expect(c.estado).toBe("INICIAL");
        expect(c.envio).toBeNull();
    });

    test("varios destinatarios: un fallo de carga pasa al siguiente", async () => {
        let c = await paso(iniciarEnvioEmail, contexto(["1", "2"]));
        c = await paso(correoFallido, c);
        expect(c.estado).toBe("ENVIANDO_EMAIL");
        expect(c.envio?.resultados).toEqual(["fallido", "pendiente"]);
    });

    test("cancelar el resto va al resumen; sin nada enviado conserva la selección", async () => {
        let c = await paso(iniciarEnvioEmail, contexto(["1", "2"]));
        c = await paso(envioEmailCerrado, c);
        expect(c.estado).toBe("RESUMEN_ENVIO_EMAIL");
        expect(c.envio?.resultados).toEqual(["pendiente", "pendiente"]);
        expect(c.seleccionados).toEqual(["1", "2"]);
    });

    test("sin envío en curso, omitir o cerrar vuelven a INICIAL", async () => {
        const c = { ...contexto([]), estado: "ENVIANDO_EMAIL" as const };
        expect((await paso(correoOmitido, c)).estado).toBe("INICIAL");
        expect((await paso(envioEmailCerrado, c)).estado).toBe("INICIAL");
    });
});

describe("maquinaEnvioEmailMaestro", () => {
    test("engancha cada evento a su procesador", () => {
        const maquina = maquinaEnvioEmailMaestro(EnvioEmail);
        expect(maquina.INICIAL).toEqual({
            seleccionados_cambiados: EnvioEmail.seleccionadosCambiados,
            envio_email_solicitado: EnvioEmail.iniciarEnvioEmail,
        });
        expect(maquina.ENVIANDO_EMAIL).toEqual({
            correo_enviado: EnvioEmail.correoEnviado,
            correo_omitido: EnvioEmail.correoOmitido,
            correo_fallido: EnvioEmail.correoFallido,
            envio_email_cerrado: EnvioEmail.envioEmailCerrado,
        });
        expect(maquina.RESUMEN_ENVIO_EMAIL).toEqual({
            resumen_envio_cerrado: EnvioEmail.resumenEnvioCerrado,
        });
    });
});
