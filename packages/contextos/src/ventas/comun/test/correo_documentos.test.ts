import { DocumentoCorreo } from "#/comun/correo/documentos/diseño.ts";
import { correoInicialDocumentos } from "#/comun/correo/documentos/dominio.ts";
import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { formatearFechaString } from "@olula/lib/dominio.ts";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const { get, blob } = vi.hoisted(() => ({ get: vi.fn(), blob: vi.fn() }));

vi.mock("@olula/lib/api/rest_api.ts", () => ({ RestAPI: { get, blob } }));

const { parteDocumentoVenta } = await import("#/ventas/comun/correo.ts");
const { documentoCorreoPresupuesto } = await import("#/ventas/presupuesto/enviar_email/correo.ts");
const { documentoCorreoPedido } = await import("#/ventas/pedido/enviar_email/correo.ts");
const { documentoCorreoAlbaran } = await import("#/ventas/albaran/enviar_email/correo.ts");
const { documentoCorreoFactura } = await import("#/ventas/factura/enviar_email/correo.ts");
const maquinaPresupuesto = (await import("#/ventas/presupuesto/maestro/maquina.ts")).getMaquina;
const maquinaPedido = (await import("#/ventas/pedido/maestro/maquina.ts")).getMaquina;
const maquinaAlbaran = (await import("#/ventas/albaran/maestro/maquina.ts")).getMaquina;
const maquinaFactura = (await import("#/ventas/factura/maestro/maquina.ts")).getMaquina;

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
        nombre: "presupuesto", documento: documentoCorreoPresupuesto, url: "/ventas/presupuesto", pdf: "PR_",
        asunto: ["Presupuesto X1", "Quote X1"],
        asuntoVarios: ["Presupuestos X1, X2", "Quotes X1, X2"],
        saludo: ["Hola Cliente 1, le adjuntamos los siguientes presupuestos:", "Hello Cliente 1, please find attached the following quotes:"],
        maquina: maquinaPresupuesto,
    },
    {
        nombre: "pedido", documento: documentoCorreoPedido, url: "/ventas/pedido", pdf: "P_",
        asunto: ["Pedido X1", "Order X1"],
        asuntoVarios: ["Pedidos X1, X2", "Orders X1, X2"],
        saludo: ["Hola Cliente 1, le adjuntamos los siguientes pedidos:", "Hello Cliente 1, please find attached the following orders:"],
        maquina: maquinaPedido,
    },
    {
        nombre: "albarán", documento: documentoCorreoAlbaran, url: "/ventas/albaran", pdf: "A_",
        asunto: ["Albarán X1", "Delivery note X1"],
        asuntoVarios: ["Albaranes X1, X2", "Delivery notes X1, X2"],
        saludo: ["Hola Cliente 1, le adjuntamos los siguientes albaranes:", "Hello Cliente 1, please find attached the following delivery notes:"],
        maquina: maquinaAlbaran,
    },
    {
        nombre: "factura", documento: documentoCorreoFactura, url: "/ventas/factura", pdf: "F_",
        asunto: ["Factura X1", "Invoice X1"],
        asuntoVarios: ["Facturas X1, X2", "Invoices X1, X2"],
        saludo: ["Hola Cliente 1, le adjuntamos las siguientes facturas:", "Hello Cliente 1, please find attached the following invoices:"],
        maquina: maquinaFactura,
    },
];

const datosApi = (codigo: string, fecha: string) => ({
    datos: {
        para: "cliente@local.test", codigo, fecha, nombre_cliente: "Cliente 1",
        contacto: null, plantilla: null, plantilla_varias: null,
    },
});

describe.each(casos)("envío por correo: $nombre de venta", (caso) => {
    beforeEach(() => {
        get.mockReset();
        blob.mockReset();
        get.mockImplementation(async (url: string) =>
            url.includes("/7/") ? datosApi("X1", "2026-02-11") : datosApi("X2", "2026-02-12"));
        blob.mockResolvedValue(new Blob(["%PDF"]));
    });

    test("pide los datos a …/<id>/envio_mail y el PDF a …/<id>/report", async () => {
        const datos = await caso.documento.getDatosEnvioMail("7");
        await caso.documento.getReport("7");
        expect(get).toHaveBeenCalledWith(`${caso.url}/7/envio_mail`, expect.any(String));
        expect(blob).toHaveBeenCalledWith(`${caso.url}/7/report`, expect.any(String));
        expect(datos).toMatchObject({ para: "cliente@local.test", codigo: "X1", nombre: "Cliente 1" });
    });

    const cargar = async (ids: string[]) => Promise.all(ids.map(async (id) => ({
        datos: await caso.documento.getDatosEnvioMail(id),
        pdf: await caso.documento.getReport(id),
    })));

    test("uno: asunto, saludo y PDF por defecto", async () => {
        const inicial = correoInicialDocumentos(caso.documento, await cargar(["7"]));
        expect(inicial.para).toBe("cliente@local.test");
        expect(inicial.asunto).toBe(caso.asunto[0]);
        expect(inicial.cuerpo).toBe([caso.saludo[0], "", `- X1 (${formatearFechaString("2026-02-11")})`].join("\n"));
        expect(inicial.adjuntos?.map((a) => a.name)).toEqual([`${caso.pdf}X1.pdf`]);
    });

    test("varios: asunto en plural y un PDF por documento", async () => {
        const inicial = correoInicialDocumentos(caso.documento, await cargar(["7", "8"]));
        expect(inicial.asunto).toBe(caso.asuntoVarios[0]);
        expect(inicial.cuerpo?.split("\n")).toHaveLength(4);
        expect(inicial.adjuntos?.map((a) => a.name)).toEqual([`${caso.pdf}X1.pdf`, `${caso.pdf}X2.pdf`]);
    });

    test("en inglés", async () => {
        await cambiarIdioma("en");
        expect(correoInicialDocumentos(caso.documento, await cargar(["7"])).asunto).toBe(caso.asunto[1]);
        const varios = correoInicialDocumentos(caso.documento, await cargar(["7", "8"]));
        expect(varios.asunto).toBe(caso.asuntoVarios[1]);
        expect(varios.cuerpo?.split("\n")[0]).toBe(caso.saludo[1]);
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

describe("parteDocumentoVenta", () => {
    const cliente = { cliente_id: "C1", nombre_cliente: "Cliente 1", id_fiscal: "B1", direccion_id: null, direccion: {} as never };

    test("cliente registrado: su id", () => {
        expect(parteDocumentoVenta({ cliente })).toEqual({ id: "C1", nombre: "Cliente 1", idFiscal: "B1" });
    });

    test("sin cliente registrado (id vacío o null): id null para agrupar por nombre y NIF", () => {
        expect(parteDocumentoVenta({ cliente: { ...cliente, cliente_id: "" } }).id).toBeNull();
        expect(parteDocumentoVenta({ cliente: { ...cliente, cliente_id: null } }).id).toBeNull();
    });
});
