import { describe, expect, test } from "vitest";
import { TareaCosido } from "./diseño.ts";
import {
    filtroRecepcionCosidoInicial,
    rangoAtajoFecha,
    puedeRecibirse,
    formatearFecha,
    mensajeTareasTerminadas,
    validarSeleccionAlbaran,
    totalUnidadesAlbaranes,
    puedeAlbaranarse,
    seleccionConAlbaranadas,
    seGeneraAlbaran,
    faltaTarifa,
    importeAlbaranes,
    mensajeAlbaranesGenerados,
    ajustarCriteriaRecepcionCosido,
    criteriaRecepcionCosidoInicial,
} from "./dominio.ts";

const tarea: TareaCosido = {
    id: "UP001-C1",
    unidadId: "UP001",
    modelo: "M1",
    configuracion: "B1B",
    telaId: "T9",
    cosedorId: "C1",
    cosedor: "Ana",
    proveedorId: null,
    proveedor: null,
    precioCosido: null,
    fechaSalida: "2024-01-15",
    cosido: false,
    fechaCosido: null,
    albaranado: false,
    codigoAlbaran: null,
    estado: "pendiente",
};

describe("recepcion_cosido dominio", () => {
    test("formatearFecha", () => {
        expect(formatearFecha("2024-01-15")).toBe("15/01/2024");
        expect(formatearFecha(null)).toBe("");
    });
    test("textos", () => {
        expect(mensajeTareasTerminadas("UP001")).toBe(
            "Tareas de unidad UP001 terminadas correctamente"
        );
    });

    test("filtro por defecto: solo pendientes", () => {
        expect(filtroRecepcionCosidoInicial).toEqual([["estado", "=", "pendiente"]]);
    });
    test("atajos de fecha a rango", () => {
        // miércoles 18/11/2026
        const hoy = new Date(2026, 10, 18);
        expect(rangoAtajoFecha("@hoy", hoy)).toEqual(["2026-11-18", "2026-11-18"]);
        expect(rangoAtajoFecha("@ayer", hoy)).toEqual(["2026-11-17", "2026-11-17"]);
        expect(rangoAtajoFecha("@esta-semana", hoy)).toEqual(["2026-11-16", "2026-11-22"]);
        expect(rangoAtajoFecha("@semana-anterior", hoy)).toEqual(["2026-11-09", "2026-11-15"]);
        expect(rangoAtajoFecha("@este-mes", hoy)).toEqual(["2026-11-01", "2026-11-30"]);
        expect(rangoAtajoFecha("@mes-anterior", hoy)).toEqual(["2026-10-01", "2026-10-31"]);
        expect(rangoAtajoFecha("@este-año", hoy)).toEqual(["2026-01-01", "2026-12-31"]);
        expect(rangoAtajoFecha("@desconocido", hoy)).toBeNull();
    });
    test("atajo de semana en domingo", () => {
        expect(rangoAtajoFecha("@esta-semana", new Date(2026, 10, 22))).toEqual([
            "2026-11-16",
            "2026-11-22",
        ]);
    });
    test("una selección con alguna fila albaranada no genera albarán", () => {
        const libre = { ...tarea, id: "a", estado: "recibida" as const };
        const albaranada = { ...tarea, id: "b", estado: "recibida" as const, albaranado: true };
        expect(seleccionConAlbaranadas(["a"], [libre, albaranada])).toBe(false);
        expect(seleccionConAlbaranadas(["a", "b"], [libre, albaranada])).toBe(true);
        expect(seleccionConAlbaranadas([], [libre, albaranada])).toBe(false);
    });
    test("derivados de fila", () => {
        expect(puedeRecibirse(tarea)).toBe(true);
        expect(puedeRecibirse({ ...tarea, estado: "recibida" })).toBe(false);
        expect(puedeAlbaranarse(tarea)).toBe(false);
        expect(puedeAlbaranarse({ ...tarea, estado: "recibida" })).toBe(true);
        expect(puedeAlbaranarse({ ...tarea, estado: "recibida", albaranado: true })).toBe(false);
    });

    describe("ajustarCriteriaRecepcionCosido", () => {
        const con = (filtro: [string, string, string?][]) => ({
            ...criteriaRecepcionCosidoInicial,
            filtro,
        });

        test("albaranado = sí fuerza estado recibida", () => {
            expect(
                ajustarCriteriaRecepcionCosido(
                    con([["estado", "=", "pendiente"], ["albaranado", "=", "true"]])
                ).filtro
            ).toEqual([["albaranado", "=", "true"], ["estado", "=", "recibida"]]);
        });
        test("albaranado = sí sin estado (Todas) añade estado recibida", () => {
            expect(ajustarCriteriaRecepcionCosido(con([["albaranado", "=", "true"]])).filtro).toEqual([
                ["albaranado", "=", "true"],
                ["estado", "=", "recibida"],
            ]);
        });
        test("albaranadas con o sin histórico fuerzan estado recibida", () => {
            for (const clausula of [
                ["situacion_albaran", "!", "sin_albaran"],
                ["situacion_albaran", "=", "con_albaran"],
            ] as [string, string, string][]) {
                expect(
                    ajustarCriteriaRecepcionCosido(con([["estado", "=", "pendiente"], clausula])).filtro
                ).toEqual([clausula, ["estado", "=", "recibida"]]);
            }
            const sinAlbaran = con([["estado", "=", "pendiente"], ["situacion_albaran", "=", "sin_albaran"]]);
            expect(ajustarCriteriaRecepcionCosido(sinAlbaran)).toBe(sinAlbaran);
        });
        test("albaranado = no o sin albaranado no toca el estado", () => {
            const noAlbaranado = con([["estado", "=", "pendiente"], ["albaranado", "=", "false"]]);
            expect(ajustarCriteriaRecepcionCosido(noAlbaranado)).toBe(noAlbaranado);
            const sinAlbaranado = con([["estado", "=", "pendiente"]]);
            expect(ajustarCriteriaRecepcionCosido(sinAlbaranado)).toBe(sinAlbaranado);
        });
    });

    describe("validarSeleccionAlbaran", () => {
        const recibida = (
            unidadId: string,
            cosedorId: string,
            cosedor: string,
            proveedorId: string | null = null,
            proveedor: string | null = null,
            precioCosido: number | null = proveedorId ? 10 : null
        ): TareaCosido => ({
            ...tarea,
            id: `${unidadId}-${cosedorId}`,
            unidadId,
            cosedorId,
            cosedor,
            proveedorId,
            proveedor,
            precioCosido,
            estado: "recibida",
        });
        const tareas = [
            recibida("UP2", "C2", "Luis", "P1", "Taller"),
            recibida("UP1", "C2", "Luis", "P1", "Taller"),
            recibida("UP3", "C1", "Ana"),
            recibida("UP1", "C1", "Ana"),
        ];

        test("sin selección es error", () => {
            expect(validarSeleccionAlbaran([], tareas)).toEqual({
                valido: false,
                error: "No hay unidades seleccionadas",
            });
        });
        test("ids que no están en la lista no cuentan", () => {
            expect(validarSeleccionAlbaran(["XX-C9"], tareas).valido).toBe(false);
        });
        test("agrupa por cosedor y proveedor, ordenado por cosedor", () => {
            const r = validarSeleccionAlbaran(["UP2-C2", "UP1-C2", "UP3-C1", "UP1-C1"], tareas);
            expect(r).toEqual({
                valido: true,
                albaranes: [
                    {
                        cosedorId: "C1", cosedor: "Ana", proveedorId: null, proveedor: null,
                        unidades: ["UP1", "UP3"], importe: 0, sinTarifa: [],
                    },
                    {
                        cosedorId: "C2", cosedor: "Luis", proveedorId: "P1", proveedor: "Taller",
                        unidades: ["UP1", "UP2"], importe: 20, sinTarifa: [],
                    },
                ],
            });
            expect(r.valido && totalUnidadesAlbaranes(r.albaranes)).toBe(4);
        });
        test("las filas ya albaranadas no entran", () => {
            const conAlbaranada = [...tareas, { ...recibida("UP9", "C1", "Ana"), albaranado: true }];
            expect(validarSeleccionAlbaran(["UP9-C1"], conAlbaranada).valido).toBe(false);
            const r = validarSeleccionAlbaran(["UP9-C1", "UP3-C1"], conAlbaranada);
            expect(r.valido && r.albaranes.map((a) => a.unidades)).toEqual([["UP3"]]);
        });
        test("solo se genera albarán con proveedor", () => {
            const r = validarSeleccionAlbaran(["UP2-C2", "UP3-C1"], tareas);
            expect(r.valido && r.albaranes.map(seGeneraAlbaran)).toEqual([false, true]);
        });
        test("sin tarifa de alguna unidad no se genera el albarán", () => {
            const conSinTarifa = [
                ...tareas,
                { ...recibida("UP7", "C2", "Luis", "P1", "Taller", null), modelo: "M2", configuracion: "BXB" },
                { ...recibida("UP5", "C2", "Luis", "P1", "Taller", null), modelo: "M2", configuracion: "BXB" },
                { ...recibida("UP6", "C2", "Luis", "P1", "Taller", null), modelo: "M1", configuracion: null },
            ];
            const r = validarSeleccionAlbaran(["UP2-C2", "UP7-C2", "UP5-C2", "UP6-C2"], conSinTarifa);
            expect(r.valido).toBe(true);
            if (!r.valido) return;
            const [albaran] = r.albaranes;
            expect(albaran.sinTarifa).toEqual([
                { modelo: "M1", configuracion: null, unidades: ["UP6"] },
                { modelo: "M2", configuracion: "BXB", unidades: ["UP5", "UP7"] },
            ]);
            expect(albaran.importe).toBe(10);
            expect(seGeneraAlbaran(albaran)).toBe(false);
            expect(faltaTarifa(albaran)).toBe(true);
        });
        test("sin proveedor no se informa la tarifa", () => {
            const r = validarSeleccionAlbaran(["UP3-C1"], tareas);
            expect(r.valido && [faltaTarifa(r.albaranes[0]), r.albaranes[0].sinTarifa]).toEqual([false, []]);
        });
        test("importe total de los albaranes", () => {
            const r = validarSeleccionAlbaran(["UP2-C2", "UP1-C2", "UP3-C1"], tareas);
            expect(r.valido && importeAlbaranes(r.albaranes)).toBe(20);
        });
        test("las pendientes de recibir no entran", () => {
            const conPendiente = [...tareas, { ...recibida("UP8", "C2", "Luis", "P1", "Taller"), estado: "pendiente" as const }];
            expect(validarSeleccionAlbaran(["UP8-C2"], conPendiente).valido).toBe(false);
        });
        test("mensaje de albaranes generados", () => {
            const generado = { id: "1", codigo: "AC1", proveedorId: "P1", cosedorId: "C1", unidades: ["U1"] };
            expect(mensajeAlbaranesGenerados([generado])).toBe("Generado el albarán AC1");
            expect(mensajeAlbaranesGenerados([generado, { ...generado, codigo: "AC2" }])).toBe(
                "Generados 2 albaranes: AC1, AC2"
            );
        });
        test("solo entran las filas seleccionadas", () => {
            const r = validarSeleccionAlbaran(["UP3-C1"], tareas);
            expect(r.valido && r.albaranes.map((a) => a.unidades)).toEqual([["UP3"]]);
        });
    });
});
