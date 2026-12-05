import { describe, expect, test } from "vitest";
import {
    estadoTareaDePendiente,
    prioridadTareaDePendiente,
    prioridadVisible,
    tareaVencida,
    tonoEstadoTarea,
} from "../dominio.ts";

describe("prioridadVisible", () => {
    test("la normal no se pinta en listas pero sí en la ficha", () => {
        expect(prioridadVisible("NORMAL", true)).toBe(false);
        expect(prioridadVisible("NORMAL", false)).toBe(true);
    });
    test("alta y baja siempre", () => {
        expect(prioridadVisible("ALTA", true)).toBe(true);
        expect(prioridadVisible("BAJA", true)).toBe(true);
    });
});

describe("tareaVencida", () => {
    const base = { estado: "PENDIENTE" as const, fecha: "2026-12-03", fechaFin: "" };
    test("abierta con fecha pasada", () => {
        expect(tareaVencida(base, "2026-12-05")).toBe(true);
        expect(tareaVencida({ ...base, estado: "EN_CURSO" }, "2026-12-05")).toBe(true);
    });
    test("el día de hoy aún no está vencida", () => {
        expect(tareaVencida(base, "2026-12-03")).toBe(false);
    });
    test("un periodo vence por su fecha de fin", () => {
        expect(tareaVencida({ ...base, fechaFin: "2026-12-10" }, "2026-12-05")).toBe(false);
    });
    test("hecha, cancelada o sin fecha nunca", () => {
        expect(tareaVencida({ ...base, estado: "HECHA" }, "2026-12-05")).toBe(false);
        expect(tareaVencida({ ...base, estado: "CANCELADA" }, "2026-12-05")).toBe(false);
        expect(tareaVencida({ ...base, fecha: "" }, "2026-12-05")).toBe(false);
    });
});

test("tonoEstadoTarea: pendiente borrador, en curso parcial, hecha completado, cancelada contorno", () => {
    expect(tonoEstadoTarea("PENDIENTE")).toEqual({ tono: "borrador", contorno: false });
    expect(tonoEstadoTarea("EN_CURSO")).toEqual({ tono: "parcial", contorno: false });
    expect(tonoEstadoTarea("HECHA")).toEqual({ tono: "completado", contorno: false });
    expect(tonoEstadoTarea("CANCELADA")).toEqual({ tono: "borrador", contorno: true });
});

test("de pendiente a tarea", () => {
    expect(estadoTareaDePendiente("en_curso")).toBe("EN_CURSO");
    expect(estadoTareaDePendiente("hecha")).toBe("HECHA");
    expect(estadoTareaDePendiente("pendiente")).toBe("PENDIENTE");
    expect(prioridadTareaDePendiente("alta")).toBe("ALTA");
    expect(prioridadTareaDePendiente("normal")).toBe("NORMAL");
});
