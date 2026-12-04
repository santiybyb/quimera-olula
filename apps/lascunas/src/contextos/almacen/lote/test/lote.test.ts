import { loteVacio, nuevoLoteVacio } from "#/almacen/lote/dominio.ts";
import { Lote, NuevoLote } from "#/almacen/lote/diseño.ts";
import { describe, expect, it } from "vitest";
import {
    metaLoteLascunas,
    metaNuevoLoteLascunas,
    validarLoteLascunas,
    validarNuevoLoteLascunas,
} from "../dominio.ts";

const nuevo = (cambios: Partial<NuevoLote> = {}): NuevoLote => ({
    ...nuevoLoteVacio, id: "L00001", sku: "PLANTA", porLotes: true, almacenId: "FIN1", ...cambios,
});

const lote = (cambios: Partial<Lote> = {}): Lote => ({
    ...loteVacio(), id: "L00001", sku: "PLANTA", almacenId: "FIN1", ...cambios,
});

describe("lascunas: lotes con almacén", () => {
    it("el alta pide lo de la base y el almacén", () => {
        expect(validarNuevoLoteLascunas(nuevo())).toBe(true);
        expect(validarNuevoLoteLascunas(nuevo({ id: "" }))).toBe("El código es obligatorio");
        expect(validarNuevoLoteLascunas(nuevo({ almacenId: "" }))).toBe("El almacén es obligatorio");
        expect(metaNuevoLoteLascunas.campos?.almacenId).toEqual({ requerido: true });
    });

    it("la ficha no se puede dejar sin almacén y edita almacén y fecha disponible", () => {
        expect(validarLoteLascunas(lote())).toBe(true);
        expect(validarLoteLascunas(lote({ almacenId: "" }))).toBe("El almacén es obligatorio");
        const meta = metaLoteLascunas(true);
        expect(Object.keys(meta.campos ?? {}).sort()).toEqual(["almacenId", "caducidad", "fechaDisponible"]);
        expect(meta.editable?.(lote())).toBe(true);
        expect(metaLoteLascunas(false).editable?.(lote())).toBe(false);
    });
});
