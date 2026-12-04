import { Correo } from "#/comun/correo/diseño.ts";
import {
    anadirAdjuntos,
    correoDesdeInicial,
    correoParaEnviar,
    correoValido,
    direccionesNoValidas,
    documentoDesdeTexto,
    esDireccionValida,
    escaparHtml,
    htmlDesdeTexto,
    normalizarDirecciones,
    puedeEnviar,
    quitarAdjunto,
    separarDirecciones,
    tamanoLegible,
    tamanoTotal,
    validarCorreo,
} from "#/comun/correo/dominio.ts";
import { correoAFormData, remitenteCorreoDesdeApi } from "#/comun/correo/infraestructura.ts";
import { describe, expect, test } from "vitest";

const fichero = (nombre: string, contenido = "hola", lastModified = 1) =>
    new File([contenido], nombre, { type: "text/plain", lastModified });

const correo = (cambios: Partial<Correo> = {}): Correo => ({
    ...correoDesdeInicial(),
    para: "ana@local.test",
    ...cambios,
});

describe("correo: direcciones", () => {
    test("se separan por coma, punto y coma o espacios, sin vacíos", () => {
        expect(separarDirecciones("a@b.es, c@d.es;e@f.es  g@h.es\nI@j.com ,, ;")).toEqual(
            ["a@b.es", "c@d.es", "e@f.es", "g@h.es", "I@j.com"]);
        expect(separarDirecciones("   ")).toEqual([]);
        expect(normalizarDirecciones(" a@b.es;c@d.es ")).toBe("a@b.es, c@d.es");
    });

    test("formato de una dirección", () => {
        expect(esDireccionValida("ana@empresa.es")).toBe(true);
        expect(esDireccionValida("ana.perez+ventas@sub.empresa.com")).toBe(true);
        expect(esDireccionValida("ana")).toBe(false);
        expect(esDireccionValida("ana@empresa")).toBe(false);
        expect(esDireccionValida("@empresa.es")).toBe(false);
        expect(esDireccionValida("ana@@empresa.es")).toBe(false);
        expect(esDireccionValida("ana@empresa..es")).toBe(false);
        expect(direccionesNoValidas("ok@a.es, mal, otra@mal")).toEqual(["mal", "otra@mal"]);
    });

    test("Para es obligatorio; CC y CCO no", () => {
        expect(validarCorreo({ para: "", cc: "", cco: "" })).toEqual(
            { para: "Indica al menos un destinatario" });
        expect(validarCorreo({ para: "ana@a.es", cc: "", cco: "" })).toEqual({});
        expect(correoValido({ para: " , ", cc: "", cco: "" })).toBe(false);
    });

    test("las direcciones mal escritas se señalan en su campo", () => {
        expect(validarCorreo({ para: "ana@a.es, pepe", cc: "x@y", cco: "bien@b.es" })).toEqual({
            para: "Dirección no válida: pepe",
            cc: "Dirección no válida: x@y",
        });
        expect(validarCorreo({ para: "a, b", cc: "", cco: "" }).para).toBe(
            "Direcciones no válidas: a, b");
    });
});

describe("correo: cuerpo", () => {
    test("el texto por defecto se convierte en un párrafo por línea", () => {
        expect(documentoDesdeTexto("Hola\n\nAdiós")).toEqual({
            type: "doc",
            content: [
                { type: "paragraph", content: [{ type: "text", text: "Hola" }] },
                { type: "paragraph" },
                { type: "paragraph", content: [{ type: "text", text: "Adiós" }] },
            ],
        });
        expect(documentoDesdeTexto("")).toEqual({ type: "doc", content: [{ type: "paragraph" }] });
    });

    test("y en HTML escapado", () => {
        expect(htmlDesdeTexto("Hola <b>\r\nA & B")).toBe("<p>Hola &lt;b&gt;</p><p>A &amp; B</p>");
        expect(escaparHtml(`"'`)).toBe("&quot;&#39;");
    });
});

describe("correo: estado inicial y envío", () => {
    test("vacío por defecto, con la firma incluida", () => {
        expect(correoDesdeInicial()).toEqual({
            para: "", cc: "", cco: "", asunto: "", cuerpoHtml: "<p></p>", incluirFirma: true, adjuntos: [],
        });
    });

    test("con valores iniciales", () => {
        const adjunto = fichero("factura.pdf");
        expect(correoDesdeInicial({
            para: "a@b.es", cc: "c@d.es", asunto: "Email de prueba",
            cuerpo: "Esto es un email de prueba", adjuntos: [adjunto],
        })).toEqual({
            para: "a@b.es", cc: "c@d.es", cco: "", asunto: "Email de prueba",
            cuerpoHtml: "<p>Esto es un email de prueba</p>", incluirFirma: true, adjuntos: [adjunto],
        });
    });

    test("al enviar se normalizan las direcciones y la firma solo va si existe", () => {
        const remitente = { email: "yo@a.es", firma: "Yo\nOlula", configurado: true };
        expect(correoParaEnviar(correo({ para: "a@b.es;c@d.es", cc: " e@f.es " }), remitente))
            .toMatchObject({ para: "a@b.es, c@d.es", cc: "e@f.es", cco: "", incluirFirma: true });
        expect(correoParaEnviar(correo(), { ...remitente, firma: null }).incluirFirma).toBe(false);
        expect(correoParaEnviar(correo({ incluirFirma: false }), remitente).incluirFirma).toBe(false);
    });

    test("solo se puede enviar con el remitente configurado y sin otro envío en curso", () => {
        const remitente = { email: "yo@a.es", firma: null, configurado: true };
        expect(puedeEnviar(remitente, false)).toBe(true);
        expect(puedeEnviar(remitente, true)).toBe(false);
        expect(puedeEnviar({ ...remitente, configurado: false }, false)).toBe(false);
        expect(puedeEnviar(null, false)).toBe(false);
    });

    test("el remitente de la API: firma en blanco = sin firma", () => {
        expect(remitenteCorreoDesdeApi({ email: "yo@a.es", firma: "  ", configurado: true }))
            .toEqual({ email: "yo@a.es", firma: null, configurado: true });
        expect(remitenteCorreoDesdeApi({ email: null, firma: null, configurado: false }))
            .toEqual({ email: null, firma: null, configurado: false });
    });
});

describe("correo: adjuntos", () => {
    test("se añaden sin repetir y se quitan por posición", () => {
        const a = fichero("a.txt");
        const b = fichero("b.txt", "otro contenido");
        const conA = anadirAdjuntos([], [a]);
        const conAB = anadirAdjuntos(conA, [fichero("a.txt"), b]);
        expect(conAB.map((f) => f.name)).toEqual(["a.txt", "b.txt"]);
        expect(quitarAdjunto(conAB, 0)).toEqual([b]);
        expect(tamanoTotal(conAB)).toBe(a.size + b.size);
    });

    test("tamaño legible", () => {
        expect(tamanoLegible(0)).toBe("0 B");
        expect(tamanoLegible(512)).toBe("512 B");
        expect(tamanoLegible(1024)).toBe("1 KB");
        expect(tamanoLegible(1500)).toBe("1 KB");
        expect(tamanoLegible(12 * 1024 + 600)).toBe("13 KB");
        expect(tamanoLegible(3.44 * 1024 * 1024)).toBe("3,4 MB");
    });
});

describe("correo: FormData", () => {
    test("lleva los campos de la API y un 'adjuntos' por fichero", () => {
        const a = fichero("a.txt");
        const b = fichero("b.pdf", "pdf");
        const formData = correoAFormData(correo({
            para: "a@b.es, c@d.es", cc: "e@f.es", asunto: "Hola", cuerpoHtml: "<p>Hola</p>",
            incluirFirma: false, adjuntos: [a, b],
        }));
        expect(formData.get("para")).toBe("a@b.es, c@d.es");
        expect(formData.get("cc")).toBe("e@f.es");
        expect(formData.get("cco")).toBe("");
        expect(formData.get("asunto")).toBe("Hola");
        expect(formData.get("cuerpo")).toBe("<p>Hola</p>");
        expect(formData.get("incluir_firma")).toBe("false");
        const adjuntos = formData.getAll("adjuntos") as File[];
        expect(adjuntos.map((f) => f.name)).toEqual(["a.txt", "b.pdf"]);
    });

    test("incluir_firma va como texto 'true'", () => {
        expect(correoAFormData(correo()).get("incluir_firma")).toBe("true");
        expect(correoAFormData(correo()).getAll("adjuntos")).toEqual([]);
    });
});
