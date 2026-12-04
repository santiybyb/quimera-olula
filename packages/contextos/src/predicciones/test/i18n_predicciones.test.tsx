import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { nombreMes } from "../dashboard/dominio.ts";
import { ETIQUETAS_ESTADO as ETIQUETAS_METRICA } from "../metricas/dominio.ts";
import { MetricasDashboard } from "../metricas/vistas/MetricasDashboard.tsx";
import { AnalisisStock } from "../stock/diseño.ts";
import { calcularTarjetasStock, ETIQUETAS_ESTADO } from "../stock/dominio.ts";

vi.mock("@olula/lib/api/rest_api.ts", () => ({
    RestAPI: { get: vi.fn(() => new Promise(() => {})) },
}));

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Predicciones en español e inglés", () => {
    test("meses y etiquetas de estado se traducen al leerlos", async () => {
        expect(nombreMes(0)).toBe("Ene");
        expect(ETIQUETAS_ESTADO.critico).toBe("Crítico");
        await cambiarIdioma("en");
        expect(nombreMes(0)).toBe("Jan");
        expect(ETIQUETAS_ESTADO.critico).toBe("Critical");
        expect(ETIQUETAS_METRICA.malo).toBe("Poor");
    });

    test("las tarjetas de stock con datos en el idioma activo", async () => {
        const analisis = [
            { estado: "critico", coberturaSemanas: 1 },
            { estado: "exceso", coberturaSemanas: 20 },
        ] as AnalisisStock[];
        expect(calcularTarjetasStock(analisis)[2].comparacion?.valor).toBe("50.0% del total");
        await cambiarIdioma("en");
        const tarjetas = calcularTarjetasStock(analisis);
        expect(tarjetas.map((t) => t.titulo)).toEqual(
            ["References analysed", "Average coverage", "At risk", "Overstock"]);
        expect(tarjetas[1].valor).toBe("10.5 wks");
        expect(tarjetas[2].comparacion?.valor).toBe("50.0% of total");
    });

    test("una pantalla cambia de idioma en caliente", async () => {
        render(<MetricasDashboard />);
        expect(screen.getByText("Cargando métricas...")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Loading metrics...")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Revenue" })).toBeInTheDocument();
    });
});
