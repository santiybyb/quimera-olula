import { describe, expect, test } from "vitest";
import { accionesPermitidas, fechaCorta, textoFechaTarea, validarPeriodoTarea } from "./dominio.ts";

describe("tarea: acciones según el estado", () => {
    test("pendiente: todo salvo reabrir (y reclamar si no es de grupo)", () => {
        expect(accionesPermitidas({ estado: "PENDIENTE", responsableTipo: "USUARIO" })).toEqual({
            cambiar: true, asignar: true, reclamar: false, empezar: true,
            completar: true, cancelar: true, reabrir: false, borrar: true,
        });
    });

    test("en curso de un grupo: se puede reclamar pero no empezar", () => {
        const a = accionesPermitidas({ estado: "EN_CURSO", responsableTipo: "GRUPO" });
        expect(a.reclamar).toBe(true);
        expect(a.empezar).toBe(false);
        expect(a.completar).toBe(true);
    });

    test("hecha o cancelada: solo reabrir y borrar", () => {
        for (const estado of ["HECHA", "CANCELADA"] as const) {
            expect(accionesPermitidas({ estado, responsableTipo: "GRUPO" })).toEqual({
                cambiar: false, asignar: false, reclamar: false, empezar: false,
                completar: false, cancelar: false, reabrir: true, borrar: true,
            });
        }
    });
});

describe("tarea: fechas", () => {
    test("fecha corta y texto del periodo", () => {
        expect(fechaCorta("2026-12-04")).toBe("04/12/2026");
        expect(fechaCorta("")).toBe("");
        const base = { fecha: "", fechaFin: "", horaInicio: "", horaFin: "" };
        expect(textoFechaTarea(base)).toBe("");
        expect(textoFechaTarea({ ...base, fecha: "2026-12-04", horaInicio: "09:00", horaFin: "10:30" })).toBe("04/12/2026 09:00–10:30");
        expect(textoFechaTarea({ ...base, fecha: "2026-12-04", fechaFin: "2026-12-06" })).toBe("04/12/2026 – 06/12/2026");
    });

    test("el periodo no puede acabar antes de empezar", () => {
        const base = { fecha: "2026-12-04", fechaFin: "", horaInicio: "", horaFin: "" };
        expect(validarPeriodoTarea(base)).toBe(true);
        expect(validarPeriodoTarea({ ...base, fechaFin: "2026-12-03" })).not.toBe(true);
        expect(validarPeriodoTarea({ ...base, fecha: "", fechaFin: "2026-12-03" })).not.toBe(true);
        expect(validarPeriodoTarea({ ...base, horaInicio: "10:00", horaFin: "09:00" })).not.toBe(true);
        expect(validarPeriodoTarea({ ...base, fechaFin: "2026-12-05", horaInicio: "10:00", horaFin: "09:00" })).toBe(true);
        expect(validarPeriodoTarea({ ...base, horaFin: "09:00" })).not.toBe(true);
    });
});
