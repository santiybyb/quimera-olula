import { describe, expect, test } from "vitest";
import { FranjaTurno } from "../diseño.js";
import {
    cruzaMedianoche,
    duracionFranja,
    errorFranjas,
    franjasValidas,
    horasSemana,
    mismasFranjas,
    minutosSemana,
    ordenarFranjas,
} from "../dominio.js";

const franja = (diaSemana: number, horaInicio: string, horaFin: string): FranjaTurno => ({
    diaSemana,
    horaInicio,
    horaFin,
});

describe("turno: duración y medianoche", () => {
    test("una franja de día no cruza la medianoche", () => {
        expect(cruzaMedianoche(franja(1, "08:00", "16:00"))).toBe(false);
        expect(duracionFranja(franja(1, "08:00", "16:00"))).toBe(480);
    });

    test("fin <= inicio cruza la medianoche", () => {
        const noche = franja(1, "22:00", "06:00");
        expect(cruzaMedianoche(noche)).toBe(true);
        expect(duracionFranja(noche)).toBe(480);
    });

    test("las horas de la semana suman todas las franjas", () => {
        const franjas = [franja(1, "08:00", "16:00"), franja(2, "22:00", "06:00")];
        expect(minutosSemana(franjas)).toBe(960);
        expect(horasSemana(2310)).toBe("38:30");
        expect(horasSemana(0)).toBe("0:00");
    });
});

describe("turno: validación de franjas", () => {
    test("sin franjas es válido", () => {
        expect(errorFranjas([])).toBeNull();
    });

    test("franjas de días distintos o contiguas son válidas", () => {
        expect(franjasValidas([
            franja(1, "08:00", "12:00"),
            franja(1, "12:00", "16:00"),
            franja(2, "08:00", "16:00"),
        ])).toBe(true);
    });

    test("inicio igual a fin no vale", () => {
        expect(errorFranjas([franja(3, "08:00", "08:00")])).toEqual({ codigo: "misma_hora", dia: 3 });
    });

    test("una hora mal formada no vale", () => {
        expect(errorFranjas([franja(3, "8:00", "16:00")])).toEqual({ codigo: "hora_no_valida", dia: 3 });
        expect(errorFranjas([franja(3, "08:00", "")])).toEqual({ codigo: "hora_no_valida", dia: 3 });
        expect(errorFranjas([franja(3, "25:00", "16:00")])).toEqual({ codigo: "hora_no_valida", dia: 3 });
    });

    test("franjas solapadas del mismo día", () => {
        const error = errorFranjas([franja(2, "08:00", "14:00"), franja(2, "13:00", "18:00")]);
        expect(error).toEqual({
            codigo: "solape",
            dia: 2,
            franja: "08:00-14:00",
            otroDia: 2,
            otraFranja: "13:00-18:00",
        });
    });

    test("el turno de noche solapa con la franja del día siguiente", () => {
        const error = errorFranjas([franja(1, "22:00", "06:00"), franja(2, "05:00", "13:00")]);
        expect(error?.codigo).toBe("solape");
    });

    test("el turno de noche y la mañana contigua no solapan", () => {
        expect(franjasValidas([franja(1, "22:00", "06:00"), franja(2, "06:00", "14:00")])).toBe(true);
    });

    test("la franja del domingo noche que cruza al lunes solapa con el lunes", () => {
        const error = errorFranjas([franja(7, "22:00", "06:00"), franja(1, "04:00", "12:00")]);
        expect(error).toEqual({
            codigo: "solape",
            dia: 7,
            franja: "22:00-06:00",
            otroDia: 1,
            otraFranja: "04:00-12:00",
        });
    });

    test("el domingo noche y el lunes desde las 06:00 no solapan", () => {
        expect(franjasValidas([franja(7, "22:00", "06:00"), franja(1, "06:00", "14:00")])).toBe(true);
    });

    test("dos franjas que empiezan a la vez solapan", () => {
        expect(franjasValidas([franja(4, "08:00", "12:00"), franja(4, "08:00", "10:00")])).toBe(false);
    });
});

describe("turno: utilidades de franjas", () => {
    test("ordena por día y hora de inicio sin tocar el original", () => {
        const original = [franja(2, "08:00", "09:00"), franja(1, "10:00", "11:00"), franja(1, "08:00", "09:00")];
        const ordenadas = ordenarFranjas(original);
        expect(ordenadas.map((f) => `${f.diaSemana}${f.horaInicio}`)).toEqual(["108:00", "110:00", "208:00"]);
        expect(original[0].diaSemana).toBe(2);
    });

    test("compara franjas sin tener en cuenta el orden", () => {
        const a = [franja(1, "08:00", "16:00"), franja(2, "08:00", "16:00")];
        const b = [franja(2, "08:00", "16:00"), franja(1, "08:00", "16:00")];
        expect(mismasFranjas(a, b)).toBe(true);
        expect(mismasFranjas(a, [franja(1, "08:00", "16:00")])).toBe(false);
        expect(mismasFranjas(a, [franja(1, "08:00", "16:00"), franja(2, "09:00", "16:00")])).toBe(false);
    });
});
