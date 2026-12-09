import { describe, expect, test } from "vitest";
import { metaFiltroRecepcionCosido as meta } from "./filtros.tsx";

describe("recepcion_cosido filtros", () => {
    test("estado y albaranado: Todas/Todos no generan cláusula", () => {
        expect(meta.estado.filtro("")).toBeNull();
        expect(meta.estado.filtro("recibida")).toEqual(["estado", "=", "recibida"]);
        expect(meta.albaranado.filtro("")).toBeNull();
    });
    test("albaranado: sí, sin histórico y no van contra situacion_albaran", () => {
        expect(meta.albaranado.filtro("si")).toEqual(["situacion_albaran", "!", "sin_albaran"]);
        expect(meta.albaranado.filtro("con_albaran")).toEqual([
            "situacion_albaran",
            "=",
            "con_albaran",
        ]);
        expect(meta.albaranado.filtro("no")).toEqual(["situacion_albaran", "=", "sin_albaran"]);
        expect(meta.albaranado.describir?.("con_albaran")).toBe("Sí, sin histórico");
    });
    test("albaranado: el selector se recupera del filtro aplicado", () => {
        const desde = meta.albaranado.fromFiltro!;
        expect(desde([["situacion_albaran", "!", "sin_albaran"]])).toBe("si");
        expect(desde([["situacion_albaran", "=", "con_albaran"]])).toBe("con_albaran");
        expect(desde([["situacion_albaran", "=", "sin_albaran"]])).toBe("no");
        expect(desde([["estado", "=", "recibida"]])).toBe("");
    });
    test("cosedor", () => {
        expect(meta.cosedor_id.filtro("")).toBeNull();
        expect(meta.cosedor_id.filtro("C1")).toEqual(["cosedor_id", "=", "C1"]);
    });
    test("fecha de cosido: rango manual y atajo", () => {
        expect(
            meta.fecha_cosido.filtro([new Date(2026, 10, 1), new Date(2026, 10, 7)])
        ).toEqual(["fecha_cosido", "<>", "2026-11-01_2026-11-07"]);
        const clausula = meta.fecha_cosido.filtro("@hoy");
        expect(clausula?.[1]).toBe("<>");
        expect(meta.fecha_cosido.filtro("")).toBeNull();
    });
});
