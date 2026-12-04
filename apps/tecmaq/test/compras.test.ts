import { conDecimalesCoste, decimalesCoste } from "#/compras/comun/dominio.ts";
import { metaLineaPedido } from "#/compras/pedido/dominio.ts";
import { FactoryObj } from "@olula/lib/factory_ctx.tsx";
import { describe, expect, test } from "vitest";
import { FactoryTecmaq } from "../src/factory.ts";

describe("compras de tecmaq", () => {
    test("el coste de compra va con 4 decimales", () => {
        FactoryObj.setApp(new FactoryTecmaq() as unknown as Record<string, Record<string, unknown>>);
        expect(decimalesCoste()).toBe(4);
        expect(conDecimalesCoste(metaLineaPedido, "pvpUnitario").campos?.pvpUnitario?.decimales).toBe(4);
        // El resto de campos de la línea no cambia.
        expect(conDecimalesCoste(metaLineaPedido, "pvpUnitario").campos?.cantidad?.decimales).toBe(2);
    });

    test("sin la factory de tecmaq, el de olula (2)", () => {
        FactoryObj.setApp({});
        expect(decimalesCoste()).toBe(2);
    });
});
