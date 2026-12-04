import { DatosEnvioMailDocumento, ParteDocumento } from "#/comun/correo/documentos/diseño.ts";
import {
    agruparDocumentosPorParte,
    algunoEnviado,
    anotarResultado,
    asuntoCuerpoEnvioDocumentos,
    asuntoEnvioDocumentos,
    correoConPlantilla,
    correoConPlantillaVarios,
    correoInicialDocumentos,
    cuerpoEnvioDocumentos,
    DocumentoEnvioMail,
    DocumentoParaCorreo,
    envioMultiple,
    envioTerminado,
    grupoActual,
    iniciarEnvioDocumentos,
    nombrePdfDocumento,
    pdfDocumento,
    resolverGrupoActual,
    resumenEnvioDocumentos,
    sustituirAliasPlantilla,
} from "#/comun/correo/documentos/dominio.ts";
import { datosEnvioMailDocumentoDesdeApi } from "#/comun/correo/documentos/infraestructura.ts";
import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { afterEach, describe, expect, test } from "vitest";

afterEach(async () => {
    await cambiarIdioma("es");
    localStorage.clear();
});

const fecha = (iso: string) => formatearFechaString(iso);

// Los textos por defecto se prueban con los de factura; los de cada documento,
// en ventas/comun/test y compras/comun/test.
const factura = { tipo: "factura", prefijoPdf: "F_" } as const;

const correoInicialFacturas = (cargados: DocumentoParaCorreo[]) => correoInicialDocumentos(factura, cargados);
const correoInicialFactura = (datos: DatosEnvioMailDocumento, pdf: Blob) => correoInicialFacturas([{ datos, pdf }]);
const asuntoCuerpoEnvioFacturas = (datos: DatosEnvioMailDocumento[]) => asuntoCuerpoEnvioDocumentos("factura", datos);
const asuntoEnvioFacturas = (docs: DocumentoEnvioMail[]) => asuntoEnvioDocumentos("factura", docs);
const cuerpoEnvioFacturas = (nombre: string, docs: DocumentoEnvioMail[]) =>
    cuerpoEnvioDocumentos("factura", nombre, docs);

const datos: DatosEnvioMailDocumento = {
    para: "cliente@local.test",
    codigo: "2026A000020",
    fecha: "2026-02-11",
    nombre: "Cliente 1",
    contacto: "",
    plantilla: null,
    plantillaVarias: null,
};

describe("datosEnvioMailDocumentoDesdeApi", () => {
    test("nombre_cliente pasa a nombre", () => {
        expect(datosEnvioMailDocumentoDesdeApi({
            para: "cliente@local.test",
            codigo: "2026A000020",
            fecha: "2026-02-11",
            nombre_cliente: "Cliente 1",
        })).toEqual(datos);
    });

    test("en compras el nombre es nombre_proveedor", () => {
        expect(datosEnvioMailDocumentoDesdeApi({
            para: "p@local.test", codigo: "P1", fecha: "2026-02-11", nombre_proveedor: "Proveedor 1",
        }).nombre).toBe("Proveedor 1");
    });

    test("sin email ni nombre deja textos vacíos", () => {
        const leidos = datosEnvioMailDocumentoDesdeApi({
            para: null, codigo: "F1", fecha: "2026-02-11", nombre_cliente: null,
        });
        expect(leidos.para).toBe("");
        expect(leidos.nombre).toBe("");
    });
});

describe("datosEnvioMailDocumentoDesdeApi: contacto y plantillas", () => {
    test("mapea contacto, plantilla y plantilla_varias", () => {
        const leidos = datosEnvioMailDocumentoDesdeApi({
            para: "a@b.es", codigo: "F1", fecha: "2026-02-11", nombre_cliente: "C",
            contacto: "Ana",
            plantilla: { asunto: "Factura %CODIGO%", cuerpo: "Hola" },
            plantilla_varias: { asunto: "Facturas %CODIGO%", cuerpo: null },
        });
        expect(leidos.contacto).toBe("Ana");
        expect(leidos.plantilla).toEqual({ asunto: "Factura %CODIGO%", cuerpo: "Hola" });
        expect(leidos.plantillaVarias).toEqual({ asunto: "Facturas %CODIGO%", cuerpo: "" });
    });

    test("sin contacto ni plantillas (nulos o ausentes) quedan vacíos", () => {
        const base = { para: null, codigo: "F1", fecha: "2026-02-11", nombre_cliente: null };
        for (const api of [base, { ...base, contacto: null, plantilla: null, plantilla_varias: null }]) {
            const leidos = datosEnvioMailDocumentoDesdeApi(api);
            expect(leidos.contacto).toBe("");
            expect(leidos.plantilla).toBeNull();
            expect(leidos.plantillaVarias).toBeNull();
        }
    });
});

describe("sustituirAliasPlantilla", () => {
    const valores = { codigo: "F1", cliente: "Cliente 1", fecha: "11/02/2026", contacto: "Ana" };

    test("sustituye todas las apariciones de cada alias", () => {
        expect(sustituirAliasPlantilla("%CODIGO% %CODIGO% %CLIENTE% %FECHA% %CONTACTO% %CONTACTO%", valores))
            .toBe("F1 F1 Cliente 1 11/02/2026 Ana Ana");
    });

    test("deja el resto del texto y los alias desconocidos", () => {
        expect(sustituirAliasPlantilla("Hola %OTRO% 50%", valores)).toBe("Hola %OTRO% 50%");
    });

    test("los valores se insertan literalmente (sin patrones $ de replace)", () => {
        expect(sustituirAliasPlantilla("%CLIENTE%", { ...valores, cliente: "A $& B $1" })).toBe("A $& B $1");
    });

    test("un contacto vacío quita el alias", () => {
        expect(sustituirAliasPlantilla("Hola %CONTACTO%,", { ...valores, contacto: "" })).toBe("Hola ,");
    });
});

describe("plantilla «Facturas cliente» (una factura)", () => {
    const plantilla = {
        asunto: "Factura %CODIGO% de %FECHA%",
        cuerpo: "Estimado %CONTACTO% (%CLIENTE%):\r\n\r\nLe adjuntamos la factura %CODIGO% del %FECHA%.\nSaludos",
    };

    test("sustituye los alias en asunto y cuerpo y mantiene los saltos de línea", () => {
        const correo = correoConPlantilla(plantilla, datos, "Cliente 1", "Ana");
        expect(correo.asunto).toBe(`Factura 2026A000020 de ${fecha("2026-02-11")}`);
        expect(correo.cuerpo).toBe([
            "Estimado Ana (Cliente 1):",
            "",
            `Le adjuntamos la factura 2026A000020 del ${fecha("2026-02-11")}.`,
            "Saludos",
        ].join("\n"));
        expect(fecha("2026-02-11")).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    });

    test("correoInicialFactura usa la plantilla si la hay", () => {
        const inicial = correoInicialFactura({ ...datos, contacto: "Ana", plantilla }, new Blob());
        expect(inicial.asunto).toBe(`Factura 2026A000020 de ${fecha("2026-02-11")}`);
        expect(inicial.cuerpo).toMatch(/^Estimado Ana \(Cliente 1\):\n/);
        expect(inicial.para).toBe("cliente@local.test");
    });

    test("sin plantilla, los textos por defecto (aunque haya plantilla de varias)", () => {
        const sinPlantilla = { ...datos, plantillaVarias: { asunto: "VARIAS", cuerpo: "VARIAS" } };
        expect(asuntoCuerpoEnvioFacturas([sinPlantilla])).toEqual({
            asunto: "Factura 2026A000020",
            cuerpo: cuerpoEnvioFacturas("Cliente 1", [datos]),
        });
    });
});

describe("plantilla «Varias facturas cliente» (varias en un correo)", () => {
    const facturas = [
        { codigo: "F1", fecha: "2026-02-11" },
        { codigo: "F2", fecha: "2026-02-12" },
        { codigo: "F3", fecha: "2026-02-13" },
    ];
    const plantilla = {
        asunto: "Facturas %CODIGO% para %CLIENTE% %FECHA%",
        cuerpo: [
            "Hola %CONTACTO%,",
            "",
            "- %CODIGO% (%FECHA%) de %CLIENTE%",
            "Fecha: %FECHA%",
            "Un saludo %CODIGO%fin",
        ].join("\r\n"),
    };

    test("asunto: %CODIGO% es la lista de códigos con «, » y %FECHA% queda vacío", () => {
        expect(correoConPlantillaVarios(plantilla, facturas, "Cliente 1", "Ana").asunto)
            .toBe("Facturas F1, F2, F3 para Cliente 1 ");
    });

    test("cuerpo: cada línea con %CODIGO% o %FECHA% se repite por factura; el resto, una vez", () => {
        const { cuerpo } = correoConPlantillaVarios(plantilla, facturas, "Cliente 1", "Ana");
        expect(cuerpo).toBe([
            "Hola Ana,",
            "",
            `- F1 (${fecha("2026-02-11")}) de Cliente 1`,
            `- F2 (${fecha("2026-02-12")}) de Cliente 1`,
            `- F3 (${fecha("2026-02-13")}) de Cliente 1`,
            `Fecha: ${fecha("2026-02-11")}`,
            `Fecha: ${fecha("2026-02-12")}`,
            `Fecha: ${fecha("2026-02-13")}`,
            "Un saludo F1fin",
            "Un saludo F2fin",
            "Un saludo F3fin",
        ].join("\n"));
    });

    test("sin alias de factura, cada línea sale una vez", () => {
        const { cuerpo } = correoConPlantillaVarios({ asunto: "", cuerpo: "Hola %CLIENTE%\nAdiós" }, facturas, "C", "");
        expect(cuerpo).toBe("Hola C\nAdiós");
    });

    test("correoInicialFacturas la usa con el contacto y nombre del primero relleno", () => {
        const inicial = correoInicialFacturas(facturas.map((f, i) => ({
            datos: {
                ...datos,
                ...f,
                nombre: i === 0 ? "" : "Cliente 1",
                contacto: i === 0 ? "" : "Ana",
                plantillaVarias: plantilla,
            },
            pdf: new Blob(),
        })));
        expect(inicial.asunto).toBe("Facturas F1, F2, F3 para Cliente 1 ");
        expect(inicial.cuerpo).toMatch(/^Hola Ana,\n\n- F1 /);
        expect(inicial.adjuntos?.map((a) => a.name)).toEqual(["F_F1.pdf", "F_F2.pdf", "F_F3.pdf"]);
    });

    test("sin plantilla de varias, los textos por defecto (no usa la de una factura)", () => {
        const conSoloUna = facturas.map((f) => ({
            ...datos, ...f, plantilla: { asunto: "UNA %CODIGO%", cuerpo: "UNA" },
        }));
        expect(asuntoCuerpoEnvioFacturas(conSoloUna)).toEqual({
            asunto: "Facturas F1, F2, F3",
            cuerpo: cuerpoEnvioFacturas("Cliente 1", facturas),
        });
    });
});

describe("PDF adjunto", () => {
    test("se llama F_<codigo>.pdf y es application/pdf", () => {
        expect(nombrePdfDocumento("F_", "2026A000020")).toBe("F_2026A000020.pdf");
        const fichero = pdfDocumento(new Blob(["%PDF"]), "F_", "2026A000020");
        expect(fichero.name).toBe("F_2026A000020.pdf");
        expect(fichero.type).toBe("application/pdf");
        expect(fichero.size).toBe(4);
    });
});

describe("asunto", () => {
    test("una factura: Factura <codigo>", () => {
        expect(asuntoEnvioFacturas([datos])).toBe("Factura 2026A000020");
    });

    test("varias facturas: Facturas con los códigos separados por comas", () => {
        expect(asuntoEnvioFacturas([datos, { codigo: "2026A000021", fecha: "2026-02-12" }]))
            .toBe("Facturas 2026A000020, 2026A000021");
    });

    test("en inglés", async () => {
        await cambiarIdioma("en");
        expect(asuntoEnvioFacturas([datos])).toBe("Invoice 2026A000020");
    });
});

describe("cuerpo", () => {
    const facturas = [
        { codigo: "2026A000020", fecha: "2026-02-11" },
        { codigo: "2026A000021", fecha: "2026-02-12" },
    ];

    test("saludo al cliente y una línea por factura con código y fecha formateada", () => {
        expect(cuerpoEnvioFacturas("Cliente 1", facturas)).toBe([
            "Hola Cliente 1, le adjuntamos las siguientes facturas:",
            "",
            `- 2026A000020 (${fecha("2026-02-11")})`,
            `- 2026A000021 (${fecha("2026-02-12")})`,
        ].join("\n"));
    });

    test("la fecha sale en el formato de la aplicación (dd/mm/aaaa)", () => {
        expect(cuerpoEnvioFacturas("X", [facturas[0]])).toMatch(/\(\d{2}\/\d{2}\/\d{4}\)$/);
    });

    test("en inglés", async () => {
        await cambiarIdioma("en");
        expect(cuerpoEnvioFacturas("Customer 1", [facturas[0]])).toBe([
            "Hello Customer 1, please find attached the following invoices:",
            "",
            `- 2026A000020 (${fecha("2026-02-11")})`,
        ].join("\n"));
    });

    test("no escapa HTML (el modal escapa el texto plano)", () => {
        expect(cuerpoEnvioFacturas("A & B <SL>", [])).toContain("Hola A & B <SL>,");
    });
});

describe("correoInicialFactura", () => {
    test("rellena para, asunto, cuerpo y adjunta el PDF", () => {
        const inicial = correoInicialFactura(datos, new Blob(["%PDF"]));
        expect(inicial.para).toBe("cliente@local.test");
        expect(inicial.asunto).toBe("Factura 2026A000020");
        expect(inicial.cuerpo).toBe(cuerpoEnvioFacturas("Cliente 1", [datos]));
        expect(inicial.adjuntos?.map((f) => f.name)).toEqual(["F_2026A000020.pdf"]);
    });
});

describe("correoInicialFacturas (varias facturas del mismo cliente)", () => {
    const otra = { ...datos, codigo: "2026A000021", fecha: "2026-02-12" };

    test("un único correo con un PDF por factura, asunto y cuerpo de todas", () => {
        const inicial = correoInicialFacturas([
            { datos, pdf: new Blob(["%PDF"]) },
            { datos: otra, pdf: new Blob(["%PDF"]) },
        ]);
        expect(inicial.para).toBe("cliente@local.test");
        expect(inicial.asunto).toBe("Facturas 2026A000020, 2026A000021");
        expect(inicial.cuerpo).toBe(cuerpoEnvioFacturas("Cliente 1", [datos, otra]));
        expect(inicial.adjuntos?.map((f) => f.name)).toEqual(["F_2026A000020.pdf", "F_2026A000021.pdf"]);
    });

    test("con nombres distintos para el mismo cliente usa el de la primera", () => {
        const inicial = correoInicialFacturas([
            { datos, pdf: new Blob() },
            { datos: { ...otra, nombre: "Cliente renombrado" }, pdf: new Blob() },
        ]);
        expect(inicial.cuerpo).toMatch(/^Hola Cliente 1,/);
    });

    test("toma el primer destinatario y nombre que vengan rellenos", () => {
        const inicial = correoInicialFacturas([
            { datos: { ...datos, para: "", nombre: "" }, pdf: new Blob() },
            { datos: otra, pdf: new Blob() },
        ]);
        expect(inicial.para).toBe("cliente@local.test");
        expect(inicial.cuerpo).toMatch(/^Hola Cliente 1,/);
    });
});

interface Doc {
    id: string;
    codigo: string;
    parte: ParteDocumento;
}

const doc = (id: string, parteId: string | null, nombre: string, idFiscal = ""): Doc => ({
    id,
    codigo: `F${id}`,
    parte: { id: parteId, nombre, idFiscal },
});

const agrupar = (ids: string[], docs: Doc[]) => agruparDocumentosPorParte(ids, docs, (d) => d.parte);

describe("agruparDocumentosPorParte", () => {
    const lista = [
        doc("1", "C1", "Cliente 1"),
        doc("2", "C2", "Cliente 2"),
        doc("3", "C1", "Cliente 1 renombrado"),
        doc("4", null, "Ocasional", "B1"),
        doc("5", null, "Ocasional", "B1"),
        doc("6", null, "Otro ocasional", "B2"),
    ];

    test("un grupo por cliente/proveedor, en el orden de selección, con sus documentos", () => {
        const grupos = agrupar(["2", "1", "3"], lista);
        expect(grupos.map((g) => g.documentos.map((d) => d.id))).toEqual([["2"], ["1", "3"]]);
        expect(grupos.map((g) => g.nombre)).toEqual(["Cliente 2", "Cliente 1"]);
    });

    test("se agrupa por id aunque el nombre difiera; el nombre es el del primero", () => {
        const [grupo] = agrupar(["3", "1"], lista);
        expect(grupo.documentos).toEqual([{ id: "3", codigo: "F3" }, { id: "1", codigo: "F1" }]);
        expect(grupo.nombre).toBe("Cliente 1 renombrado");
    });

    test("sin cliente/proveedor registrado agrupa por nombre e id fiscal", () => {
        const grupos = agrupar(["4", "5", "6"], lista);
        expect(grupos.map((g) => g.documentos.map((d) => d.id))).toEqual([["4", "5"], ["6"]]);
    });

    test("ignora los ids que no están en la lista", () => {
        expect(agrupar(["99"], lista)).toEqual([]);
    });
});

describe("envío en serie", () => {
    const grupos = agrupar(["1", "2", "4"], [
        doc("1", "C1", "Cliente 1"),
        doc("2", "C2", "Cliente 2"),
        doc("4", null, "Ocasional"),
    ]);

    test("empieza por el primer grupo con todo pendiente", () => {
        const envio = iniciarEnvioDocumentos(grupos);
        expect(grupoActual(envio)?.nombre).toBe("Cliente 1");
        expect(envio.resultados).toEqual(["pendiente", "pendiente", "pendiente"]);
        expect(envioMultiple(envio)).toBe(true);
        expect(envioTerminado(envio)).toBe(false);
    });

    test("enviar, omitir y fallar avanzan y quedan anotados", () => {
        let envio = iniciarEnvioDocumentos(grupos);
        envio = resolverGrupoActual(envio, "enviado");
        expect(grupoActual(envio)?.nombre).toBe("Cliente 2");
        envio = resolverGrupoActual(envio, "omitido");
        envio = resolverGrupoActual(envio, "fallido");
        expect(envioTerminado(envio)).toBe(true);
        expect(grupoActual(envio)).toBeNull();
        expect(envio.resultados).toEqual(["enviado", "omitido", "fallido"]);
        expect(algunoEnviado(envio)).toBe(true);
    });

    test("anotarResultado no avanza", () => {
        const envio = anotarResultado(iniciarEnvioDocumentos(grupos), "enviado");
        expect(envio.indice).toBe(0);
        expect(envio.resultados[0]).toBe("enviado");
    });

    test("el resumen reparte los grupos por resultado; los no tratados quedan pendientes", () => {
        const envio = resolverGrupoActual(iniciarEnvioDocumentos(grupos), "omitido");
        const resumen = resumenEnvioDocumentos(envio);
        expect(resumen.enviados).toEqual([]);
        expect(resumen.omitidos.map((g) => g.nombre)).toEqual(["Cliente 1"]);
        expect(resumen.fallidos).toEqual([]);
        expect(resumen.pendientes.map((g) => g.nombre)).toEqual(["Cliente 2", "Ocasional"]);
        expect(algunoEnviado(envio)).toBe(false);
    });
});
