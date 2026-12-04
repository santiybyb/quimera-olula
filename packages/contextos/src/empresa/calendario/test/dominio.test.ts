import { describe, expect, test } from "vitest";
import { DiaCalendario } from "#/empresa/calendario/diseño.ts";
import {
    accionAlPulsarDia,
    alternarDiaSemana,
    clasificarDia,
    construirMesesAnio,
    diaSemanaISO,
    diasDelAnio,
    nuevaCopiaDias,
    nuevoDiaDesde,
    validarCopiaDias,
    validarDiaCalendario,
} from "#/empresa/calendario/dominio.ts";
import { calendarioDesdeApi, nuevoCalendarioAApi, nuevoDiaAApi } from "#/empresa/calendario/infraestructura.ts";

const dia = (fecha: string, extra: Partial<DiaCalendario> = {}): DiaCalendario => ({
    id: fecha,
    fecha,
    tipo: "FESTIVO",
    descripcion: "Fiesta",
    turnoId: "",
    heredado: false,
    calendarioId: "cal-1",
    ...extra,
});

const LUNES_A_VIERNES = [1, 2, 3, 4, 5];

describe("días de la semana", () => {
    test("1 es lunes y 7 domingo", () => {
        expect(diaSemanaISO("2026-12-07")).toBe(1);
        expect(diaSemanaISO("2026-12-13")).toBe(7);
        expect(diaSemanaISO("2026-12-25")).toBe(5);
    });
});

describe("construcción de los meses de la vista anual", () => {
    const meses = construirMesesAnio(2026, [], LUNES_A_VIERNES);

    test("son 12 meses, con semanas de 7 de lunes a domingo", () => {
        expect(meses).toHaveLength(12);
        meses.forEach((m) => m.semanas.forEach((s) => expect(s).toHaveLength(7)));
    });

    test("rellena con huecos hasta el día de la semana del día 1", () => {
        // 1 de enero de 2026: jueves, tres huecos antes (lunes a miércoles)
        const primera = meses[0].semanas[0];
        expect(primera.slice(0, 3)).toEqual([null, null, null]);
        expect(primera[3]?.fecha).toBe("2026-01-01");
        expect(primera[3]?.dia).toBe(1);
    });

    test("cada mes tiene sus días, también febrero bisiesto", () => {
        const cuenta = (anio: number, mes: number) =>
            construirMesesAnio(anio, [], LUNES_A_VIERNES)[mes].semanas.flat().filter(Boolean).length;
        expect(cuenta(2026, 1)).toBe(28);
        expect(cuenta(2028, 1)).toBe(29);
        expect(cuenta(2026, 11)).toBe(31);
        expect(cuenta(2026, 3)).toBe(30);
    });

    test("un mes que empieza en lunes no lleva huecos delante", () => {
        // 1 de junio de 2026 es lunes
        expect(meses[5].semanas[0][0]?.fecha).toBe("2026-06-01");
    });

    test("pone la entrada del día en su celda", () => {
        const navidad = dia("2026-12-25", { descripcion: "Navidad" });
        const celda = construirMesesAnio(2026, [navidad], LUNES_A_VIERNES)[11].semanas
            .flat()
            .find((c) => c?.fecha === "2026-12-25");
        expect(celda?.entrada?.descripcion).toBe("Navidad");
        expect(celda?.clasificacion.clase).toBe("festivo");
    });
});

describe("clasificación de un día", () => {
    test("sin entrada, laborable de la semana", () => {
        expect(clasificarDia("2026-12-23", undefined, LUNES_A_VIERNES)).toEqual({
            clase: "laborable",
            heredado: false,
            noLaborableSemana: false,
        });
    });

    test("sin entrada y en fin de semana, no laborable", () => {
        expect(clasificarDia("2026-12-26", undefined, LUNES_A_VIERNES).noLaborableSemana).toBe(true);
    });

    test("festivo propio", () => {
        expect(clasificarDia("2026-12-25", dia("2026-12-25"), LUNES_A_VIERNES)).toEqual({
            clase: "festivo",
            heredado: false,
            noLaborableSemana: false,
        });
    });

    test("especial heredado", () => {
        const especial = dia("2026-12-24", { tipo: "ESPECIAL", turnoId: "t1", heredado: true, calendarioId: "padre" });
        expect(clasificarDia("2026-12-24", especial, LUNES_A_VIERNES)).toEqual({
            clase: "especial",
            heredado: true,
            noLaborableSemana: false,
        });
    });

    test("un festivo en sábado es festivo y además no laborable de la semana", () => {
        const c = clasificarDia("2026-12-26", dia("2026-12-26"), LUNES_A_VIERNES);
        expect(c.clase).toBe("festivo");
        expect(c.noLaborableSemana).toBe(true);
    });

    test("manda la semana laborable del calendario, no los lunes a viernes", () => {
        expect(clasificarDia("2026-12-26", undefined, [1, 2, 3, 4, 5, 6]).noLaborableSemana).toBe(false);
        expect(clasificarDia("2026-12-28", undefined, [6]).noLaborableSemana).toBe(true);
    });
});

describe("qué hace pulsar un día", () => {
    const propio = dia("2026-05-01");
    const heredado = dia("2026-12-25", { heredado: true, calendarioId: "padre" });

    test("sin entrada, crear uno con esa fecha", () => {
        expect(accionAlPulsarDia("2026-03-03", [propio, heredado])).toEqual({
            accion: "CREAR",
            fecha: "2026-03-03",
        });
    });

    test("propio, cambiarlo", () => {
        expect(accionAlPulsarDia("2026-05-01", [propio, heredado])).toEqual({ accion: "CAMBIAR", dia: propio });
    });

    test("heredado, crear uno propio que lo anule partiendo de sus datos", () => {
        expect(accionAlPulsarDia("2026-12-25", [propio, heredado])).toEqual({
            accion: "CREAR",
            fecha: "2026-12-25",
            base: heredado,
        });
        expect(nuevoDiaDesde("2026-12-25", heredado)).toMatchObject({
            fecha: "2026-12-25",
            tipo: "FESTIVO",
            descripcion: "Fiesta",
        });
    });
});

describe("días del año", () => {
    test("filtra por año y ordena por fecha", () => {
        const dias = [dia("2026-12-25"), dia("2025-12-25"), dia("2026-01-01")];
        expect(diasDelAnio(dias, 2026).map((d) => d.fecha)).toEqual(["2026-01-01", "2026-12-25"]);
    });
});

describe("validación de un día", () => {
    test("un especial necesita turno", () => {
        expect(validarDiaCalendario({ tipo: "ESPECIAL", turnoId: "" })).toBe(false);
        expect(validarDiaCalendario({ tipo: "ESPECIAL", turnoId: "t1" })).toBe(true);
    });

    test("un festivo no puede tener turno", () => {
        expect(validarDiaCalendario({ tipo: "FESTIVO", turnoId: "t1" })).toBe(false);
        expect(validarDiaCalendario({ tipo: "FESTIVO", turnoId: "" })).toBe(true);
    });

    test("el alta de un festivo no envía turno aunque quede alguno en el modelo", () => {
        expect(nuevoDiaAApi({ ...nuevoDiaDesde("2026-12-25"), descripcion: "Navidad", turnoId: "t1" }))
            .toEqual({ fecha: "2026-12-25", tipo: "FESTIVO", descripcion: "Navidad", turno_id: null });
        expect(nuevoDiaAApi({ fecha: "2026-12-24", tipo: "ESPECIAL", descripcion: "Nochebuena", turnoId: "t1", turnoDescripcion: "" }))
            .toEqual({ fecha: "2026-12-24", tipo: "ESPECIAL", descripcion: "Nochebuena", turno_id: "t1" });
    });
});

describe("días laborables de la semana", () => {
    test("si hereda, se parte de los efectivos", () => {
        expect(alternarDiaSemana(null, LUNES_A_VIERNES, 6)).toEqual([1, 2, 3, 4, 5, 6]);
        expect(alternarDiaSemana(null, LUNES_A_VIERNES, 5)).toEqual([1, 2, 3, 4]);
    });

    test("con propios, se parte de ellos y queda ordenado", () => {
        expect(alternarDiaSemana([1, 3], LUNES_A_VIERNES, 2)).toEqual([1, 2, 3]);
        expect(alternarDiaSemana([1, 3], LUNES_A_VIERNES, 1)).toEqual([3]);
    });

    test("sin ninguno marcado vuelve a heredar", () => {
        expect(alternarDiaSemana([3], LUNES_A_VIERNES, 3)).toBeNull();
    });
});

describe("copia de días de un año", () => {
    test("propone el año anterior como origen", () => {
        expect(nuevaCopiaDias(2027)).toEqual({ anioOrigen: 2026, anioDestino: 2027 });
    });

    test("origen y destino han de ser distintos y años válidos", () => {
        expect(validarCopiaDias({ anioOrigen: 2026, anioDestino: 2027 })).toBe(true);
        expect(validarCopiaDias({ anioOrigen: 2026, anioDestino: 2026 })).toBe(false);
        expect(validarCopiaDias({ anioOrigen: 26, anioDestino: 2027 })).toBe(false);
    });
});

describe("mapeo con la API", () => {
    test("el calendario trae días con su herencia y los opcionales nulos pasan a vacío", () => {
        const c = calendarioDesdeApi({
            id: "c1",
            descripcion: "Local",
            ambito: "LOCAL",
            padre_id: "c0",
            padre_descripcion: "Nacional",
            empresa_id: null,
            dias_semana_laborables: null,
            dias_semana_laborables_efectivos: [1, 2, 3, 4, 5],
            dias: [{
                fecha: "2026-01-01",
                tipo: "FESTIVO",
                descripcion: "Año nuevo",
                turno_id: null,
                heredado: true,
                calendario_id: "c0",
            }],
        });
        expect(c.empresaId).toBe("");
        expect(c.diasSemanaLaborables).toBeNull();
        expect(c.dias[0]).toMatchObject({ id: "2026-01-01", turnoId: "", heredado: true, calendarioId: "c0" });
    });

    test("el alta manda null en lo opcional vacío y sin días de la semana, hereda", () => {
        expect(nuevoCalendarioAApi({
            descripcion: "Madrid",
            ambito: "AUTONOMICO",
            padreId: "",
            padreDescripcion: "",
            empresaId: "",
            empresaDescripcion: "",
            diasSemanaLaborables: [],
        })).toEqual({
            descripcion: "Madrid",
            ambito: "AUTONOMICO",
            padre_id: null,
            empresa_id: null,
            dias_semana_laborables: null,
        });
    });
});
