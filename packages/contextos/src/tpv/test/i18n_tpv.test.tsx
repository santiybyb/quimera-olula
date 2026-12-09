import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { TotalesArqueo } from "../arqueo/Detalle/comps/TotalesArqueo.tsx";
import { ArqueoTpv } from "../arqueo/diseño.ts";
import { metaTablaArqueo } from "../arqueo/Maestro/diseño.ts";
import { tTpv } from "../i18n/index.ts";
import { metaTablaFactura } from "../venta/maestro/maestro.ts";
import { metaNuevoPagoTarjeta } from "../venta/pagar_con_tarjeta/pagar_con_tarjeta.ts";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

const validarImporteTarjeta = (importe: number, pendiente: number) =>
    metaNuevoPagoTarjeta.campos!.importe!.validacion!({ importe, pendiente });

describe("TPV en español e inglés", () => {
    test("columnas de los listados de ventas y arqueos en el idioma activo", async () => {
        expect(metaTablaFactura.map((c) => c.cabecera)).toEqual(["Código", "Fecha", "Cliente", "Total"]);
        expect(metaTablaArqueo.map((c) => c.cabecera)).toEqual(["Código", "Apertura", "Abierto"]);
        await cambiarIdioma("en");
        expect(metaTablaFactura.map((c) => c.cabecera)).toEqual(["Code", "Date", "Customer", "Total"]);
        expect(metaTablaArqueo.map((c) => c.cabecera)).toEqual(["Code", "Opening", "Open"]);
    });

    test("validaciones y textos con datos en el idioma activo", async () => {
        expect(validarImporteTarjeta(20, 10)).toBe("El importe no puede ser mayor que el pendiente");
        expect(tTpv("venta.confirmarBorrarVenta", { codigo: "T-1" })).toBe(
            "¿Está seguro de que desea borrar la venta T-1?");
        await cambiarIdioma("en");
        expect(validarImporteTarjeta(20, 10)).toBe("The amount cannot be greater than the outstanding amount");
        expect(tTpv("venta.confirmarBorrarVenta", { codigo: "T-1" })).toBe(
            "Are you sure you want to delete sale T-1?");
    });

    test("un componente cambia de idioma en caliente", async () => {
        const arqueo = { pagosEfectivo: 10, pagosTarjeta: 5, pagosVale: 0 } as ArqueoTpv;
        render(<TotalesArqueo arqueo={arqueo} />);
        expect(screen.getByText("Total Pagos")).toBeInTheDocument();
        expect(screen.getByText("Tarjeta:")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Total payments")).toBeInTheDocument();
        expect(screen.getByText("Card:")).toBeInTheDocument();
    });
});
