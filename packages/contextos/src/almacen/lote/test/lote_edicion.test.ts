import { describe, expect, it } from "vitest";
import { Lote, NuevoLote } from "../diseño.ts";
import { cambiosLote, loteVacio, nuevoLoteVacio, validarNuevoLote } from "../dominio.ts";
import { cambiosLoteAApi, loteDesdeApi, nuevoLoteAApi } from "../infraestructura.ts";

const nuevo = (cambios: Partial<NuevoLote> = {}): NuevoLote => ({
    ...nuevoLoteVacio, id: "L00001", sku: "PLANTA", porLotes: true, ...cambios,
});

const lote = (cambios: Partial<Lote> = {}): Lote => ({
    ...loteVacio(), id: "L00001", sku: "PLANTA", caducidad: "2027-01-31", almacenId: "FIN1",
    fechaDisponible: "2026-12-01", ...cambios,
});

describe("lote: alta", () => {
    it("pide código y artículo por lotes (el almacén solo lo pide lascunas)", () => {
        expect(validarNuevoLote(nuevo())).toBe(true);
        expect(validarNuevoLote(nuevo({ id: "  " }))).toBe("El código es obligatorio");
        expect(validarNuevoLote(nuevo({ id: "X".repeat(31) })))
            .toBe("El código admite como máximo 30 caracteres");
        expect(validarNuevoLote(nuevo({ sku: "" }))).toBe("El artículo es obligatorio");
        expect(validarNuevoLote(nuevo({ porLotes: false }))).toBe("El artículo no se gestiona por lotes");
    });

    it("manda a la API solo lo que hay (sin almacén ni fecha si están vacíos)", () => {
        expect(nuevoLoteAApi(nuevo({ id: " L00001 " }))).toEqual({
            id: "L00001", articulo_id: "PLANTA", caducidad: null,
        });
        expect(nuevoLoteAApi(nuevo({ caducidad: "2027-01-31", almacenId: "FIN1", fechaDisponible: "2026-12-01" })))
            .toEqual({
                id: "L00001", articulo_id: "PLANTA", caducidad: "2027-01-31",
                almacen_id: "FIN1", fecha_disponible: "2026-12-01",
            });
    });
});

describe("lote: ficha", () => {
    it("lee almacén y fecha disponible (lascunas)", () => {
        const leido = loteDesdeApi({
            id: "L00001", sku: "PLANTA", caducidad: null, almacen_id: "FIN1", fecha_disponible: "2026-12-01",
        });
        expect(leido.almacenId).toBe("FIN1");
        expect(leido.fechaDisponible).toBe("2026-12-01");
    });

    it("solo cambia lo que se ha tocado", () => {
        const anterior = lote();
        expect(cambiosLote(anterior, anterior)).toEqual({});
        expect(cambiosLote(anterior, lote({ caducidad: "" }))).toEqual({ caducidad: "" });
        expect(cambiosLote(anterior, lote({ almacenId: "FIN2", fechaDisponible: "2026-12-15" })))
            .toEqual({ almacenId: "FIN2", fechaDisponible: "2026-12-15" });
    });

    it("un valor vacío se manda a la API como null (lo quita)", () => {
        expect(cambiosLoteAApi({ caducidad: "" })).toEqual({ caducidad: null });
        expect(cambiosLoteAApi({ almacenId: "FIN2", fechaDisponible: "2026-12-15" }))
            .toEqual({ almacen_id: "FIN2", fecha_disponible: "2026-12-15" });
    });
});
