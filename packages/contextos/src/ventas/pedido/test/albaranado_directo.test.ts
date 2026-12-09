import { albaranadoDirecto as albaranadoDirectoCompras } from "#/compras/pedido/dominio.ts";
import { albaranadoDirecto as albaranadoDirectoVentas } from "#/ventas/pedido/dominio.ts";
import { beforeEach, describe, expect, test } from "vitest";

const conSga = (estado: string) =>
    localStorage.setItem("whoami", JSON.stringify({ plugins: { sga: estado } }));

beforeEach(() => localStorage.clear());

describe("[pedido-albaranar-sga] con el SGA activo los pedidos se albaranan desde las órdenes", () => {
    test.each([
        ["sin plugin", null, true],
        ["SGA inactivo", "inactivo", true],
        ["SGA activo", "activo", false],
    ])("%s", (_, estado, esperado) => {
        if (estado) conSga(estado);
        expect(albaranadoDirectoVentas()).toBe(esperado);
        expect(albaranadoDirectoCompras()).toBe(esperado);
    });
});
