import { ReciboCompra } from "#/tesoreria/recibo_compra/diseño.ts";
import {
    ESTADOS_RECIBO_COMPRA_DEFECTO,
    puedenAgruparseCompra,
    reciboCompraDesagrupable,
} from "#/tesoreria/recibo_compra/dominio.ts";
import { reciboCompraInicial } from "#/tesoreria/recibo_compra/detalle/detalle.ts";
import { describe, expect, test } from "vitest";

const recibo = (cambios: Partial<ReciboCompra> = {}): ReciboCompra => ({
    ...reciboCompraInicial(),
    id: "1",
    codigo: "F-0001-01",
    facturaId: "10",
    estado: "Emitido",
    proveedorId: "P1",
    divisaId: "EUR",
    ...cambios,
});

describe("agrupar recibos de pago", () => {
    test("emitidos o devueltos del mismo proveedor y divisa se agrupan", () => {
        expect(puedenAgruparseCompra([
            recibo(),
            recibo({ id: "2", estado: "Devuelto" }),
        ])).toBe(true);
    });

    test("uno solo también", () => {
        expect(puedenAgruparseCompra([recibo()])).toBe(true);
    });

    test("sin recibos no", () => {
        expect(puedenAgruparseCompra([])).toBe(false);
    });

    test("de otro proveedor no", () => {
        expect(puedenAgruparseCompra([recibo(), recibo({ id: "2", proveedorId: "P2" })])).toBe(false);
    });

    test("en otra divisa no", () => {
        expect(puedenAgruparseCompra([recibo(), recibo({ id: "2", divisaId: "USD" })])).toBe(false);
    });

    test("pagado, remesado o ya agrupado no", () => {
        expect(puedenAgruparseCompra([recibo({ estado: "Pagado" })])).toBe(false);
        expect(puedenAgruparseCompra([recibo({ estado: "Remesado" })])).toBe(false);
        expect(puedenAgruparseCompra([recibo({ estado: "Agrupado", grupoId: "9" })])).toBe(false);
    });
});

describe("deshacer un grupo de recibos de pago", () => {
    const grupo = (cambios: Partial<ReciboCompra> = {}) =>
        recibo({ codigo: "GRP000000001", facturaId: null, ...cambios });

    test("un grupo emitido se deshace", () => {
        expect(reciboCompraDesagrupable(grupo())).toBe(true);
    });

    test("un grupo pagado o devuelto no", () => {
        expect(reciboCompraDesagrupable(grupo({ estado: "Pagado" }))).toBe(false);
        expect(reciboCompraDesagrupable(grupo({ estado: "Devuelto" }))).toBe(false);
    });

    test("un recibo de factura no es un grupo", () => {
        expect(reciboCompraDesagrupable(recibo())).toBe(false);
    });
});

test("por defecto el maestro no enseña los agrupados", () => {
    expect(ESTADOS_RECIBO_COMPRA_DEFECTO).not.toContain("Agrupado");
});
