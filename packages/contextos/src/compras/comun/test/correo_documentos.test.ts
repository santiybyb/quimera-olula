import { DocumentoCorreo } from "#/comun/correo/documentos/diseño.ts";
import { correoInicialDocumentos } from "#/comun/correo/documentos/dominio.ts";
import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const { get, blob } = vi.hoisted(() => ({ get: vi.fn(), blob: vi.fn() }));

vi.mock("@olula/lib/api/rest_api.ts", () => ({ RestAPI: { get, blob } }));

const { parteDocumentoCompra } = await import("#/compras/comun/correo.ts");
const { documentoCorreoPedido } = await import("#/compras/pedido/enviar_email/correo.ts");
const { documentoCorreoAlbaran } = await import("#/compras/albaran/enviar_email/correo.ts");
const { documentoCorreoFactura } = await import("#/compras/factura/enviar_email/correo.ts");
const maquinaPedido = (await import("#/compras/pedido/maestro/maquina.ts")).getMaquina;
const maquinaAlbaran = (await import("#/compras/albaran/maestro/maquina.ts")).getMaquina;
const maquinaFactura = (await import("#/compras/factura/maestro/maquina.ts")).getMaquina;

afterEach(async () => {
    await cambiarIdioma("es");
});

interface Caso {
    nombre: string;
    documento: DocumentoCorreo;
    url: string;
    pdf: string;
    asunto: [string, string];
    asuntoVarios: [string, string];
    saludo: [string, string];
    maquina: () => Record<string, Record<string, unknown>>;
}

const casos: Caso[] = [
    {
        nombre: "pedido", documento: documentoCorreoPedido, url: "/compras/pedido", pdf: "P_",
        asunto: ["Pedido X1", "Order X1"],
        asuntoVarios: ["Pedidos X1, X2", "Orders X1, X2"],
        saludo: ["Hola Proveedor 1, le adjuntamos los siguientes pedidos:", "Hello Proveedor 1, please find attached the following orders:"],
        maquina: maquinaPedido,
    },
    {
        nombre: "albarán", documento: documentoCorreoAlbaran, url: "/compras/albaran", pdf: "A_",
        asunto: ["Albarán X1", "Delivery note X1"],
        asuntoVarios: ["Albaranes X1, X2", "Delivery notes X1, X2"],
        saludo: ["Hola Proveedor 1, le adjuntamos los siguientes albaranes:", "Hello Proveedor 1, please find attached the following delivery notes:"],
        maquina: maquinaAlbaran,
    },
    {
        nombre: "factura", documento: documentoCorreoFactura, url: "/compras/factura", pdf: "F_",
        asunto: ["Factura X1", "Invoice X1"],
        asuntoVarios: ["Facturas X1, X2", "Invoices X1, X2"],
        saludo: ["Hola Proveedor 1, le adjuntamos las siguientes facturas:", "Hello Proveedor 1, please find attached the following invoices:"],
        maquina: maquinaFactura,
    },
];

const datosApi = (codigo: string, fecha: string) => ({
    datos: {
        para: "proveedor@local.test", codigo, fecha, nombre_proveedor: "Proveedor 1",
        contacto: null,
        plantilla: { asunto: "Doc %CODIGO% de %CLIENTE%", cuerpo: "Hola %CONTACTO%" },
        plantilla_varias: null,
    },
});

describe.each(casos)("envío por correo: $nombre de compra", (caso) => {
    beforeEach(() => {
        get.mockReset();
        blob.mockReset();
        get.mockImplementation(async (url: string) =>
            url.includes("/7/") ? datosApi("X1", "2026-02-11") : datosApi("X2", "2026-02-12"));
        blob.mockResolvedValue(new Blob(["%PDF"]));
    });

    const cargar = async (ids: string[]) => Promise.all(ids.map(async (id) => ({
        datos: await caso.documento.getDatosEnvioMail(id),
        pdf: await caso.documento.getReport(id),
    })));

    test("pide los datos a …/<id>/envio_mail y el PDF a …/<id>/report; el nombre es el del proveedor", async () => {
        const datos = await caso.documento.getDatosEnvioMail("7");
        await caso.documento.getReport("7");
        expect(get).toHaveBeenCalledWith(`${caso.url}/7/envio_mail`, expect.any(String));
        expect(blob).toHaveBeenCalledWith(`${caso.url}/7/report`, expect.any(String));
        expect(datos).toMatchObject({ para: "proveedor@local.test", codigo: "X1", nombre: "Proveedor 1" });
    });

    test("uno con plantilla: %CLIENTE% es el proveedor", async () => {
        const inicial = correoInicialDocumentos(caso.documento, await cargar(["7"]));
        expect(inicial.asunto).toBe("Doc X1 de Proveedor 1");
        expect(inicial.adjuntos?.map((a) => a.name)).toEqual([`${caso.pdf}X1.pdf`]);
    });

    test("varios sin plantilla de varios: textos por defecto en plural", async () => {
        const inicial = correoInicialDocumentos(caso.documento, await cargar(["7", "8"]));
        expect(inicial.asunto).toBe(caso.asuntoVarios[0]);
        expect(inicial.cuerpo).toBe([
            caso.saludo[0], "",
            `- X1 (${formatearFechaString("2026-02-11")})`,
            `- X2 (${formatearFechaString("2026-02-12")})`,
        ].join("\n"));
        expect(inicial.adjuntos?.map((a) => a.name)).toEqual([`${caso.pdf}X1.pdf`, `${caso.pdf}X2.pdf`]);
    });

    test("textos por defecto de uno, en español e inglés", async () => {
        get.mockImplementation(async () => ({ datos: { ...datosApi("X1", "2026-02-11").datos, plantilla: null } }));
        expect(correoInicialDocumentos(caso.documento, await cargar(["7"])).asunto).toBe(caso.asunto[0]);
        await cambiarIdioma("en");
        const inicial = correoInicialDocumentos(caso.documento, await cargar(["7"]));
        expect(inicial.asunto).toBe(caso.asunto[1]);
        expect(inicial.cuerpo?.split("\n")[0]).toBe(caso.saludo[1]);
    });

    test("el maestro tiene la multiselección y los estados del envío", () => {
        const maquina = caso.maquina();
        expect(maquina.INICIAL).toHaveProperty("seleccionados_cambiados");
        expect(maquina.INICIAL).toHaveProperty("envio_email_solicitado");
        expect(Object.keys(maquina.ENVIANDO_EMAIL)).toEqual(
            ["correo_enviado", "correo_omitido", "correo_fallido", "envio_email_cerrado"]);
        expect(Object.keys(maquina.RESUMEN_ENVIO_EMAIL)).toEqual(["resumen_envio_cerrado"]);
    });
});

describe("parteDocumentoCompra", () => {
    test("proveedor registrado: su id", () => {
        expect(parteDocumentoCompra({ proveedorId: "P1", nombreProveedor: "Proveedor 1", idFiscal: "B1" }))
            .toEqual({ id: "P1", nombre: "Proveedor 1", idFiscal: "B1" });
    });

    test("sin proveedor registrado: id null para agrupar por nombre y NIF", () => {
        expect(parteDocumentoCompra({ proveedorId: null, nombreProveedor: "X", idFiscal: "B2" }).id).toBeNull();
        expect(parteDocumentoCompra({ proveedorId: "", nombreProveedor: "X", idFiscal: "B2" }).id).toBeNull();
    });
});
