import { cambiarIdioma } from "@olula/lib/i18n/i18n.ts";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { validarSeccion } from "../seccion/dominio.ts";
import { UNIDADES, marcasTarea } from "../tipo_proceso/dominio.ts";
import { TareaProceso } from "../tipo_proceso/diseño.ts";
import { metaTablaTiempos } from "../tiempo_tarea/maestro/diseño.ts";
import { textoTipoMovimientoLote } from "../trazabilidad/dominio.ts";
import { ResumenLoteTrazado } from "../trazabilidad/componentes/MovimientosLote.tsx";
import { EntradasSalidasLote } from "../trazabilidad/diseño.ts";
import { tProduccion } from "../i18n/index.ts";
import { MemoryRouter } from "react-router";

afterEach(async () => {
    await act(() => cambiarIdioma("es"));
    localStorage.clear();
});

describe("Producción en español e inglés", () => {
    test("columnas y opciones en el idioma activo", async () => {
        expect(metaTablaTiempos.map((c) => c.cabecera)).toEqual(["Tipo de centro", "Tarea", "Artículo", "Inicial", "Por unidad"]);
        expect(UNIDADES.map((u) => u.descripcion)).toEqual(["Segundos", "Minutos", "Horas", "Días"]);
        await cambiarIdioma("en");
        expect(metaTablaTiempos.map((c) => c.cabecera)).toEqual(["Centre type", "Task", "Product", "Initial", "Per unit"]);
        expect(UNIDADES.map((u) => u.descripcion)).toEqual(["Seconds", "Minutes", "Hours", "Days"]);
        // El valor guardado no cambia: solo lo que se ve.
        expect(UNIDADES.map((u) => u.valor)).toEqual(["Segundos", "Minutos", "Horas", "Días"]);
    });

    test("validaciones y textos de dominio en el idioma activo", async () => {
        const tarea = { inicial: true, opcional: true } as TareaProceso;
        expect(validarSeccion({ id: " ", descripcion: "Corte" })).toBe("El código es obligatorio");
        expect(marcasTarea(tarea)).toBe("Inicial, Opcional");
        await cambiarIdioma("en");
        expect(validarSeccion({ id: " ", descripcion: "Corte" })).toBe("The code is required");
        expect(marcasTarea(tarea)).toBe("Initial, Optional");
        expect(textoTipoMovimientoLote("albaran_compra")).toBe("Purchase delivery note");
        expect(tProduccion("necesidad.seGeneraranN", { n: 3 })).toBe("3 orders will be generated");
    });

    test("un componente cambia de idioma en caliente", async () => {
        const datos = { loteId: "L1", articuloId: "A1", articulo: "", caducidad: "", ordenId: "", fechaFabricacion: "", clienteId: "" } as EntradasSalidasLote;
        render(<MemoryRouter><ResumenLoteTrazado datos={datos} /></MemoryRouter>);
        expect(screen.getByText("Caducidad")).toBeInTheDocument();
        await act(() => cambiarIdioma("en"));
        expect(screen.getByText("Expiry")).toBeInTheDocument();
        expect(screen.getByText("Production order")).toBeInTheDocument();
    });
});
