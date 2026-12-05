import { describe, expect, test } from "vitest";
import { accionesPermitidas, fechaHoraCorta, filtroEnLista, valoresEnLista, fechaCorta, fechaIso, textoFechaTarea, validarFechaFinTarea, validarHoraFinTarea, validarPeriodoTarea } from "./dominio.ts";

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

    test("el error de fechas va en la fecha de fin y el de horas en la hora de fin", () => {
        const base = { fecha: "2026-12-04", fechaFin: "", horaInicio: "10:00", horaFin: "09:00" };
        const finAnterior = { ...base, fechaFin: "2026-12-03", horaFin: "" };
        expect(validarFechaFinTarea(finAnterior)).not.toBe(true);
        expect(validarHoraFinTarea(finAnterior)).toBe(true);
        expect(validarFechaFinTarea(base)).toBe(true);
        expect(validarHoraFinTarea(base)).not.toBe(true);
    });
});

describe("tarea: fechas del formulario", () => {
    test("un Date del selector de fecha se envía como AAAA-MM-DD", () => {
        expect(fechaIso(new Date(Date.parse("2026-12-09")))).toBe("2026-12-09");
    });

    test("una fecha ISO o una fecha-hora se queda en el día; vacío o null da ''", () => {
        expect(fechaIso("2026-12-09")).toBe("2026-12-09");
        expect(fechaIso("2026-12-09T10:00:00")).toBe("2026-12-09");
        expect(fechaIso("")).toBe("");
        expect(fechaIso(null)).toBe("");
    });

    test("valida el periodo aunque las fechas lleguen como Date", () => {
        const periodo = { fecha: new Date(Date.parse("2026-12-09")), fechaFin: new Date(Date.parse("2026-12-09")),
            horaInicio: "10:00", horaFin: "11:30" } as unknown as Parameters<typeof validarPeriodoTarea>[0];
        expect(validarPeriodoTarea(periodo)).toBe(true);
    });

    test("el multiselector filtra con in y sin nada elegido no filtra", () => {
        expect(filtroEnLista("estado")(["PENDIENTE", "EN_CURSO"])).toEqual(["estado", "in", ["PENDIENTE", "EN_CURSO"]]);
        expect(filtroEnLista("estado")([])).toBeNull();
        expect(filtroEnLista("estado")(undefined)).toBeNull();
        expect(valoresEnLista("estado")([["estado", "in", "PENDIENTE,HECHA"]] as never)).toEqual(["PENDIENTE", "HECHA"]);
        expect(valoresEnLista("prioridad")([["estado", "in", ["ALTA"]]] as never)).toEqual([]);
    });

    test("fecha y hora de un instante", () => {
        expect(fechaHoraCorta("2026-12-10T10:20:31.123")).toBe("10/12/2026 10:20");
        expect(fechaHoraCorta("2026-12-10")).toBe("10/12/2026");
        expect(fechaHoraCorta("")).toBe("");
    });
});
