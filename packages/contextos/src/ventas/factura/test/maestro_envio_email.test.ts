import { ContextoMaestroFactura, Factura } from "#/ventas/factura/diseño.ts";
import { facturaVacia } from "#/ventas/factura/dominio.ts";
import { EnvioEmail } from "#/ventas/factura/maestro/dominio.ts";
import { getMaquina } from "#/ventas/factura/maestro/maquina.ts";
import { listaActivaEntidadesInicial } from "@olula/lib/ListaActivaEntidades.js";
import { describe, expect, test } from "vitest";

// El envío en sí se prueba en #/comun/correo/documentos/test; aquí, que el
// maestro de facturas lo engancha y agrupa sus facturas por cliente.

const factura = (id: string, clienteId: string | null, nombre: string, idFiscal = ""): Factura => ({
    ...facturaVacia(),
    id,
    codigo: `F${id}`,
    cliente: { ...facturaVacia().cliente, cliente_id: clienteId, nombre_cliente: nombre, id_fiscal: idFiscal },
});

const contexto = (seleccionados: string[]): ContextoMaestroFactura => ({
    estado: "INICIAL",
    facturas: {
        ...listaActivaEntidadesInicial<Factura>(),
        lista: [
            factura("1", "C1", "Cliente C1"),
            factura("2", "C2", "Cliente C2"),
            factura("3", "C1", "Cliente C1 renombrado"),
            factura("4", null, "Ocasional", "B1"),
            factura("5", null, "Ocasional", "B1"),
        ],
    },
    seleccionados,
    envio: null,
});

describe("envío por email desde el maestro de facturas", () => {
    test("agrupa las facturas seleccionadas por cliente (id, o nombre + NIF sin id)", async () => {
        const c = (await EnvioEmail.iniciarEnvioEmail(contexto(["1", "2", "3", "4", "5"]))) as ContextoMaestroFactura;
        expect(c.estado).toBe("ENVIANDO_EMAIL");
        expect(c.envio?.grupos.map((g) => [g.nombre, g.documentos.map((d) => d.codigo)])).toEqual([
            ["Cliente C1", ["F1", "F3"]],
            ["Cliente C2", ["F2"]],
            ["Ocasional", ["F4", "F5"]],
        ]);
    });

    test("la máquina tiene los eventos y estados del envío", () => {
        const maquina = getMaquina();
        expect(maquina.INICIAL.envio_email_solicitado).toBe(EnvioEmail.iniciarEnvioEmail);
        expect(maquina.INICIAL.seleccionados_cambiados).toBe(EnvioEmail.seleccionadosCambiados);
        expect(maquina.ENVIANDO_EMAIL.correo_enviado).toBe(EnvioEmail.correoEnviado);
        expect(maquina.RESUMEN_ENVIO_EMAIL.resumen_envio_cerrado).toBe(EnvioEmail.resumenEnvioCerrado);
    });
});
