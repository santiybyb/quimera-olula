import { describe, expect, test } from "vitest";
import { formatearMoneda, formatoValorCampoValido, MetaModelo } from "../dominio.ts";

type Linea = { pvpUnitario: number | null; pvpTotal: number | null };

describe("moneda con decimales", () => {
    const meta = (decimales?: number): MetaModelo<Linea> => ({
        campos: { pvpUnitario: { tipo: "moneda", decimales }, pvpTotal: { tipo: "moneda" } },
    });

    test("un campo de moneda admite los decimales de su divisa", () => {
        expect(formatoValorCampoValido(meta(2))("pvpUnitario", "12.34")).toBe(true);
        expect(formatoValorCampoValido(meta(2))("pvpUnitario", "12.345")).toBe(false);
        expect(formatoValorCampoValido(meta())("pvpTotal", "12.345")).toBe(false);
    });

    test("y más si los declara, nunca menos", () => {
        expect(formatoValorCampoValido(meta(4))("pvpUnitario", "12.3456")).toBe(true);
        expect(formatoValorCampoValido(meta(4))("pvpUnitario", "12.34567")).toBe(false);
        expect(formatoValorCampoValido(meta(0))("pvpUnitario", "12.34")).toBe(true);
    });

    test("formatearMoneda muestra hasta los decimales pedidos, con los de la divisa como mínimo", () => {
        const normaliza = (s: string) => s.replace(/\s/g, " ");
        expect(normaliza(formatearMoneda(12.3456, "EUR", 4))).toBe("12,3456 €");
        expect(normaliza(formatearMoneda(12.5, "EUR", 4))).toBe("12,50 €");
        expect(normaliza(formatearMoneda(12.3456, "EUR"))).toBe("12,35 €");
        expect(normaliza(formatearMoneda(12.3456, "EUR", 2))).toBe("12,35 €");
    });
});
